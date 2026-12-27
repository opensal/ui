// Fails when something that looks like a secret or a planning document is about to be committed.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean)
const SECRET = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\beyJ[\w-]{20,}\.[\w-]{20,}/, /\b(?:sk|pk|rk)_(?:live|test)_\w{12,}/, /\behr_(?:live|test)_\w{8,}/, /\bgh[pousr]_\w{30,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bgithub_pat_\w{30,}/, /\bnpm_\w{30,}/, /\bsbp_\w{30,}/, /\bsk-[\w-]{30,}/, /\bAIza[\w-]{30,}/, /\bxox[abprs]-[\w-]{10,}/]
const PLANNING = /(?:^|\/)(?:.*(?:implementation|decision)[-_ ](?:plan|memo).*|planning|internal)(?:\/|\.mdx?$)/i
const problems = []
for (const file of files) {
  if (PLANNING.test(file)) problems.push(`${file}: planning documents don't belong in this repository`)
  if (/\.(?:png|jpe?g|webp|woff2?)$/.test(file)) continue
  const text = readFileSync(file, "utf8")
  if (SECRET.some((r) => r.test(text))) problems.push(`${file}: looks like it contains a secret`)
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
console.log(`${files.length} files checked, nothing private found`)
