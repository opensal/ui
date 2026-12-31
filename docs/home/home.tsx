import * as React from "react"
import { AdjustIcon, HeartPulseIcon, RefreshIcon, SmartphoneIcon, AgentIcon } from "@/components/opensal/shared/app-icons"
import { ArrowRightIcon, ChevronDownIcon, EyeIcon, LockIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { CheckCircleIcon, HandIcon, PadlockIcon } from "@/components/opensal/shared/main-icons"
import { ShapeProvider } from "@/components/opensal/shared/shape"
import { CopyButton } from "@/components/opensal/site/code-block"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { LibraryTile } from "@/components/opensal/site/library-tile"
import { OpeningCards } from "@/components/opensal/site/opening-cards"
import { TimedTabs } from "@/components/opensal/site/timed-tabs"
import { Icon } from "@/components/opensal/ui/icon"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/opensal/ui/popover"
import { cn } from "../../registry/web/lib/utils"
import { AgentLogo, OpenSourceMark, ToolLogos } from "../agents"
import { Both } from "../both"
import { FACES, PHONES, RULES, TOTAL, WEB } from "../content"
import { AgentFlow } from "../pages/mcp"
import { SETUP_PROMPT } from "../prompts"
import { reveal, useSiteLook } from "../theme"
import { CustomizeButton, type Look as TheLook, ThemePreview } from "@/components/opensal/ui/customize"
import { Command, go, pill } from "../ui"
import { AgentStory } from "./agent-story"
import { Count, GAP, Head, PauseButton, Reasons, Rise, TEMPLATE_REASONS, useArrive, WRAP } from "./parts"
import { AgentsPicture, AppsPicture, BreathScreen, ChartPair, EhrPicture, HealthScreen, PartsPicture } from "./pictures"

const n = (i: number) => ({ "--n": i }) as React.CSSProperties
const Word = ({ i, children }: { i: number; children: string }) => <span className="word" style={n(i)}><span>{children}</span></span>
const COMMANDS = [["claude-code", "Claude Code", "claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp"], ["codex", "Codex", "codex mcp add opensal-ui -- npx -y @opensal/ui@latest mcp"], ["grok-build", "Grok Build and VS Code", "npx -y @opensal/ui@latest mcp"]]
export const CREATE = "npx @opensal/ui@latest create my-clinic --template full-ehr"

function Top() {
  const ref = useArrive<HTMLElement>(0)
  const sticker = "sticker mx-[.1em] inline-flex size-[.86em] items-center justify-center rounded-[.25em] align-[.11em] [&>svg]:size-[58%]"
  return (
    <section ref={ref} className={cn(WRAP, "pt-[clamp(140px,17vw,212px)] text-center")}>
      {/* The words are split up to move, so a screen reader and a search engine get the plain sentence. */}
      <h1 className="text-[clamp(45px,7.6vw,86px)]/[1.06] font-semibold tracking-[-0.038em]"><span className="sr-only">Build your own health app with open-source healthcare UI components</span><span aria-hidden="true"><Word i={0}>Build</Word> <Word i={1}>your</Word> <span className={cn(sticker, "beat -rotate-6 bg-rose-surface text-rose-foreground")} style={n(2)}><Icon icon={HeartPulseIcon} /></span> <Word i={2}>own</Word><br /><span className="text-muted-foreground"><Word i={3}>health</Word> <span className={cn(sticker, "tilt rotate-6 bg-blue-surface text-blue-foreground")} style={n(5)}><Icon icon={SmartphoneIcon} /></span> <Word i={4}>app.</Word></span></span></h1>
      <Rise n={5} className="mx-auto mt-6 max-w-155 text-[clamp(17px,2vw,20px)]/[1.5] text-pretty text-muted-foreground"><p>Free components, whole screens and a full EHR to start from, for the web and for phones. AI agents can help. A person decides.</p></Rise>
      <Rise n={6} className="mt-8.5 flex flex-wrap justify-center gap-3"><a href="/components" className={pill("main", "lg")}>Browse components</a>
        <Popover><PopoverTrigger className={cn(pill("card", "lg"), "group/connect cursor-pointer border border-border px-5.5")}><Icon icon={AgentIcon} size={20} className="text-violet-foreground" />Connect your agent<Icon icon={ChevronDownIcon} size={17} className="transition-transform group-aria-expanded/connect:rotate-180 motion-reduce:transition-none" /></PopoverTrigger>
          <PopoverContent align="center" className="w-[min(420px,calc(100vw-32px))] gap-1"><PopoverTitle className="sr-only">Commands to connect your agent</PopoverTitle>{COMMANDS.map(([id, name, command]) => <div key={name} className="flex items-center gap-3 rounded-[18px] px-2 py-1"><AgentLogo id={id} /><span className="min-w-0 flex-1 text-left"><b className="block text-base/6 font-semibold">{name}</b><code className="block font-mono text-[13px]/5 break-words text-muted-foreground">{command}</code></span><CopyButton text={command} label={`Copy the command for ${name}`} /></div>)}<a href="/docs/mcp" className={cn(go, "px-2 text-base/6")}>Every way to connect<Icon icon={ArrowRightIcon} /></a></PopoverContent></Popover>
      </Rise>
      <Rise n={7} className="mt-3.5"><a href="/templates/full-ehr" className="group/go inline-flex min-h-11 items-center gap-1.5 text-[17px] font-semibold">See the Full EHR template<Icon icon={ArrowRightIcon} className="transition-transform group-hover/go:translate-x-1 motion-reduce:transition-none" /></a></Rise>
      <Rise n={9} className="mt-[clamp(48px,7vw,92px)]"><p className="font-medium text-muted-foreground">Works with what you already use</p><ul className="mt-5 flex flex-wrap justify-center gap-x-[clamp(22px,3.4vw,44px)] gap-y-3 text-[clamp(17px,1.6vw,21px)] font-semibold text-muted-foreground">{["React", "Next.js", "Vite", "Tailwind CSS", "React Native", "Expo", "UI SDK", "Base UI"].map((x) => <li key={x}>{x}</li>)}</ul></Rise>
    </section>
  )
}
function Parts() {
  const [paused, setPaused] = React.useState(false)
  return (
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="What’s in it" first="All the parts" second="of a health record.">Start with one component, a finished screen, or the whole clinic. The records, the backend and the brand are yours.</Head>
      <OpeningCards className="mt-11" paused={paused} cards={[
        { id: "components", title: "Components", tone: "blue", detail: `${WEB.length} for the web and ${PHONES.length} for React Native. They share one look, one set of statuses and the same rules.`, link: { label: "Browse components", href: "/components" }, picture: (open) => <PartsPicture open={open} /> },
        { id: "ehr", title: "Full EHR", tone: "violet", detail: "A whole clinic app from one command, from sign-in to billing. It’s your code from the first minute.", link: { label: "See the template", href: "/templates/full-ehr" }, picture: <EhrPicture /> },
        { id: "apps", title: "Health apps", tone: "amber", detail: "Thirteen apps for your patients’ phones, in React Native, with motion.", link: { label: "See the apps", href: "/react-native#health-apps" }, picture: <AppsPicture /> },
        { id: "agents", title: "For agents", tone: "teal", detail: "Your coding agent can find a component, read its props and check its own work.", link: { label: "Connect your agent", href: "/docs/mcp" }, picture: <AgentsPicture /> },
      ]} />
      <div className="mt-4.5 flex justify-center"><PauseButton paused={paused} onChange={setPaused} what="the cards" /></div>
    </section>
  )
}
function Look() {
  const page = useSiteLook(), [own, setOwn] = React.useState<TheLook | null>(null), look = own ?? page
  React.useEffect(() => setOwn(null), [page])
  const show = (l: TheLook, from?: HTMLElement) => { const face = l.typeface && FACES.all[l.typeface as keyof typeof FACES.all].name; void (face ? document.fonts.load(`600 20px "${face}"`).catch(() => undefined) : Promise.resolve()).then(() => reveal(() => setOwn(l), from)) }
  return (
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Web and phone" icon={SmartphoneIcon} first="One look," second="on every screen.">The same chart in a browser and in a phone app. Choose one of eight color themes, the shape and the typeface once, and both follow. Critical looks the same in all of them.</Head>
      {/* A dark page can still show a light stage, so the light colors are set again here. */}
      <Rise className="mt-11"><div data-stage={look.dark ? "dark" : "light"} data-theme={look.theme} className={cn("rounded-[32px] bg-blue-surface px-3 pt-7 pb-3.5 text-foreground sm:px-6 lg:px-12 lg:pt-12 lg:pb-6.5", look.dark ? "dark" : "light")}>
        <div data-typeface={look.typeface} className="font-sans"><ShapeProvider shape={look.shape}><ChartPair /></ShapeProvider></div>
        <div className="mt-6.5 flex flex-wrap justify-center gap-2.5"><ThemePreview look={look} onLookChange={(l) => setOwn(l)} className="h-11" /><CustomizeButton look={look} onLookChange={show} buttonClassName="h-11 bg-card" /></div>
      </div></Rise>
      <Rise className="mt-8 text-center"><CopyButton variant="secondary" size="lg" text={SETUP_PROMPT} className="text-[17px]">Copy the set-up prompt</CopyButton><p className="mt-3 text-muted-foreground">Paste it into Claude Code, Grok Build, VS Code or Codex.</p></Rise>
    </section>
  )
}
const HARD: { name: string; tone: "blue" | "amber" | "green" | "violet" | "teal" | "rose"; w: number; h: number }[] = [{ name: "lab-results", tone: "blue", w: 720, h: 977 }, { name: "cms-1500", tone: "amber", w: 720, h: 998 }, { name: "patient-insurance", tone: "green", w: 720, h: 1359 }, { name: "note-editor", tone: "violet", w: 720, h: 986 }, { name: "medication-timeline", tone: "teal", w: 720, h: 554 }, { name: "signature", tone: "rose", w: 720, h: 694 }]
/** Resting the pointer on one scrolls through the whole component. */
function Hard() {
  return (
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Clinical components" icon={TestTubeIcon} first="The hard parts," second="already done.">Critical results, claims, insurance, notes and signatures, with the rules a clinic expects built in and tested.</Head>
      <div className="mt-11 grid gap-4.5 min-[601px]:grid-cols-2 min-[941px]:grid-cols-3">{HARD.map((h, i) => { const doc = WEB.find((d) => d.name === h.name)!; return <Rise key={h.name} n={i % 3}><LibraryTile framed title={doc.title} href={doc.path} tone={h.tone} web phone={!!doc.twin}><Both src={(t) => `home/${h.name}-${t}.webp`} alt="" width={h.w} height={h.h} style={{ "--down": `calc(${Math.round((h.h / h.w) * 84)}cqw - 194px)` } as React.CSSProperties} className="absolute top-7 left-[8%] h-auto w-[84%] rounded-xl transition-transform duration-2600 ease-both motion-safe:pointer-fine:group-hover/tile:-translate-y-[max(0px,var(--down))]" /></LibraryTile></Rise> })}</div>
      <div className="mt-11 flex justify-center"><a href="/components" className={pill()}>See all {TOTAL}<Icon icon={ArrowRightIcon} /></a></div>
    </section>
  )
}
const SCREENS = [["dash", "Dashboard", "The dashboard, with the day’s schedule"], ["chart", "Patient chart", "A patient chart open over the page"], ["calendar", "Calendar", "The week’s calendar"], ["telehealth", "Telehealth", "The telehealth page, with one person waiting"], ["billing", "Billing", "Billing, with what is owed"]]
export function Screens({ paused }: { paused: boolean }) {
  return <TimedTabs label="Parts of the template" tone="violet" paused={paused} className="mt-8" panelClassName="rounded-[22px] border border-border-strong bg-background" tabs={SCREENS.map(([id, label, alt]) => ({ id, label, panel: <Both src={(t) => `home/${id}-${t}.webp`} alt={alt} width={1440} height={900} className="h-90 w-auto max-w-none sm:h-auto sm:w-full" /> }))} />
}
function Clinic() {
  const [paused, setPaused] = React.useState(false)
  return <>
    <section className="mx-auto mt-22 w-[min(1376px,calc(100%-16px))] rounded-[40px] bg-violet-surface px-2 pt-12 pb-9 md:mt-38 md:px-[clamp(16px,8vw,112px)] md:pt-18 md:pb-18">
      <Head middle eyebrow="Templates" tone="text-violet-foreground" first="Start with a whole clinic.">Sign-in, patients, visits, telehealth, billing and reports, ready to run with made-up people. One command, and it’s your code.</Head>
      <Screens paused={paused} />
      <div className="mt-7 flex flex-wrap justify-center gap-3"><Command>{CREATE}</Command><a href="/templates/full-ehr" className={cn(pill("card"), "h-12")}>See the template</a><PauseButton paused={paused} onChange={setPaused} what="the screens" className="h-12 bg-card" /></div>
    </section>
    <div className={WRAP}><Reasons items={TEMPLATE_REASONS.map((r, i) => ({ ...r, icon: [AdjustIcon, RefreshIcon, PadlockIcon, SmartphoneIcon][i] }))} /></div>
  </>
}
const SPECIALTIES = WEB.filter((d) => d.group === "Specialties" && d.name.endsWith("-screen"))
const APPS: { drift: number; name: string; href: string; screen?: React.ReactNode; picture?: string }[] = [{ drift: 34, name: "Gym app", href: "gym-app", picture: "gymtoday" }, { drift: -18, name: "Health app", href: "health-app", screen: <HealthScreen /> }, { drift: 26, name: "Cycle app", href: "cycle-app", picture: "cycletoday" }, { drift: -30, name: "Meditation app", href: "meditation-app", screen: <BreathScreen /> }, { drift: 20, name: "Pharmacy app", href: "pharmacy-app", picture: "pharmacyhome" }, { drift: -24, name: "Trails app", href: "trails-app", picture: "trailsfind" }]
/** Each phone drifts at its own speed while the page scrolls, and what is inside plays while it is in view. */
function Apps() {
  const row = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const e = row.current!, phones = [...e.querySelectorAll<HTMLElement>("[data-drift]")]; let frame = 0
    const move = () => { frame = 0; const calm = innerWidth < 1184 || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "still", r = e.getBoundingClientRect(), k = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight)); for (const p of phones) p.style.transform = calm ? "" : `translateY(${Number(p.dataset.drift) * k}px)` }
    const soon = () => { frame ||= requestAnimationFrame(move) }, eye = new IntersectionObserver(([x]) => e.toggleAttribute("data-play", x.isIntersecting), { threshold: 0.2 })
    move(); eye.observe(e); addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon)
    return () => { eye.disconnect(); cancelAnimationFrame(frame); removeEventListener("scroll", soon); removeEventListener("resize", soon) }
  }, [])
  return (
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Health apps and specialties" icon={HeartPulseIcon} first="Thirteen apps" second="for your patients’ phones.">Steps, food, sleep, cycle, medicine and more, in React Native with motion. And ready screens for eight specialties.</Head>
      <div ref={row} tabIndex={0} role="group" aria-label="Health app screens" className="mt-9 flex snap-x snap-mandatory justify-between gap-4 overflow-x-auto pt-11 pb-16 [scrollbar-width:none] min-[1184px]:overflow-visible">{APPS.map((a, i) => <div key={a.name} data-drift={a.drift} className="relative shrink-0 snap-center"><Rise n={i}><DeviceFrame className="@container aspect-[178/370] w-50 rounded-[34px] border-6 min-[1184px]:w-44.5"><div aria-hidden={a.screen ? true : undefined} className="h-full">{a.screen ?? <Both src={(t) => `phones/${a.picture}-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" />}</div></DeviceFrame></Rise><a href={`/react-native/${a.href}`} aria-label={a.name} className="absolute inset-0 rounded-[34px] outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring" /></div>)}</div>
      <ul className="flex flex-wrap justify-center gap-2">{SPECIALTIES.map((d, i) => <Rise as="li" key={d.name} n={i}><a href={d.path} className="flex h-11 items-center rounded-full bg-muted px-4 text-[15px] font-semibold hover:bg-border">{d.title.replace(/ screen$/, "")}</a></Rise>)}</ul>
    </section>
  )
}
export const PROMISES: [string, string][] = [["lab-results", "Lab results"], ["consent", "Consent"], ["vitals-entry", "Vitals"], ["allergies", "Allergies"], ["note-editor", "Visit note"], ["immunizations", "Immunizations"], ["reported-medicines", "Medicines"], ["cms-1500", "CMS-1500 claim form"], ["patient-insurance", "Patient insurance"]]
export const SHORT: Record<string, string> = { "lab-results": "Only a person can acknowledge a result, and a critical one needs a note first.", consent: "No answer is possible until the wording has been read to the end, and none is chosen in advance.", "vitals-entry": "Empty means not measured, never zero.", allergies: "An empty list says to ask. It never says there are none.", "note-editor": "AI text has to be read and marked by a person before the note can be sent.", immunizations: "An expired vial can’t be recorded as given.", "reported-medicines": "A dose like .5 or 5.0 is refused, with the safe way to write it.", "cms-1500": "Only a person can send a claim, and only when every check passes.", "patient-insurance": "No answer from an insurer is shown as no answer, never as active." }
const NEWS = [["0.5.1", "Dec 30, 2026", "Smaller statuses on phones and tablets", "bg-teal-surface"], ["0.5.0", "Dec 29, 2026", "Thirteen parts for your own website", "bg-violet-surface"], ["0.4.0", "Dec 29, 2026", "Claims and insurance on phones and tablets", "bg-amber-surface"]]
export default function Home() {
  const [paused, setPaused] = React.useState(false)
  return <>
    <Top /><Parts /><Look /><Hard /><Clinic /><Apps />
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Agents in your app" icon={AgentIcon} first="An agent can help." second="A person decides.">An AI agent can read a screen and fill in a form. It asks before anything is sent, and it can’t sign, consent or acknowledge.</Head>
      <AgentStory />
      <Reasons items={[{ icon: EyeIcon, tone: "teal", title: "It sees what you allow", detail: "You choose which patient and which screens it can read." }, { icon: CheckCircleIcon, tone: "green", title: "It asks first", detail: "A person says yes in plain words before a save or a send." }, { icon: HandIcon, tone: "amber", title: "Some things it can’t do", detail: "Signing, consent and critical results only take a person." }, { icon: LockIcon, tone: "blue", title: "It never reads secrets back", detail: "Fields marked secret stay hidden from it." }]} />
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head middle eyebrow="For coding agents" first="Your coding agent" second="already knows it.">It can find the right component, read its props and check its own work against the safety rules.</Head>
      <AgentFlow paused={paused} className="mx-auto mt-11 max-w-250" />
      <ToolLogos className="mx-auto mt-9 max-w-250" />
      <div className="mt-11 flex flex-wrap justify-center gap-3"><a href="/docs/mcp" className={pill("main", "lg")}>Connect your agent</a><a href="/docs/mcp/skills" className={pill("grey", "lg")}>See the ten skills</a><PauseButton paused={paused} onChange={setPaused} what="the lines" className="h-13" /></div>
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Open source" first="Built in the open." second="Free, all of it.">No paid tier and no account. Read every line, open an issue, or send a fix.</Head>
      <Rise className="mt-13 grid gap-x-0 gap-y-8 min-[481px]:grid-cols-2 min-[901px]:grid-cols-4">{[[<span key="m" className="flex items-center gap-3.5">MIT<OpenSourceMark className="size-13" size={44} /></span>, "Free and open source", "Build your health app on it. Keep the license notice, and share back what you improve."], [<Count key="w" to={WEB.length} />, "Items for the web", "From a button to a claim form, on UI SDK or Base UI."], [<Count key="p" to={PHONES.length} />, "For React Native", "The same names, statuses and rules, on iPhone and Android."], [<Count key="c" to={1300} more="+" />, "Checks on every change", "On contrast, keyboard use, safety rules and every screen size."]].map(([big, title, detail], i) => <div key={i} className={cn("min-[901px]:px-6", i === 0 ? "min-[901px]:pl-0" : "min-[901px]:border-l min-[901px]:border-border")}><p className="text-[clamp(46px,5.2vw,60px)]/[1.08] font-semibold tracking-[-0.035em]">{big}</p><h3 className="mt-3 text-[17px]/6 font-semibold">{title}</h3><p className="text-muted-foreground">{detail}</p></div>)}</Rise>
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head middle eyebrow="What you can count on" first="Promises," second="each with a test.">If one of these ever breaks, the new version can’t go out.</Head>
      <ul className="mt-11 gap-4.5 min-[601px]:columns-2 min-[941px]:columns-3">{PROMISES.filter(([name]) => RULES[name]).map(([name, title], i) => <Rise as="li" key={name} n={(i % 3) + Math.floor(i / 3)} className="mb-4.5 break-inside-avoid rounded-3xl border border-border bg-card p-6"><p className="text-[19px]/7 font-medium text-pretty">{SHORT[name]}</p><a href={`/components/${name}`} className="mt-3 flex min-h-11 items-center gap-2.5 font-semibold text-muted-foreground hover:text-foreground"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" className="tick stroke-status-normal" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round"><path pathLength="1" d="M5 13l4.500 4.500L19.500 7" /></svg>{title}</a></Rise>)}</ul>
      <div className="mt-7 flex justify-center"><a href="/docs/safety-rules" className={pill()}>Read every rule</a></div>
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Releases" first="What’s new." second="Small steps, often.">Every release says what changed for you, in plain words.</Head>
      <div className="mt-11 grid gap-4.5 min-[761px]:grid-cols-3">{NEWS.map(([version, date, title, tone], i) => <Rise key={version} n={i} className="group/news relative overflow-hidden rounded-3xl border border-border bg-card"><div aria-hidden="true" className={cn("relative flex h-60 items-center justify-center overflow-hidden [&_img]:transition-transform [&_img]:duration-900 [&_img]:ease-out-soft motion-safe:group-hover/news:[&_img]:-translate-y-3.5", tone)}>{i === 1 ? <DeviceFrame className="absolute top-9 w-47.5 rounded-[32px] border-6"><Both src={(t) => `phones/cmsform-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" /></DeviceFrame> : <Both src={(t) => `home/${i ? "calendar" : "site"}-${t}.webp`} alt="" width={1440} height={900} className="absolute top-9 left-8 h-auto w-140 max-w-none rounded-xl" />}</div><div className="px-5.5 pt-5 pb-5.5"><h3 className="text-[17px]/6 font-semibold"><a href={`/releases#v${version}`} className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">{title}</a></h3><p className="mt-2.5 flex items-center gap-2 text-muted-foreground"><span className="rounded-full bg-muted px-2.75 text-sm/6.5 font-semibold text-foreground">{version}</span>{date}</p></div></Rise>)}</div>
      <div className="mt-11 flex justify-center"><a href="/releases" className={pill()}>All releases</a></div>
    </section>
    <section className={cn(WRAP, GAP, "text-center")}>
      <End />
      <Rise className="mt-9 flex flex-wrap justify-center gap-3"><a href="/components" className={pill("main", "lg")}>Browse components</a><a href="/templates/full-ehr" className={pill("grey", "lg")}>Create a clinic app</a><a href="/docs/mcp" className={pill("grey", "lg")}>Connect your agent</a></Rise>
    </section>
  </>
}
function End() { const ref = useArrive<HTMLHeadingElement>(); return <h2 ref={ref} className="text-[clamp(42px,6.4vw,72px)]/[1.06] font-semibold tracking-[-0.038em]"><span className="line"><span>Ready for you </span></span><span className="line text-muted-foreground" style={n(1)}><span>and your agent.</span></span></h2> }
