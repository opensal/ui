import * as React from "react"
import { View, type ViewStyle } from "react-native"
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from "react-native-reanimated"
import { Path, Svg } from "react-native-svg"

import { BODY, MOVES, POSES, type Limb, type Move, type Pose, type PoseName } from "../../shared/art/moves"
import { useTheme } from "../lib/use-theme"
import type { ThemeColor } from "../ui/icon"

type FigureProps = {
  /** An exercise, done over and over. */
  move?: Move
  /** Or a yoga pose. Change it and the figure flows from one to the next. */
  pose?: PoseName
  /** Hold the move still this far through, from 0 to 1. */
  at?: number
  paused?: boolean
  width: number
  /** The space around the figure, and where its feet are in it, in its own units. */
  room?: readonly [width: number, height: number]
  feet?: readonly [x: number, y: number]
  /** Seconds for one repeat. */
  seconds?: number
  skin?: "skin1" | "skin2" | "skin3"
  top?: ThemeColor
  legs?: ThemeColor
  /** Bare feet, for a mat. */
  barefoot?: boolean
  /** Bigger numbers draw a heavier dumbbell. */
  weight?: number
  /** A mat or a chair to stand on or sit on. */
  mat?: ThemeColor
  chair?: ThemeColor
}
type Joint = { x: number; y: number; turn: number }
// Down, a short hold, up again, and a breath before the next one.
const STEPS = Array.from({ length: 7 }, (_, i) => (1 - Math.cos((Math.PI * i) / 6)) / 2)
const BEATS: [time: number, far: number][] = [...STEPS.map((k, i): [number, number] => [(i / 6) * 42, k]), ...STEPS.map((k, i): [number, number] => [50 + (i / 6) * 42, 1 - k]), [100, 0]]
const JOINTS = {
  hips: (p: Pose): Joint => ({ x: p.hips[0], y: p.hips[1], turn: 0 }), lean: (p: Pose): Joint => ({ x: 0, y: 0, turn: p.lean }),
  thigh: (l: "nearLeg" | "farLeg") => (p: Pose): Joint => ({ x: 0, y: 0, turn: p[l][0] }), shin: (l: "nearLeg" | "farLeg") => (p: Pose): Joint => ({ x: 0, y: BODY.thigh, turn: bend(p[l]) }),
  upperArm: (a: "nearArm" | "farArm") => (p: Pose): Joint => ({ x: 0, y: 4 - BODY.back, turn: p[a][0] - p.lean }), forearm: (a: "nearArm" | "farArm") => (p: Pose): Joint => ({ x: 0, y: BODY.upperArm, turn: bend(p[a]) }),
}
const bend = ([upper, lower]: Limb) => lower - upper

/**
 * Someone showing the move. It is built from plain views, so the phone moves it without waiting for your code. With less
 * motion it stands at the start of the move. Describe the move in words beside it: screen readers skip the figure.
 */
function Figure({ move, pose, at, paused, width, room = [200, 230], feet = [100, 216], seconds = 2.6, skin = "skin1", top = "violetForeground", legs = "trousers", barefoot, weight = 0, mat, chair }: FigureProps) {
  const theme = useTheme(), calm = useReducedMotion(), u = width / room[0], still = at ?? (calm && !pose ? 0 : undefined), held = pose ? POSES[pose] : MOVES[move ?? "squat"](still ?? 0), bells = weight > 0 || move === "press" || move === "curl"
  const put = (j: Joint): ViewStyle => ({ transform: [{ translateX: j.x * u }, { translateY: j.y * u }, { rotate: `${j.turn}deg` }] })
  const at0 = { position: "absolute", left: 0, top: 0, width: 0, height: 0 } as const
  const joint = (find: (p: Pose) => Joint, children: React.ReactNode, key?: string) => {
    if (pose) return <Animated.View key={key} style={[at0, put(find(held)), { transitionProperty: "transform", transitionDuration: calm ? 0 : 1300, transitionTimingFunction: "ease-in-out" }]}>{children}</Animated.View>
    if (still !== undefined) return <View key={key} style={[at0, put(find(held))]}>{children}</View>
    const frames = Object.fromEntries(BEATS.map(([t, k]) => [`${Math.round(t * 10) / 10}%`, put(find(MOVES[move ?? "squat"](k)))]))
    return <Animated.View key={key} style={[at0, { animationName: frames as unknown as CSSAnimationKeyframes, animationDuration: seconds * 1000, animationTimingFunction: "linear", animationIterationCount: "infinite", animationPlayState: paused ? "paused" : "running" }]}>{children}</Animated.View>
  }
  /** A round-ended bar that hangs from the joint. */
  const bone = (length: number, thick: number, color: string, from = 0) => <View style={{ position: "absolute", left: (-thick / 2) * u, top: (from - thick / 2) * u, width: thick * u, height: (length + thick) * u, borderRadius: (thick / 2) * u, backgroundColor: color }} />
  const spot = (x: number, y: number, w: number, h: number, r: number, color: string) => <View style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, borderRadius: r * u, backgroundColor: color }} />
  const hold = <>{spot(-14, BODY.forearm - 2.5, 28, 5, 0, theme.input)}{spot(-19 - weight, BODY.forearm - 8 - weight, 9 + weight, 16 + 2 * weight, 4, theme.foreground)}{spot(10, BODY.forearm - 8 - weight, 9 + weight, 16 + 2 * weight, 4, theme.foreground)}</>
  const leg = (l: "nearLeg" | "farLeg", a: number, b: number) => joint(JOINTS.thigh(l), <>{bone(BODY.thigh, a, theme[legs])}{joint(JOINTS.shin(l), <>{bone(BODY.shin, b, theme[legs])}{spot(-6, 40, 24, 10, 5, barefoot ? theme[skin] : theme.primaryForeground)}</>)}</>)
  const arm = (a: "nearArm" | "farArm") => joint(JOINTS.upperArm(a), <>{bone(BODY.upperArm, 14, theme[top])}{joint(JOINTS.forearm(a), <>{bone(BODY.forearm, 11, theme[skin])}{spot(-7, BODY.forearm - 5, 14, 14, 7, theme[skin])}{bells && hold}</>)}</>)
  const faded = (children: React.ReactNode) => <View style={[at0, { opacity: 0.72 }]}>{children}</View>
  return (
    <View testID="figure" aria-hidden pointerEvents="none" style={{ width, height: room[1] * u }}>
      <View style={[at0, { left: feet[0] * u, top: feet[1] * u }]}>
        {chair && <>{spot(-55.5, -87.5, 7, 55, 3.5, theme[chair])}{spot(-57.5, -39.5, 47, 7, 3.5, theme[chair])}{spot(-55.5, -39.5, 7, 43, 3.5, theme[chair])}{spot(-21.5, -39.5, 7, 43, 3.5, theme[chair])}</>}
        {mat && spot(-76, 1, 152, 9, 4.5, theme[mat])}
        {joint(JOINTS.hips, <>
          {faded(leg("farLeg", 17, 14))}
          {joint(JOINTS.lean, <>
            {faded(arm("farArm"))}
            {bone(BODY.back - 8, 27, theme[top], 6 - BODY.back)}
            {spot(-4.5, -BODY.back - 17.5, 11, 23, 5.5, theme[skin])}
            {spot(-12, -BODY.back - 40, 30, 30, 15, theme[skin])}
            <Svg width={34 * u} height={24 * u} viewBox="-14 -102 34 24" style={{ position: "absolute", left: -14 * u, top: (-BODY.back - 42) * u }}><Path d="M-12 -83a15.5 15.5 0 0 1 27 -11c-7 1 -11 5 -15 5s-7 2 -8 10z" fill={theme.hair} /></Svg>
          </>)}
          {leg("nearLeg", 18, 15)}
          {joint(JOINTS.lean, arm("nearArm"))}
        </>)}
      </View>
    </View>
  )
}

export { Figure, type FigureProps }
