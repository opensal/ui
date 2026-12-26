import * as React from "react"
import { View, type ViewStyle } from "react-native"
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated"
import { Path } from "react-native-svg"

import { trace } from "../../shared/trace"
import type { ThemeColor } from "../ui/icon"
import { useTheme } from "../lib/use-theme"

const AnimatedPath = Animated.createAnimatedComponent(Path)
type LineProps = { d: string; color: ThemeColor; width: number; /** How much of it is drawn, from 0 to 1. */ part?: number; ms?: number; delay?: number; opacity?: number; dash?: string; steady?: boolean }

/** A line that draws itself up to `part` of the way, inside an Svg. */
function Line({ d, color, width, part = 1, ms = 1400, delay = 0, opacity, steady }: LineProps) {
  const theme = useTheme(), calm = useReducedMotion(), { length, upTo } = trace(d), drawn = useSharedValue(calm ? part : 0)
  React.useEffect(() => { drawn.value = calm ? part : withDelay(delay, withTiming(part, { duration: ms, easing: steady ? Easing.linear : Easing.bezier(0.3, 0.7, 0.2, 1) })) }, [part, ms, delay, calm, steady, drawn])
  const props = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - drawn.value) }))
  const look = { stroke: theme[color], strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", opacity } as const
  return calm ? <Path d={upTo(part)} {...look} /> : <AnimatedPath d={d} {...look} strokeDasharray={[length, length + width * 2]} animatedProps={props} />
}

type AlongProps = Omit<React.ComponentProps<typeof View>, "style"> & { d: string; /** How far along, from 0 to 1. Leave it out to go round and round. */ part?: number; ms?: number; /** Where in the round it starts, from 0 to 1. */ from?: number; /** Point the way it goes. */ turn?: boolean; /** Size of what travels, so its middle stays on the path. */ size: readonly [width: number, height: number]; /** Points of the screen for one point of the path. */ scale?: number; paused?: boolean; steady?: boolean; style?: ViewStyle }

/** Carries its children along a path. */
function Along({ d, part, ms = 2400, from = 0, turn, size, scale = 1, paused, steady, style, ...props }: AlongProps) {
  const calm = useReducedMotion(), path = React.useMemo(() => trace(d).even(60), [d]), at = useSharedValue(part ?? from), looping = part === undefined
  React.useEffect(() => {
    if (!looping) { at.value = calm ? part : withTiming(part, { duration: ms, easing: steady ? Easing.linear : Easing.bezier(0.3, 0.7, 0.2, 1) }); return }
    if (calm || paused) { cancelAnimation(at); return }
    const start = at.value % 1
    at.value = start; at.value = withRepeat(withTiming(start + 1, { duration: ms, easing: Easing.linear }), -1)
    return () => cancelAnimation(at)
  }, [part, ms, calm, paused, looping, steady, at])
  const steps = path.x.map((_, i) => i / 59), { x, y, turn: way } = path
  const moved = useAnimatedStyle(() => { const t = at.value > 1 ? at.value - Math.floor(at.value) : at.value; return { transform: [{ translateX: interpolate(t, steps, x) * scale - size[0] / 2 }, { translateY: interpolate(t, steps, y) * scale - size[1] / 2 }, { rotate: turn ? `${interpolate(t, steps, way)}deg` : "0deg" }] } })
  return <Animated.View {...props} style={[{ position: "absolute", left: 0, top: 0, width: size[0], height: size[1] }, style, moved]} />
}

export { Along, Line }
