import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { BODY } from "../../shared/art/scenes"
import { CheckIcon, ChevronLeftIcon } from "../../shared/icons"
import { BODY_SPOTS } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Picture } from "../motion/picture"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { RoundButton, type Insets } from "./parts"

type FillBodyScreenProps = Insets & {
  question: string
  page: { at: number; of: number }
  /** The ids of the places they pressed, from BODY_SPOTS. Starts empty. */
  value: string[]
  onValueChange: (value: string[]) => void
  onBack: () => void
  onNext: () => unknown
}
const SCALE = 1.12, WIDTH = Math.round(BODY.width * SCALE)

/** The patient presses where it hurts. Every place is a button with a name, so it works without seeing the drawing. */
function FillBodyScreen({ top = 0, bottom = 0, question, page, value, onValueChange, onBack, onNext }: FillBodyScreenProps) {
  const picked = BODY_SPOTS.filter((s) => value.includes(s.id)), side = "text-[13px]/4.5 font-semibold text-status-draft"
  return (
    <View className="flex-1 bg-card"><View className="flex-1 bg-body-ground">
      <View className="w-full max-w-160 shrink-0 flex-row items-center gap-3 self-center pr-4 pl-2" style={{ paddingTop: top + 5 }}><RoundButton icon={ChevronLeftIcon} size={24} color="accentForeground" label="Back" onPress={onBack} /><View accessible role="img" aria-label={`Question ${page.at} of ${page.of}`} className="h-2.5 min-w-0 flex-1 rounded-full bg-card"><View className="h-2.5 rounded-full bg-primary" style={{ width: `${(page.at / page.of) * 100}%` }} /></View><Text className="px-2 font-semibold text-muted-foreground">{page.at} of {page.of}</Text></View>
      <Text role="heading" className="w-full max-w-160 self-center px-5 pt-3.5 text-3xl/9 font-bold tracking-[-0.8px]">{question}</Text><View aria-hidden className="w-full max-w-160 flex-row justify-between self-center px-5 py-1.5"><Text className={side}>Your right</Text><Text className={side}>Your left</Text></View>
      <ScrollView showsVerticalScrollIndicator={false} className="-mt-3.5 flex-1" contentContainerClassName="items-center"><View className="h-123" style={{ width: WIDTH }}><Picture picture={BODY} width={WIDTH} height={Math.round(BODY.height * SCALE)} />{BODY_SPOTS.map((s) => { const on = value.includes(s.id); return <Pressable key={s.id} role="checkbox" aria-label={s.label} aria-checked={on} onPress={() => onValueChange(on ? value.filter((v) => v !== s.id) : [...value, s.id])} className="absolute size-11.5 items-center justify-center" style={{ left: Math.round(s.at[0] * SCALE - 23), top: Math.round(s.at[1] * SCALE - 23) }}><Glide ms={500} className={cn("items-center justify-center rounded-full border-2 border-accent-foreground", on ? "size-10.5 bg-primary" : "size-5.5 border-dashed")}>{on && <Icon icon={CheckIcon} strokeWidth={2.4} color="primaryForeground" />}</Glide></Pressable> })}</View></ScrollView></View>
      <View className="-mt-7 shrink-0 rounded-t-[32px] bg-card px-5 pt-4.5" style={{ paddingBottom: Math.max(16, bottom) }}><View className="w-full max-w-152 gap-2.5 self-center"><View aria-live="polite" className="gap-2.5"><Text role="heading" className="text-xl/6.5 font-semibold">{picked.length ? picked.map((s) => s.label).join(", ") : "Nothing picked yet"}</Text><Text className="text-muted-foreground">{picked.length ? "You can tap more than one spot." : "Tap the spot that hurts."}</Text></View><Button size="lg" disabled={!picked.length} onPress={onNext}>Next</Button></View></View>
    </View>
  )
}

export { FillBodyScreen, type FillBodyScreenProps }
