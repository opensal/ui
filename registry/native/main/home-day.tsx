import * as React from "react"
import { Pressable, View } from "react-native"

import { person } from "../../shared/art/people"
import { clock, type DayVisit } from "../../shared/main/home"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Loop } from "../motion/motion"
import { Picture } from "../motion/picture"
import { Button } from "../ui/button"
import { Text } from "../ui/text"
import { BigNumber, Face, Frame, Initials, type Insets } from "./parts"

type HomeDayScreenProps = Insets & {
  title: string
  detail: string
  initials: string
  visits: DayVisit[]
  /** The one that is open. */
  visit: string
  onVisitChange: (visit: DayVisit) => void
  onOpenChart: (visit: DayVisit) => unknown
  /** How many things need you, and how many messages wait. */
  needs: number
  onShowNeeds: () => void
  unread: number
  onShowMessages: () => void
  /** The app's tab bar. */
  bar?: React.ReactNode
}
const SOMEONE = person({ skin: "skin2", hair: "hairBrown", clothes: "navyMist", shirt: "primary" })

/** A clinician's day on a phone: who is in front of you, what needs you, and who comes next. */
function HomeDayScreen({ top = 0, title, detail, initials, visits, visit, onVisitChange, onOpenChart, needs, onShowNeeds, unread, onShowMessages, bar }: HomeDayScreenProps) {
  const [all, setAll] = React.useState(false), now = visits.find((v) => v.id === visit) ?? visits[0], shown = all ? visits : visits.slice(0, 4), count = "min-w-0 flex-1 rounded-[24px] px-4 py-3 active:opacity-80"
  return (
    <Frame foot={bar} contentClassName="pt-0 pb-2">
      <View style={{ height: top - 3 }} />
      <View className="flex-row items-center justify-between"><View className="shrink"><Text role="heading" className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text><Text className="text-muted-foreground">{detail}</Text></View><Initials>{initials}</Initials></View>
      <View aria-live="polite" className="flex-row overflow-hidden rounded-[28px] bg-primary"><View className="min-w-0 flex-1 items-start py-4.5 pl-4.5"><Text className="text-[15px]/5.5 font-semibold text-primary-foreground">{now.lead}</Text><Text role="heading" className="text-[27px]/8 font-bold tracking-[-0.7px] text-primary-foreground">{now.name}</Text><Text className="text-[15px]/5.5 text-primary-foreground">{now.alert ?? now.reason}</Text><Pressable role="button" onPress={() => onOpenChart(now)} className="mt-3.5 h-11 justify-center rounded-full bg-primary-foreground px-4.75 active:opacity-80"><Text className="text-sm/5 font-semibold text-primary-deep">Open chart</Text></Pressable></View><Loop name="nod" ms={5000} className="self-end pr-2.5" style={{ transformOrigin: "bottom" }}><Picture picture={now.drawing ?? SOMEONE} width={124} /></Loop></View>
      <View className="flex-row gap-2.5"><Pressable role="button" aria-label={`${needs} need you`} onPress={onShowNeeds} className={cn(count, "bg-rose-surface")}><BigNumber className="text-[28px]/9.5">{needs}</BigNumber><Text className="text-[15px]/5.5 font-semibold text-rose-foreground">Need you</Text></Pressable><Pressable role="button" aria-label={`${unread} messages`} onPress={onShowMessages} className={cn(count, "bg-green-surface")}><BigNumber className="text-[28px]/9.5">{unread}</BigNumber><Text className="text-[15px]/5.5 font-semibold text-green-foreground">Messages</Text></Pressable></View>
      <View className="-mx-1 mt-0.75">{shown.map((v) => { const on = v.id === now.id; return <Pressable key={v.id} role="button" aria-pressed={on} aria-label={`${clock(v.start)}, ${v.name}, ${v.reason}${v.state === "done" ? ", done" : ""}`} onPress={() => onVisitChange(v)} className={cn("min-h-16 flex-row items-center gap-3 rounded-[32px] px-3.5 active:opacity-80", on && "bg-accent")}><Text className="min-w-11 shrink-0 font-semibold text-muted-foreground tabular-nums">{clock(v.start)}</Text><Face picture={v.drawing ?? SOMEONE} size={42} /><View className="min-w-0 flex-1 pb-0.5"><Text className="font-semibold">{v.name}</Text><Text className="pt-0.75 text-[13px]/4.5 text-muted-foreground">{v.reason}</Text></View>{v.state === "done" && <Status kind="normal" className="self-center">Done</Status>}</Pressable> })}</View>
      {!all && visits.length > 4 && <Button variant="secondary" onPress={() => setAll(true)} className="h-11">{`${visits.length - 4} more ${visits.length === 5 ? "visit" : "visits"}`}</Button>}
    </Frame>
  )
}

export { HomeDayScreen, type HomeDayScreenProps }
