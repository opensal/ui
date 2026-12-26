import * as React from "react"
import { View } from "react-native"

import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { MILESTONE_ANSWERS, type MilestoneAnswer } from "../../shared/specialty/at-home"
import { useSend } from "../../shared/specialty/use-send"
import { SentCard } from "../specialty/sent-card"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Screen, type Insets } from "../ui/screen"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"

type MilestonesScreenProps = Insets & { title: string; intro: string; /** From your clinic. The kit has no list of its own. */ milestones: { id: string; text: string }[]; defaultAnswers?: Record<string, MilestoneAnswer>; onBack?: () => void; onSubmit: (answers: Record<string, MilestoneAnswer>, options: SaveOptions) => SaveResult | Promise<SaveResult> }

/** What a parent sees at home. "Not sure" is always an answer. */
function MilestonesScreen({ title, intro, milestones, defaultAnswers = {}, onBack, onSubmit, ...edges }: MilestonesScreenProps) {
  const [answers, setAnswers] = React.useState(defaultAnswers), [tried, setTried] = React.useState(false), s = useSend(), left = milestones.filter((m) => !answers[m.id])
  const send = () => { if (left.length) return setTried(true); return s.send((o) => onSubmit(answers, o)) }
  if (s.sent) return <Screen {...edges} title={title} onBack={onBack}><SentCard>They read your answers before the visit.</SentCard></Screen>
  return (
    <Screen {...edges} title={title} onBack={onBack} footer={<>{s.error && <Alert variant="destructive" title="Not sent.">{s.error}</Alert>}{tried && left.length > 0 && <Text role="alert" className="text-destructive">{left.length} still {left.length === 1 ? "needs" : "need"} an answer. Not sure is fine.</Text>}<Button size="lg" onPress={send}>Send to the clinic</Button></>}>
      <Text className="text-muted-foreground">{intro}</Text>
      {milestones.map((m) => <Card key={m.id} className="gap-2.5 px-3.5 pt-3 pb-3.5"><Text className="font-semibold">{m.text}</Text><Segmented answer size="lg" aria-label={m.text} options={MILESTONE_ANSWERS} value={answers[m.id] ?? null} onValueChange={(v) => { s.changed(); setAnswers((a) => ({ ...a, [m.id]: v })) }} /></Card>)}
    </Screen>
  )
}

export { MilestonesScreen, type MilestonesScreenProps }
