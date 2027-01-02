// The install tool: it writes only what it says, only inside the project, and never over somebody's own work.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { createHash } from "node:crypto"
import { after, test } from "node:test"
import { managerOf, runner } from "../cli/lib/manager.mjs"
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
  assert.equal(p.text("src/index.css"), `@import "tailwindcss";\n@import "./components/opensal/theme.css";\n@import "./components/opensal/typeface.css";\n\nbody { margin: 0 }\n`); assert.match(p.text("src/components/opensal/theme.css"), /--primary:[\s\S]*body \{/)
  const once = p.all(); assert.match(good(p.add("button")), /0 files written/); assert.deepEqual(p.all(), once)
  for (const [f, id] of Object.entries(JSON.parse(once["opensal.json"]).files)) assert.equal(once[`src/components/opensal/${f}`], f === "typeface.css" ? once["src/components/opensal/typeface.css"] : ALL.sources[id], f)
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
  const p = project(EXPO), said = good(p.add("allergies")); assert.match(said, /npx --no-install expo install .*react-native-svg/); assert.match(p.text("components/opensal/ui/text.tsx"), /from "react-native"/); assert.match(p.text("global.css"), /uniwind";\n@import "\.\/components\/opensal\/theme\.css";/)
  bad(p.add("form-build-screen"), /no React Native version/); const { uniwind: _, ...rest } = EXPO["package.json"].dependencies; bad(project({ ...EXPO, "package.json": { dependencies: rest } }).run("init"), /Set up Uniwind first/); bad(p.run("connect", "mock"), /go through a server/)
})
test("the server route refuses everyone as it is written, holds no key, and never replaces one that is there", () => {
  for (const [files, at, name] of [[VITE, "src/server/clinical.ts", "clinicalHandler"], [{ ...VITE, "package.json": { dependencies: { next: "16", react: "19" } }, "src/app/globals.css": `@import "tailwindcss";` }, "src/app/api/clinical/route.ts", "POST"], [{ "package.json": {} }, "server/clinical.ts", "clinicalHandler"]]) for (const backend of ["clinikapi", "own-api", "mock"]) {
    const p = project(files), said = good(p.run("connect", backend, "--no-install")), text = p.text(at); assert.match(text, new RegExp(`export const ${name} = createClinicalHandler`)); assert.match(text, backend === "clinikapi" ? /if \(!apiKey\) return null/ : /NODE_ENV === "production"\) return null/); if (backend !== "mock") { assert.match(text, /sessionOf[\s\S]*return null[\s\S]*maySee[\s\S]*return false/); assert.match(said, /refuses everyone/) }
    for (const [, from] of text.matchAll(/from "(\.[^"]+)"/g)) assert.ok(existsSync(resolve(dirname(p.at(at)), `${from}.ts`)), from)
    p.put(at, "// ours\n"); bad(p.run("connect", backend, "--no-install", "--overwrite"), /never replaces/); assert.equal(p.text(at), "// ours\n")
  }
  bad(project(VITE).run("connect", "constructor"), /Say what to connect to/); bad(project(VITE).run("connect"), /Say what to connect to/)
})
test("it uses the package manager of the project, then the one that started it, and speaks its language", () => {
  const AGENT = { npm: "npm/10.9.0 node/v22", pnpm: "pnpm/10.28.0 npm/? node/v22", yarn: "yarn/4.6.0 npm/?", yarn1: "yarn/1.22.22 npm/?", bun: "bun/1.4.5 npm/?" }, name = (root, agent) => { const m = managerOf(root, AGENT[agent] ?? ""); return `${m.name}, ${runner(m)}` }
  const empty = project(VITE); empty.put(".git/HEAD", ""); assert.equal(name(empty.root), "npm, npx"); assert.equal(name(empty.root, "pnpm"), "pnpm, pnpm dlx"); assert.equal(name(empty.root, "bun"), "bun, bunx"); assert.equal(name(empty.root, "yarn"), "yarn, yarn dlx"); assert.equal(name(empty.root, "yarn1"), "yarn, npx", "Yarn 1 has no dlx")
  const locked = project({ ...VITE, "pnpm-lock.yaml": "" }); assert.equal(name(locked.root, "npm"), "pnpm, pnpm dlx", "the project's own comes first"); const old = project({ ...VITE, "yarn.lock": "# THIS IS AN AUTOGENERATED FILE.\n# yarn lockfile v1\n" }); assert.equal(name(old.root, "bun"), "yarn, npx")
  const said = project({ ...VITE, "package-lock.json": "", "package.json": { packageManager: "pnpm@10.28.0", dependencies: { react: "19" } } }); assert.equal(name(said.root), "pnpm, pnpm dlx")
  const space = project({ ".git/HEAD": "", "bun.lock": "", "package.json": {}, "apps/web/package.json": { dependencies: {} } }); assert.equal(name(space.at("apps/web"), "npm"), "bun, bunx", "a workspace keeps it at the top"); const inner = project({ "yarn.lock": "", "app/package.json": {}, "app/.git/HEAD": "" }); assert.equal(name(inner.at("app"), "npm"), "npm, npx", "not from outside the repository")
  const p = project({ ...VITE, "pnpm-lock.yaml": "" }); assert.match(good(p.add("button")), /pnpm add --save-exact [^\n]*@ui-sdk/); assert.match(good(p.run("init", "--no-install")), /`pnpm dlx @opensal\/ui add button`/); assert.match(bad(p.run("add", "nothing-like-this"), /There is no item/), /`pnpm dlx @opensal\/ui list`/)
  const q = project(VITE); assert.match(good(q.run("add", "button", "--no-install", "--pm", "bun")), /bun add --exact /); assert.match(good(q.run("--help", "--pm", "bun")), /^bunx @opensal\/ui <command>/m); bad(q.run("add", "button", "--pm", "rm"), /not one of npm, pnpm, yarn, bun/)
})
test("connect fhir writes the sign-in too, which does nothing until it is set up and never runs in production on a store that forgets", () => {
  for (const [files, places] of [[VITE, ["src/server/clinical.ts", "src/server/smart.ts"]], [{ ...VITE, "package.json": { dependencies: { next: "16", react: "19" } }, "src/app/globals.css": `@import "tailwindcss";` }, ["src/app/api/clinical/route.ts", "src/server/smart.ts", "src/app/smart/[step]/route.ts"]], [{ "package.json": { dependencies: { next: "16", react: "19" } }, "app/globals.css": `@import "tailwindcss";` }, ["app/api/clinical/route.ts", "server/smart.ts", "app/smart/[step]/route.ts"]]]) {
    const p = project(files), said = good(p.run("connect", "fhir", "--no-install")), kept = p.text(places[1]); assert.match(said, /refuses everyone until somebody has signed in/); assert.match(said, /never commit them/)
    for (const at of places) for (const [, from] of p.text(at).matchAll(/from "(\.[^"]+)"/g)) assert.ok(existsSync(resolve(dirname(p.at(at)), `${from}.ts`)), `${at}: ${from}`)
    assert.match(p.text(places[0]), /smart\?\.connection\(request\)[\s\S]*createFhirAdapter\(\{ \.\.\.connection/); assert.match(kept, /NODE_ENV === "production"\) return null/); assert.doesNotMatch(kept, /patient\/[\w*]+\.\w*[cud]/)
    // One file that is already there stops all of them, before anything is written.
    const q = project(files); q.put(places.at(-1), "// ours\n"); bad(q.run("connect", "fhir", "--no-install"), /never replaces/); assert.equal(q.text(places.at(-1)), "// ours\n"); assert.ok(!existsSync(q.at(places[0])))
  }
})
test("a project that only had the server route still gets the colors when it adds a component", () => {
  const p = project({ "package.json": {} }); good(p.run("connect", "mock", "--no-install")); bad(p.add("button"), /No CSS file/); p.put("web/main.css", `@import "tailwindcss";`); good(p.run("add", "button", "--no-install", "--css", "web/main.css")); assert.equal(p.text("web/main.css"), `@import "tailwindcss";\n@import "../components/opensal/theme.css";\n@import "../components/opensal/typeface.css";\n`); good(p.add("card"))
})
test("the typeface is Figtree, another one is a word away, and later commands keep the choice", () => {
  const p = project(VITE), file = "src/components/opensal/typeface.css", kept = () => JSON.parse(p.text("opensal.json")).typeface
  assert.match(good(p.run("init", "--no-install")), /The typeface is Figtree\.[\s\S]*@fontsource-variable\/figtree@[\s\S]*@fontsource-variable\/geist-mono@/); assert.match(p.text(file), /@import "@fontsource-variable\/figtree";/); assert.match(p.text(file), /--typeface-figtree/)
  for (const id of ["figtree", "sn-pro", "geist", "hanken-grotesk"]) { const said = good(p.run("init", "--typeface", id, "--no-install")); if (id !== "figtree") assert.match(said, new RegExp(`fontsource-variable/${id}@`)); assert.equal(kept(), id); assert.ok(p.text(file).includes(`@import "@fontsource-variable/${id}";`) && p.text(file).includes(`--typeface: var(--typeface-${id});`)); assert.ok(p.text("src/components/opensal/theme.css").includes(`--typeface-${id}:`)) }
  good(p.add("button")); good(p.run("update", "--no-install")); assert.equal(kept(), "hanken-grotesk"); assert.equal(p.run("status", "--strict").code, 0); assert.equal(p.text("src/index.css").match(/typeface\.css/g).length, 1)
  bad(p.run("init", "--typeface", "comic"), /not one of figtree, hanken-grotesk, sn-pro, geist, or none/); bad(p.run("init", "--typeface", "constructor"), /not one of/)
  const said = good(p.run("init", "--typeface", "none", "--no-install")); assert.doesNotMatch(said, /fontsource/); assert.doesNotMatch(p.text(file), /@import|:root/); const own = project(VITE); good(own.run("init", "--typeface", "none", "--no-install")); assert.ok(!existsSync(own.at(file))); assert.doesNotMatch(own.text("src/index.css"), /typeface/)
})
test("a typeface file somebody edited is theirs", () => {
  const p = project(VITE), file = "src/components/opensal/typeface.css"; good(p.run("init", "--no-install")); p.put(file, `${p.text(file)}/* ours */\n`); assert.match(good(p.run("status")), /Changed by you:[\s\S]*typeface\.css/)
  assert.match(good(p.run("init", "--typeface", "geist", "--no-install")), /You changed src\/components\/opensal\/typeface\.css/); assert.match(p.text(file), /figtree";[\s\S]*ours/); assert.equal(JSON.parse(p.text("opensal.json")).typeface, "figtree"); good(p.run("init", "--typeface", "geist", "--no-install", "--overwrite")); assert.match(p.text(file), /geist";/); assert.doesNotMatch(p.text(file), /ours/)
})
test("a project set up before there was a choice keeps SN Pro, and is told how to move", () => {
  const p = project(VITE), file = "src/components/opensal/typeface.css"; good(p.add("button")); const { typeface: _, ...lock } = JSON.parse(p.text("opensal.json")); delete lock.files["typeface.css"]; lock.version = "0.1.0+old"; p.put("opensal.json", lock); rmSync(p.at(file)); p.put("src/index.css", VITE["src/index.css"].replace("\n", '\n@import "./components/opensal/theme.css";\n'))
  assert.match(good(p.run("update", "--no-install")), /The typeface is SN Pro\. It is the one this project started with[\s\S]*--typeface figtree/); assert.match(p.text(file), /sn-pro";/); assert.match(good(p.run("init", "--typeface", "figtree", "--no-install")), /The typeface is Figtree/)
})
test("a project from when Hanken Grotesk was the default keeps it when the default changes", () => {
  // 0.2.0 wrote no rule for its default, so the new theme alone would have changed the typeface and loaded no font for it.
  const old = `/* The typeface. */\n@import "@fontsource-variable/hanken-grotesk";\n@import "@fontsource-variable/geist-mono";\n`, file = "src/components/opensal/typeface.css", from020 = (text) => { const p = project(VITE); good(p.add("button")); const lock = JSON.parse(p.text("opensal.json")); lock.typeface = "hanken-grotesk"; lock.files["typeface.css"] = createHash("sha256").update(old).digest("hex").slice(0, lock.files["typeface.css"].length); p.put("opensal.json", lock); p.put(file, text); return p }
  const p = from020(old); assert.doesNotMatch(good(p.run("update", "--no-install")), /The typeface is/); assert.match(p.text(file), /hanken-grotesk";[\s\S]*--typeface: var\(--typeface-hanken-grotesk\)/); assert.equal(JSON.parse(p.text("opensal.json")).typeface, "hanken-grotesk"); assert.equal(p.run("status", "--strict").code, 0)
  const theirs = from020(`${old}/* ours */\n`); assert.match(good(theirs.run("update", "--no-install")), /To keep Hanken Grotesk, add this to[\s\S]*--typeface-hanken-grotesk/); assert.equal(theirs.text(file), `${old}/* ours */\n`)
})
test("in Expo the typeface is a theme value, and the tool shows what builds it into the app", () => {
  const p = project(EXPO), said = good(p.run("init", "--typeface", "geist", "--no-install")); assert.match(p.text("components/opensal/typeface.css"), /--font-sans: "Geist";/); assert.match(said, /expo-google-fonts\/geist@/); assert.match(said, /"expo-font"[\s\S]*geist\/600SemiBold\/Geist_600SemiBold\.ttf[\s\S]*GeistMono_400Regular\.ttf/); assert.doesNotMatch(good(p.add("button")), /expo-font"/)
})
test("mistakes get plain words that say what to do", () => {
  const p = project(VITE); bad(p.add("buton"), /closest are button/); bad(p.add("pateint-summary"), /patient-summary/); bad(p.add("constructor"), /no item called/); bad(p.add("../../x"), /no item called/); bad(p.run("add"), /Say what to add/); bad(p.run("frob"), /no "frob" command/); bad(p.run("add", "button", "--frob"), /Unknown option/); bad(p.run("status"), /isn't set up/); bad(p.run("update"), /Nothing is installed/); bad(p.run("list", "zzzz"), /Nothing matches/)
  bad(project({}).run("init"), /no package\.json/); bad(project({ ...VITE, "opensal.json": "{" }).run("status"), /can't be read/); bad(project({ ...VITE, "opensal.json": "{}" }).run("status"), /missing something/); bad(project({ ...VITE, "src/index.css": "body {}" }).run("init"), /need Tailwind CSS 4/); assert.match(good(p.run()), /add <item/); assert.match(good(p.run("list", "blood")), /blood-pressure/); assert.match(good(project({ ...VITE, "src/index.css": `@import "tailwindcss";\n:root { --background: red }` }).run("init")), /colors of its own/)
})
test("packages: only what is missing, with the project's own package manager, and other versions are left alone", () => {
  const need = missingPackages({ packages: { clsx: "^2.1.1", "tailwind-merge": "^2.0.0" } }, ["clsx@2.1.1", "tailwind-merge@3.7.3", "d3-scale@4.0.3", "@types/d3-scale@4.0.9", "react-native-svg"]); assert.deepEqual(need, { add: ["d3-scale@4.0.3"], dev: ["@types/d3-scale@4.0.9"], expo: ["react-native-svg"], differ: [{ name: "tailwind-merge", has: "^2.0.0", version: "3.7.3" }] })
  assert.deepEqual(commands("pnpm", need).map((c) => c.join(" ")), ["pnpm add --save-exact d3-scale@4.0.3", "pnpm add --save-exact --save-dev @types/d3-scale@4.0.9", "npx --no-install expo install react-native-svg"]); assert.equal(commands("bun", need)[1].join(" "), "bun add --exact --dev @types/d3-scale@4.0.9")
  for (const [f, m] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["package-lock.json", "npm"]]) assert.equal(readProject(project({ ...VITE, [f]: "" }).root).manager.name, m)
  assert.deepEqual(parseJsonc(`{ "a": "http://x/* no */", /* b */ "c": [1, 2,], // d\n "e": ",}" }`), { a: "http://x/* no */", c: [1, 2], e: ",}" })
})
test("the tool has no network code, no install scripts and no packages of its own, and can't be published by accident", () => {
  const pkg = JSON.parse(readFileSync("cli/package.json", "utf8")); assert.equal(pkg.private, true); assert.equal(pkg.scripts, undefined); assert.equal(pkg.dependencies, undefined)
  for (const f of ["opensal.mjs", ...readdirSync("cli/lib").map((x) => `lib/${x}`)]) { const text = readFileSync(join("cli", f), "utf8"); assert.doesNotMatch(text, /\bfetch\(|node:(?:https?|net|dns|tls)|homedir|process\.env\[/, f); for (const [, from] of text.matchAll(/^import .* from "([^"]+)"/gm)) assert.match(from, /^(?:node:|\.\.?\/)/, f) }
})

test("a color theme is a word away, light and dark, and later commands keep it", () => {
  const p = project(VITE); good(p.run("init", "--no-install")); assert.ok(!existsSync(join(p.root, "src/components/opensal/colors.css")), "nothing extra for the default colors")
  const said = good(p.run("init", "--theme", "editorial", "--no-install")), css = p.text("src/components/opensal/colors.css"); assert.match(said, /The color theme is Editorial/); assert.match(css, /:root \{\n  --background: #F9F6F0;/); assert.match(css, /\.dark \{\n  --background: #141412;/); assert.match(css, /--font-title: "Source Serif 4"/); assert.match(said, /@fontsource-variable\/source-serif-4@/); assert.doesNotMatch(css, /status-(critical|high|low|normal|pending)/)
  assert.match(p.text("src/index.css"), /theme\.css";\n@import "[^"]*typeface\.css";\n@import "[^"]*colors\.css";/); assert.equal(JSON.parse(p.text("opensal.json")).theme, "editorial")
  good(p.run("add", "button", "--no-install")); assert.equal(p.text("src/components/opensal/colors.css"), css, "adding an item leaves it alone"); assert.match(good(p.run("init", "--theme", "forest", "--no-install")), /best in the dark/)
  good(p.run("init", "--theme", "default", "--no-install")); assert.doesNotMatch(p.text("src/components/opensal/colors.css"), /--background/); bad(p.run("init", "--theme", "neon"), /not one of the color themes/)
})

// ---- The questions of `create` ----
const { ask, canAsk } = await import("../cli/lib/ask.mjs"), Q = await import("../cli/lib/questions.mjs"), { PassThrough } = await import("node:stream")
const ABOUT = { folder: "my-clinic", typefaces: ALL.typefaces, themes: ALL.themes }, KEY = { enter: "\r", down: "\u001b[B", up: "\u001b[A", left: "\u001b[D", space: " ", stop: "\u0003", clear: "\u0015" }
/** Presses keys the way a person does, and gives the answers and everything that was drawn. */
async function press(keys, { known = {}, columns = 90, rows = 40 } = {}) {
  const input = Object.assign(new PassThrough(), { isTTY: true, raw: false, setRawMode(on) { this.raw = on } }), output = Object.assign(new PassThrough(), { isTTY: true, columns, rows }); let drawn = ""; output.on("data", (d) => (drawn += d))
  const done = ask({ next: (a) => Q.questions({ ...known, ...a }, known, ABOUT), words: Q.inWords, last: "Create my-clinic", input, output, env: {} })
  for (const k of keys) { input.write(KEY[k] ?? k); await new Promise((r) => setTimeout(r, 8)) }
  const answers = await done; await new Promise((r) => setImmediate(r)); assert.equal(input.raw, false, "the terminal is given back"); assert.ok(drawn.endsWith("\u001b[?25h"), "and its cursor"); return { answers, drawn }
}
test("Enter all the way makes the usual app, and every question fits the kind of app", async () => {
  const web = await press(Array(7).fill("enter")); assert.deepEqual(Q.complete(web.answers, ABOUT), { kind: "full-ehr", server: "later", host: "later", theme: "default", typeface: "figtree", extras: [], id: "com.myclinic.app", name: "My Clinic" }); assert.match(web.drawn, /1 of 7/); assert.doesNotMatch(web.drawn, /app stores/)
  const phone = await press(["down", "enter", "down", "enter", ...Array(5).fill("enter")]); assert.equal(phone.answers.kind, "provider-app"); assert.equal(phone.answers.server, "later"); assert.match(phone.drawn, /This can’t change after the first release/); assert.doesNotMatch(phone.drawn, /Add anything else/)
  for (const [n, kind] of [[2, "book-a-doctor"], [3, "patient-portal"]]) { const r = await press([...Array(n).fill("down"), ...Array(7).fill("enter")]); assert.equal(r.answers.kind, kind); assert.match(r.drawn, /This can’t change after the first release/); assert.doesNotMatch(r.drawn, /Add anything else|address of your/) }
  const both = await press(["up", ...Array(8).fill("enter")]); assert.equal(both.answers.kind, "both"); assert.match(both.drawn, /app stores/); assert.match(both.drawn, /Add anything else/)
})
test("an answer can be typed, ticked, changed and gone back to, and a flag is never asked about", async () => {
  const known = { kind: "provider-app", theme: "sand" }, r = await press(["up", "enter", "http://x.example", "enter", "clear", "https://ehr.example.com", "enter", "down", "enter", "Harbor", "enter", "left", "enter", "enter", "enter", "enter"], { known }); assert.doesNotMatch(r.drawn, /Which colors/); assert.match(r.drawn, /Write the whole address/)
  assert.deepEqual(r.answers, { server: "https://ehr.example.com", name: "Harbor", id: "com.harbor.app", typeface: "figtree" }, "going back keeps what was typed")
  const t = await press(["space", "down", "down", "space", "up", "space", "space", "enter", "down", "enter", "enter", "enter"], { known: { kind: "full-ehr", name: "A", host: "docker", theme: "default", typeface: "geist" } }); assert.deepEqual(t.answers.extras, ["video", "claims"]); assert.match(t.drawn, /\[x\] Video visits/)
})
test("stopping makes nothing, and no line is ever wider than the window", async () => {
  assert.equal((await press(["enter", "stop"])).answers, null)
  for (const columns of [28, 44, 80]) { const { drawn } = await press(Array(7).fill("enter"), { columns, rows: 12 }); for (const line of drawn.replace(/\u001b\[[\d;?]*[A-Za-z]/g, "").split(/[\r\n]/)) assert.ok(line.length < columns, `${columns}: ${line}`) }
})
test("nothing is asked in a script, in CI or where the cursor can't move", () => {
  const on = { isTTY: true, setRawMode() {} }, out = { isTTY: true }; assert.ok(canAsk(on, out, { TERM: "xterm" })); for (const [i, o, e] of [[{}, out, {}], [on, {}, {}], [on, out, { CI: "1" }], [on, out, { TERM: "dumb" }]]) assert.ok(!canAsk(i, o, e))
})
test("names and ids are safe to write down, and a wrong one says what to do", () => {
  assert.equal(Q.nameFrom("my-clinic_2"), "My Clinic 2"); assert.equal(Q.nameFrom("..."), "My Clinic"); assert.equal(Q.idFrom("Élan Santé"), "com.elansante.app"); assert.equal(Q.idFrom("24 Care"), "com.app24care.app"); assert.equal(Q.idFrom("診療所"), "com.app.app")
  for (const t of ["A & B’s Clinic (North)", "Élan Santé", "診療所"]) assert.equal(Q.wrongName(t), "", t); for (const t of ['x"y', "$(id)", "`id`", "a\nB=1", "a\\", "<b>", "#", "", "x".repeat(41)]) assert.ok(Q.wrongName(t), t)
  for (const t of ["com.myclinic.app", "org.Example.a2"]) assert.equal(Q.wrongId(t), "", t); for (const t of ["myclinic", "com.my-clinic.app", "com..app", "com.1a.app", "com.a.app;x"]) assert.ok(Q.wrongId(t), t)
  for (const t of ["http://a.example", "https://u:p@a.example", "https://a.example/?key=1", "javascript:alert(1)", "ehr.example.com"]) assert.ok(Q.wrongServer(t), t)
  const p = project(VITE); bad(p.run("create", "x", "--name", "$(id)"), /--name: Use letters/); bad(p.run("create", "x", "--extras", "video,fax"), /"fax" is not one of the extras/); bad(p.run("create", "x", "--template", "full-ehr", "--app-id", "com.a.b"), /is for a phone app/); bad(p.run("create", "x", "--template", "provider-app", "--extras", "video"), /are for the Full EHR/); bad(p.run("create", "x", "--host", "mars"), /"mars" is not one of the hosts: docker, vercel, or later/); bad(p.run("create", "x", "--template", "provider-app", "--host", "docker"), /are for the Full EHR/); bad(p.run("host", "docker"), /made from the Full EHR template/); bad(p.run("create", "x", "--theme", "pink"), /is not one of the color themes/); bad(p.run("add", "button", "--yes"), /--yes goes with create/); assert.ok(!existsSync(p.at("x")))
})
