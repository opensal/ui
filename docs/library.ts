// The same tools the MCP server gives an agent, run in this page. The catalog is big, so it only loads when someone asks.
import { openLibrary, type Catalog } from "../mcp/library.mjs"

let opening: Promise<ReturnType<typeof openLibrary>> | undefined
export const loadLibrary = () => (opening ??= import("./generated/catalog.json?raw").then((m) => openLibrary(JSON.parse(m.default) as Catalog)))
