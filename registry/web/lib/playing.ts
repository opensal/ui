"use client"
// For parts that move by themselves. They stop for a hidden page, a pause button, and anyone who asked for less motion.
import * as React from "react"

const QUERY = "(prefers-reduced-motion: reduce)"
const isStill = () => matchMedia(QUERY).matches || document.documentElement.dataset.motion === "still"
function watch(changed: () => void) {
  const query = matchMedia(QUERY), page = new MutationObserver(changed)
  query.addEventListener("change", changed); page.observe(document.documentElement, { attributeFilter: ["data-motion"] })
  return () => { query.removeEventListener("change", changed); page.disconnect() }
}
/** True when nothing should move: the device asks for less motion, or the page has `data-motion="still"`. */
export const useStill = () => React.useSyncExternalStore(watch, isStill, () => false)

/** Calls `tick` with the milliseconds that passed, only while `ref` is on the screen and nothing holds it. */
export function usePlaying(ref: React.RefObject<HTMLElement | SVGElement | null>, held: boolean, tick: (ms: number) => void) {
  const still = useStill(), run = React.useRef(tick)
  React.useEffect(() => { run.current = tick })
  React.useEffect(() => {
    if (still || held || !ref.current) return
    let seen = false, frame = 0, last = 0
    // A frame can still arrive just after the part is gone.
    const step = (now: number) => { if (!ref.current) return; if (last) run.current(Math.min(now - last, 60)); last = now; frame = requestAnimationFrame(step) }
    const look = () => { const go = seen && !document.hidden; if (go && !frame) { last = 0; frame = requestAnimationFrame(step) } else if (!go && frame) { cancelAnimationFrame(frame); frame = 0 } }
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; look() }, { threshold: 0.15 })
    eye.observe(ref.current); document.addEventListener("visibilitychange", look)
    return () => { eye.disconnect(); document.removeEventListener("visibilitychange", look); cancelAnimationFrame(frame) }
  }, [ref, still, held])
}
