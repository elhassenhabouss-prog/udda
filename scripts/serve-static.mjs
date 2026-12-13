// Minimal static server to test the production export locally, mounted under the same base path as GitHub Pages.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT ?? 4173);
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/udda";
const ROOT = "out";
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain", ".ico": "image/x-icon" };

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/" && BASE) { res.writeHead(302, { Location: `${BASE}/` }); return res.end(); }
  if (BASE && !url.pathname.startsWith(`${BASE}/`) && url.pathname !== BASE) return send404(res);
  let path = normalize(join(ROOT, decodeURIComponent(url.pathname.slice(BASE.length))));
  if (!path.startsWith(ROOT)) return send404(res);
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!existsSync(path)) return send404(res);
  res.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
  createReadStream(path).pipe(res);
}).listen(PORT, () => console.log(`UDDA static build: http://localhost:${PORT}${BASE}/`));

function send404(res) {
  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  const page = join(ROOT, "404.html");
  if (existsSync(page)) createReadStream(page).pipe(res); else res.end("Not found");
}
