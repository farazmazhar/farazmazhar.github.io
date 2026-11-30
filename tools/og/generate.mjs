// Renders assets/og-image.png, the 1200×630 card shown when the site is shared.
// Content comes from _data/profile.yml; the look follows the site (paper, ink, teal, IBM Plex).
//   cd tools/og && npm install && npm run build
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import yaml from "js-yaml";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const profile = yaml.load(readFileSync(join(root, "_data/profile.yml"), "utf8"));
const config = yaml.load(readFileSync(join(root, "_config.yml"), "utf8"));
const out = join(root, profile.meta.og_image || "assets/og-image.png");

const font = (pkg, file) => readFileSync(join(here, "node_modules/@fontsource", pkg, "files", file));
const fonts = [
  { name: "Plex", weight: 400, data: font("ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff") },
  { name: "Plex", weight: 600, data: font("ibm-plex-sans", "ibm-plex-sans-latin-600-normal.woff") },
  { name: "Cond", weight: 400, data: font("ibm-plex-sans-condensed", "ibm-plex-sans-condensed-latin-400-normal.woff") },
  { name: "Cond", weight: 500, data: font("ibm-plex-sans-condensed", "ibm-plex-sans-condensed-latin-500-normal.woff") },
];

const c = { paper: "#F6F7F9", ink: "#14181F", sub: "#4E5663", rule: "#D8DCE2", accent: "#0F766E" };
const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", ...style }, children } });

const roleFact = (profile.hero.facts || []).find((f) => f.lines) || {};
const liveFact = (profile.hero.facts || []).find((f) => f.live);
const host = String(config.url || "").replace(/^https?:\/\//, "");

const card = h(
  "div",
  { width: 1200, height: 630, flexDirection: "column", background: c.paper, color: c.ink, fontFamily: "Plex", padding: "56px 72px" },
  // Top bar, like the site's nav
  h(
    "div",
    { justifyContent: "space-between", alignItems: "center", paddingBottom: 28, borderBottom: `1px solid ${c.rule}` },
    h("div", { fontSize: 30, fontWeight: 600 }, profile.name),
    h("div", { fontFamily: "Cond", fontSize: 26, color: c.sub }, host)
  ),
  // Margin column + reading column
  h(
    "div",
    { flex: 1, paddingTop: 52 },
    h(
      "div",
      { width: 300, flexDirection: "column", fontFamily: "Cond", fontSize: 26, lineHeight: 1.4, color: c.sub },
      h("div", { fontWeight: 500, color: c.ink, marginBottom: 6 }, roleFact.label || "Role"),
      ...(roleFact.lines || [profile.role]).map((line) => h("div", {}, line))
    ),
    h(
      "div",
      { flex: 1, maxWidth: 680, fontSize: 70, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.025em" },
      profile.hero.headline
    )
  ),
  // Live status, with the site's one round shape
  liveFact
    ? h(
        "div",
        { alignItems: "center", paddingTop: 26, borderTop: `1px solid ${c.rule}`, fontFamily: "Cond", fontSize: 26, color: c.sub },
        h("div", { width: 12, height: 12, borderRadius: 9999, background: c.accent, marginRight: 14 }),
        h("div", { color: c.accent, fontWeight: 500 }, liveFact.value)
      )
    : h("div", {})
);

const svg = await satori(card, { width: 1200, height: 630, fonts });
const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
writeFileSync(out, png);
console.log(`Wrote ${out} (${(png.length / 1024).toFixed(0)} KB)`);
