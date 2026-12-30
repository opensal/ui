// The drawings on the home page. They use the library's own parts, so a change to the library shows here too.
import * as React from "react"
import { Status } from "@/components/opensal/clinical/status"
import { AllergyIcon, CapsuleIcon, MoreIcon, UserIcon } from "@/components/opensal/shared/icons"
import { BarsIcon } from "@/components/opensal/shared/app-icons"
import { DoorIcon } from "@/components/opensal/shared/main-icons"
import { MoonIcon, SunIcon } from "@/components/opensal/shared/icons"
import { usePlaying, useStill } from "@/components/opensal/lib/playing"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { Avatar } from "@/components/opensal/ui/avatar"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { usePill } from "@/components/opensal/shared/shape"
import { cn } from "../../registry/web/lib/utils"
import { Both } from "../both"

const card = "absolute rounded-card bg-card px-5 py-4.5"
/** A potassium result that rises until it is critical, with a few other parts around it. */
export function PartsPicture({ open }: { open: boolean }) {
  const box = React.useRef<HTMLDivElement>(null), line = React.useRef<SVGPathElement>(null), number = React.useRef<HTMLSpanElement>(null), time = React.useRef(0), still = useStill()
  React.useEffect(() => { if (open) time.current = 0 }, [open])
  const draw = (ms: number) => {
    const k = Math.min(1, ms / 2200), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; if (!line.current || !number.current || !box.current) return
    line.current.style.strokeDasharray = "1 1"; line.current.style.strokeDashoffset = String(1 - e); number.current.textContent = (4.4 + 1.8 * Math.pow(e, 1.7)).toFixed(1)
    box.current.querySelectorAll<SVGElement>("[data-at]").forEach((p) => { const on = e >= Number(p.dataset.at); p.style.scale = on ? "1" : "0" }); box.current.toggleAttribute("data-critical", e > 0.97); box.current.toggleAttribute("data-booked", ms > 1700)
  }
  React.useEffect(() => { if (still) draw(9999) }, [still])
  usePlaying(box, !open, (ms) => { if (time.current < 2400) { time.current += ms; draw(time.current) } })
  const dot = "origin-center transition-[scale] duration-600 ease-spring [transform-box:fill-box] motion-reduce:transition-none"
  return (
    <div ref={box} data-critical="" data-booked="" className="group/parts text-base/6">
      <div className={cn(card, "top-11 left-7 h-72.5 w-73")}>
        <div className="flex items-center justify-between"><b className="text-[17px]/6 font-semibold">Potassium</b><span className="scale-50 opacity-0 transition duration-600 ease-spring group-data-critical/parts:scale-100 group-data-critical/parts:opacity-100 motion-reduce:transition-none"><Status kind="critical" /></span></div>
        <p className="mt-0.5 text-2xl/7.5 font-semibold"><span ref={number}>6.2</span> <span className="text-sm font-normal text-muted-foreground">mmol/L</span></p>
        <svg viewBox="0 0 252 170" width="252" height="170" className="mt-2.5"><rect x="26" y="66" width="226" height="72" rx="4" className="fill-status-normal-surface" /><path d="M26 66H252" className="stroke-status-normal" strokeWidth="1.500" /><g fontSize="13" className="fill-muted-foreground"><text x="0" y="70">5.1</text><text x="0" y="141">3.5</text><text x="26" y="164">Aug</text><text x="218" y="164">Today</text></g><path ref={line} pathLength="1" d="M34 100C70 96 66 92 88 90S122 82 140 76S176 62 190 52L238 14" fill="none" className="stroke-foreground" strokeWidth="2.200" />{[[34, 100, 0.02], [88, 90, 0.26], [140, 76, 0.5]].map(([x, y, at]) => <circle key={x} data-at={at} cx={x} cy={y} r="4" className={cn("fill-foreground", dot)} />)}<path data-at="0.76" d="M190 45l7 12h-14z" className={cn("fill-amber", dot)} /><path data-at="0.97" d="M238 4l10 10-10 10-10-10z" className={cn("fill-status-critical-surface", dot)} /></svg>
      </div>
      <div className={cn(card, "top-11 left-85 w-59.5")}><b className="text-[17px]/6 font-semibold">Book a visit</b><div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">{["9:00", "9:30", "10:15", "11:00"].map((t) => <span key={t} className={cn("flex h-9.5 items-center justify-center rounded-full bg-muted transition-colors duration-300 motion-reduce:transition-none", t === "9:30" && "group-data-booked/parts:bg-primary group-data-booked/parts:text-primary-foreground")}>{t}</span>)}</div></div>
      <div className={cn(card, "top-54.5 left-85 w-59.5")}><b className="text-[17px]/6 font-semibold">Allergies</b><p className="mt-2 flex items-center gap-2 font-medium"><Icon icon={AllergyIcon} />Penicillin</p><p className="text-[15px] text-muted-foreground">Hives, confirmed in 2024</p></div>
      <div className={cn(card, "top-88.5 left-7 flex w-137.5 items-center gap-3 py-3.5")}><b className="mr-auto text-[17px]/6 font-semibold">Blood pressure</b><span className="text-2xl/7.5 font-semibold">136/82</span><Status kind="high" /></div>
    </div>
  )
}
export const EhrPicture = () => <Both src={(t) => `home/dash-${t}.webp`} alt="" width={1440} height={900} className="absolute top-13 left-6 h-auto w-225 max-w-none rounded-[14px]" />
export const AppsPicture = () => <><Both src={(t) => `phones/healthtoday-${t}.webp`} alt="" width={780} height={1688} className="absolute top-11.5 left-6.5 h-auto w-57.5 rounded-[26px]" /><Both src={(t) => `phones/cycletoday-${t}.webp`} alt="" width={780} height={1688} className="absolute top-21 left-70 h-auto w-57.5 rounded-[26px]" /></>
export const AgentsPicture = () => <pre className="absolute top-15 left-6.5 w-135 overflow-hidden rounded-card bg-card px-5 py-4.5 font-mono text-sm/7">{[["search_items", "a list of allergies"], ["view_item", "allergies"], ["get_add_command", "allergies"], ["safety_checklist", "allergies"]].map(([tool, words]) => <span key={tool} className="block"><b className="font-semibold">{tool.padEnd(18)}</b>{words}</span>)}</pre>

/* ---------- One look, on every screen ---------- */
const Tone = ({ tone, name, value, children }: { tone: string; name: string; value: string; children: React.ReactNode }) => { const pill = usePill(); return <div className={cn("p-3", pill ? "rounded-card" : "rounded-inset", tone)}><b className="block font-semibold">{name}</b><span className="block text-2xl/7.5 font-semibold tracking-[-0.5px] text-foreground">{value}</span><span className="mt-1 flex">{children}</span></div> }
const Room = ({ short }: { short?: boolean }) => { const pill = usePill(); return <div className={cn("flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground", pill ? "rounded-card" : "rounded-inset")}><Icon icon={DoorIcon} size={22} /><span className="flex-1"><b className="block font-semibold">In room 2 since 9:22</b>{!short && "Blood pressure and diabetes"}</span>{!short && <Button size="sm" variant="secondary" className="bg-card text-accent-foreground">Check out</Button>}</div> }
/** The same made-up chart in a browser and on a phone. Only a picture: nothing in it can be pressed. */
export function ChartPair() {
  const pill = usePill(), panel = cn("border border-border bg-card px-4 py-3.5", pill ? "rounded-card" : "rounded-inset")
  return (
    <div inert className="flex justify-center gap-6 text-sm/5 lg:justify-between lg:gap-10">
      <DeviceFrame kind="browser" className="hidden h-130 min-w-0 flex-1 px-6 py-5.5 sm:flex"><div>
        <div className="flex items-center gap-3"><Avatar name="Rowan Sample" tone="accent" className="size-11.5" /><div className="flex-1"><b className="block text-[21px]/6.5 font-semibold tracking-[-0.4px]">Rowan Sample</b><span className="text-muted-foreground">58 years, DEMO-0042</span></div><Button size="sm" variant="secondary" className="max-lg:hidden">Message</Button><Button size="sm" variant="secondary">Start note</Button></div>
        <div className="mt-3.5 mb-3 flex gap-0.5 font-medium text-muted-foreground">{["Overview", "Notes", "Vitals", "Medicines", "Labs", "Billing"].map((t, i) => <span key={t} className={cn("px-3 py-1.5", pill ? "rounded-full" : "rounded-control", i === 0 && "bg-accent font-semibold text-accent-foreground", i > 2 && "max-lg:hidden")}>{t}</span>)}</div>
        <Room />
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:grid-cols-3"><Tone tone="bg-rose-surface text-rose-foreground" name="Potassium" value="6.2"><Status kind="critical" /></Tone><Tone tone="bg-violet-surface text-violet-foreground" name="Blood pressure" value="136/82"><Status kind="high" /></Tone><div className="max-lg:hidden"><Tone tone="bg-teal-surface text-teal-foreground" name="Weight" value="71.4"><span className="text-muted-foreground">kg, down 1.2</span></Tone></div></div>
        <div className={cn(panel, "mt-2.5")}><b className="text-[15px] font-semibold">Her form says something different</b><p className="mb-2 text-muted-foreground">Nothing changes until you choose</p>{[["Allergy", "Shellfish, lip swelling"], ["Medicine", "Ibuprofen 400 mg"]].map(([k, v]) => <div key={k} className="flex items-center gap-2 border-t border-border py-2"><span className="w-17 text-muted-foreground max-lg:hidden">{k}</span><span className="flex-1"><b className="block font-semibold">{v}</b><span className="text-muted-foreground">Not on the chart yet</span></span><Button size="sm" variant="secondary" className="max-lg:hidden">Keep</Button><Button size="sm" variant="secondary">Use hers</Button></div>)}</div>
      </div></DeviceFrame>
      <DeviceFrame className="flex h-130 w-64 flex-col gap-2.25 px-2.75 pt-6.5 pb-2.5 sm:max-lg:w-62">
        <div className="flex items-center gap-2 px-1"><span className="flex-1"><b className="block text-base/5 font-semibold">Rowan Sample</b><span className="text-rose-foreground">Allergic to penicillin</span></span><Icon icon={MoreIcon} size={20} /></div>
        <Room short />
        <div className="grid grid-cols-2 gap-1.5 [&>div]:px-2.5"><Tone tone="bg-rose-surface text-rose-foreground" name="Potassium" value="6.2"><Status size="sm" kind="critical" /></Tone><Tone tone="bg-violet-surface text-violet-foreground" name="Pressure" value="136/82"><Status size="sm" kind="high" /></Tone></div>
        <div className={cn(panel, "min-h-0 flex-1 overflow-hidden px-3 py-3")}><b className="font-semibold">Her form differs</b><p className="mt-2 font-medium">Shellfish, lip swelling</p><p className="text-muted-foreground">Not on the chart yet</p><div className="mt-2 flex gap-1.5"><Button size="sm" variant="secondary" className="flex-1">Keep</Button><Button size="sm" variant="secondary" className="flex-1">Use hers</Button></div></div>
        <Button>Start note</Button>
      </DeviceFrame>
    </div>
  )
}

/* ---------- Phones ---------- */
const Bars = ({ tone, of }: { tone: string; of: number[] }) => <div className="bars my-[.5em] flex h-[2.6em] items-end gap-[.28em]">{of.map((h, i) => <i key={i} style={{ height: `${h}%`, "--n": i } as React.CSSProperties} className={cn("flex-1 origin-bottom rounded-[.4em]", tone)} />)}</div>
const BEAT = "M0 28H44l8-6 8 6h12l8-22 10 40 8-18h40l8-6 8 6h12l8-22 10 40 8-18h28"
const inside = "flex h-full flex-col gap-[.7em] px-[1em] pt-[2.4em] pb-[1em] text-[calc(100cqw/20)]/[1.35] [&_b]:font-semibold", box = "rounded-[1.4em] px-[1em] py-[.9em]"
export const HealthScreen = () => (
  <div className={inside}>
    <div className="-mx-[1em] -mt-[2.4em] rounded-b-[1.6em] bg-blue-surface px-[1.2em] pt-[2.4em] pb-[1em]"><b className="text-[1.35em]">Good afternoon, Ada</b><p className="text-muted-foreground">A steady day so far</p><div className="day mt-[.5em] flex h-[1.9em] gap-[.22em]">{[[5, "bg-violet"], [1, "bg-green"], [1, "bg-amber"], [1.5, "bg-green"], [1, "bg-amber"], [4, "bg-blue-soft"]].map(([w, c], i) => <i key={i} style={{ flex: w as number }} className={cn("rounded-[.95em]", c)} />)}</div></div>
    <div className="grid grid-cols-2 gap-[.7em]"><div className={cn(box, "bg-green-surface")}><b className="text-green-foreground">Steps</b><Bars tone="bg-green" of={[45, 60, 38, 80, 72, 100]} /><p className="text-[1.75em]/[1.2] font-semibold">6,420</p></div><div className={cn(box, "bg-violet-surface")}><b className="text-violet-foreground">Sleep</b><Bars tone="bg-violet" of={[70, 95, 60, 88, 52, 76]} /><p className="text-[1.75em]/[1.2] font-semibold">7h 20</p></div></div>
    <div className={cn(box, "bg-rose-surface")}><p className="flex justify-between"><b className="text-rose-foreground">Resting heart</b><b>62 bpm</b></p><svg viewBox="0 0 220 50" className="mt-[.4em] w-full" fill="none"><path d={BEAT} className="stroke-rose-soft" strokeWidth="2.600" /><path d={BEAT} pathLength="1" className="pulse stroke-rose" strokeWidth="3" strokeLinejoin="round" /></svg></div>
    <div className={cn(box, "bg-blue-surface")}><p className="flex justify-between"><b className="text-blue-foreground">Water</b><b>5 of 8 glasses</b></p><div className="glass mt-[.6em] flex gap-[.35em]">{Array.from({ length: 8 }, (_, i) => <i key={i} data-full={i < 5 ? "" : undefined} style={{ "--n": i } as React.CSSProperties} className="h-[2.2em] flex-1 rounded-[.5em] bg-blue-soft" />)}</div></div>
    <div className={cn(box, "flex items-center gap-[.7em] bg-amber-surface")}><Icon icon={CapsuleIcon} size={22} className="text-amber-foreground" /><p><b>Vitamin D</b><span className="block text-muted-foreground">With dinner, one tablet</span></p></div>
    <div className="-mx-[1em] mt-auto flex justify-around border-t border-border pt-[.7em] text-muted-foreground">{[SunIcon, MoonIcon, BarsIcon, UserIcon].map((icon, i) => <Icon key={i} icon={icon} className="size-[1.7em]" />)}</div>
  </div>
)
export function BreathScreen() {
  const word = React.useRef<HTMLElement>(null), all = React.useRef<HTMLDivElement>(null), time = React.useRef(0)
  usePlaying(all, false, (ms) => { time.current = (time.current + ms) % 8000; const t = time.current, w = t < 3600 ? "Breathe in" : t < 4400 ? "Hold" : "Breathe out"; if (word.current && word.current.textContent !== w) word.current.textContent = w })
  return <div ref={all} className={cn(inside, "bg-teal-surface")}><div><b className="text-[1.35em]">Breathe with it</b><p className="text-muted-foreground">Four minutes, before the visit</p></div><div className="breath relative m-auto size-[9em]">{["inset-0 opacity-22", "inset-[14%] opacity-35", "inset-[28%]"].map((c, i) => <i key={c} style={{ animationDelay: `${i * 0.15}s` }} className={cn("absolute rounded-full bg-teal", c)} />)}<b ref={word} className="absolute inset-0 flex items-center justify-center text-on-solid">Breathe in</b></div><div className={cn(box, "bg-card text-center")}><b>Eyes open is fine</b><p className="text-muted-foreground">Stop any time</p></div></div>
}
