"use client"

import * as React from "react"

import { AdjustIcon, PauseIcon, PlayIcon } from "../../shared/app-icons"
import { CopyIcon } from "../../shared/icons"
import { choiceOf, CHOICES, FIRST_LOOK, type Look, lookSteps, readLook } from "../../shared/look"
import type { Shape } from "../../shared/shape"
import { THEMES, type ThemeId } from "../../shared/themes"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover"
import { Segmented } from "./segmented"
import { Sheet, SheetContent, SheetTrigger } from "./sheet"

const FACES = [{ id: "figtree", name: "Figtree" }, { id: "hanken-grotesk", name: "Hanken Grotesk" }, { id: "sn-pro", name: "SN Pro" }, { id: "geist", name: "Geist" }]
const MODES: { value: "light" | "dark"; label: string }[] = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], SHAPES: { value: Shape; label: string }[] = [{ value: "pill", label: "Pill" }, { value: "rounded", label: "Rounded" }]

/** A small picture of a theme: its ground, with its main color on it. */
function ThemeSwatch({ theme, dark = false, className }: { theme: ThemeId; dark?: boolean; className?: string }) {
  const { ground, main, edge } = THEMES[theme], i = dark ? 1 : 0
  return <span aria-hidden="true" className={cn("flex size-13 shrink-0 items-center justify-center rounded-full border", className)} style={{ background: ground[i], borderColor: edge[i] }}><span className="size-[42%] rounded-full" style={{ background: main[i] }} /></span>
}

type CustomizeProps = {
  look: Look
  /** Gets the button too, so a change can start from where it was pressed. */
  onLookChange: (look: Look, from?: HTMLElement) => void
  /** The typefaces to choose from. Leave it out for the kit's own, or give an empty list to take the choice away. */
  faces?: { id: string; name: string }[]
  /** What the copy button gives. Leave it out for the command that sets a project up this way, or give `null` to take the button away. */
  copy?: ((look: Look) => string) | null
  className?: string
}
/** Lets somebody choose the colors, light or dark, the shape and the typeface. The look is yours to apply and keep, or use `useLook`. */
function Customize({ look, onLookChange, faces = FACES, copy = lookSteps, className }: CustomizeProps) {
  const [said, setSaid] = React.useState(""), id = React.useId(), now = choiceOf(look), label = "mb-2 text-sm/5 font-semibold"
  React.useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(""), 2500); return () => clearTimeout(t) }, [said])
  const set = (change: Partial<Look>, from?: HTMLElement) => { setSaid(""); onLookChange({ ...look, ...change }, from) }
  return (
    <div className={cn("flex flex-col gap-4.5 text-sm", className)}>
      <div role="group" aria-labelledby={`${id}t`}><p id={`${id}t`} className={label}>Theme</p>
        <div className="grid grid-cols-4 gap-1">{CHOICES.map((c) => (
          <Button key={c.id} variant="ghost" shape="rounded" aria-pressed={now === c.id} onClick={(e: React.MouseEvent<HTMLElement>) => set({ theme: c.theme, dark: c.dark }, e.currentTarget)} className={cn("h-auto flex-col gap-2 rounded-[20px] px-0 py-2 text-sm/4.5 font-medium", now === c.id && "bg-muted font-semibold")}><ThemeSwatch theme={c.theme} dark={c.dark} />{c.name}</Button>
        ))}</div>
      </div>
      <div><p aria-hidden="true" className={label}>Appearance</p><Segmented size="lg" aria-label="Appearance" options={MODES} value={look.dark ? "dark" : "light"} onValueChange={(v) => set({ dark: v === "dark" })} /></div>
      <div><p aria-hidden="true" className={label}>Shape</p><Segmented size="lg" aria-label="Shape" options={SHAPES} value={look.shape} onValueChange={(shape) => set({ shape })} /></div>
      {faces.length > 0 && <div role="group" aria-labelledby={`${id}f`}><p id={`${id}f`} className={label}>Typeface</p>
        <div className="flex flex-wrap gap-1.5">{[{ id: undefined, name: "From the theme" }, ...faces].map((f) => {
          const on = look.typeface === f.id
          return <Button key={f.name} variant="ghost" shape="pill" aria-pressed={on} onClick={() => { const { typeface: _, ...rest } = look; setSaid(""); onLookChange(f.id ? { ...rest, typeface: f.id } : rest) }} style={f.id ? { fontFamily: `var(--typeface-${f.id})` } : undefined} className={cn("h-10 border border-border-strong px-3.5 text-sm font-medium", on && "border-ring bg-accent font-semibold text-accent-foreground hover:bg-accent")}>{f.name}</Button>
        })}</div>
      </div>}
      {copy && <Button size="lg" onClick={async () => { try { await navigator.clipboard.writeText(copy(look)); setSaid("Copied") } catch { setSaid("Couldn’t copy") } }}><Icon icon={CopyIcon} /><span aria-live="polite">{said || "Copy the theme"}</span></Button>}
    </div>
  )
}

const small = "(max-width: 639px)", watch = (changed: () => void) => { const m = matchMedia(small); m.addEventListener("change", changed); return () => m.removeEventListener("change", changed) }
/** The panel behind a button: beside it on a desktop, from the bottom on a phone. */
function CustomizeButton({ children = "Customize", variant = "secondary", buttonClassName, "aria-label": name, ...panel }: CustomizeProps & Pick<React.ComponentProps<typeof Button>, "variant" | "children" | "aria-label"> & { buttonClassName?: string }) {
  const phone = React.useSyncExternalStore(watch, () => matchMedia(small).matches, () => false), look = <><Icon icon={AdjustIcon} />{children}</>
  const reset = <Button variant="ghost" size="sm" onClick={() => panel.onLookChange(FIRST_LOOK)} className="text-accent-foreground">Reset</Button>
  if (phone) return <Sheet><SheetTrigger render={<Button variant={variant} className={buttonClassName} />} aria-label={name}>{look}</SheetTrigger><SheetContent title="Customize"><div className="-mb-3 flex justify-end">{reset}</div><Customize {...panel} /></SheetContent></Sheet>
  return <Popover><PopoverTrigger render={<Button variant={variant} className={buttonClassName} />} aria-label={name}>{look}</PopoverTrigger><PopoverContent align="end" className="max-h-(--available-height) w-87 gap-3.5 overflow-y-auto rounded-[28px] p-5"><div className="flex items-center justify-between"><PopoverTitle className="text-lg/6">Customize</PopoverTitle>{reset}</div><Customize {...panel} /></PopoverContent></Popover>
}

/** Shows every theme, one after the other, until it is pressed again. */
function ThemePreview({ look, onLookChange, every = 1700, className }: Pick<CustomizeProps, "look" | "onLookChange" | "className"> & { /** Milliseconds for each. */ every?: number }) {
  const [playing, setPlaying] = React.useState(false), now = React.useRef({ look, onLookChange }), at = CHOICES.findIndex((c) => c.id === choiceOf(look))
  React.useEffect(() => { now.current = { look, onLookChange } })
  React.useEffect(() => { if (!playing) return; const t = setInterval(() => { const { look: l, onLookChange: change } = now.current, next = CHOICES[(CHOICES.findIndex((c) => c.id === choiceOf(l)) + 1) % CHOICES.length]; change({ ...l, theme: next.theme, dark: next.dark }) }, every); return () => clearInterval(t) }, [playing, every])
  return (
    <Button variant="ghost" aria-pressed={playing} onClick={() => setPlaying(!playing)} className={cn("border border-border-strong bg-card pl-2.5", className)}>
      <span className="flex -space-x-3">{CHOICES.map((c) => <ThemeSwatch key={c.id} theme={c.theme} dark={c.dark} className="size-7" />)}</span><Icon icon={playing ? PauseIcon : PlayIcon} />{playing ? CHOICES[at].name : "Preview themes"}
    </Button>
  )
}

/** Puts a look on the page. The attributes are on the html element, so every part of the page follows. */
export function applyLook(look: Look) {
  const root = document.documentElement
  root.classList.toggle("dark", look.dark)
  if (look.theme === "default") delete root.dataset.theme; else root.dataset.theme = look.theme
  if (look.typeface) root.dataset.typeface = look.typeface; else delete root.dataset.typeface
}
/** Keeps the look of an app on this device, under one name, and puts it on the page. It holds nothing about anybody. */
function useLook(name = "look", first: Look = FIRST_LOOK): [Look, (look: Look) => void] {
  const [look, setLook] = React.useState(first), started = React.useRef(false)
  React.useEffect(() => { if (started.current) return; started.current = true; let kept: Look | null = null; try { kept = readLook(JSON.parse(localStorage.getItem(name) ?? "null")) } catch { /* Private windows have none. */ } if (kept) { setLook(kept); applyLook(kept) } }, [name])
  return [look, React.useCallback((next: Look) => { setLook(next); applyLook(next); try { localStorage.setItem(name, JSON.stringify(next)) } catch { /* It just won't be remembered. */ } }, [name])]
}

export { Customize, CustomizeButton, ThemePreview, ThemeSwatch, useLook, type CustomizeProps }
export { FIRST_LOOK, lookSteps, readLook, type Look } from "../../shared/look"
export type { ThemeId } from "../../shared/themes"
