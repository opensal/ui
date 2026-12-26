import * as React from "react"
import { Pressable, View } from "react-native"
import { Circle, Svg } from "react-native-svg"

import { visitTime } from "../../shared/clinical"
import { formatLong, type PlainDate } from "../../shared/dates"
import { ChevronRightIcon } from "../../shared/icons"
import { daysAlong, daysLeft } from "../../shared/specialty/pregnancy"
import { CallBox } from "../specialty/call-box"
import { useTheme } from "../lib/use-theme"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type PregnancyHomeScreenProps = Insets & {
  title: string
  /** Set by a clinician. */
  due: PlainDate
  today: PlainDate
  /** What she last answered: "You said yes this morning" */
  movement: string
  onMovement: () => void
  /** "2027-01-05T10:30", in the clinic's own time. */
  nextVisit?: string
  onVisit?: () => void
  /** When to call, in your clinic's words. */
  warning: string
  onCall: () => void
  bar?: React.ReactNode
}
const ROUND = 2 * Math.PI * 92

/** How far along she is, what to answer today, and when to call. */
function PregnancyHomeScreen({ title, due, today, movement, onMovement, nextVisit, onVisit, warning, onCall, ...screen }: PregnancyHomeScreenProps) {
  const theme = useTheme(), days = daysAlong(due, today), left = daysLeft(due, today), week = Math.floor(days / 7), extra = days % 7, more = `weeks, ${extra} ${extra === 1 ? "day" : "days"}`, date = formatLong(due).split(" ").slice(1, 3).join(" ")
  return (
    <Screen {...screen} title={title}>
      <Card className="items-center gap-2.5 px-4 py-4.5">
        <View accessible role="img" aria-label={`${week} ${more}`} className="size-54 items-center justify-center">
          <View className="absolute inset-0"><Svg width={216} height={216} viewBox="0 0 216 216" aria-hidden>
            <Circle cx={108} cy={108} r={92} fill="none" stroke={theme.muted} strokeWidth={16} />
            <Circle cx={108} cy={108} r={92} fill="none" stroke={theme.primary} strokeWidth={16} strokeLinecap="round" strokeDasharray={`${(ROUND * Math.min(1, days / 280)).toFixed(1)} ${ROUND.toFixed(1)}`} transform="rotate(-90 108 108)" />
          </Svg></View>
          <Text className="text-[52px]/14 font-semibold tracking-[-2px] tabular-nums">{week}</Text><Text className="text-muted-foreground">{more}</Text>
        </View>
        <Text className="text-muted-foreground"><Text className="font-semibold">{left > 0 ? `${left} ${left === 1 ? "day" : "days"} to go.` : left === 0 ? "Due today." : `${-left} ${left === -1 ? "day" : "days"} past the due date.`}</Text>{` Due ${date}`}</Text>
      </Card>
      <Card className="flex-row items-center gap-3 px-4 py-3.5"><View className="flex-1"><Text className="font-semibold">Is the baby moving as usual?</Text><Text className="text-muted-foreground">{movement}</Text></View><Button variant="secondary" onPress={onMovement}>Answer</Button></Card>
      {nextVisit && <Pressable role="button" onPress={onVisit} aria-label={`Next visit, ${visitTime(nextVisit)}`}><Card className="flex-row items-center gap-3 px-4 py-3.5"><View className="flex-1"><Text className="font-semibold">Next visit</Text><Text className="text-muted-foreground">{visitTime(nextVisit)}</Text></View><Icon icon={ChevronRightIcon} size={22} color="mutedForeground" /></Card></Pressable>}
      <CallBox onCall={onCall}>{warning}</CallBox>
    </Screen>
  )
}

export { PregnancyHomeScreen, type PregnancyHomeScreenProps }
