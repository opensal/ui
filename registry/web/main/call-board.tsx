"use client"

import * as React from "react"

import { DOCTOR } from "../../shared/art/people"
import { ChevronLeftIcon } from "../../shared/icons"
import { ChartLineIcon, HighlighterIcon, ImageAddIcon, LanguageIcon, PointerIcon, TypeIcon, UndoIcon } from "../../shared/main-icons"
import { boardFigure, callTime, INK_NAMES, toSend, type Agreement, type BoardPointer, type BoardReadings, type BoardStroke, type BoardWords, type InkColor } from "../../shared/main/call"
import { linePath } from "../../shared/main/trend"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { CallControls, Caption, Feed, LeaveButton, LiveDot, SelfView, THUMB, type CallBase } from "./call-parts"
import { BOTTOM, HueIcon, IconButton, PillButton, Press, RING, TOP, useLoop, useWide } from "./parts"

type CallBoardScreenProps = CallBase & {
  /** Whose screen this is. A patient can point and draw, and reads what was agreed. */
  side?: "clinician" | "patient"
  board: { title: string; detail?: string; /** What the chart shows, in words. */ summary: string; readings: BoardReadings }
  /** Everything on the board, from both sides. Send new ink through your visit's data channel. */
  strokes: BoardStroke[]
  words: BoardWords[]
  /** Where the others are pointing. */
  pointers: BoardPointer[]
  onDraw: (stroke: Omit<BoardStroke, "id" | "by">) => void
  onWrite: (words: Omit<BoardWords, "id" | "by">) => void
  onPoint: (at: readonly [number, number]) => void
  /** Takes back your own last mark. */
  onUndo: () => void
  /** Clears only what you drew. */
  onClearMine: () => void
  onAddPicture: () => void
  onChangeBoard: () => void
  view?: "faces" | "board" | "note"
  onViewChange: (view: "faces" | "board" | "note") => void
  helper?: { name: string; detail: string }
  /** Says that the other side sees this too. */
  shared?: { title: string; detail: string }
  agreed: Agreement[]
  onAgreedChange: (item: Agreement, on: boolean) => void
  onAddAgreed: (text: string) => void
  /** Such as "She gets this when you hang up". */
  agreedDetail?: string
  sendDetail?: string
  onSaveBoard: () => unknown
}
const two = (at: string) => at.split(" ").map(Number) as [number, number]
type Tool = "point" | "wide" | "words" | InkColor

const STROKE: Record<InkColor, string> = { rose: "stroke-rose", blue: "stroke-primary", green: "stroke-green" }, WORDS: Record<InkColor, string> = { rose: "fill-rose-foreground", blue: "fill-accent-foreground", green: "fill-green-foreground" }
const POINT: Record<InkColor, { mark: string; name: string }> = { rose: { mark: "text-rose", name: "bg-rose-solid" }, blue: { mark: "text-primary", name: "bg-primary" }, green: { mark: "text-green", name: "bg-green-solid" } }

/** A video visit where both sides look at the same picture and draw on it. */
function CallBoardScreen(props: CallBoardScreenProps) {
  const [ref, wide] = useWide(900)
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} /> : <Phone {...props} />}</div>
}

/** The chart, the ink on it, and where the others point. */
function Board({ board, strokes, words, pointers, width, height, tool, big, onDraw, onWrite, onPoint, className }: Pick<CallBoardScreenProps, "board" | "strokes" | "words" | "pointers" | "onDraw" | "onWrite" | "onPoint"> & { width: number; height: number; tool: Tool; /** Larger words, for a small screen. */ big?: boolean; className?: string }) {
  const f = boardFigure(board.readings, width, height), [line, setLine] = React.useState<string | null>(null), pen = React.useRef<string | null>(null), [typing, setTyping] = React.useState<{ at: readonly [number, number]; left: number; top: number } | null>(null)
  const color: InkColor = tool === "point" || tool === "wide" || tool === "words" ? "rose" : tool, small = big ? "text-[22px]" : "text-[15px]", mid = big ? "text-[25px]" : "text-[17px]"
  const spot = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); return { px: e.clientX - b.left, py: e.clientY - b.top, w: b.width, h: b.height } }, on = (e: React.PointerEvent) => { const s = spot(e); return f.toBoard(s.px, s.py, s.w, s.h) }
  const box = React.useRef<HTMLDivElement>(null), [room, setRoom] = React.useState<[number, number]>([width, height])
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const look = () => setRoom([el.clientWidth, el.clientHeight])
    look()
    const watch = new ResizeObserver(look); watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const last = f.points.length - 1
  return (
    <div ref={box} className={cn("relative touch-none select-none", tool === "words" ? "cursor-text" : "cursor-crosshair", className)}
      onPointerDown={(e) => {
        if (e.button || typing) return
        if (tool === "point") return onPoint(two(on(e)))
        if (tool === "words") { const s = spot(e); e.preventDefault(); return setTyping({ at: two(on(e)), left: s.px, top: s.py }) }
        e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); pen.current = `M${on(e)}`; setLine(pen.current)
      }}
      onPointerMove={(e) => { if (pen.current !== null) { pen.current += `L${on(e)}`; setLine(pen.current) } else if (tool === "point") onPoint(two(on(e))) }}
      onPointerUp={() => { if (pen.current?.includes("L")) onDraw({ color, path: pen.current, wide: tool === "wide" || undefined }); pen.current = null; setLine(null) }} onPointerCancel={() => { pen.current = null; setLine(null) }}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={board.summary} className={cn("pointer-events-none absolute inset-0 block size-full", !big && "tabular-nums")}>
        {f.goal && <><rect x={f.goal.x} y={f.goal.y} width={f.goal.width} height={f.goal.height} rx={16} className="fill-green-surface" /><text x={76} y={f.goal.labelAt} className={cn("fill-green-foreground font-semibold", small)}>{f.goal.label}</text></>}
        {f.ticks.map((t) => <text key={t.value} x={46} y={t.y} textAnchor="end" className={cn("fill-muted-foreground", small)}>{t.value}</text>)}
        <path d={linePath(f.points.map((p) => [p.x, p.y]))} fill="none" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className="stroke-accent-foreground" />
        {f.points.map((p, i) => <React.Fragment key={p.label}><circle cx={p.x} cy={p.y} r={8} className="fill-accent-foreground" /><text x={p.x} y={p.y - 18} textAnchor="middle" className={cn("fill-foreground font-semibold", mid)}>{p.value}</text>{(!big || f.points.length < 5 || i === last || (i % 2 === 0 && i < last - 1)) && <text x={p.x} y={f.labelsAt} textAnchor="middle" className={cn(p.now ? "fill-accent-foreground font-semibold" : "fill-muted-foreground", small)}>{p.label}</text>}</React.Fragment>)}
        {[...strokes, ...(line ? [{ id: "now", by: "", color, path: line, wide: tool === "wide" }] : [])].map((s) => <path key={s.id} d={f.place(s.path)} fill="none" strokeWidth={s.wide ? 22 : 5} strokeOpacity={s.wide ? 0.3 : undefined} strokeLinecap="round" strokeLinejoin="round" className={STROKE[s.color]} />)}
        {words.map((w) => { const [x, y] = f.place(`${w.at[0]} ${w.at[1]}`).split(" "); return <text key={w.id} x={x} y={y} className={cn("font-semibold", WORDS[w.color], big ? "text-[27px]" : "text-2xl")}>{w.text}</text> })}
      </svg>
      {pointers.map((p) => <Pointer key={p.name} pointer={p} at={f.fromBoard(p.at, ...room)} small={big} />)}
      {typing && <input autoFocus aria-label="Words on the board" style={{ left: typing.left, top: typing.top - 20 }} className={cn("absolute h-10 w-50 rounded-full border border-input bg-card px-3.5 text-base", RING)} onBlur={() => setTyping(null)} onKeyDown={(e) => { if (e.key === "Escape") setTyping(null); if (e.key === "Enter") { const text = e.currentTarget.value.trim(); if (text) onWrite({ color, at: typing.at, text }); setTyping(null) } }} />}
    </div>
  )
}
function Pointer({ pointer: p, at, small }: { pointer: BoardPointer; at: { left: number; top: number }; small?: boolean }) {
  const ref = useLoop<HTMLSpanElement>([{ transform: "none" }, { transform: "translate(-26px,-22px)" }, { transform: "none" }], 5000)
  return <span ref={ref} aria-hidden="true" className="pointer-events-none absolute flex items-start" style={at}><Icon icon={PointerIcon} size={small ? 26 : 28} strokeWidth={2} className={POINT[p.color].mark} /><span className={cn("rounded-full px-2.5 py-0.75 text-[13px]/4.5 font-semibold text-primary-foreground", POINT[p.color].name, small ? "mt-4.5" : "mt-5")}>{p.name}</span></span>
}
const NAME = "absolute flex items-center rounded-full bg-stage text-[13px]/4.5 font-semibold text-primary-foreground"

function Large({ side = "clinician", person, self, warning, seconds, media, onMediaChange, caption, onBack, onLeave, board, strokes, words, pointers, onDraw, onWrite, onPoint, onUndo, onClearMine, onAddPicture, onChangeBoard, view = "board", onViewChange, helper, shared, agreed, onAgreedChange, onAddAgreed, agreedDetail, sendDetail, onSaveBoard }: CallBoardScreenProps) {
  const [tool, setTool] = React.useState<Tool>("blue"), mine = side === "clinician", tools = (t: Tool) => ({ "aria-pressed": tool === t, onClick: () => setTool(t), className: tool === t ? "bg-muted text-foreground" : undefined })
  return (
    <div className="@container flex h-svh min-h-[780px] flex-col @max-[1240px]/main:h-auto bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-3.5 pb-3"><div className="flex items-center gap-3"><IconButton icon={ChevronLeftIcon} label="Back to video visits" onClick={onBack} /><h1 className="text-xl/6.5 font-semibold">{person.fullName ?? person.name}</h1><span className="flex items-center gap-2 text-muted-foreground tabular-nums"><LiveDot />{callTime(seconds)}</span>{warning && <span className="font-semibold text-destructive">{warning}</span>}</div><Segmented aria-label="View" value={view} onValueChange={onViewChange} options={[{ value: "faces", label: "Faces" }, { value: "board", label: "Board" }, { value: "note", label: "Note" }]} className="w-84" /></header>
      <main className="grid min-h-0 flex-1 grid-cols-[200px_minmax(0,1fr)] gap-4 px-5 pb-4 @max-[1240px]/main:grid-rows-[640px_auto] @min-[1240px]:grid-cols-[232px_minmax(0,1fr)_322px]">
        <section aria-label="People" className="flex min-w-0 flex-col gap-3 @max-[1240px]:row-span-2"><div className="relative h-43 shrink-0 overflow-hidden rounded-[24px]"><Feed person={person} width={150} office={!mine} className="absolute inset-0" /><span className={cn(NAME, "bottom-2.5 left-2.5 h-7 px-3")}>{person.name}</span></div><div className="relative h-43 shrink-0 overflow-hidden rounded-[24px]"><SelfView self={self} on={media.camera} width="100%" height={172} ring="outline-transparent" className="rounded-[24px]" /><span className={cn(NAME, "bottom-2.5 left-2.5 h-7 px-3")}>You</span></div>
          {helper && <div className="flex items-center gap-3 rounded-[24px] bg-green-surface px-3.5 py-3"><HueIcon icon={LanguageIcon} hue="green" size={40} iconSize={20} /><span className="min-w-0 flex-1"><b className="font-semibold">{helper.name}</b><br /><span className="text-[13px]/4.5">{helper.detail}</span></span></div>}
          {shared && <div className="mt-auto rounded-[24px] bg-accent px-4 py-3.5"><b className="font-semibold text-accent-foreground">{shared.title}</b><p className="mt-0.5 text-[13px]/4.5">{shared.detail}</p></div>}</section>
        <section aria-label="Shared board" className="flex min-h-0 min-w-0 flex-col rounded-[28px] border border-border bg-card px-6 pt-5 pb-3.5">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{board.title}</h2><p className="text-muted-foreground">{board.detail}</p></div>{mine && <Button variant="secondary" onClick={onChangeBoard}><Icon icon={ChartLineIcon} size={20} />Show something else</Button>}</div>
          <Board {...{ board, strokes, words, pointers, onDraw, onWrite, onPoint }} tool={tool} width={860} height={590} className="mt-2 min-h-0 flex-1" />
          <div className="mt-2 flex justify-center"><div role="toolbar" aria-label="Drawing tools" className="flex flex-wrap items-center justify-center gap-1 rounded-[30px] border border-border bg-card p-1.75"><IconButton icon={PointerIcon} label="Point" {...tools("point")} />{(["rose", "blue", "green"] as const).map((c) => <Press key={c} aria-label={INK_NAMES[c]} {...tools(c)} className={cn("flex size-11 cursor-pointer items-center justify-center rounded-full", RING, tool === c && "bg-muted")}><span className={cn("size-6 rounded-full", { rose: "bg-rose", blue: "bg-primary", green: "bg-green" }[c])} /></Press>)}<IconButton icon={HighlighterIcon} label="Highlight" {...tools("wide")} /><IconButton icon={TypeIcon} label="Write words" {...tools("words")} /><IconButton icon={ImageAddIcon} label="Add a picture" onClick={onAddPicture} /><span aria-hidden="true" className="mx-1 h-6.5 w-px bg-border-strong" /><PillButton onClick={onUndo}><Icon icon={UndoIcon} />Undo</PillButton><PillButton onClick={onClearMine}>Clear mine</PillButton></div></div>
        </section>
        <Card aria-label="What we agreed" className="gap-0 overflow-y-auto px-5 py-4.5"><h2 className="text-lg/6 font-semibold">What we agreed</h2><p className="mb-2 text-muted-foreground">{agreedDetail}</p>
          {agreed.map((a) => mine ? <label key={a.id} className="flex min-h-14.75 cursor-pointer items-center gap-3 border-t border-border"><Tick on={a.on} onChange={(on) => onAgreedChange(a, on)} /><Agreed item={a} /></label> : a.on && <div key={a.id} className="flex min-h-14.75 items-center gap-3 border-t border-border"><Agreed item={a} /></div>)}
          {mine && <form method="post" className="mt-3 mb-4" onSubmit={(e) => { e.preventDefault(); const box = e.currentTarget.elements[0] as HTMLInputElement, text = box.value.trim(); if (text) { onAddAgreed(text); box.value = "" } }}><input aria-label="Add something" placeholder="Add something" className={cn("h-11 w-full rounded-full border border-input bg-card px-4 text-sm pointer-coarse:text-base placeholder:text-muted-foreground", RING)} /></form>}
          {mine && <div aria-live="polite" className="mt-auto rounded-[24px] bg-background px-4 py-3.5"><b className="font-semibold">{toSend(agreed)}</b><p className="text-[13px]/4.5 text-muted-foreground">{sendDetail}</p></div>}</Card>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4.5"><div className="flex items-center gap-2"><CallControls media={media} onMediaChange={onMediaChange} /></div><Caption media={media} caption={caption} className="min-w-0 flex-1 text-center text-[17px]/6 font-medium @max-[1240px]:order-first @max-[1240px]:basis-full" /><div className="flex items-center gap-2"><PillButton agentConfirm="Saves the board to the record" onClick={onSaveBoard} className="h-13 bg-muted text-foreground hover:bg-border">Save the board</PillButton><LeaveButton onLeave={onLeave} /></div></footer>
    </div>
  )
}
const Agreed = ({ item }: { item: Agreement }) => <span className="min-w-0 flex-1"><b className="font-semibold">{item.text}</b>{item.detail && <><br /><span className="text-[13px]/4.5 text-muted-foreground">{item.detail}</span></>}</span>
/** A round check. What is ticked goes to the patient, so only a person ticks it. */
function Tick({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return <input type="checkbox" checked={on} data-agent-confirm="Changes what the patient receives" onChange={(e) => onChange(e.target.checked)} className={cn("inline-grid size-6 shrink-0 cursor-pointer appearance-none place-content-center rounded-full border-[1.5px] border-input bg-card checked:border-primary checked:bg-primary checked:before:h-1.25 checked:before:w-2.5 checked:before:-translate-y-px checked:before:-rotate-45 checked:before:border-b-2 checked:before:border-l-2 checked:before:border-primary-foreground checked:before:content-['']", RING)} />
}

function Phone({ side = "clinician", person, self, warning, media, onMediaChange, onLeave, board, agreed, ...ink }: CallBoardScreenProps) {
  const mine = side === "clinician", list = agreed.filter((a) => a.on)
  return (
    <div className="flex h-svh min-h-160 flex-col bg-background text-base/5.5 text-foreground">
      <div className={cn("flex shrink-0 gap-2 px-4 pt-[calc(var(--top)+7px)] pb-3", TOP)}>{[person, self].map((p, i) => <div key={p.id} className="relative h-32 min-w-0 flex-1 overflow-hidden rounded-[24px]">{i ? media.camera ? <Feed person={{ ...p, name: "You" }} width={112} office={mine} still className="absolute inset-0" /> : <SelfView self={p} on={false} width="100%" height={128} ring="outline-transparent" /> : <Feed person={{ ...p, drawing: p.drawing ?? (mine ? undefined : DOCTOR) }} width={112} office={!mine} className="absolute inset-0" />}<span className={cn(NAME, "bottom-2 left-2 px-2.5 py-1")}>{i ? "You" : p.name}</span></div>)}</div>
      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 *:shrink-0">
        {warning && <p className="font-semibold text-destructive">{warning}</p>}
        <section aria-label="Shared board" className="rounded-[24px] border border-border bg-card px-3.5 pt-3.5 pb-2"><h1 className="text-lg/6 font-semibold">{board.title}</h1><Board board={board} strokes={ink.strokes} words={ink.words} pointers={ink.pointers} onDraw={ink.onDraw} onWrite={ink.onWrite} onPoint={ink.onPoint} tool="rose" big width={620} height={540} className="mt-1.5 h-75 @max-[350px]/main:h-62 @min-[560px]/main:h-110" /></section>
        {list.length > 0 && <section aria-label="What you agreed" className="rounded-[24px] bg-accent px-4.5 py-3.5"><b className="font-semibold text-accent-foreground">What you agreed</b><ul className="mt-1 flex flex-col gap-1">{list.map((a) => <li key={a.id}>{a.text}{a.detail && <span className="text-muted-foreground">{`, ${a.detail.charAt(0).toLowerCase()}${a.detail.slice(1)}`}</span>}</li>)}</ul></section>}
      </main>
      <div className={cn("flex shrink-0 items-center justify-between px-5 pt-3 @min-[560px]/main:justify-center @min-[560px]/main:gap-5 pb-[max(16px,calc(var(--bottom)+2px))]", BOTTOM)}><CallControls media={media} onMediaChange={onMediaChange} size={THUMB} /><LeaveButton onLeave={onLeave} size={THUMB} /></div>
    </div>
  )
}

export { CallBoardScreen, type CallBoardScreenProps }
export type { Agreement, BoardPointer, BoardReadings, BoardStroke, BoardWords } from "../../shared/main/call"
