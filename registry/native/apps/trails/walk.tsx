import * as React from "react"
import { useWindowDimensions, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { ChevronRightIcon, PhoneIcon, UsersIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Along, Line } from "../../motion/line"
import { Enter, Loop, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { SwitchRow, useSlim } from "../parts"

export type TrailTurn = { way: "right" | "left" | "back"; title: string; detail: string }
type TrailsWalkScreenProps = Insets & {
  turn: TrailTurn
  onNextTurn?: () => void
  kmLeft: number
  backAt: string
  /** How long before sunset you get back, such as "1 h 24". */
  daylight: string
  /** Off until the person turns it on, and they pick who sees it. */
  sharing: boolean
  sharingWith: string
  onSharingChange: (sharing: boolean) => void
  /** Show the exact place to read out. It has to work with no signal. */
  onHelp: () => void
  /** The trail, as a path in a space 390 wide and 560 high, and how much of it is done, from 0 to 1. */
  route: string
  part: number
  /** Your own map goes here. Without one, a drawn map stands in. */
  map?: React.ReactNode
}
const WAY = { right: [], left: [{ scaleX: -1 }], back: [{ rotate: "-90deg" }, { scaleX: -1 }] } as const

/** Height lines for the drawn map: rings around two hilltops. */
const LINES = ([[120, 170, 6, 1.25, 0.85, 22], [318, 330, 5, 0.9, 1.15, 20]] as const).flatMap(([cx, cy, rings, wide, tall, inner]) => Array.from({ length: rings }, (_, i) => {
  const rad = Math.PI / 180, points = Array.from({ length: 18 }, (_, n) => { const a = n * 20, r = (inner + i * 24) * (1 + 0.13 * Math.sin((a * 2 + i * 14 + cx) * rad) + 0.07 * Math.cos((a * 3 + i * 20) * rad)); return [cx + r * wide * Math.cos(a * rad), cy + r * tall * Math.sin(a * rad)] })
  const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return { bold: i % 3 === 0, d: `M${mid(points[17], points[0])}${points.map((p, n) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, points[(n + 1) % 18])}`).join("")}Z` }
}))
const TREES = [[52, 300, 0.7], [76, 310, 0.85], [40, 326, 0.8], [330, 190, 0.75], [352, 204, 0.85], [66, 430, 0.8], [92, 440, 0.7], [306, 392, 0.6]].map(([x, y, s]) => `M${x} ${y - 46 * s}L${x + 13 * s} ${y - 22 * s}H${x + 7 * s}L${x + 17 * s} ${y}H${x - 17 * s}L${x - 7 * s} ${y - 22 * s}H${x - 13 * s}Z`)

/** On the trail: the next turn, daylight left, and help that is always one tap away. */
function TrailsWalkScreen({ turn, onNextTurn, kmLeft, backAt, daylight, sharing, sharingWith, onSharingChange, onHelp, route, part, map, top = 0, bottom = 0 }: TrailsWalkScreenProps) {
  const theme = useTheme(), slim = useSlim() && "pr-4 pl-3", scale = useWindowDimensions().width / 390, { on } = useEntrance()
  return (
    <View className="flex-1 overflow-hidden bg-hill-ground">
      {map ?? <Svg width={390 * scale} height={560 * scale} viewBox="0 0 390 560" aria-hidden style={{ position: "absolute" }}>
        {LINES.map((l) => <Path key={l.d} d={l.d} fill="none" stroke={theme.hillLine} strokeWidth={l.bold ? 2.4 : 1.4} />)}
        <Path d="M268 470C300 430 372 440 400 420V560H250C240 530 246 498 268 470Z" fill={theme.sceneLake} />{TREES.map((d) => <Path key={d} d={d} fill={theme.sceneNear} stroke={theme.sceneNear} strokeWidth={3} strokeLinejoin="round" />)}
      </Svg>}
      <Svg width={390 * scale} height={560 * scale} viewBox="0 0 390 560" aria-hidden style={{ position: "absolute" }}><Path d={route} fill="none" stroke={theme.primaryForeground} strokeWidth={13} strokeLinecap="round" /><Path d={route} fill="none" stroke={theme.sceneMid} strokeWidth={6} strokeLinecap="round" strokeDasharray="1 12" /><Line d={route} color="green" width={8} part={on ? part : 0} ms={1600} /></Svg>
      <Along d={route} part={on ? part : 0} ms={1600} scale={scale} size={[36, 36]} aria-hidden><Loop name="halo" style={{ position: "absolute" }}><View className="size-9 rounded-full bg-blue" /></Loop><View className="absolute inset-1 rounded-full border-4 border-primary-foreground bg-blue" /></Along>
      <Enter aria-live="polite" className="absolute inset-x-4 flex-row items-center gap-3.5 rounded-[28px] bg-forest py-3 pr-4 pl-3" style={{ top: top + 3 }}>
        <View className="size-13 items-center justify-center rounded-full bg-primary-foreground"><View style={{ transform: [...WAY[turn.way]] }}><Svg width={28} height={28} viewBox="0 0 28 28" fill="none" stroke={theme.forest} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden><Path d="M8 24V15a5 5 0 0 1 5-5H22M16 4l6 6-6 6" /></Svg></View></View>
        <View className="min-w-0 flex-1"><Text role="heading" className="text-xl/6.5 font-semibold text-primary-foreground">{turn.title}</Text><Text className="text-sm/5.5 text-mint-pale">{turn.detail}</Text></View>
      </Enter>
      <Enter className="absolute inset-x-0 bottom-0 min-h-81.5 justify-between gap-3 rounded-t-[32px] bg-card px-5 pt-5" style={{ paddingBottom: Math.max(16, bottom) }}>
        <View className="flex-row items-end justify-between"><View><Text className="text-sm/5.5 font-semibold text-muted-foreground">Left to walk</Text><Text className="mb-2.5 text-[52px]/14 font-bold tracking-[-2px] tabular-nums">{kmLeft.toFixed(1)}<Text className="text-xl/6 font-bold tracking-[0px]">{" km"}</Text></Text></View><View className="items-end pb-1.5"><Text className="text-xl/6.5 font-semibold tabular-nums">Back at {backAt}</Text><Text className="text-sm/5.5 font-semibold text-green-foreground">{daylight} before sunset</Text></View></View>
        <SwitchRow icon={<Icon icon={UsersIcon} size={24} color="greenForeground" />} title="Share where I am" detail={sharing ? sharingWith : "Off. Pick who can see you"} detailClassName="text-green-foreground" on={sharing} onChange={onSharingChange} knobClassName="bg-green-solid" className="min-h-16 rounded-[24px] bg-green-surface px-3.5 py-2" />
        <View className="flex-row gap-2.5">{onNextTurn && <Button size="lg" variant="secondary" className={cn("flex-[1.2]", slim)} onPress={onNextTurn}><Icon icon={ChevronRightIcon} size={20} strokeWidth={2} />Next turn</Button>}<Button size="lg" variant="destructive" className={cn("flex-1", slim)} onPress={onHelp}><Icon icon={PhoneIcon} size={20} strokeWidth={2} color="destructive" />Get help</Button></View>
        <Text className="text-center text-[13px]/4.5 text-muted-foreground">Shows your exact place to read out, even offline.</Text>
      </Enter>
    </View>
  )
}

export { TrailsWalkScreen, type TrailsWalkScreenProps }
