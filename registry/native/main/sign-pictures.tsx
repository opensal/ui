import * as React from "react"
import { View } from "react-native"
import { Circle, G, Path, Rect, Svg, Text as SvgText } from "react-native-svg"

import { KNEE } from "../../shared/art/scenes"
import type { Picture as Drawing } from "../../shared/art/picture"
import { DIGITS, useFont } from "../lib/use-font"
import { useTheme } from "../lib/use-theme"
import { Picture } from "../motion/picture"

type PictureProps = { /** How wide it is. It is drawn 360 by 330. */ width: number; /** What it shows, for someone who can't see it. */ label: string }
const tall = (width: number) => Math.round((width * 330) / 360)

/** A knee from the side, with a needle going in. */
const NeedlePicture = ({ width, label }: PictureProps) => <Picture picture={KNEE} width={width} height={tall(width)} label={label} />
/** A line that falls, for what a treatment can do. Use your own numbers. */
function LessPainPicture({ width, label, values, title = "Pain", from, to }: PictureProps & { /** From 0, none, to 100, worst. */ values: number[]; title?: string; from: string; to: string }) {
  const theme = useTheme(), font = useFont(), p = values.map((v, i) => [20 + (i * 320) / (values.length - 1), 250 - v * 1.9] as const), [x, y] = p[p.length - 1], words = { ...DIGITS, fill: theme.greenForeground, fontFamily: font, fontSize: 18 }
  return <Svg width={width} height={tall(width)} viewBox="0 0 360 330" role="img" aria-label={label}><Rect y={20} width={360} height={250} rx={28} fill={theme.card} /><Path d={`M${p.map(([a, b]) => `${Math.round(a)} ${Math.round(b)}`).join("L")}`} fill="none" stroke={theme.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /><Circle cx={x} cy={y} r={13} fill={theme.green} /><SvgText x={24} y={50} fontWeight="600" {...words}>{title}</SvgText><SvgText x={14} y={306} {...words}>{from}</SvgText><SvgText x={346} y={306} textAnchor="end" {...words}>{to}</SvgText></Svg>
}
/** Twenty people, some of them colored, for how often something happens. */
function HowManyPicture({ width, label, count, note }: PictureProps & { /** How many of the 20. */ count: number; note: string }) {
  const theme = useTheme(), font = useFont()
  return <Svg width={width} height={tall(width)} viewBox="0 0 360 330" role="img" aria-label={label} style={{ overflow: "visible" }}>{Array.from({ length: 20 }, (_, i) => <G key={i} transform={`translate(${20 + (i % 5) * 68} ${14 + Math.floor(i / 5) * 78})`} fill={i < count ? theme.amber : theme.amberSoft}><Circle cx={24} cy={14} r={13} /><Path d="M0 62C0 42 10 32 24 32S48 42 48 62Z" /></G>)}<SvgText x={180} y={348} textAnchor="middle" fontFamily={font} {...DIGITS} fontSize={19} fontWeight="600" fill={theme.amberForeground}>{note}</SvgText></Svg>
}
function PersonPicture({ width, label, picture }: PictureProps & { picture: Drawing }) {
  return <View className="items-center justify-end" style={{ width, height: tall(width) }}><Picture picture={picture} label={label} width={width * 0.78} /></View>
}

export { HowManyPicture, LessPainPicture, NeedlePicture, PersonPicture }
