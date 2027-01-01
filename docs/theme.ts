// Light or dark, and the typeface. public/theme.js sets both before the page is drawn, so nothing flashes.
import * as React from "react"
import { FIRST_LOOK, type Look, readLook } from "@/components/opensal/shared/look"

const root = () => document.documentElement
const watch = (changed: () => void) => { const see = new MutationObserver(changed); see.observe(root(), { attributeFilter: ["class", "data-typeface", "data-theme", "data-shape", "data-pm"] }); return () => see.disconnect() }
export const useDark = () => React.useSyncExternalStore(watch, () => root().classList.contains("dark"), () => false)
const keep = (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* It just won't be remembered. */ } }
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || root().dataset.motion === "still"

/** npm, pnpm, yarn or bun: one choice for every command on the site. */
export type Pm = "npm" | "pnpm" | "yarn" | "bun"
export const PMS: Pm[] = ["npm", "pnpm", "yarn", "bun"]
export const usePm = () => React.useSyncExternalStore(watch, () => (root().dataset.pm as Pm | undefined) ?? "npm", (): Pm => "npm")
export const setPm = (pm: Pm) => { if (pm === "npm") delete root().dataset.pm; else root().dataset.pm = pm; keep("pm", pm) }
const RUN: Record<Pm, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }
/** A command written for npm, the way another one says it. */
export const forPm = (text: string, pm: Pm) => (pm === "npm" ? text : text.replace(/^npx (?:-y )?/gm, `${RUN[pm]} `).replace(/^npm install (?=\S)/gm, `${pm} add `).replace(/^npm run /gm, pm === "bun" ? "bun run " : `${pm} `))

/** While the page is changing, the browser shows a picture of it, and a press lands on that instead of on a button. An open panel would take it for a press outside and close. So the press ends the change, and then goes to what is under it. */
let changing: ViewTransition | undefined, held = false
if (typeof window !== "undefined") {
  // These are here from the start, so they hear a press before any panel does.
  addEventListener("pointerdown", (e) => { held = !!changing && e.target === root() && e.button === 0; if (held) { e.stopImmediatePropagation(); changing?.skipTransition() } }, true)
  for (const type of ["mousedown", "mouseup"] as const) addEventListener(type, (e) => { if (held) { e.stopImmediatePropagation(); e.preventDefault() } }, true)
  addEventListener("click", (e) => {
    if (!held) return
    held = false; e.stopImmediatePropagation(); e.preventDefault()
    const { clientX: x, clientY: y } = e
    requestAnimationFrame(() => document.elementFromPoint(x, y)?.closest<HTMLElement>("button, a[href], label")?.click())
  }, true)
}

/** Makes a change that opens as a circle from the button that was pressed. */
export async function reveal(change: () => void, from?: HTMLElement) {
  if (calm() || !document.startViewTransition) return change()
  if (from) root().classList.add("circle")
  const t = document.startViewTransition(change)
  changing = t; void t.finished.catch(() => undefined).then(() => { if (changing === t) changing = undefined })
  try {
    await t.ready
    if (from) { const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); root().animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 700, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" }) }
    await t.finished
  } catch { /* Another change came first. */ } finally { root().classList.remove("circle") }
}
export const setDark = (dark: boolean, from?: HTMLElement) => { keep("theme", dark ? "dark" : "light"); return reveal(() => root().classList.toggle("dark", dark), from) }
export const setTypeface = (id: string) => { root().dataset.typeface = id; keep("typeface", id) }

/** The look of the whole site, as the page has it now. */
const lookNow = (): string => { const { theme, typeface, shape } = root().dataset; return JSON.stringify({ theme: theme ?? "default", dark: root().classList.contains("dark"), shape, typeface }) }
export function useSiteLook(): Look { const now = React.useSyncExternalStore(watch, lookNow, () => JSON.stringify(FIRST_LOOK)); return React.useMemo(() => readLook(JSON.parse(now)) ?? FIRST_LOOK, [now]) }
export function setSiteLook(look: Look, from?: HTMLElement) {
  keep("theme", look.dark ? "dark" : "light"); keep("colors", look.theme); keep("typeface", look.typeface ?? "")
  return reveal(() => { const r = root(), set = (k: "theme" | "typeface" | "shape", v?: string) => { if (v) r.dataset[k] = v; else delete r.dataset[k] }; r.classList.toggle("dark", look.dark); set("theme", look.theme === "default" ? undefined : look.theme); set("typeface", look.typeface); set("shape", look.shape === "rounded" ? "rounded" : undefined) }, from)
}
