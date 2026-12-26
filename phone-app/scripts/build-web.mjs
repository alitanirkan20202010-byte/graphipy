// Makes www/ (what goes inside the phone app) from habit-tracker/index.html.
// The planner is written once, in habit-tracker/, and this script adds what a phone needs: offline fonts and src/phone.*
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));

rmSync("www", { recursive: true, force: true });
mkdirSync("www/fonts", { recursive: true });
let html = readFileSync("../habit-tracker/index.html", "utf8");
const swap = (find, put) => { if (html.split(find).length !== 2) throw new Error("Expected exactly one: " + find); html = html.replace(find, () => put); };

// 1. Fonts: copy them into the app, so it never needs the internet. latin-ext holds ğ, ş, İ and ₺
const FONTS = [
  ["Bricolage Grotesque", "@fontsource-variable/bricolage-grotesque/wght.css", "normal"],
  ["DM Sans", "@fontsource-variable/dm-sans/wght.css", "normal"],
  ["Instrument Serif", "@fontsource/instrument-serif/400-italic.css", "italic"]
];
let faces = "";
for (const [name, css] of FONTS) {
  for (const face of readFileSync("node_modules/" + css, "utf8").match(/@font-face\s*{[^}]*}/g)) {
    const file = face.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    if (/vietnamese/.test(file)) continue;
    copyFileSync("node_modules/" + css.replace(/[^/]+$/, "files/") + file, "www/fonts/" + file);
    faces += face.replace(/font-family:[^;]+;/, `font-family: "${name}";`).replace(/src:[^;]+;/, `src: url(fonts/${file}) format("woff2");`) + "\n";
  }
}
html = html.replace(/<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, "");
if (/fonts\.(googleapis|gstatic)/.test(html)) throw new Error("A Google Fonts link is still there");

// 2. Phone styles and behaviour
swap("</head>", `<style>\n${faces}${readFileSync("src/phone.css", "utf8")}</style>\n</head>`);
swap('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"');
copyFileSync("node_modules/@capacitor/core/dist/capacitor.js", "www/capacitor.js");
copyFileSync("node_modules/@capacitor/app/dist/plugin.js", "www/capacitor-app.js");
copyFileSync("src/phone.js", "www/phone.js");
swap("</body>", '<script src="capacitor.js"></script>\n<script src="capacitor-app.js"></script>\n<script src="phone.js"></script>\n</body>');
writeFileSync("www/index.html", html);
console.log("www/ is ready");
