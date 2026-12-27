import * as React from "react"
import { View } from "react-native"

import { MicrophoneIcon } from "../../shared/app-icons"
import { MessageIcon, MoreIcon } from "../../shared/icons"
import { leftToCheck, type ChartDifference, type ChartMeasure, type ChartPerson } from "../../shared/main/chart"
import { DoorIcon } from "../../shared/main-icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Enter } from "../motion/motion"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { BigNumber, FootBar, Frame, HUES, PersonLine, RoundButton, TopBar, type Insets } from "./parts"

type ChartVisitScreenProps = Insets & {
  person: ChartPerson
  /** Where they are now. Leave it out when they aren't in the clinic. */
  place?: { title: string; detail: string }
  /** The two that matter most today. */
  measures: ChartMeasure[]
  /** What the patient's own form says that the chart doesn't. */
  differences: ChartDifference[]
  /** Called only when a person has chosen. Null puts the choice back. */
  onChoose: (difference: ChartDifference, choice: "theirs" | "chart" | null) => unknown
  words?: { form?: string; use?: string }
  onBack: () => void
  onMessage?: () => void
  onMore?: () => void
  onDictate?: () => void
  onStartNote: () => unknown
}

/** A chart that starts with today: where they are and what their form changes. */
function ChartVisitScreen({ top, bottom, person, place, measures, differences, onChoose, words = {}, onBack, onMessage, onMore, onDictate, onStartNote }: ChartVisitScreenProps) {
  return (
    <Frame head={<TopBar top={top} title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={<>{onMessage && <RoundButton icon={MessageIcon} label="Message" onPress={onMessage} />}{onMore && <RoundButton icon={MoreIcon} label="More" onPress={onMore} className="ml-1.5" />}</>} />}
      foot={<FootBar bottom={bottom}>{onDictate && <Button variant="secondary" size="icon" aria-label="Dictate" onPress={onDictate} className="size-12.5"><Icon icon={MicrophoneIcon} size={22} /></Button>}<Button size="lg" onPress={onStartNote} className="flex-1">Start note</Button></FootBar>}>
      {place && <View className="flex-row items-center gap-3 rounded-[24px] bg-primary px-4 py-3.5"><Icon icon={DoorIcon} size={24} color="primaryForeground" /><View className="min-w-0 flex-1"><Text className="text-lg/5.5 font-semibold text-primary-foreground">{place.title}</Text><Text className="text-[13px]/4.5 text-primary-foreground">{place.detail}</Text></View></View>}
      <View className="flex-row gap-2.5">{measures.slice(0, 2).map((m) => <View key={m.id} className={cn("min-w-0 flex-1 rounded-[24px] px-3.5 py-3", HUES[m.hue].surface)}><Text className={cn("pt-1 text-[13px]/4.5 font-semibold", HUES[m.hue].text)}>{m.label}</Text><BigNumber className="text-[28px]/8.5">{m.value}</BigNumber>{m.status && <Status kind={m.status.kind}>{m.status.label}</Status>}</View>)}</View>
      {differences.length > 0 && <View className="rounded-[24px] border border-border bg-card px-4 pt-3.5 pb-1.5">
        <View className="flex-row items-center justify-between"><Text role="heading" className="font-semibold">{words.form ?? "Their form differs"}</Text><Text aria-live="polite" className="text-[13px]/4.5 text-muted-foreground">{leftToCheck(differences)}</Text></View>
        {differences.map((d) => <View key={d.id} className="mt-2 border-t border-border py-2.75"><Text className="font-semibold">{d.theirs}</Text><Text className="text-[13px]/4.5 text-muted-foreground">{d.chart}</Text>
          {d.choice ? <Enter className="min-h-11 flex-row items-center justify-between"><Status kind="normal" className="self-center">{d.choice === "theirs" ? "Added to the chart" : "Kept as it was"}</Status><Button variant="ghost" personOnly aria-label={`Undo: ${d.theirs}`} onPress={() => onChoose(d, null)} className="h-11">Undo</Button></Enter>
            : <View className="mt-2 flex-row gap-2"><Button variant="secondary" personOnly aria-label={`Keep the chart: ${d.kind}`} onPress={() => onChoose(d, "chart")} className="h-11 flex-1">Keep</Button><Button variant="secondary" personOnly aria-label={`${words.use ?? "Use theirs"}: ${d.theirs}`} onPress={() => onChoose(d, "theirs")} className="h-11 flex-1">{words.use ?? "Use theirs"}</Button></View>}</View>)}
      </View>}
    </Frame>
  )
}

export { ChartVisitScreen, type ChartVisitScreenProps }
