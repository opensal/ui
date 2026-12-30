// The files this package carries, and what adding them would do to a project.
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { inside, Problem } from "./project.mjs"

/** Items with a new name. A project that has one under its old name still updates. */
export const RENAMED = { "data-clinikehr": "data-clinikapi" }
export const LOCK = "opensal.json"
export const sha = (text) => createHash("sha256").update(text).digest("hex")
/** Git on Windows may change line endings. That is not somebody's edit. */
export const shaOfFile = (path) => sha(readFileSync(path, "utf8").replaceAll("\r\n", "\n"))
const SAFE = /^(?:[\w-]+\/)*[\w-]+\.(?:tsx?|css)$/, PACKAGE = /^(?:@[a-z0-9-]+\/)?[a-z0-9-]+(?:@[\w.+-]+)?$/
export const TARGETS = ["web", "web-base", "native"]

export function openFiles(path = new URL("../files.json", import.meta.url)) {
  if (!existsSync(path)) throw new Problem("This copy of the tool is missing its files. In a clone of the repository, run `npm run cli:build` first.")
  const all = JSON.parse(readFileSync(path, "utf8"))
  /** The text of a file, only if it is exactly what this version was built with. */
  const text = (id) => { const t = Object.hasOwn(all.sources, id) ? all.sources[id] : undefined; if (t === undefined || sha(t) !== id) throw new Problem("A file in this copy of the tool isn't what it should be. Nothing was written. Reinstall the tool and try again."); return t }
  const find = (name) => { const said = String(name).trim().toLowerCase(), n = RENAMED[said] ?? said; return Object.hasOwn(all.items, n) ? all.items[n] : undefined }
  const search = (words) => { const w = words.join(" ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); return Object.values(all.items).filter((i) => w.every((x) => `${i.name} ${i.title} ${i.description} ${i.keywords}`.toLowerCase().includes(x))) }
  /** How many letters are wrong, missing, extra or swapped. */
  const apart = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1) } return d[a.length][b.length] }
  const near = (given) => { const name = String(given).toLowerCase().slice(0, 60), typo = Object.keys(all.items).filter((n) => apart(name, n) <= 2); if (typo.length) return typo.slice(0, 4); const parts = String(name).toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length > 2); return Object.values(all.items).map((i) => ({ i, n: parts.filter((p) => i.name.includes(p) || i.keywords.includes(p)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map((x) => x.i.name) }

  /** What one item brings for this kind of project. */
  function build(name, target) {
    const item = find(name)
    if (!item) { const close = near(name); throw new Problem(`There is no item called "${String(name).slice(0, 60)}".${close.length ? ` The closest are ${close.join(", ")}.` : ""} Run \`npx @opensal/ui list\` to see them all.`) }
    const own = item.builds[target], shared = target === "web-base" && !own ? item.builds.web : undefined
    if (shared?.packages.some((p) => p.startsWith("@ui-sdk/"))) throw new Problem(`${item.name} needs UI SDK, and this project uses the Base UI edition.`)
    if (!own && !shared) throw new Problem(`${item.name} has no ${target === "native" ? "React Native" : "web"} version.${target === "native" && item.phone ? ` On a phone, use ${item.phone}.` : ""}`)
    return { name: item.name, ...(own ?? shared) }
  }
  /** Everything a set of items needs, each file once. */
  function collect(names, target) {
    const files = new Map(), packages = new Set()
    for (const b of names.map((n) => build(n, target))) { for (const [path, id] of Object.entries(b.files)) { if (!SAFE.test(path)) throw new Problem(`"${path}" is not a safe file name.`); if (files.has(path) && files.get(path) !== id) throw new Problem(`Two items bring a different ${path}. Please report this.`); files.set(path, id) } for (const p of b.packages) { if (!PACKAGE.test(p)) throw new Problem(`"${p}" is not a safe package name.`); packages.add(p) } }
    if (target !== "native" && names.length) files.set("theme.css", all.theme)
    return { files, packages: [...packages].sort() }
  }
  return { version: all.version, items: all.items, typefaces: all.typefaces, themes: all.themes, text, find, search, build, collect }
}

export function readLock(root) {
  const path = join(root, LOCK)
  if (!existsSync(path)) return undefined
  let lock
  try { lock = JSON.parse(readFileSync(path, "utf8")) } catch { throw new Problem(`${LOCK} can't be read as JSON. Fix it, or bring it back from version control.`) }
  if (!TARGETS.includes(lock?.target) || typeof lock.dir !== "string" || !Array.isArray(lock.items) || typeof lock.files !== "object" || !lock.files || ["css", "typeface", "theme"].some((k) => lock[k] !== undefined && typeof lock[k] !== "string")) throw new Problem(`${LOCK} is missing something it needs. Bring it back from version control, or delete it and run \`npx @opensal/ui init\`.`)
  if (lock.template !== undefined && (typeof lock.template?.name !== "string" || typeof lock.template.version !== "string" || typeof lock.template.files !== "object" || !lock.template.files)) throw new Problem(`${LOCK} has lost what it knew about the template. Bring it back from version control.`)
  inside(root, lock.dir); if (lock.css) inside(root, lock.css)
  return lock
}
export function writeLock(root, lock) {
  const sorted = { ...lock, items: [...new Set(lock.items)].sort(), files: Object.fromEntries(Object.entries(lock.files).sort(([a], [b]) => (a < b ? -1 : 1))) }
  writeFileSync(inside(root, LOCK), JSON.stringify(sorted, null, 2) + "\n")
}

/** What would happen to each file: new, updated, already there, or changed by you and so left alone. */
export function plan(root, lock, files) {
  const out = { add: [], update: [], same: [], yours: [], behind: [], unused: [] }
  for (const [path, id] of files) {
    const at = inside(root, join(lock.dir, path)), base = Object.hasOwn(lock.files, path) ? lock.files[path] : undefined
    if (!existsSync(at)) out.add.push(path)
    else { const now = shaOfFile(at); if (now === id) out.same.push(path); else if (now === base) out.update.push(path); else (base === id ? out.yours : out.behind).push(path) }
  }
  out.unused = Object.keys(lock.files).filter((p) => !files.has(p) && p !== "typeface.css" && p !== "colors.css")
  return out
}

/** Writes the files a plan names. Every text is checked first, so either all of them are right or none is written. */
export function write(root, lock, files, paths, text) {
  const ready = paths.map((path) => [path, inside(root, join(lock.dir, path)), text(files.get(path))])
  for (const [path, at, words] of ready) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, words); if (shaOfFile(at) !== files.get(path)) throw new Problem(`${path} was not saved correctly. Check your disk, then run this again.`) }
}

/** How the files here compare with what was installed. */
export function compare(root, lock, template) {
  const out = { same: [], changed: [], missing: [] }
  for (const [path, id] of Object.entries(lock.files)) { if (!template && !SAFE.test(path)) throw new Problem(`${LOCK} names a file that isn't one of ours: "${path}".`); const at = inside(root, join(lock.dir, path)); (!existsSync(at) ? out.missing : shaOfFile(at) === id ? out.same : out.changed).push(path) }
  return out
}
