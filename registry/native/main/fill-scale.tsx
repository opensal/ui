import * as React from "react"
import { View } from "react-native"

import { BellIcon, ChevronLeftIcon } from "../../shared/icons"
import { LanguageIcon } from "../../shared/main-icons"
import { PAIN_WORDS } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Enter, Glide } from "../motion/motion"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { FootBar, Frame, PillButton, RoundButton, type Insets } from "./parts"

type FillScaleScreenProps = Insets & {
  question: string
  page: { at: number; of: number }
  /** Null until the patient has moved the slider. It never starts on a number. */
  value: number | null
  onValueChange: (value: number) => void
  /** From 0 up, one for each number. */
  words?: string[]
  ends?: [string, string]
  /** From this number the message is shown. Your app has to tell the clinic too. */
  urgentFrom?: number
  urgentMessage?: string
  language?: string
  onLanguage?: () => void
  onBack: () => void
  onNext: () => unknown
}

/** One question on the whole screen, answered from 0 to 10. */
function FillScaleScreen({ top = 0, bottom, question, page, value, onValueChange, words = PAIN_WORDS, ends = ["No pain", "Worst ever"], urgentFrom = 7, urgentMessage, language, onLanguage, onBack, onNext }: FillScaleScreenProps) {
  const urgent = value !== null && value >= urgentFrom
  return (
    <Frame contentClassName="gap-0 px-5 pt-6.5 pb-0" foot={<FootBar bottom={bottom}><Button size="lg" disabled={value === null} onPress={onNext} className="flex-1">Next</Button></FootBar>}
      head={<View className="w-full max-w-160 shrink-0 flex-row items-center gap-3 self-center pr-4 pl-2" style={{ paddingTop: top + 5 }}><RoundButton icon={ChevronLeftIcon} size={24} color="accentForeground" label="Back" onPress={onBack} /><View accessible role="img" aria-label={`Question ${page.at} of ${page.of}`} className="h-2.5 min-w-0 flex-1 rounded-full bg-blue-soft"><Glide className="h-2.5 rounded-full bg-primary" style={{ width: `${(page.at / page.of) * 100}%` }} /></View>{onLanguage && <PillButton icon={LanguageIcon} aria-label={`Language, ${language}`} onPress={onLanguage} className="px-2">{language ?? ""}</PillButton>}</View>}>
      <Text role="heading" className="text-[32px]/9.5 font-bold tracking-[-0.9px]">{question}</Text>
      <View aria-live="polite" className="flex-1 items-center justify-center py-6"><Text className={cn("text-[112px]/29 font-bold tracking-[-1px] tabular-nums", value === null ? "text-input" : urgent ? "text-amber-foreground" : "text-accent-foreground")}>{value ?? "–"}</Text><Text className="text-xl/6.5 font-semibold">{value === null ? "Move the slider" : words[value]}</Text></View>
      <Slide value={value} max={words.length - 1} words={words} label={question} onValueChange={onValueChange} />
      <View className="mx-0.5 mt-2 mb-4.5 flex-row justify-between"><Text className="text-muted-foreground">{ends[0]}</Text><Text className="text-muted-foreground">{ends[1]}</Text></View>
      {urgent && !!urgentMessage && <Enter role="status" className="mb-3.5 flex-row items-center gap-3 rounded-[24px] bg-amber-surface px-4 py-3.5"><Icon icon={BellIcon} size={24} color="amberForeground" /><Text className="min-w-0 flex-1 font-semibold text-amber-foreground">{urgentMessage}</Text></Enter>}
    </Frame>
  )
}

/** A thick line with a round handle. Swipe up and down with a screen reader. */
function Slide({ value, max, words, label, onValueChange }: { value: number | null; max: number; words: string[]; label: string; onValueChange: (value: number) => void }) {
  const [width, setWidth] = React.useState(0), set = (n: number) => onValueChange(Math.max(0, Math.min(max, Math.round(n)))), from = (x: number) => { if (width) set(((x - 20) / (width - 40)) * max) }
  return (
    <View accessible role="slider" accessibilityRole="adjustable" aria-label={`${label} From 0 to ${max}`} accessibilityValue={{ min: 0, max, now: value ?? 0, text: value === null ? "No answer yet" : `${value}, ${words[value]}` }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => set(value === null ? 0 : value + (e.nativeEvent.actionName === "increment" ? 1 : -1))}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => from(e.nativeEvent.locationX)} onResponderMove={(e) => from(e.nativeEvent.locationX)} className="h-11 justify-center">
      <View pointerEvents="none" className="h-4 w-full rounded-full bg-blue-soft" /><View pointerEvents="none" className={cn("absolute size-10 rounded-full border-4 border-primary-foreground", value === null ? "bg-input" : "bg-primary")} style={{ left: ((value ?? 0) / max) * Math.max(0, width - 40) }} />
    </View>
  )
}

export { FillScaleScreen, type FillScaleScreenProps }
