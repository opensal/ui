// Installs every web item into a new, empty Vite app with the shadcn CLI, for both editions, then checks types, builds it,
// and opens it in Chrome. Installs every React Native item into a new Expo app, then checks types and bundles it for both phones. Needs network access to ui.shadcn.com.
//   npm run check:install
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium } from "playwright-core"
import { bundlePhoneApp, newPhoneApp, newWebApp, NS, run, serve, showWebApp } from "./new-app.mjs"

const SHADCN = "shadcn@4.24.1"
const HOME = "http://localhost:4173"
execFileSync(process.execPath, ["scripts/build-registry.mjs"], { env: { ...process.env, REGISTRY_HOME: HOME } })
const { items } = JSON.parse(readFileSync("public/r/registry.json", "utf8"))

async function check(edition, browser) {
  const made = await newWebApp(edition), { app, put } = made
  put("components.json", { $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" }, iconLibrary: "lucide" })

  // The base edition uses the -base item where there is one, and the shared item otherwise.
  const names = items.map((i) => i.name).filter((n) => !n.endsWith("-native")), base = names.filter((n) => n.endsWith("-base"))
  const wanted = edition === "sdk" ? names.filter((n) => !n.endsWith("-base")) : [...base, ...names.filter((n) => !n.endsWith("-base") && !base.includes(`${n}-base`) && n !== "clinical-agent")]
  await run(app, "npx", "--yes", SHADCN, "add", ...wanted.map((n) => `${HOME}/r/${n}.json`), "--yes", "--overwrite")

  for (const name of wanted) for (const file of JSON.parse(readFileSync(`public/r/${name}.json`, "utf8")).files ?? [])
    assert.ok(existsSync(join(app, "src", file.target)), `${name}: ${file.target} was not installed`)
  const installed = Object.keys(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).dependencies)
  assert.equal(installed.some((d) => d.startsWith("@ui-sdk/")), edition === "sdk", `${edition}: wrong foundation: ${installed}`)

  await showWebApp(made, edition, browser)
  rmSync(app, { recursive: true, force: true })
  console.log(`${edition}: ${wanted.length} items installed, typed, built and shown correctly in light and dark`)
}

async function checkPhone() {
  const app = await newPhoneApp()
  const wanted = items.map((i) => i.name).filter((n) => n.endsWith("-native")), files = wanted.flatMap((n) => JSON.parse(readFileSync(`public/r/${n}.json`, "utf8")).files)
  writeFileSync(join(app, "components.json"), JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true, tailwind: { config: "", css: "global.css", baseColor: "neutral", cssVariables: true }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" } }))
  await run(app, "npx", "--yes", SHADCN, "add", ...wanted.map((n) => `${HOME}/r/${n}.json`), "--yes", "--overwrite")
  // The CLI drops the comments above the first statement. Nothing else may change.
  const body = (text) => text.replace(/^(\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/)+/, "").trim()
  for (const file of files) assert.ok(body(readFileSync(join(app, file.target), "utf8")) === body(file.content), `${file.target} changed on the way in`)
  await bundlePhoneApp(app)
  rmSync(app, { recursive: true, force: true })
  console.log(`phone: ${wanted.length} items installed, typed, and bundled for Android and iPhone`)
}

const registry = await serve("public", Number(new URL(HOME).port))
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try { for (const edition of ["sdk", "base"]) await check(edition, browser); await checkPhone() } finally { await browser.close(); registry.close(); execFileSync(process.execPath, ["scripts/build-registry.mjs"]) }
