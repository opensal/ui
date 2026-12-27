// What kind of project this is, read from its own files. Nothing is written here.
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path"

/** Something the person can fix. It is shown as plain words, without a stack trace. */
export class Problem extends Error {}
export const slash = (path) => path.split(sep).join("/")

/** tsconfig.json and jsconfig.json allow comments and trailing commas. Text in quotes is left alone. */
export const parseJsonc = (text) => JSON.parse(text.replace(/^\uFEFF/, "").replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, quoted) => quoted ?? "").replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, quoted) => quoted ?? ""))
function read(root, file, parse = JSON.parse) {
  if (!existsSync(join(root, file))) return undefined
  try { return parse(readFileSync(join(root, file), "utf8")) } catch { throw new Problem(`${file} can't be read as JSON. Fix it, then run this again.`) }
}

/** The full path of something in the project. Throws if it would end up outside, by "..", an absolute path or a link. */
export function inside(root, path) {
  const base = realpathSync(root), full = resolve(base, path)
  if (isAbsolute(path) || !(full + sep).startsWith(base + sep)) throw new Problem(`"${path}" is outside this project.`)
  let real = full
  while (!existsSync(real)) real = dirname(real)
  if (!(realpathSync(real) + sep).startsWith(base + sep)) throw new Problem(`"${path}" is a link to somewhere outside this project.`)
  return full
}

const CSS = ["src/index.css", "src/app/globals.css", "app/globals.css", "src/app/global.css", "app/global.css", "src/global.css", "global.css", "src/globals.css", "src/styles.css", "src/App.css", "src/app.css", "app/app.css", "styles/globals.css", "src/styles/globals.css", "src/styles/global.css"]
const usesTailwind = (text) => /@import\s+(?:url\()?["']tailwindcss(?:["'/])/.test(text)

export function readProject(root) {
  const pkg = read(root, "package.json")
  if (!pkg) throw new Problem("There is no package.json here. Run this in the folder of your app.")
  const packages = { ...pkg.peerDependencies, ...pkg.devDependencies, ...pkg.dependencies }
  // "@/..." in the examples: where this project points it.
  let alias
  for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    const options = read(root, file, parseJsonc)?.compilerOptions, to = options?.paths?.["@/*"]?.[0]
    if (typeof to === "string" && to.endsWith("*")) { alias = slash(relative(root, resolve(root, options.baseUrl ?? ".", to.slice(0, -1)))); break }
  }
  if (alias?.startsWith("..")) alias = undefined
  const named = read(root, "components.json", parseJsonc)?.tailwind?.css
  const css = [named, ...CSS].find((f) => typeof f === "string" && f && existsSync(join(root, f)) && usesTailwind(readFileSync(join(root, f), "utf8")))
  const manager = [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"]].find(([f]) => existsSync(join(root, f)))?.[1] ?? "npm"
  const appFolder = packages.next && ["src/app", "app"].find((f) => existsSync(join(root, f)))
  return { root, packages, alias, css, manager, phone: !!(packages.expo || packages["react-native"]), base: alias ?? (existsSync(join(root, "src")) ? "src" : ""), appFolder }
}
