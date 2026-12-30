// Which package manager this project uses, and how each one runs a command.
import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"

export const MANAGERS = ["npm", "pnpm", "yarn", "bun"]
const LOCKS = [["pnpm-lock.yaml", "pnpm"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["yarn.lock", "yarn"], ["package-lock.json", "npm"], ["npm-shrinkwrap.json", "npm"]]
const text = (file) => { try { return readFileSync(file, "utf8") } catch { return "" } }

/** The one that started this tool: `pnpm dlx`, `yarn dlx`, `bunx` or `npx`. */
export const startedBy = (agent = process.env.npm_config_user_agent ?? "") => { const m = /^(npm|pnpm|yarn|bun)\/(\d+)/.exec(agent); return m ? { name: m[1], major: Number(m[2]) } : null }

/**
 * What the project says comes first: its package.json, then its lock file. In a workspace both may be in a folder above.
 * With neither, it is the one that started the tool.
 */
export function managerOf(root, agent) {
  for (let at = root; ; at = dirname(at)) {
    let named; try { named = /^(npm|pnpm|yarn|bun)@(\d+)/.exec(JSON.parse(text(join(at, "package.json"))).packageManager) } catch { /* No package.json here, or not one that says. */ }
    if (named) return { name: named[1], major: Number(named[2]), known: true }
    const lock = LOCKS.find(([f]) => existsSync(join(at, f)))
    if (lock) return { name: lock[1], ...(lock[1] === "yarn" && /^# yarn lockfile v1/m.test(text(join(at, "yarn.lock"))) && { major: 1 }), known: true }
    // The top of a repository is as far as a project goes.
    if (existsSync(join(at, ".git")) || dirname(at) === at) break
  }
  return { ...(startedBy(agent) ?? { name: "npm" }), known: false }
}
/** How it runs a package that isn't installed. Yarn 1 has no way of its own. */
export const runner = ({ name, major }) => (name === "pnpm" ? "pnpm dlx" : name === "bun" ? "bunx" : name === "yarn" && major !== 1 ? "yarn dlx" : "npx")
