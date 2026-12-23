const path = require("path");

module.exports = {
  content: {
    files: [path.join(__dirname, "../../index.html")],
    // Liquid delimiters can touch class names (py-7{% if … %}); space them out so both are found.
    transform: { html: (src) => src.replace(/\{[%{]-?|-?[%}]\}/g, " ") },
  },
  theme: {
    extend: {
      colors: {
        paper: "#F6F7F9",
        ink: "#14181F",
        sub: "#4E5663",
        rule: "#D8DCE2",
        accent: "#0F766E",
      },
      fontFamily: {
        body: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        cond: ['"IBM Plex Sans Condensed"', '"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/container-queries")],
};
