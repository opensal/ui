"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import type { Picture as Drawing, PictureShape } from "../../shared/art/picture"
import type { IconShape } from "../../shared/icons"
import { ChevronLeftIcon } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { INK_HEIGHT, INK_WIDTH, toInk, useInk } from "../../shared/main/ink"
import { linePath, trendPoints } from "../../shared/main/trend"
import { change, columns } from "../../shared/chart"
import { useReadout } from "../charts/chart-readout"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

const HUES: Record<Hue, { bg: string; surface: string; soft: string; solid: string; text: string }> = {
  blue: { bg: "bg-blue", surface: "bg-blue-surface", soft: "bg-blue-soft", solid: "bg-blue-solid", text: "text-blue-foreground" },
  violet: { bg: "bg-violet", surface: "bg-violet-surface", soft: "bg-violet-soft", solid: "bg-violet-solid", text: "text-violet-foreground" },
  green: { bg: "bg-green", surface: "bg-green-surface", soft: "bg-green-soft", solid: "bg-green-solid", text: "text-green-foreground" },
  amber: { bg: "bg-amber", surface: "bg-amber-surface", soft: "bg-amber-soft", solid: "bg-amber-solid", text: "text-amber-foreground" },
  teal: { bg: "bg-teal", surface: "bg-teal-surface", soft: "bg-teal-soft", solid: "bg-teal-solid", text: "text-teal-foreground" },
  rose: { bg: "bg-rose", surface: "bg-rose-surface", soft: "bg-rose-soft", solid: "bg-rose-solid", text: "text-rose-foreground" },
  coral: { bg: "bg-coral", surface: "bg-coral-surface", soft: "bg-coral-soft", solid: "bg-coral-solid", text: "text-coral-foreground" },
}

/** Something that comes in, once. It is simply there when less motion is asked for. */
const RISE = "transition duration-500 ease-out starting:translate-y-2.5 starting:opacity-0 motion-reduce:transition-none"
const POP = "transition duration-300 ease-out starting:scale-75 starting:opacity-0 motion-reduce:transition-none"
const RING = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
/** A finger gets 44 pixels, whatever the drawing is. */
const TOUCH = "relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1"

/**
 * True when the screen itself has room for its large layout, wherever it sits: beside a sidebar, in a panel, on a phone.
 * Put `ref` on the outermost element.
 */
function useWide(from = 768) {
  const ref = React.useRef<HTMLDivElement>(null), [wide, setWide] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const look = () => setWide(el.clientWidth >= from)
    look()
    const watch = new ResizeObserver(look); watch.observe(el)
    return () => watch.disconnect()
  }, [from])
  return [ref, wide] as const
}

/** How wide something is, kept up to date. */
function useRoom<T extends HTMLElement = HTMLDivElement>(start: number) {
  const ref = React.useRef<T>(null), [width, setWidth] = React.useState(start)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const look = () => setWidth(el.clientWidth)
    look()
    const watch = new ResizeObserver(look); watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return [ref, width] as const
}

/** Room a phone needs around its notch and its home bar. An app that knows better sets `--inset-top` and `--inset-bottom`. */
const TOP = "[--top:var(--inset-top,env(safe-area-inset-top,0px))]", BOTTOM = "[--bottom:var(--inset-bottom,env(safe-area-inset-bottom,0px))]"

/** Moves something for as long as it is on screen, unless less motion is asked for. */
function useLoop<T extends Element>(frames: Keyframe[], ms: number, on = true) {
  const ref = React.useRef<T>(null), key = JSON.stringify(frames)
  React.useEffect(() => {
    const el = ref.current
    if (!on || !el?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const a = el.animate(JSON.parse(key) as Keyframe[], { duration: ms, iterations: Infinity, easing: "ease-in-out" })
    return () => a.cancel()
  }, [key, ms, on])
  return ref
}

const ink = (name: string | undefined) => (name ? `var(--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/([a-z])(\d)/, "$1-$2")})` : "none")
function Shape({ s }: { s: PictureShape }) {
  const look = { fill: ink(s.fill), ...(s.stroke && { stroke: ink(s.stroke), strokeWidth: s.w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeDasharray: s.dash }), opacity: s.o, transform: s.t }
  if (s.c) return <circle cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...look} />
  if (s.e) return <ellipse cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} {...look} />
  if (s.r) return <rect x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4]} {...look} />
  return <path d={s.d} {...look} />
}
/** How a layer moves, by its name in the drawing. */
const MOVES: Record<string, { ms: number; frames: Keyframe[]; origin?: string }> = {
  eyes: { ms: 4400, origin: "60px 58px", frames: [{ transform: "none", offset: 0 }, { transform: "none", offset: 0.94 }, { transform: "scaleY(.1)", offset: 0.97 }, { transform: "none", offset: 1 }] },
  needle: { ms: 4000, frames: [{ transform: "translate(-26px, 13px)", offset: 0 }, { transform: "none", offset: 0.4 }, { transform: "none", offset: 0.7 }, { transform: "translate(-26px, 13px)", offset: 1 }] },
}
function Layer({ layer }: { layer: Drawing["layers"][number] }) {
  const move = MOVES[layer.move ?? ""], ref = useLoop<SVGGElement>(move?.frames ?? [], move?.ms ?? 1000, !!move)
  return <g ref={ref} style={move?.origin ? { transformOrigin: move.origin } : undefined}>{layer.shapes.map((s, i) => <Shape key={i} s={s} />)}</g>
}
/** Draws a picture from `shared/art` in the theme's colors. `fill` covers the space and cuts off the rest. */
function Picture({ picture, fill, label, className, ...props }: Omit<React.ComponentProps<"svg">, "fill"> & { picture: Drawing; fill?: boolean; /** Say what it shows when the words around it don't. */ label?: string }) {
  return <svg viewBox={`0 0 ${picture.width} ${picture.height}`} preserveAspectRatio={fill ? "xMidYMid slice" : undefined} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} {...props} className={cn("block shrink-0 overflow-visible", fill && "absolute inset-0 size-full overflow-hidden", className)}>{picture.layers.map((l, i) => <Layer key={i} layer={l} />)}</svg>
}
/** A round picture of a person, cut at the shoulders. Pass `photo` when your app has one. */
function Face({ picture, photo, size = 44, className }: { picture: Drawing; photo?: React.ReactNode; size?: number; className?: string }) {
  return <span aria-hidden="true" className={cn("flex shrink-0 items-end justify-center overflow-hidden rounded-full bg-blue-soft", className)} style={{ width: size, height: size }}>{photo ?? <Picture picture={picture} width={size * 0.88} height={(size * 0.88 * picture.height) / picture.width} />}</span>
}

/** A round tinted spot with an icon in it. */
function HueIcon({ icon, hue, size = 44, iconSize = 22, className }: { icon: IconShape; hue: Hue; size?: number; iconSize?: number; className?: string }) {
  return <span className={cn("flex shrink-0 items-center justify-center rounded-full", HUES[hue].surface, HUES[hue].text, className)} style={{ width: size, height: size }}><Icon icon={icon} size={iconSize} /></span>
}
function Initials({ children, hue = "blue", size = 40, className }: { children: string; hue?: Hue; size?: number; className?: string }) {
  return <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold", size < 50 ? "text-[13px]" : "text-lg", HUES[hue].surface, HUES[hue].text, className)} style={{ width: size, height: size }}>{children}</span>
}

type PressProps = Omit<React.ComponentProps<"button">, "onClick"> & {
  onClick?: (event: React.MouseEvent<HTMLElement>) => unknown
  /** What pressing this does, in one sentence. An agent has to show it to a person and get a yes. */
  agentConfirm?: string
  /** For a choice only a person may make. An agent can never press it. */
  personOnly?: boolean
}
/** A button with no look of its own. */
function Press({ onClick, agentConfirm, personOnly, ...props }: PressProps) {
  return (
    <ButtonPrimitive type="button" {...props} data-agent-confirm={personOnly ? "Only a person can do this" : agentConfirm} data-person-only={personOnly ? "" : undefined}
      onClick={(event: React.MouseEvent<HTMLElement>, details?: { source?: string }) => { if (personOnly && details?.source === "agent") return; return onClick?.(event) }} />
  )
}

type PillButtonProps = PressProps & { /** Which one is on. Leave it out for a button that does something. */ on?: boolean }
/** A quiet pill for a row of views, filters or tools. */
function PillButton({ on, className, ...props }: PillButtonProps) {
  return <Press aria-pressed={on} {...props} className={cn(pillLook(on), className)} />
}
const pillLook = (on?: boolean) => cn("inline-flex h-10 cursor-pointer items-center justify-center gap-1.75 rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground no-underline hover:bg-muted hover:text-foreground", TOUCH, RING, on && "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground")
/** The same pill as a link, for the parts of a record. */
function PillLink({ current, className, ...props }: React.ComponentProps<"a"> & { current?: boolean }) {
  return <a aria-current={current ? "page" : undefined} {...props} className={cn(pillLook(current), className)} />
}
/** A round button with only an icon. Its name has to say what it does. */
function IconButton({ icon, label, size = 20, className, ...props }: Omit<PressProps, "children"> & { icon: IconShape; label: string; size?: number }) {
  return <Press aria-label={label} title={label} {...props} className={cn("inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-status-draft hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", TOUCH, RING, className)}><Icon icon={icon} size={size} /></Press>
}

/** A number that matters, with its unit small beside it. */
function BigNumber({ children, unit, className, unitClassName }: { children: React.ReactNode; unit?: React.ReactNode; className?: string; unitClassName?: string }) {
  const look = cn("text-[34px]/9.5 font-bold tracking-[-1px] whitespace-nowrap tabular-nums", className)
  return unit ? <span className="whitespace-nowrap"><span className={look}>{children}</span><span className={cn("text-[13px]/4.5", unitClassName)}> {unit}</span></span> : <span className={look}>{children}</span>
}
/** A small line with a dot on the newest value. Say what it shows in the words around it. With `labels` each value can be read. */
function TrendLine({ values, labels, unit = "", width, height, className }: { values: readonly number[]; /** When each value was taken: "Mon". */ labels?: readonly string[]; unit?: string; width: number; height: number; className?: string }) {
  const p = trendPoints(values, width, height), [x, y] = p[p.length - 1], areas = columns(p.map((v) => v[0]), height, width), { active, area, readout } = useReadout(labels ? p.length : 0, { keys: false })
  if (labels) return <div {...area} aria-hidden="true" className={cn("shrink-0", className)}><svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block h-auto max-w-full overflow-visible stroke-current"><path d={linePath(p)} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /><circle cx={p[active ?? p.length - 1][0]} cy={p[active ?? p.length - 1][1]} r={5} fill="currentColor" stroke="none" {...(active !== null && { "data-anchor": "dot" })} />{areas.map((a, i) => <rect key={i} data-reading={i} {...a} fill="transparent" stroke="none" />)}</svg>{active !== null && readout({ label: labels[active] ?? "", rows: [{ value: String(values[active]), name: unit }], note: active ? change(values[active], values[active - 1], labels[active - 1] ?? "") : undefined })}</div>
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className={cn("block shrink-0 stroke-current", className)}><path d={linePath(p)} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /><circle cx={x} cy={y} r={5} fill="currentColor" stroke="none" /></svg>
}

/** The top of a phone layout: the way back, who or what it is, and one or two actions. */
function PhoneTop({ title, detail, onBack, actions, className }: { title: string; detail?: React.ReactNode; onBack?: () => void; actions?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("flex shrink-0 items-center gap-1.5 pt-[calc(var(--top)+5px)] pr-4 pb-2.5", onBack ? "pl-2" : "pl-4", TOP, className)}>
      {onBack && <IconButton icon={ChevronLeftIcon} size={24} label="Back" onClick={onBack} className="size-11 text-accent-foreground" />}
      <div className="min-w-0 flex-1"><h1 className="text-xl/6.5 font-semibold">{title}</h1>{detail && <p className="text-[13px]/4.5 text-muted-foreground">{detail}</p>}</div>
      {actions}
    </header>
  )
}
/** Actions that stay in view at the bottom of a phone. */
function PhoneFoot({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("sticky bottom-0 z-10 flex shrink-0 gap-2.5 border-t border-border bg-card px-4 pt-3 pb-[max(16px,var(--bottom))]", BOTTOM, className)} />
}

type InkPadProps = {
  /** The line so far, as an SVG path. Empty when nothing is drawn. */
  value: string
  onValueChange: (path: string) => void
  label: string
  /** What to show before the first stroke. */
  hint?: string
  hintClassName?: string
  className?: string
  strokeWidth?: number
  children?: React.ReactNode
}
/** Room to draw a signature. It never starts with one in it, and an agent can't draw on it. */
function InkPad({ value, onValueChange, label, hint, hintClassName, className, strokeWidth = 5, children }: InkPadProps) {
  const pen = useInk(onValueChange, value), at = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); return toInk(e.clientX - b.left, e.clientY - b.top, b.width, b.height) }
  return (
    <div role="img" aria-label={value ? `${label}, drawn` : `${label}, empty`} data-person-only="" className={cn("relative cursor-crosshair touch-none select-none", className)}
      onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); pen.down(at(e)) }} onPointerMove={(e) => pen.move(at(e))} onPointerUp={pen.up} onPointerCancel={pen.up}>
      {children}<Ink value={value} strokeWidth={strokeWidth} className="pointer-events-none absolute inset-0 size-full" />
      {!value && hint && <span className={cn("pointer-events-none absolute text-muted-foreground", hintClassName)}>{hint}</span>}
    </div>
  )
}
/** A line that was drawn. It takes the color of the text around it. */
function Ink({ value, strokeWidth = 5, className, label }: { value: string; strokeWidth?: number; className?: string; label?: string }) {
  return <svg viewBox={`0 0 ${INK_WIDTH} ${INK_HEIGHT}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} className={cn("block", className)}>{value && <path d={value} fill="none" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className="stroke-current" />}</svg>
}

/** Calls you once a second while `running`. */
function useSeconds(running: boolean, run: () => void) {
  const latest = React.useRef(run)
  React.useEffect(() => { latest.current = run })
  React.useEffect(() => { if (!running) return; const t = setInterval(() => latest.current(), 1000); return () => clearInterval(t) }, [running])
}

export { BigNumber, BOTTOM, Face, HueIcon, HUES, IconButton, Initials, Ink, InkPad, PhoneFoot, PhoneTop, Picture, PillButton, PillLink, POP, Press, RING, RISE, TOP, TOUCH, TrendLine, useLoop, useRoom, useSeconds, useWide, type PillButtonProps, type PressProps }
export type { Hue }
