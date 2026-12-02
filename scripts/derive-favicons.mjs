// The favicon set (owner, 2026-12-02): the brand's gold rhombic grain, a rhomb at dolomite's cleavage angle (4 : 3
// across its diagonals) with a light upper facet over a darker lower one, inside a fine hairline cross that stops short of it (the
// cross hairs of a polarising microscope), as in the header's mark (src/styles/folio/components/brand-mark.css). Writes,
// from the one geometry below:
//   public/assets/img/favicon.svg           the tab icon, on no ground: brass on a light tab strip, champagne on a dark
//                                           one (prefers-color-scheme inside the file)
//   public/assets/img/favicon-32x32.png     the raster fallback, on the Space ground with round corners, so it reads on
//                                           any tab strip
//   public/assets/img/apple-touch-icon.png  180 px, full bleed on the Space ground (the system rounds it)
//   public/favicon.ico                      16 and 32 px PNG images for clients that ask for /favicon.ico
// SiteShell.astro links the SVG, the 32 px PNG and the touch icon. The colours are the Light and Space grain tokens of
// src/styles/folio/00-tokens.css (--obs-grain-hi, --obs-grain-lo, --obs-accent) and the Space ground.
//   node scripts/derive-favicons.mjs          write the four files
//   node scripts/derive-favicons.mjs --check  fail if a file differs from what this script writes (SVG) or has the
//                                             wrong size (rasters)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requireFromRoot = createRequire(path.join(root, "package.json"));
const sharp = createRequire(requireFromRoot.resolve("astro/package.json"))("sharp");

const colours = {
  light: { hi: "#ae8a44", lo: "#57401a", cross: "#765725" },
  space: { hi: "#f2e6c9", lo: "#b09668", cross: "#d2bb8f" }
};
const ground = "#0f1625";

// In a 32-unit box around (16, 16): the rhomb's half diagonals 11.5 and 8.625 (4 : 3), turned 18 degrees as in the
// header; the cross ticks end 1.5 units short of it.
function mark({ scale = 1, tick = 1.25, end = 15 } = {}) {
  const a = 11.5 * scale, b = 8.625 * scale, gapX = 8.6 * scale + 1.5, gapY = 7.4 * scale + 1.5;
  const f = (value) => Number(value.toFixed(3));
  return [
    `<path class="c" stroke-width="${tick}" stroke-linecap="round" d="M16 ${f(16 - end)}V${f(16 - gapY)}M16 ${f(16 + gapY)}V${f(16 + end)}M${f(16 - end)} 16H${f(16 - gapX)}M${f(16 + gapX)} 16H${f(16 + end)}"/>`,
    `<g transform="rotate(-18 16 16)"><path class="h" d="M${f(16 - a)} 16L16 ${f(16 - b)}L${f(16 + a)} 16Z"/><path class="l" d="M${f(16 - a)} 16L16 ${f(16 + b)}L${f(16 + a)} 16Z"/></g>`
  ].join("");
}

const style = (theme) => `.c{stroke:${colours[theme].cross};opacity:.8}.h{fill:${colours[theme].hi}}.l{fill:${colours[theme].lo}}`;

// The tab icon: Light's brass by default, Space's champagne when the browser's chrome is dark.
export const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><style>${style("light")}@media (prefers-color-scheme:dark){${style("space")}}</style>${mark()}</svg>\n`;

// The rasters: Space's colours on the Space ground; the tile has round corners, the touch icon bleeds to the edge.
function groundSvg(size, { rounded, scale, tick, end }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><style>${style("space")}</style>` +
    `<rect width="32" height="32"${rounded ? ' rx="6.5"' : ""} fill="${ground}"/>${mark({ scale, tick, end })}</svg>`;
}

const raster = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// An ICO file whose images are PNG data (every browser since 2008 reads them).
function ico(images) {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([head, ...entries, ...images.map(({ png }) => png)]);
}

const files = {
  svg: path.join(root, "public/assets/img/favicon.svg"),
  png32: path.join(root, "public/assets/img/favicon-32x32.png"),
  touch: path.join(root, "public/assets/img/apple-touch-icon.png"),
  ico: path.join(root, "public/favicon.ico")
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const problems = [];
    if (fs.readFileSync(files.svg, "utf8").replace(/\r\n/g, "\n") !== faviconSvg) problems.push("favicon.svg differs from scripts/derive-favicons.mjs");
    for (const [file, size] of [[files.png32, 32], [files.touch, 180]]) {
      const { width, height, format } = await sharp(file).metadata();
      if (format !== "png" || width !== size || height !== size) problems.push(`${path.basename(file)} is ${format} ${width}x${height}, not png ${size}x${size}`);
    }
    if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
    console.log("Favicons match scripts/derive-favicons.mjs.");
  } else {
    fs.writeFileSync(files.svg, faviconSvg);
    const tile = { rounded: true, scale: .86, tick: 1.4, end: 13.5 };
    const png16 = await raster(groundSvg(16, { ...tile, tick: 1.6 }), 16);
    const png32 = await raster(groundSvg(32, tile), 32);
    fs.writeFileSync(files.png32, png32);
    fs.writeFileSync(files.touch, await raster(groundSvg(180, { rounded: false, scale: .62, tick: .5, end: 12 }), 180));
    fs.writeFileSync(files.ico, ico([{ size: 16, png: png16 }, { size: 32, png: png32 }]));
    for (const file of Object.values(files)) console.log(`${path.relative(root, file)}  ${fs.statSync(file).size} bytes`);
  }
}
