// Serves the registry on this computer, so the shadcn CLI can install from it before there is a public address.
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { basename } from "node:path"

const { homepage } = JSON.parse(readFileSync("registry.config.json", "utf8")), port = Number(new URL(homepage).port || 4173)
createServer((q, r) => { const file = `public/r/${basename(new URL(q.url, homepage).pathname)}`; if (!/^\/r\/[\w-]+\.json$/.test(new URL(q.url, homepage).pathname) || !existsSync(file)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": "application/json" }).end(readFileSync(file)) }).listen(port, "127.0.0.1", () => console.log(`Registry on http://localhost:${port}/r/registry.json. Stop it with Ctrl+C.`))
