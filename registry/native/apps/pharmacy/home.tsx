import * as React from "react"
import { Pressable, View } from "react-native"

import { BAG } from "../../../shared/art/pharmacy"
import { ChatIcon } from "../../../shared/app-icons"
import { ChevronRightIcon, PhoneIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Panel, RoundButton, Tick, useSlim } from "../parts"
import { Bottle } from "./bottle"

export type PharmacyMedicine = {
  id: string
  name: string
  /** As it is on the label. */
  directions: string
  daysLeft: number
  /** How full the bottle is, from 0 to 1. */
  left: number
  /** Show the refill button. */
  low?: boolean
  asked?: boolean
}
export type PharmacyPerson = { id: string; name: string; color: "bg-sunshine" | "bg-pond-mist" | "bg-lilac"; medicines: PharmacyMedicine[]; pickup: string; pickupAction: string; /** Why this person can see these, when it isn't their own list. */ why?: string }
type PharmacyHomeScreenProps = Insets & {
  title?: string
  subtitle: string
  people: PharmacyPerson[]
  onRefill: (medicine: PharmacyMedicine) => void
  onPickup: (person: PharmacyPerson) => void
  onAsk: () => void
  onCall?: () => void
  bar?: React.ReactNode
}

/** What is ready, what is running low, and a pharmacist to ask. A family can share it, one person at a time. */
function PharmacyHomeScreen({ title = "Your pharmacy", subtitle, people, onRefill, onPickup, onAsk, onCall, bar, ...edges }: PharmacyHomeScreenProps) {
  const [who, setWho] = React.useState(people[0].id), person = people.find((p) => p.id === who)!, one = person.medicines.length === 1, slim = useSlim()
  return (
    <AppScreen {...edges} hue="amber" title={title} subtitle={subtitle} aside={onCall && <RoundButton icon={PhoneIcon} label="Call the pharmacy" onPress={onCall} />} bar={bar} className="gap-2.5 pt-3.5 pb-2" hero={<>
      <View role="radiogroup" aria-label="Whose medicines" className="mt-3 flex-row gap-2">{people.map((p) => { const on = p.id === who; return <Pressable key={p.id} role="radio" aria-checked={on} aria-label={p.name} onPress={() => setWho(p.id)} className={cn("h-11 flex-row items-center gap-2 rounded-full pr-4 pl-1.5 active:opacity-80", on ? "bg-foreground" : "bg-card")}><View className={cn("size-8 items-center justify-center rounded-full", p.color)}><Text className="text-sm/5.5 font-bold text-navy-ink">{p.name[0]}</Text></View><Text className={cn("font-semibold", on && "text-background")}>{p.name}</Text></Pressable> })}</View>
      <View className="mt-3 flex-row items-center gap-1.5"><View className="min-w-0 flex-1 items-start"><Text className="text-sm/5.5 font-semibold text-amber-foreground">{person === people[0] ? "For you" : `For ${person.name}`}</Text><Text className="mt-0.5 mb-2.5 text-[28px]/8.25 font-bold tracking-[-0.8px]">{person.pickup}</Text><Button className={cn("h-11 px-4.5", slim && "px-3")} onPress={() => onPickup(person)}>{person.pickupAction}</Button></View><Picture picture={BAG} width={142} origins={{ bag: [60, 112] }} /></View>
    </>}>
      <Panel key={who} aria-label="Medicines" className="overflow-hidden px-3.5"><View className="-mt-px">{person.medicines.map((m) => (
        <View key={m.id} className={cn("min-h-19.75 flex-row items-center gap-3 border-t border-border", one && "border-t-0")}><Bottle width={38} left={m.left} />
          <View className="min-w-0 flex-1"><Text className="font-semibold">{m.name}</Text><Text className="text-sm/4.5 text-muted-foreground">{m.directions}</Text><Text className={cn("text-sm/5.5 font-semibold tabular-nums", m.low ? "text-status-high" : "text-green-foreground")}>{m.daysLeft} days left</Text></View>
          {m.low && <Button aria-label={m.asked ? `Refill of ${m.name} asked for` : `Refill ${m.name}`} aria-pressed={!!m.asked} className={cn("h-11 px-4", m.asked && "bg-green-solid")} onPress={() => onRefill(m)}>{m.asked && <Enter how="pop"><Tick /></Enter>}{m.asked ? "Asked" : "Refill"}</Button>}
        </View>))}</View></Panel>
      {person.why && <Text className="px-1.5 text-sm/5 text-muted-foreground">{person.why}</Text>}
      <Enter><Pressable role="button" onPress={onAsk} className="flex-row items-center gap-3 rounded-[24px] bg-blue-surface px-4 py-3.5 active:opacity-80"><Icon icon={ChatIcon} size={24} color="blueForeground" /><View className="min-w-0 flex-1"><Text className="font-semibold">Ask a pharmacist</Text><Text className="text-sm/5.5 text-blue-foreground">Side effects, mixing medicines, anything</Text></View><Icon icon={ChevronRightIcon} size={20} /></Pressable></Enter>
    </AppScreen>
  )
}

export { PharmacyHomeScreen, type PharmacyHomeScreenProps }
