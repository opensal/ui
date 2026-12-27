// Before a release: the tag, the version and the changelog agree, and the tag is on main. With --notes, prints that part of the changelog.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const tag = process.env.GITHUB_REF_NAME ?? process.env.TAG ?? "", { version } = JSON.parse(readFileSync("cli/package.json", "utf8")), stop = (why) => { console.error(why); process.exit(1) }
if (tag !== `v${version}`) stop(`The tag is "${tag}", and cli/package.json says ${version}. They have to match.`)
// A trial version, like 0.1.0-rc.1, uses the notes of the version it leads to.
const heading = `## ${version.split("-")[0]}`, part = readFileSync("CHANGELOG.md", "utf8").split(/^(?=## )/m).find((p) => p.split("\n")[0].split(" (")[0] === heading), notes = part?.split("\n").slice(1).join("\n").trim()
if (!notes) stop(`CHANGELOG.md has nothing under "${heading}".`)
if (process.argv.includes("--notes")) { console.log(notes); process.exit(0) }
if (!JSON.parse(readFileSync("registry.config.json", "utf8")).released) stop("registry.config.json still says nothing is released, so the docs in the package would be wrong.")
try { execFileSync("git", ["merge-base", "--is-ancestor", "HEAD", "origin/main"]) } catch { stop("This tag isn't on main.") }
console.log(`${tag} is ready to build`)
