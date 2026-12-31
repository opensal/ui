import { View } from "react-native"

import type { SaveOptions } from "../../shared/clinical"
import { useRefill, type Refill, type RefillAnswer, type RefillCheck, type Sent } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel } from "../ui/field"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"
import { useRoom } from "./parts"

type RefillRequestProps = {
  /** Whose medicine it is, so nobody answers for the wrong person. */
  name: string
  /** "Asked by Main Street Pharmacy" */
  from?: string
  refill: Refill
  /** What to look at first, from your own records and rules. */
  checks?: RefillCheck[]
  onAnswer: (answer: RefillAnswer, options: SaveOptions) => Sent | Promise<Sent>
  /** Set once somebody answered: "Approved by Dr. Test, today at 9:31". */
  answered?: string
  className?: string
}

/** Answering a request for more of a medicine. Only a person can answer. Saying no needs a reason, and so does saying yes to something critical. */
function RefillRequest({ name, from, refill, checks = [], onAnswer, answered, className }: RefillRequestProps) {
  const r = useRefill(checks, onAnswer), [room, measure] = useRoom(), wide = room >= 744, facts = [["How many", refill.amount], ["Refills after this", refill.refills === undefined ? "Not given" : String(refill.refills || "None")], ["Last given", refill.lastGiven ?? "Not given"]]
  return (
    <View onLayout={measure} className={cn("gap-4", className)}>
      <View className={cn("gap-4", wide && "flex-row items-start")}>
        <View className={cn("rounded-card border border-border bg-card px-4.5 pt-4 pb-1.5", wide && "min-w-0 flex-1")}><Text className="text-sm/5 text-muted-foreground">{[name, from].filter(Boolean).join(". ")}</Text><Text role="heading" className="pt-0.5 text-xl/7 font-semibold tracking-[-0.3px]">{refill.medicine}</Text><Text className="pb-2.5 text-muted-foreground">{refill.directions}</Text>{facts.map(([k, v]) => <View key={k} accessible className="flex-row justify-between gap-4 border-t border-border py-2.75"><Text className="shrink text-muted-foreground">{k}</Text><Text className="shrink text-right font-semibold">{v}</Text></View>)}</View>
        {checks.length > 0 && <View className={cn("gap-2.5", wide && "min-w-0 flex-1")}><Text role="heading" className="text-lg/6 font-semibold">Before you say yes</Text><View className="overflow-hidden rounded-card border border-border bg-card">{checks.map((c, at) => <View key={c.id} accessible className={cn("min-h-15 flex-row items-center gap-3 px-4 py-2.5", at > 0 && "border-t border-border")}><View className="min-w-0 flex-1"><Text className="font-semibold">{c.label}</Text>{c.detail && <Text className="text-sm/5 text-muted-foreground">{c.detail}</Text>}</View><Status kind={c.status} className="shrink-0 self-center">{c.word}</Status></View>)}</View></View>}
      </View>
      {answered ? <Alert variant="success">{answered}</Alert> : <>
        {r.asking && <Field invalid={r.missing}><FieldLabel>{r.asking === "declined" ? "Why not? The pharmacy and the patient see this." : "Why is it safe this time?"}</FieldLabel><Textarea autoFocus value={r.reason} onChangeText={r.setReason} /><FieldError>Write a reason first</FieldError></Field>}
        {r.error && <Alert variant="destructive" title="Not answered yet.">{r.error}</Alert>}
        <View className={cn("flex-row flex-wrap gap-2.5", room >= 512 && "justify-end")}>{r.asking && <Button size="lg" variant="ghost" disabled={r.busy} onPress={r.back}>Back</Button>}{r.asking !== "approved" && <Button size="lg" personOnly variant={r.asking ? "destructive" : "secondary"} className={cn(room < 512 && r.asking && "grow")} disabled={r.busy} onPress={r.decline}>{r.asking ? "Send the no" : "Say no"}</Button>}{r.asking !== "declined" && <Button size="lg" personOnly className={cn(room < 512 && "grow")} disabled={r.busy} onPress={r.approve}>Approve</Button>}</View>
      </>}
    </View>
  )
}

export { RefillRequest, type RefillRequestProps }
