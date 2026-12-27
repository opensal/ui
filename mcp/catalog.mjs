// Loads the catalog and checks every source file against its hash, so nobody is handed code that was changed on the way.
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

export function loadCatalog(file = fileURLToPath(new URL("../dist/mcp/catalog.json", import.meta.url)), sourcesFile) {
  if (!existsSync(file)) throw new Error("There is no catalog yet. Run `npm run mcp:build` in the OpenSal UI folder first.")
  const catalog = JSON.parse(readFileSync(file, "utf8"))
  // In the npm package the install tool and this server share one copy of the source files.
  if (sourcesFile) catalog.sources = JSON.parse(readFileSync(sourcesFile, "utf8")).sources
  for (const [sha256, text] of Object.entries(catalog.sources)) if (createHash("sha256").update(text).digest("hex") !== sha256) throw new Error("A source file in the catalog does not match its hash. Build it again.")
  return catalog
}
