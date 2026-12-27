import * as React from "react"
import { StyleSheet, View, type ViewStyle } from "react-native"
import { Circle, Ellipse, Path, Rect, Svg } from "react-native-svg"

import type { Picture as Drawing, PictureShape } from "../../shared/art/picture"
import { useTheme } from "../lib/use-theme"
import { Glide, Loop, type LoopName } from "./motion"

/** Layers that move by themselves, by what they are called in the drawing. */
const MOVING: Record<string, { name: LoopName; ms?: (n: number) => number; delay?: (n: number) => number; origin?: readonly [number, number] }> = {
  cloud: { name: "cloud", ms: (n) => 44000 + n * 8000 }, wave: { name: "wave", delay: (n) => (n - 1) * 1000 }, sun: { name: "swell", ms: () => 6000 }, pad: { name: "pad", delay: (n) => n * 450 },
  eyes: { name: "blink" }, bag: { name: "sway" }, tail: { name: "wag" }, needle: { name: "needle" },
}

function Shape({ s }: { s: PictureShape }) {
  const theme = useTheme() as unknown as Record<string, string>
  const look = { fill: s.fill ? theme[s.fill] : "none", ...(s.stroke && { stroke: theme[s.stroke], strokeWidth: s.w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeDasharray: s.dash }), opacity: s.o, transform: s.t }
  if (s.c) return <Circle cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...look} />
  if (s.e) return <Ellipse cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} {...look} />
  if (s.r) return <Rect x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4]} {...look} />
  return <Path d={s.d} {...look} />
}

type PictureProps = {
  picture: Drawing
  width: number
  height?: number
  /** Fill the space and cut off what doesn't fit, keeping this part of the picture in view. */
  fill?: "top" | "middle" | "bottom"
  /** Where layers are now, by name. They glide there. */
  moves?: Record<string, ViewStyle>
  /** The point a layer turns or grows around, in the picture's own units. */
  origins?: Record<string, readonly [number, number]>
  paused?: boolean
  /** Say what it shows when the words around it don't. Without this, screen readers skip it. */
  label?: string
  style?: ViewStyle
}
const KEEP = { top: "xMidYMin slice", middle: "xMidYMid slice", bottom: "xMidYMax slice" }

/** Draws a picture from `shared/art` in the theme's colors, with the parts that move moving. */
function Picture({ picture, width, height = (width * picture.height) / picture.width, fill, moves, origins, paused, label, style }: PictureProps) {
  const scale = width / picture.width, around = (at?: readonly [number, number]) => (at ? { transformOrigin: [at[0] * scale, at[1] * scale, 0] as [number, number, number] } : undefined)
  return (
    <View style={[{ width, height }, style]} pointerEvents="none" {...(label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true })}>
      {picture.layers.map((layer, i) => {
        const drawn = <Svg width={width} height={height} viewBox={`0 0 ${picture.width} ${picture.height}`} preserveAspectRatio={fill ? KEEP[fill] : undefined} style={{ overflow: "visible" }}>{layer.shapes.map((s, j) => <Shape key={j} s={s} />)}</Svg>
        if (!layer.move) return <View key={i} style={StyleSheet.absoluteFill}>{drawn}</View>
        const [, kind, number] = /^([a-z]+)(\d*)$/.exec(layer.move)!, n = Number(number || 1), own = MOVING[kind], origin = around(origins?.[layer.move] ?? origins?.[kind])
        if (moves?.[layer.move]) return <Glide key={i} ms={600} style={[StyleSheet.absoluteFill, origin, moves[layer.move]]}>{drawn}</Glide>
        return own ? <Loop key={i} name={own.name} ms={own.ms?.(n)} delay={own.delay?.(n)} paused={paused} style={[StyleSheet.absoluteFill, origin]}>{drawn}</Loop> : <View key={i} style={StyleSheet.absoluteFill}>{drawn}</View>
      })}
    </View>
  )
}

export { Picture, type PictureProps }
