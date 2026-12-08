// usage: PAGE=horror.html node hdbg2.mjs outDir '[["name",frame,{"pos":[..],"look":[..],"fov":46,"roll":0}|null],..]'
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const root = process.cwd(); const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".txt": "text/plain" };
const port = 8215 + Math.floor(Math.random() * 500);
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); let f = path.join(root, u.pathname === "/" ? (process.env.PAGE || "horror.html") : u.pathname); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); }).listen(port);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle"] });
const p = await b.newPage({ viewport: { width: 720, height: 1280 } }); p.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 400), (e.stack || "").split("\n").slice(0, 3).join(" | "))); p.on("console", (m) => { if (m.type() === "error") console.log("[err]", m.text().slice(0, 300)); });
await p.goto(`http://localhost:${port}/?dpr=${process.env.DPR || 0.5}`); await p.waitForFunction(() => window.__ready, null, { timeout: 200000 });
const out = process.argv[2]; const shots = JSON.parse(process.argv[3]); fs.mkdirSync(out, { recursive: true });
for (const [name, f, cam] of shots) { await p.evaluate(([ff, c]) => { window.__cam = c || undefined; return window.renderFrame(ff); }, [f, cam]); await p.screenshot({ path: `${out}/${name}.png` }); }
console.log("shots", shots.length); await b.close(); srv.close();
