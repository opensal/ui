import * as React from "react"
import { View, type ViewStyle } from "react-native"
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from "react-native-reanimated"

type Style = React.ComponentProps<typeof Animated.View>["style"]
type Turn = NonNullable<ViewStyle["transform"]>
const move = (...transform: { [k: string]: number | string }[]) => ({ transform: transform as unknown as Turn })

/** Movements that repeat. Each says something: a heartbeat, a place that is live, weather. */
const LOOPS = {
  halo: [2200, "ease-out", { "0%": { opacity: 0.5, ...move({ scale: 0.6 }) }, "80%": { opacity: 0, ...move({ scale: 1.9 }) }, "100%": { opacity: 0, ...move({ scale: 1.9 }) } }],
  ripple: [8000, "ease-out", { "0%": { opacity: 0, ...move({ scale: 0.02 }) }, "8%": { opacity: 0.75, ...move({ scale: 0.11 }) }, "100%": { opacity: 0, ...move({ scale: 1.15 }) } }],
  beat: [1600, "ease-in-out", { "0%": move({ scale: 1 }), "15%": move({ scale: 1.14 }), "30%": move({ scale: 0.98 }), "42%": move({ scale: 1.07 }), "60%": move({ scale: 1 }), "100%": move({ scale: 1 }) }],
  live: [1400, "ease-in-out", { "0%": { opacity: 1 }, "50%": { opacity: 0.25 }, "100%": { opacity: 1 } }],
  twinkle: [4000, "ease-in-out", { "0%": { opacity: 1 }, "50%": { opacity: 0.25 }, "100%": { opacity: 1 } }],
  cloud: [52000, "ease-in-out", { "0%": move({ translateX: -14 }), "50%": move({ translateX: 34 }), "100%": move({ translateX: -14 }) }],
  wave: [4000, "ease-in-out", { "0%": { opacity: 1, ...move({ translateX: 0 }) }, "50%": { opacity: 0.2, ...move({ translateX: 14 }) }, "100%": { opacity: 1, ...move({ translateX: 0 }) } }],
  pad: [7000, "ease-in-out", { "0%": move({ translateX: 0 }, { translateY: 0 }), "50%": move({ translateX: 4 }, { translateY: 3 }), "100%": move({ translateX: 0 }, { translateY: 0 }) }],
  scan: [2300, "ease-in-out", { "0%": move({ translateY: -100 }), "50%": move({ translateY: 200 }), "100%": move({ translateY: -100 }) }],
  frame: [2300, "ease-in-out", { "0%": move({ scale: 1 }), "50%": move({ scale: 0.975 }), "100%": move({ scale: 1 }) }],
  swell: [5000, "ease-in-out", { "0%": move({ scale: 1 }), "50%": move({ scale: 1.05 }), "100%": move({ scale: 1 }) }],
  settle: [3400, "ease-in-out", { "0%": move({ scaleX: 1 }, { scaleY: 1 }), "50%": move({ scaleX: 1.03 }, { scaleY: 0.96 }), "100%": move({ scaleX: 1 }, { scaleY: 1 }) }],
  blink: [4600, "linear", { "0%": move({ scaleY: 1 }), "94%": move({ scaleY: 1 }), "97%": move({ scaleY: 0.08 }), "100%": move({ scaleY: 1 }) }],
  nod: [4000, "ease-in-out", { "0%": move({ rotate: "0deg" }), "60%": move({ rotate: "0deg" }), "75%": move({ rotate: "2.5deg" }), "100%": move({ rotate: "0deg" }) }],
  sway: [2800, "ease-in-out", { "0%": move({ rotate: "0deg" }), "70%": move({ rotate: "0deg" }), "78%": move({ rotate: "-4deg" }), "86%": move({ rotate: "3deg" }), "93%": move({ rotate: "-1deg" }), "100%": move({ rotate: "0deg" }) }],
  wag: [1100, "ease-in-out", { "0%": move({ rotate: "-12deg" }), "50%": move({ rotate: "12deg" }), "100%": move({ rotate: "-12deg" }) }],
  bars: [1200, "ease-in-out", { "0%": move({ scaleY: 0.25 }), "50%": move({ scaleY: 1 }), "100%": move({ scaleY: 0.25 }) }],
  drizzle: [1100, "linear", { "0%": { opacity: 0, ...move({ translateY: -40 }) }, "40%": { opacity: 0.8, ...move({ translateY: 0 }) }, "100%": { opacity: 0, ...move({ translateY: 60 }) } }],
  rain: [1000, "linear", { "0%": { opacity: 0, ...move({ translateX: 6 }, { translateY: -24 }) }, "40%": { opacity: 1, ...move({ translateX: -2 }, { translateY: 4 }) }, "100%": { opacity: 0, ...move({ translateX: -14 }, { translateY: 46 }) } }],
  needle: [4000, "ease-in-out", { "0%": move({ translateX: -18 }, { translateY: 9 }), "40%": move({ translateX: 0 }, { translateY: 0 }), "70%": move({ translateX: 0 }, { translateY: 0 }), "100%": move({ translateX: -18 }, { translateY: 9 }) }],
  point: [5000, "ease-in-out", { "0%": move({ translateX: 0 }, { translateY: 0 }), "50%": move({ translateX: -26 }, { translateY: -22 }), "100%": move({ translateX: 0 }, { translateY: 0 }) }],
} as const
export type LoopName = keyof typeof LOOPS
/** With less motion these would only cover what is under them, so they are left out. */
const ONLY_MOVING: LoopName[] = ["halo", "ripple"]

type MotionProps = Omit<React.ComponentProps<typeof View>, "style"> & { style?: Style }

/** Moves for as long as it is on screen. It stands still when the phone asks for less motion, or while `paused`. */
function Loop({ name, ms, delay = 0, paused, style, ...props }: MotionProps & { name: LoopName; ms?: number; delay?: number; paused?: boolean }) {
  const calm = useReducedMotion(), [time, curve, frames] = LOOPS[name]
  if (calm) return ONLY_MOVING.includes(name) ? null : <Animated.View {...props} style={style} />
  return <Animated.View {...props} style={[style, { animationName: frames as unknown as CSSAnimationKeyframes, animationDuration: ms ?? time, animationDelay: delay, animationTimingFunction: curve, animationIterationCount: "infinite", animationPlayState: paused ? "paused" : "running" }]} />
}

const ENTER = {
  rise: [550, { from: { opacity: 0, ...move({ translateY: 14 }) }, to: { opacity: 1, ...move({ translateY: 0 }) } }],
  pop: [450, { "0%": { opacity: 0, ...move({ scale: 0.6 }) }, "70%": { opacity: 1, ...move({ scale: 1.06 }) }, "100%": { opacity: 1, ...move({ scale: 1 }) } }],
  hop: [700, { "0%": move({ translateY: 0 }, { scaleX: 1.08 }, { scaleY: 0.88 }), "40%": move({ translateY: -26 }, { scaleX: 0.95 }, { scaleY: 1.07 }), "75%": move({ translateY: 0 }, { scaleX: 1.07 }, { scaleY: 0.92 }), "100%": move({ translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }) }],
  flip: [700, { from: { opacity: 0, ...move({ perspective: 400 }, { rotateX: "-90deg" }) }, to: { opacity: 1, ...move({ perspective: 400 }, { rotateX: "0deg" }) } }],
  sheet: [600, { from: move({ translateY: 600 }), to: move({ translateY: 0 }) }],
} as const

/** Comes in once, when it appears. */
function Enter({ how = "rise", delay = 0, style, ...props }: MotionProps & { how?: keyof typeof ENTER; delay?: number }) {
  const calm = useReducedMotion(), [time, frames] = ENTER[how]
  return <Animated.View {...props} style={calm ? style : [style, { animationName: frames as unknown as CSSAnimationKeyframes, animationDuration: time, animationDelay: delay, animationTimingFunction: "ease-out", animationFillMode: "both" }]} />
}

/** Goes smoothly to its new size, place, color or opacity when its style changes. */
function Glide({ ms = 700, delay = 0, curve = "ease-out", style, ...props }: MotionProps & { ms?: number; delay?: number; curve?: "ease-out" | "ease-in-out" | "linear" }) {
  const calm = useReducedMotion()
  return <Animated.View {...props} style={[style, { transitionProperty: "all", transitionDuration: calm ? 0 : ms, transitionDelay: calm ? 0 : delay, transitionTimingFunction: curve }]} />
}

/**
 * Plays a screen in: `on` turns true just after it opens, so bars can grow from nothing, and `count` runs a number up to
 * its value. `replay` plays it again. With less motion everything is there from the start.
 */
function useEntrance(ms = 1100) {
  const calm = useReducedMotion(), [round, setRound] = React.useState(0), [on, setOn] = React.useState(calm), [part, setPart] = React.useState(calm ? 1 : 0)
  React.useEffect(() => {
    if (calm) return
    let frame = 0, start = 0
    const tick = (now: number) => { start ||= now; const t = Math.min(1, (now - start) / ms); setPart(1 - (1 - t) ** 3); if (t < 1) frame = requestAnimationFrame(tick) }
    setOn(false); setPart(0)
    const wait = setTimeout(() => { setOn(true); frame = requestAnimationFrame(tick) }, 120)
    return () => { clearTimeout(wait); cancelAnimationFrame(frame) }
  }, [round, calm, ms])
  return {
    on, part, calm, replay: React.useCallback(() => setRound((r) => r + 1), []),
    count: (value: number, digits = 0) => (value * part).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }),
  }
}

/** Calls you once a second, or as often as you say, while `running`. */
function useTick(run: () => void, running: boolean, ms = 1000) {
  const latest = React.useRef(run)
  React.useEffect(() => { latest.current = run })
  React.useEffect(() => { if (!running) return; const t = setInterval(() => latest.current(), ms); return () => clearInterval(t) }, [running, ms])
}

export { Enter, Glide, Loop, useEntrance, useTick }
