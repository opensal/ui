import * as React from "react"
import { AgentIcon, HeartPulseIcon, SmartphoneIcon, BarsIcon } from "@/components/opensal/shared/app-icons"
import { ArrowRightIcon, ChevronDownIcon, CloseIcon, CopyIcon, FileIcon, LinkIcon, MessageIcon, MoonIcon, SearchIcon, SidebarLeftIcon, SunIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { BrowserIcon, CodeIcon, ColumnsIcon } from "@/components/opensal/shared/main-icons"
import { OnThisPage, useHeadings } from "@/components/opensal/site/on-this-page"
import { PageLinks } from "@/components/opensal/site/page-links"
import { SiteBar } from "@/components/opensal/site/site-bar"
import { SiteFooter } from "@/components/opensal/site/site-footer"
import { SplitButton } from "@/components/opensal/site/split-button"
import { Button } from "@/components/opensal/ui/button"
import { CustomizeButton } from "@/components/opensal/ui/customize"
import { Command } from "@/components/opensal/ui/command"
import { Dialog, DialogContent, DialogTitle } from "@/components/opensal/ui/dialog"
import { Icon } from "@/components/opensal/ui/icon"
import { NavLink } from "@/components/opensal/ui/navigation"
import { Segmented } from "@/components/opensal/ui/segmented"
import { AgentLogo, logoAt, LogoTile, OpenSourceMark, OSI_WORDS } from "./agents"
import WORDS from "../registry/keywords.json"
import { version as VERSION } from "../cli/package.json"
import { cn } from "../registry/web/lib/utils"
import { docAt, GROUPS, PHONES, sourceOf, WEB, type Doc } from "./content"
import { Brand, GitHubMark } from "./mark"
import { asset, LIBRARY_PLACE, ONE_PAGE, placeAt, READING, SECTIONS, sectionOf } from "./routes"
import { setDark, setSiteLook, useDark, useSiteLook } from "./theme"
import { pill, Words } from "./ui"
import { Wordmark } from "./wordmark"

export const ThemeButton = ({ className }: { className?: string }) => { const dark = useDark(); return <Button size="icon" variant="ghost" className={cn("size-11", className)} aria-label={dark ? "Use light colors" : "Use dark colors"} onClick={(e) => { void setDark(!dark, e.currentTarget) }}><Icon icon={dark ? SunIcon : MoonIcon} size={19} /></Button> }

/** The whole site in another theme, shape or typeface. */
export const LookButton = ({ className }: { className?: string }) => { const look = useSiteLook(); return <CustomizeButton look={look} onLookChange={(l, from) => { void setSiteLook(l, from) }} variant="ghost" aria-label="Customize" buttonClassName={cn("size-11 px-0", className)}>{""}</CustomizeButton> }

/* ---------- Search ---------- */
const Finder = React.createContext<() => void>(() => undefined)
export const useFinder = () => React.useContext(Finder)
export function Search({ go, children }: { go: (path: string) => void; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false), show = React.useCallback(() => setOpen(true), []), pick = (path: string) => { setOpen(false); go(path) }
  React.useEffect(() => { const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true) } }; addEventListener("keydown", key); return () => removeEventListener("keydown", key) }, [])
  const item = (d: Doc) => ({ value: d.path, label: d.kind === "native" && !d.screens ? `${d.title}, React Native` : d.title, detail: d.description, icon: d.kind === "native" ? SmartphoneIcon : d.group === "Charts" ? BarsIcon : /Clinical|Special|Billing/.test(d.group) ? TestTubeIcon : CodeIcon, keywords: [d.name, ...((WORDS as Record<string, string>)[d.name] ?? "").split(" "), ...d.description.split(/\W+/)], onSelect: () => pick(d.path) })
  return (
    <Finder.Provider value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}><DialogContent className="top-[8vh] bottom-auto w-[calc(100vw-32px)] max-w-160 border-0 bg-transparent p-0 shadow-none md:top-[14vh]"><DialogTitle className="sr-only">Search the docs</DialogTitle>
        {open && <Command placeholder="Search everything" aria-label="Search the docs" empty="Nothing by that name" groups={[{ label: "Start", actions: [LIBRARY_PLACE, { path: "/templates/full-ehr", title: "Full EHR template", icon: BrowserIcon, detail: "A whole clinic, from one command." }].map((p) => ({ value: p.path, label: p.title, detail: p.detail, icon: p.icon, onSelect: () => pick(p.path) })) }, ...SECTIONS.map((x) => ({ label: x.title, actions: x.pages.map((p) => ({ value: p.path, label: p.title, detail: p.detail, icon: p.icon, mark: logoAt(p.path) && <AgentLogo id={logoAt(p.path)!} size={20} />, keywords: [...x.title.split(" "), ...p.path.split(/\W+/), ...p.detail.split(/\W+/)], onSelect: () => pick(p.path) })) })), ...GROUPS.map((g) => ({ label: g, actions: [...WEB, ...PHONES].filter((d) => d.group === g).map(item) })).filter((g) => g.actions.length)]} />}
      </DialogContent></Dialog>
    </Finder.Provider>
  )
}

/* ---------- Home and the template page ---------- */
const LIBRARY = [
  { label: "Components", detail: "Buttons, fields, dates, menus and tables.", href: "/components", icon: ColumnsIcon, tone: "blue" as const },
  { label: "Clinical", detail: "Allergies, results, notes, claims and consent.", href: "/components#clinical-components", icon: TestTubeIcon, tone: "rose" as const },
  { label: "Charts", detail: "Lab trends, growth, vitals and clinic numbers.", href: "/components#charts", icon: BarsIcon, tone: "green" as const },
  { label: "Screens", detail: "Charts, visits, dashboards and eight specialties.", href: "/components#screens", icon: BrowserIcon, tone: "violet" as const },
  { label: "Health apps", detail: "Thirteen phone apps, with motion.", href: "/react-native#health-apps", icon: HeartPulseIcon, tone: "amber" as const },
  { label: "Data and agents", detail: "Backend connections, and an agent that asks first.", href: "/components#data-and-agents", icon: AgentIcon, tone: "teal" as const },
]
const links = (...paths: string[]) => paths.map((p) => placeAt(p)!), DOCS_MENU = links("/docs/installation", "/docs/build/full-ehr-app", "/docs/build/patient-chart", "/docs/data/clinikapi", "/docs/build/ai-agents", "/docs/data", "/docs/theming", "/docs/safety-rules").map((p) => ({ label: p.title, detail: p.detail, href: p.path, icon: p.icon }))
export function SiteLayout({ children }: { children: React.ReactNode }) {
  const find = useFinder(), newest = WEB.find((d) => d.name === "patient-insurance")!
  return (
    <div className="overflow-x-clip text-base/6">
      <Skip />
      <SiteBar brand={<Brand />} items={[
        { label: "Library", href: "/components", width: 760, links: LIBRARY, extra: <a href={newest.path} className="flex items-center justify-between rounded-[22px] bg-muted px-5 py-3.5 hover:bg-border"><span className="flex items-center gap-2.5 text-[17px]/6 font-semibold">{newest.title}, for the web and phones<span className="rounded-full bg-accent px-2.5 py-0.75 text-[13px]/4.5 text-accent-foreground">New</span></span><Icon icon={ArrowRightIcon} /></a> },
        { label: "Docs", href: "/docs", width: 760, links: DOCS_MENU, extra: <a href="/docs/mcp" className="flex items-center gap-3.5 rounded-[22px] bg-violet-surface px-5 py-3.5"><AgentLogo id="mcp" size={24} /><span className="flex-1"><b className="block text-[17px]/6 font-semibold">MCP server for coding agents</b><span className="block text-[15px]/5.5 text-muted-foreground">Let your agent look up every component and check its work.</span></span><Icon icon={ArrowRightIcon} /></a> },
        { label: "Templates", href: "/templates/full-ehr" }, { label: "Changelog", href: "/releases" },
      ]} tools={<><Button size="icon" variant="ghost" className="size-11" aria-label="Search" onClick={find}><Icon icon={SearchIcon} size={19} /></Button><ThemeButton /></>} actions={<><a href={GitHubMark} className="flex h-11 items-center justify-center gap-2 rounded-full px-3.5 text-[15px] font-semibold hover:bg-muted max-lg:bg-muted"><AgentLogo id="github" size={20} />GitHub</a><a href="/docs" className={pill("main")}>Get started</a></>} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Foot className="mx-auto mt-24 w-[min(1152px,calc(100%-32px))] md:mt-34" />
      <Wordmark className="mt-14 mb-8 md:mt-20 md:mb-14" />
    </div>
  )
}
const Skip = () => <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-primary focus:p-3 focus:text-primary-foreground">Skip to the page</a>
function Foot({ className }: { className?: string }) {
  const [still, setStill] = React.useState(false)
  React.useEffect(() => { let kept = false; try { kept = localStorage.getItem("motion") === "still" } catch { /* Private windows have none. */ } if (kept) setStill(true) }, [])
  React.useEffect(() => { if (still) document.documentElement.dataset.motion = "still"; else delete document.documentElement.dataset.motion; try { if (still) localStorage.setItem("motion", "still"); else localStorage.removeItem("motion") } catch { /* It just won't be remembered. */ } }, [still])
  return <SiteFooter className={className} tools={<Button variant="secondary" className="h-11" aria-pressed={still} onClick={() => setStill(!still)}>{still ? "Let it move" : "Hold everything still"}</Button>} columns={[
    { title: "Library", links: [{ label: "Components", href: "/components" }, { label: "Lab results", href: "/components/lab-results" }, { label: "CMS-1500 claim form", href: "/components/cms-1500" }, { label: "Tooth chart", href: "/components/teeth" }, { label: "Growth chart", href: "/components/growth-chart" }] },
    { title: "Docs", links: links("/docs", "/docs/installation", "/docs/build/full-ehr-app", "/docs/data/clinikapi", "/docs/theming", "/docs/safety-rules").map((p) => ({ label: p.title, href: p.path })) },
    { title: "For phones", links: [{ label: "React Native", href: "/react-native" }, { label: "Set up Expo", href: "/docs/installation/expo" }, { label: "Health app", href: "/react-native/health-app" }, { label: "Steps app", href: "/react-native/steps-app" }] },
    { title: "For agents", links: [{ label: "MCP server", href: "/docs/mcp" }, { label: "Claude Code", href: "/docs/mcp/claude-code" }, { label: "Cursor", href: "/docs/mcp/cursor" }, { label: "Agent skills", href: "/docs/mcp/skills" }, { label: "Every page as Markdown", href: asset("llms.txt") }] },
    { title: "Project", links: [{ label: "GitHub", href: GitHubMark }, { label: "Changelog", href: "/releases" }, { label: "License", href: `${GitHubMark}/blob/main/LICENSE` }, { label: "Report a problem", href: `${GitHubMark}/issues` }] },
  ]}><div className="flex items-center gap-3.5"><OpenSourceMark size={34} /><p>© Bettar Platforms, Inc. MIT license. Every person and record on this site is made up. {OSI_WORDS}</p></div></SiteFooter>
}

/* ---------- The docs ---------- */
/** A part of the list that folds. Its links are in the page either way, so a search engine finds them. */
function Fold({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <div>
      <h2><Button variant="ghost" aria-expanded={open} aria-controls={id} onClick={onToggle} className="h-10 w-full justify-between px-3 text-[15px] max-lg:h-11">{title}<Icon icon={ChevronDownIcon} size={16} className={cn("text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180")} /></Button></h2>
      <div id={id} hidden={!open} className="pb-3.5">{children}</div>
    </div>
  )
}
function Side({ path, kind, go }: { path: string; kind: "web" | "native"; go: (path: string) => void }) {
  const docs = kind === "web" ? WEB : PHONES, box = React.useRef<HTMLDivElement>(null), here = docAt(path), mine = here?.group ?? sectionOf(path)?.title
  // The part with the open page is open. What somebody opened or closed themselves stays that way while they read.
  const [set, setSet] = React.useState<Record<string, boolean>>({}), isOpen = (title: string) => set[title] ?? (title === mine || (title === "Installation" && path === "/docs") || (title === "Components" && ["/components", "/react-native"].includes(path)))
  React.useEffect(() => { if (mine) setSet((s) => (s[mine] === false ? { ...s, [mine]: true } : s)) }, [mine, path])
  // The page being read is in view in a long list, without moving the page itself.
  React.useEffect(() => { const e = box.current?.querySelector<HTMLElement>('[aria-current="page"]'), s = box.current?.closest<HTMLElement>("[data-scroll]"); if (e && s) { const a = e.getBoundingClientRect(), b = s.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) s.scrollTop += a.top - b.top - b.height / 2 } }, [path, kind])
  const link = (href: string, title: React.ReactNode, isNew?: boolean, logo?: string) => <li key={href}><NavLink href={href} current={path === href} className="min-h-9 text-[15px] text-foreground max-lg:min-h-11"><span className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-2.5">{logo && <AgentLogo id={logo} size={18} />}<span className="truncate">{title}</span></span>{isNew && <span className="rounded-full bg-accent px-2.5 text-[13px]/5.5 font-semibold text-accent-foreground">New</span>}</span></NavLink></li>
  const fold = (title: string, children: React.ReactNode) => <Fold key={title} title={title} open={isOpen(title)} onToggle={() => setSet((s) => ({ ...s, [title]: !isOpen(title) }))}>{children}</Fold>, label = "px-3 text-sm/5 font-semibold text-muted-foreground"
  return (
    <div ref={box}>
      <nav aria-label="Pages" className="flex flex-col gap-0.5">
        {SECTIONS.map((x) => fold(x.title, <ul>{x.pages.map((p) => link(p.path, p.title, false, logoAt(p.path)))}</ul>))}
        <div className="mt-3 border-t border-border pt-5 pb-2.5">
          <Segmented aria-label="For the web or for phones" className="mb-3 ml-1 w-fit [&>button]:h-9 [&>button]:px-4 [&>button]:text-[15px]" options={[{ value: "web", label: "Web", icon: BrowserIcon }, { value: "native", label: "Phone", icon: SmartphoneIcon }]} value={kind} onValueChange={(v) => { if (v !== kind) go(here?.twin && docAt(here.twin)?.kind === v ? here.twin : v === "web" ? "/components" : "/react-native") }} />
          <ul>{link(kind === "web" ? "/components" : "/react-native", kind === "web" ? "All components" : "All phone components")}</ul>
        </div>
        {GROUPS.map((g) => {
          const all = docs.filter((d) => d.group === g), subs = [...new Set(all.map((d) => d.sub))]
          return all.length ? fold(g, subs.map((sub) => <React.Fragment key={sub ?? ""}>{sub && <h3 className={cn(label, "pt-3 pb-1")}>{sub}</h3>}<ul>{all.filter((d) => d.sub === sub).map((d) => link(d.path, d.title, d.isNew))}</ul></React.Fragment>)) : null
        })}
      </nav>
    </div>
  )
}
/** The page as Markdown. The copy that lives in one file has no other files, so it writes its own. */
async function textOf(path: string) {
  if (ONE_PAGE) return (await import("./markdown")).markdown(path)
  const r = await fetch(`${path}.md`); if (!r.ok) throw new Error("not found"); return r.text()
}
function CopyForAgent({ path }: { path: string }) {
  const [said, setSaid] = React.useState<string | null>(null)
  React.useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), 2500); return () => clearTimeout(t) }, [said])
  const copy = (text: () => string | Promise<string>) => async () => { try { await navigator.clipboard.writeText(await text()); setSaid("Copied") } catch { setSaid("Couldn’t copy") } }
  return <SplitButton menuLabel="More ways to copy" onClick={copy(() => textOf(path))} actions={[
    { label: "Copy as a question", icon: MessageIcon, detail: "With the address of this page", onSelect: copy(() => `Read https://opensal.dev${path} and help me use it in this project.`) },
    { label: "Copy the MCP command", icon: LinkIcon, detail: "For Claude Code", onSelect: copy(() => "claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp") },
    ...(ONE_PAGE ? [] : [{ label: "Open as Markdown", icon: FileIcon, detail: "This page, for an agent to read", onSelect: () => { location.assign(`${path}.md`) } }]),
  ]}><Icon icon={said === "Copied" ? CopyIcon : AgentIcon} className="text-violet-foreground" /><span aria-live="polite">{said ?? "Copy for your agent"}</span></SplitButton>
}
export function DocsLayout({ path, title, lead, go, children }: { path: string; title: string; lead: string; go: (path: string) => void; children: React.ReactNode }) {
  const doc = docAt(path), kind = doc?.kind ?? (["/react-native", "/docs/installation/expo"].includes(path) ? "native" : "web"), find = useFinder(), [menu, setMenu] = React.useState(false), text = React.useRef<HTMLDivElement>(null), heads = useHeadings(text, path)
  const order = doc?.kind === "native" || path === "/react-native" ? ["/react-native", ...PHONES.map((d) => d.path)] : READING, at = order.indexOf(path), near = (to: string | undefined) => { const n = to && (docAt(to) ?? placeAt(to) ?? (to === "/react-native" ? { title: "React Native" } : null)); return n && to ? { title: n.title, href: to } : undefined }, before = near(order[at - 1]), after = near(order[at + 1])
  React.useEffect(() => setMenu(false), [path])
  const logo = logoAt(path), h1 = <h1 tabIndex={-1} className="text-[34px]/10 font-semibold tracking-[-1.1px] text-balance outline-none md:text-[40px]/11.5">{title}</h1>
  const tools = <><Button size="icon" variant="secondary" aria-label="Search" onClick={find}><Icon icon={SearchIcon} size={19} /></Button><a href="/docs/mcp" aria-label="Connect your agent" title="Connect your agent" className="flex size-10 items-center justify-center rounded-full bg-muted text-violet-foreground hover:bg-border"><Icon icon={AgentIcon} size={19} /></a><a href={GitHubMark} aria-label="GitHub" title="GitHub" className="flex size-10 items-center justify-center rounded-full bg-muted hover:bg-border"><AgentLogo id="github" size={18} /></a><LookButton className="size-10 bg-muted hover:bg-border" /><ThemeButton className="size-10 bg-muted hover:bg-border" /></>
  const brand = <a href="/" className="flex min-h-11 items-center gap-2 lg:gap-2.5"><Brand /></a>
  return (
    <div className="text-base/6">
      <Skip />
      <header className="sticky top-0 z-30 flex h-17 items-center justify-between gap-2 border-b border-border bg-background px-3 md:px-8 lg:hidden">
        <div className="flex items-center gap-1"><Button size="icon" variant="ghost" className="size-11" aria-label="Pages" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon icon={menu ? CloseIcon : SidebarLeftIcon} size={20} /></Button>{brand}</div>
        <div className="flex items-center gap-1.5"><Button size="icon" variant="ghost" className="size-11 md:hidden" aria-label="Search" onClick={find}><Icon icon={SearchIcon} size={20} /></Button><LookButton className="md:hidden" /><div className="hidden items-center gap-1.5 md:flex">{tools}</div></div>
      </header>
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-dvh w-74 shrink-0 flex-col lg:flex"><div className="flex items-center gap-2.5 px-7 pt-4.5 pb-2">{brand}<a href="/releases" className="text-[15px] text-muted-foreground hover:text-foreground">{VERSION}</a></div><div data-scroll="" className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-10 [scrollbar-width:thin]"><Side path={path} kind={kind} go={go} /></div></aside>
        {menu && <div data-scroll="" className="min-h-dvh w-full px-3 py-5 md:px-8 lg:hidden"><Side path={path} kind={kind} go={go} /></div>}
        <div className={cn("min-w-0 flex-1", menu && "max-lg:hidden")}>
          <div className="mx-auto flex max-w-[1180px] justify-center gap-14 px-4 md:px-8">
            <main id="main" tabIndex={-1} className="w-full max-w-200 min-w-0 pt-6.5 pb-16 outline-none md:pt-9 lg:pt-23">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:gap-6">{logo ? <div className="flex items-center gap-4"><LogoTile id={logo} large />{h1}</div> : h1}<div className="flex shrink-0 items-center gap-2"><CopyForAgent path={path} /><PageLinks small before={before} after={after} className="max-md:hidden" /></div></div>
              <p className="mt-2.5 max-w-[66ch] text-lg/7 text-pretty text-muted-foreground"><Words>{lead}</Words></p>
              {heads.length > 2 && <OnThisPage compact headings={heads} className="mt-5.5 xl:hidden" />}
              <div ref={text} data-page-text="" className="mt-7 flex flex-col gap-5">{children}</div>
              <PageLinks before={before} after={after} className="mt-16" />
              <div className="mt-14 flex items-center gap-3.5 border-t border-border pt-5 text-[15px]/6 text-muted-foreground"><OpenSourceMark size={34} /><p>© Bettar Platforms, Inc. MIT license. Every person and record on this site is made up. {OSI_WORDS}</p></div>
            </main>
            <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 overflow-y-auto pt-5 pb-8 [scrollbar-width:none] xl:block">
              <div className="-ml-4 flex justify-end gap-2">{tools}</div>
              <OnThisPage headings={heads} className="mt-11" />
              {doc && <div className="pt-6 text-[15px]"><h2 className="pb-1.5 font-semibold text-muted-foreground">More</h2><ul className="text-muted-foreground">{([[sourceOf(doc), "Source", LinkIcon], ...(doc.twin ? [[doc.twin, doc.kind === "web" ? "Phone version" : "Web version", doc.kind === "web" ? SmartphoneIcon : BrowserIcon]] : []), [`${GitHubMark}/issues`, "Report a problem", MessageIcon]] as [string, string, typeof LinkIcon][]).map(([href, name, icon]) => <li key={name}><a href={href} className="flex min-h-8 items-center gap-2.5 hover:text-foreground"><Icon icon={icon} size={17} />{name}</a></li>)}</ul></div>}
              <div className="mt-7 rounded-[22px] bg-violet-surface px-5 pt-4.5 pb-5"><b className="text-[17px]/6 font-semibold">Start with a whole clinic</b><p className="mt-1 text-muted-foreground">The Full EHR, from one command.</p><a href="/templates/full-ehr" className={cn(pill("card"), "mt-3.5 h-9 px-3.5 text-sm")}>See it<Icon icon={ArrowRightIcon} size={16} /></a></div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
