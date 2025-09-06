// Core client-side tamper / inspection deterrence.
// NOTE: This only deters casual users; serious reverse engineering still possible.

const INTIMIDATION_MSG = "Unauthorized inspection attempt detected. Activity logged.";
const DEVTOOLS_MSG = "Developer tools detected. Session will terminate.";
const IFRAME_MSG = "Embedding blocked.";

// Block common shortcut combos (F12, Ctrl+Shift+I/J/C, Ctrl+U)
document.addEventListener('keydown', e => {
  if (
    e.key === 'F12' ||
    (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key)) ||
    (e.ctrlKey && e.key === 'U')
  ) {
    e.preventDefault();
    alert(INTIMIDATION_MSG);
  }
});

// Disable context menu
document.addEventListener('contextmenu', e => {
  e.preventDefault();
  alert(INTIMIDATION_MSG);
});
// Detect devtools open (dimension-based)
(function() {
  const threshold = 160;
  const devtools = { open: false };
  setInterval(function() {
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    if (widthThreshold || heightThreshold) {
      if (!devtools.open) {
        devtools.open = true;
  
  alert("UNAUTHORIZED DEBUGGING DETECTED. THIS ACTION IS LOGGED.");
        window.location.href = "https://www.google.com";
      }
    } else {
      devtools.open = false;
    }
  }, 1000);
})();

// Detect debugger statement (timing-based)
setInterval(() => {
  const t0 = performance.now();
  debugger; // will inflate delta if paused
  const dt = performance.now() - t0;
  if (dt > 30) {
    console.clear();
    alert(DEVTOOLS_MSG);
    location.reload();
  }
}, 2000);

// Block iframe embedding (click‑jacking mitigation light)
if (window.top !== window.self) {
  document.body.textContent = '';
  alert(IFRAME_MSG);
  window.top.location = window.location.href;
}

// Minimal console bait (accessing custom property triggers once)
(function consoleTripwire(){
  const bait = new Image();
  let tripped = false;
  Object.defineProperty(bait, 'id', {
    get() {
      if (!tripped) {
        tripped = true;
        alert(INTIMIDATION_MSG);
      }
      return 'x';
    }
  });
  console.log(bait);
})();

// Harden console.log against leaking internal markers
(function protectConsole(){
  const forbidden = ['inspect','devtools','debug'];
  const orig = console.log;
  console.log = function(...args){
    if (args.some(a => typeof a === 'string' && forbidden.some(f => a.toLowerCase().includes(f)))) {
      alert(INTIMIDATION_MSG);
      return;
    }
    orig.apply(console, args);
  };
})();

// OPTIONAL: Visibility change hook (comment out if noisy)
// document.addEventListener('visibilitychange', () => {
//   if (document.hidden) {
//     console.log('Tab hidden – monitoring.');
//   }
// });
 