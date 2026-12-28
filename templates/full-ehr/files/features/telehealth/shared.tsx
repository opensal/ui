"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { Button } from "@/components/opensal/ui/button"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { Line, Shared } from "@/data/tele"

/** What both sides see. Only the clinician can change it: the patient's page leaves `onChange` out. */
export function SharedView({ shared, onChange, onStop }: { shared: Shared; onChange?: (s: Shared) => void; onStop?: () => void }) {
  return <div className={cn("absolute inset-0 flex flex-col gap-3.5 rounded-[28px] border border-border bg-card px-4 py-3.5 sm:px-5.5 sm:py-4.5", onStop && "pr-30 sm:pr-45")}><div className="flex items-center justify-between gap-2.5"><b className="min-w-0 flex-1 truncate text-lg/6 font-semibold">{shared.kind === "drawing" ? "Drawing" : shared.title}</b>{onStop && <Button variant="secondary" onClick={onStop}>Stop sharing</Button>}</div>{shared.kind === "chart" ? <Bars bars={shared.bars} /> : shared.kind === "drawing" ? <Drawing lines={shared.lines} onChange={onChange && ((lines) => onChange({ kind: "drawing", lines }))} /> : <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto rounded-[16px] bg-background px-6 py-5 text-base/6">{shared.words.map((w) => <p key={w}>{w}</p>)}</div>}</div>
}
function Bars({ bars }: { bars: { label: string; value: number }[] }) {
  const top = Math.max(...bars.map((b) => b.value), 1)
  return <ol className="flex min-h-0 flex-1 items-stretch gap-3 sm:gap-4">{bars.map((b, i) => <li key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 sm:gap-2"><span className="flex min-h-0 w-full flex-1 flex-col items-center justify-end"><b className="font-semibold tabular-nums">{b.value}</b><span aria-hidden="true" className="w-full max-w-21 rounded-t-[10px] rounded-b-[4px] bg-primary" style={{ height: `${Math.max(2, (b.value / top) * 84)}%` }} /></span><span className="max-w-full truncate text-[13px]/4.5 text-muted-foreground">{b.label}</span></li>)}</ol>
}
function Drawing({ lines, onChange }: { lines: Line[]; onChange?: (lines: Line[]) => void }) {
  const [now, setNow] = React.useState<[number, number][]>([]), [tool, setTool] = React.useState<"pen" | "marker">("pen"), [own, setOwn] = React.useState(lines), box = React.useRef<SVGSVGElement>(null)
  React.useEffect(() => setOwn(lines), [lines])
  const at = (e: React.PointerEvent): [number, number] => { const m = box.current?.getScreenCTM()?.inverse(), p = m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m) : { x: 0, y: 0 }; return [Math.round(p.x), Math.round(p.y)] }, path = (p: [number, number][]) => (p.length < 2 ? `M${p[0].join(" ")}L${p[0][0] + 1} ${p[0][1]}` : `M${p.map((x) => x.join(" ")).join("L")}`), put = (next: Line[]) => { setOwn(next); onChange?.(next) }
  const end = () => { if (now.length) put([...own, { d: path(now), marker: tool === "marker" }].slice(-200)); setNow([]) }
  return <><svg ref={box} viewBox="0 0 600 300" role="img" aria-label={`A drawing with ${own.length} lines`} className={cn("min-h-0 w-full flex-1 rounded-[16px] bg-background", onChange && "cursor-crosshair touch-none")} {...(onChange && { onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); setNow([at(e)]) }, onPointerMove: (e) => { if (now.length && now.length < 1500) setNow([...now, at(e)]) }, onPointerUp: end, onPointerCancel: end })}><path d="M250 250c0-30-40-50-40-105a92 92 0 0 1 184 0c0 26 12 34 18 48c3 8-14 10-14 18c0 26-6 30-42 30v14" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="stroke-border-strong" />{[...own, ...(now.length ? [{ d: path(now), marker: tool === "marker" }] : [])].map((l, i) => <path key={i} d={l.d} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={l.marker ? 14 : 5} className={l.marker ? "stroke-amber opacity-60" : "stroke-rose-solid"} />)}</svg>{onChange && <div className="flex flex-wrap gap-2"><Segmented aria-label="Drawing tool" value={tool} onValueChange={setTool} options={[{ value: "pen", label: "Pen" }, { value: "marker", label: "Marker" }]} /><Button variant="secondary" disabled={!own.length} onClick={() => put(own.slice(0, -1))}>Undo</Button><Button variant="secondary" disabled={!own.length} onClick={() => put([])}>Clear</Button></div>}</>
}
