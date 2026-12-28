import * as React from "react"
import { Pressable, TextInput, View } from "react-native"

import { pickMany, unanswered, type FillAnswers, type FillQuestion } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Text } from "../ui/text"
import { FootBar, Frame, TopBar, type Insets } from "./parts"

type FillPageScreenProps = Insets & {
  title: string
  /** Such as "Example Clinic. Saved as you go". */
  detail?: string
  page: { at: number; of: number }
  questions: FillQuestion[]
  /** Starts empty. Nothing is chosen for the patient. */
  answers: FillAnswers
  onAnswer: (question: FillQuestion, answer: string | string[]) => void
  onBack: () => void
  onNext: () => unknown
  next?: string
}

/** A page of an intake form for the patient. */
function FillPageScreen({ top, bottom, title, detail, page, questions, answers, onAnswer, onBack, onNext, next = "Next" }: FillPageScreenProps) {
  const [tried, setTried] = React.useState(false), missing = tried ? unanswered(questions, answers).map((q) => q.id) : []
  return (
    <Frame contentClassName="gap-4 pt-0.5" head={<TopBar top={top} title={title} detail={detail} onBack={onBack} />} foot={<FootBar bottom={bottom}><Button size="lg" onPress={() => { if (unanswered(questions, answers).length) return setTried(true); return onNext() }} className="flex-1">{next}</Button></FootBar>}>
      <View accessible role="img" aria-label={`Page ${page.at} of ${page.of}`} className="flex-row items-center gap-1.5">{Array.from({ length: page.of }, (_, i) => <View key={i} className={cn("h-2 flex-1 rounded-full", i < page.at ? "bg-primary" : "bg-blue-soft")} />)}</View>
      {questions.map((q) => {
        const now = answers[q.id], list = Array.isArray(now) ? now : [], title = <Text role="heading" className="text-lg/5.5 font-semibold">{q.text}</Text>
        return (
          <View key={q.id}>{title}
            {q.kind === "text" ? <TextInput multiline textAlignVertical="top" accessibilityLabel={q.text} value={typeof now === "string" ? now : ""} onChangeText={(v) => onAnswer(q, v)} className={cn("mt-2 min-h-18.5 rounded-[22px] border border-input bg-card px-4.5 py-3 font-sans text-base/6 text-foreground tabular-nums focus:border-ring", missing.includes(q.id) && "border-destructive")} />
              : q.kind === "one" ? <View role="radiogroup" aria-label={q.text} className="mt-2 gap-2">{q.options?.map((o) => { const on = now === o; return <Pressable key={o} role="radio" aria-checked={on} aria-label={o} onPress={() => onAnswer(q, o)} className={cn("min-h-12.5 justify-center rounded-[25px] border px-5 py-2 active:opacity-80", on ? "border-accent-foreground bg-accent" : "border-input bg-card")}><Text className={on ? "font-semibold text-accent-foreground" : "font-medium"}>{o}</Text></Pressable> })}</View>
                : <View role="group" aria-label={q.text}><Text className="mb-2 text-muted-foreground">{q.hint ?? "Tap all that fit"}</Text><View className="flex-row flex-wrap gap-2">{q.options?.map((o) => { const on = list.includes(o); return <Pressable key={o} role="checkbox" aria-checked={on} aria-label={o} onPress={() => onAnswer(q, pickMany(list, o, q.none))} className={cn("h-11.5 justify-center rounded-full px-4 active:opacity-80", on ? "bg-primary" : "bg-accent")}><Text className={cn("font-semibold", on ? "text-primary-foreground" : "text-accent-foreground")}>{o}</Text></Pressable> })}</View></View>}
            {missing.includes(q.id) && <Text role="alert" className="mt-2 font-semibold text-destructive">Please answer this one</Text>}
          </View>
        )
      })}
    </Frame>
  )
}

export { FillPageScreen, type FillPageScreenProps }
