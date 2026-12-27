// Installs every web item into a new, empty Vite app with the shadcn CLI, for both editions, then checks types, builds it,
// and opens it in Chrome. Installs every React Native item into a new Expo app, then checks types and bundles it for both phones. Needs network access to ui.shadcn.com.
//   npm run registry && npm run check:install
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { extname, join } from "node:path"
import { chromium } from "playwright-core"

const SHADCN = "shadcn@4.24.1"
const { name: NS, homepage: HOME } = JSON.parse(readFileSync("registry.config.json", "utf8"))
const { dependencies, devDependencies } = JSON.parse(readFileSync("package.json", "utf8"))
const pick = (from, ...names) => Object.fromEntries(names.map((n) => [n, from[n]]))
const { items } = JSON.parse(readFileSync("public/r/registry.json", "utf8"))

const run = (cwd, cmd, ...args) => new Promise((done, fail) => {
  const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, CI: "1" } })
  let out = ""
  child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d))
  child.on("close", (code) => code === 0 ? done(out) : fail(new Error(`${cmd} ${args.join(" ")} failed\n${out}`)))
})
const serve = async (root, port) => {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" }
  const server = createServer((q, r) => {
    const path = join(root, new URL(q.url, "http://x").pathname), file = path.endsWith("/") ? path + "index.html" : path
    if (!existsSync(file)) return r.writeHead(404).end()
    r.writeHead(200, { "content-type": types[extname(file)] ?? "text/plain" }).end(readFileSync(file))
  }).listen(port)
  await new Promise((done, fail) => server.once("listening", done).once("error", fail))
  return server
}

const APP = `import { createRoot } from "react-dom/client"
import { Button } from "@/components/${NS}/ui/button"
import { Checkbox } from "@/components/${NS}/ui/checkbox"
import { Field, FieldLabel, Input } from "@/components/${NS}/ui/field"
import { Status } from "@/components/${NS}/clinical/status"
import { LabTrend } from "@/components/${NS}/charts/lab-trend"
/*AGENT*/
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <main className="bg-card">
    <Status kind="critical" />
    <Field name="substance"><FieldLabel>Allergic to</FieldLabel><Input /></Field>
    <Checkbox aria-label="Told to me by the patient" />
    <Button personOnly>Acknowledge result</Button>
    <LabTrend title="Lab trend" summary="One result" name="HbA1c" unit="%" range={{ low: 4, high: 5.6 }} points={[{ at: "2026-12-01", value: 7.8 }]} />
  </main>,
)
`

async function check(edition, browser) {
  const app = mkdtempSync(join(tmpdir(), `${NS}-${edition}-`)), put = (path, text) => writeFileSync(join(app, path), typeof text === "string" ? text : JSON.stringify(text, null, 2))
  mkdirSync(join(app, "src"))
  put("package.json", { name: "install-check", private: true, type: "module", dependencies: pick(dependencies, "react", "react-dom"), devDependencies: pick(devDependencies, "vite", "typescript", "tailwindcss", "@tailwindcss/vite", "@vitejs/plugin-react", "@types/react", "@types/react-dom") })
  put("tsconfig.json", { compilerOptions: { target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, types: ["vite/client"], paths: { "@/*": ["./src/*"] } }, include: ["src"] })
  put("vite.config.js", `import tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nexport default { base: "./", plugins: [react(), tailwindcss()], resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } } }\n`)
  put("components.json", { $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" }, iconLibrary: "lucide" })
  put("index.html", `<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`)
  put("src/index.css", `@import "tailwindcss";\n`)
  await run(app, "npm", "install", "--no-audit", "--no-fund")

  // The base edition uses the -base item where there is one, and the shared item otherwise.
  const names = items.map((i) => i.name).filter((n) => !n.endsWith("-native")), base = names.filter((n) => n.endsWith("-base"))
  const wanted = edition === "sdk" ? names.filter((n) => !n.endsWith("-base")) : [...base, ...names.filter((n) => !n.endsWith("-base") && !base.includes(`${n}-base`) && n !== "clinical-agent")]
  await run(app, "npx", "--yes", SHADCN, "add", ...wanted.map((n) => `${HOME}/r/${n}.json`), "--yes", "--overwrite")

  for (const name of wanted) for (const file of JSON.parse(readFileSync(`public/r/${name}.json`, "utf8")).files ?? [])
    assert.ok(existsSync(join(app, "src", file.target)), `${name}: ${file.target} was not installed`)
  const installed = Object.keys(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).dependencies)
  assert.equal(installed.some((d) => d.startsWith("@ui-sdk/")), edition === "sdk", `${edition}: wrong foundation: ${installed}`)

  put("src/main.tsx", APP.replace("/*AGENT*/", edition === "sdk" ? `import { createClinicalAgent } from "@/components/${NS}/lib/clinical-agent"\nObject.assign(window, { createClinicalAgent })` : ""))
  await run(app, "npx", "tsc", "--noEmit"); await run(app, "npx", "vite", "build")

  const site = await serve(join(app, "dist"), 0), page = await browser.newPage(), errors = []
  page.on("pageerror", (e) => errors.push(String(e)))
  await page.goto(`http://localhost:${site.address().port}/`)
  const look = (dark) => page.evaluate((on) => {
    document.documentElement.classList.toggle("dark", on)
    const of = (el) => getComputedStyle(el).backgroundColor
    return { page: of(document.body), button: of(document.querySelector("button:not([role])")), card: of(document.querySelector("main")), pill: parseFloat(getComputedStyle(document.querySelector("button:not([role])")).borderRadius) >= 20, radius: getComputedStyle(document.documentElement).getPropertyValue("--radius").trim() }
  }, dark)
  const T = JSON.parse(readFileSync("public/r/theme.json", "utf8")).cssVars, rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`
  await page.getByRole("button", { name: "Acknowledge result" }).waitFor()
  await page.addStyleTag({ content: "* { transition: none !important }" })
  for (const [dark, vars] of [[false, T.light], [true, T.dark]]) assert.deepEqual(await look(dark), { page: rgb(vars.background), button: rgb(vars.primary), card: rgb(vars.card), pill: true, radius: T.light.radius })
  assert.ok(await page.getByText("Critical", { exact: true }).isVisible()); await page.getByLabel("Allergic to").fill("Penicillin")
  assert.deepEqual(errors, [])
  site.close(); rmSync(app, { recursive: true, force: true })
  console.log(`${edition}: ${wanted.length} items installed, typed, built and shown correctly in light and dark`)
}

async function checkPhone() {
  const app = mkdtempSync(join(tmpdir(), `${NS}-phone-`)), here = "apps/expo-example", KEEP = ["assets", "index.ts", "App.tsx", "Screens.tsx", "Apps.tsx", "Main.tsx", "Gallery.tsx", "metro.config.js", "global.css", "styling-env.d.ts", "tsconfig.json", "app.json", "package.json", "package-lock.json"]
  for (const file of KEEP) cpSync(join(here, file), join(app, file), { recursive: true })
  for (const file of ["App.tsx", "Screens.tsx", "Apps.tsx", "Main.tsx", "Gallery.tsx", "global.css"]) writeFileSync(join(app, file), readFileSync(join(app, file), "utf8").replaceAll("./src/native/", `./components/${NS}/`).replaceAll("./src/shared/", `./components/${NS}/shared/`))
  const wanted = items.map((i) => i.name).filter((n) => n.endsWith("-native")), files = wanted.flatMap((n) => JSON.parse(readFileSync(`public/r/${n}.json`, "utf8")).files)
  const json = JSON.parse(readFileSync(join(app, "package.json"), "utf8"))
  // Leave what a new Expo app with Uniwind has. The items have to bring the rest.
  for (const list of [json.dependencies, json.devDependencies]) for (const name of Object.keys(list)) if (/^(@rn-primitives|@types\/d3|d3-|clsx|tailwind-merge|class-variance|react-native-svg)/.test(name)) delete list[name]
  writeFileSync(join(app, "package.json"), JSON.stringify(json, null, 2)); rmSync(join(app, "package-lock.json"))
  writeFileSync(join(app, "tsconfig.json"), JSON.stringify({ extends: "expo/tsconfig.base", compilerOptions: { strict: true, paths: { "@/*": ["./*"] } } }))
  writeFileSync(join(app, "components.json"), JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true, tailwind: { config: "", css: "global.css", baseColor: "neutral", cssVariables: true }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" } }))
  await run(app, "npm", "install", "--no-audit", "--no-fund")
  await run(app, "npx", "--yes", SHADCN, "add", ...wanted.map((n) => `${HOME}/r/${n}.json`), "--yes", "--overwrite")
  // The CLI drops the comments above the first statement. Nothing else may change.
  const body = (text) => text.replace(/^(\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/)+/, "").trim()
  for (const file of files) assert.ok(body(readFileSync(join(app, file.target), "utf8")) === body(file.content), `${file.target} changed on the way in`)
  await run(app, "npx", "tsc", "--noEmit")
  for (const platform of ["android", "ios"]) await run(app, "npx", "expo", "export", "--platform", platform, "--output-dir", `out-${platform}`)
  rmSync(app, { recursive: true, force: true })
  console.log(`phone: ${wanted.length} items installed, typed, and bundled for Android and iPhone`)
}

const registry = await serve("public", Number(new URL(HOME).port))
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try { for (const edition of ["sdk", "base"]) await check(edition, browser); await checkPhone() } finally { await browser.close(); registry.close() }
