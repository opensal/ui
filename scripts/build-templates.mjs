// Turns every folder in templates/ into an npm package that holds one file, template.json, with the text of every file in it.
//   npm run templates            Builds them in dist/templates
import { createHash } from "node:crypto"
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"

const sha = (t) => createHash("sha256").update(t).digest("hex"), OUT = "dist/templates", tool = JSON.parse(readFileSync("cli/files.json", "utf8"))
rmSync(OUT, { recursive: true, force: true })
for (const folder of readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const at = join("templates", folder.name), about = JSON.parse(readFileSync(join(at, "template.json"), "utf8")), root = join(at, "files"), sources = {}, files = {}
  if (about.name !== folder.name) throw new Error(`${at} calls itself ${about.name}`)
  if (about.ui !== tool.version.split("+")[0]) throw new Error(`${about.name} says it needs @opensal/ui ${about.ui}, and it was made with ${tool.version.split("+")[0]}`)
  for (const n of about.items) if (!Object.hasOwn(tool.items, n)) throw new Error(`${about.name} needs "${n}", which is not an item`)
  for (const f of readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).sort()) { const text = readFileSync(f, "utf8"), id = sha(text); if (text.includes("\r") || text.includes("\uFFFD")) throw new Error(`${f} is not plain text with ordinary line ends`); sources[id] = text; files[relative(root, f).replaceAll("\\", "/")] = id }
  const to = join(OUT, about.name); mkdirSync(to, { recursive: true })
  writeFileSync(join(to, "template.json"), JSON.stringify({ format: 1, ...about, keywords: undefined, folder: undefined, files, sources }))
  writeFileSync(join(to, "package.json"), JSON.stringify({ name: `@opensal/template-${about.name}`, version: about.version, description: about.description, license: "MIT", author: "Bettar Platforms, Inc.", homepage: "https://opensal.dev", repository: { type: "git", url: "git+https://github.com/opensal/ui.git", directory: at }, bugs: { url: "https://github.com/opensal/ui/issues" }, keywords: about.keywords ?? ["ehr", "template", "nextjs", "opensal"], files: ["template.json"], publishConfig: { access: "public", registry: "https://registry.npmjs.org/" } }, null, 2) + "\n")
  writeFileSync(join(to, "README.md"), `# ${about.title}\n\n${about.description}\n\n\`\`\`\nnpx @opensal/ui@latest create ${about.folder ?? "my-clinic"} --template ${about.name}\n\`\`\`\n\nThis package holds only text. The tool reads it, and nothing in it runs when it is installed. See [opensal.dev](https://opensal.dev).\n`)
  cpSync("LICENSE", join(to, "LICENSE"))
  console.log(`template: ${about.name} ${about.version}, ${Object.keys(files).length} files and ${about.items.length} items, for @opensal/ui ${about.ui}`)
}
