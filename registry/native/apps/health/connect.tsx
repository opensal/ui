import * as React from "react"
import { View } from "react-native"
import { useReducedMotion } from "react-native-reanimated"
import { Path, Svg } from "react-native-svg"

import type { IconShape } from "../../../shared/icons"
import { LockIcon, PulseIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Along } from "../../motion/line"
import { Glide, Loop } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, HUES, Panel, Stage, SwitchRow, type Hue } from "../parts"

/** Up to four places the data comes from. */
export type DataSource = { id: string; title: string; from: string; icon: IconShape; hue: Hue }
type HealthConnectScreenProps = Insets & { title?: string; sources: DataSource[]; defaultOn?: string[]; onConnect: (ids: string[]) => void; onBack?: () => void }
const SPOTS = [[48, 34], [302, 34], [48, 150], [302, 150]] as const
const wire = ([x, y]: readonly [number, number]) => { const m = Math.floor((x + 175) / 2); return `M${x} ${y}C${m} ${y} ${m} 92 175 92` }

/** The person picks what the app may read. Nothing is read until they press the button, and each one can be turned off. */
function HealthConnectScreen({ title = "Bring your data in", sources, defaultOn = [], onConnect, onBack, ...edges }: HealthConnectScreenProps) {
  const [on, setOn] = React.useState(defaultOn), theme = useTheme(), few = sources.slice(0, 4), n = on.length
  return (
    <AppScreen {...edges} hue="blue" title={title} subtitle="You choose what we read" onBack={onBack} className="gap-3" footer={<Button size="lg" disabled={!n} onPress={() => onConnect(on)}>{n ? `Connect ${n} source${n > 1 ? "s" : ""}` : "Turn on at least one"}</Button>} hero={
      <Stage height={184} className="mt-2">
        <Svg width={350} height={184} viewBox="0 0 350 184" fill="none" strokeWidth={3} strokeLinecap="round" style={{ position: "absolute" }}>{few.map((s, i) => <React.Fragment key={s.id}><Path d={wire(SPOTS[i])} stroke={theme.borderStrong} strokeDasharray="1 9" />{on.includes(s.id) && <Path d={wire(SPOTS[i])} stroke={theme[HUES[s.hue].mark]} />}</React.Fragment>)}</Svg>
        {few.map((s, i) => <React.Fragment key={s.id}>
          {on.includes(s.id) && [0, 1, 2].map((k) => <Dot key={k} d={wire(SPOTS[i])} from={k / 3} className={HUES[s.hue].bg} />)}
          <Glide className="absolute size-14 items-center justify-center rounded-full bg-card" style={{ left: SPOTS[i][0] - 28, top: SPOTS[i][1] - 28 }}><Icon icon={s.icon} size={26} color={HUES[s.hue].ink} /></Glide>
        </React.Fragment>)}
        <Loop name="halo" style={{ position: "absolute", left: 135, top: 52 }}><View className="size-20 rounded-full bg-blue" /></Loop>
        <View className="absolute top-13 left-33.75 size-20 items-center justify-center rounded-full bg-blue"><Icon icon={PulseIcon} size={38} color="primaryForeground" /></View>
      </Stage>
    }>
      <Panel aria-label="What to read" className="overflow-hidden px-4"><View className="-mt-px">{sources.map((s) => <SwitchRow key={s.id} title={s.title} detail={s.from} on={on.includes(s.id)} onChange={(now) => setOn((l) => (now ? [...l, s.id] : l.filter((x) => x !== s.id)))} className="min-h-16.5 border-t border-border py-2.5" />)}</View></Panel>
      <View className="flex-row items-start gap-2.5 px-1.5 py-0.5"><Icon icon={LockIcon} size={20} color="greenForeground" /><Text className="min-w-0 flex-1 text-sm/5 text-muted-foreground">We only read. We never change your health data, and you can turn any of this off later.</Text></View>
    </AppScreen>
  )
}

function Dot({ className, ...props }: { d: string; from: number; className: string }) {
  // They only show which way the data goes, so with less motion they are left out.
  if (useReducedMotion()) return null
  return <Along {...props} size={[10, 10]}><View className={cn("size-2.5 rounded-full", className)} /></Along>
}

export { HealthConnectScreen, type HealthConnectScreenProps }
