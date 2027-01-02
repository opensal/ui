// Puts this app on Vercel, in your own account: `npm run deploy`. Run it again after every change, of the app or of a setting.
// It runs Vercel's own tool, so your sign-in stays between you and Vercel. The settings go from .env.local to Vercel's secret store, one by one, and are never printed.
import { spawn } from "node:child_process"
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { createInterface } from "node:readline/promises"
import { fileURLToPath } from "node:url"
import { parseEnv } from "node:util"

const TOOL = process.env.VERCEL_TOOL ? [process.env.VERCEL_TOOL] : ["npx", "--yes", "vercel@69.12.0"], sure = process.argv.includes("--yes"), person = !!(process.stdin.isTTY && process.stdout.isTTY)
/** Runs Vercel's tool. `show` lets it talk with you. What `send` holds goes in where nobody can read it: a command's own words can be seen by others on this computer. */
const vercel = (args, { show = false, send } = {}) => new Promise((done, fail) => {
  const child = spawn(TOOL[0], [...TOOL.slice(1), ...args], { shell: process.platform === "win32", stdio: show ? "inherit" : ["pipe", "pipe", args[0] === "deploy" ? "inherit" : "pipe"] }); let out = "", err = ""
  child.stdout?.on("data", (d) => (out += d)); child.stderr?.on("data", (d) => (err += d)); child.on("error", fail); child.on("close", (code) => done({ ok: code === 0, out, err })); child.stdin?.on("error", () => {}); child.stdin?.end(send ?? "")
})
const stop = (words) => { console.error(`\n${words}\n`); process.exit(1) }, say = (words) => console.log(words)
const settings = () => (existsSync(".env.local") ? parseEnv(readFileSync(".env.local", "utf8")) : {}), here = (url = "") => /^(?:\w+:\/\/)?(?:[^@/]*@)?(?:localhost|127\.|0\.0\.0\.0|\[::1\]|db[:/])/.test(url)
/** Off unless they say "yes". A switch you took away here has to go off there too. */
const SWITCHES = ["OPENSAL_SAMPLE", "ALLOW_SIGN_UP", "ASSEMBLYAI_BAA_SIGNED", "STEDI_TEST_PAYER"]

/** What goes to Vercel. Addresses of this computer stay here, and so does what Vercel sets itself. */
export function toSend(mine) {
  const go = Object.fromEntries(Object.entries(mine).filter(([k, v]) => v && !/^(?:VERCEL|NODE_|DB_PASSWORD$|PORT$|HOSTNAME$)/.test(k) && !((k === "APP_URL" || k === "DATABASE_URL") && here(v))))
  for (const k of SWITCHES) go[k] = mine[k] === "yes" ? "yes" : "no"
  // The one header with the visitor's address that a visitor can't write here. Vercel refuses a request above 4.5 MB.
  return { IP_HEADER: "x-vercel-forwarded-for", UPLOAD_LIMIT: "4000000", ...go }
}

async function main() {
  const fixed = !!process.env.VERCEL_TOKEN, linked = () => existsSync(".vercel/project.json") || (process.env.VERCEL_PROJECT_ID && process.env.VERCEL_ORG_ID)
  if (!settings().AUTH_SECRET) stop("There is no AUTH_SECRET in .env.local. Run `npx @opensal/ui host vercel` first: it makes one.")
  if (!fixed && !(await vercel(["whoami"])).ok) { if (!person) stop("Sign in first: npx vercel login"); if (!(await vercel(["login"], { show: true })).ok) stop("You are not signed in to Vercel. Nothing was changed.") }
  if (!linked()) { if (!person) stop("Choose the project first: npx vercel link"); say("\nWhich project in your Vercel account is this? Vercel can make a new one.\n"); if (!(await vercel(["link"], { show: true })).ok || !linked()) stop("No project was chosen. Nothing was deployed.") }

  const go = toSend(settings()), there = await vercel(["env", "list", "--environment", "production", "--json"]); if (!there.ok) stop(`Vercel did not say which settings are there.\n${there.err.trim()}`)
  // This answer can hold values, so only the names are kept.
  const names = new Set([...there.out.matchAll(/"key"\s*:\s*"([A-Za-z_]\w*)"/g)].map((m) => m[1]))
  say(`\nThis puts the app on the internet, in your own Vercel account.\n\n  Settings to send   ${Object.keys(go).sort().join(", ")}\n  Staff accounts     ${go.DATABASE_URL || names.has("DATABASE_URL") ? "in the Postgres you chose" : "no database yet: that is the next question"}\n  Patients           ${go.OPENSAL_SAMPLE === "yes" ? "made up. It is a test app" : "the ones of your own records"}\n\nVercel may charge you for it.`)
  if (go.ALLOW_SIGN_UP === "yes") say("Anybody who finds the address can make a clinic, until you take ALLOW_SIGN_UP away and deploy again.")
  if (!(sure && go.OPENSAL_SAMPLE === "yes")) {
    if (!person) stop(sure ? "--yes is only for a test app. With real patients, a person has to say yes." : "Nobody is here to say yes. For a test app: npm run deploy -- --yes")
    const ask = createInterface({ input: process.stdin, output: process.stdout }), yes = (await ask.question("\nGo on? [y/N] ")).trim().toLowerCase(); ask.close(); if (yes !== "y" && yes !== "yes") stop("Nothing was sent.")
  }
  if (!go.DATABASE_URL && !names.has("DATABASE_URL")) {
    if (!person) stop("There is no database. Put the address of a Postgres in DATABASE_URL in .env.local, or run: npx vercel integration add neon --environment production --no-env-pull")
    say("\nStaff accounts need a Postgres. Vercel can add one from Neon to your account. Read what it costs and what you agree to, or stop here with Ctrl+C and put your own address in DATABASE_URL in .env.local.\n")
    if (!(await vercel(["integration", "add", "neon", "--environment", "production", "--no-env-pull"], { show: true })).ok) stop("There is no database yet. Nothing was deployed.")
  }
  const left = existsSync(".env.example") ? Object.keys(parseEnv(readFileSync(".env.example", "utf8"))).filter((k) => names.has(k) && !(k in go) && k !== "DATABASE_URL") : []
  if (left.length) say(`\nStill on Vercel, and not in your .env.local: ${left.join(", ")}. To take one away: npx vercel env remove NAME --environment production`)

  say("\nSending the settings…")
  for (const [k, v] of Object.entries(go)) { const r = await vercel(["env", "add", k, "--environment", "production", "--force", "--sensitive", "--yes"], { send: v }); if (!r.ok) stop(`Vercel did not take ${k}. Nothing was deployed: the app that runs stays as it was.\n${r.err.replaceAll(v, "…").trim()}`) }
  say("Building it at Vercel. This takes a few minutes…\n")
  const made = await vercel(["deploy", "--prod", "--yes", "--json"]); let at = {}; try { at = JSON.parse(made.out) } catch { /* It says why above. */ }
  if (!made.ok || !at.productionUrl) stop(`It was not deployed${at.inspectorUrl ? `. See why: ${at.inspectorUrl}` : ""}. An app that was running before still runs.`)
  const url = at.productionUrl; let well = false
  for (let i = 0; i < 20 && !well; i++) { well = await fetch(`${url}/api/health`, { redirect: "manual", signal: AbortSignal.timeout(10_000) }).then((r) => r.status === 200, () => false); if (!well) await new Promise((d) => setTimeout(d, 3000)) }
  if (!well) stop(`It is at ${url}, but it does not say that it is well. Look at its log: npx vercel logs --since 10m\nTo go back to the one before: npx vercel rollback`)
  say(`\nDone. It is well: ${url}${go.ALLOW_SIGN_UP === "yes" ? `/sign-up` : ""}\n${go.SMTP_URL ? "" : "\nEmails are not sent yet. Read them with: npx vercel logs --since 10m --query \"Test email\""}\nTo go back to the version before: npx vercel rollback\nTo take it all away: npx vercel project remove. The database is separate, under Storage in Vercel.`)
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
