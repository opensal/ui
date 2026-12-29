// Light or dark, and the typeface. public/theme.js sets both before the page is drawn, so nothing flashes.
import * as React from "react"

const root = () => document.documentElement
const watch = (changed: () => void) => { const see = new MutationObserver(changed); see.observe(root(), { attributeFilter: ["class", "data-typeface"] }); return () => see.disconnect() }
export const useDark = () => React.useSyncExternalStore(watch, () => root().classList.contains("dark"), () => false)
const keep = (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* It just won't be remembered. */ } }
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || root().dataset.motion === "still"

/** Makes a change that opens as a circle from the button that was pressed. */
export async function reveal(change: () => void, from?: HTMLElement) {
  if (calm() || !document.startViewTransition) return change()
  if (from) root().classList.add("circle")
  const t = document.startViewTransition(change)
  try {
    await t.ready
    if (from) { const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); root().animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 700, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" }) }
    await t.finished
  } catch { /* Another change came first. */ } finally { root().classList.remove("circle") }
}
export const setDark = (dark: boolean, from?: HTMLElement) => { keep("theme", dark ? "dark" : "light"); return reveal(() => root().classList.toggle("dark", dark), from) }
export const setTypeface = (id: string) => { root().dataset.typeface = id; keep("typeface", id) }
