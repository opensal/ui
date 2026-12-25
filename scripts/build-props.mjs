// Reads every component's props out of its own types, for the docs. What the docs say can't drift from the code.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { relative, resolve } from "node:path"
import ts from "typescript"

const items = JSON.parse(readFileSync("registry/items.json", "utf8")), native = JSON.parse(readFileSync("registry/native-items.json", "utf8"))
const at = (root, e) => resolve(e.startsWith("shared/") ? `registry/${e}` : `registry/${root}/${e}`), entries = (root, list) => list.map((i) => [i.name, [i.entry].flat().map((e) => at(root, e))])
const config = ts.parseJsonConfigFileContent(ts.readConfigFile("tsconfig.json", ts.sys.readFile).config, ts.sys, "."), web = entries("web", items)
const program = ts.createProgram([...new Set([...config.fileNames, ...web.flatMap((x) => x[1])])], config.options), checker = program.getTypeChecker(), OURS = resolve("registry")
const words = (s) => ts.displayPartsToString(s.getDocumentationComment(checker)).replace(/\s+/g, " ").trim()
const FLAGS = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
const short = (t) => t.replace(/import\("[^"]+"\)\./g, "").replace(/React\./g, "").replace(/ \| undefined$/, "").replace(/^\((.*)\) \| undefined$/, "$1")

/** The props of a component that were declared here, not the hundreds that come from the DOM. */
function propsOf(type, where) {
  const call = type.getCallSignatures()[0], first = call?.getParameters()[0]
  if (!first) return []
  return checker.getTypeOfSymbolAtLocation(first, where).getProperties().filter((p) => p.declarations?.some((d) => resolve(d.getSourceFile().fileName).startsWith(OURS)))
    .map((p) => { const d = p.declarations[0], optional = !!(p.flags & ts.SymbolFlags.Optional); return { name: p.name, type: short(ts.isPropertySignature(d) && d.type ? d.type.getText() : checker.typeToString(checker.getTypeOfSymbolAtLocation(p, where), undefined, FLAGS)), required: !optional, about: words(p) } })
    .sort((a, b) => Number(b.required) - Number(a.required))
}
export function readProps() {
  const out = {}
  for (const [name, files] of web) {
    const parts = []
    for (const file of files) {
      const source = program.getSourceFile(file), module = source && checker.getSymbolAtLocation(source)
      for (const s of module ? checker.getExportsOfModule(module) : []) {
        const real = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s, d = real.valueDeclaration
        if (!d || resolve(d.getSourceFile().fileName) !== file) continue
        const type = checker.getTypeOfSymbolAtLocation(real, d), isPart = /^[A-Z][a-z]/.test(s.name) && type.getCallSignatures().length
        if (isPart) parts.push({ name: s.name, about: words(real), props: propsOf(type, d) })
      }
    }
    out[name] = { file: relative(resolve("registry/web"), files[0]).replace(/^\.\.\//, ""), parts, native: native.some((n) => n.name === name) }
  }
  return out
}
if (process.argv[1]?.endsWith("build-props.mjs")) { mkdirSync("docs/generated", { recursive: true }); writeFileSync("docs/generated/props.json", JSON.stringify(readProps())); console.log("props read") }
