import * as React from "react"
import { View } from "react-native"

import { ANSWERS, INTAKE_STEPS, useIntake, type IntakeOptions } from "../../shared/blocks/intake"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Screen, type Insets } from "../ui/screen"
import { SegmentedField } from "../ui/segmented"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"
import { DoneMark } from "./done"

type IntakeProps = Insets & IntakeOptions & { title?: string }

/** One step to a screen. "Not sure" is always an answer, and nothing is sent until the person has checked it. */
function Intake({ defaultAnswers, defaultStep, onSubmit, title = "Before your visit", top, bottom }: IntakeProps) {
  const f = useIntake({ defaultAnswers, defaultStep, onSubmit }), { answers: a, set, step } = f
  if (f.done) return <Screen title={title} top={top} bottom={bottom}><View role="status" accessibilityLiveRegion="polite" className="items-start gap-3.5 py-10"><DoneMark /><View><Text className="text-lg/6 font-semibold">Sent to the clinic</Text><Text className="text-muted-foreground">{f.doneText}</Text></View><Button variant="secondary" onPress={f.restart}>Start again</Button></View></Screen>
  return (
    <Screen title={title} top={top} bottom={bottom} footer={<View className="flex-row gap-2.5"><Button variant="secondary" size="lg" className="w-26" disabled={step === 0} onPress={f.back}>Back</Button><Button size="lg" className="flex-1" onPress={f.next}>{f.last ? "Send to clinic" : "Next"}</Button></View>}>
      <View accessible role="progressbar" aria-label={`Step ${step + 1} of ${INTAKE_STEPS.length}, ${INTAKE_STEPS[step]}`} accessibilityValue={{ min: 1, max: INTAKE_STEPS.length, now: step + 1 }} className="flex-row gap-1.5">{INTAKE_STEPS.map((name, i) => <View key={name} className="flex-1 gap-1.5"><View className={cn("h-1 rounded-[2px]", i <= step ? "bg-primary" : "bg-border")} /><Text className={cn("text-[13px]/4.5", i !== step && "text-muted-foreground")}>{name}</Text></View>)}</View>
      {step === 0 && <><Field><FieldLabel>Preferred name</FieldLabel><Input placeholder="What should we call you?" value={a.preferredName} onChangeText={(preferredName) => set({ preferredName })} /></Field><Field><FieldLabel>Phone</FieldLabel><Input inputMode="tel" autoComplete="tel" value={a.phone} onChangeText={(phone) => set({ phone })} /></Field><Text className="text-muted-foreground">Your name and date of birth came from your booking.</Text></>}
      {step === 1 && <>
        <SegmentedField label="Do you have any allergies?" options={ANSWERS} value={a.hasAllergies} onValueChange={(hasAllergies) => set({ hasAllergies })} />
        {a.hasAllergies === "yes" && <><Field invalid={!!f.needsAllergy}><FieldLabel>What are you allergic to?</FieldLabel><Input placeholder="For example, penicillin" value={a.allergicTo} onChangeText={(allergicTo) => set({ allergicTo })} /><FieldError>{f.needsAllergy ?? ""}</FieldError></Field><Field><FieldLabel>What happens?</FieldLabel><Input placeholder="For example, hives" value={a.reaction} onChangeText={(reaction) => set({ reaction })} /></Field></>}
        {a.hasAllergies === "unsure" && <Alert>That is fine. Someone will go through it with you.</Alert>}
      </>}
      {step === 2 && <><SegmentedField label="Do you take any medicines?" options={ANSWERS} value={a.takesMedicines} onValueChange={(takesMedicines) => set({ takesMedicines })} />{a.takesMedicines === "yes" && <Field><FieldLabel>List them, with the dose if you know it</FieldLabel><Textarea placeholder="Include vitamins and anything you buy yourself" value={a.medicines} onChangeText={(medicines) => set({ medicines })} /></Field>}</>}
      {step === 3 && <><Text role="heading" className="font-semibold">Check your answers</Text><View>{f.review.map((r) => <View key={r.question} className="flex-row items-center gap-3 border-t border-border py-3"><View className="min-w-0 flex-1"><Text className="text-muted-foreground">{r.question}</Text><Text>{r.answer}</Text></View><Button variant="link" size="link" aria-label={`Edit ${r.question.toLowerCase()}`} onPress={() => f.edit(r.step)}>Edit</Button></View>)}</View></>}
      {f.needsAnswer && <Alert variant="destructive">Choose an answer to go on.</Alert>}
      {f.error && <Alert variant="destructive" title="Not sent.">{f.error}</Alert>}
    </Screen>
  )
}

export { Intake, type IntakeProps }
