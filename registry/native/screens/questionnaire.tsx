import * as React from "react"
import { View } from "react-native"

import { useQuestionnaire, type QuestionnaireOptions } from "../../shared/specialty/at-home"
import { SentCard } from "../specialty/sent-card"
import { ChoiceList, StepProgress } from "../specialty/choice-list"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type QuestionnaireScreenProps = Insets & QuestionnaireOptions & { title: string; /** Who reads the answers: "Dr. Test" */ reader: string; onBack?: () => void; /** Opens who to call. It is always one press away. */ onHelp: () => void }

/** One question on each screen. The words are the questionnaire's own. */
function QuestionnaireScreen({ title, reader, onBack, onHelp, top, bottom, ...options }: QuestionnaireScreenProps) {
  const q = useQuestionnaire(options), { form } = options
  if (q.sent) return <Screen title={title} onBack={onBack} top={top} bottom={bottom}><SentCard>{`${reader} reads your answers before you meet.`}</SentCard><Button variant="secondary" size="lg" onPress={onHelp}>See who to call</Button></Screen>
  return (
    <Screen title={title} onBack={q.back ?? onBack} backLabel={q.back ? "Back to the last question" : undefined} top={top} bottom={bottom} className="grow" footer={<>
      {q.error && <Alert variant="destructive" title="Not sent.">{q.error}</Alert>}
      <Button size="lg" disabled={q.answer === null} onPress={q.next}>{q.last ? "Send my answers" : "Next"}</Button>
    </>}>
      <StepProgress step={q.at + 1} count={q.count}>{`Question ${q.at + 1} of ${q.count}`}</StepProgress>
      <View className="gap-2 px-1 pt-5 pb-2"><Text className="text-muted-foreground">{form.lead}</Text><Text role="heading" className="text-[26px]/8.25 font-semibold tracking-[-0.6px]">{q.question.text}</Text></View>
      <ChoiceList aria-label="Your answer" options={form.answers.map((a, value) => ({ value, label: a.text }))} value={q.answer} onValueChange={q.choose} />
      {q.needsHelp && <Alert variant="destructive" title="You don’t have to wait for your visit.">You can talk to someone now.</Alert>}
      {q.needsHelp && <Button size="lg" onPress={onHelp}>See who to call</Button>}
      <Text className="mt-auto px-1 text-sm/5 text-muted-foreground">{`There are no wrong answers. ${reader} reads them before you meet. If you need help now, `}<Text role="link" onPress={onHelp} className="text-sm/5 font-semibold text-accent-foreground underline">see who to call</Text>.</Text>
    </Screen>
  )
}

export { GAD7, PHQ9 } from "../../shared/specialty/questionnaires"
export { QuestionnaireScreen, type QuestionnaireScreenProps }
