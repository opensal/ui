import * as React from "react"
import { View } from "react-native"

import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { PlusIcon, TabletIcon } from "../../shared/icons"
import { TAKING, type Taking } from "../../shared/specialty/at-home"
import { useSend } from "../../shared/specialty/use-send"
import { SentCard } from "../specialty/sent-card"
import { ChoiceList, StepProgress } from "../specialty/choice-list"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type CheckedMedicine = { id: string; name: string; /** "500 mg, twice a day with food" */ dose: string; /** "For diabetes" */ reason?: string }
type MedicineCheckScreenProps = Insets & { title?: string; medicines: CheckedMedicine[]; /** "before your visit on Monday" */ note?: string; defaultMedicine?: number; defaultAnswers?: Record<string, Taking>; onBack?: () => void; onAddMissing?: () => void; onSubmit: (answers: Record<string, Taking>, options: SaveOptions) => SaveResult | Promise<SaveResult> }

/** How they really take each medicine, one at a time. It never tells them to change one. */
function MedicineCheckScreen({ title = "Your medicines", medicines, note, defaultMedicine = 0, defaultAnswers = {}, onBack, onAddMissing, onSubmit, ...edges }: MedicineCheckScreenProps) {
  const [at, setAt] = React.useState(defaultMedicine), [answers, setAnswers] = React.useState(defaultAnswers), s = useSend(), m = medicines[at], answer = m ? (answers[m.id] ?? null) : null, last = at === medicines.length - 1, count = medicines.length
  if (s.sent || !m) return <Screen {...edges} title={title} onBack={onBack}>{m ? <SentCard>Your clinician goes through the answers with you.</SentCard> : <Text className="text-muted-foreground">No medicines on your list.</Text>}</Screen>
  const next = () => { if (!answer) return; if (!last) return setAt(at + 1); const open = medicines.findIndex((x) => !answers[x.id]); if (open >= 0) return setAt(open); return s.send((o) => onSubmit(answers, o)) }
  return (
    <Screen {...edges} title={title} onBack={at > 0 ? () => setAt(at - 1) : onBack} backLabel={at > 0 ? "Back to the last medicine" : undefined} className="grow" footer={<>
      {s.error && <Alert variant="destructive" title="Not sent.">{s.error}</Alert>}
      <Button size="lg" disabled={!answer} onPress={next}>{last ? "Send my answers" : "Next medicine"}</Button>{onAddMissing && <Button size="lg" variant="secondary" onPress={onAddMissing}><Icon icon={PlusIcon} size={20} />Add one that’s missing</Button>}
    </>}>
      <StepProgress step={at + 1} count={count}>{`${at + 1} of ${count}${note ? `, ${note}` : ""}`}</StepProgress>
      <Card className="flex-row items-center gap-3.5 px-4 py-4.5"><View className="size-14 items-center justify-center rounded-full bg-accent"><Icon icon={TabletIcon} size={28} color="accentForeground" /></View><View className="flex-1"><Text role="heading" className="text-xl/6.5 font-semibold">{m.name}</Text><Text className="text-muted-foreground">{m.dose}{m.reason && `\n${m.reason}`}</Text></View></Card>
      <Text className="px-1 pt-2 text-lg/6 font-semibold">How do you take it?</Text>
      <ChoiceList aria-label="How do you take it?" options={TAKING} value={answer} onValueChange={(v) => { s.changed(); setAnswers((a) => ({ ...a, [m.id]: v })) }} />
      <Text className="mt-auto px-1 text-sm/5 text-muted-foreground">Don’t change a medicine because of these questions. Your clinician goes through the answers with you.</Text>
    </Screen>
  )
}

export { MedicineCheckScreen, type CheckedMedicine, type MedicineCheckScreenProps }
