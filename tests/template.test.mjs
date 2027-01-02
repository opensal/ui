// Making a project from a template, and moving it to a newer version without losing anybody's work.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { after, test } from "node:test"
import { hasClash, merge3, mergeJson } from "../cli/lib/merge.mjs"

const box = mkdtempSync(join(tmpdir(), "opensal-template-test-")), TOOL = resolve("cli/opensal.mjs"), REAL = resolve("dist/templates/full-ehr"), sha = (t) => createHash("sha256").update(t).digest("hex")
after(() => rmSync(box, { recursive: true, force: true }))
const real = JSON.parse(readFileSync(join(REAL, "template.json"), "utf8"))
const tool = (cwd, ...args) => { const r = spawnSync(process.execPath, [TOOL, ...args], { cwd, encoding: "utf8", env: { ...process.env, npm_config_user_agent: "" } }); return { ok: r.status === 0, text: r.stdout + r.stderr } }
const at = (app, p) => join(app, p), read = (app, p) => readFileSync(at(app, p), "utf8"), save = (app, p, t) => writeFileSync(at(app, p), t)
let n = 0
/** The version after the one we have now. */
const NEXT = real.version.replace(/\d+$/, (n) => String(Number(n) + 1))
/** Another version of the template: change is { path: (text) => text, or null to drop it }. */
function release(version, change = {}, more = {}) {
  const files = { ...real.files }, sources = { ...real.sources }
  for (const [p, make] of Object.entries(change)) { const text = make(sources[files[p]]); if (text === null) delete files[p]; else { files[p] = sha(text); sources[sha(text)] = text } }
  const to = join(box, `t${n++}`); mkdirSync(to); writeFileSync(join(to, "template.json"), JSON.stringify({ ...real, version, files, sources, ...more })); return to
}
function make(name = `app${n++}`, ...args) { const r = tool(box, "create", name, "--template", REAL, "--no-install", ...args); assert.ok(r.ok, r.text); return join(box, name) }
const git = (app, ...args) => assert.equal(spawnSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args], { cwd: app }).status, 0)
const PLACES = "features/frame/places.ts", FRAME = "features/frame/app-frame.tsx", README = "README.md", COMING = "features/parts/logo.tsx"

test("a new project has every file, its packages with exact versions, and passes its own check", () => {
  const app = make("My Clinic"), pkg = JSON.parse(read(app, "package.json"))
  for (const p of Object.keys(real.files)) assert.ok(existsSync(at(app, p)), p)
  assert.equal(pkg.name, "my-clinic"); for (const [k, v] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) assert.match(v, /^\d+\.\d+\.\d+(-[\w.]+)?$/, k)
  assert.ok(pkg.dependencies["@ui-sdk/react"] && pkg.dependencies["@fontsource/caveat"]); const s = tool(app, "status", "--strict"); assert.ok(s.ok, s.text); assert.match(s.text, /Made from full-ehr/)
  const base = JSON.parse(read(make(undefined, "--target", "web-base"), "package.json")).dependencies; assert.ok(base["@base-ui/react"] && !base["@ui-sdk/react"])
})
test("the provider app is made for phones, keeps its own fonts, and has no key, no secret and nothing that is kept on the device", () => {
  const r = tool(box, "create", "Our Providers", "--template", resolve("dist/templates/provider-app"), "--no-install"); assert.ok(r.ok, r.text); const app = join(box, "Our Providers"), pkg = JSON.parse(read(app, "package.json")), made = JSON.parse(readFileSync("dist/templates/provider-app/template.json", "utf8"))
  assert.equal(pkg.name, "our-providers"); assert.ok(pkg.dependencies["expo-router"] && !pkg.dependencies["@ui-sdk/react"] && !pkg.dependencies.next); const s = tool(app, "status", "--strict"); assert.ok(s.ok, s.text); assert.match(s.text, /Made from provider-app/); assert.doesNotMatch(r.text, /expo-font/)
  for (const [path, id] of Object.entries(made.files)) if (/\.tsx?$/.test(path)) { const text = made.sources[id]; assert.doesNotMatch(text, /AsyncStorage|localStorage|sessionStorage|expo-file-system|expo-sqlite|console\./, path); if (path !== "data/server.ts") assert.doesNotMatch(text, /\bfetch\(|expo-secure-store/, path); assert.doesNotMatch(text, /#[0-9a-f]{6}\b/i, path) }
  // One file asks the clinic's server, in one place, and keeps the session behind the phone's own lock. Nothing about a patient is ever kept.
  const server = made.sources[made.files["data/server.ts"]]; assert.equal(server.match(/\bfetch\(/g).length, 1); assert.match(server, /credentials: "omit"/); assert.deepEqual([...server.matchAll(/setItemAsync\((\w+), (\w+|"yes"), (\w+)/g)].map((m) => m.slice(1)), [["SESSION", "next", "HERE"], ["WORD", "word", "FACE"], ["HAS", "\"yes\"", "HERE"]]); assert.equal(server.match(/setItemAsync/g).length, 3)
  // Anybody can read these three in a built app, so each is an address or a yes.
  assert.deepEqual([...new Set(Object.values(made.sources).flatMap((t) => t.match(/EXPO_PUBLIC_[A-Z]\w*/g) ?? []))].sort(), ["EXPO_PUBLIC_PASSKEYS", "EXPO_PUBLIC_SAMPLE", "EXPO_PUBLIC_SERVER"])
  // Passkeys wait for somebody to turn them on, in the app and on the iPhone's own list.
  assert.match(server, /const PASSKEYS = process\.env\.EXPO_PUBLIC_PASSKEYS === "yes"/); assert.match(made.sources[made.files["app.config.ts"]], /if \(!on \|\| !server\?\.startsWith\("https:\/\/"\)\) return app/)
})
test("the apps for patients keep nothing, ask no server by themselves, have no made-up people in a real build, and share the same files", () => {
  const all = ["book-a-doctor", "patient-portal"].map((name) => {
    const r = tool(box, "create", name, "--template", resolve(`dist/templates/${name}`), "--yes", "--no-install"); assert.ok(r.ok, r.text); const app = join(box, name), s = tool(app, "status", "--strict"); assert.ok(s.ok, s.text); assert.match(s.text, new RegExp(`Made from ${name}`))
    const made = JSON.parse(readFileSync(`dist/templates/${name}/template.json`, "utf8")); for (const [path, id] of Object.entries(made.files)) if (/\.tsx?$/.test(path)) { const text = made.sources[id]; assert.doesNotMatch(text, /AsyncStorage|localStorage|sessionStorage|expo-sqlite|expo-secure-store|console\.|\bfetch\(/, path); assert.doesNotMatch(text, /#[0-9a-f]{6}\b/i, path) }
    // Any six numbers open the made-up record, so it is off unless somebody asks for it.
    const index = made.sources[made.files["data/index.ts"]]; assert.match(index, /__DEV__ \|\| process\.env\.EXPO_PUBLIC_SAMPLE === "yes"/); assert.match(index, /source: Source = only\(sample\)/)
    assert.deepEqual([...new Set(Object.values(made.sources).flatMap((t) => t.match(/EXPO_PUBLIC_[A-Z]\w*/g) ?? []))].sort(), ["EXPO_PUBLIC_SAMPLE", "EXPO_PUBLIC_TODAY"]); return (path) => made.sources[made.files[path]]
  })
  for (const path of ["features/parts.tsx", "features/conversation.tsx", "features/map.tsx", "features/broken.tsx", "lib/days.ts", "lib/use-ask.ts", "lib/online.tsx", "lib/look.ts", "lib/phone.ts", "lib/go.ts", "lib/calendar.ts", "lib/calendar.web.ts", "lib/calendar-entry.ts", "lib/paper.ts", "lib/paper.web.ts", "lib/paper-page.ts"]) { assert.ok(all[0](path), path); assert.equal(all[0](path), all[1](path), `${path} is the same in both`) }
  const r = tool(box, "create", "north", "--template", resolve("dist/templates/patient-portal"), "--name", "North Clinic", "--theme", "sand", "--typeface", "hanken-grotesk", "--no-install"), app = join(box, "north"); assert.ok(r.ok, r.text); assert.equal(JSON.parse(read(app, "app.json")).expo.name, "North Clinic"); assert.match(read(app, "app/_layout.tsx"), /^setColorTheme\("sand"\)$/m); assert.match(read(app, "lib/typeface.web.ts"), /HankenGrotesk_/); assert.doesNotMatch(read(app, "lib/typeface.web.ts"), /igtree/); assert.ok(!existsSync(at(app, ".env.local")), "there is no address to fill in")
  for (const [flag, value] of [["--server", "https://ehr.example.com"], ["--extras", "video"]]) assert.ok(!tool(box, "create", "no-such", "--template", resolve("dist/templates/patient-portal"), flag, value, "--no-install").ok, flag)
})
test("the answers end up in the app: its name, its id, its look and the settings it needs, and no key", () => {
  const PHONE = resolve("dist/templates/provider-app"), r = tool(box, "create", "both-apps", "--template", `${REAL},${PHONE}`, "--name", "A & B’s Clinic", "--theme", "sand", "--typeface", "hanken-grotesk", "--extras", "video,claims", "--server", "https://ehr.example.com/", "--no-install"); assert.ok(r.ok, r.text); assert.match(r.text, /✓ Building +Full EHR and Provider app/)
  const web = join(box, "both-apps/web"), phone = join(box, "both-apps/phone"), env = read(web, ".env.local"), app = JSON.parse(read(phone, "app.json")).expo, layout = read(phone, "app/_layout.tsx")
  assert.match(env, /^APP_NAME="A & B’s Clinic"$/m); for (const k of ["LIVEKIT_URL", "STEDI_API_KEY"]) assert.match(env, new RegExp(`^${k}=$`, "m")); assert.doesNotMatch(env, /STRIPE|ASSEMBLY/); for (const a of [web, phone]) { if (process.platform !== "win32") assert.equal(statSync(at(a, ".env.local")).mode & 0o777, 0o600); git(a, "init", "-q"); assert.equal(spawnSync("git", ["check-ignore", ".env.local"], { cwd: a }).status, 0, "Git leaves the settings out") }
  assert.equal(app.name, "A & B’s Clinic"); assert.equal(app.ios.bundleIdentifier, "com.absclinic.app"); assert.equal(app.android.package, "com.absclinic.app"); assert.match(JSON.stringify(app.plugins), /HankenGrotesk_400Regular/); assert.doesNotMatch(JSON.stringify(app.plugins), /Figtree/); assert.match(read(phone, ".env.local"), /^EXPO_PUBLIC_SERVER=https:\/\/ehr\.example\.com$/m)
  assert.match(layout, /"Hanken Grotesk": require\("@expo-google-fonts\/hanken-grotesk\/400Regular/); assert.match(layout, /^setColorTheme\("sand"\)$/m); assert.match(read(web, "components/opensal/colors.css"), /--primary/)
  const plain = make("plain-one"); assert.match(read(plain, ".env.local"), /^APP_NAME="Plain One"$/m); assert.match(tool(box, "create", "both-apps", "--template", REAL).text, /already has files/)
})
/** A pretended Vercel tool. It writes down what it is asked, and what it is given. */
const FAKE = `#!/usr/bin/env node
const { appendFileSync, readFileSync } = require("node:fs"), a = process.argv.slice(2), send = a[1] === "add" && a[0] === "env" ? readFileSync(0, "utf8") : undefined
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ a, send }) + "\\n")
if (a[0] === "env" && a[1] === "list") console.log(JSON.stringify({ envs: JSON.parse(process.env.FAKE_THERE || "[]").map((key) => ({ key, value: "old-secret-value" })) }))
if (a[0] === "env" && a[2] === process.env.FAKE_REFUSES) { console.error("No: " + send); process.exit(1) }
if (a[0] === "deploy") { if (process.env.FAKE_BROKEN) process.exit(1); console.log(JSON.stringify({ productionUrl: process.env.FAKE_URL })) }
`
test("Vercel gets its settings through its own tool, a person says yes, and no value is ever shown", { skip: process.platform === "win32" }, async () => {
  const { createServer } = await import("node:http"), { spawn } = await import("node:child_process"), { chmodSync } = await import("node:fs"), site = createServer((q, r) => { r.statusCode = q.url === "/api/health" ? 200 : 404; r.end() }); await new Promise((d) => site.listen(0, d))
  const app = make(undefined, "--host", "vercel"), env = read(app, ".env.local"), secret = /^AUTH_SECRET=(.*)$/m.exec(env)[1], scripts = JSON.parse(read(app, "package.json")).scripts, log = at(app, "fake.log"), url = `http://localhost:${site.address().port}`
  assert.match(secret, /^[0-9a-f]{64}$/); assert.equal(scripts.deploy, "node deploy/vercel.mjs"); assert.match(scripts["vercel-build"], /^node db\/setup\.mjs --if-set && next build$/); assert.doesNotMatch(env, /^DB_PASSWORD=./m); assert.match(read(app, ".gitignore"), /^\.vercel$/m)
  save(app, "fake.cjs", FAKE); chmodSync(at(app, "fake.cjs"), 0o755)
  const go = async (more = {}, ...args) => { save(app, "fake.log", ""); const c = spawn(process.execPath, ["deploy/vercel.mjs", ...args], { cwd: app, env: { ...process.env, VERCEL_TOOL: at(app, "fake.cjs"), VERCEL_TOKEN: "t", VERCEL_PROJECT_ID: "p", VERCEL_ORG_ID: "o", FAKE_LOG: log, FAKE_URL: url, ...more }, stdio: ["ignore", "pipe", "pipe"] }); let text = ""; c.stdout.on("data", (d) => (text += d)); c.stderr.on("data", (d) => (text += d)); const code = await new Promise((d) => c.on("close", d)), lines = read(app, "fake.log").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)); return { code, text, lines, sent: Object.fromEntries(lines.filter((l) => l.a[1] === "add").map((l) => [l.a[2], l.send])), deployed: lines.some((l) => l.a[0] === "deploy") } }
  const DB = "postgres://staff:hunter2-made-up@db.example.com/clinic?sslmode=require"
  let r = await go({}); assert.equal(r.code, 1); assert.match(r.text, /Nobody is here to say yes/); assert.deepEqual(r.sent, {})
  r = await go({}, "--yes"); assert.equal(r.code, 1); assert.match(r.text, /There is no database/); assert.ok(!r.deployed)
  save(app, ".env.local", `${env}\nAPP_URL=http://localhost:3000\nDATABASE_URL=${DB}\nMAIL_FROM="Harbor #1 <no-reply@example.com>"\nPORT=3000\n`)
  r = await go({ FAKE_THERE: '["LIVEKIT_URL","AUTH_SECRET"]' }, "--yes"); assert.equal(r.code, 0, r.text); assert.ok(r.deployed); assert.match(r.text, new RegExp(`It is well: ${url}/sign-up`)); assert.match(r.text, /Still on Vercel, and not in your \.env\.local: LIVEKIT_URL\./)
  assert.equal(r.sent.AUTH_SECRET, secret); assert.equal(r.sent.DATABASE_URL, DB); assert.equal(r.sent.MAIL_FROM, "Harbor #1 <no-reply@example.com>"); assert.equal(r.sent.UPLOAD_LIMIT, "4000000"); assert.equal(r.sent.IP_HEADER, "x-vercel-forwarded-for"); for (const k of ["APP_URL", "PORT", "DB_PASSWORD"]) assert.ok(!(k in r.sent), k)
  for (const v of [secret, DB, "hunter2", "old-secret-value"]) { assert.ok(!r.text.includes(v), "said nowhere"); assert.ok(!r.lines.some((l) => l.a.join(" ").includes(v)), "in no command") }
  // Taking a switch away here turns it off there. And with real patients, only a person can say yes.
  const safe = read(app, ".env.local").replace(/^ALLOW_SIGN_UP=yes$/m, ""); save(app, ".env.local", safe); r = await go({}, "--yes"); assert.equal(r.code, 0, r.text); assert.equal(r.sent.ALLOW_SIGN_UP, "no"); assert.doesNotMatch(r.text, /\/sign-up/)
  save(app, ".env.local", safe.replace(/^OPENSAL_SAMPLE=yes$/m, "")); r = await go({}, "--yes"); assert.equal(r.code, 1); assert.match(r.text, /a person has to say yes/); assert.deepEqual(r.sent, {}); save(app, ".env.local", safe)
  r = await go({ FAKE_REFUSES: "DATABASE_URL" }, "--yes"); assert.equal(r.code, 1); assert.ok(!r.deployed); assert.ok(!r.text.includes("hunter2"), "not in what Vercel answers either")
  r = await go({ FAKE_BROKEN: "1" }, "--yes"); assert.equal(r.code, 1); assert.match(r.text, /still runs/); site.close()
})
test("Docker gets two secrets of its own, which are said nowhere, and nothing that is set is ever changed", () => {
  const name = "in-docker", r = tool(box, "create", name, "--template", REAL, "--host", "docker", "--no-install"), app = join(box, name); assert.ok(r.ok, r.text); assert.match(r.text, /npm run deploy +Run it in Docker/)
  const env = read(app, ".env.local"), value = (t, k) => new RegExp(`^${k}=(.*)$`, "m").exec(t)?.[1], secrets = ["DB_PASSWORD", "AUTH_SECRET"].map((k) => value(env, k)); for (const s of secrets) { assert.match(s, /^[0-9a-f]{48,64}$/); assert.ok(!r.text.includes(s)); for (const f of ["opensal.json", "package.json", "compose.yaml", "Dockerfile"]) assert.ok(!read(app, f).includes(s), f) }
  assert.notEqual(value(read(make(undefined, "--host", "docker"), ".env.local"), "AUTH_SECRET"), secrets[1], "every app has its own"); assert.match(JSON.parse(read(app, "package.json")).scripts.deploy, /^docker compose /); assert.match(read(app, ".dockerignore"), /^\.env\*$/m); if (process.platform !== "win32") assert.equal(statSync(at(app, ".env.local")).mode & 0o777, 0o600)
  save(app, ".env.local", env.replace(/^APP_URL=.*$/m, "APP_URL=https://ehr.example.com").replace(/^OPENSAL_SAMPLE=yes$/m, "OPENSAL_SAMPLE=no").replace(/^DB_PASSWORD=.*$/m, "DB_PASSWORD=")); const again = tool(app, "host", "docker"); assert.ok(again.ok, again.text); assert.match(again.text, /New in \.env\.local: DB_PASSWORD\./)
  const now = read(app, ".env.local"); assert.equal(value(now, "APP_URL"), "https://ehr.example.com"); assert.equal(value(now, "OPENSAL_SAMPLE"), "no"); assert.equal(value(now, "AUTH_SECRET"), secrets[1]); assert.equal(now.match(/^DB_PASSWORD=/gm).length, 1); assert.ok(!again.text.includes(value(now, "DB_PASSWORD"))); assert.match(tool(app, "host", "docker").text, /left as they are/)
  const plain = make(); assert.equal(JSON.parse(read(plain, "package.json")).scripts.deploy, undefined); assert.ok(tool(plain, "host", "docker").ok); assert.match(read(plain, ".env.local"), /^APP_NAME=/m)
})
test("it never writes over a folder that has something in it", () => { const d = join(box, "full"); mkdirSync(d); save(d, "mine.txt", "x"); const r = tool(box, "create", "full", "--template", REAL, "--no-install"); assert.ok(!r.ok); assert.match(r.text, /already has files/); assert.equal(read(d, "mine.txt"), "x") })
test("an update brings new files, keeps yours, combines both, and marks what only you can decide", () => {
  const app = make(), next = release(NEXT, {
    [PLACES]: (t) => t.replace('label: "Reports"', 'label: "Reports and numbers"'), [README]: (t) => `${t}\nNew words.\n`, [FRAME]: (t) => t.replace('aria-label="Main"', 'aria-label="Main menu"'), [COMING]: (t) => `${t}\n// newer\n`,
    "app/error.tsx": () => null, "app/not-found.tsx": () => null, "features/new.ts": () => "export const fresh = 1\n",
    "package.json": (t) => { const p = JSON.parse(t); p.dependencies.zod = "4.3.0"; p.dependencies.next = "99.0.0"; return JSON.stringify(p, null, 2) + "\n" },
  }, { notes: { [NEXT]: "Read this once." } })
  save(app, PLACES, `// Our clinic\n${read(app, PLACES).replace('label: "Reports"', 'label: "Our reports"').replace('label: "Billing"', 'label: "Money"')}`)
  save(app, FRAME, `${read(app, FRAME)}\n// our own line\n`); rmSync(at(app, COMING)); save(app, "app/not-found.tsx", `${read(app, "app/not-found.tsx")}\n// ours\n`)
  const pkg = JSON.parse(read(app, "package.json")); pkg.dependencies.next = "16.0.1"; pkg.dependencies.ours = "1.0.0"; save(app, "package.json", JSON.stringify(pkg, null, 2) + "\n"); save(app, "features/ours.ts", "export const ours = 1\n")
  const before = read(app, PLACES), dry = tool(app, "update", "--template", next, "--dry-run"); assert.ok(dry.ok, dry.text); assert.match(dry.text, /Nothing was changed/); assert.equal(read(app, PLACES), before); assert.ok(!existsSync(at(app, "features/new.ts")))
  git(app, "init", "-q"); const dirty = tool(app, "update", "--template", next); assert.ok(!dirty.ok); assert.match(dirty.text, /aren't committed/); git(app, "add", "."); git(app, "commit", "-qm", "start")
  const r = tool(app, "update", "--template", next, "--no-install"); assert.ok(r.ok, r.text); assert.ok(r.text.includes(`${real.version} to ${NEXT}`), r.text); assert.match(r.text, /Read this once/)
  assert.match(read(app, README), /New words/); assert.equal(read(app, "features/new.ts"), "export const fresh = 1\n"); assert.ok(!existsSync(at(app, "app/error.tsx")), "a file nobody touched goes with the template")
  assert.match(read(app, "app/not-found.tsx"), /ours/, "a file you changed stays"); assert.ok(!existsSync(at(app, COMING)), "a file you deleted stays away"); assert.equal(read(app, "features/ours.ts"), "export const ours = 1\n")
  const both = read(app, FRAME); assert.match(both, /Main menu/); assert.match(both, /our own line/); assert.ok(!hasClash(both))
  const clash = read(app, PLACES); assert.ok(hasClash(clash)); assert.match(clash, /Our reports/); assert.match(clash, /Reports and numbers/); assert.match(clash, /^\/\/ Our clinic/)
  const now = JSON.parse(read(app, "package.json")).dependencies; assert.equal(now.zod, "4.3.0"); assert.equal(now.next, "16.0.1"); assert.equal(now.ours, "1.0.0"); assert.match(r.text, /you have "16\.0\.1", the template "99\.0\.0"/)
  const s = tool(app, "status", "--strict"); assert.ok(!s.ok); assert.match(s.text, /still have to choose/)
  const lines = clash.split("\n"), from = lines.findIndex((l) => l.startsWith("<<<<<<<")), to = lines.findIndex((l) => l.startsWith(">>>>>>>")), mid = lines.findIndex((l) => l.startsWith("=======")); save(app, PLACES, [...lines.slice(0, from), ...lines.slice(from + 1, mid), ...lines.slice(to + 1)].join("\n"))
  assert.ok(!/still have to choose/.test(tool(app, "status").text)); git(app, "add", "."); git(app, "commit", "-qm", "updated")
  const again = tool(app, "update", "--template", next, "--no-install"); assert.ok(again.ok, again.text); assert.ok(again.text.includes(`already ${NEXT}`), again.text); assert.equal(spawnSync("git", ["status", "--porcelain"], { cwd: app, encoding: "utf8" }).stdout, "", "the second time there is nothing to do")
})
test("a component you changed is combined with its new version too", () => {
  const app = make(), file = "components/opensal/ui/button.tsx", lock = JSON.parse(read(app, "opensal.json")), new_ = read(app, file), old = new_.replace(/^import \* as React.*\n/m, (l) => `${l}// an older line\n`)
  // Pretend an older version was installed, and that somebody changed the end of it.
  lock.files["ui/button.tsx"] = sha(old); save(app, "opensal.json", JSON.stringify(lock)); save(app, `.opensal/originals/${file}.txt`, old); save(app, file, `${old}\n// ours\n`)
  const r = tool(app, "update", "--template", REAL, "--no-install"); assert.ok(r.ok, r.text); assert.match(r.text, /combined in/); assert.equal(read(app, file), `${new_}\n// ours\n`)
})
test("templates that are wrong, changed on the way, or for another version of the tool are refused", () => {
  const app = make(), before = read(app, "opensal.json"), refused = (folder, why) => { const r = tool(app, "update", "--template", folder, "--no-install"); assert.ok(!r.ok); assert.match(r.text, why); assert.equal(read(app, "opensal.json"), before) }
  const bent = release(NEXT), t = JSON.parse(readFileSync(join(bent, "template.json"), "utf8")); t.sources[t.files[README]] = "something else"; writeFileSync(join(bent, "template.json"), JSON.stringify(t)); refused(bent, /isn't what it should be/)
  for (const path of ["../out.txt", "/etc/out", "a/../../out", ".git/hooks/pre-commit", "node_modules/x.js", ".opensal/originals/x.txt", "C:\\out.txt"]) refused(release(NEXT, { [path]: () => "x" }), /not a safe file name/)
  refused(release("0.0.9"), /older one/); refused(release(NEXT, {}, { ui: "0.99.0" }), /was made with @opensal\/ui 0\.99\.0/); refused(release(NEXT, {}, { name: "other" }), /made from full-ehr/); refused(release(NEXT, {}, { format: 2 }), /newer version of the tool/)
  for (const name of ["x; rm -rf y", "../../x y", "Full", "full-ehr@1", "full-ehr@$(id)"]) { const r = tool(box, "create", "bad", "--template", name, "--no-install"); assert.ok(!r.ok, name); assert.ok(!existsSync(join(box, "bad"))) }
})
test("combining texts never loses a line that only one side changed", () => {
  assert.equal(merge3("a\nb\nc\n", "a\nB\nc\n", "a\nb\nc\nd\n", {}).text, "a\nB\nc\nd\n"); assert.equal(merge3("a\nb\n", "a\n", "a\nb\n", {}).text, "a\n"); assert.equal(merge3("a\n", "x\n", "x\n", {}).clashes, 0); assert.equal(merge3("a\n", "x\n", "y\n", {}).clashes, 1)
  let seed = 7; const r = (k) => (seed = (seed * 48271) % 2147483647) % k
  for (let i = 0; i < 400; i++) {
    // Every line is different, and each side changes lines at least two apart, so there is only one right answer.
    const base = Array.from({ length: 30 }, (_, j) => `line ${i} ${j}`), mine = [...base], theirs = [...base], right = [...base]
    for (let j = r(3); j < 30; j += 3 + r(4)) { const side = r(2) ? mine : theirs, text = r(4) ? `new ${j} ${r(99)}` : null; side[j] = text; right[j] = text }
    const text = (l) => l.filter((x) => x !== null).join("\n") + "\n", got = merge3(text(base), text(mine), text(theirs), {}); assert.equal(got.clashes, 0); assert.equal(got.text, text(right))
  }
  const j = mergeJson({ a: 1, d: { x: 1, y: 1 } }, { a: 2, d: { x: 1, y: 1, z: 1 } }, { a: 1, d: { x: 2 } }); assert.deepEqual(j.value, { a: 2, d: { x: 2, z: 1 } })
})
