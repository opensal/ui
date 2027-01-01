// What goes to npm: only our own files, nothing to install beside them, and a server that works from inside the package.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, test } from "node:test"
import { Client } from "@modelcontextprotocol/client"
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio"
import { TOOLS } from "../mcp/library.mjs"

const json = (f) => JSON.parse(readFileSync(f, "utf8")), box = mkdtempSync(join(tmpdir(), "opensal-release-")); cpSync("dist/npm", box, { recursive: true }); after(() => rmSync(box, { recursive: true, force: true }))
const PRIVATE = /sk_live|npm_[A-Za-z0-9]{30}|BEGIN [A-Z ]*PRIVATE KEY|\/home\/|\/root\/|support@clinikehr/

test("the package holds only what it should, needs nothing else, and runs nothing when it is installed", () => {
  const pkg = json("dist/npm/package.json"), source = json("cli/package.json"); assert.equal(source.private, true, "cli/ itself can't be published"); assert.equal(pkg.private, undefined); assert.equal(pkg.name, "@opensal/ui"); assert.equal(pkg.version, source.version); for (const k of ["scripts", "dependencies", "optionalDependencies", "peerDependencies"]) assert.equal(pkg[k], undefined, k)
  assert.equal(pkg.repository.url, "git+https://github.com/opensal/ui.git", "npm checks this against the repository that publishes")
  const list = JSON.parse(spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: "dist/npm", encoding: "utf8" }).stdout)[0].files.map((f) => f.path).sort()
  assert.deepEqual(list, ["LICENSE", "README.md", "THIRD_PARTY_NOTICES.txt", "catalog.json", "files.json", "lib/ask.mjs", "lib/colors.mjs", "lib/connect.mjs", "lib/files.mjs", "lib/finish.mjs", "lib/hosts.mjs", "lib/manager.mjs", "lib/merge.mjs", "lib/packages.mjs", "lib/project.mjs", "lib/questions.mjs", "lib/template.mjs", "lib/typeface.mjs", "mcp.mjs", "opensal.mjs", "package.json"])
  for (const f of list) assert.doesNotMatch(readFileSync(join("dist/npm", f), "utf8"), PRIVATE, f); assert.match(readFileSync("dist/npm/THIRD_PARTY_NOTICES.txt", "utf8"), /@modelcontextprotocol\/server[\s\S]*Apache License[\s\S]*zod/)
})
test("a coding agent can use the server from the package alone, and it opens no connection of its own", async (t) => {
  assert.doesNotMatch(readFileSync(join(box, "mcp.mjs"), "utf8"), /\bfetch\(|from "node:(?:https?|net|tls|dns|child_process)"/)
  const c = new Client({ name: "test", version: "1.0.0" }); await c.connect(new StdioClientTransport({ command: process.execPath, args: [join(box, "opensal.mjs"), "mcp"], cwd: box, stderr: "pipe" })); t.after(() => c.close())
  assert.deepEqual((await c.listTools()).tools.map((x) => x.name).sort(), Object.keys(TOOLS).sort()); const said = (r) => r.content.map((x) => x.text).join("")
  assert.ok(said(await c.callTool({ name: "view_source", arguments: { name: "lab-results" } })).includes("personOnly")); assert.match(said(await c.callTool({ name: "get_skill", arguments: { name: "check-your-work" } })), /tired nurse/)
})
test("a package with one changed byte doesn't start its server", () => {
  const files = json(join(box, "files.json")), broken = mkdtempSync(join(tmpdir(), "opensal-release-")); after(() => rmSync(broken, { recursive: true, force: true })); cpSync(box, broken, { recursive: true }); files.sources[Object.keys(files.sources)[0]] += " "; writeFileSync(join(broken, "files.json"), JSON.stringify(files))
  const r = spawnSync(process.execPath, [join(broken, "opensal.mjs"), "mcp"], { encoding: "utf8", input: "" }); assert.equal(r.status, 1); assert.match(r.stderr, /does not match its hash/)
})
test("only the job that publishes can, and it runs none of the code it publishes", () => {
  const flow = readFileSync(".github/workflows/release.yml", "utf8"), [head, build, publish] = flow.split(/^ {2}(?:build|publish|template|notes):\n/m)
  assert.match(head, /^permissions: \{\}$/m); assert.match(head, /tags: \["v\*"\]/); assert.doesNotMatch(head, /pull_request|workflow_dispatch/); assert.doesNotMatch(build, /id-token|contents: write|secrets\./); assert.match(publish, /environment: npm/); assert.match(publish, /id-token: write/); assert.doesNotMatch(publish, /checkout|npm ci|npm run|npm install/); assert.doesNotMatch(flow, /secrets\.|NODE_AUTH_TOKEN/)
  const template = flow.split(/^ {2}(?:template|notes):\n/m)[1]; assert.match(template, /needs: publish\n/); assert.match(template, /environment: npm/); assert.match(template, /--ignore-scripts/); assert.doesNotMatch(template, /actions\/checkout|npm ci|npm run|secrets\./)
  for (const [, run] of flow.matchAll(/run: (?:\|\n((?: {10}.*\n)+)|.*)/g)) assert.doesNotMatch(run ?? "", /\$\{\{/)
  const check = (env) => spawnSync(process.execPath, ["scripts/check-release.mjs"], { encoding: "utf8", env: { ...process.env, GITHUB_REF_NAME: undefined, TAG: undefined, ...env } }); assert.equal(check({ GITHUB_REF_NAME: "v99.0.0" }).status, 1); assert.equal(check({}).status, 1)
})
