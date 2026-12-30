// How it looks and moves, and how the parts fit together: Theming, Colors, Dark mode, Animation, Composition.
import * as React from "react"
import { CapsuleIcon, CopyIcon, MoonIcon, SunIcon, CheckIcon } from "@/components/opensal/shared/icons"
import { RefreshIcon } from "@/components/opensal/shared/app-icons"
import { THEMES, type ThemeId } from "@/components/opensal/shared/themes"
import { Status } from "@/components/opensal/clinical/status"
import { useStill } from "@/components/opensal/lib/playing"
import { Button } from "@/components/opensal/ui/button"
import { CodeBlock } from "@/components/opensal/site/code-block"
import { ExampleFrame } from "@/components/opensal/site/example-frame"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Switch } from "@/components/opensal/ui/switch"
import { cn } from "../../registry/web/lib/utils"
import { color as BASE, phone as HUES, themes } from "../../tokens/tokens.json"
import darkMode from "../samples/dark-mode.tsx?raw"
import ownCard from "../samples/own-card.tsx?raw"
import { RefillRequest } from "../samples/own-card"
import { Code, Facts, go, H2, H3, List, P } from "../ui"
import { Theming } from "./overview"
import { DesignSystem } from "./system"

/* ---------- Colors ---------- */
type Pair = [light: string, dark: string]
const ALL = { ...HUES, ...BASE } as unknown as Record<string, Pair>, OWN = themes as unknown as Record<string, { color: Record<string, Pair> }>
const hex = (theme: ThemeId, name: string, mode: 0 | 1) => (OWN[theme]?.color[name] ?? ALL[name])[mode]
const bright = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
/** How far apart two colors are, from 1 to 21. Words need 4.5. */
const contrast = (a: string, b: string) => { const [x, y] = [bright(a), bright(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
// One choice for every list on the page. It is outside React, so the page itself has no state and can also be read as Markdown.
let shown: ThemeId = "default"
const told = new Set<() => void>(), watch = (l: () => void) => { told.add(l); return () => { told.delete(l) } }
const useShown = () => React.useSyncExternalStore(watch, () => shown, () => "default" as const), setTheme = (id: ThemeId) => { shown = id; told.forEach((l) => l()) }

/** One color. Press it to copy its class. `on` is what is written on it, or, for a color of words, what it is written on. */
function Swatch({ name, on, words, mode }: { name: string; on?: string; words?: boolean; mode: 0 | 1 }) {
  const theme = useShown(), [said, setSaid] = React.useState(false), mine = hex(theme, name, mode), other = on ? hex(theme, on, mode) : null, cls = `${words ? "text" : "bg"}-${name}`
  React.useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(false), 1600); return () => clearTimeout(t) }, [said])
  const copy = () => { void navigator.clipboard?.writeText(cls).then(() => setSaid(true), () => undefined) }
  return (
    <li><Button variant="ghost" shape="rounded" onClick={copy} aria-label={`Copy ${cls}, ${mode ? "dark" : "light"}`} className="group h-auto min-h-14 w-full justify-start gap-3 rounded-[16px] p-1.5 text-left font-normal whitespace-normal">
      <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-[12px] border border-border-strong text-[17px] font-semibold" style={{ background: words ? other ?? undefined : mine, color: words ? mine : other ?? undefined }}>{on ? "Aa" : ""}</span>
      <span className="min-w-0 flex-1"><b className="block font-mono text-[13px]/5 font-semibold break-words">{name}</b><span className="block text-[13px]/4.5 text-muted-foreground tabular-nums">{mine.startsWith("#") ? mine : "See-through"}{other && `, ${contrast(mine, other).toFixed(1)} to 1`}</span></span>
      <Icon icon={said ? CheckIcon : CopyIcon} size={17} className={cn("mr-1.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none", said && "text-status-normal opacity-100")} />
    </Button></li>
  )
}
export type One = [name: string, on?: string, words?: "words"]
/** The same colors twice: in light, and in dark. */
export function Palette({ label, colors }: { label: string; colors: One[] }) {
  const theme = useShown()
  return (
    <div role="group" aria-label={label} className="grid gap-3.5 md:grid-cols-2">{([0, 1] as const).map((mode) => (
      <div key={mode} data-theme={theme === "default" ? undefined : theme} className={cn(mode ? "dark" : "light", "rounded-[22px] border border-border bg-card p-2.5 text-foreground")}>
        <p className="flex items-center gap-2 px-2 pt-1 pb-1.5 text-sm/5 font-semibold text-muted-foreground"><Icon icon={mode ? MoonIcon : SunIcon} size={16} />{mode ? "Dark" : "Light"}</p>
        <ul>{colors.map(([name, on, words]) => <Swatch key={name} name={name} on={on} words={!!words} mode={mode} />)}</ul>
      </div>
    ))}</div>
  )
}
export function PickTheme() {
  const theme = useShown()
  return <div className="flex flex-col gap-2.5"><p id="see-theme" className="text-base/6 font-semibold">See them in</p><div role="group" aria-labelledby="see-theme" className="flex flex-wrap gap-2">{(Object.keys(THEMES) as ThemeId[]).map((id) => <Button key={id} variant="ghost" aria-pressed={theme === id} onClick={() => setTheme(id)} className="h-11 gap-2.5 border-border bg-card pr-4.5 pl-2.5 text-[15px] aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground"><span aria-hidden="true" className="size-6 rounded-full border-[7px]" style={{ background: THEMES[id].main[0], borderColor: THEMES[id].ground[0], outline: `1px solid ${THEMES[id].edge[0]}` }} />{THEMES[id].name}</Button>)}</div></div>
}
const STATES = [["critical", "Someone has to act now. The only solid fill."], ["high", "Above the range."], ["low", "Below the range."], ["normal", "In range, done or signed. No box around it."], ["pending", "Waiting for a person. Dashed."], ["draft", "Not finished."], ["stale", "Old. It says how old."]] as const
const FRIENDLY = ["blue", "violet", "green", "amber", "teal", "rose", "coral"]
function Colors() {
  return <>
    <P>Every color has a job, and is named after it. You write the name, and it is right in light, in dark and in all eight themes. Press a color to copy its class.</P>
    <PickTheme />
    <H2>Main color</H2>
    <P>For the one thing to do next, and for what is chosen. Use it once on a screen, or it stops meaning anything.</P>
    <Palette label="Main color" colors={[["primary", "primary-foreground"], ["primary-hover", "primary-foreground"], ["accent", "accent-foreground"]]} />
    <H2>Grounds</H2>
    <P>What everything lies on. A card is a step away from the page, with a thin line and no shadow.</P>
    <Palette label="Grounds" colors={[["background", "foreground"], ["card", "card-foreground"], ["popover", "popover-foreground"], ["muted", "foreground"], ["segment", "foreground"], ["tooltip", "tooltip-foreground"]]} />
    <H2>Words</H2>
    <P>Two are enough for almost everything: the words, and the words beside them. The number is the contrast on a card. Words need 4.5 to 1.</P>
    <Palette label="Words" colors={[["foreground", "card", "words"], ["muted-foreground", "card", "words"], ["accent-foreground", "card", "words"], ["destructive", "card", "words"]]} />
    <H2>Lines</H2>
    <P>A border between things is quiet. The edge of a field is darker, so somebody can find where to type.</P>
    <Palette label="Lines" colors={[["border"], ["border-strong"], ["input"], ["ring"]]} />
    <H2>Clinical statuses</H2>
    <P>These are the same in every theme. Each one also has its own shape and word, because color alone fails for one man in twelve, on a bad screen and on a printout.</P>
    <Facts head={["Status", "What it means"]} rows={STATES.map(([kind, what]) => ({ name: <Status kind={kind} className="font-sans">{kind === "stale" ? "Stale, 3 h old" : undefined}</Status>, cells: [what] }))} />
    <Palette label="Clinical statuses" colors={[["status-critical-surface", "status-critical"], ["status-high-surface", "status-high"], ["status-low-surface", "status-low"], ["status-normal", "card", "words"], ["status-pending-surface", "status-pending"], ["status-draft-surface", "status-draft"], ["status-stale", "card", "words"]]} />
    <P>Use the Status component rather than these names. It brings the shape and the word with it.</P>
    <H2>Mistakes and removing</H2>
    <P>For a field with a mistake, a save that failed, and a button that takes something away. It isn't for a result: that is a clinical status.</P>
    <Palette label="Mistakes and removing" colors={[["destructive-surface", "destructive"], ["destructive", "card", "words"]]} />
    <H2>Charts</H2>
    <P>Four lines that stay apart for people who don't see red and green the same way. Name every line in words too.</P>
    <Palette label="Charts" colors={[["chart-1"], ["chart-2"], ["chart-3"], ["chart-4"], ["chart-tint"], ["chart-quiet"]]} />
    <H2>Friendly colors</H2>
    <P>Seven calm grounds with words to match, for icons, tiles and the health apps. They only make things easy to tell apart, and never say that something is good or bad.</P>
    <Palette label="Friendly colors" colors={FRIENDLY.map((h): One => [`${h}-surface`, `${h}-foreground`])} />
    <H2>Use them</H2>
    <P>In Tailwind, a name works everywhere a color does.</P>
    <Code label="With Tailwind">{`<div className="border border-border bg-card text-card-foreground">\n  <p className="text-muted-foreground">Last seen 12 June</p>\n  <a href="/note" className="bg-primary text-primary-foreground hover:bg-primary-hover">Start note</a>\n</div>`}</Code>
    <P>In your own CSS, it is a variable.</P>
    <Code label="styles.css" plain>{`.note {\n  background: var(--card);\n  color: var(--card-foreground);\n  border: 1px solid var(--border);\n}`}</Code>
    <H2>Use your own brand</H2>
    <P>Put this after the lines that `init` added to your CSS file. Set each color twice, for light and for dark.</P>
    <Code label="Your main CSS file" plain>{`:root {\n  --primary: #0B6E4F;\n  --primary-hover: #095C42;\n  --primary-foreground: #FFFFFF;\n  --accent: #E3F3EC;\n  --accent-foreground: #0B5F45;\n  --ring: #0B5F45;\n}\n.dark {\n  --primary: #14805E;\n  --primary-hover: #117253;\n  --accent: #17392D;\n  --accent-foreground: #8FDDBD;\n  --ring: #8FDDBD;\n}`}</Code>
    <List items={["Check the words on it: `primary-foreground` on `primary` needs 4.5 to 1.", "Keep it away from red. A main button that looks like Critical makes both harder to read.", "Leave the status colors alone, unless your clinicians ask for the change and check it."]} />
    <H2>Add a color</H2>
    <P>Name it after its job. Then tell Tailwind about it.</P>
    <Code label="Your main CSS file" plain>{`:root { --night-shift: #E8E4FA; --night-shift-foreground: #45329B; }\n.dark { --night-shift: #2E2856; --night-shift-foreground: #CFC6FF; }\n\n@theme inline {\n  --color-night-shift: var(--night-shift);\n  --color-night-shift-foreground: var(--night-shift-foreground);\n}`}</Code>
    <H2>On a phone</H2>
    <P>The names are the same in React Native. Where a class can't go, such as in a drawing, ask for the value.</P>
    <Code label="React Native">{`import { useTheme } from "@/components/opensal/lib/use-theme"\n\nconst color = useTheme()\n// color.primary, color.statusHigh, color.mutedForeground`}</Code>
    <H2>What we check</H2>
    <List items={["Every pair of words and ground in the list above, in light and dark, in every theme, each time the library is built.", "Every text in every web component, again in every theme.", "That no theme can change a clinical status, or bring its main color close to critical red."]} />
    <a className={go} href="/docs/theming">Choose one of the eight themes</a>
  </>
}

/* ---------- Dark mode ---------- */
export function ModeDemo() {
  const [mode, setMode] = React.useState<"light" | "dark">("dark"), dark = mode === "dark"
  return (
    <ExampleFrame title="One card, two modes" fixed stageClassName="p-4 md:p-6" tools={<Segmented size="sm" aria-label="Colors of the card" value={mode} onValueChange={setMode} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />}>
      <div className={cn(mode, "flex w-full max-w-105 flex-col gap-4 rounded-card border border-border bg-background p-5 text-sm text-foreground transition-colors duration-300 motion-reduce:transition-none")}>
        <div className="rounded-card border border-border bg-card p-5"><p className="text-muted-foreground">Potassium, 7:40 AM</p><p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5"><b className="text-[28px]/9 font-semibold">6.2</b><span className="text-muted-foreground">mmol/L</span><Status kind="critical" /></p><p className="mt-2 flex flex-wrap gap-2"><Status kind="high" /><Status kind="low" /><Status kind="pending" /></p></div>
        <Button>Review the result</Button><p className="text-center text-[13px]/5 text-muted-foreground">{dark ? "Dark grey, never pure black" : "Cool grey, with white cards"}</p>
      </div>
    </ExampleFrame>
  )
}
function DarkMode() {
  return <>
    <P>Put the class `dark` on the `html` element. That is all of it: no provider, no second set of components and no `dark:` classes in your code.</P>
    <Code label="Always dark" plain>{`<html class="dark">\n  <body class="bg-background text-foreground">...</body>\n</html>`}</Code>
    <ModeDemo />
    <H2>Let people choose</H2>
    <P>Three choices are best: the same as the device, light, and dark. This is the whole switch. It needs nothing else, and works in Next.js and in Vite.</P>
    <Code label="components/color-mode.tsx">{darkMode}</Code>
    <H2>Stop the flash</H2>
    <P>A page is drawn before React starts. Without this, somebody who chose dark sees a white page for a moment, which hurts in a dark ward. Put it in the `head`, before anything else.</P>
    <H3>Next.js</H3>
    <Code label="app/layout.tsx">{`const MODE = \`(()=>{try{const m=localStorage.getItem("mode");if(m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch{}})()\`\n\nexport default function Layout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en" suppressHydrationWarning>\n      <head><script dangerouslySetInnerHTML={{ __html: MODE }} /></head>\n      <body className="bg-background text-foreground">{children}</body>\n    </html>\n  )\n}`}</Code>
    <P>`suppressHydrationWarning` is needed because the script changes `html` before React looks at it. If your site has a content security policy, give the script its nonce or hash.</P>
    <H3>Vite</H3>
    <Code label="index.html" plain>{`<head>\n  <script>\n    try {\n      const mode = localStorage.getItem("mode")\n      if (mode === "dark" || (mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)) document.documentElement.classList.add("dark")\n    } catch {}\n  </script>\n</head>`}</Code>
    <H2>With next-themes</H2>
    <P>If you already use next-themes, keep it and leave out the two pieces above. It only has to write a class.</P>
    <Code label="app/providers.tsx">{`"use client"\nimport { ThemeProvider } from "next-themes"\n\nexport const Providers = ({ children }: { children: React.ReactNode }) => (\n  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>{children}</ThemeProvider>\n)`}</Code>
    <P>Our color themes use `data-theme`, so the two never get in each other's way.</P>
    <H2>Only a part of the page</H2>
    <P>Any element can be dark on its own, such as the room of a video visit. Give it a ground and words too.</P>
    <Code>{`<section className="dark bg-background text-foreground">...</section>`}</Code>
    <P>Menus and dialogs open at the end of the page, outside that part, so they follow the page.</P>
    <H2>With a color theme</H2>
    <P>Every theme has both sides. Forest and Terminal were made for the dark first.</P>
    <Code plain label="Forest, dark">{`<html class="dark" data-theme="forest">`}</Code>
    <H2>In your own components</H2>
    <P>Write color names, and dark takes care of itself. Only for a true exception, such as a picture that is too bright, use `dark:`. Tailwind follows the device unless you tell it to follow the class, so add the first line to your CSS once.</P>
    <Code label="Your main CSS file" plain>{`@custom-variant dark (&:is(.dark, .dark *));`}</Code>
    <Code>{`<img src="/scan.png" alt="" className="dark:brightness-90" />`}</Code>
    <H2>On a phone</H2>
    <P>It follows the phone by itself. To let people choose, call this from your settings and keep the choice.</P>
    <Code label="React Native">{`import { Uniwind } from "uniwind"\n\nUniwind.setTheme("dark") // or "light", or "system"`}</Code>
    <H2>What is different in the dark</H2>
    <List items={["The page is a dark grey, not black, and words are not pure white. Pure white on black glows and tires the eyes.", "A card is lighter than the page. In the light it is the other way to say the same thing: this lies on top.", "Critical stays a solid red and gets a little brighter, so it is still the loudest thing on the screen.", "Every pair of words and ground is checked again. Dark is its own set of colors, not light turned around."]} />
  </>
}

/* ---------- Animation ---------- */
const ROWS = [["Metformin", "500 mg, twice a day"], ["Lisinopril", "10 mg, every morning"], ["Atorvastatin", "20 mg, at night"]]
export function MotionDemo() {
  const [run, setRun] = React.useState(0), [calm, setCalm] = React.useState(false), still = useStill() || calm
  return (
    <ExampleFrame title="A list arriving" fixed stageClassName="p-4 md:p-6" tools={<><label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] font-medium">Less motion<Switch checked={calm} onCheckedChange={setCalm} /></label><Button size="icon" variant="ghost" aria-label="Play it again" onClick={() => setRun(run + 1)}><Icon icon={RefreshIcon} /></Button></>}>
      <ul key={run} className="flex w-full max-w-100 flex-col gap-2.5 text-sm">{ROWS.map(([name, how], i) => <li key={name} style={{ transitionDelay: `${i * 70}ms` }} className={cn("flex items-center gap-3.5 rounded-card border border-border bg-card p-4", !still && "transition duration-500 ease-out starting:translate-y-4 starting:opacity-0")}><span className="flex size-10 items-center justify-center rounded-full bg-blue-surface text-blue-foreground"><Icon icon={CapsuleIcon} /></span><span><b className="block font-semibold">{name}</b><span className="text-muted-foreground">{how}</span></span></li>)}</ul>
    </ExampleFrame>
  )
}
function Animation() {
  return <>
    <P>Motion here has one job: to show what changed and where it went. If a movement doesn't explain anything, leave it out.</P>
    <MotionDemo />
    <H2>How long things take</H2>
    <Facts head={["What", "Time and why"]} rows={[
      { name: "150 ms", cells: ["A color under the pointer. It should feel like touching, not like waiting."] },
      { name: "200 to 300 ms", cells: ["Something small that moves: a switch, a chosen tab, an arrow that turns."] },
      { name: "500 to 600 ms", cells: ["Something that goes to a new place or a new size, such as a panel that opens."] },
      { name: "Up to 900 ms", cells: ["A drawing that fills itself in, once, when it is first seen."] },
    ]} />
    <P>Use `ease-out` for what arrives. It starts fast and settles, so nobody waits for the end of it.</P>
    <H2>Let something arrive</H2>
    <P>Tailwind's `starting:` says where an element comes from. There is nothing to install, and it plays once, when the element appears.</P>
    <Code label="One row">{`<li className="transition duration-500 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none">\n  Metformin 500 mg\n</li>`}</Code>
    <P>For a list, give each row a `transitionDelay` about 70 ms after the one before. Stop after five or six, or the last one comes too late.</P>
    <H2>Let something open</H2>
    <P>Rows in a grid can grow from nothing to the height of what is in them, so you never measure anything.</P>
    <Code label="A part that folds">{`<div className={cn("grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>\n  <div className="overflow-hidden" inert={!open}>{children}</div>\n</div>`}</Code>
    <H2>What must never move</H2>
    <List items={["A result. Don't count a lab value up to its number: for a second it shows a value the patient doesn't have.", "Critical. It is already the only solid fill. Blinking makes it harder to read, and can harm somebody with epilepsy.", "What somebody is about to press. Never let a button slide away as a new result arrives above it.", "A save. Say Saved when it is saved, not when the movement ends."]} />
    <H2>For people who want less motion</H2>
    <P>Some people get dizzy or sick from movement, and switch it off on their device. Every movement in the library stops then, and everything is simply there. Do the same in yours.</P>
    <Code>{`<span className="transition-transform duration-300 motion-reduce:transition-none" />`}</Code>
    <P>For movement you make in code, ask first. The `timed-tabs` item brings this hook. It is also true when your page has `data-motion="still"`, so you can offer a switch of your own.</P>
    <Code>{`import { useStill } from "@/components/opensal/lib/playing"\n\nconst still = useStill()\n<video autoPlay={!still} loop muted playsInline />`}</Code>
    <P>Anything that moves by itself for more than five seconds also needs a button that stops it.</P>
    <H2>With the Motion library</H2>
    <P>Our components are ordinary React components, so you can put them inside a moving one. Move the box around a card, not the card itself, and its own classes keep working.</P>
    <Code label="With motion/react">{`import { MotionConfig, motion } from "motion/react"\n\n<MotionConfig reducedMotion="user">\n  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>\n    <Allergies allergies={allergies} />\n  </motion.div>\n</MotionConfig>`}</Code>
    <H2>On a phone</H2>
    <P>The health apps move more, because they are for patients and not for a chart. Their parts are yours to use, and all of them stop when the phone asks for less motion.</P>
    <Facts head={["Part", "What it does"]} rows={[{ name: "Enter", cells: ["Comes in once: rises, pops, hops, flips, or slides up as a sheet."] }, { name: "Glide", cells: ["Goes smoothly to its new size, place or color when its style changes."] }, { name: "Loop", cells: ["Repeats while it is on the screen, such as a heartbeat or rain. It can be paused."] }, { name: "useEntrance", cells: ["Plays a whole screen in, with a way to play it again."] }]} />
    <Code label="React Native">{`import { Enter, Glide } from "@/components/opensal/motion/motion"\n\n<Enter how="rise" delay={80}><StepsCard /></Enter>\n<Glide style={{ width: \`\${percent}%\` }} className="h-2 rounded-full bg-primary" />`}</Code>
    <H2>Keep it quick</H2>
    <List items={["Move with `transform` and `opacity`. Changing `top`, `width` or `margin` makes the browser lay out the page again on every frame.", "Try it on an old clinic computer, not only on your own.", "Stop what nobody can see. Our parts that move by themselves stop when they leave the screen."]} />
  </>
}

/* ---------- Composition ---------- */
const LAYERS = [{ name: "Parts", detail: "Button, Card, Status, Field", tone: "bg-blue-surface text-blue-foreground", href: "/components#components" }, { name: "Clinical components", detail: "Allergies, Lab results, Consent", tone: "bg-green-surface text-green-foreground", href: "/components#clinical-components" }, { name: "Screens", detail: "Patient timeline, Video visit", tone: "bg-violet-surface text-violet-foreground", href: "/components#screens" }, { name: "A whole app", detail: "The Full EHR template", tone: "bg-amber-surface text-amber-foreground", href: "/templates/full-ehr" }]
export const OwnCardDemo = () => <ExampleFrame title="A refill request" fixed footer={<CodeBlock code={ownCard} label="components/refill-request.tsx" numbers fold={12} className="rounded-none border-0" />}><div className="contents text-sm"><RefillRequest medicine="Amlodipine 5 mg" left="6 days left" onApprove={() => new Promise((d) => setTimeout(d, 700))} /></div></ExampleFrame>
function Composition() {
  return <>
    <P>Each layer is made only from the one before it. Start as high as you can, and go down a layer when you need something of your own.</P>
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{LAYERS.map((l, i) => <li key={l.name}><a href={l.href} className={cn("flex h-full min-h-42 flex-col rounded-[22px] p-4.5 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring", l.tone)}><span className="text-[15px]/5 font-semibold">{i + 1}</span><b className="mt-auto text-[17px]/6 font-semibold">{l.name}</b><span className="text-[15px]/5.5">{l.detail}</span></a></li>)}</ol>
    <H2>Make your own from parts</H2>
    <P>This refill request isn't in the library. It is a card, a status and a button, with the same rules as everything else: it says when it isn't sent, and only a person can approve.</P>
    <OwnCardDemo />
    <H2>Change one with classes</H2>
    <P>Every component takes `className`, and yours wins. For a different size or place that is all you need.</P>
    <Code>{`<Card className="max-w-90 gap-2 p-4">...</Card>\n<Button className="w-full">Save note</Button>`}</Code>
    <P>Classes for size and place are safe. Think twice about color: a button that is red for decoration looks like one that deletes.</P>
    <H2>A link that looks like a button</H2>
    <P>If it goes somewhere, it has to be a link, so people can open it in a new tab. Borrow the look, not the component.</P>
    <Code label="With next/link">{`import Link from "next/link"\nimport { cn } from "@/components/opensal/lib/utils"\nimport { buttonVariants } from "@/components/opensal/ui/button"\n\n<Link href="/patients/rowan" className={cn(buttonVariants({ variant: "secondary" }), "rounded-full px-4.5")}>Open chart</Link>`}</Code>
    <H2>Parts that belong together</H2>
    <P>A dialog, a menu and a table come in pieces. You decide what goes in each one, and the focus, the Escape key and the names for a screen reader are taken care of.</P>
    <Code label="A dialog">{`<Dialog>\n  <DialogTrigger render={<Button variant="secondary">Stop medicine</Button>} />\n  <DialogContent>\n    <DialogHeader>\n      <DialogTitle>Stop ibuprofen?</DialogTitle>\n      <DialogDescription>It stays in the record as stopped today.</DialogDescription>\n    </DialogHeader>\n    <DialogFooter>\n      <DialogClose render={<Button variant="ghost">Keep it</Button>} />\n      <Button personOnly onClick={stop}>Stop it</Button>\n    </DialogFooter>\n  </DialogContent>\n</Dialog>`}</Code>
    <List items={["Always give a dialog its title. A screen reader reads it first.", "`render` puts the behavior on your own button. Give it one element, not a piece of text."]} />
    <H2>Clinical components beside each other</H2>
    <P>They answer to the room they have, not to the size of the window. Put them in any grid, a side panel or a sheet, and they lay themselves out.</P>
    <Code label="Two columns, one on a phone">{`<div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">\n  <LabResults panels={panels} onAcknowledge={acknowledge} />\n  <Allergies allergies={allergies} onAdd={add} />\n</div>`}</Code>
    <H2>Wrap one, and keep its rules</H2>
    <P>If you wrap a button, pass everything on. `personOnly` and `agentConfirm` are what stop an AI agent, so a wrapper that drops them opens a door.</P>
    <Code label="A wrapper that passes everything on">{`import { Button, type ButtonProps } from "@/components/opensal/ui/button"\n\nexport const WideButton = ({ className, ...props }: ButtonProps) => <Button {...props} className={cn("w-full", className)} />`}</Code>
    <H2>Change the file itself</H2>
    <P>The code is in your project, so open it and change it. The next update leaves files you changed alone, and shows you what is new in them.</P>
    <Code plain label="What you changed, and what is new">npx @opensal/ui@latest status</Code>
    <H2>What to hold on to</H2>
    <List items={["Keep records out of components. Give them data and a function to call, and fetch in one place.", "Say what empty means. No allergies recorded isn't the same as no allergies.", "Keep one main button on a screen.", "Let a component say when something isn't saved, and keep what somebody typed."]} />
    <a className={go} href="/docs/build/patient-chart">Build a patient chart from these</a>
  </>
}
export default { "/docs/design-system": DesignSystem, "/docs/theming": Theming, "/docs/colors": Colors, "/docs/dark-mode": DarkMode, "/docs/animation": Animation, "/docs/composition": Composition } as Record<string, () => React.ReactNode>
/** The numbers of a list of colors, for the page as Markdown. */
export const paletteRows = (colors: One[]) => colors.map(([name, on, words]) => [`\`${words ? "text" : "bg"}-${name}\``, ...([0, 1] as const).map((m) => { const mine = hex("default", name, m); return on ? `${mine}, ${contrast(mine, hex("default", on, m)).toFixed(1)} to 1` : mine }), on ? `\`${on}\`` : ""])
export { ownCard }
