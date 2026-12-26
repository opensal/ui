import * as React from "react"
import { Pressable, View } from "react-native"

import { CHILD, CLINICIAN, PERSON } from "../../../shared/art/people"
import type { IconShape } from "../../../shared/icons"
import { ChevronRightIcon, LabResultIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, HUES, Panel, Tear, type Hue } from "../parts"

export type ClinicPerson = {
  id: string
  name: string
  hello: string
  child?: boolean
  visit: { day: string; time: string; who: string; where: string; action: string }
  result?: { title: string; from: string; note: string }
}
type ClinicHomeScreenProps = Insets & {
  clinic: string
  /** The person, and anyone they are allowed to act for. */
  people: ClinicPerson[]
  shortcuts: { id: string; label: string; icon: IconShape; hue: Hue; /** How many are new. */ count?: number }[]
  onShortcut: (id: string) => void
  onVisit: (person: ClinicPerson) => void
  onResult: (person: ClinicPerson) => void
  /** Your own photo of the clinician. Without one, a drawing stands in. */
  photo?: React.ReactNode
  bar?: React.ReactNode
}

/** The next visit as a ticket, everything else one tap away, and the newest result with a note from a person. */
function ClinicHomeScreen({ clinic, people, shortcuts, onShortcut, onVisit, onResult, photo, bar, ...edges }: ClinicHomeScreenProps) {
  const [who, setWho] = React.useState(people[0].id), p = people.find((x) => x.id === who)!, v = p.visit, rows = Array.from({ length: Math.ceil(shortcuts.length / 4) }, (_, r) => shortcuts.slice(r * 4, r * 4 + 4))
  return (
    <AppScreen {...edges} hue="blue" title={p.hello} subtitle={clinic} high className="gap-3.5" bar={bar} aside={people.length > 1 && <View role="radiogroup" aria-label="Whose health" className="flex-row">{people.map((x) => <Pressable key={x.id} role="radio" aria-checked={x.id === who} aria-label={x.name} onPress={() => setWho(x.id)} className="w-14.5 items-center gap-0.75 active:opacity-80"><View className={cn("size-12 items-center justify-end overflow-hidden rounded-full", x.child ? "bg-mint-pale" : "bg-studio-mist")}><Picture picture={x.child ? CHILD : PERSON} width={44} origins={{ eyes: [60, 58] }} /></View>{x.id === who && <View className="absolute -top-0.75 left-0.5 size-13.5 rounded-full border-3 border-blue" />}<Text className="text-[13px]/4.5 font-semibold">{x.name}</Text></Pressable>)}</View>} hero={
      <Pressable role="button" aria-label={`${v.day}, ${v.time}. ${v.who}, ${v.where}. ${v.action}`} onPress={() => onVisit(p)} className="mt-3.5 overflow-hidden rounded-[28px] bg-primary active:opacity-90">
        <View className="flex-row items-end pt-4 pr-2 pl-4.5"><View className="min-w-0 flex-1 pb-4"><Text className="text-sm/5.5 font-semibold text-primary-foreground">{v.day}</Text><Text className="mt-0.5 text-3xl/8.5 font-bold tracking-[-0.9px] text-primary-foreground">{v.time}</Text><Text className="mt-1.5 font-semibold text-primary-foreground">{v.who}</Text><Text className="text-sm/5.5 text-primary-foreground">{v.where}</Text></View>{photo ?? <Loop name="nod" style={{ transformOrigin: "bottom" }}><Picture picture={CLINICIAN} width={118} origins={{ eyes: [60, 58] }} /></Loop>}</View>
        <Tear className="border-navy-line" /><View className="flex-row items-center justify-between px-4.5 py-3"><Text className="font-semibold text-primary-foreground">{v.action}</Text><Icon icon={ChevronRightIcon} size={22} strokeWidth={2} color="primaryForeground" /></View>
      </Pressable>
    }>
      <View className="gap-3">{rows.map((row, r) => <View key={r} className="flex-row gap-1">{row.map((s, i) => <Enter key={s.id} delay={(r * 4 + i) * 50} className="min-w-0 flex-1"><Pressable role="button" aria-label={s.count ? `${s.label}, ${s.count} new` : s.label} onPress={() => onShortcut(s.id)} className="items-center gap-1.5 active:opacity-70"><View className={cn("size-15 items-center justify-center rounded-full", HUES[s.hue].surface)}><Icon icon={s.icon} size={26} color={HUES[s.hue].ink} />{!!s.count && <Enter how="pop" delay={500} className="absolute top-0 right-0 h-5.5 min-w-5.5 items-center rounded-full bg-status-critical-surface"><Text className="text-[13px]/5.5 font-bold text-status-critical">{s.count}</Text></Enter>}</View><Text className="text-[13px]/4.5 font-semibold">{s.label}</Text></Pressable></Enter>)}</View>)}</View>
      {p.result && <Panel className="px-4 py-3.5"><View className="flex-row items-center gap-3"><View className="size-11 items-center justify-center rounded-full bg-violet-surface"><Icon icon={LabResultIcon} size={24} color="violetForeground" /></View><View className="min-w-0 flex-1"><Text className="font-semibold">{p.result.title}</Text><Text className="text-sm/5.5 text-muted-foreground">{p.result.from}</Text></View></View><Text className="mt-2.5">{`“${p.result.note}”`}</Text><Button variant="secondary" className="mt-3 h-11" onPress={() => onResult(p)}>See the result</Button></Panel>}
    </AppScreen>
  )
}

export { ClinicHomeScreen, type ClinicHomeScreenProps }
