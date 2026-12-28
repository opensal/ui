import * as React from "react"
import { createRoot } from "react-dom/client"
import { Status } from "@/components/opensal/clinical/status"
import { ArrowRightIcon, CheckIcon, CopyIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from "@/components/opensal/shared/icons"
import { restoreFace } from "./typeface"
import { ShapeProvider, type Shape } from "@/components/opensal/shared/shape"
import { Alert } from "@/components/opensal/ui/alert"
import { Button } from "@/components/opensal/ui/button"
import { Command } from "@/components/opensal/ui/command"
import { Dialog, DialogContent, DialogTitle } from "@/components/opensal/ui/dialog"
import { Icon } from "@/components/opensal/ui/icon"
import { Kbd } from "@/components/opensal/ui/kbd"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Spinner } from "@/components/opensal/ui/spinner"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/opensal/ui/tabs"
import { cn } from "../registry/web/lib/utils"
import { AgentDemo } from "./agent-demo"
import { DOCS, example, GROUPS, RULES, type Doc } from "./content"
import { GUIDES } from "./guides"
import { loadLibrary } from "./library"
import { Catch, Code, H1, H2, List, Words } from "./ui"
import "./style.css"

const GITHUB = "https://github.com/opensal/ui", routeNow = () => location.hash.slice(1), Mark = () => <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true" className="shrink-0"><rect width="36" height="36" rx="9" className="fill-primary" /><path d="M7 21l6-3 5 2 5-9 6 4" fill="none" className="stroke-primary-foreground" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
const examples = new Map<string, React.LazyExoticComponent<React.ComponentType>>()
function Live({ name }: { name: string }) {
  const found = example(name)
  if (!found) return null
  if (!examples.has(name)) examples.set(name, React.lazy(found.load))
  const Now = examples.get(name)!
  return <Catch key={name}><React.Suspense fallback={<Spinner />}><Now /></React.Suspense></Catch>
}
function Source({ name }: { name: string }) {
  const [code, setCode] = React.useState("")
  React.useEffect(() => { let live = true; setCode(""); example(name)?.source().then((s) => { if (live) setCode(s) }); return () => { live = false } }, [name])
  return code ? <Code label={`${name} example`}>{code}</Code> : <Spinner />
}
const SHAPES: { value: Shape; label: string }[] = [{ value: "pill", label: "Pill" }, { value: "rounded", label: "Rounded" }]
const WIDTHS = [{ value: "full", label: "Full" }, { value: "820", label: "Tablet" }, { value: "390", label: "Phone" }]

function Demo({ doc, dark }: { doc: Doc; dark: boolean }) {
  const [width, setWidth] = React.useState("full"), [shape, setShape] = React.useState<Shape>("pill")
  return (
    <div className="flex flex-col gap-3">
      <Tabs key={doc.name} defaultValue="see">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList aria-label="Example"><TabsTab value="see">Example</TabsTab><TabsTab value="code">Code</TabsTab>{doc.phone && <TabsTab value="phone">On a phone</TabsTab>}</TabsList>
          <div className="flex flex-wrap gap-3">{doc.pill && <Segmented size="sm" aria-label="Shape" options={SHAPES} value={shape} onValueChange={setShape} />}{doc.wide && <Segmented size="sm" className="max-md:hidden" aria-label="Width" options={WIDTHS} value={width} onValueChange={setWidth} />}</div>
        </div>
        <TabsPanel value="see" className="pt-3">
          {width === "full" ? <div data-testid="example" className={cn("flex min-h-56 items-center justify-center rounded-card border border-border bg-background p-5 md:p-8", doc.wide && "[&>*]:w-full")}><ShapeProvider shape={shape}><Live name={doc.name} /></ShapeProvider></div>
            // A real window of that width, so the example answers to it the way a device would.
            : <div className="overflow-x-auto rounded-card border border-border bg-muted p-4"><iframe title={`${doc.title} at ${width} pixels`} src={`?${dark ? "dark" : "light"}#only-${shape === "rounded" ? "rounded-" : ""}${doc.name}`} style={{ width: Number(width) }} className="mx-auto h-170 rounded-card border border-border bg-background" /></div>}
        </TabsPanel>
        <TabsPanel value="code" className="pt-3"><Source name={doc.name} /></TabsPanel>
        {doc.phone && <TabsPanel value="phone" className="pt-3"><div className="flex justify-center rounded-card border border-border bg-muted p-6"><img src={`phones/${doc.phone}-${dark ? "dark" : "light"}.webp`} width={390} height={844} alt={`${doc.title} on a phone, with made-up data`} className="h-auto w-full max-w-78 rounded-[28px] border border-border-strong shadow-floating" /></div></TabsPanel>}
      </Tabs>
    </div>
  )
}
/** An app for the phone: its screens side by side, and the code of the example app. */
function AppDemo({ doc, dark }: { doc: Doc; dark: boolean }) {
  const [code, setCode] = React.useState("")
  React.useEffect(() => { let live = true; setCode(""); void loadLibrary().then((l) => { if (live) setCode(l.find(doc.name)?.example ?? "") }); return () => { live = false } }, [doc.name])
  return (
    <Tabs key={doc.name} defaultValue="see">
      <TabsList aria-label="Example"><TabsTab value="see">Screens</TabsTab><TabsTab value="code">Code</TabsTab></TabsList>
      <TabsPanel value="see" className="pt-3"><div data-testid="example" className="grid gap-5 rounded-card border border-border bg-muted p-5 sm:grid-cols-3 md:p-7">{doc.screens!.map((s) => <figure key={s.picture} className="flex flex-col items-center gap-3"><img src={`phones/${s.picture}-${dark ? "dark" : "light"}.webp`} width={390} height={844} alt={`${doc.title}, ${s.name.toLowerCase()}, with made-up data`} className="h-auto w-full max-w-70 rounded-[24px] border border-border-strong" /><figcaption className="font-semibold">{s.name}</figcaption></figure>)}</div></TabsPanel>
      <TabsPanel value="code" className="pt-3">{code ? <Code label={`${doc.title} example`}>{code}</Code> : <Spinner />}</TabsPanel>
    </Tabs>
  )
}
function Props({ doc }: { doc: Doc }) {
  const parts = doc.parts.filter((p) => p.props.length || p.about)
  return <>{parts.length > 0 && <H2>Props</H2>}{parts.map((part) => (
    <section key={part.name} className="flex flex-col gap-3">
      <div>{(parts.length > 1 || part.about) && <h3 className="font-mono text-base/6 font-semibold">{part.name}</h3>}{part.about && <p className="max-w-[68ch] text-base/6 text-muted-foreground"><Words>{part.about}</Words></p>}</div>
      {part.props.length > 0 && <dl className="border-t border-border">{part.props.map((p) => <div key={p.name} className="grid gap-x-6 gap-y-1 border-b border-border py-3 md:grid-cols-[200px_minmax(0,1fr)]"><dt className="font-mono text-sm/6 font-semibold">{p.name}{p.required && <span className="font-sans font-normal text-muted-foreground"> required</span>}</dt><dd className="flex flex-col gap-1"><code className="font-mono text-[13px]/5.5 break-words text-accent-foreground">{p.type}</code>{p.about && <span className="text-base/6"><Words>{p.about}</Words></span>}</dd></div>)}</dl>}
    </section>
  ))}
  {doc.functions.length > 0 && <><H2>Functions</H2>{doc.functions.map((f) => <section key={f.name} className="flex flex-col gap-2"><Code plain label={f.name}>{f.signature}</Code>{f.about && <p className="max-w-[68ch] text-base/6"><Words>{f.about}</Words></p>}</section>)}</>}
  {doc.types.length > 0 && <><H2>Shapes</H2><Code label={`${doc.title} shapes`}>{doc.types.map((t) => t.text).join("\n\n")}</Code></>}</>
}
/** The item's whole page as Markdown, for pasting into any coding agent. */
function CopyForAgent({ name }: { name: string }) {
  const [state, setState] = React.useState<"idle" | "done" | "failed">("idle")
  React.useEffect(() => { if (state === "idle") return; const t = setTimeout(() => setState("idle"), 2500); return () => clearTimeout(t) }, [state])
  const copy = async () => { try { const library = await loadLibrary(); await navigator.clipboard.writeText(library.markdown(library.find(name)!)); setState("done") } catch { setState("failed") } }
  return <Button variant="secondary" onClick={() => { void copy() }}><Icon icon={state === "done" ? CheckIcon : CopyIcon} /><span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy for your agent"}</span></Button>
}
function OnThisPage({ route }: { route: string }) {
  const [heads, setHeads] = React.useState<{ id: string; text: string }[]>([])
  React.useEffect(() => { setHeads([...document.querySelectorAll<HTMLElement>("#main h2[id]")].map((h) => ({ id: h.id, text: h.textContent ?? "" }))) }, [route])
  return heads.length < 3 ? null : <nav aria-label="On this page" className="sticky top-16 hidden h-fit w-44 shrink-0 py-12 xl:block"><h2 className="pb-1.5 text-sm/5 font-semibold text-muted-foreground">On this page</h2><ul>{heads.map((h) => <li key={h.id}><button type="button" className="min-h-8 text-left text-sm/5 text-muted-foreground hover:text-foreground" onClick={() => document.getElementById(h.id)?.scrollIntoView({ block: "start" })}>{h.text}</button></li>)}</ul></nav>
}
function Item({ doc, dark }: { doc: Doc; dark: boolean }) {
  const at = DOCS.indexOf(doc), near = [DOCS[at - 1], DOCS[at + 1]]
  return <>
    <div className="flex flex-col gap-3"><span className="text-muted-foreground">{doc.group}</span><div className="flex flex-wrap items-center justify-between gap-3"><H1>{doc.title}</H1><CopyForAgent name={doc.name} /></div><p className="max-w-[60ch] text-lg/7 text-pretty text-muted-foreground"><Words>{doc.description}</Words></p></div>
    {doc.screens ? <AppDemo doc={doc} dark={dark} /> : example(doc.name) && <Demo doc={doc} dark={dark} />}
    {RULES[doc.name] && <><H2>What you can count on</H2><List items={RULES[doc.name]} /></>}
    {doc.group === "Data and agents" && <p className="text-base/6">See <a className="font-semibold text-accent-foreground underline underline-offset-3" href={doc.name === "clinical-agent" ? "#agents" : "#your-data"}>{doc.name === "clinical-agent" ? "Agents in your app" : "Your data"}</a> for how to use it.</p>}
    <H2>Add it</H2>
    <Code label="Command">{`npx @opensal/ui@latest add ${doc.name}`}</Code>
    {doc.native && doc.native !== doc.name && <p className="max-w-[62ch] text-base/6 text-muted-foreground"><Words>{`In a React Native app, the item is \`${doc.native}\`.`}</Words></p>}
    <Props doc={doc} />
    <H2>Where it is</H2>
    <dl className="grid max-w-3xl gap-x-6 gap-y-2 text-base/6 sm:grid-cols-[160px_1fr]"><dt className="text-muted-foreground">Item</dt><dd className="font-mono text-sm/6">{doc.name}</dd><dt className="text-muted-foreground">React Native</dt><dd>{doc.native ? <code className="font-mono text-sm/6">{doc.native}-native</code> : "Not yet"}</dd><dt className="text-muted-foreground">Source</dt><dd><a className="font-mono text-sm/6 text-accent-foreground underline underline-offset-3" href={`${GITHUB}/blob/main/registry/${/^(shared|native)\//.test(doc.file) ? "" : "web/"}${doc.file}`}>{doc.file}</a></dd></dl>
    <nav aria-label="Next and previous" className="mt-4 flex justify-between gap-4 border-t border-border pt-5">{near.map((d, i) => d ? <a key={d.name} href={`#${d.name}`} className={cn("min-h-11 font-semibold text-accent-foreground hover:underline", i && "ml-auto text-right")}><span className="block font-normal text-muted-foreground">{i ? "Next" : "Before"}</span>{d.title}</a> : null)}</nav>
  </>
}
const PROMISES = [
  ["Safely", "The clinical details are built in and tested. An empty allergy list means ask, not none. A save that fails keeps your words."],
  ["Securely", "Components never fetch, store or log patient data. Your keys stay on your server, and you decide who sees which patient."],
  ["With agents", "An AI agent can read a screen and help fill it in. A person says yes before anything is sent, and only a person can sign or consent."],
]
function Home() {
  const count = (g: string) => DOCS.filter((d) => d.group === g)
  return (
    <div className="flex flex-col gap-16">
      <section className="flex flex-col gap-6 pt-6 md:pt-12">
        <h1 tabIndex={-1} className="max-w-[17ch] text-5xl/13 font-semibold tracking-[-1.6px] text-balance outline-none md:text-6xl/16 md:tracking-[-2.2px]">An agent can help. A person decides.</h1>
        <p className="max-w-[58ch] text-xl/8 text-pretty text-muted-foreground">The headless EHR UI. Open source components for anyone to build their own health app, safely, securely and with AI agents, on the web and on phones.</p>
        <div className="flex flex-wrap gap-3"><Button size="lg" onClick={() => { location.hash = "#start" }}>Start here<Icon icon={ArrowRightIcon} /></Button><Button size="lg" variant="secondary" onClick={() => { location.hash = "#lab-results" }}>See a lab result</Button></div>
        <Alert title="Early release.">Names and props will change, and no clinician has reviewed the screens yet. Please don’t use it in a live clinical system.</Alert>
      </section>
      <section className="flex flex-col gap-8">
        <div><h2 className="max-w-[24ch] text-3xl/9 font-semibold tracking-[-0.7px] text-balance">Build your own health app</h2><p className="mt-2 max-w-[62ch] text-base/6.5 text-muted-foreground">Every clinic works in its own way, and so does every specialty. OpenSal UI gives you the parts of a health record, ready to put together. The records, the backend and the brand are yours.</p></div>
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">{PROMISES.map(([t, d]) => <div key={t} className="border-t border-border pt-4"><dt className="text-lg/6 font-semibold">{t}</dt><dd className="mt-1.5 text-base/6.5 text-muted-foreground">{d}</dd></div>)}</dl>
        <p className="max-w-[62ch] text-base/6.5 text-muted-foreground">There are fifteen main screens, three designs for each part of a health record: the patient chart, the video visit, the dashboard, the intake form, and signing. Each works from a small phone to a wide monitor, and comes in React Native too. They are free, like everything here.</p>
        <p className="max-w-[62ch] text-base/6.5 text-muted-foreground">There are ready-made screens for eight specialties: dentistry, mental health, urology, pediatrics, surgery, internal medicine, pregnancy care, and gynecology. Each has a screen for the clinic and one for the patient’s phone. Every part of a screen also works alone.</p>
        <p className="max-w-[62ch] text-base/6.5 text-muted-foreground">And there are thirteen health apps for the phone, in React Native, with motion: a health hub, steps, cycle, weekly medicine, food, gym, classes, trails, self-care, meditation, yoga, pharmacy, and clinic. No clinician has reviewed any of these screens yet, so have your own clinicians check them before you use them.</p>
      </section>
      <section className="flex flex-col gap-5"><div><h2 className="text-3xl/9 font-semibold tracking-[-0.7px]">Try to make it do the wrong thing</h2><p className="mt-2 max-w-[62ch] text-base/6.5 text-muted-foreground">These are the real components with a pretend agent. It may fill in a form. It has to ask you before it sends one. It can’t acknowledge a critical result, whoever tells it to.</p></div><AgentDemo /></section>
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div><h2 className="text-3xl/9 font-semibold tracking-[-0.7px]">Your coding agent can look it up</h2><p className="mt-2 max-w-[52ch] text-base/6.5 text-muted-foreground">Connect Claude Code, Cursor, VS Code or Codex, and it can find the right item, read its props and check its work against the safety rules.</p><Button variant="secondary" className="mt-5" onClick={() => { location.hash = "#coding-agents" }}>Set up your agent<Icon icon={ArrowRightIcon} /></Button></div>
        <Code plain wrap label="A prompt to try">Build a page for one patient with their latest lab results and allergies, using OpenSal UI. Use made-up data for now.</Code>
      </section>
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div><h2 className="text-3xl/9 font-semibold tracking-[-0.7px]">Status you can read without color</h2><p className="mt-2 max-w-[52ch] text-base/6.5 text-muted-foreground">Each one has its own shape and word, in light and dark. Critical is the only solid one, so it is the first thing you see.</p></div>
        <div className="flex flex-wrap gap-2.5"><Status kind="critical" /><Status kind="high" /><Status kind="low" /><Status kind="normal" /><Status kind="pending" /><Status kind="draft" /><Status kind="stale">Stale, 3 h old</Status></div>
      </section>
      <section className="flex flex-col gap-6"><h2 className="text-3xl/9 font-semibold tracking-[-0.7px]">{DOCS.length} items for the web and phones</h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">{GROUPS.map((g) => <div key={g} className="flex flex-col gap-2 border-t border-border pt-4"><h3 className="text-lg/6 font-semibold">{g}</h3><p className="text-base/7">{count(g).map((d, i) => <React.Fragment key={d.name}>{i > 0 && ", "}<a href={`#${d.name}`} className="text-accent-foreground hover:underline">{d.title.toLowerCase().replace(/clinikehr/, "ClinikEHR").replace(/^cdc/, "CDC")}</a></React.Fragment>)}</p></div>)}</div>
      </section>
    </div>
  )
}
function Nav({ route, onGo }: { route: string; onGo?: () => void }) {
  const link = (id: string, title: string) => <li key={id}><a href={`#${id}`} onClick={onGo} aria-current={route === id ? "page" : undefined} className="flex min-h-9 items-center rounded-full px-3.5 text-[15px]/5 hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground max-lg:min-h-11">{title}</a></li>
  return <nav aria-label="Pages" className="flex flex-col gap-6"><ul>{GUIDES.map((g) => link(g.id, g.title))}</ul>{GROUPS.map((g) => <div key={g}><h2 className="px-3.5 pb-1.5 text-sm/5 font-semibold text-muted-foreground">{g}</h2><ul>{DOCS.filter((d) => d.group === g).map((d) => link(d.name, d.title))}</ul></div>)}</nav>
}
function Site() {
  const [route, setRoute] = React.useState(routeNow), [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark")), [menu, setMenu] = React.useState(false), [search, setSearch] = React.useState(false), main = React.useRef<HTMLElement>(null), first = React.useRef(true)
  React.useEffect(() => { const go = () => { setRoute(routeNow()); setMenu(false); setSearch(false) }, key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true) } }; addEventListener("hashchange", go); addEventListener("keydown", key); return () => { removeEventListener("hashchange", go); removeEventListener("keydown", key) } }, [])
  const doc = DOCS.find((d) => d.name === route), guide = GUIDES.find((g) => g.id === route), title = doc?.title ?? guide?.title
  React.useEffect(() => { document.title = title ? `${title} · OpenSal UI` : "OpenSal UI"; if (first.current) { first.current = false; return } scrollTo(0, 0); main.current?.querySelector("h1")?.focus({ preventScroll: true }) }, [route, title])
  const flip = () => { const next = !dark; setDark(next); document.documentElement.classList.toggle("dark", next); try { localStorage.setItem("theme", next ? "dark" : "light") } catch { /* It just won't be remembered. */ } }
  const only = /^only-(rounded-)?(.+)/.exec(route)
  if (only) return <main className="flex min-h-dvh justify-center p-4 text-sm [&>*]:w-full"><ShapeProvider shape={only[1] ? "rounded" : "pill"}><Live name={only[2]} /></ShapeProvider></main>
  const page = guide ? <guide.Page /> : doc ? <Item doc={doc} dark={dark} /> : route ? <><H1>This page isn’t here</H1><p className="text-base/6">It may have been renamed. Try searching for it.</p></> : <Home />
  return (
    <div className="text-sm">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-primary focus:p-3 focus:text-primary-foreground">Skip to the page</a>
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-4 md:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Pages" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon icon={MenuIcon} /></Button>
          <a href="#" className="flex min-h-11 items-center gap-2.5 text-lg/6 font-semibold tracking-[-0.3px]"><Mark />OpenSal UI</a>
          <Button variant="secondary" className="ml-auto text-muted-foreground max-sm:hidden" onClick={() => setSearch(true)}><Icon icon={SearchIcon} />Search<Kbd className="ml-4">⌘K</Kbd></Button>
          <Button variant="ghost" size="icon" className="max-sm:ml-auto sm:hidden" aria-label="Search" onClick={() => setSearch(true)}><Icon icon={SearchIcon} /></Button>
          <Button variant="ghost" size="icon" aria-label={dark ? "Use light colors" : "Use dark colors"} onClick={flip}><Icon icon={dark ? SunIcon : MoonIcon} /></Button>
          <a href={GITHUB} className="flex min-h-11 items-center px-2 font-semibold hover:underline max-sm:hidden">GitHub</a>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1320px] gap-10 px-4 md:px-8">
        <div className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 overflow-y-auto py-8 lg:block"><Nav route={route} /></div>
        {menu ? <div className="w-full py-6 lg:hidden"><Nav route={route} onGo={() => setMenu(false)} /></div> : null}
        <main ref={main} id="main" tabIndex={-1} className={cn("min-w-0 flex-1 py-8 outline-none md:py-12", menu && "max-lg:hidden")}>
          <div className={cn("flex flex-col gap-6", route && "max-w-4xl")}>{page}</div>
          <footer className="mt-20 border-t border-border pt-5 text-muted-foreground">© Bettar Platforms, Inc. MIT license. Every person and record on this site is made up.</footer>
        </main>
        {guide && !menu ? <OnThisPage route={route} /> : null}
      </div>
      <Dialog open={search} onOpenChange={setSearch}><DialogContent className="top-[12vh] w-full max-w-lg translate-y-0 border-0 bg-transparent p-0 shadow-none"><DialogTitle className="sr-only">Search the docs</DialogTitle><Command placeholder="Search the docs" empty="Nothing by that name" groups={[{ label: "Guides", actions: GUIDES.map((g) => ({ value: `guide-${g.id}`, label: g.title, onSelect: () => { location.hash = `#${g.id}`; setSearch(false) } })) }, ...GROUPS.map((g) => ({ label: g, actions: DOCS.filter((d) => d.group === g).map((d) => ({ value: d.name, label: d.title, onSelect: () => { location.hash = `#${d.name}`; setSearch(false) } })) }))]} /></DialogContent></Dialog>
    </div>
  )
}
let saved: string | null = null
try { saved = localStorage.getItem("theme") } catch { /* Private windows have none. */ }
if (/^\?dark/.test(location.search) || (!/^\?light/.test(location.search) && (saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches))) document.documentElement.classList.add("dark")
restoreFace()
createRoot(document.getElementById("root")!).render(<Site />)
