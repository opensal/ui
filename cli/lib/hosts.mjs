// Where the web app will run. A host is offered only once a new app was really put on it and used there.
import { randomBytes } from "node:crypto"
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { inside, Problem } from "./project.mjs"

export const HOSTS = { docker: { name: "Docker", about: "Any server you like, with its own database", deploy: "docker compose --env-file .env.local up --build --detach --wait" } }
export const TOP = "# Your settings. Git ignores this file: never commit it, and never paste it anywhere."

/** The settings for Docker. The two secrets are made here, on this computer, and nobody has seen them. */
const DOCKER = () => [
  ["DB_PASSWORD", randomBytes(24).toString("hex"), ["", "# For Docker. These two were made for this app. Keep them: without the first the database stays shut, and a new AUTH_SECRET turns off every sign-in app.", ]],
  ["AUTH_SECRET", randomBytes(32).toString("hex"), []],
  ["APP_URL", "http://localhost:3000", ["# The address people open. On a server it starts with https://."]],
  ["OPENSAL_SAMPLE", "yes", ["# A test app, with made-up patients and test emails in `docker compose logs app`. Take this away before real patients, and never the other way round."]],
  ["ALLOW_SIGN_UP", "yes", ["# Anybody who can open the app can make a clinic. Take this away once yours is there."]],
]
/** Writes what a host needs, and leaves every setting that is already there as it is. Never says a value. */
export function setHost(root, host) {
  for (const f of ["Dockerfile", "compose.yaml"]) if (!existsSync(inside(root, f))) throw new Problem(`There is no ${f} here. It comes with the Full EHR template from 0.10.0: \`npx @opensal/ui update\` brings it.`)
  const at = inside(root, ".env.local"), was = existsSync(at) ? readFileSync(at, "utf8") : `${TOP}\n`, has = (k) => new RegExp(`^[ \\t]*(?:export[ \\t]+)?${k}[ \\t]*=[ \\t]*[^\\s#]`, "m").test(was), add = DOCKER().filter(([k]) => !has(k))
  // An empty line for the same setting would win or lose by its place, so it goes.
  let text = was; for (const [k] of add) text = text.replace(new RegExp(`^[ \\t]*(?:export[ \\t]+)?${k}[ \\t]*=[ \\t]*(?:#.*)?$\\n?`, "m"), "")
  if (add.length) { writeFileSync(at, `${text.trimEnd()}\n${add.flatMap(([k, v, why]) => [...why, `${k}=${v}`]).join("\n")}\n`, { mode: 0o600 }); chmodSync(at, 0o600) }
  const pkg = JSON.parse(readFileSync(inside(root, "package.json"), "utf8")); pkg.scripts = { ...pkg.scripts, deploy: HOSTS[host].deploy }; writeFileSync(inside(root, "package.json"), JSON.stringify(pkg, null, 2) + "\n")
  return add.map(([k]) => k)
}
