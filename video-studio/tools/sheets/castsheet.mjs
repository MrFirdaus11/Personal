// usage: node castsheet.mjs <defsModule> <out.png>   (run from engine3d/)
import { createRequire } from "node:module"; import path from "node:path"; import { pathToFileURL } from "node:url";
const require = createRequire(path.resolve("package.json")); const { chromium } = require("playwright");
const { buildCharacter } = await import(pathToFileURL(path.resolve("rig/char.js")));
const { CHARS } = await import(pathToFileURL(path.resolve(process.argv[2])));
const moods = ["smile", "sleep", "scared", "covered", "whisper", "pant", "creepy", "worry"];
let svg = "", defs = ""; const GW = 620;
CHARS.forEach((C, i) => { const r = buildCharacter({ ...C, mood: "smile" }, "f" + i); defs += r.defs; svg += `<g transform="translate(${300 + i * GW},1050)">${r.body}</g><text x="${300 + i * GW}" y="1120" font-size="44" text-anchor="middle" font-family="Arial" font-weight="800">${C.name}</text>`;
  moods.forEach((m, j) => { const r2 = buildCharacter({ ...C, mood: m, sweat: m === "pant" ? 1 : 0 }, `m${i}${j}`); defs += r2.defs; const sc = 0.42, x = 60 + i * GW + (j % 4) * 140, y = 1200 + Math.floor(j / 4) * 260; svg += `<g transform="translate(${x + 60},${y - r2.top * sc * 0.0}) scale(${sc}) translate(0,${-r2.top + 20})"><g transform="translate(0,0)">${r2.body}</g></g><text x="${x + 60}" y="${y + 250}" font-size="22" text-anchor="middle" font-family="Arial">${m}</text>`; }); });
const W = GW * CHARS.length, H = 1760;
const html = `<html><body style="margin:0;background:#dfe5ee"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${svg}</svg></body></html>`;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent(html); await p.screenshot({ path: process.argv[3] }); await b.close(); console.log("sheet", process.argv[3]);
