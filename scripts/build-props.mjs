// Reads every component's props out of its own types, for the docs. What the docs say can't drift from the code.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { relative, resolve } from "node:path"
import ts from "typescript"
import { wordsFor } from "./prop-words.mjs"

const items = JSON.parse(readFileSync("registry/items.json", "utf8")), native = JSON.parse(readFileSync("registry/native-items.json", "utf8"))
const at = (root, e) => resolve(e.startsWith("shared/") ? `registry/${e}` : `registry/${root}/${e}`), entries = (root, list) => list.map((i) => [i.name, [i.entry].flat().map((e) => at(root, e))])
const config = ts.parseJsonConfigFileContent(ts.readConfigFile("tsconfig.json", ts.sys.readFile).config, ts.sys, "."), web = entries("web", items), onWeb = new Set(items.map((i) => i.name)),
  // A phone item keeps its own name, unless a web item has it.
  apps = entries("native", native).map(([name, files]) => [onWeb.has(name) ? `native:${name}` : name, files])
const program = ts.createProgram([...new Set([...config.fileNames, ...web.flatMap((x) => x[1]), ...apps.flatMap((x) => x[1])])], config.options), checker = program.getTypeChecker(), OURS = resolve("registry")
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
const ours = (d) => d && resolve(d.getSourceFile().fileName).startsWith(OURS), inShared = (d) => ["registry/shared", "registry/web/lib", "registry/native/apps", "registry/native/lib"].some((r) => resolve(d.getSourceFile().fileName).startsWith(resolve(r)))
/** The shapes a piece of code names, and the shapes those name, so nobody has to go looking for them. */
function namesIn(node, found, depth = 0) {
  if (depth > 6) return
  const visit = (n) => {
    if (ts.isTypeReferenceNode(n) || ts.isExpressionWithTypeArguments(n)) {
      let s = checker.getSymbolAtLocation(ts.isTypeReferenceNode(n) ? n.typeName : n.expression); if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s)
      const d = s?.declarations?.find((x) => ts.isInterfaceDeclaration(x) || ts.isTypeAliasDeclaration(x))
      if (d && ours(d) && inShared(d) && !found.has(s.name)) { found.set(s.name, tidy(d)); namesIn(d, found, depth + 1) }
    }
    ts.forEachChild(n, visit)
  }
  visit(node)
}
function signature(name, call, d) {
  const clean = (t) => t.replace(/import\("[^"]+"\)\./g, "").replace(/React\./g, ""), all = clean(checker.signatureToString(call, d, FLAGS))
  if (all.length < 1500) return name + all
  // A very long answer is clearer as the names of what is in it.
  const gives = call.getReturnType(), text = clean(checker.typeToString(gives, d, FLAGS))
  return `${name}${all.slice(0, all.length - text.length)}{ ${gives.getProperties().map((p) => p.name).join(", ")} }`
}
const tidy = (d) => { const about = ts.getJSDocCommentsAndTags(d).map((c) => c.getText()).join("\n"); return `${about ? `${about}\n` : ""}${d.getText().replace(/^export /, "")}` }
/** Whether anything in it changes with the pill shape. The built registry knows every file an item brings. */
const hasPill = (name) => { const f = `public/r/${name}.json`; return existsSync(f) && readFileSync(f, "utf8").includes("/shared/shape.ts") }
export function readProps() {
  const out = {}
  for (const [name, files] of [...web, ...apps]) {
    const parts = [], functions = [], types = new Map()
    for (const file of files) {
      const source = program.getSourceFile(file), module = source && checker.getSymbolAtLocation(source)
      for (const s of module ? checker.getExportsOfModule(module) : []) {
        const real = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s, d = real.valueDeclaration
        if (!d || resolve(d.getSourceFile().fileName) !== file) continue
        const type = checker.getTypeOfSymbolAtLocation(real, d), isPart = /^[A-Z][a-z]/.test(s.name) && type.getCallSignatures().length
        if (isPart) {
          parts.push({ name: s.name, about: words(real), props: propsOf(type, d).map((p) => ({ ...p, about: p.about || wordsFor(s.name, p) })) })
          const first = type.getCallSignatures()[0].getParameters()[0]
          for (const p of first ? checker.getTypeOfSymbolAtLocation(first, d).getProperties() : []) for (const x of p.declarations ?? []) if (ours(x)) { const holder = ts.isPropertySignature(x) ? x : undefined; if (holder) namesIn(holder, types) }
        } else if (file.startsWith(resolve("registry/shared/data")) || file.startsWith(resolve("registry/web/lib"))) {
          const call = type.getCallSignatures()[0]
          functions.push({ name: s.name, about: words(real), signature: call ? signature(s.name, call, d) : `${s.name}: ${short(checker.typeToString(type, d, FLAGS))}` })
          // A function's shapes: what it takes, and what it says it gives back.
          if (ts.isFunctionDeclaration(d)) for (const n of [...d.parameters, ...(d.type ? [d.type] : [])]) namesIn(n, types)
        }
      }
    }
    out[name] = { file: relative(resolve("registry/web"), files[0]).replace(/^\.\.\//, ""), parts, functions, types: [...types].map(([name, text]) => ({ name, text })), native: native.some((n) => n.name === name), pill: hasPill(name) }
  }
  // The other data items share the shapes on the data page, so they only say their own.
  const shared = new Set(out.data.types.map((t) => t.name))
  for (const name of Object.keys(out).filter((n) => n.startsWith("data-"))) out[name].types = out[name].types.filter((t) => !shared.has(t.name))
  return out
}
if (process.argv[1]?.endsWith("build-props.mjs")) { mkdirSync("docs/generated", { recursive: true }); 
  // One small file for each page, so a page only downloads its own.
  const props = readProps(), PAGES = "docs/generated/pages"
  rmSync(PAGES, { recursive: true, force: true }); mkdirSync(PAGES, { recursive: true })
  const catalog = JSON.parse(readFileSync("docs/generated/catalog.json", "utf8")).items, phoneCode = (n) => { const i = catalog.find((x) => x.name === n); return i ? (i.builds.web ? i.builds.native?.example : i.example) ?? null : null }
  for (const [name, { parts, functions, types }] of Object.entries(props)) { const web = onWeb.has(name), own = name.replace("native:", ""); writeFileSync(`${PAGES}/${web ? "web" : "native"}-${own}.json`, JSON.stringify({ parts, functions, types, code: web ? null : phoneCode(own) })) }
  writeFileSync("docs/generated/index.json", JSON.stringify(Object.fromEntries(Object.entries(props).map(([n, { file, pill }]) => [n, { file, pill }]))))
  // The light colors under a name, so one part of a dark page can stay light.
const css = readFileSync("registry/web/theme.css", "utf8"), themes = JSON.parse(readFileSync("tokens/tokens.json", "utf8")).themes
  writeFileSync("docs/generated/light.css", `.light {${/:root \{([\s\S]*?)\n\}/.exec(css)[1]}\n}\n${Object.entries(themes).map(([id, t]) => `.light[data-theme="${id}"] {\n  color-scheme: light;\n${Object.entries(t.color).map(([n, v]) => `  --${n}: ${v[0]};`).join("\n")}\n}`).join("\n")}\n`)
  console.log("props read")
}
