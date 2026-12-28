// Packs our own install tool as npm would, and uses it to install every item into new apps: Vite in both editions, and Expo.
// Then checks types, builds and opens or bundles them, and asks the server route it writes for a record, which it must refuse.
//   npm run registry && npm run release:pack && npm run check:tool        (or `npm run check:tool web`, `web-base`, `native`)
import assert from "node:assert/strict"
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright-core"
import { bundlePhoneApp, newPhoneApp, newWebApp, NS, run, showWebApp } from "./new-app.mjs"

const { items } = JSON.parse(readFileSync("cli/files.json", "utf8")), wants = process.argv[2] ? [process.argv[2]] : ["web", "web-base", "native"]
const box = mkdtempSync(join(tmpdir(), `${NS}-tool-`))
await run(resolve("dist/npm"), "npm", "pack", "--pack-destination", box)
await run(box, "tar", "-xzf", readdirSync(box).find((f) => f.endsWith(".tgz")))
assert.deepEqual(readdirSync(join(box, "package")).sort(), ["LICENSE", "README.md", "THIRD_PARTY_NOTICES.txt", "catalog.json", "files.json", "lib", "mcp.mjs", "opensal.mjs", "package.json"], "the package holds only what it should")
const tool = (app, ...args) => run(app, process.execPath, join(box, "package/opensal.mjs"), ...args)
const allFor = (target) => Object.values(items).filter((i) => i.builds[target] ?? (target === "web-base" && !i.builds.web?.packages.some((p) => p.startsWith("@ui-sdk/")) && i.builds.web)).map((i) => i.name)

async function web(target, browser) {
  const edition = target === "web" ? "sdk" : "base", made = await newWebApp(edition), { app } = made, names = allFor(target)
  await tool(app, "add", ...names, "--target", target); await tool(app, "status", "--strict")
  const has = Object.keys(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).dependencies); assert.equal(has.some((d) => d.startsWith("@ui-sdk/")), edition === "sdk")
  await showWebApp(made, edition, browser, "Hanken Grotesk")
  for (const [id, name] of [["sn-pro", "SN Pro"], ["geist", "Geist"], ["figtree", "Figtree"]]) { await tool(app, "init", "--typeface", id); await showWebApp(made, edition, browser, name) }
  for (const backend of ["clinikehr", "own-api", "mock"]) {
    await tool(app, "connect", backend); await run(app, "npx", "tsc", "--noEmit"); await run(app, "npx", "vite", "build", "--ssr", "src/server/clinical.ts", "--outDir", `server-${backend}`)
    const file = join(app, `server-${backend}/clinical.js`); assert.ok(existsSync(file)); const { clinicalHandler } = await import(pathToFileURL(file).href), was = { mode: process.env.NODE_ENV, key: process.env.CLINIKEHR_API_KEY }
    const ask = async () => (await clinicalHandler(new Request("http://localhost/api/clinical", { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost", "sec-fetch-site": "same-origin" }, body: JSON.stringify({ operation: "list", patientId: "p1", type: "allergies" }) }))).status
    process.env.CLINIKEHR_API_KEY = "made-up"; for (const mode of ["production", "development"]) { process.env.NODE_ENV = mode; const status = await ask(); assert.ok(status >= 400 && status < 500, `${backend} answered ${status} to a stranger in ${mode}`) }
    for (const [k, v] of [["NODE_ENV", was.mode], ["CLINIKEHR_API_KEY", was.key]]) if (v === undefined) delete process.env[k]; else process.env[k] = v
    rmSync(join(app, "src/server"), { recursive: true })
  }
  await tool(app, "status", "--strict"); rmSync(app, { recursive: true, force: true })
  console.log(`${target}: ${names.length} items installed, typed, built and shown correctly in all four typefaces, and the server route refuses strangers`)
}
async function phone() {
  const app = await newPhoneApp(), names = allFor("native")
  await tool(app, "add", ...names); await tool(app, "status", "--strict"); await bundlePhoneApp(app); rmSync(app, { recursive: true, force: true })
  console.log(`native: ${names.length} items installed, typed, and bundled for Android and iPhone`)
}

const browser = wants.some((w) => w !== "native") && await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try { for (const w of wants) await (w === "native" ? phone() : web(w, browser)) } finally { if (browser) await browser.close(); rmSync(box, { recursive: true, force: true }) }
