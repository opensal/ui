// The design's phone result screen, built from the real components.
import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"
import { LabTrend } from "./src/native/charts/lab-trend"
import { Status, type StatusProps } from "./src/native/clinical/status"
import { useTheme } from "./src/native/lib/use-theme"
import { Button } from "./src/native/ui/button"
import { Card, CardTitle } from "./src/native/ui/card"
import { Text } from "./src/native/ui/text"

const POINTS = [
  { at: "2026-08-20T09:00:00", value: 4.4 }, { at: "2026-09-24T09:00:00", value: 4.6 }, { at: "2026-10-22T09:00:00", value: 4.9 },
  { at: "2026-11-26T09:00:00", value: 5.3 }, { at: "2026-12-24T09:00:00", value: 6.2, status: "critical" as const, label: "Today" },
]
const EARLIER: [string, string, StatusProps["kind"]][] = [["26 Nov", "5.3", "high"], ["22 Oct", "4.9", "normal"], ["24 Sep", "4.6", "normal"]]

export function PotassiumScreen({ top = 46, bottom = 30, onAcknowledge, done }: { top?: number; bottom?: number; onAcknowledge?: () => void; done?: boolean }) {
  const { accentForeground } = useTheme()
  return (
    <View testID="screen" className="flex-1 bg-background">
      <View className="flex-1 gap-3.5 px-4 pb-3" style={{ paddingTop: top }}>
        <View className="-ml-2.5 flex-row items-center gap-1">
          <Pressable role="button" aria-label="Back to summary" className="size-11 items-center justify-center">
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={accentForeground} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18" /></Svg>
          </Pressable>
          <Text className="text-sm/5.5 text-muted-foreground">Rowan Sample, <Text className="font-mono text-sm/5.5 text-muted-foreground">DEMO-0042</Text></Text>
        </View>
        <View className="flex-row items-end justify-between">
          <View className="gap-1">
            <Text role="heading" className="text-lg/6 font-semibold">Potassium</Text>
            <View className="flex-row items-baseline gap-1"><Text className="-my-[5px] text-5xl/[62px] font-semibold tracking-[-1px] text-destructive tabular-nums">6.2</Text><Text className="text-muted-foreground">mmol/L</Text></View>
          </View>
          <Status kind="critical" className="mb-2 self-end" />
        </View>
        <Card className="gap-2.5 px-3.5 pt-3.5 pb-2">
          <Text className="text-sm/5 text-muted-foreground">Rising since August. Range 3.5 to 5.1 mmol/L</Text>
          <LabTrend name="Potassium" unit="mmol/L" spacing="even" range={{ low: 3.5, high: 5.1 }} points={POINTS} />
        </Card>
        <Card className="pb-0.5">
          <CardTitle className="pb-2">Earlier results</CardTitle>
          {EARLIER.map(([date, value, kind]) => (
            <View key={date} className="min-h-[47px] flex-row items-center gap-3 border-t border-border">
              <Text className="flex-1">{date}</Text><Text className="font-semibold tabular-nums">{value}</Text><View className="w-23 items-end"><Status kind={kind} className="self-end" /></View>
            </View>
          ))}
        </Card>
      </View>
      <View className="gap-2 border-t border-border bg-card px-4 pt-3" style={{ paddingBottom: bottom }}>
        <Button size="lg" personOnly disabled={done} onPress={onAcknowledge}>{done ? "Acknowledged" : "Acknowledge result"}</Button>
        <Text className="text-center text-sm/5 text-muted-foreground">Your name and the time are added to the chart.</Text>
      </View>
    </View>
  )
}
