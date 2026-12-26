import * as React from "react"
import { View } from "react-native"

import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { ANSWER } from "../../shared/specialty/teeth"
import { useSend } from "../../shared/specialty/use-send"
import { Status } from "../clinical/status"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type PatientStep = { id: string; /** "Today", "Next visit" */ when: string; title: string; /** What it is and what happens if they wait, in plain words. */ why: string; picture?: React.ReactNode; answer: keyof typeof ANSWER }
type TreatmentPlanScreenProps = Insets & { title?: string; intro: string; steps: PatientStep[]; onBack?: () => void; onAsk?: (step: PatientStep) => void; /** The patient's own yes or no. */ onAnswer: (step: PatientStep, agreed: boolean, options: SaveOptions) => SaveResult | Promise<SaveResult> }

/** The dentist's plan in the patient's words. Nothing counts as agreed until they say so. */
function TreatmentPlanScreen({ title = "Your treatment plan", intro, steps, onBack, onAsk, onAnswer, ...edges }: TreatmentPlanScreenProps) {
  const waiting = steps.find((s) => s.answer === "waiting"), s = useSend(), reply = (agreed: boolean) => waiting && s.send((o) => onAnswer(waiting, agreed, o))
  return (
    <Screen {...edges} title={title} onBack={onBack} footer={(waiting || s.error) && <>
      {s.error && <Alert variant="destructive" title="Not saved.">{s.error}</Alert>}
      {waiting && <><Button size="lg" personOnly onPress={() => reply(true)}>Agree to {waiting.when.toLowerCase()}</Button><Button size="lg" variant="ghost" personOnly onPress={() => reply(false)}>Not now</Button></>}
    </>}>
      <Text className="text-muted-foreground">{intro}</Text>
      {steps.map((x) => (
        <Card key={x.id} className={x.picture ? "gap-3.5 p-4" : "gap-3 p-4"}>
          <View className="flex-row items-center justify-between gap-3"><Text role="heading" className="shrink text-lg/6 font-semibold">{x.when}</Text>{x.answer === "agreed" ? <Status kind="normal">You agreed</Status> : x.answer === "waiting" ? <Status kind="pending">Your answer</Status> : x.answer === "declined" ? <Status kind="stale">You said no</Status> : <Status kind="draft">Not booked</Status>}</View>
          <View className="flex-row items-center gap-3.5">{x.picture}<View className="flex-1"><Text className="font-semibold">{x.title}</Text><Text className="text-muted-foreground">{x.why}</Text></View></View>
          {x.answer === "waiting" && onAsk && <Button variant="secondary" className="self-start" onPress={() => onAsk(x)}>Ask a question</Button>}
        </Card>
      ))}
      <Alert>You can change your mind at any time before treatment starts.</Alert>
    </Screen>
  )
}

export { TreatmentPlanScreen, type PatientStep, type TreatmentPlanScreenProps }
