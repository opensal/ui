#!/usr/bin/env node
// Adds OpenSal UI to a project. It carries its files with it: it sends nothing, and only your package manager uses the network.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { parseArgs } from "node:util"
import { ask, canAsk } from "./lib/ask.mjs"
import { BACKENDS, backendOf, route } from "./lib/connect.mjs"
import { compare, LOCK, openFiles, plan, readLock, sha, shaOfFile, TARGETS, write, writeLock } from "./lib/files.mjs"
import { finishPhone, finishWeb } from "./lib/finish.mjs"
import { HOSTS, setHost } from "./lib/hosts.mjs"
import { MANAGERS, managerOf, runner } from "./lib/manager.mjs"
import { commands, missingPackages, run } from "./lib/packages.mjs"
import { hasClash } from "./lib/merge.mjs"
import { applyUpdate, checkTool, combine, keepOriginal, older, openTemplate, originalOf, planUpdate, recordOf, start, uncommitted } from "./lib/template.mjs"
import { chooseTheme, COLOR_FILE, themeFile } from "./lib/colors.mjs"
import { chooseTypeface, expoFonts, FONT_FILE, hasFont, typefaceFiles } from "./lib/typeface.mjs"
import { inside, Problem, readProject, slash } from "./lib/project.mjs"
import { complete, inWords, questions, readFlags, PHONES } from "./lib/questions.mjs"

const HELP = `OpenSal UI: adds components to your project. The files are yours to change.

npx @opensal/ui <command>

  create <folder>           Start a whole app. It asks a few questions. With --yes it asks nothing
  init                      Set this project up: colors, type and a place for the files
  add <item...>             Add items, and everything they need
  connect <backend>         Add the server route for records: ${Object.keys(BACKENDS).join(", ")}
  host <docker|vercel>      Get an app from create ready to run there. Then \`npm run deploy\`
  update                    Bring every item to this version of the tool, and a template to its newest one
  status                    What is installed, and which files you changed
  list [words]              Find items, like \`npx @opensal/ui list blood pressure\`
  mcp                       The MCP server. Your coding agent runs this, not you

Options
  --yes, -y                 With create: ask nothing, and take the usual answers for what the flags don't say
  --template <name>         With create: full-ehr, provider-app, book-a-doctor, patient-portal, or
                            full-ehr,provider-app for both. full-ehr@0.1.0 is one version. With update: the
                            version to move to
  --name <"My Clinic">      With create: the name people see
  --app-id <com.you.app>    With create: the id of a phone app in the stores. It can't change after the first release
  --server <https address>  With create: the server a phone app uses
  --host <docker|vercel>    With create: where the web app will run
  --extras <a,b>            With create: video, cards, claims, dictation. Writes down the settings they need
  --target <${TARGETS.join("|")}>  web: AI agents can read and operate it. web-base: no agent support.
                                    native: Expo. Chosen once, by init.
  --dir <folder>                    Where the files go. Chosen once, by init.
  --typeface <name>                 figtree (used if you say nothing), hanken-grotesk, sn-pro or geist.
                                    Change it any time with init. none: you load your own.
  --theme <name>                    The colors: default, sand, ocean, forest, grape, terminal or editorial.
                                    Each has a light and a dark side. Change it any time with init.
  --pm <npm|pnpm|yarn|bun>          The package manager. Without it: the one your project uses, or else
                                    the one you ran this with.
  --css <file>                      Your main CSS file, if it isn't found
  --dry-run                         Say what would happen, and change nothing
  --overwrite                       Also replace files you changed. Your changes in them are lost.
  --no-install                      Don't add npm packages. The commands are shown instead.
  --allow-dirty             With update: go on although you have changes that aren't committed
  --strict                          With status: fail if a file was changed or is missing
  --version, --help`
/** Commands in our words begin the way this project runs them. */
let using = { name: "npm" }
const own = (text) => text.replaceAll("npx @opensal/ui", `${runner(using)} @opensal/ui`)
const say = (text = "") => console.log(own(text)), count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`, listed = (paths, dir) => paths.map((p) => `  ${slash(join(dir, p))}`).join("\n")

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
  const files = openFiles(), project = readProject(root), { lock, isNew } = setUp(project, options), dry = options["dry-run"], originals = !!lock.template, version = `@opensal/ui ${files.version.split("+")[0]}`
  for (const n of names) files.build(n, lock.target)
  const gone = lock.items.filter((n) => !files.find(n))
  const items = [...new Set([...lock.items.filter((n) => !gone.includes(n)), ...names.map((n) => files.find(n).name)])], wanted = files.collect(items, lock.target)
  if (!items.length && lock.target === "native") wanted.files.set("theme.css", files.collect(["button"], "native").files.get("theme.css"))
  if (!items.length && lock.target !== "native") wanted.files.set("theme.css", files.collect(["button"], "web").files.get("theme.css"))
  const todo = plan(root, lock, wanted.files), replace = options.overwrite ? [...todo.yours, ...todo.behind] : [], paths = [...todo.add, ...todo.update, ...replace]
  // In a project made from a template, a file you changed is combined with its new version. Elsewhere it is left alone.
  const combined = originals && !options.overwrite ? todo.behind.map((p) => { const was = lock.files[p], at = inside(root, join(lock.dir, p)); return [p, was && combine(p, originalOf(root, slash(join(lock.dir, p)), was), readFileSync(at, "utf8").replaceAll("\r\n", "\n"), files.text(wanted.files.get(p)), version)] }).filter(([, made]) => made) : [], done = new Set(combined.map(([p]) => p)), clashes = combined.filter(([, made]) => made.clashes).map(([p]) => p)
  todo.behind = todo.behind.filter((p) => !done.has(p))
  const css = options.css ? slash(options.css) : lock.css ?? project.css
  if (options.css && !existsSync(inside(root, options.css))) throw new Problem(`There is no ${options.css} here.`)
  if (!css && needsTheme) throw new Problem(`No CSS file with \`@import "tailwindcss";\` was found. The components need Tailwind CSS 4. If you have it, say which file with --css.`)
  const typeface = needsTheme ? chooseTypeface(files.typefaces, lock, options.typeface) : undefined, font = needsTheme ? typefaceFiles(files.typefaces, typeface, lock.target) : { packages: [] }, fontAt = join(lock.dir, FONT_FILE)
  // Written when the typeface is chosen or changed, and brought up to date with the tool. Like every file, it is left alone once somebody has edited it.
  const there = existsSync(inside(root, fontAt)), fontText = font.text ?? (there ? "/* You load your own typeface. */\n" : undefined), was = there && shaOfFile(inside(root, fontAt)), change = needsTheme && fontText && (typeface !== lock.typeface || !there || was === lock.files[FONT_FILE]) && was !== sha(fontText), newFace = typeface !== lock.typeface || !there
  const fontIsYours = change && there && was !== lock.files[FONT_FILE] && !options.overwrite, setFont = change && !fontIsYours
  // The colors work the same way. With the default ones there is no file at all, until somebody has chosen another theme.
  const theme = needsTheme ? chooseTheme(files.themes, lock, options.theme) : undefined, colorAt = join(lock.dir, COLOR_FILE), hasColors = existsSync(inside(root, colorAt)), colors = needsTheme && lock.target !== "native" && (theme !== "default" || hasColors) ? themeFile(files.themes, theme, typeface !== files.typefaces.default) : { packages: [] }
  const colorsWere = hasColors && shaOfFile(inside(root, colorAt)), newTheme = theme !== undefined && theme !== (lock.theme ?? "default"), colorsChange = !!colors.text && (newTheme || !hasColors || colorsWere === lock.files[COLOR_FILE]) && colorsWere !== sha(colors.text), colorsAreYours = colorsChange && hasColors && colorsWere !== lock.files[COLOR_FILE] && !options.overwrite, setColors = colorsChange && !colorsAreYours
  const style = css && needsTheme ? cssWith(root, css, lock.dir, ["theme.css", ...(font.text ? [FONT_FILE] : []), ...(colors.text ? [COLOR_FILE] : [])]) : undefined, need = missingPackages(project, [...wanted.packages, ...font.packages, ...colors.packages]), steps = commands(using.name, need)
  if (style && !/@import\b/.test(readFileSync(inside(root, css), "utf8"))) throw new Problem(`${css} has no @import for Tailwind CSS.`)

  if (lock.version && lock.version !== files.version && lock.items.length) say(`Items here are from another version, so all ${count(lock.items.length, "item")} move to this one together.\n`)
  if (gone.length) say(`This version has no ${gone.join(", ")}, so ${gone.length === 1 ? "it is" : "they are"} off the list. The files stay.\n`)
  if (dry) {
    say(`Nothing was changed. This would:\n- write ${count(paths.length, "file")} in ${lock.dir}${paths.length ? `\n${listed(paths, lock.dir)}` : ""}`)
    if (setFont && newFace) say(`- set the typeface to ${files.typefaces.all[typeface]?.name ?? "your own"}, in ${slash(fontAt)}`)
    if (setColors && newTheme) say(`- set the color theme to ${files.themes[theme].name}, in ${slash(colorAt)}`)
    for (const line of style?.lines ?? []) say(`- add \`${line}\` to ${css}`)
    if (combined.length) say(`- combine your changes with ours in ${count(combined.length, "file")}\n${listed(combined.map(([p]) => p), lock.dir)}`)
    for (const s of steps) say(`- run \`${s.join(" ")}\``)
  } else {
    write(root, lock, wanted.files, paths, files.text)
    for (const [p, made] of combined) writeFileSync(inside(root, join(lock.dir, p)), made.text)
    if (originals) for (const [p, id] of wanted.files) if (!todo.yours.includes(p) && !todo.behind.includes(p)) keepOriginal(root, slash(join(lock.dir, p)), files.text(id))
    if (setFont) { mkdirSync(inside(root, lock.dir), { recursive: true }); writeFileSync(inside(root, fontAt), fontText) }
    if (setColors) { mkdirSync(inside(root, lock.dir), { recursive: true }); writeFileSync(inside(root, colorAt), colors.text) }
    if (style) writeFileSync(inside(root, css), style.text)
    // A file you changed keeps the version it came from, so the next update still knows it is yours.
    const kept = new Set(options.overwrite ? [] : [...todo.yours, ...todo.behind]), record = {}
    for (const [p, id] of wanted.files) { if (!kept.has(p)) record[p] = id; else if (Object.hasOwn(lock.files, p)) record[p] = lock.files[p] }
    if (setFont) record[FONT_FILE] = sha(fontText); else if (Object.hasOwn(lock.files, FONT_FILE)) record[FONT_FILE] = lock.files[FONT_FILE]
    if (setColors) record[COLOR_FILE] = sha(colors.text); else if (Object.hasOwn(lock.files, COLOR_FILE)) record[COLOR_FILE] = lock.files[COLOR_FILE]
    writeLock(root, { ...lock, ...(options.css && { css }), ...(typeface && { typeface: fontIsYours ? lock.typeface ?? typeface : typeface }), ...(theme && (theme !== "default" || lock.theme) && !colorsAreYours && { theme }), version: files.version, items, files: record })
    if (!options.finished) say(`${names.length ? `Added ${names.map((n) => files.find(n).name).join(", ")}: ` : ""}${count(paths.length, "file")} written in ${lock.dir}${todo.same.length ? `, ${todo.same.length} already there` : ""}.`)
    if (style && !options.finished) say(`Added the colors and type to ${css}.`)
    if (setFont && newFace && !options.finished && typeface !== "none") say(`The typeface is ${files.typefaces.all[typeface].name}.${lock.version && lock.typeface === undefined && options.typeface === undefined ? ` It is the one this project started with. New projects get ${files.typefaces.all[files.typefaces.default].name}: \`npx @opensal/ui init --typeface ${files.typefaces.default}\` moves this one too.` : ""}`)
    if (newTheme && !colorsAreYours && !options.finished) say(lock.target === "native" ? `The color theme is ${files.themes[theme].name}. Phones set it in code. Put this where your app starts:\nimport { setColorTheme } from "@/components/opensal/lib/use-theme"\n\nsetColorTheme("${theme}")` : `The color theme is ${files.themes[theme].name}, light and dark.${files.themes[theme].opens === "dark" ? ' It is at its best in the dark: put the class "dark" on the html element.' : ""}`)
    if (setFont && newFace && !options.finished && typeface !== "none" && lock.target === "native" && !hasFont(root, files.typefaces.all[typeface].name)) say(`\nTo build it into the app, put this in "plugins" in app.json in place of any other "expo-font", then make a new build:\n${JSON.stringify(expoFonts(files.typefaces, typeface), null, 2)}`)
  }
  if (combined.length && !dry) say(`\nYour changes and ours are combined in:\n${listed([...done], lock.dir)}`)
  if (clashes.length) say(`\n${dry ? "In" : "You have to choose in"} ${clashes.length === 1 ? "this file" : "these files"}${dry ? " you would have to choose" : ""}, because both changed the same lines. Look for <<<<<<<:\n${listed(clashes, lock.dir)}`)
  if (todo.behind.length && !options.overwrite) say(`\nYou changed ${todo.behind.length === 1 ? "this file, and there is" : "these files, and there are"} newer or different text for ${todo.behind.length === 1 ? "it. It was" : "them. They were"} left alone:\n${listed(todo.behind, lock.dir)}\nCompare them yourself, or use --overwrite to lose your changes.`)
  // An edited file from before the default changed says which fonts to load, and not which one to use.
  if (there && !setFont && !fontIsYours && lock.target !== "native" && typeface && typeface !== "none" && typeface !== files.typefaces.default && !readFileSync(inside(root, fontAt), "utf8").includes("--typeface")) say(`\nNew projects use another typeface now. To keep ${files.typefaces.all[typeface].name}, add this to ${slash(fontAt)}:\n:root {\n  --typeface: var(--typeface-${typeface});\n}`)
  if (fontIsYours) say(`\nYou changed ${slash(fontAt)}, so the typeface was left as it is. Change it there, or use --overwrite to lose your changes.`)
  if (colorsAreYours) say(`\nYou changed ${slash(colorAt)}, so the colors were left as they are. Change them there, or use --overwrite to lose your changes.`)
  if (todo.unused.length) say(`\nNo item uses ${todo.unused.length === 1 ? "this file" : "these files"} any more. Delete ${todo.unused.length === 1 ? "it" : "them"} if you don't:\n${listed(todo.unused, lock.dir)}`)
  if (style?.own) say(`\n${css} also sets colors of its own, like --background. The ones further down win, so take out what you don't want.`)
  if (need.differ.length) say(`\nYou have other versions of packages than the ones these were tested with. They were left alone:\n${need.differ.map((d) => `  ${d.name}: you have ${d.has}, tested with ${d.version}`).join("\n")}`)
  if (isNew && project.alias === undefined) say(`\nThe examples import from "@/components/opensal". This project has no "@/*" path, so add one to tsconfig.json or use relative imports.`)
  if (!dry && steps.length) {
    if (options.quiet) return { project, lock }
    if (options["no-install"]) say(`\nStill to run:\n${steps.map((s) => `  ${s.join(" ")}`).join("\n")}`)
    else for (const [i, s] of steps.entries()) { say(`\n> ${s.join(" ")}`); if (!(await run(s, root))) throw new Problem(`That didn't work. The files are in place. Fix the problem above, then run:\n${steps.slice(i).map((x) => `  ${x.join(" ")}`).join("\n")}`) }
  }
  return { project, lock }
}

const packagesOf = (files, lock) => [...files.collect(lock.items, lock.target).packages, ...typefaceFiles(files.typefaces, lock.typeface, lock.target).packages, ...(lock.target === "native" ? [] : themeFile(files.themes, lock.theme ?? "default", lock.typeface !== files.typefaces.default).packages)]

/** Moves a project made from a template to a newer version of it, and its components with it. */
async function updateTemplate(root, options) {
  const lock = readLock(root), had = lock.template, files = openFiles(), dry = options["dry-run"], asked = options.template ?? had.name, template = openTemplate(asked)
  if (template.name !== had.name) throw new Problem(`This project was made from ${had.name}, and that is ${template.name}.`)
  if (older(template.version, had.version)) throw new Problem(`This project has ${had.name} ${had.version}, and that is an older one, ${template.version}. Bring the old version back from Git instead.`)
  checkTool(template, files.version)
  if (!dry && !options["allow-dirty"] && uncommitted(root)) throw new Problem("You have changes that aren't committed. Commit them first, so you can go back if you don't like the result. Use --allow-dirty to go on anyway.")
  const todo = planUpdate(root, had, template), names = (list) => list.map((x) => (Array.isArray(x) ? x[0] : x)), show = (title, list) => list.length && say(`\n${title}\n${listed(names(list), ".")}`)
  say(had.version === template.version ? `${template.title} is already ${template.version}.` : `${template.title}: ${had.version} to ${template.version}${dry ? ". Nothing was changed. This would:" : "."}`)
  if (!dry) { applyUpdate(root, had, template, todo); writeLock(root, { ...lock, template: recordOf(template) }) }
  show("New files:", todo.add); show("Files you never changed, now the new version:", todo.update); show("Your changes and ours, combined:", todo.combine)
  show("You have to choose, because both changed the same lines. Look for <<<<<<<:", todo.clash); show("No longer part of the template, and you never changed them, so they are removed:", todo.remove)
  show("Left alone. The template changed or dropped them, and so did you:", todo.left); show("You deleted these, so they stay away. The template has a new version of them:", todo.deleted)
  if (todo.kept.length) say(`\nYours stayed in package.json. The template asks for something else:\n${todo.kept.map((k) => `  ${k.name}: you have ${JSON.stringify(k.yours)}, the template ${JSON.stringify(k.theirs)}`).join("\n")}`)
  for (const [v, note] of Object.entries(template.notes ?? {})) if (older(had.version, v) && !older(template.version, v)) say(`\nAbout ${v}: ${note}`)
  say(""); await install(root, template.items.filter((n) => !lock.items.includes(n)), { ...options, template: undefined })
  if (!dry && had.version !== template.version) say(`\nCheck it with your own tests, then commit it.`)
}

function checkTemplate(asked, files, options) {
  const template = openTemplate(asked); checkTool(template, files.version)
  const target = template.target ?? options.target ?? "web"
  if (options.target && !options.both && (template.target ? options.target !== template.target : !["web", "web-base"].includes(options.target))) throw new Problem(template.target ? `${template.title} is for phones and tablets, so its target is ${template.target}.` : `${template.title} is for the web: --target web or web-base.`)
  for (const n of template.items) files.build(n, target)
  return { template, target }
}
/** Makes one app in a new folder. Nothing is installed yet. */
async function makeApp(folder, { template, target }, files, answers) {
  const to = start(folder, template); writeLock(to, { version: "", target, dir: "components/opensal", items: [], files: {}, template: recordOf(template) })
  await install(to, template.items, { typeface: answers.typeface, theme: answers.theme, "no-install": true, quiet: true, finished: true })
  if (target === "native") finishPhone(to, answers, files.typefaces); else finishWeb(to, answers)
  const project = readProject(to), need = missingPackages(project, packagesOf(files, readLock(to)))
  // The packages go in package.json first, so one install brings everything.
  const pkg = JSON.parse(readFileSync(join(to, "package.json"), "utf8")), add = (key, list) => { for (const p of list) { const at = p.lastIndexOf("@"); (pkg[key] ??= {})[p.slice(0, at)] = p.slice(at + 1) } pkg[key] = Object.fromEntries(Object.entries(pkg[key] ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))) }
  add("dependencies", need.add); add("devDependencies", need.dev); writeFileSync(join(to, "package.json"), JSON.stringify(pkg, null, 2) + "\n")
  say(`✓ ${template.title} ${template.version} written in ${slash(folder)}`)
  return to
}
/** Asks what to make, or takes the flags and the usual answers, and makes it. */
async function create(folder, options) {
  const files = openFiles(), known = readFlags(options), about = { folder: basename(resolve(folder)), typefaces: files.typefaces, themes: files.themes }, asked = options.template?.split(",").map((t) => t.trim()).filter(Boolean) ?? []
  chooseTheme(files.themes, {}, known.theme); chooseTypeface(files.typefaces, { version: "", files: {} }, known.typeface)
  for (const [i, t] of asked.entries()) if (/^staff-app(@|$)/.test(t)) { asked[i] = t.replace("staff-app", "provider-app"); say("staff-app is now called provider-app.\n") }
  if (asked.length > 2) throw new Problem("Choose one template, or full-ehr,provider-app for both.")
  /** Which template for phones this is, from its name or its folder. */
  const phoneOf = (t) => Object.keys(PHONES).find((p) => new RegExp(`(?:^|[\\\\/])${p}(?:@|[\\\\/]?$)`).test(t)), isPhone = (t) => !!phoneOf(t)
  if (asked.length === 2 && isPhone(asked[0]) === isPhone(asked[1])) throw new Problem("Two templates are one for the web and one for phones: full-ehr,provider-app.")
  if (asked.length) known.kind = asked.length === 2 ? "both" : (phoneOf(asked[0]) ?? "full-ehr")
  if (known.kind === "full-ehr") for (const [flag, key] of [["app-id", "id"], ["server", "server"]]) if (known[key]) throw new Problem(`--${flag} is for a phone app. Use it with --template provider-app.`)
  if (known.server && known.kind !== "both" && PHONES[known.kind] && !PHONES[known.kind].connects) throw new Problem(`--server is for the Provider app. ${PHONES[known.kind].name} asks your own server through data/source.ts.`)
  if (PHONES[known.kind] && (known.extras?.length || (known.host && known.host !== "later"))) throw new Problem("--extras and --host are for the Full EHR. A phone app uses the services of its server.")
  if (existsSync(resolve(folder)) && readdirSync(resolve(folder)).some((f) => f !== ".git")) throw new Problem(`${folder} already has files in it. Choose a new folder.`)
  // `known` is asked about nowhere, so the steps are the questions that are left.
  const steps = (a) => questions({ ...known, ...a }, known, about); let answers = known
  if (!options.yes && canAsk()) {
    say("A new health app, with made-up patients to start with.\n")
    const said = await ask({ next: steps, words: inWords, last: `Create ${about.folder}` })
    if (!said) { say("Nothing was made."); process.exitCode = 130; return }
    answers = { ...known, ...said }; say("")
  }
  const wasAsked = answers !== known
  if (answers.server === "ehr") answers = { ...answers, kind: "both", server: "later" }
  answers = complete(answers, about)
  const both = answers.kind === "both", web = asked.find((t) => !isPhone(t)) ?? "full-ehr", phone = asked.find(isPhone) ?? (PHONES[answers.kind] ? answers.kind : "provider-app")
  // Nobody saw a question, so this says what was taken.
  if (!wasAsked) { const all = inWords(answers, questions(answers, {}, about)), wide = Math.max(...all.map(([l]) => l.length)); say(`${all.map(([l, v]) => `✓ ${l.padEnd(wide)}  ${v}`).join("\n")}\n`) }
  // Both are read and checked before anything is written.
  const wanted = [!PHONES[answers.kind] && [both ? join(folder, "web") : folder, checkTemplate(web, files, { ...options, both })], answers.kind !== "full-ehr" && [both ? join(folder, "phone") : folder, checkTemplate(phone, files, { ...options, both })]].filter(Boolean)
  const manager = using.name, made = []
  for (const [at, t] of wanted) made.push([at, await makeApp(at, t, files, answers)])
  if (!options["no-install"]) for (const [at, to] of made) { say(`\n> ${manager} install${both ? `   (${slash(at)})` : ""}`); if (!(await run([manager, "install"], to))) throw new Problem(`That didn't work. The files are in ${slash(at)}. Fix the problem above, then run \`${manager} install\` there.`) }
  const wide = Math.max(...wanted.map(([at]) => `cd ${slash(at)}`.length), `${manager} run deploy`.length) + 3, step = (what, why = "") => `  ${why ? what.padEnd(wide) + why : what}`
  say(`\nDone. ${answers.name} is ready.`)
  for (const [at, { target }] of wanted) say(`\n${[step(`cd ${slash(at)}`), ...(options["no-install"] ? [step(`${manager} install`)] : []), step(`${manager} run dev`, target === "native" ? "Scan the code with your phone" : "Open it on this computer"), ...(target !== "native" && answers.host !== "later" ? [step(`${manager} run deploy`, `Run it in ${HOSTS[answers.host].name}, with staff sign-in`)] : [])].join("\n")}`)
  if (both && answers.server === "later" && PHONES[phoneOf(phone)].connects) say(`\nThe phone app opens with made-up patients of its own. To use the web app as its server, put that address in ${slash(join(folder, "phone/.env.local"))}.`)
  if (answers.extras.length && !PHONES[answers.kind]) say(`\nThe settings for your extras are in ${slash(join(both ? join(folder, "web") : folder, ".env.local"))}, still empty. Until then each one runs as a test, or stays off.`)
  say(`\nCommit ${both ? "each one" : "it"} to Git now, with the .opensal folder. \`npx @opensal/ui@latest update\` needs both to bring you new versions.`)
  if (wanted[0][1].template.after) say(wanted[0][1].template.after)
}

async function main(argv) {
  let parsed
  try { parsed = parseArgs({ args: argv, allowPositionals: true, options: { yes: { type: "boolean", short: "y" }, name: { type: "string" }, "app-id": { type: "string" }, server: { type: "string" }, extras: { type: "string" }, host: { type: "string" }, target: { type: "string" }, dir: { type: "string" }, css: { type: "string" }, pm: { type: "string" }, typeface: { type: "string" }, theme: { type: "string" }, "dry-run": { type: "boolean" }, overwrite: { type: "boolean" }, "no-install": { type: "boolean" }, strict: { type: "boolean" }, template: { type: "string" }, "allow-dirty": { type: "boolean" }, version: { type: "boolean", short: "v" }, help: { type: "boolean", short: "h" } } }) } catch (e) { throw new Problem(`${e.message.split("\n")[0].split(". To specify")[0]}. Run \`npx @opensal/ui --help\` to see what there is.`) }
  const { values: options, positionals: [command, ...rest] } = parsed, root = process.cwd()
  if (options.pm && !MANAGERS.includes(options.pm)) throw new Problem(`"${options.pm.slice(0, 40)}" is not one of ${MANAGERS.join(", ")}.`)
  using = managerOf(root); if (options.pm && options.pm !== using.name) using = { name: options.pm }
  if (options.version) return say(openFiles().version)
  if (options.help || !command || command === "help") return say(HELP)
  if (command === "mcp") {
    const server = new URL("./mcp.mjs", import.meta.url); if (!existsSync(server)) throw new Problem("In a clone of the repository, run `node mcp/stdio.mjs` instead.")
    return void (await import(server.href))
  }
  if (command === "create") {
    if (rest.length !== 1) throw new Problem("Say which folder to make, like `npx @opensal/ui create my-clinic`.")
    if (options["dry-run"]) throw new Problem("create only ever writes in a new folder, so it has no dry run.")
    return void (await create(rest[0], options))
  }
  for (const flag of ["yes", "name", "app-id", "server", "extras", "host"]) if (options[flag] !== undefined) throw new Problem(`--${flag} goes with create.`)
  if (options.template && command !== "update") throw new Problem("--template goes with create or update.")
  if (command === "init") { if (rest.length) throw new Problem("init takes no names. To add items, use `npx @opensal/ui add`."); await install(root, [], options); if (!options["dry-run"]) say("\nNext, `npx @opensal/ui add button`, or `npx @opensal/ui list` to see everything."); return }
  if (command === "add") { if (!rest.length) throw new Problem("Say what to add, like `npx @opensal/ui add button`. `npx @opensal/ui list` shows everything."); return void (await install(root, rest, options)) }
  if (command === "update") { if (rest.length) throw new Problem("update takes no names. Items share files, so they move together."); if (!readLock(root)?.items.length) throw new Problem("Nothing is installed here yet. Use `npx @opensal/ui add`."); if (readLock(root).template) return void (await updateTemplate(root, options)); if (options.template) throw new Problem("This project wasn't made from a template."); return void (await install(root, [], options)) }
  if (command === "connect") {
    const backend = backendOf(rest[0]), project = readProject(root); if (rest.length > 1) throw new Problem("Connect one backend at a time.")
    const file = route(project, setUp(project, options).lock.dir, backend), all = [file, ...file.also].map((f) => ({ ...f, at: inside(root, f.path) }))
    for (const f of all) if (existsSync(f.at)) throw new Problem(`${f.path} is already there, and this tool never replaces it. Move it away first if you want a new one.`)
    await install(root, BACKENDS[backend], options, { needsTheme: false })
    if (options["dry-run"]) return all.forEach((f) => say(`- write ${f.path}`))
    for (const f of all) { mkdirSync(dirname(f.at), { recursive: true }); writeFileSync(f.at, f.text) }
    say(`\nWrote ${all.map((f) => f.path).join(", ")}. ${backend === "fhir" ? "It refuses everyone until somebody has signed in through their record system." : backend === "mock" ? "It only knows made-up patients, and refuses everyone in production." : "It refuses everyone until you write `sessionOf` and `maySee` in it."}`)
    if (backend === "clinikapi") say("Put your key in your server's secrets as CLINIKAPI_API_KEY. Start with a test key. Never commit it.")
    if (backend === "fhir") { say("Put these in your server's secrets, and never commit them: FHIR_URL, SMART_CLIENT_ID, APP_URL, and SMART_SECRET with 32 random characters or more. SMART_CLIENT_SECRET too, if you were given one."); say("Register your app with the record system: the launch address is /smart/launch, the redirect address is /smart/callback. In production, write `store` in " + file.also[0].path + " first."); if (!project.appFolder) say("Serve `smartHandler` from there on /smart/launch, /smart/start, /smart/callback and /smart/sign-out.") }
    if (!project.appFolder) say(`It exports \`${file.name}\`, which takes a Request and gives a Response. Serve it on POST /api/clinical.`)
    return say("It has no rate limit of its own, so put yours in front.")
  }
  if (command === "host") {
    if (rest.length !== 1 || !Object.hasOwn(HOSTS, rest[0])) throw new Problem(`Say where it will run: ${Object.keys(HOSTS).map((h) => `\`npx @opensal/ui host ${h}\``).join(" or ")}.`)
    if (readLock(root)?.template?.name !== "full-ehr") throw new Problem("This is for an app made from the Full EHR template. Run it in the folder of that app.")
    const made = setHost(root, rest[0]); return say(`${HOSTS[rest[0]].name} is set up.${made.length ? ` New in .env.local: ${made.join(", ")}.` : " Your settings were left as they are."}\n\n  ${using.name} run deploy`)
  }
  if (command === "status") {
    const lock = readLock(root); if (!lock) throw new Problem(`OpenSal UI isn't set up here. Run \`npx @opensal/ui init\`.`)
    const files = openFiles(), now = compare(root, lock)
    say(`${count(lock.items.length, "item")} (${lock.target}) in ${lock.dir}${lock.items.length ? `: ${lock.items.join(", ")}` : ""}`); say(`${count(now.same.length, "file")} as installed.`)
    if (now.changed.length) say(`\nChanged by you:\n${listed(now.changed, lock.dir)}`)
    if (now.missing.length) say(`\nMissing. \`npx @opensal/ui update\` brings them back:\n${listed(now.missing, lock.dir)}`)
    if (lock.template) { const own = compare(root, { dir: ".", files: lock.template.files }, true); say(`\nMade from ${lock.template.name} ${lock.template.version}: ${count(own.same.length, "file")} as installed.${own.changed.length ? ` Changed by you:\n${listed(own.changed, ".")}` : ""}`) }
    const open = [...now.changed.map((p) => slash(join(lock.dir, p))), ...Object.keys(lock.template?.files ?? {})].filter((p) => existsSync(inside(root, p)) && hasClash(readFileSync(inside(root, p), "utf8").replaceAll("\r\n", "\n")))
    if (open.length) { say(`\nYou still have to choose between two changes here. Look for <<<<<<<:\n${listed(open, ".")}`); if (options.strict) process.exitCode = 1 }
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
main(process.argv.slice(2)).catch((e) => { console.error(e instanceof Problem ? own(e.message) : e); process.exitCode = 1 })
