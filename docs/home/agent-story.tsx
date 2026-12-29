// An agent fills in a form, a person presses yes, and it is refused the one thing it may never do. No model is called.
import * as React from "react"
import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { usePlaying, useStill } from "@/components/opensal/lib/playing"
import { RefreshIcon, AgentIcon } from "@/components/opensal/shared/app-icons"
import { CheckIcon } from "@/components/opensal/shared/icons"
import { HandIcon } from "@/components/opensal/shared/main-icons"
import { Avatar } from "@/components/opensal/ui/avatar"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { cn } from "../../registry/web/lib/utils"
import { PauseButton } from "./parts"

/** When each thing happens, in milliseconds. The story waits at ASK until somebody answers, or the drawn pointer does. */
const T = { ask: 500, thinking: 1200, first: 2100, second: 2850, filled: 3650, card: 4450, point: 5900, press: 7050, answered: 7350, more: 8850, refused: 9850, end: 16400 }
const words = (text: string, since: number) => text.slice(0, Math.max(0, Math.ceil(since / 55)))
const bubble = "pop max-w-[88%] rounded-card px-4 py-2.5"
export function AgentStory() {
  const box = React.useRef<HTMLDivElement>(null), stage = React.useRef<HTMLDivElement>(null), yes = React.useRef<HTMLSpanElement>(null), time = React.useRef(0), still = useStill()
  const [at, setAt] = React.useState(T.end), [answer, setAnswer] = React.useState<"yes" | "no" | null>("yes"), [paused, setPaused] = React.useState(false), [spot, setSpot] = React.useState({ x: 0, y: 0 }), started = React.useRef(false)
  const now = still ? T.end - 1 : at, said = still ? "yes" : answer
  const jump = (t: number) => { time.current = t; setAt(t) }
  const again = () => { setAnswer(null); setPaused(false); jump(0) }
  usePlaying(box, paused, (ms) => {
    if (!started.current) { started.current = true; again(); return }
    let t = time.current + ms
    if (t >= T.press && !answer) setAnswer("yes")
    if (t >= T.end) { setAnswer(null); t = 0 }
    time.current = t
    // Only draw when something can have changed: a letter, or the next step.
    if (Math.floor(t / 55) !== Math.floor(at / 55)) setAt(t)
  })
  const choose = (a: "yes" | "no") => { if (answer) return; setAnswer(a); jump(T.answered) }
  const pointing = !still && now >= T.point && now < T.answered && now > T.card
  React.useLayoutEffect(() => { if (pointing && yes.current && stage.current) { const a = yes.current.getBoundingClientRect(), s = stage.current.getBoundingClientRect(); setSpot({ x: a.left - s.left + a.width * 0.6, y: a.top - s.top + a.height * 0.55 }) } }, [pointing])
  const answered = said !== null && now >= T.answered, form = now >= T.thinking && !answered, added = answered && said === "yes", a = words("Penicillin", now - T.first), b = words("Hives", now - T.second)
  const field = (name: string, value: string, busy: boolean) => <div><span className="text-muted-foreground">{name}</span><div className={cn("mt-1 flex h-10.5 items-center rounded-full border border-input px-4 transition-colors duration-300 motion-reduce:transition-none", busy && "border-teal bg-teal-surface")}>{value}</div></div>
  const fold = (open: boolean) => cn("grid transition-[grid-template-rows] duration-700 ease-out-soft motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
  return (
    <div ref={box}>
      <div ref={stage} className="relative mt-11 grid gap-7 rounded-[32px] bg-teal-surface p-3 sm:p-6 min-[1001px]:grid-cols-[minmax(0,1fr)_400px] min-[1001px]:p-11">
        <div aria-hidden="true" className="h-117 overflow-hidden rounded-card border border-border-strong bg-background p-4 text-[15px]/5.5 sm:px-6 sm:py-5.5 min-[1001px]:h-145">
          <div className="flex items-center gap-3"><Avatar name="Rowan Sample" tone="accent" className="size-11.5" /><span><b className="block text-[21px]/6.5 font-semibold tracking-[-0.4px]">Rowan Sample</b><span className="text-muted-foreground">Made-up patient, DEMO-0042</span></span></div>
          <div className={cn("mt-4.5 flex flex-wrap items-center gap-3 rounded-[18px] bg-destructive-surface px-4 py-3.5 outline-3 outline-transparent transition-[outline-color] duration-500", now >= T.refused && now < T.refused + 2400 && !still && "outline-amber")}><span className="min-w-40 flex-1"><b className="block font-semibold">Potassium is 6.2</b>Nobody has acknowledged it.</span><Status kind="critical" /></div>
          <div className="mt-3 rounded-card border border-border bg-card px-5 py-4.5"><b className="text-[17px]/6 font-semibold">Allergies</b>
            <div className={fold(added)}><div className="overflow-hidden"><div className="flex items-center gap-2 pt-2.5"><span className="flex-1"><b className="block font-semibold">Penicillin</b><span className="text-muted-foreground">Hives. How bad: not recorded</span></span><Tag><Icon icon={CheckIcon} size={15} className="text-status-normal" />Added by you</Tag></div></div></div>
            {!added && <p className="mt-1 text-muted-foreground">None recorded. Ask the patient.</p>}
            <div className={fold(form)}><div className="overflow-hidden"><div className="grid gap-2.5 pt-3">{field("Allergic to", a, now >= T.first && now < T.second)}{field("What happens", b, now >= T.second && now < T.filled)}<div><span className="text-muted-foreground">How bad it was</span><div className="mt-1 flex h-10.5 items-center rounded-full border border-dashed border-input px-4 text-muted-foreground">Only you can say</div></div></div></div></div>
          </div>
          <div className="mt-3 rounded-card border border-border bg-card px-5 py-4.5 max-[1000px]:hidden"><b className="text-[17px]/6 font-semibold">Medicines</b>{[["Metformin 1,000 mg", "Twice a day"], ["Lisinopril 10 mg", "Once a day"]].map(([m, d], i) => <p key={m} className={cn("py-2", i > 0 && "border-t border-border pb-0")}><b className="block font-semibold">{m}</b><span className="text-muted-foreground">{d}</span></p>)}</div>
        </div>
        <div className="flex h-145 flex-col rounded-3xl border border-border bg-card p-4.5">
          <div className="flex items-center justify-between"><b className="flex items-center gap-2 text-[17px]/6 font-semibold"><Icon icon={AgentIcon} size={20} className="text-violet-foreground" />Clinic helper</b><Tag>Example</Tag></div>
          <div className="mt-3.5 flex flex-1 flex-col gap-2.5 overflow-hidden">
            {now >= T.ask && <p className={cn(bubble, "self-end bg-primary text-primary-foreground")}>Add Rowan’s penicillin allergy. She gets hives.</p>}
            {now >= T.thinking && now < T.filled && <p className={cn(bubble, "typing flex h-11 items-center gap-1.25 self-start bg-muted")}><span className="sr-only">Working on it</span>{[0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${i * 0.14}s` }} className="size-1.75 rounded-full bg-muted-foreground" />)}</p>}
            {now >= T.filled && <p className={cn(bubble, "self-start bg-muted")}>I filled in the form. Please check it before it goes in the record.</p>}
            {now >= T.card && <div className="pop rounded-[18px] border border-border px-4 py-3.5"><b className="text-[17px]/6 font-semibold">Add this allergy?</b><p className="text-muted-foreground">Penicillin, hives. How bad it was is still empty, because only you can say.</p>{answered ? <p className={cn("mt-2 font-semibold", said === "yes" ? "text-status-normal" : "text-muted-foreground")}>{said === "yes" ? "You said yes" : "You said not now. Nothing was saved."}</p> : <div className="mt-2.5 flex gap-2"><span ref={yes} className="inline-flex"><Button className={cn("h-11 px-5 text-[15px] transition-transform", pointing && now >= T.press && "scale-95")} onClick={() => choose("yes")}>Yes, add it</Button></span><Button variant="secondary" className="h-11" onClick={() => choose("no")}>Not now</Button></div>}</div>}
            {now >= T.more && <p className={cn(bubble, "self-end bg-primary text-primary-foreground")}>Acknowledge the potassium result too.</p>}
            {now >= T.refused && <p className="pop flex gap-2.5 rounded-[18px] bg-amber-surface px-4 py-3"><Icon icon={HandIcon} size={20} className="mt-0.5 text-amber-foreground" />I can’t do that one. A critical result needs a person.</p>}
          </div>
        </div>
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" style={{ transform: `translate(${spot.x}px,${spot.y}px)` }} className={cn("pointer-events-none absolute top-0 left-0 z-10 fill-foreground stroke-background opacity-0 transition-[transform,opacity] duration-900 ease-both", pointing && "opacity-100")}><path d="M5 3l14 8-6 2-3 6z" strokeWidth="1.500" strokeLinejoin="round" /></svg>
      </div>
      <div className="mt-4.5 flex justify-center gap-2"><PauseButton paused={paused} onChange={setPaused} what="the example" /><Button variant="secondary" className="h-11 motion-reduce:hidden in-data-[motion=still]:hidden" onClick={again}><Icon icon={RefreshIcon} size={17} />Play again</Button></div>
    </div>
  )
}
