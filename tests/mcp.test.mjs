// The MCP server and the skills: what an agent is told has to be true, and the server has to give nothing else away.
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { test } from "node:test"
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client"
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio"
import { loadCatalog } from "../mcp/catalog.mjs"
import { createHandler } from "../mcp/http.mjs"
import { openLibrary, TOOLS } from "../mcp/library.mjs"

const catalog = loadCatalog(), library = openLibrary(catalog), names = catalog.items.map((i) => i.name)
const viaStdio = async () => { const c = new Client({ name: "test", version: "1.0.0" }); await c.connect(new StdioClientTransport({ command: "node", args: ["mcp/stdio.mjs"], stderr: "pipe" })); return c }
const viaHttp = async (options) => { const handler = await createHandler(catalog, options), c = new Client({ name: "test", version: "1.0.0" }); await c.connect(new StreamableHTTPClientTransport(new URL("https://mcp.example/"), { fetch: (url, init) => handler(new Request(url, init), "1.2.3.4") })); return c }
const say = (r) => r.content.map((c) => c.text).join("")

for (const [how, open] of [["on this computer", viaStdio], ["over the web", viaHttp]]) test(`an agent can go from a question to a screen, ${how}`, async (t) => {
  const c = await open(); t.after(() => c.close()); const ask = (name, args = {}) => c.callTool({ name, arguments: args })
  const { tools } = await c.listTools(); assert.deepEqual(tools.map((t) => t.name).sort(), Object.keys(TOOLS).sort())
  for (const t of tools) { assert.equal(t.annotations.readOnlyHint, true, t.name); for (const p of Object.keys(t.inputSchema.properties ?? {})) assert.doesNotMatch(p, /key|token|patient|url|path$|secret|code$/i, `${t.name} takes ${p}`) }
  assert.match(say(await ask("search_items", { query: "show a blood test result" })).split("\n")[2], /`lab-results`/)
  const item = say(await ask("view_item", { name: "lab-results" })); for (const part of ["Only a person can acknowledge", "```tsx", "onAcknowledge", "On a phone, use `lab-result`"]) assert.ok(item.includes(part), part)
  assert.ok(say(await ask("view_source", { name: "lab-results" })).includes("personOnly")); const add = await ask("get_add_command", { names: ["lab-results", "allergies"], target: "web-base" }); assert.match(add.structuredContent.command, /^npx @opensal\/ui@latest add lab-results allergies --target web-base$/); assert.doesNotMatch(say(add), /shadcn|localhost/)
  assert.match(say(await ask("safety_checklist", { names: ["lab-results"] })), /critical one needs a note/); assert.match(say(await ask("get_skill", { name: "check-your-work" })), /tired nurse/)
  assert.match(say(await ask("get_add_command", { names: ["prescriptions"], target: "native" })), /On a phone, use medicines/); const lost = await ask("view_item", { name: "lab-result-viewer" }); assert.equal(lost.isError, true); assert.match(say(lost), /closest are lab-result/)
})
test("everyday and clinical words find the right thing", () => {
  const want = { "modal": "dialog", "dropdown": "menu", "vaccine record": "immunizations", "blood pressure entry": "vitals-entry", "meds the patient takes": "reported-medicines", "book an appointment": "booking", "consent form": "consent", "badge for critical": "status", "dob": "date-picker", "pie": "donut-chart", "api key proxy": "data-server", "soap note": "note-editor", "worklist": "data-table", "child height": "growth-chart", "icd diagnosis": "problems", "autocomplete": "combobox", "loading": "skeleton", "telehealth video": "call-note-screen", "patient chart timeline": "chart-story-screen", "form builder": "form-build-screen", "esignature": "sign-paper-screen", "clinic dashboard": "home-day-screen", "pain scale": "fill-scale-screen" }
  for (const [query, name] of Object.entries(want)) assert.ok(library.search_items({ query, limit: 3 }).data.items.some((i) => i.name === name), `${query}: ${library.search_items({ query, limit: 3 }).data.items.map((i) => i.name)}`)
})
test("an agent can write a screen without opening the source: shapes, hooks and playbooks are in the answers", () => {
  const view = (name) => library.view_item({ name }).text
  for (const part of ["interface LabPanel", "interface LabValue", "acknowledged?:", "type AcknowledgeResult", "type SaveOptions"]) assert.ok(view("lab-results").includes(part), part)
  for (const part of ["useRecords<T", '"loading" | "ready" | "error" | "unsupported"', "useActions(patientId", "interface Allergy", "interface Patient"]) assert.ok(view("data").includes(part), part)
  for (const part of ['"demo-0042"', "critical potassium", "records?:", "drop?:"]) assert.ok(view("data-mock").includes(part), part); assert.ok(view("data-server").includes("authorize"))
  assert.deepEqual(library.search_items({ query: "dark mode" }).data.skills, ["set-up-opensal"]); assert.equal(library.search_items({ query: "patient page" }).data.skills[0], "build-a-patient-chart")
})
test("an agent knows the typeface, the choices, and to leave it alone unless asked", async () => {
  const add = (more) => library.get_add_command({ names: ["button"], ...more }), plain = add(), geist = add({ typeface: "geist" })
  assert.doesNotMatch(plain.data.command, /typeface/); assert.match(plain.text, /typeface is Figtree[\s\S]*leave it alone unless the person asks[\s\S]*Hanken Grotesk[\s\S]*SN Pro[\s\S]*Geist/); assert.deepEqual(plain.data.typefaces, { default: "figtree", choices: ["figtree", "hanken-grotesk", "sn-pro", "geist"] })
  assert.match(geist.data.command, /--target web --typeface geist$/); assert.match(geist.text, /whole project to Geist/); assert.equal(geist.data.typefaces.chosen, "geist"); assert.match(add({ typeface: "comic-sans" }).error, /There are figtree, hanken-grotesk, sn-pro, geist/)
  const server = readFileSync("mcp/server.mjs", "utf8"), { font } = JSON.parse(readFileSync("tokens/tokens.json", "utf8")); assert.match(server, /INSTRUCTIONS = "[^\n]*Figtree by default/); assert.deepEqual(JSON.parse(/typeface: z\.enum\((\[.*?\])\)/.exec(server)[1]), Object.keys(font.typefaces)); assert.equal(font.default, "figtree")
  const skill = library.get_skill({ name: "set-up-opensal" }).text; for (const { name } of Object.values(font.typefaces)) assert.ok(skill.includes(name), name); for (const query of ["font", "typeface", "change the font"]) assert.ok(library.search_items({ query }).data.skills.includes("set-up-opensal"), query)
})
test("an agent is told that controls are pills, and never to set it unless asked", async () => {
  for (const name of ["button", "input", "allergies", "calendar"].filter((n) => names.includes(n))) { const v = library.view_item({ name }); assert.match(v.text, /Pill by default/, name); assert.equal(v.data.shape, "pill", name) }
  assert.doesNotMatch(library.view_item({ name: "separator" }).text, /Pill by default/); assert.match(readFileSync("mcp/server.mjs", "utf8"), /INSTRUCTIONS = "[^\n]*pills by default/); assert.match(library.get_skill({ name: "set-up-opensal" }).text, /Controls are pills, with nothing to set/)
  // The look bar is the one part whose job is to change the shape.
  for (const i of catalog.items.filter((x) => !["look-bar", "customize"].includes(x.name))) assert.doesNotMatch(i.example ?? "", /shape="|ShapeProvider/, `${i.name}'s example sets a shape`)
})
test("every item can be viewed, read and added in every version it says it has, and names what exists", () => {
  for (const i of catalog.items) {
    assert.ok(!library.view_item({ name: i.name }).error, i.name)
    for (const target of Object.keys(i.builds)) { const s = library.view_source({ name: i.name, target }); assert.ok(!s.error, `${i.name} ${target}: ${s.error}`); assert.ok(!library.get_add_command({ names: [i.name], target }).error); const installed = `${i.name}${target === "web" ? "" : target === "web-base" ? "-base" : "-native"}`; assert.ok(existsSync(`public/r/${i.builds[target].item}.json`), installed) }
    if (i.example) for (const [, path] of i.example.matchAll(/from "@\/components\/opensal\/([^"]+)"/g)) assert.ok(["ts", "tsx"].some((e) => existsSync(`registry/${path.startsWith("shared/") ? "" : i.builds.web ? "web/" : "native/"}${path}.${e}`)), `${i.name} imports ${path}`)
  }
})
test("skills only name tools, items and parts that exist, and their code type-checks", () => {
  const tools = new Set(Object.keys(TOOLS)), DIR = "docs/skill-samples"; rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR); let n = 0
  for (const s of catalog.skills) {
    assert.match(s.name, /^[a-z-]+$/); assert.ok(s.description.length < 300 && /^Use (when|before)/.test(s.description), s.name); const words = s.text.replace(/```[\s\S]*?```/g, "")
    for (const [, w] of words.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) assert.ok(tools.has(w), `${s.name} names the tool ${w}`)
    for (const [, w] of words.matchAll(/`([a-z]+(?:-[a-z]+)+)`/g)) assert.ok(names.includes(w) || catalog.skills.some((x) => x.name === w) || catalog.templates.some((x) => x.name === w) || /^(bg|text|border|rounded|web|data)-/.test(w), `${s.name} names ${w}`)
    for (const [, kind, code] of s.text.matchAll(/```(tsx?)\n([\s\S]*?)```/g)) writeFileSync(`${DIR}/${s.name}-${n++}.${kind}`, code)
  }
  assert.ok(n >= 6); writeFileSync(`${DIR}/tsconfig.json`, JSON.stringify({ extends: "../tsconfig.json", compilerOptions: { paths: { "@/components/opensal/shared/*": ["../../registry/shared/*"], "@/components/opensal/*": ["../../registry/web/*"] } }, include: ["."] }))
  const r = spawnSync("npx", ["tsc", "--noEmit", "-p", DIR], { encoding: "utf8" }); rmSync(DIR, { recursive: true, force: true }); assert.equal(r.stdout, "")
})
test("an agent finds the template, the guides and what is new, and every address it is given is a real page", () => {
  const t = library.get_template(), own = JSON.parse(readFileSync("templates/full-ehr/template.json", "utf8")); assert.equal(t.data.version, own.version); assert.match(t.text, /create my-clinic --template full-ehr/); assert.match(t.text, /not for real patients/); for (const v of Object.keys(own.notes)) assert.ok(t.text.includes(`**${v}**`), v); assert.match(library.get_template({ name: "shop" }).error, /There are .*full-ehr/); const phone = library.get_template({ name: "provider-app" }); assert.match(phone.text, /create my-provider-app --template provider-app/); assert.match(phone.text, /not for real patients/); for (const other of ["provider-app", "book-a-doctor", "patient-portal"]) { assert.ok(t.text.includes(`\`${other}\``), other); assert.match(library.get_template({ name: other }).text, /not for real patients/) }
  const all = library.find_guide(), routes = readFileSync("docs/routes.ts", "utf8"); assert.ok(all.data.count > 25); for (const g of all.data.guides) assert.ok(routes.includes(`path: "${new URL(g.address).pathname.replace(/\.md$/, "")}"`), g.address)
  for (const [query, path] of Object.entries({ "staff sign-in": "/docs/build/staff-sign-in", "claims": "/docs/build/cms-1500-claims", "smart on fhir": "/docs/data/smart-on-fhir", "expo": "/docs/installation/expo", "dark mode": "/docs/dark-mode" })) assert.match(library.find_guide({ query }).data.guides[0].address, new RegExp(`${path}\\.md$`), query); assert.equal(library.find_guide({ query: "zebra" }).data.count, 0)
  const now = JSON.parse(readFileSync("cli/package.json", "utf8")).version, since = library.whats_new({ since: "0.6.0" }); assert.equal(since.data.newest, now); assert.deepEqual(since.data.versions.slice(-1), ["0.7.0"]); assert.ok(!since.data.versions.includes("0.6.0")); assert.equal(library.whats_new({ since: now }).data.count, 0); assert.ok(library.whats_new({ since: "latest" }).error); assert.ok(!library.whats_new({ since: "0.10.0" }).data.versions.some((v) => /^0\.[0-9]\./.test(v)), "0.10 is newer than 0.9")
})
test("the command begins the way the project runs packages", () => { for (const [package_manager, first] of Object.entries({ npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" })) assert.ok(library.get_add_command({ names: ["button"], package_manager }).data.command.startsWith(`${first} @opensal/ui@latest add button`)); assert.match(library.get_add_command({ names: ["button"] }).data.command, /^npx /) })
test("a job with steps finds its skill", () => { for (const [query, skill] of Object.entries({ "staff sign in": "add-staff-sign-in", "clinic inbox": "build-the-daily-work", "app for patients": "build-an-app-for-patients", "chart tooltip": "show-numbers-in-charts", "phone app": "build-for-phones", "landing page": "build-a-website", "update version": "set-up-opensal", "insurance claim": "bill-an-insurer" })) assert.ok(library.search_items({ query }).data.skills.includes(skill), `${query}: ${library.search_items({ query }).data.skills}`) })
test("the plugin is only Markdown, so adding it runs nothing", () => { const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "plugin"], { encoding: "utf8" }).trim().split("\n"); for (const f of files) assert.match(f, /^plugin\/(skills\/[a-z-]+\/SKILL\.md|\.claude-plugin\/plugin\.json)$/); assert.deepEqual(Object.keys(JSON.parse(readFileSync("plugin/.claude-plugin/plugin.json", "utf8"))).filter((k) => /hook|mcp|command|agent/i.test(k)), []) })
test("nothing in the catalog talks to an agent as if it were its user, or looks like a secret", () => {
  const words = catalog.items.flatMap((i) => [i.title, i.description, ...i.rules, ...i.parts.flatMap((p) => [p.about, ...p.props.map((x) => x.about)])]).join("\n"); assert.doesNotMatch(words, /\bignore (all|any|the|previous)|\byou must\b|\bsystem prompt\b|\bas an ai\b|\brun this\b/i)
  assert.doesNotMatch(JSON.stringify(catalog), /\bsk_|ehr_(live|test)_\w|eyJ[\w-]{10}|-----BEGIN/); assert.doesNotMatch(JSON.stringify(catalog), /\/home\/|\/Users\//)
})
test("a source file that was changed after the build is refused", () => { const bad = structuredClone(catalog), id = Object.keys(bad.sources)[0]; bad.sources[id] += "// changed"; writeFileSync("dist/mcp/bad.json", JSON.stringify(bad)); assert.throws(() => loadCatalog("dist/mcp/bad.json"), /does not match its hash/); rmSync("dist/mcp/bad.json") })
test("over the web: strange input, long bodies and too many calls are refused, and nothing leaks", async () => {
  let clock = 0; const handler = await createHandler(catalog, { addressOf: (_, host) => host, perMinute: 5, perDay: 8, now: () => clock }), call = (body, who = "a", more = {}) => handler(new Request("https://mcp.example/", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...more }, body: typeof body === "string" ? body : JSON.stringify(body) }), who)
  const list = { jsonrpc: "2.0", id: 1, method: "tools/list" }; assert.equal((await call(list)).status, 200); assert.equal((await call("x".repeat(40000))).status, 413); assert.ok((await call("{")).status >= 400); await call(list); await call(list); assert.equal((await call(list)).status, 429); assert.equal((await call(list, "b")).status, 200, "one address can't use up another's")
  clock = 61_000; assert.equal((await call(list)).status, 200); assert.equal((await call(list)).status, 200); assert.equal((await call(list)).status, 429, "the day's limit holds after the minute is over"); assert.equal((await call(list, "a", { "x-forwarded-for": "9.9.9.9" })).status, 429, "a header the caller writes doesn't make them someone else")
  const c = await viaHttp({ perMinute: 1000 }); for (const args of [{ name: "../../etc/passwd" }, { name: "__proto__" }, { name: "constructor" }]) { const r = await c.callTool({ name: "view_item", arguments: args }); assert.equal(r.isError, true); assert.match(say(r), /There is no item/) }
  for (const args of [{ name: "button", token: "x" }, { name: "x".repeat(61) }, {}]) { const r = await c.callTool({ name: "view_item", arguments: args }).catch(() => ({ isError: true })); assert.equal(r.isError, true, JSON.stringify(args)) }
  const file = await c.callTool({ name: "view_source", arguments: { name: "button", file: "../../package.json" } }); assert.equal(file.isError, true); await c.close()
})
test("the plain files of the skills say the same as the server", () => { for (const k of catalog.skills) assert.equal(readFileSync(`docs/public/skills/${k.name}.md`, "utf8"), k.text) })
test("the hosted server answers at its address, sends people to the docs, and stops a flood without keeping anything", async (t) => {
  const { default: worker } = await import("../mcp/worker.mjs"); let left = 20, keys = new Set(); const env = { PER_MINUTE: { limit: async ({ key }) => { keys.add(key); return { success: left-- > 0 } } } }
  const go = (path, init = {}) => worker.fetch(new Request(`https://mcp.opensal.dev${path}`, { ...init, headers: { "cf-connecting-ip": "1.2.3.4", ...init.headers } }), env)
  const c = new Client({ name: "test", version: "1.0.0" }); await c.connect(new StreamableHTTPClientTransport(new URL("https://mcp.opensal.dev"), { fetch: async (url, init) => { const r = new Request(url, init), h = new Headers(r.headers); h.set("cf-connecting-ip", "1.2.3.4"); return worker.fetch(new Request(r, { headers: h }), env) } })); t.after(() => c.close())
  assert.match(say(await c.callTool({ name: "search_items", arguments: { query: "blood test result" } })), /`lab-results`/); assert.deepEqual([...keys], ["1.2.3.4"], "only the address Cloudflare gives is counted")
  const person = await go("/", { headers: { accept: "text/html" } }); assert.equal(person.status, 302); assert.equal(person.headers.get("location"), "https://opensal.dev/docs/mcp"); assert.equal((await go("/admin")).status, 404)
  left = 0; const refused = await go("/", { method: "POST", body: "{}" }); assert.equal(refused.status, 429); assert.equal(refused.headers.get("retry-after"), "60")
  assert.doesNotMatch(readFileSync("mcp/worker.mjs", "utf8") + readFileSync("mcp/http.mjs", "utf8"), /console\.|\.put\(|\bfetch\((?!request)/); assert.match(readFileSync("wrangler.mcp.jsonc", "utf8"), /"observability": \{ "enabled": false \}/)
})

test("an agent knows the color themes, and keeps the default colors unless asked", () => {
  const plain = library.get_add_command({ names: ["button"] }), sand = library.get_add_command({ names: ["button"], theme: "sand" }), { themes } = JSON.parse(readFileSync("tokens/tokens.json", "utf8")); assert.doesNotMatch(plain.data.command, /theme/); assert.match(plain.text, /Only if the person asks/); assert.match(sand.data.command, /--theme sand$/); assert.match(sand.text, /to Sand, light and dark/); assert.match(library.get_add_command({ names: ["button"], theme: "neon" }).error, /no color theme/)
  assert.deepEqual(plain.data.themes.choices, ["default", ...Object.keys(themes)]); assert.deepEqual(JSON.parse(/theme: z\.enum\((\[[^\]]*\])\)/.exec(readFileSync("mcp/server.mjs", "utf8"))[1]).sort(), ["default", ...Object.keys(themes)].sort()); assert.ok(library.search_items({ query: "dark mode colors" }).text.includes("customize"))
  assert.equal(library.view_item({ name: "data-clinikehr" }).data.name, "data-clinikapi", "the earlier name still finds it"); assert.ok(library.get_skill({ name: "connect-clinikehr" }).text.includes("ClinikAPI"))
})
