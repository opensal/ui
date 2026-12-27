// The server as it ships in the npm package, next to the install tool's files. `opensal mcp` starts it.
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { fileURLToPath } from "node:url"
import { loadCatalog } from "./catalog.mjs"
import { serverFactory } from "./server.mjs"

const here = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))
try { serveStdio(await serverFactory(loadCatalog(here("catalog.json"), here("files.json")))) } catch (e) { console.error(e instanceof Error ? e.message : "The server could not start."); process.exit(1) }
