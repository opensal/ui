#!/usr/bin/env node
// Adds OpenSal UI to a project. It carries its files with it: it sends nothing, and only your package manager uses the network.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { parseArgs } from "node:util"
import { BACKENDS, route } from "./lib/connect.mjs"
import { compare, LOCK, openFiles, plan, readLock, sha, shaOfFile, TARGETS, write, writeLock } from "./lib/files.mjs"
import { commands, missingPackages, run } from "./lib/packages.mjs"
import { chooseTypeface, expoFonts, FONT_FILE, typefaceFiles } from "./lib/typeface.mjs"
import { inside, Problem, readProject, slash } from "./lib/project.mjs"

const HELP = `OpenSal UI: adds components to your project. The files are yours to change.

npx @opensal/ui <command>

  init                      Set this project up: colors, type and a place for the files
  add <item...>             Add items, and everything they need
  connect <backend>         Add the server route for records: ${Object.keys(BACKENDS).join(", ")}
  update                    Bring every item to this version of the tool
  status                    What is installed, and which files you changed
  list [words]              Find items, like \`npx @opensal/ui list blood pressure\`
  mcp                       The MCP server. Your coding agent runs this, not you

Options
  --target <${TARGETS.join("|")}>  web: AI agents can read and operate it. web-base: no agent support.
                                    native: Expo. Chosen once, by init.
  --dir <folder>                    Where the files go. Chosen once, by init.
  --typeface <name>                 hanken-grotesk (used if you say nothing), sn-pro, geist or figtree.
                                    Change it any time with init. none: you load your own.
  --css <file>                      Your main CSS file, if it isn't found
  --dry-run                         Say what would happen, and change nothing
  --overwrite                       Also replace files you changed. Your changes in them are lost.
  --no-install                      Don't add npm packages. The commands are shown instead.
  --strict                          With status: fail if a file was changed or is missing
  --version, --help`
const say = (text = "") => console.log(text), count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`, listed = (paths, dir) => paths.map((p) => `  ${slash(join(dir, p))}`).join("\n")

/** Puts a line for each of our CSS files in the main CSS file, after the imports that are there. */
function cssWith(root, css, dir, files) {
  const text = readFileSync(inside(root, css), "utf8"), lines = files.map((f) => slash(relative(dirname(css), join(dir, f)))).map((to) => `@import "${to.startsWith(".") ? to : `./${to}`}";`).filter((l) => !text.includes(l)), line = lines.join("\n")
  if (!lines.length) return undefined
  const all = [...text.matchAll(/^[ \t]*@import\b[^;]*;[^\n]*(?:\n|$)/gm)], last = all.at(-1), at = last.index + last[0].length, before = text.slice(0, at)
  return { lines, text: `${before}${before.endsWith("\n") ? "" : "\n"}${line}\n${text.slice(at)}`, own: /--(?:color-)?(?:background|primary)\s*:/.test(text) }
}

function setUp(project, options) {
  const had = readLock(project.root)
  if (had) {
    for (const key of ["target", "dir"]) if (options[key] && slash(options[key]).replace(/^\.\/|\/$/g, "") !== had[key]) throw new Problem(`This project is already set up with ${key} "${had[key]}". The editions write the same files, so one project keeps one of them.`)
    return { lock: had, isNew: false }
  }
  const target = options.target ?? (project.phone ? "native" : "web")
  if (!TARGETS.includes(target)) throw new Problem(`"${target}" is not one of ${TARGETS.join(", ")}.`)
  if (project.phone !== (target === "native")) throw new Problem(project.phone ? "This is a React Native project, so its target is native." : "The native target needs an Expo project, and this isn't one.")
  if (target === "native" && !project.packages.uniwind) throw new Problem("The React Native components are styled with Uniwind on Tailwind CSS 4. Set up Uniwind first, then run this again: https://docs.uniwind.dev")
  const dir = slash(options.dir ?? join(project.base, "components/opensal")).replace(/^\.\/|\/$/g, ""); inside(project.root, dir)
  if (!dir || dir === ".") throw new Problem("Give the files a folder of their own, like components/opensal.")
  return { lock: { version: "", target, dir, items: [], files: {} }, isNew: true }
}

async function install(root, names, options, { needsTheme = true } = {}) {
  const files = openFiles(), project = readProject(root), { lock, isNew } = setUp(project, options), dry = options["dry-run"]
  for (const n of names) files.build(n, lock.target)
  const gone = lock.items.filter((n) => !files.find(n))
  const items = [...new Set([...lock.items.filter((n) => !gone.includes(n)), ...names.map((n) => files.find(n).name)])], wanted = files.collect(items, lock.target)
  if (!items.length && lock.target === "native") wanted.files.set("theme.css", files.collect(["button"], "native").files.get("theme.css"))
  if (!items.length && lock.target !== "native") wanted.files.set("theme.css", files.collect(["button"], "web").files.get("theme.css"))
  const todo = plan(root, lock, wanted.files), replace = options.overwrite ? [...todo.yours, ...todo.behind] : [], paths = [...todo.add, ...todo.update, ...replace]
  const css = options.css ? slash(options.css) : lock.css ?? project.css
  if (options.css && !existsSync(inside(root, options.css))) throw new Problem(`There is no ${options.css} here.`)
  if (!css && needsTheme) throw new Problem(`No CSS file with \`@import "tailwindcss";\` was found. The components need Tailwind CSS 4. If you have it, say which file with --css.`)
  const typeface = needsTheme ? chooseTypeface(files.typefaces, lock, options.typeface) : undefined, font = needsTheme ? typefaceFiles(files.typefaces, typeface, lock.target) : { packages: [] }, fontAt = join(lock.dir, FONT_FILE)
  // Written when the typeface is chosen or changed. Like every file, it is left alone once somebody has edited it.
  const there = existsSync(inside(root, fontAt)), fontText = font.text ?? (there ? "/* You load your own typeface. */\n" : undefined), was = there && shaOfFile(inside(root, fontAt)), change = needsTheme && fontText && (typeface !== lock.typeface || !there) && was !== sha(fontText)
  const fontIsYours = change && there && was !== lock.files[FONT_FILE] && !options.overwrite, setFont = change && !fontIsYours
  const style = css && needsTheme ? cssWith(root, css, lock.dir, ["theme.css", ...(font.text ? [FONT_FILE] : [])]) : undefined, need = missingPackages(project, [...wanted.packages, ...font.packages]), steps = commands(project.manager, need)
  if (style && !/@import\b/.test(readFileSync(inside(root, css), "utf8"))) throw new Problem(`${css} has no @import for Tailwind CSS.`)

  if (lock.version && lock.version !== files.version && lock.items.length) say(`Items here are from another version, so all ${count(lock.items.length, "item")} move to this one together.\n`)
  if (gone.length) say(`This version has no ${gone.join(", ")}, so ${gone.length === 1 ? "it is" : "they are"} off the list. The files stay.\n`)
  if (dry) {
    say(`Nothing was changed. This would:\n- write ${count(paths.length, "file")} in ${lock.dir}${paths.length ? `\n${listed(paths, lock.dir)}` : ""}`)
    if (setFont) say(`- set the typeface to ${files.typefaces.all[typeface]?.name ?? "your own"}, in ${slash(fontAt)}`)
    for (const line of style?.lines ?? []) say(`- add \`${line}\` to ${css}`)
    for (const s of steps) say(`- run \`${s.join(" ")}\``)
  } else {
    write(root, lock, wanted.files, paths, files.text)
    if (setFont) { mkdirSync(inside(root, lock.dir), { recursive: true }); writeFileSync(inside(root, fontAt), fontText) }
    if (style) writeFileSync(inside(root, css), style.text)
    // A file you changed keeps the version it came from, so the next update still knows it is yours.
    const kept = new Set(options.overwrite ? [] : [...todo.yours, ...todo.behind]), record = {}
    for (const [p, id] of wanted.files) { if (!kept.has(p)) record[p] = id; else if (Object.hasOwn(lock.files, p)) record[p] = lock.files[p] }
    if (setFont) record[FONT_FILE] = sha(fontText); else if (Object.hasOwn(lock.files, FONT_FILE)) record[FONT_FILE] = lock.files[FONT_FILE]
    writeLock(root, { ...lock, ...(options.css && { css }), ...(typeface && { typeface: fontIsYours ? lock.typeface ?? typeface : typeface }), version: files.version, items, files: record })
    say(`${names.length ? `Added ${names.map((n) => files.find(n).name).join(", ")}: ` : ""}${count(paths.length, "file")} written in ${lock.dir}${todo.same.length ? `, ${todo.same.length} already there` : ""}.`)
    if (style) say(`Added the colors and type to ${css}.`)
    if (setFont && typeface !== "none") say(`The typeface is ${files.typefaces.all[typeface].name}.${lock.version && lock.typeface === undefined && options.typeface === undefined ? ` It is the one this project started with. New projects get ${files.typefaces.all[files.typefaces.default].name}: \`npx @opensal/ui init --typeface ${files.typefaces.default}\` moves this one too.` : ""}`)
    if (setFont && typeface !== "none" && lock.target === "native") say(`\nTo build it into the app, put this in "plugins" in app.json in place of any other "expo-font", then make a new build:\n${JSON.stringify(expoFonts(files.typefaces, typeface), null, 2)}`)
  }
  if (todo.behind.length && !options.overwrite) say(`\nYou changed ${todo.behind.length === 1 ? "this file, and there is" : "these files, and there are"} newer or different text for ${todo.behind.length === 1 ? "it. It was" : "them. They were"} left alone:\n${listed(todo.behind, lock.dir)}\nCompare them yourself, or use --overwrite to lose your changes.`)
  if (fontIsYours) say(`\nYou changed ${slash(fontAt)}, so the typeface was left as it is. Change it there, or use --overwrite to lose your changes.`)
  if (todo.unused.length) say(`\nNo item uses ${todo.unused.length === 1 ? "this file" : "these files"} any more. Delete ${todo.unused.length === 1 ? "it" : "them"} if you don't:\n${listed(todo.unused, lock.dir)}`)
  if (style?.own) say(`\n${css} also sets colors of its own, like --background. The ones further down win, so take out what you don't want.`)
  if (need.differ.length) say(`\nYou have other versions of packages than the ones these were tested with. They were left alone:\n${need.differ.map((d) => `  ${d.name}: you have ${d.has}, tested with ${d.version}`).join("\n")}`)
  if (isNew && project.alias === undefined) say(`\nThe examples import from "@/components/opensal". This project has no "@/*" path, so add one to tsconfig.json or use relative imports.`)
  if (!dry && steps.length) {
    if (options["no-install"]) say(`\nStill to run:\n${steps.map((s) => `  ${s.join(" ")}`).join("\n")}`)
    else for (const [i, s] of steps.entries()) { say(`\n> ${s.join(" ")}`); if (!(await run(s, root))) throw new Problem(`That didn't work. The files are in place. Fix the problem above, then run:\n${steps.slice(i).map((x) => `  ${x.join(" ")}`).join("\n")}`) }
  }
  return { project, lock }
}

async function main(argv) {
  let parsed
  try { parsed = parseArgs({ args: argv, allowPositionals: true, options: { target: { type: "string" }, dir: { type: "string" }, css: { type: "string" }, typeface: { type: "string" }, "dry-run": { type: "boolean" }, overwrite: { type: "boolean" }, "no-install": { type: "boolean" }, strict: { type: "boolean" }, version: { type: "boolean", short: "v" }, help: { type: "boolean", short: "h" } } }) } catch (e) { throw new Problem(`${e.message.split("\n")[0].split(". To specify")[0]}. Run \`npx @opensal/ui --help\` to see what there is.`) }
  const { values: options, positionals: [command, ...rest] } = parsed, root = process.cwd()
  if (options.version) return say(openFiles().version)
  if (options.help || !command || command === "help") return say(HELP)
  if (command === "mcp") {
    const server = new URL("./mcp.mjs", import.meta.url); if (!existsSync(server)) throw new Problem("In a clone of the repository, run `node mcp/stdio.mjs` instead.")
    return void (await import(server.href))
  }
  if (command === "init") { if (rest.length) throw new Problem("init takes no names. To add items, use `npx @opensal/ui add`."); await install(root, [], options); if (!options["dry-run"]) say("\nNext, `npx @opensal/ui add button`, or `npx @opensal/ui list` to see everything."); return }
  if (command === "add") { if (!rest.length) throw new Problem("Say what to add, like `npx @opensal/ui add button`. `npx @opensal/ui list` shows everything."); return void (await install(root, rest, options)) }
  if (command === "update") { if (rest.length) throw new Problem("update takes no names. Items share files, so they move together."); if (!readLock(root)?.items.length) throw new Problem("Nothing is installed here yet. Use `npx @opensal/ui add`."); return void (await install(root, [], options)) }
  if (command === "connect") {
    const [backend] = rest, project = readProject(root); if (rest.length > 1) throw new Problem("Connect one backend at a time.")
    const file = route(project, setUp(project, options).lock.dir, backend), at = inside(root, file.path)
    if (existsSync(at)) throw new Problem(`${file.path} is already there, and this tool never replaces it. Move it away first if you want a new one.`)
    await install(root, BACKENDS[backend], options, { needsTheme: false })
    if (options["dry-run"]) return say(`- write ${file.path}`)
    mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, file.text)
    say(`\nWrote ${file.path}. ${backend === "mock" ? "It only knows made-up patients, and refuses everyone in production." : "It refuses everyone until you write `sessionOf` and `maySee` in it."}`)
    if (backend === "clinikehr") say("Put your key in your server's secrets as CLINIKEHR_API_KEY. Start with a test key. Never commit it.")
    if (!project.appFolder) say(`It exports \`${file.name}\`, which takes a Request and gives a Response. Serve it on POST /api/clinical.`)
    return say("It has no rate limit of its own, so put yours in front.")
  }
  if (command === "status") {
    const lock = readLock(root); if (!lock) throw new Problem(`OpenSal UI isn't set up here. Run \`npx @opensal/ui init\`.`)
    const files = openFiles(), now = compare(root, lock)
    say(`${count(lock.items.length, "item")} (${lock.target}) in ${lock.dir}${lock.items.length ? `: ${lock.items.join(", ")}` : ""}`); say(`${count(now.same.length, "file")} as installed.`)
    if (now.changed.length) say(`\nChanged by you:\n${listed(now.changed, lock.dir)}`)
    if (now.missing.length) say(`\nMissing. \`npx @opensal/ui update\` brings them back:\n${listed(now.missing, lock.dir)}`)
    if (lock.version !== files.version) say(`\nThis version of the tool has other files than the ones installed. \`npx @opensal/ui update --dry-run\` shows what would change.`)
    if (options.strict && (now.changed.length || now.missing.length)) process.exitCode = 1
    return
  }
  if (command === "list") {
    const files = openFiles(), target = options.target ?? readLock(root)?.target, found = files.search(rest).filter((i) => !target || i.builds[target] || (target === "web-base" && i.builds.web))
    if (!found.length) throw new Problem(`Nothing matches "${rest.join(" ").slice(0, 60)}". \`npx @opensal/ui list\` shows everything.`)
    const wide = Math.max(...found.map((i) => i.name.length))
    for (const group of new Set(found.map((i) => i.group))) say(`${group}\n${found.filter((i) => i.group === group).map((i) => `  ${i.name.padEnd(wide)}  ${i.description}`).join("\n")}\n`)
    return
  }
  throw new Problem(`There is no "${String(command).slice(0, 40)}" command. Run \`npx @opensal/ui --help\` to see what there is.`)
}
main(process.argv.slice(2)).catch((e) => { console.error(e instanceof Problem ? e.message : e); process.exitCode = 1 })
