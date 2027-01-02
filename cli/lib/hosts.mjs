// Where the web app will run. A host is offered only once a new app was really put on it and used there.
import { randomBytes } from "node:crypto"
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { inside, Problem } from "./project.mjs"

export const HOSTS = { docker: { name: "Docker", about: "Any server you like, with its own database", deploy: "docker compose --env-file .env.local up --build --detach --wait" }, vercel: { name: "Vercel", about: "In your own Vercel account, with a Postgres you choose", deploy: "node deploy/vercel.mjs", also: { "vercel-build": "node db/setup.mjs --if-set && next build" } } }
export const TOP = "# Your settings. Git ignores this file: never commit it, and never paste it anywhere."

const FILES = { docker: ["Dockerfile", "compose.yaml", "0.10.0"], vercel: ["deploy/vercel.mjs", "0.11.0"] }
/** The settings a host needs. The secrets are made here, on this computer, and nobody has seen them. */
const auth = () => ["AUTH_SECRET", randomBytes(32).toString("hex")], sample = (where) => ["OPENSAL_SAMPLE", "yes", [`# A test app, with made-up patients and test emails in ${where}. Take this away before real patients, and never the other way round.`]], signUp = ["ALLOW_SIGN_UP", "yes", ["# Anybody who can open the app can make a clinic. Take this away once yours is there."]]
const NEEDS = {
  docker: () => [
    ["DB_PASSWORD", randomBytes(24).toString("hex"), ["", "# For Docker. These two were made for this app. Keep them: without the first the database stays shut, and a new AUTH_SECRET turns off every sign-in app.", ]],
    [...auth(), []],
    ["APP_URL", "http://localhost:3000", ["# The address people open. On a server it starts with https://."]],
    sample("`docker compose logs app`"), signUp,
  ],
  vercel: () => [[...auth(), ["", "# For Vercel. This was made for this app. Keep it: a new one turns off every sign-in app."]], sample("the log at Vercel"), signUp],
}
/** Writes what a host needs, and leaves every setting that is already there as it is. Never says a value. */
export function setHost(root, host) {
  const files = FILES[host].slice(0, -1); for (const f of files) if (!existsSync(inside(root, f))) throw new Problem(`There is no ${f} here. It comes with the Full EHR template from ${FILES[host].at(-1)}: \`npx @opensal/ui update\` brings it.`)
  const at = inside(root, ".env.local"), was = existsSync(at) ? readFileSync(at, "utf8") : `${TOP}\n`, has = (k) => new RegExp(`^[ \\t]*(?:export[ \\t]+)?${k}[ \\t]*=[ \\t]*[^\\s#]`, "m").test(was), add = NEEDS[host]().filter(([k]) => !has(k))
  // An empty line for the same setting would win or lose by its place, so it goes.
  let text = was; for (const [k] of add) text = text.replace(new RegExp(`^[ \\t]*(?:export[ \\t]+)?${k}[ \\t]*=[ \\t]*(?:#.*)?$\\n?`, "m"), "")
  if (add.length) { writeFileSync(at, `${text.trimEnd()}\n${add.flatMap(([k, v, why]) => [...why, `${k}=${v}`]).join("\n")}\n`, { mode: 0o600 }); chmodSync(at, 0o600) }
  const pkg = JSON.parse(readFileSync(inside(root, "package.json"), "utf8")); pkg.scripts = { ...pkg.scripts, deploy: HOSTS[host].deploy, ...HOSTS[host].also }; writeFileSync(inside(root, "package.json"), JSON.stringify(pkg, null, 2) + "\n")
  return add.map(([k]) => k)
}
