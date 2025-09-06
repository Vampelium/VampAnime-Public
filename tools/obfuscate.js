/**
 * Obfuscate JavaScript files from inputDir to outputDir using javascript-obfuscator,
 * with an on/off toggle controlled by obfuscation.config.json or CLI flag.
 *
 * Usage:
 *   node tools/obfuscate.js
 *   node tools/obfuscate.js --input public --output build-obfuscated
 *   node tools/obfuscate.js --enabled true
 *
 * Notes:
 * - Non-JS files are copied as-is to preserve the full directory structure.
 * - Output directory is cleaned before each run to avoid stale files.
 */

"use strict";

const path = require("path");
const fs = require("fs");
const fsp = require("fs").promises;
const JavaScriptObfuscator = require("javascript-obfuscator");

const CONFIG_PATH = path.resolve(process.cwd(), "obfuscation.config.json");

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    }
  }
  return out;
}

async function loadConfig() {
  let configRaw;
  try {
    configRaw = await fsp.readFile(CONFIG_PATH, "utf8");
  } catch (e) {
    console.error("Missing obfuscation.config.json in project root. Create it first.");
    process.exit(1);
  }
  let config;
  try {
    config = JSON.parse(configRaw);
  } catch (e) {
    console.error("Invalid JSON in obfuscation.config.json:", e.message);
    process.exit(1);
  }
  const argv = parseArgs();
  if (argv.input) config.inputDir = argv.input;
  if (argv.output) config.outputDir = argv.output;
  if (typeof argv.enabled !== "undefined") {
    config.enabled = String(argv.enabled).toLowerCase() === "true";
  }
  if (!config.inputDir || !config.outputDir) {
    console.error("Config must include inputDir and outputDir.");
    process.exit(1);
  }
  if (!config.obfuscatorOptions || typeof config.obfuscatorOptions !== "object") {
    config.obfuscatorOptions = {};
  }
  return config;
}

async function rimraf(dir) {
  try {
    await fsp.rm(dir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

function isJs(filePath) {
  return path.extname(filePath).toLowerCase() === ".js";
}

async function copyFile(src, dest) {
  await ensureDir(path.dirname(dest));
  await fsp.copyFile(src, dest);
}

async function writeTextFile(dest, text) {
  await ensureDir(path.dirname(dest));
  await fsp.writeFile(dest, text, "utf8");
}

async function walkDir(root, onFile) {
  const stack = [root];
  while (stack.length) {
    const current = stack.pop();
    const entries = await fsp.readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      const rel = path.relative(root, full);

      // skip typical junk
      if (entry.isDirectory()) {
        if (
          entry.name === "node_modules" ||
          entry.name.startsWith(".git") ||
          entry.name === ".cache"
        ) {
          continue;
        }
        stack.push(full);
      } else if (entry.isFile()) {
        await onFile(full, rel);
      }
    }
  }
}

async function main() {
  const startedAt = Date.now();
  const config = await loadConfig();

  const inputRoot = path.resolve(process.cwd(), config.inputDir);
  const outputRoot = path.resolve(process.cwd(), config.outputDir);

  try {
    const st = await fsp.stat(inputRoot);
    if (!st.isDirectory()) {
      console.error("inputDir is not a directory:", inputRoot);
      process.exit(1);
    }
  } catch {
    console.error("inputDir does not exist:", inputRoot);
    process.exit(1);
  }

  // Clean output
  await rimraf(outputRoot);
  await ensureDir(outputRoot);

  const stats = {
    filesTotal: 0,
    jsFiles: 0,
    jsObfuscated: 0,
    jsCopied: 0,
    otherCopied: 0,
    bytesIn: 0,
    bytesOut: 0,
    enabled: !!config.enabled,
  };

  console.log(`[obfuscate] enabled=${stats.enabled} input=${inputRoot} -> output=${outputRoot}`);

  await walkDir(inputRoot, async (srcFull, relPath) => {
    stats.filesTotal++;
    const destFull = path.join(outputRoot, relPath);
    const srcStat = await fsp.stat(srcFull);
    stats.bytesIn += srcStat.size;

    if (isJs(srcFull)) {
      stats.jsFiles++;
      const code = await fsp.readFile(srcFull, "utf8");
      if (config.enabled) {
        const result = JavaScriptObfuscator.obfuscate(code, config.obfuscatorOptions);
        const obfuscated = result.getObfuscatedCode();
        await writeTextFile(destFull, obfuscated);
        stats.jsObfuscated++;
        stats.bytesOut += Buffer.byteLength(obfuscated, "utf8");

        // Write source map if present
        const sourceMap = result.getSourceMap();
        if (sourceMap) {
          await writeTextFile(destFull + ".map", typeof sourceMap === "string" ? sourceMap : JSON.stringify(sourceMap));
        }
      } else {
        await writeTextFile(destFull, code);
        stats.jsCopied++;
        stats.bytesOut += Buffer.byteLength(code, "utf8");
      }
    } else {
      // Copy other assets as-is
      await copyFile(srcFull, destFull);
      stats.otherCopied++;
      const destStat = await fsp.stat(destFull);
      stats.bytesOut += destStat.size;
    }
  });

  const ms = Date.now() - startedAt;
  const fmt = (n) => n.toLocaleString();
  const kb = (b) => (b / 1024).toFixed(1) + " KB";

  console.log("[obfuscate] complete in", ms + "ms");
  console.log(
    `[obfuscate] files=${fmt(stats.filesTotal)} js=${fmt(stats.jsFiles)} (obfuscated=${fmt(
      stats.jsObfuscated
    )}, copied=${fmt(stats.jsCopied)}), otherCopied=${fmt(stats.otherCopied)}`
  );
  console.log(`[obfuscate] size: in=${kb(stats.bytesIn)} out=${kb(stats.bytesOut)}`);
}

main().catch((err) => {
  console.error("[obfuscate] error:", err);
  process.exit(1);
});
