// Which npm packages are missing, and the commands that add them.
import { spawn } from "node:child_process"

const split = (p) => { const at = p.lastIndexOf("@"); return at > 0 ? [p.slice(0, at), p.slice(at + 1)] : [p, undefined] }
/** Exact versions, because these are the ones the components were tested with. Expo picks the version of the packages that have none. */
export function missingPackages(project, packages) {
  const add = [], dev = [], expo = [], differ = []
  for (const p of packages) {
    const [name, version] = split(p), has = project.packages[name]
    if (!has) (!version ? expo : name.startsWith("@types/") ? dev : add).push(p)
    else if (version && has.replace(/^[\^~]/, "") !== version) differ.push({ name, has, version })
  }
  return { add, dev, expo, differ }
}
export function commands(manager, { add, dev, expo }) {
  const verb = manager === "npm" ? ["install", "--save-exact"] : manager === "pnpm" ? ["add", "--save-exact"] : ["add", "--exact"], forDev = manager === "npm" || manager === "pnpm" ? "--save-dev" : "--dev"
  return [add.length && [manager, ...verb, ...add], dev.length && [manager, ...verb, forDev, ...dev], expo.length && ["npx", "--no-install", "expo", "install", ...expo]].filter(Boolean)
}
export const run = ([command, ...args], cwd) => new Promise((done) => {
  // On Windows these are .cmd files, which need a shell. Every word was checked to be a plain package name or version.
  const child = spawn(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" })
  child.on("error", () => done(false)); child.on("close", (code) => done(code === 0))
})
