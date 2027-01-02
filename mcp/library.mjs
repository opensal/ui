// What each tool answers, from the catalog alone. No network, no files and no packages, so the docs site can run it too.
/** @typedef {{ text: string, data: Record<string, unknown> } | { error: string }} Answer */
export const GROUPS = ["Components", "Charts", "Clinical components", "Billing and insurance", "Sign-in and access", "Daily work", "Patient apps", "Screens", "Specialties", "Health apps", "Data and agents", "Website parts"]
/** The group of an item, from where its file is. */
export const groupOf = (entry) => (/^clinical\/(cms-1500|patient-insurance|provider-)|^shared\/(claims|insurance)\//.test(entry) ? "Billing and insurance" : /^signin\//.test(entry) ? "Sign-in and access" : /^staff\//.test(entry) ? "Daily work" : /^patient\//.test(entry) ? "Patient apps" : /^(blocks|clinical)\//.test(entry) ? "Clinical components" : /^main\//.test(entry) ? "Screens" : /^(screens|specialty)\//.test(entry) ? "Specialties" : /^apps\//.test(entry) ? "Health apps" : /^charts\//.test(entry) ? "Charts" : /^(shared\/data|lib)\//.test(entry) ? "Data and agents" : /^site\//.test(entry) ? "Website parts" : "Components")
export const TARGETS = { web: "React, where AI agents can read and operate the screen (UI SDK)", "web-base": "React on Base UI, with no agent support", native: "React Native, in Expo with Uniwind" }
export const TOOLS = {
  list_items: { title: "List items", description: "Everything in the library, by group: components, charts, clinical blocks, billing, sign-in, daily work such as the inbox and the calendar, patient apps, whole screens, specialties, health apps, data and website parts." },
  search_items: { title: "Search items", description: "Find items by what they are for, in everyday or clinical words, like \"blood test\" or \"dropdown\"." },
  view_item: { title: "View an item", description: "What an item does, a working example, every prop, and the safety rules it keeps. Read this before using an item." },
  view_source: { title: "View source", description: "The source of an item's main file, or of one file it brings." },
  get_add_command: { title: "Get the add command", description: "The command that adds items to a project. It is returned, not run." },
  which_adapter: { title: "Choose a data connection", description: "Which data connection fits a backend, and the skill that sets it up." },
  clinikapi_rules: { title: "Rules for ClinikAPI", description: "What an app connected to ClinikAPI, the headless EHR API, may and may not do." },
  safety_checklist: { title: "Safety checklist", description: "What to check before finishing a clinical screen. Name the items used to get their own rules too." },
  get_skill: { title: "Get a skill", description: "A step by step playbook. Leave the name out to list them." },
  get_template: { title: "Get a template", description: "A whole app to start from: what is in it, the commands to make and update it, and what each version asks of you." },
  find_guide: { title: "Find a guide", description: "Pages of the documentation about a job, like \"staff sign-in\" or \"claims\", with the address of each as Markdown." },
  whats_new: { title: "See what is new", description: "What each version brought. Pass the version a project has now to see everything since." },
}
const SAFETY = [
  ["Say it with a shape and a word", "Use `Status` for every clinical status. Color alone is not enough, and nothing but a critical status is a solid fill."],
  ["Mark what only a person may do", "Put `personOnly` on anything that signs, records consent, acknowledges a result or says a reading is right. Your server checks the same right again: a button that is hidden or locked protects nothing by itself. Put `agentConfirm` on anything that saves or sends, with the names and numbers in the sentence."],
  ["Never choose for the person", "Start severity, arm, consent and every yes or no question empty."],
  ["Say what is missing", "An empty list means nobody recorded anything, not that there is nothing. An empty number was not measured, and is not zero."],
  ["Show what is waiting", "A record with `review: \"pending\"` looks pending everywhere, until the backend says otherwise."],
  ["Keep the words when a save fails", "Return `{ error }` from the save callback. Pass the `idempotencyKey` you are given through to the backend, so trying again can't make a second record."],
  ["Keep patient information out of the device", "Nothing about a patient in localStorage, IndexedDB, a URL, a log, analytics or an error report."],
  ["Keep keys on the server", "The browser and the phone only know your own address. An API key never reaches either."],
  ["Take ranges and wording from the clinic", "Reference ranges, critical flags and consent wording are the clinic's own. The examples in the docs are not for real use."],
  ["Know who is asking", "Staff sign in with a second step, a passkey or a sign-in app, never a text message. The screen locks after 15 minutes, or 5 on a phone, and what was being written stays. Ask again before signing."],
  ["Fit every screen", "Look at 390, 820 and 1440 pixels. Nothing scrolls sideways, is cut off, or needs a mouse to hover."],
  ["Make it easy to press", "Everything to press is at least 44 pixels each way on a touch screen. Focus never gets lost when a button goes away."],
  ["Use made-up people", "Demos and tests use names like Rowan Sample and DEMO-0042, never a real record."],
  ["Don't claim what you haven't got", "Using these components does not make a product compliant with any law, standard or certification."],
]
/** The typefaces, with the one a project gets if nobody asks for another. */
export const typefaceNote = ({ all, default: d, mono }) => `The typeface is ${all[d].name}, with ${mono} for record and lot numbers. The install tool loads both, so leave it alone unless the person asks. They can have ${Object.entries(all).filter(([id]) => id !== d).map(([id, f]) => `${f.name} (\`${id}\`: ${f.about[0].toLowerCase()}${f.about.slice(1)})`).join(", ")}. Never set \`font-family\` or a font class of your own.`
/** The color themes, and when to use one. */
export const themeNote = (all, chosen, target) => (chosen ? `It also sets the colors of the whole project to ${all[chosen].name}, light and dark${target === "native" ? ". On a phone that is one call, `setColorTheme`, which the tool shows" : ""}.` : `The colors are the default ones. Only if the person asks for others, there are ${Object.entries(all).filter(([id]) => id !== "default").map(([id, t]) => `${t.name} (\`${id}\`: ${t.about[0].toLowerCase()}${t.about.slice(1)})`).join(", ")}: pass \`theme\`. To let people choose, add \`customize\`. Never write a color of your own.`)
/** Said on every item it changes, so an agent never has to guess. */
const PILL = "Pill by default, on the web and on phones. There is nothing to set. Only if the person asks for small corners, wrap the app in `ShapeProvider shape=\"rounded\"` from `shared/shape`."
/** How each package manager runs a tool that is not installed. */
export const RUN = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }
const newer = (a, b) => { const [x, y] = [a, b].map((v) => v.split(".").map(Number)); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false }
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const table = (rows) => rows.map(([a, b]) => `- ${a}${b ? `: ${b}` : ""}`).join("\n")

export function openLibrary(catalog) {
  const byName = new Map(catalog.items.map((i) => [i.name, i])), clean = (n) => String(n).trim().toLowerCase().replace(/-(base|native)$/, "").replace(/\.json$/, "")
  const has = (item, target) => !target || !!item.builds[target], on = (item) => Object.keys(item.builds).filter((t) => t !== "web-base").map((t) => (t === "web" ? "web" : "phone")).join(" and ")
  const line = (i) => [`\`${i.name}\``, `${i.description}${on(i) === "web and phone" ? "" : i.phone ? ` (on a phone: ${i.phone})` : ` (${on(i)} only)`}`]
  const brief = (i) => ({ name: i.name, title: i.title, description: i.description, group: i.group, targets: Object.keys(i.builds) })
  const score = (i, words) => words.reduce((sum, w) => { const name = i.name.split("-"), title = i.title.toLowerCase(), keys = i.keywords.split(" "); return sum + (i.name === w ? 12 : name.includes(w) ? 8 : name.some((n) => n.startsWith(w)) ? 5 : 0) + (title.includes(w) ? 3 : 0) + (keys.includes(w) ? 5 : keys.some((k) => k.startsWith(w)) ? 2 : 0) + (i.description.toLowerCase().includes(w) ? 2 : 0) }, 0)
  const STOP = new Set(["a", "an", "and", "the", "for", "of", "to", "in", "on", "with", "that", "this", "my", "me", "show", "component", "components", "ui", "screen", "page", "form"])
  const rank = (query, target) => { const all = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), useful = all.filter((w) => !STOP.has(w)), words = (useful.length ? useful : all).flatMap((w) => (w.length > 4 && w.endsWith("s") ? [w, w.slice(0, -1)] : [w])); return catalog.items.filter((i) => has(i, target)).map((i) => ({ i, n: score(i, words) * (target || i.builds.web ? 1 : 0.5) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.i.name.localeCompare(b.i.name)).filter((x, _, l) => x.n >= l[0].n * 0.25).map((x) => x.i) }
  /** Playbooks for the same words, because "dark mode" is something you do, not something you add. */
  const playbooks = (query) => { const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["the", "and", "for", "with"].includes(w)); return catalog.skills.map((s) => ({ s, n: words.filter((w) => new RegExp(`\\b${w}`).test(`${s.name} ${s.description}`.toLowerCase())).length + words.filter((w) => s.name.includes(w)).length / 2 })).filter((x) => x.n && x.n >= words.length / 2).sort((a, b) => b.n - a.n).slice(0, 2).map((x) => x.s) }
  const missing = (name) => { const near = rank(clean(name).replaceAll("-", " ")).slice(0, 4).map((i) => i.name); return { error: `There is no item called "${String(name).slice(0, 60)}".${near.length ? ` The closest are ${near.join(", ")}.` : " Use list_items to see them all."}` } }
  const without = (item, target) => ({ error: `${item.name} has no ${target} version. It has ${Object.keys(item.builds).join(", ")}.${target === "native" && item.phone ? ` On a phone, use ${item.phone}.` : ""}` })
  const find = (name) => byName.get(clean(name)) ?? (clean(name) === "data-clinikehr" ? byName.get("data-clinikapi") : undefined)
  const props = (part) => (part.props.length ? part.props.map((p) => `- \`${p.name}\`${p.required ? " (required)" : ""}: \`${p.type.replace(/\s+/g, " ")}\`${p.about ? `. ${p.about}` : ""}`).join("\n") : "Takes the usual props of the element it draws.")
  const address = (item) => `${catalog.registry.homepage}/r/${item}.json`

  /** The whole of an item as Markdown. The docs site gives the same text away as a file. */
  function markdown(item) {
    const own = item.main
    return [`# ${item.title}`, item.description, `Item \`${item.name}\`, in ${item.group}. Works on ${on(item)}.`,
      item.rules.length && `## What it always does\n\n${table(item.rules.map((r) => [r]))}`, item.example && `## Example\n\n\`\`\`tsx\n${item.example.trim()}\n\`\`\``,
      item.pill && `## Shape\n\n${PILL}`,
      item.parts.some((p) => p.props.length || p.about) && `## Props\n\n${item.parts.map((p) => `### ${p.name}\n\n${p.about ? `${p.about}\n\n` : ""}${props(p)}`).join("\n\n")}`,
      item.functions.length && `## Functions\n\n${item.functions.map((f) => `\`\`\`ts\n${f.signature}\n\`\`\`${f.about ? `\n\n${f.about}` : ""}`).join("\n\n")}`,
      item.types.length && `## Shapes\n\n\`\`\`ts\n${item.types.map((t) => t.text).join("\n\n")}\n\`\`\``, /^data-/.test(item.name) && "The records and results it uses are on the `data` page.",
      !item.parts.length && !item.functions.length && `Its source is in \`${own}\`.`, item.builds.native && `## React Native\n\nThe phone version is \`${item.builds.native.item}\`, in \`${item.builds.native.main}\`.${["Clinical components", "Billing and insurance", "Screens", "Specialties"].includes(item.group) ? " It is a whole screen, and takes `top` and `bottom` for the safe area." : item.group === "Health apps" ? " It is a set of whole screens, and each takes `top` and `bottom` for the safe area. Screens show what you give them and tell you what was pressed. They fetch and save nothing." : item.group === "Data and agents" ? " It is the same code." : " Its props can differ, so read the file first."}${item.builds.native.example ? `\n\n\`\`\`tsx\n${item.builds.native.example.trim()}\n\`\`\`` : ""}`,
      !item.builds.native && item.phone && `## React Native\n\nOn a phone, use \`${item.phone}\`.`,
    ].filter(Boolean).join("\n\n") + "\n"
  }
  return {
    catalog, find, markdown,
    list_items({ group, target } = {}) {
      const found = catalog.items.filter((i) => (!group || i.group === group) && has(i, target))
      return { text: GROUPS.filter((g) => found.some((i) => i.group === g)).map((g) => `## ${g}\n\n${table(found.filter((i) => i.group === g).map(line))}`).join("\n\n"), data: { count: found.length, items: found.map(brief) } }
    },
    search_items({ query, target, limit = 8 }) {
      const found = rank(query, target).slice(0, limit), how = playbooks(query)
      const said = [found.length && `${plural(found.length, "match", "matches")} for "${query}", best first:\n\n${table(found.map(line))}`, how.length && `${found.length ? "Playbooks" : `No item matches "${query}", but a playbook does`}. Read one with get_skill:\n\n${table(how.map((s) => [`\`${s.name}\``, s.description]))}`].filter(Boolean)
      return { text: said.length ? said.join("\n\n") : `Nothing matches "${query}". Use list_items to see everything.`, data: { count: found.length, items: found.map(brief), skills: how.map((s) => s.name) } }
    },
    view_item({ name }) { const item = find(name); return item ? { text: markdown(item), data: { ...brief(item), rules: item.rules, main: item.main, ...(item.pill && { shape: "pill" }) } } : missing(name) },
    view_source({ name, target = "web", file }) {
      const item = find(name); if (!item) return missing(name)
      const build = item.builds[target]; if (!build) return without(item, target)
      const path = file ?? (target === "native" ? build.main : item.main), hit = build.files.find((f) => f.path === path || f.path.endsWith(`/${path}`)), code = hit && catalog.sources[hit.sha256]
      if (!code) return { error: `${item.name} does not bring a file called "${String(path).slice(0, 80)}". Its files are ${build.files.map((f) => f.path).join(", ")}.` }
      return { text: `\`${hit.path}\`\n\n\`\`\`tsx\n${code.trim()}\n\`\`\`\n\nThe other files it brings:\n\n${table(build.files.filter((f) => f !== hit).map((f) => [`\`${f.path}\``]))}`, data: { path: hit.path, sha256: hit.sha256, files: build.files.map((f) => f.path) } }
    },
    get_add_command({ names, target = "web", typeface, theme, package_manager }) {
      if (theme && !Object.hasOwn(catalog.themes, theme)) return { error: `There is no color theme called "${String(theme).slice(0, 40)}". There are ${Object.keys(catalog.themes).join(", ")}.` }
      const faces = catalog.typefaces; if (typeface && !Object.hasOwn(faces.all, typeface)) return { error: `There is no typeface called "${String(typeface).slice(0, 40)}". There are ${Object.keys(faces.all).join(", ")}.` }
      const chosen = []
      for (const n of names) { const item = find(n); if (!item) return missing(n); const build = item.builds[target] ?? (target === "web-base" ? item.builds.web : undefined); if (!build) return without(item, target); chosen.push(build) }
      const run = RUN[package_manager] ?? RUN.npm, command = `${run} @opensal/ui@latest add ${[...new Set(names.map((n) => find(n).name))].join(" ")} --target ${target}${typeface ? ` --typeface ${typeface}` : ""}${theme ? ` --theme ${theme}` : ""}`, packages = [...new Set(chosen.flatMap((b) => b.dependencies))].sort(), files = new Set(chosen.flatMap((b) => b.files.map((f) => f.path))).size
      return { text: [`\`\`\`bash\n${command}\n\`\`\``, `It adds ${plural(files, "file")} under \`components/${catalog.registry.namespace}/\` and installs ${packages.map((p) => `\`${p}\``).join(", ") || "no packages"}. Items bring what they need, so shared files are written once.`, package_manager ? "The tool adds packages with the one the project uses." : "If the project uses pnpm, begin it with `pnpm dlx` instead of `npx`. With Yarn 2 or later that is `yarn dlx`, and with Bun `bunx`. The tool then adds packages with the one the project uses.", target === "native" ? "The project needs Expo with Uniwind and Tailwind CSS 4." : "The project needs React 19 and Tailwind CSS 4.", typeface ? `It also sets the typeface of the whole project to ${faces.all[typeface].name}${typeface === faces.default ? "" : ", and later commands keep it"}.` : typefaceNote(faces), themeNote(catalog.themes, theme, target)].filter(Boolean).join("\n\n"), data: { command, packages, typefaces: { default: faces.default, choices: Object.keys(faces.all), ...(typeface && { chosen: typeface }) }, themes: { default: "default", choices: Object.keys(catalog.themes), ...(theme && { chosen: theme }) } } }
    },
    which_adapter({ backend, platform = "web" }) {
      const pick = {
        clinikapi: ["data-clinikapi", "Use `createClinikApiAdapter` on your server, behind `createClinicalHandler` from `data-server`. The app itself uses `createHttpAdapter`.", "connect-clinikapi"],
        own_api: ["data-server", "Write an adapter: one plain object with the functions your backend can do, starting from `createMockAdapter`. Put it behind `createClinicalHandler`, and run `adapterChecks` on it.", "connect-your-backend"],
        fhir: ["data-fhir", "Use `createFhirAdapter` on your server, behind `createClinicalHandler` from `data-server`. For a hospital's record system, sign people in with `createSmart` from `smart-auth` and pass its `connection` on. It reads the chart and saves allergies, problems, reported medicines, vaccines, goals and vital signs, as far as the server and the person allow.", "connect-fhir"],
        none_yet: ["data-mock", "Use `createMockAdapter`. It has made-up patients, and changing to a real adapter later is one line.", "connect-your-backend"],
      }[backend === "clinikehr" ? "clinikapi" : backend]
      return { text: [`Start with \`${pick[0]}\`. ${pick[1]}`, backend === "none_yet" ? "" : platform === "native" ? "On a phone, give `createHttpAdapter` the full https address and the person's own session in `headers`. Never a service key." : "In a browser, give `createHttpAdapter` your own route, like `/api/clinical`.", `The steps are in the \`${pick[2]}\` skill. Ask get_skill for it.`].filter(Boolean).join("\n\n"), data: { item: pick[0], skill: pick[2] } }
    },
    clinikapi_rules() {
      const rules = [["Allergies, problems and reported medicines wait for review", "What you send is `pending_review` until a clinician accepts it, unless the clinic chose to accept such items automatically. Never tell a person it is on their record before that."], ["There is no way to prescribe", "Prescriptions can be read. An API key can't write one."], ["Notes can be read, not signed", "A clinician signs on the clinic's own screen."], ["The key stays on your server", "`createClinikApiAdapter` throws in a browser and in React Native."], ["Keep your own record of who looked", "The clinic sees that your key read a chart. It can't see which of your people was looking."], ["Ask what it can do", "It holds patients, allergies, problems, reported medicines, prescriptions, notes and visits. `capabilities` says what your key may read and send. A block for anything else needs your own backend."], ["Refused and missing look the same", "Don't try to tell them apart, and don't show a different message for each."]]
      return { text: `${table(rules.map(([a, b]) => [`**${a}**`, b]))}\n\nThe API is documented at https://docs.clinikehr.com.`, data: { rules: rules.map(([rule, why]) => ({ rule, why })) } }
    },
    safety_checklist({ names = [] } = {}) {
      const chosen = []
      for (const n of names) { const item = find(n); if (!item) return missing(n); chosen.push(item) }
      const own = chosen.filter((i) => i.rules.length)
      return { text: [`Go through these before saying the work is done.\n\n${SAFETY.map(([a, b]) => `- [ ] **${a}.** ${b}`).join("\n")}`, ...own.map((i) => `### ${i.title}\n\n${i.rules.map((r) => `- [ ] ${r}`).join("\n")}`), "Then try it with the keyboard alone, with a finger, at 200% zoom, and in dark mode."].join("\n\n"), data: { checks: SAFETY.map(([check, how]) => ({ check, how })), items: own.map((i) => ({ name: i.name, rules: i.rules })) } }
    },
    get_skill({ name } = {}) {
      if (!name) return { text: `Skills, each a short playbook:\n\n${table(catalog.skills.map((s) => [`\`${s.name}\``, s.description]))}`, data: { skills: catalog.skills.map(({ name: n, description }) => ({ name: n, description })) } }
      const skill = catalog.skills.find((s) => s.name === (clean(name) === "connect-clinikehr" ? "connect-clinikapi" : clean(name))); return skill ? { text: skill.text, data: { name: skill.name, description: skill.description } } : { error: `There is no skill called "${String(name).slice(0, 60)}". There are ${catalog.skills.map((s) => s.name).join(", ")}.` }
    },
    get_template({ name = "full-ehr" } = {}) {
      const t = catalog.templates.find((x) => x.name === clean(name)); if (!t) return { error: `There is no template called "${String(name).slice(0, 60)}". There ${catalog.templates.length === 1 ? "is" : "are"} ${catalog.templates.map((x) => x.name).join(", ")}.` }
      const create = `npx @opensal/ui@latest create ${t.folder} --template ${t.name} --yes`, update = "npx @opensal/ui@latest update --dry-run"
      return { text: [`# ${t.title} ${t.version}`, `${t.description} ${t.after}`, `\`\`\`bash\n${create}\n\`\`\``, `It is made with OpenSal UI ${t.ui}. Read its README first, and the \`start-a-whole-app\` skill.`, `To update one that somebody has, commit first and look with \`${update}\`. Then leave \`--dry-run\` out.`, ...(catalog.templates.length > 1 ? [`Other templates: ${catalog.templates.filter((x) => x !== t).map((x) => `\`${x.name}\`, ${x.description.charAt(0).toLowerCase()}${x.description.slice(1)}`).join(" ")}`] : []), `## What each version brought\n\n${table(Object.entries(t.notes).reverse().map(([v, about]) => [`**${v}**`, about]))}`].join("\n\n"), data: { name: t.name, version: t.version, ui: t.ui, create, update, templates: catalog.templates.map((x) => x.name) } }
    },
    find_guide({ query } = {}) {
      const words = String(query ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)), at = (g) => `${catalog.registry.homepage}${g.path}.md`
      const found = words.length ? catalog.guides.map((g) => { const title = g.title.toLowerCase(), all = `${title} ${g.section} ${g.detail} ${g.path}`.toLowerCase(); return { g, n: words.reduce((n, w) => n + (title.includes(w) ? 3 : 0) + (all.includes(w) ? 1 : 0), 0) } }).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 6).map((x) => x.g) : catalog.guides
      return { text: found.length ? `${words.length ? `Guides about "${query}"` : "Every guide"}. Each address is the page as Markdown:\n\n${table(found.map((g) => [`${g.title}. ${g.detail} ${at(g)}`]))}` : `No guide is about "${query}". Leave the words out to see them all, or try search_items and get_skill.`, data: { count: found.length, guides: found.map((g) => ({ title: g.title, detail: g.detail, address: at(g) })) } }
    },
    whats_new({ since } = {}) {
      if (since && !/^\d+\.\d+\.\d+$/.test(since)) return { error: "Pass a version like 0.7.0, from `npx @opensal/ui@latest status`." }
      const found = since ? catalog.releases.filter((r) => newer(r.version, since)) : catalog.releases.slice(0, 2)
      return { text: found.length ? `${found.map((r) => `## ${r.version} (${r.date})\n\n${r.text}`).join("\n\n")}\n\nTo update: commit, look with \`npx @opensal/ui@latest update --dry-run\`, then run it without \`--dry-run\`. Files somebody changed are left alone and named.` : `Nothing is newer than ${since}.`, data: { newest: catalog.library, count: found.length, versions: found.map((r) => r.version) } }
    },
  }
}
