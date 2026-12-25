import { createServer } from "node:http"
import { existsSync, readFileSync } from "node:fs"
import { extname, join } from "node:path"
import { chromium } from "playwright-core"

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" }
/** Serves the built demo and opens Chrome. Call `stop` when done. */
export async function start(root = "dist") {
  const server = createServer((q, r) => { const p = join(root, new URL(q.url, "http://x").pathname), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "text/plain" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d))
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
  return { browser, url: `http://localhost:${server.address().port}`, stop: async () => { await browser.close(); server.close() } }
}
