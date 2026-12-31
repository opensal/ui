// Templates: whole apps with a version of their own. Each is an npm package that holds one file, template.json, and nothing that runs.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, dirname, isAbsolute, join, resolve } from "node:path"
import { gunzipSync } from "node:zlib"
import { sha } from "./files.mjs"
import { merge3, mergeJson } from "./merge.mjs"
import { inside, Problem } from "./project.mjs"

/** The text every file started from. An update needs it to tell your changes from ours. */
export const ORIGINALS = ".opensal/originals"
const NAME = /^[a-z][a-z0-9-]{0,40}$/, VERSION = /^\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?$/, ASKED = /^([a-z][a-z0-9-]{0,40})(?:@(\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?|latest|next))?$/
const PATH = /^(?!.*(?:^|\/)\.{1,2}(?:\/|$))(?:[\w.@+()[\]-]+\/)*[\w.@+()[\]-]+$/, MANAGERS = /(?:^|\/)(?:node_modules|\.git|\.opensal)(?:\/|$)/i
export const packageOf = (name) => `@opensal/template-${name}`
const lf = (t) => t.replaceAll("\r\n", "\n"), read = (at) => lf(readFileSync(at, "utf8"))

/** Reads the one file we want out of a package. npm has already checked the package against its own record of it. */
function fromPackage(tgz) {
  const tar = gunzipSync(readFileSync(tgz), { maxOutputLength: 200_000_000 }), word = (at, len) => tar.toString("utf8", at, at + len).replace(/\0[\s\S]*$/, "")
  for (let at = 0; at + 512 <= tar.length && tar[at];) { const size = parseInt(word(at + 124, 12).trim(), 8) || 0; if (word(at, 100) === "package/template.json") return tar.toString("utf8", at + 512, at + 512 + size); at += 512 + Math.ceil(size / 512) * 512 }
  throw new Problem("That package has no template in it.")
}
function check(text, name) {
  let t
  try { t = JSON.parse(text) } catch { throw new Problem("The template can't be read. Try again, or report this.") }
  if (t?.format !== 1) throw new Problem("This template needs a newer version of the tool. Use `npx @opensal/ui@latest`.")
  const fine = NAME.test(t.name) && VERSION.test(t.version) && VERSION.test(t.ui) && (t.target === undefined || t.target === "native") && Array.isArray(t.items) && t.files && t.sources && (!name || t.name === name)
  if (!fine) throw new Problem("The template isn't what it should be. Nothing was written.")
  // Every text has to be exactly what the template was built with, and every path has to stay in the project.
  const files = new Map(Object.entries(t.files).map(([path, id]) => { if (!PATH.test(path) || MANAGERS.test(path)) throw new Problem(`"${path}" is not a safe file name.`); if (!Object.hasOwn(t.sources, id) || sha(t.sources[id]) !== id) throw new Problem("A file in this template isn't what it should be. Nothing was written."); return [path, id] }))
  return { ...t, files, text: (path) => t.sources[files.get(path)] }
}

/** Gets a template: by name from npm, or from a folder on this computer while you work on one. */
export function openTemplate(asked) {
  if (/^\.{0,2}\//.test(asked) || isAbsolute(asked)) { const at = join(resolve(asked), "template.json"); if (!existsSync(at)) throw new Problem(`There is no template.json in ${asked}.`); return check(readFileSync(at, "utf8")) }
  const [, name, version = "latest"] = ASKED.exec(asked) ?? []
  if (!name) throw new Problem(`"${String(asked).slice(0, 60)}" is not the name of a template. Try \`--template full-ehr\`.`)
  const box = mkdtempSync(join(tmpdir(), "opensal-template-"))
  try {
    // Name and version were checked above, so on Windows, where npm needs a shell, nothing else can get into the command.
    const got = spawnSync("npm", ["pack", `${packageOf(name)}@${version}`, "--pack-destination", ".", "--ignore-scripts", "--silent"], { cwd: box, encoding: "utf8", shell: process.platform === "win32" })
    const tgz = got.status === 0 && readdirSync(box).find((f) => f.endsWith(".tgz"))
    if (!tgz) throw new Problem(/E404|ETARGET|404/.test(got.stderr ?? "") ? `There is no template "${asked}" on npm.` : `The template could not be downloaded from npm. Check your connection and try again.${got.stderr ? `\n${got.stderr.trim().split("\n")[0].slice(0, 200)}` : ""}`)
    return check(fromPackage(join(box, tgz)), name)
  } finally { rmSync(box, { recursive: true, force: true }) }
}

const parts = (v) => v.split(/[-+]/)[0].split(".").map(Number)
export const older = (a, b) => { const [x, y] = [parts(a), parts(b)], i = x.findIndex((n, j) => n !== y[j]); return i >= 0 && x[i] < y[i] }
/** A template is tested with one line of components: the same 0.x, or the same major version from 1.0 on. */
export function checkTool(template, tool) {
  const [a, b] = [parts(tool), parts(template.ui)], same = a[0] === b[0] && (a[0] > 0 || a[1] === b[1]) && !older(tool, template.ui)
  if (!same) throw new Problem(`${template.name} ${template.version} was made with @opensal/ui ${template.ui}, and this is ${tool.split("+")[0]}. Run it with \`npx @opensal/ui@${b[0] ? b[0] : `${b[0]}.${b[1]}`}\`${older(tool, template.ui) ? " or `@latest`" : ""}.`)
}

const put = (root, path, text) => { const at = inside(root, path); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, text) }
export const keepOriginal = (root, path, text) => put(root, `${ORIGINALS}/${path}.txt`, text)
/** The original of a file, if it is there and is really the one it was installed from. */
export function originalOf(root, path, id) { const at = inside(root, `${ORIGINALS}/${path}.txt`); if (!existsSync(at)) return undefined; const text = read(at); return sha(text) === id ? text : undefined }
const forget = (root, path) => rmSync(inside(root, `${ORIGINALS}/${path}.txt`), { force: true })

/** Writes a new project. The folder has to be new or empty. */
export function start(folder, template) {
  const root = resolve(folder), name = basename(root).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[._-]+/, "").slice(0, 100) || "my-clinic"
  if (existsSync(root) && readdirSync(root).some((f) => f !== ".git")) throw new Problem(`${folder} already has files in it. Choose a new folder.`)
  mkdirSync(root, { recursive: true })
  for (const path of template.files.keys()) { const text = template.text(path); keepOriginal(root, path, text); put(root, path, path === "package.json" ? JSON.stringify({ ...JSON.parse(text), name }, null, 2) + "\n" : text) }
  return root
}
export const recordOf = (template) => ({ name: template.name, version: template.version, files: Object.fromEntries([...template.files].sort(([a], [b]) => (a < b ? -1 : 1))) })

/** Combines one file with its new version. `original` is undefined when nobody knows what it started from. */
export function combine(path, original, yours, theirs, version) {
  if (path.endsWith("package.json")) { try { const m = mergeJson(JSON.parse(original ?? "{}"), JSON.parse(yours), JSON.parse(theirs)); return { text: JSON.stringify(m.value, null, 2) + "\n", clashes: 0, kept: m.kept } } catch { return undefined } }
  return original === undefined ? undefined : { ...merge3(original, yours, theirs, { theirName: version }), kept: [] }
}

/** What a new version would do to each file. Nothing is written here. */
export function planUpdate(root, had, template) {
  const out = { add: [], update: [], combine: [], clash: [], remove: [], left: [], deleted: [], kept: [], same: 0 }, version = `${template.name} ${template.version}`
  for (const [path, id] of template.files) {
    const at = inside(root, path), base = Object.hasOwn(had.files, path) ? had.files[path] : undefined, text = template.text(path)
    if (!existsSync(at)) { if (base === undefined) out.add.push([path, text]); else if (base !== id) out.deleted.push(path); continue }
    const now = read(at)
    if (now === text || base === id) { out.same++; continue }
    if (sha(now) === base) { out.update.push([path, text]); continue }
    const made = combine(path, base && originalOf(root, path, base), now, text, version)
    if (!made) { out.left.push(path); continue }
    if (made.text === now && !made.kept.length) { out.same++; continue }
    (made.clashes ? out.clash : out.combine).push([path, made.text]); out.kept.push(...made.kept.map((k) => ({ path, ...k })))
  }
  for (const [path, id] of Object.entries(had.files)) if (!template.files.has(path)) { if (!PATH.test(path) || MANAGERS.test(path)) throw new Problem(`opensal.json names a file that isn't one of ours: "${path.slice(0, 80)}".`); const at = inside(root, path); if (existsSync(at)) (sha(read(at)) === id ? out.remove : out.left).push(path) }
  return out
}
export function applyUpdate(root, had, template, plan) {
  for (const [path, text] of [...plan.add, ...plan.update, ...plan.combine, ...plan.clash]) put(root, path, text)
  for (const path of plan.remove) rmSync(inside(root, path))
  for (const path of Object.keys(had.files)) if (!template.files.has(path)) forget(root, path)
  for (const path of template.files.keys()) keepOriginal(root, path, template.text(path))
}
/** Work that isn't committed can't be brought back if an update goes wrong. */
export function uncommitted(root) { const r = spawnSync("git", ["status", "--porcelain", "--", "."], { cwd: root, encoding: "utf8" }); return r.status === 0 && r.stdout.trim() !== "" }
