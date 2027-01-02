// New, empty apps to install into, for check-install (the shadcn CLI) and check-tool (our own).
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { extname, join } from "node:path"

export const NS = JSON.parse(readFileSync("registry.config.json", "utf8")).name
const { dependencies, devDependencies } = JSON.parse(readFileSync("package.json", "utf8"))
const pick = (from, ...names) => Object.fromEntries(names.map((n) => [n, from[n]]))

export const run = (cwd, cmd, ...args) => new Promise((done, fail) => {
  const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, CI: "1" } })
  let out = ""
  child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d))
  child.on("close", (code) => code === 0 ? done(out) : fail(new Error(`${cmd} ${args.join(" ")} failed\n${out}`)))
})
export const serve = async (root, port) => {
  const types = { ".woff2": "font/woff2", ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" }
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

/** A Vite app with Tailwind CSS and nothing else. */
export async function newWebApp(edition) {
  const app = mkdtempSync(join(tmpdir(), `${NS}-${edition}-`)), put = (path, text) => writeFileSync(join(app, path), typeof text === "string" ? text : JSON.stringify(text, null, 2))
  mkdirSync(join(app, "src"))
  put("package.json", { name: "install-check", private: true, type: "module", dependencies: pick(dependencies, "react", "react-dom"), devDependencies: pick(devDependencies, "vite", "typescript", "tailwindcss", "@tailwindcss/vite", "@vitejs/plugin-react", "@types/react", "@types/react-dom", "@types/node") })
  put("tsconfig.json", { compilerOptions: { target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noUnusedLocals: true, noUnusedParameters: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true, noFallthroughCasesInSwitch: true, noEmit: true, skipLibCheck: true, types: ["vite/client", "node"], paths: { "@/*": ["./src/*"] } }, include: ["src"] })
  put("vite.config.js", `import tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nexport default { base: "./", plugins: [react(), tailwindcss()], resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } } }\n`)
  put("index.html", `<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`)
  put("src/index.css", `@import "tailwindcss";\n`)
  await run(app, "npm", "install", "--no-audit", "--no-fund")
  return { app, put }
}

/** Checks types, builds it, opens it in Chrome, and compares the colors with the design in light and dark. With `face`, that typeface has to be loaded and used. */
export async function showWebApp({ app, put }, edition, browser, face) {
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
  if (face) assert.deepEqual(await page.evaluate(async (name) => { await document.fonts.ready; const button = getComputedStyle(document.querySelector("button:not([role])")).fontFamily; return { asked: button.includes(name), loaded: [...document.fonts].some((f) => f.status === "loaded" && f.family.replace(/["']/g, "") === `${name} Variable`) } }, face), { asked: true, loaded: true }, `${face} is loaded and used`)
  assert.deepEqual(errors, [])
  await page.close(); site.close()
}

/** The example app without any of our files, and without the packages the items have to bring. */
export async function newPhoneApp() {
  const app = mkdtempSync(join(tmpdir(), `${NS}-phone-`)), here = "apps/expo-example", KEEP = ["assets", "index.ts", "App.tsx", "Screens.tsx", "Apps.tsx", "Main.tsx", "Billing.tsx", "SignIn.tsx", "Staff.tsx", "Daily.tsx", "Patients.tsx", "Gallery.tsx", "metro.config.js", "global.css", "styling-env.d.ts", "tsconfig.json", "app.json", "package.json", "package-lock.json"]
  for (const file of KEEP) cpSync(join(here, file), join(app, file), { recursive: true })
  for (const file of ["App.tsx", "Screens.tsx", "Apps.tsx", "Main.tsx", "Billing.tsx", "SignIn.tsx", "Staff.tsx", "Daily.tsx", "Patients.tsx", "Gallery.tsx", "global.css"]) writeFileSync(join(app, file), readFileSync(join(app, file), "utf8").replaceAll("./src/native/", `./components/${NS}/`).replaceAll("./src/shared/", `./components/${NS}/shared/`))
  const json = JSON.parse(readFileSync(join(app, "package.json"), "utf8"))
  // Leave what a new Expo app with Uniwind has. The items have to bring the rest.
  for (const list of [json.dependencies, json.devDependencies]) for (const name of Object.keys(list)) if (/^(@rn-primitives|@types\/d3|d3-|clsx|tailwind-merge|class-variance|react-native-svg)/.test(name)) delete list[name]
  writeFileSync(join(app, "package.json"), JSON.stringify(json, null, 2)); rmSync(join(app, "package-lock.json"))
  writeFileSync(join(app, "tsconfig.json"), JSON.stringify({ extends: "expo/tsconfig.base", compilerOptions: { strict: true, noUnusedLocals: true, noUnusedParameters: true, paths: { "@/*": ["./*"] } } }))
  await run(app, "npm", "install", "--no-audit", "--no-fund")
  return app
}

/** Checks types, then bundles it for both phones. */
export async function bundlePhoneApp(app) {
  await run(app, "npx", "tsc", "--noEmit")
  for (const platform of ["android", "ios"]) await run(app, "npx", "expo", "export", "--platform", platform, "--output-dir", `out-${platform}`)
}
