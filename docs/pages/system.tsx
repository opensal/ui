// The design system in numbers: type, spacing, sizes, layout, shapes, icons, color pairs and the patterns made from them.
import * as React from "react"
import { AllergyIcon, CapsuleIcon, CheckIcon, CloseIcon, SearchIcon, TestTubeIcon, UserIcon, type IconShape } from "@/components/opensal/shared/icons"
import { HeartPulseIcon } from "@/components/opensal/shared/app-icons"
import { Status } from "@/components/opensal/clinical/status"
import { Icon } from "@/components/opensal/ui/icon"
import { cn } from "../../registry/web/lib/utils"
import { color as BASE, phone as HUES, radius } from "../../tokens/tokens.json"
import { Code, Facts, go, H2, H3, List, P } from "../ui"

const box = "rounded-[22px] border border-border bg-card"
/* ---------- Type ---------- */
/** Size and leading in pixels, tracking, weight, the class, and what it is for. */
export const TYPE: [size: number, leading: number, weight: 400 | 600, classes: string, sample: string, use: string][] = [
  [34, 40, 600, "text-[34px]/10 tracking-[-1.1px]", "Good morning", "The title of a page"],
  [28, 36, 600, "text-[28px]/9 tracking-[-0.6px]", "6.2 mmol/L", "The one number on a screen"],
  [22, 28, 600, "text-[22px]/7 tracking-[-0.4px]", "Rowan Sample", "A person, or a part of a long page"],
  [18, 24, 600, "text-lg/6", "Blood chemistry", "The title of a card"],
  [16, 24, 400, "text-base/6", "Taken today, 7:40 AM", "Reading, and everything on a phone"],
  [15, 22, 400, "text-[15px]/5.5", "Penicillin, hives", "Lists with a lot of room"],
  [14, 20, 400, "text-sm/5", "Metformin 500 mg", "Most of a clinical screen"],
  [13, 18, 400, "text-[13px]/4.5", "Confirmed 3 Feb 2026", "The second line, and labels of a table"],
  [12, 16, 400, "text-xs/4", "Aug, Sep, Oct", "Marks on a chart. Nothing smaller"],
]
export const TypeScale = () => <ul className={cn(box, "overflow-hidden")}>{TYPE.map(([size, leading, weight, classes, sample, use]) => (
  <li key={size} className="grid items-center gap-x-6 gap-y-1.5 border-border px-5 py-4 not-first:border-t md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><span className={cn(classes, "min-w-0 truncate", weight === 600 && "font-semibold")}>{sample}</span><span className="min-w-0 text-[15px]/5.5"><b className="font-semibold tabular-nums">{size} / {leading}</b>{weight === 600 ? ", semibold" : ""}<span className="block text-muted-foreground">{use}</span></span></li>
))}</ul>
/** The lines a paragraph stands on. */
export const Leading = () => <div className={cn(box, "grid gap-5 p-5 sm:grid-cols-2")}>{([[16, 24, "Reading: 1.5 times the size"], [28, 34, "A title: 1.2 times the size"]] as const).map(([size, leading, name]) => <figure key={size} className="flex min-w-0 flex-col gap-3"><p className={size === 28 ? "font-semibold tracking-[-0.6px]" : ""} style={{ fontSize: size, lineHeight: `${leading}px`, backgroundImage: `repeating-linear-gradient(to bottom, var(--accent) 0 ${leading / 2}px, transparent ${leading / 2}px ${leading}px)` }}>{size === 28 ? "Two critical results are waiting" : "Your potassium is higher than last time. Please come in today, and don't take any more ibuprofen until then."}</p><figcaption className="text-[15px]/5.5 text-muted-foreground">{name}</figcaption></figure>)}</div>
/* ---------- Spacing and sizes ---------- */
export const SPACE: [px: number, step: string, use: string][] = [
  [4, "1", "Between a title and the line under it"], [6, "1.5", "Between an icon and its word"], [8, "2", "Between buttons, and between statuses"], [12, "3", "Between things in a row"],
  [16, "4", "Between parts of a card, and the edge of a phone"], [20, "5", "Inside a card on a phone"], [24, "6", "Inside a card, and between cards"], [32, "8", "The edge of a tablet, and between groups"], [40, "10", "Between parts of a page"],
]
export const Spacing = () => <ul className={cn(box, "flex flex-col gap-3.5 p-5")}>{SPACE.map(([px, step, use]) => <li key={px} className="flex items-center gap-4 text-[15px]/5.5"><span className="flex w-10 shrink-0 justify-start"><span aria-hidden="true" className="h-6 rounded-[4px] bg-primary" style={{ width: px }} /></span><span className="w-22 shrink-0 tabular-nums"><b className="font-semibold">{px} px</b><span className="block font-mono text-[13px]/4.5 text-muted-foreground">gap-{step}</span></span><span className="min-w-0">{use}</span></li>)}</ul>
export const SIZES: [name: string, height: string, more: string][] = [
  ["Status", "26 px", "On a phone and a tablet 22, with words of 12 px and an icon of 12."], ["Small button", "34 px", "In a table or a toolbar."], ["Button", "40 px", "The usual one."], ["Field", "42 px", "44 on a touch screen, so it lines up with a finger."], ["Large button", "50 px", "The one main action on a phone."], ["Row of a list", "56 to 66 px", "Two lines, with room to press."], ["Anything on a touch screen", "44 px or more", "What is drawn can be smaller. The part you can press can't."],
]
/* ---------- Layout ---------- */
const WIDTHS: { name: string; from: string; columns: number; edge: string; side: string }[] = [{ name: "Phone", from: "320 to 599", columns: 4, edge: "16 px", side: "One column. The main action stays at the bottom." }, { name: "Tablet", from: "600 to 1023", columns: 8, edge: "32 px", side: "One or two columns. A side panel becomes a sheet." }, { name: "Computer", from: "1024 or more", columns: 12, edge: "32 px", side: "The record takes 8, and what helps takes 4." }]
export const LAYOUT = WIDTHS.map((w) => [w.name, `${w.from} px`, String(w.columns), w.edge, w.side])
export const Grids = () => <ul className="grid gap-3.5 md:grid-cols-3">{WIDTHS.map((w) => <li key={w.name} className={cn(box, "flex flex-col gap-3 p-4")}><div aria-hidden="true" className="flex h-28 gap-1 rounded-[14px] bg-muted p-2.5">{Array.from({ length: w.columns }, (_, i) => <span key={i} className={cn("flex-1 rounded-[4px]", w.columns === 12 && i > 7 ? "bg-violet-soft" : "bg-blue-soft")} />)}</div><div><h3 className="text-[17px]/6 font-semibold">{w.name}</h3><p className="text-[15px]/5.5 text-muted-foreground">{w.from} px. {w.columns} columns, 24 px between them, {w.edge} at the edge.</p><p className="mt-1.5 text-[15px]/5.5">{w.side}</p></div></li>)}</ul>
/* ---------- Shapes ---------- */
export const SHAPES: [name: string, px: number, classes: string, use: string][] = [
  ["Pill", 999, "rounded-full", "Buttons, fields, tabs, tags and statuses"], ["Check", radius.check, "rounded-check", "A checkbox, and code in a sentence"], ["Chip", radius.chip, "rounded-chip", "A status, if you choose small corners"], ["Control", radius.control, "rounded-control", "A button or field, if you choose small corners"],
  ["Inset", radius.inset, "rounded-inset", "A box inside a card, and a text area"], ["Card", radius.card, "rounded-card", "Every card"], ["Panel", radius.panel, "rounded-panel", "Dialogs, sheets and menus"],
]
export const Shapes = () => <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">{SHAPES.map(([name, px, classes, use]) => <li key={name} className="flex flex-col gap-2.5"><span aria-hidden="true" className={cn("h-20 border-2 border-primary bg-accent", classes)} /><span className="text-[15px]/5.5"><b className="font-semibold">{name}</b>, {px === 999 ? "round" : `${px} px`}<span className="block text-muted-foreground">{use}</span></span></li>)}</ul>
/* ---------- Icons ---------- */
/** One icon on the grid it was drawn on. */
export const IconGrid = () => (
  <div className={cn(box, "grid items-center gap-6 p-5 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)]")}>
    <svg viewBox="0 0 24 24" role="img" aria-label="An icon on its grid of 24 by 24, with its lines between 2 and 22" className="w-full max-w-70 rounded-[14px] border border-border bg-background">
      <g className="stroke-border" strokeWidth="0.04">{Array.from({ length: 23 }, (_, i) => <path key={i} d={`M${i + 1} 0V24M0 ${i + 1}H24`} />)}</g><rect x="2" y="2" width="20" height="20" rx="1" fill="none" className="stroke-chart-2" strokeWidth="0.1" strokeDasharray="0.4 0.3" />
      <g fill="none" className="stroke-foreground" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{HeartPulseIcon.map((d) => <path key={d} d={d} />)}</g>
    </svg>
    <List items={["24 by 24. The middle of every line stays between 2 and 22.", "One line, 1.5 thick, with round ends and round corners.", "No fill and no color of its own. It takes the color of the words beside it.", "Simple enough to tell apart at 16."]} />
  </div>
)
const ICONS: [IconShape, string][] = [[SearchIcon, "Search"], [UserIcon, "Person"], [CapsuleIcon, "Medicine"], [TestTubeIcon, "Lab"], [AllergyIcon, "Allergy"]]
export const ICON_SIZES: [px: number, use: string][] = [[14, "In a status on a computer"], [16, "In a small button"], [18, "Beside words. The usual one"], [20, "In navigation"], [24, "Alone, or at the start of a card"]]
export const IconSizes = () => <ul className={cn(box, "overflow-hidden")}>{ICON_SIZES.map(([px, use]) => <li key={px} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-border px-5 py-3.5 text-[15px]/5.5 not-first:border-t"><b className="w-12 font-semibold tabular-nums">{px} px</b><span className="flex w-42 items-center gap-3.5">{ICONS.map(([icon, name]) => <Icon key={name} icon={icon} size={px} />)}</span><span className="text-muted-foreground">{use}</span></li>)}</ul>
/* ---------- Colors that go together ---------- */
type Pair = [light: string, dark: string]
const ALL = { ...HUES, ...BASE } as unknown as Record<string, Pair>, bright = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = (a: string, b: string, mode: 0 | 1) => { const [x, y] = [bright(ALL[a][mode]), bright(ALL[b][mode])].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(1) }
const PAIRS: [ground: string, words: string, classes: string, name: string, use: string][] = [
  ["card", "foreground", "bg-card text-foreground", "Words on a card", "Almost everything"], ["card", "muted-foreground", "bg-card text-muted-foreground", "Quiet words on a card", "The second line"], ["primary", "primary-foreground", "bg-primary text-primary-foreground", "White on blue", "The next thing to do"],
  ["accent", "accent-foreground", "bg-accent text-accent-foreground", "Blue on pale blue", "What is chosen"], ["muted", "foreground", "bg-muted text-foreground", "Words on grey", "A second button"], ["status-critical-surface", "status-critical", "bg-status-critical-surface text-status-critical", "White on red", "Critical, and nothing else"],
]
export const PAIR_ROWS = PAIRS.map(([ground, words, classes, name, use]) => [name, `\`${classes}\``, `${ratio(ground, words, 0)} to 1`, `${ratio(ground, words, 1)} to 1`, use])
export const Pairs = () => <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">{PAIRS.map(([ground, words, classes, name, use]) => <li key={name} className={cn(box, "overflow-hidden")}><p className={cn("flex h-24 items-end border-b border-border px-5 pb-3.5 text-[17px]/6 font-semibold", classes)}>{name}</p><p className="px-5 py-3.5 text-[15px]/5.5">{use}<span className="block text-muted-foreground tabular-nums">{ratio(ground, words, 0)} to 1 in light, {ratio(ground, words, 1)} in dark</span></p></li>)}</ul>
/* ---------- Yes and no ---------- */
function Way({ good, children, words }: { good?: boolean; children: React.ReactNode; words: string }) {
  return <div className={cn(box, "flex flex-col overflow-hidden")}><div aria-hidden="true" className="flex min-h-34 flex-1 items-center justify-center bg-background p-5">{children}</div><p className="flex items-start gap-2.5 border-t border-border px-4.5 py-3.5 text-[15px]/5.5"><Icon icon={good ? CheckIcon : CloseIcon} label={good ? "Do this" : "Not this"} size={18} className={cn("mt-0.5", good ? "text-status-normal" : "text-destructive")} />{words}</p></div>
}
const button = "flex h-10 items-center rounded-full px-4.5 text-sm font-semibold", BLUE = cn(button, "bg-primary text-primary-foreground"), GREY = cn(button, "bg-muted")
export const WAYS: [yes: string, no: string][] = [["A shape, a word and a color.", "Color alone. Nobody can read this on a printout."], ["One blue button. The other one is quiet.", "Two main buttons, so neither of them is."], ["Say what empty means, and what to do.", "A blank box. Is there nothing, or did it fail?"], ["The number first, then its unit, smaller.", "All the same size, so the eye has to look for it."]]
export const YesNo = () => {
  const art: [React.ReactNode, React.ReactNode][] = [
    [<div className="flex flex-wrap justify-center gap-2"><Status kind="critical" /><Status kind="high" /><Status kind="normal" /></div>, <div className="flex gap-3">{["bg-status-critical-surface", "bg-amber", "bg-green"].map((c) => <span key={c} className={cn("size-5 rounded-full", c)} />)}</div>],
    [<div className="flex flex-wrap justify-center gap-2"><span className={GREY}>Save draft</span><span className={BLUE}>Sign note</span></div>, <div className="flex flex-wrap justify-center gap-2"><span className={BLUE}>Save draft</span><span className={BLUE}>Sign note</span></div>],
    [<div className="text-center text-sm/5"><b className="font-semibold">No allergies recorded</b><p className="mt-0.5 mb-3 text-muted-foreground">Ask, then write down the answer.</p><span className={cn(GREY, "mx-auto w-fit")}>Record allergies</span></div>, <span className="h-20 w-44 rounded-card border border-border bg-card" />],
    [<p><b className="text-[28px]/9 font-semibold tracking-[-0.6px]">136/82</b> <span className="text-sm text-muted-foreground">mmHg</span></p>, <p className="text-base/6">136/82 mmHg blood pressure</p>],
  ]
  return <div className="grid gap-3.5 sm:grid-cols-2">{WAYS.map(([yes, no], i) => <React.Fragment key={yes}><Way good words={yes}>{art[i][0]}</Way><Way words={no}>{art[i][1]}</Way></React.Fragment>)}</div>
}

export function DesignSystem() {
  return <>
    <P>This is everything a screen is made of, in numbers. The components already follow it. Use it when you draw a screen of your own, or when you brief a designer or a coding agent.</P>
    <H2>Four ideas behind it</H2>
    <List items={["Calm. A clinician looks at this for eight hours. One blue, quiet greys, and red only when somebody has to act.", "Flat. Solid fills and thin lines. Only what floats over the page has a shadow, and it is always the same one.", "Round. Buttons, fields and statuses are pills, so what you can press looks different from what you read.", "Honest. What is missing, old or not saved says so in words."]} />
    <H2>Type</H2>
    <P>One typeface, Figtree, in nine sizes and two weights: regular, and semibold at 600. The numbers are the size and the leading, in pixels.</P>
    <TypeScale />
    <List items={["Use three sizes on one screen, four at most. Make something stand out with weight before size.", "Never go under 12 px, and use 16 px for what somebody types on a phone. Under 16, an iPhone zooms in.", "Digits all have the same width, so columns of numbers line up.", "Record numbers, member numbers and codes are in Geist Mono, where I, l and 1 look different."]} />
    <H3>Leading</H3>
    <P>Leading is the height of one line. Small words need more of it, and large words need less. It is always an even number of pixels, so lines and icons share a middle.</P>
    <Leading />
    <P>Keep a line of reading under 68 characters. Longer than that, the eye loses its place on the way back.</P>
    <H2>Spacing</H2>
    <P>Everything is a multiple of 4, with 2, 6, 10 and 14 for the inside of small parts. In Tailwind one step is 4 px.</P>
    <Spacing />
    <P>Things that belong together are closer than things that don't. Double the space between groups, and you rarely need a line.</P>
    <H2>Sizes</H2>
    <Facts head={["Part", "Height"]} rows={SIZES.map(([name, height, more]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells: [`${height}. ${more}`] }))} />
    <H2>Grid</H2>
    <P>Draw on 4, 8 or 12 columns. It is a help for drawing, not something in the code: our components answer to the room they are in, so they also fit a side panel.</P>
    <Grids />
    <P>Inside a component, ask for room with Tailwind's container sizes, and not for the width of the window.</P>
    <Code label="Two columns when there is room">{`<div className="@container">\n  <div className="grid gap-6 @5xl:grid-cols-[2fr_1fr]">...</div>\n</div>`}</Code>
    <Facts head={["Class", "Room it needs"]} rows={[{ name: "@md", cells: ["448 px. A label moves beside its value."] }, { name: "@2xl", cells: ["672 px. A list becomes a table."] }, { name: "@3xl", cells: ["768 px. Two cards stand beside each other."] }, { name: "@5xl", cells: ["1024 px. The record on one side, and what helps on the other."] }]} />
    <P>We check every component at 320, 390, 600, 820, 1024 and 1440 px. Check your own at the same six.</P>
    <H2>Shapes</H2>
    <Shapes />
    <List items={["For a box inside a box, take the space between them off the corner. A card of 20 with a gap of 4 holds a box of 16.", "A tall thing can't be a pill. A text area takes 16 px.", "The only shadow is `shadow-floating`: 8 px down, 24 px soft and 8 px smaller than the thing itself. It is for menus, dialogs and messages that float."]} />
    <H2>Icons</H2>
    <IconGrid />
    <H3>Sizes</H3>
    <IconSizes />
    <List items={["Put a word beside an icon. If there is no room, give it a `label`, so a screen reader can say it.", "Use one icon for one meaning in your whole app.", "The line stays 1.5 on its grid of 24, so it gets thinner in a small icon. Under 16 px, use 2."]} />
    <P>To add your own, draw it on the same grid and copy its paths. An icon is only a list of them.</P>
    <Code label="An icon of your own">{`import type { IconShape } from "@/components/opensal/shared/icons"\nimport { Icon } from "@/components/opensal/ui/icon"\n\nconst PlasterIcon: IconShape = ["M4 9h16v6H4z", "M9 9v6", "M15 9v6"]\n\n<Icon icon={PlasterIcon} size={20} label="Wound care" />`}</Code>
    <H2>Colors that go together</H2>
    <P>Every ground has its own words. Use them as a pair, and they can always be read. The Colors page has all of them.</P>
    <Pairs />
    <List items={["Nine tenths of a screen is grey and white. Blue is for one or two things.", "Never put one of the friendly colors beside a clinical status. Amber next to High makes both unclear.", "Two solid colors never touch. Leave white or grey between them."]} />
    <H2>Patterns</H2>
    <P>The same few choices come back on every screen. A check marks what we do, and a cross what we avoid.</P>
    <YesNo />
    <H3>How a screen is put together</H3>
    <Facts head={["Part", "How"]} rows={[
      { name: <span className="font-sans text-base/6">Who</span>, cells: ["The name, the age and the record number come first, and stay in view. Allergies are beside them."] },
      { name: <span className="font-sans text-base/6">What needs you</span>, cells: ["Anything critical is next, above everything else, with one button."] },
      { name: <span className="font-sans text-base/6">The work</span>, cells: ["One card for one question. The title says what it is, and the newest is on top."] },
      { name: <span className="font-sans text-base/6">The action</span>, cells: ["One main button. At the top right on a computer, and at the bottom on a phone, near the thumb."] },
      { name: <span className="font-sans text-base/6">What happened</span>, cells: ["Say it where it happened: Saved, waiting for review, or not saved and why."] },
    ]} />
    <H3>Words</H3>
    <List items={["Short and plain. Say Stop medicine, not Discontinue medication order.", "A button says what it does: Sign note, not OK.", "A value has its unit, a dose has its zero (0.5, never .5), and a date has its month in letters.", "A mistake says what to do next, and never blames anybody."]} />
    <H2>Before you call it done</H2>
    <List items={["Read it at 320 px wide, and with the words twice as large.", "Use it with only the keyboard.", "Look at it in dark, and in black and white.", "Try the empty, the loading, the old and the failed version of every part."]} />
    <a className={go} href="/docs/composition">Make your own component from these parts</a>
  </>
}
