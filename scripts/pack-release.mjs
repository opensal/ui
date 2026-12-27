// Puts together exactly what goes to npm, in dist/npm: the install tool, the MCP server in one file, and what both read.
// cli/ stays marked private, so this folder is the only one npm will publish.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { build } from "vite"

const OUT = "dist/npm", { private: _, ...pkg } = JSON.parse(readFileSync("cli/package.json", "utf8"))
if (!/^\d+\.\d+\.\d+(-[a-z]+\.\d+)?$/.test(pkg.version)) throw new Error(`"${pkg.version}" is not a version like 0.1.0 or 0.1.0-rc.1`)
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })
for (const f of ["opensal.mjs", "lib", "files.json", "README.md", "LICENSE"]) cpSync(join("cli", f), join(OUT, f), { recursive: true })
const { sources, ...catalog } = JSON.parse(readFileSync("dist/mcp/catalog.json", "utf8")), has = JSON.parse(readFileSync("cli/files.json", "utf8")).sources
if (Object.keys(sources).some((id) => !(id in has))) throw new Error("The install tool and the MCP server were built from different files. Run `npm run mcp:build && npm run release:pack`.")
writeFileSync(join(OUT, "catalog.json"), JSON.stringify(catalog))

// Everything the server needs goes into one file, so the package depends on nothing.
const used = new Set()
await build({ configFile: false, logLevel: "error", publicDir: false, ssr: { noExternal: true, target: "node" }, build: { ssr: "mcp/packaged.mjs", outDir: OUT, emptyOutDir: false, target: "node22", minify: false, rolldownOptions: { output: { entryFileNames: "mcp.mjs", codeSplitting: false } } }, plugins: [{ name: "used", generateBundle(_, bundle) { for (const c of Object.values(bundle)) for (const id of Object.keys(c.modules ?? {})) { const dir = /^\0?(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(id)?.[1]; if (dir) used.add(dir) } } }] })
const outside = [...readFileSync(join(OUT, "mcp.mjs"), "utf8").matchAll(/^import .*?from "([^"]+)"/gm)].map((m) => m[1]).filter((m) => !m.startsWith("node:"))
if (outside.length) throw new Error(`mcp.mjs still needs ${outside.join(", ")}`)
const notices = [...used].sort().map((dir) => { const p = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")), file = readdirSync(dir).find((f) => /^licen[sc]e/i.test(f)); if (!file || !p.license) throw new Error(`${relative(".", dir)} has no license file to pass on`); return `${p.name} ${p.version} (${p.license})\n\n${readFileSync(join(dir, file), "utf8").trim()}\n` })
writeFileSync(join(OUT, "THIRD_PARTY_NOTICES.txt"), `mcp.mjs contains these packages.\n\n${notices.join(`\n${"-".repeat(70)}\n\n`)}`)
writeFileSync(join(OUT, "package.json"), JSON.stringify({ ...pkg, publishConfig: { access: "public", registry: "https://registry.npmjs.org/" } }, null, 2) + "\n")
if (!existsSync(join(OUT, "mcp.mjs"))) throw new Error("mcp.mjs was not built")
console.log(`release: ${pkg.name} ${pkg.version} in ${OUT}, with ${notices.length} packages inside the MCP server`)
