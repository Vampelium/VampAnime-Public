/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./**/*.html",
    "./**/*.js",
    "../development/**/*.html"
  ],
  theme: {
    extend: {
      colors: {
        clifford: "#da373d"
      }
    }
  },
  plugins: []
};
