import * as React from "react"
import { AgentLogo } from "../agents"
import { AgentIcon } from "@/components/opensal/shared/app-icons"
import { DownloadIcon, HomeIcon, LinkIcon } from "@/components/opensal/shared/icons"
import { Status } from "@/components/opensal/clinical/status"
import { THEMES } from "@/components/opensal/shared/themes"
import { CustomizeButton, type Look, ThemePreview } from "@/components/opensal/ui/customize"
import { Icon } from "@/components/opensal/ui/icon"
import { PHONES, WEB } from "../content"
import { setSiteLook, useSiteLook } from "../theme"
import { TypefaceSamples, TypefaceSwitch } from "../typeface"
import { Code, Facts, H2, List, P, Run } from "../ui"


const NEXT = [
  { icon: DownloadIcon, tone: "bg-blue-surface text-blue-foreground", title: "Install it", detail: "In Next.js, Vite or Expo.", href: "/docs/installation" },
  { icon: AgentIcon, tone: "bg-violet-surface text-violet-foreground", title: "Connect your coding agent", detail: "Nineteen tools, each with its setup.", href: "/docs/mcp" },
  { icon: HomeIcon, tone: "bg-green-surface text-green-foreground", title: "Start a whole app", detail: "The Full EHR template.", href: "/docs/build/full-ehr-app" },
  { icon: LinkIcon, tone: "bg-amber-surface text-amber-foreground", title: "Connect your data", detail: "Your backend, ClinikAPI or made-up records.", href: "/docs/data" },
]
const Side = ({ name, children }: { name: string; children: string }) => <><span className="text-muted-foreground md:sr-only">{name}: </span>{children}</>
function Introduction() {
  return <>
    <P>OpenSal UI is the headless EHR UI: components, whole clinical screens and a complete EHR to start from, for the web and for phones. You bring the records. It never fetches, stores or logs a patient's data.</P>
    <H2>What is in it</H2>
    <Facts head={["Part", "What you get"]} rows={[
      { name: <a className="font-sans text-base/6 font-semibold text-accent-foreground hover:underline" href="/components">Components</a>, cells: [`${WEB.length} for React and ${PHONES.length} for React Native, from a button to a CMS-1500 claim form.`] },
      { name: <a className="font-sans text-base/6 font-semibold text-accent-foreground hover:underline" href="/docs/build/full-ehr-app">Full EHR template</a>, cells: ["A Next.js app with sign-in, patients, visits, telehealth, billing and reports, from one command."] },
      { name: <a className="flex w-fit items-center gap-2 font-sans text-base/6 font-semibold whitespace-nowrap text-accent-foreground hover:underline" href="/docs/mcp"><AgentLogo id="mcp" size={18} />MCP server</a>, cells: ["Your coding agent looks up every component, its props and its rules, and checks its own work."] },
      { name: <a className="font-sans text-base/6 font-semibold text-accent-foreground hover:underline" href="/docs/data">Data connections</a>, cells: ["One small object between the screens and any backend."] },
    ]} />
    <H2>What makes it different</H2>
    <List items={["It knows health care. A missing value says it is missing, an old one looks old, and a dose is never written .5.", "A person decides. An AI agent can fill in a form, and it can't sign, consent or acknowledge a critical result.", "The code is yours. Files land in your project, and updates leave the ones you changed alone.", "It is free, for any use, under the MIT license."]} />
    <H2>Where it stands</H2>
    <P>This is an early release. Names and props will change, and no clinician has reviewed the screens yet, so have your own clinicians check them. Please don't use it in a live clinical system.</P>
    <H2>Two editions</H2>
    <P>Both editions are built from the same files and pass the same tests. Pick one when you install. The UI SDK edition is the default. For the other, add `--target web-base` to `init`.</P>
    <Facts head={["What differs", "UI SDK edition", "Base UI edition"]} columns="md:grid-cols-[230px_minmax(0,1fr)_minmax(0,1fr)]" rows={[{ name: <span className="font-sans text-base/6">AI agents can operate it</span>, cells: [<Side key="u" name="UI SDK edition">Yes</Side>, <Side key="b" name="Base UI edition">No</Side>] }, { name: <span className="font-sans text-base/6">Foundation</span>, cells: [<Side key="u" name="UI SDK edition">In beta</Side>, <Side key="b" name="Base UI edition">Stable</Side>] }]} />
    <H2>What’s next</H2>
    <ul className="grid gap-4 sm:grid-cols-2">{NEXT.map((n) => <li key={n.title} className="relative rounded-3xl border border-border bg-card p-5 transition-colors hover:border-border-strong"><span className={`flex size-11 items-center justify-center rounded-full ${n.tone}`}><Icon icon={n.icon} size={22} /></span><h3 className="mt-3.5 text-[17px]/6 font-semibold"><a href={n.href} className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-ring">{n.title}</a></h3><p className="mt-0.5 text-base/6 text-muted-foreground">{n.detail}</p></li>)}</ul>
  </>
}
function Safety() {
  return <>
    <H2>What a person sees</H2>
    <List items={["Every clinical status has a shape and a word. Color is never the only sign, and critical is the only solid fill.", "What is missing says so. An empty allergy list means ask, not none. An empty vital means not measured, not zero.", "Old data looks old. A stale number is grey and says how old it is.", "Doses are written one safe way: 0.5, never .5, and 5, never 5.0."]} />
    <H2>What a form does</H2>
    <List items={["It never chooses a severity, an arm or a consent answer for anyone.", "A save that fails keeps the words, and trying again can't make a second record.", "Something sent for review looks pending until a clinician accepts it."]} />
    <H2>What the kit won't do</H2>
    <List items={["Sign a note, write a prescription or delete from a chart. There is no function for any of them.", "Decide what is critical. Ranges and critical flags come from your clinic or lab.", "Give medical advice, or make your product compliant with any law or standard. That depends on your whole system."]} />
  </>
}
export const COLORS = ["background", "card", "muted", "primary", "accent", "destructive", "status-normal", "status-high", "status-low", "status-critical-surface", "status-pending", "border-strong"]
export const Swatches = () => <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{COLORS.map((c) => <div key={c} className="flex flex-col gap-2"><span className="h-16 rounded-card border border-border" style={{ background: `var(--${c})` }} /><code className="font-mono text-[13px]">{c}</code></div>)}</div>
const HOW: Record<string, string> = { default: "The colors everything starts in", sand: "A front desk, or a practice that wants to feel like home", ocean: "Clinics that want a calmer blue", forest: "Night shifts and dark rooms", grape: "Apps for patients, and younger people", terminal: "Tools for people who read numbers all day", editorial: "Reports, letters and long reading" }
/** Every theme, light beside dark, on the same small card. */
export const ThemeCards = () => <div className="grid gap-3.5 sm:grid-cols-2">{Object.entries(THEMES).map(([id, t]) => (
  <section key={id} aria-label={t.name} className="overflow-hidden rounded-[22px] border border-border bg-card"><div className="grid grid-cols-2">{["light", "dark"].map((m) => (
    <div key={m} data-theme={id} className={`${m} flex flex-col items-start gap-2.5 bg-background p-4 text-foreground`}><p className="text-[15px]/5 font-semibold" style={{ fontFamily: "var(--font-title, inherit)" }}>Potassium</p><p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"><b className="text-lg/6">6.2</b><Status kind="critical" /></p><span className="rounded-full bg-primary px-3 py-1 text-[13px]/5 font-semibold text-primary-foreground">Review</span></div>
  ))}</div><div className="border-t border-border px-5 py-3.5"><h3 className="text-[17px]/6 font-semibold">{t.name}</h3><p className="text-[15px]/5.5 text-muted-foreground">{t.about}</p></div></section>
))}</div>
export const SiteLookButtons = () => { const look = useSiteLook(), change = (l: Look, from?: HTMLElement) => { void setSiteLook(l, from) }; return <div className="flex flex-wrap gap-2.5"><ThemePreview look={look} onLookChange={change} className="h-11" /><CustomizeButton look={look} onLookChange={change} buttonClassName="h-11" /></div> }
export function Theming() {
  return <>
    <H2>Eight themes</H2>
    <P>Light and Dark are the default. Six more change the ground, the main color and what goes with it, and each has a light and a dark side. Try them on this whole site:</P>
    <SiteLookButtons />
    <ThemeCards />
    <Facts head={["Theme", "Good for"]} rows={Object.entries(THEMES).map(([id, t]) => ({ name: id, cells: [`${t.about}. ${HOW[id]}.`] }))} />
    <H2>Choose one for your project</H2>
    <Run label="A theme">npx @opensal/ui@latest init --theme sand</Run>
    <P>It writes a small file, `colors.css`, over the default colors. The choice is kept in `opensal.json`, so updates leave it alone. `--theme default` brings the first colors back.</P>
    <H2>Change it while the page is open</H2>
    <P>Every theme is already in the CSS. Set one attribute on the `html` element, or on any part of a page.</P>
    <Code>{`<html data-theme="forest" class="dark">`}</Code>
    <P>To let people choose for themselves, add the Customize panel. It remembers what they chose on their own device.</P>
    <Code label="A Customize button">{`import { ShapeProvider } from "@/components/opensal/shared/shape"\nimport { CustomizeButton, useLook } from "@/components/opensal/ui/customize"\n\nexport function App() {\n  const [look, setLook] = useLook()\n  return <ShapeProvider shape={look.shape}><CustomizeButton look={look} onLookChange={setLook} /></ShapeProvider>\n}`}</Code>
    <H2>What a theme never changes</H2>
    <List items={["Critical, High, Low, Normal and Pending. They look the same in every theme, with the same shape and the same word.", "How easy text is to read. Every theme passes the same contrast list, light and dark, on every build.", "How far the main color stays from critical red. The build refuses a theme that comes too close."]} />
    <H2>Colors by name</H2>
    <P>Write styles with these names, never with a color, and they follow the theme. The Colors page has all of them, with their contrast.</P>
    <Swatches />
    <H2>Dark mode</H2>
    <P>Add the `dark` class to the page's `html` element. Nothing else changes. The Dark mode page has a switch to copy, and a way to stop the white flash.</P>
    <H2>Shape</H2>
    <P>Buttons, fields, switchers, navigation, tags and statuses are pills, with nothing to set. If you prefer small rounded corners, set it once around your app, on the web or in React Native.</P>
    <Code>{`import { ShapeProvider } from "@/components/opensal/shared/shape"\n\n<ShapeProvider shape="rounded"><App /></ShapeProvider>`}</Code>
    <P>Or give one component its own shape. That wins over the setting around it.</P>
    <Code>{`<Button shape="rounded">Save note</Button>`}</Code>
    <List items={["A text area is too tall for round ends, so it takes the same curve at its corners.", "Cards, notes and dialogs are the same in both shapes.", "Menus and lists that open get rounder corners, to follow the rows inside them.", "A status keeps its own shape and word. Only the ends change."]} />
    <P>Try it on any example with the Shape switch.</P>
    <H2>Typeface</H2>
    <P>The typeface is Figtree, with Geist Mono for record and lot numbers. On the web, `init` loads both for you. Hanken Grotesk, SN Pro and Geist are ready too.</P>
    <TypefaceSamples />
    <P>Try one on this whole site:</P>
    <TypefaceSwitch />
    <P>To choose one for your project, or to change it later:</P>
    <Code>{`npx @opensal/ui@latest init --typeface geist`}</Code>
    <P>The choice is kept in `opensal.json`, so updates leave it alone. A coding agent on our MCP server knows the choices, and keeps yours unless you ask.</P>
    <P>To switch while the page is open, or for one part of it, load the fonts you need and set one attribute.</P>
    <Code>{`<html data-typeface="hanken-grotesk">`}</Code>
    <List items={["For a font of your own, use `--typeface none`, load it, and set `--typeface` on `:root`.", "With `next/font`, that is `--typeface: var(--font-yours)`.", "On the web every digit is the same width, in each typeface, so columns of numbers line up. Use `proportional-nums` for a large number that stands alone.", "In Figtree a capital I and a small l look the same. Our components show member numbers, record numbers and other codes in Geist Mono, so do that with your own too: `font-mono`."]} />
    <H2>Typeface on a phone</H2>
    <P>Phones build fonts into the app. `init` adds the packages, sets `--font-sans`, and shows what to put in `app.json`. Then make a new build of your app.</P>
    <H2>Themes on a phone</H2>
    <P>Dark follows the phone. For another theme, call this once where your app starts, or from your own settings. Titles keep your typeface there.</P>
    <Code>{`import { setColorTheme } from "@/components/opensal/lib/use-theme"\n\nsetColorTheme("ocean")`}</Code>
    <H2>Your brand</H2>
    <P>Change `primary`, `accent` and `ring` freely. Think twice before changing the status colors: they are tuned to stay apart for people who don't see red and green the same way, and critical should stay the loudest.</P>
  </>
}
function Accessibility() {
  return <>
    <List items={["Everything works with a keyboard, with a focus ring you can see.", "Every chart is read out point by point with the arrow keys, and turns into a table.", "Errors say what to do, next to the field, and are read out when they appear.", "Text and background pairs are checked in light and dark on every build.", "Movement is dropped when someone asks for less of it."]} />
    <H2>Known gaps</H2>
    <List items={["Not yet tried by people who use a screen reader every day.", "Not yet tried with VoiceOver or TalkBack on real phones."]} />
  </>
}
export default { "/docs": Introduction, "/docs/safety-rules": Safety, "/docs/accessibility": Accessibility } as Record<string, () => React.ReactNode>
