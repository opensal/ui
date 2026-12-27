// The install tool: it writes only what it says, only inside the project, and never over somebody's own work.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { createHash } from "node:crypto"
import { after, test } from "node:test"
import { missingPackages, commands } from "../cli/lib/packages.mjs"
import { parseJsonc, readProject } from "../cli/lib/project.mjs"

const sha = (t) => createHash("sha256").update(t).digest("hex")
const TOOL = resolve("cli"), made = [], ALL = JSON.parse(readFileSync("cli/files.json", "utf8"))
after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })))
const temp = () => { const d = mkdtempSync(join(tmpdir(), "opensal-tool-")); made.push(d); return d }
const VITE = { "package.json": { dependencies: { react: "19.3.1" } }, "tsconfig.json": `{ // the usual\n "compilerOptions": { "paths": { "@/*": ["./src/*"], }, } }`, "src/index.css": `@import "tailwindcss";\n\nbody { margin: 0 }\n` }
const EXPO = { "package.json": { dependencies: { expo: "58", "react-native": "0.88", uniwind: "1", react: "19" } }, "tsconfig.json": { compilerOptions: { paths: { "@/*": ["./*"] } } }, "global.css": `@import "tailwindcss";\n@import "uniwind";\n` }
function project(files) {
  const root = temp(), at = (f) => join(root, f), put = (f, text) => { mkdirSync(dirname(at(f)), { recursive: true }); writeFileSync(at(f), typeof text === "string" ? text : JSON.stringify(text)) }
  for (const [f, t] of Object.entries(files)) put(f, t)
  const run = (...args) => { const r = spawnSync(process.execPath, [join(TOOL, "opensal.mjs"), ...args], { cwd: root, encoding: "utf8" }); return { code: r.status, said: r.stdout + r.stderr } }
  const all = () => Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).sort().map((f) => [f.slice(root.length + 1), readFileSync(f, "utf8")]))
  return { root, at, put, run, all, text: (f) => readFileSync(at(f), "utf8"), add: (...n) => run("add", ...n, "--no-install") }
}
const good = (r) => { assert.equal(r.code, 0, r.said); return r.said }, bad = (r, words) => { assert.equal(r.code, 1, r.said); assert.match(r.said, words); assert.doesNotMatch(r.said, /\n\s+at /, "no stack trace"); return r.said }

test("an item brings its files, the colors and a list of packages, and adding it again changes nothing", () => {
  const p = project(VITE), said = good(p.add("button")); assert.match(said, /Added button/); assert.match(said, /npm install --save-exact .*@ui-sdk\/react@/)
  assert.equal(p.text("src/index.css"), `@import "tailwindcss";\n@import "./components/opensal/theme.css";\n\nbody { margin: 0 }\n`); assert.match(p.text("src/components/opensal/theme.css"), /--primary:[\s\S]*body \{/)
  const once = p.all(); assert.match(good(p.add("button")), /0 files written/); assert.deepEqual(p.all(), once)
  for (const [f, id] of Object.entries(JSON.parse(once["opensal.json"]).files)) assert.equal(once[`src/components/opensal/${f}`], ALL.sources[id], f)
})
test("a dry run says everything and changes nothing", () => {
  const p = project(VITE), before = p.all(), said = good(p.run("add", "allergies", "--dry-run")); assert.deepEqual(p.all(), before); for (const w of [/Nothing was changed/, /blocks\/allergies\.tsx/, /theme\.css";` to src\/index\.css/, /run `npm install/]) assert.match(said, w)
  assert.match(good(p.run("connect", "mock", "--dry-run")), /write src\/server\/clinical\.ts/); assert.deepEqual(p.all(), before)
})
test("a file somebody changed is left alone and named, unless they say to replace it", () => {
  const p = project(VITE), f = "src/components/opensal/ui/button.tsx"; good(p.add("button")); const was = p.text(f); p.put(f, `${was}// ours\n`)
  good(p.add("card")); assert.match(p.text(f), /ours/); assert.match(good(p.run("status")), /Changed by you:\n {2}src\/components\/opensal\/ui\/button\.tsx/); assert.equal(p.run("status", "--strict").code, 1)
  good(p.run("update", "--no-install")); assert.match(p.text(f), /ours/); good(p.run("update", "--no-install", "--overwrite")); assert.equal(p.text(f), was); assert.equal(p.run("status", "--strict").code, 0)
  p.put(f, was.replaceAll("\n", "\r\n")); assert.equal(p.run("status", "--strict").code, 0, "Windows line endings are not an edit"); rmSync(p.at(f)); assert.match(good(p.run("status")), /Missing/); good(p.run("update", "--no-install")); assert.equal(p.text(f), was)
})
test("a file that was there before the tool is never taken for its own", () => {
  const p = project({ ...VITE, "src/components/opensal/ui/button.tsx": "export const Mine = 1\n" }); assert.match(good(p.add("button")), /left alone:\n {2}src\/components\/opensal\/ui\/button\.tsx/); assert.equal(p.text("src/components/opensal/ui/button.tsx"), "export const Mine = 1\n")
  assert.match(good(p.add("card")), /left alone/, "it still says so the next time")
})
test("a new version updates what nobody touched, moves every item together, and points out what it left", () => {
  // A copy of the tool as if one release later: button and utils have new text.
  const later = temp(); cpSync(TOOL, later, { recursive: true }); const p = project(VITE); good(p.add("button", "card")); const next = structuredClone(ALL), change = (f) => { const old = ALL.items.button.builds.web.files[f], text = `${ALL.sources[old]}// next\n`, id = sha(text); next.sources[id] = text; for (const i of Object.values(next.items)) for (const b of Object.values(i.builds)) if (b.files[f] === old) b.files[f] = id }
  change("ui/button.tsx"); change("lib/utils.ts"); next.version = "0.0.1+next"; writeFileSync(join(later, "files.json"), JSON.stringify(next)); const newer = (...a) => { const r = spawnSync(process.execPath, [join(later, "opensal.mjs"), ...a], { cwd: p.root, encoding: "utf8" }); return { code: r.status, said: r.stdout + r.stderr } }
  p.put("src/components/opensal/ui/button.tsx", "// ours\n"); assert.match(good(newer("status")), /has other files/); const said = good(newer("add", "alert", "--no-install")); assert.match(said, /all 2 items move/); assert.match(said, /newer or different text[\s\S]*ui\/button\.tsx/)
  assert.match(p.text("src/components/opensal/lib/utils.ts"), /\/\/ next\n$/); assert.equal(p.text("src/components/opensal/ui/button.tsx"), "// ours\n"); assert.match(good(newer("update", "--no-install")), /ui\/button\.tsx/, "and says it again until it is dealt with")
})
test("an item this version no longer has comes off the list, and its files stay", () => {
  const p = project(VITE); good(p.add("card")); const lock = JSON.parse(p.text("opensal.json")); lock.items.push("old-thing"); lock.files["ui/old-thing.tsx"] = sha("old\n"); p.put("opensal.json", lock); p.put("src/components/opensal/ui/old-thing.tsx", "old\n")
  const said = good(p.run("update", "--no-install")); assert.match(said, /has no old-thing/); assert.match(said, /No item uses this file any more[\s\S]*old-thing\.tsx/); assert.equal(p.text("src/components/opensal/ui/old-thing.tsx"), "old\n"); assert.deepEqual(JSON.parse(p.text("opensal.json")).items, ["card"])
})
test("a copy of the tool with one wrong byte writes nothing at all", () => {
  const broken = temp(); cpSync(TOOL, broken, { recursive: true }); const files = structuredClone(ALL), id = files.items.card.builds.web.files["ui/card.tsx"]; files.sources[id] += " "; writeFileSync(join(broken, "files.json"), JSON.stringify(files))
  const p = project(VITE), before = p.all(), r = spawnSync(process.execPath, [join(broken, "opensal.mjs"), "add", "card", "--no-install"], { cwd: p.root, encoding: "utf8" }); assert.equal(r.status, 1); assert.match(r.stderr, /Nothing was written/); assert.deepEqual(p.all(), before)
})
test("nothing is ever written outside the project", () => {
  const out = temp(), lock = { version: "x", target: "web", dir: "src/components/opensal", items: ["button"], files: {} }
  for (const dir of ["../elsewhere", "/tmp/elsewhere", "src/../../elsewhere"]) { const p = project(VITE), before = p.all(); bad(p.run("init", "--dir", dir), /outside this project/); assert.deepEqual(p.all(), before); const q = project({ ...VITE, "opensal.json": { ...lock, dir } }); bad(q.add("card"), /outside this project/) }
  bad(project(VITE).run("init", "--css", "../x.css"), /outside this project/); bad(project({ ...VITE, "opensal.json": { ...lock, css: "../x.css" } }).add("card"), /outside this project/)
  const p = project(VITE); mkdirSync(p.at("src/components")); symlinkSync(out, p.at("src/components/opensal")); bad(p.add("button"), /link to somewhere outside/); assert.deepEqual(readdirSync(out), [])
  const q = project(VITE); writeFileSync(join(out, "victim.tsx"), "safe"); mkdirSync(q.at("src/components/opensal/ui"), { recursive: true }); symlinkSync(join(out, "victim.tsx"), q.at("src/components/opensal/ui/button.tsx")); bad(q.run("add", "button", "--no-install", "--overwrite"), /outside/); assert.equal(readFileSync(join(out, "victim.tsx"), "utf8"), "safe")
  bad(project({ ...VITE, "opensal.json": { ...lock, files: { "../../../../etc/passwd": "x" } } }).run("status"), /isn't one of ours/)
})
test("one project keeps one edition, and the Base UI edition never brings UI SDK", () => {
  const p = project(VITE); assert.doesNotMatch(good(p.run("add", "button", "data-server", "--target", "web-base", "--no-install")), /@ui-sdk/); assert.ok(existsSync(p.at("src/components/opensal/base-ui/button.tsx"))); bad(p.run("add", "card", "--target", "web"), /already set up/); bad(p.add("clinical-agent"), /Base UI edition/)
  bad(project(VITE).run("init", "--target", "native"), /Expo project/); bad(project(EXPO).run("init", "--target", "web"), /React Native project/); bad(project(VITE).run("init", "--target", "phone"), /not one of/)
})
test("an Expo app gets the phone files, and Expo picks the versions of its own packages", () => {
  const p = project(EXPO), said = good(p.add("allergies")); assert.match(said, /npx --no-install expo install .*react-native-svg/); assert.match(p.text("components/opensal/blocks/allergies.tsx"), /react-native/); assert.match(p.text("global.css"), /uniwind";\n@import "\.\/components\/opensal\/theme\.css";/)
  bad(p.add("form-build-screen"), /no React Native version/); const { uniwind: _, ...rest } = EXPO["package.json"].dependencies; bad(project({ ...EXPO, "package.json": { dependencies: rest } }).run("init"), /Set up Uniwind first/); bad(p.run("connect", "mock"), /go through a server/)
})
test("the server route refuses everyone as it is written, holds no key, and never replaces one that is there", () => {
  for (const [files, at, name] of [[VITE, "src/server/clinical.ts", "clinicalHandler"], [{ ...VITE, "package.json": { dependencies: { next: "16", react: "19" } }, "src/app/globals.css": `@import "tailwindcss";` }, "src/app/api/clinical/route.ts", "POST"], [{ "package.json": {} }, "server/clinical.ts", "clinicalHandler"]]) for (const backend of ["clinikehr", "own-api", "mock"]) {
    const p = project(files), said = good(p.run("connect", backend, "--no-install")), text = p.text(at); assert.match(text, new RegExp(`export const ${name} = createClinicalHandler`)); assert.match(text, backend === "clinikehr" ? /if \(!apiKey\) return null/ : /NODE_ENV === "production"\) return null/); if (backend !== "mock") { assert.match(text, /sessionOf[\s\S]*return null[\s\S]*maySee[\s\S]*return false/); assert.match(said, /refuses everyone/) }
    for (const [, from] of text.matchAll(/from "(\.[^"]+)"/g)) assert.ok(existsSync(resolve(dirname(p.at(at)), `${from}.ts`)), from)
    p.put(at, "// ours\n"); bad(p.run("connect", backend, "--no-install", "--overwrite"), /never replaces/); assert.equal(p.text(at), "// ours\n")
  }
  bad(project(VITE).run("connect", "constructor"), /Say what to connect to/); bad(project(VITE).run("connect"), /Say what to connect to/)
})
test("a project that only had the server route still gets the colors when it adds a component", () => {
  const p = project({ "package.json": {} }); good(p.run("connect", "mock", "--no-install")); bad(p.add("button"), /No CSS file/); p.put("web/main.css", `@import "tailwindcss";`); good(p.run("add", "button", "--no-install", "--css", "web/main.css")); assert.equal(p.text("web/main.css"), `@import "tailwindcss";\n@import "../components/opensal/theme.css";\n`); good(p.add("card"))
})
test("mistakes get plain words that say what to do", () => {
  const p = project(VITE); bad(p.add("buton"), /closest are button/); bad(p.add("pateint-summary"), /patient-summary/); bad(p.add("constructor"), /no item called/); bad(p.add("../../x"), /no item called/); bad(p.run("add"), /Say what to add/); bad(p.run("frob"), /no "frob" command/); bad(p.run("add", "button", "--frob"), /Unknown option/); bad(p.run("status"), /isn't set up/); bad(p.run("update"), /Nothing is installed/); bad(p.run("list", "zzzz"), /Nothing matches/)
  bad(project({}).run("init"), /no package\.json/); bad(project({ ...VITE, "opensal.json": "{" }).run("status"), /can't be read/); bad(project({ ...VITE, "opensal.json": "{}" }).run("status"), /missing something/); bad(project({ ...VITE, "src/index.css": "body {}" }).run("init"), /need Tailwind CSS 4/); assert.match(good(p.run()), /opensal add/); assert.match(good(p.run("list", "blood")), /blood-pressure/); assert.match(good(project({ ...VITE, "src/index.css": `@import "tailwindcss";\n:root { --background: red }` }).run("init")), /colors of its own/)
})
test("packages: only what is missing, with the project's own package manager, and other versions are left alone", () => {
  const need = missingPackages({ packages: { clsx: "^2.1.1", "tailwind-merge": "^2.0.0" } }, ["clsx@2.1.1", "tailwind-merge@3.7.3", "d3-scale@4.0.3", "@types/d3-scale@4.0.9", "react-native-svg"]); assert.deepEqual(need, { add: ["d3-scale@4.0.3"], dev: ["@types/d3-scale@4.0.9"], expo: ["react-native-svg"], differ: [{ name: "tailwind-merge", has: "^2.0.0", version: "3.7.3" }] })
  assert.deepEqual(commands("pnpm", need).map((c) => c.join(" ")), ["pnpm add --save-exact d3-scale@4.0.3", "pnpm add --save-exact --save-dev @types/d3-scale@4.0.9", "npx --no-install expo install react-native-svg"]); assert.equal(commands("bun", need)[1].join(" "), "bun add --exact --dev @types/d3-scale@4.0.9")
  for (const [f, m] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["package-lock.json", "npm"]]) assert.equal(readProject(project({ ...VITE, [f]: "" }).root).manager, m)
  assert.deepEqual(parseJsonc(`{ "a": "http://x/* no */", /* b */ "c": [1, 2,], // d\n "e": ",}" }`), { a: "http://x/* no */", c: [1, 2], e: ",}" })
})
test("the tool has no network code, no install scripts and no packages of its own, and can't be published by accident", () => {
  const pkg = JSON.parse(readFileSync("cli/package.json", "utf8")); assert.equal(pkg.private, true); assert.equal(pkg.scripts, undefined); assert.equal(pkg.dependencies, undefined)
  for (const f of ["opensal.mjs", ...readdirSync("cli/lib").map((x) => `lib/${x}`)]) { const text = readFileSync(join("cli", f), "utf8"); assert.doesNotMatch(text, /\bfetch\(|node:(?:https?|net|dns|tls)|homedir|process\.env\[/, f); for (const [, from] of text.matchAll(/^import .* from "([^"]+)"/gm)) assert.match(from, /^(?:node:|\.\.?\/)/, f) }
})
