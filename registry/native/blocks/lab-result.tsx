import { View } from "react-native"

import { labLevel, useLabs, type AcknowledgeResult, type LabPanel, type LabValue } from "../../shared/blocks/labs"
import { formatDate, today as todayHere, type PlainDate } from "../../shared/dates"
import { LabTrend } from "../charts/lab-trend"
import { Status } from "../clinical/status"
import type { TrendPoint } from "../../shared/lab-trend"
import { cn } from "../lib/utils"
import type { SaveOptions } from "../../shared/clinical"
import { ChevronLeftIcon, ClockIcon, TestTubeIcon } from "../../shared/icons"
import { Tag } from "../clinical/tag"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card, CardTitle } from "../ui/card"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type LabResultProps = Insets & {
  panel: LabPanel
  result: LabValue
  /** Whose result it is, so nobody acts on the wrong chart. */
  patientName: string
  recordNumber?: string
  /** Earlier results with their dates, oldest first, without this one. */
  earlier?: { date: PlainDate; value: string }[]
  /** "Rising since August." */
  summary?: string
  onAcknowledge?: (panel: LabPanel, note: string | undefined, options: SaveOptions) => AcknowledgeResult | Promise<AcknowledgeResult>
  onBack?: () => void
  today?: PlainDate
}

/** One result, big, with where it came from. A critical one needs a note before it can be acknowledged. */
function LabResult({ panel, result, patientName, recordNumber, earlier = [], summary, onAcknowledge, onBack, today = todayHere(), top = 0, bottom }: LabResultProps) {
  const l = useLabs({ panels: [panel], today, onAcknowledge }), level = labLevel(result), range = result.range, both = range?.low !== undefined && range.high !== undefined ? { low: range.low, high: range.high } : undefined, noon = (d: PlainDate) => `${d}T12:00:00`
  const points: TrendPoint[] = [...earlier.map((e) => ({ at: noon(e.date), value: Number(e.value) })), { at: noon(panel.date), value: Number(result.value), status: result.critical ? "critical" : undefined, label: panel.date === today ? "Today" : undefined }]
  return (
    <Screen top={top - 8} bottom={bottom} className="gap-3.5 pb-3" footer={panel.acknowledged ? <Alert variant="success">{`Acknowledged by ${panel.acknowledged.by}, ${panel.acknowledged.when}.${panel.acknowledged.note ? ` ${panel.acknowledged.note}` : ""}`}</Alert> : panel.preliminary ? <Text className="text-center text-muted-foreground">You can acknowledge this once it is final.</Text> : onAcknowledge && <>
      {l.asking && <Field invalid={!!l.noteError}><FieldLabel>What did you do about it?</FieldLabel><Input placeholder="For example, called the patient" value={l.note} onChangeText={l.write} /><FieldError>{l.noteError ?? ""}</FieldError></Field>}
      {l.error && <Alert variant="destructive" title="Not acknowledged yet.">{l.error}</Alert>}
      <View className="gap-2"><Button size="lg" personOnly onPress={l.acknowledge}>Acknowledge result</Button><Text className="text-center text-sm/5 text-muted-foreground">Your name and the time are added to the chart.</Text></View>
    </>}>
      <View className="-ml-2.5 flex-row items-center gap-1">{onBack && <Button variant="ghost" size="icon" aria-label="Back to summary" onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} color="accentForeground" /></Button>}<Text className={cn("text-sm/5.5 text-muted-foreground", !onBack && "pl-2.5")}>{patientName}{recordNumber && <>, <Text className="font-mono text-sm/5.5 text-muted-foreground">{recordNumber}</Text></>}</Text></View>
      <View className="flex-row items-end justify-between">
        <View className="gap-1"><Text role="heading" className="text-lg/6 font-semibold">{result.name}</Text><View className="flex-row items-baseline gap-1"><Text className={cn("-my-[5px] text-5xl/[62px] font-semibold tracking-[-1px] tabular-nums", level === "critical" && "text-destructive")}>{result.value}</Text><Text className="text-muted-foreground">{result.unit}</Text></View></View>
        {result.flag === "abnormal" && level !== "critical" ? <Tag tone="pending" icon={TestTubeIcon} className="mb-2 self-end">Abnormal</Tag> : level ? <Status kind={level} className="mb-2 self-end" /> : panel.preliminary && <Tag tone="draft" icon={ClockIcon} className="mb-2 self-end">Preliminary</Tag>}
      </View>
      {result.corrected && <Alert title="Corrected by the lab.">{result.corrected}</Alert>}
      {earlier.length > 0 && Number.isFinite(Number(result.value)) && <Card className="gap-2.5 px-3.5 pt-3.5 pb-2"><Text className="text-sm/5 text-muted-foreground">{[summary, both && `Range ${both.low} to ${both.high} ${result.unit ?? ""}`].filter(Boolean).join(" ")}</Text><LabTrend name={result.name} unit={result.unit ?? ""} spacing="even" range={both} points={points} /></Card>}
      {earlier.length > 0 && <Card className="pb-0.5"><CardTitle className="pb-2">Earlier results</CardTitle>{[...earlier].reverse().slice(0, 3).map((e) => { const was = labLevel({ ...result, value: e.value, critical: false, flag: undefined }); return <View key={e.date} className="min-h-[47px] flex-row items-center gap-3 border-t border-border"><Text className="flex-1">{formatDate(e.date).slice(0, -5)}</Text><Text className="font-semibold tabular-nums">{e.value}</Text><View className="w-23 items-end">{was && <Status kind={was} className="self-end" />}</View></View> })}</Card>}
    </Screen>
  )
}

export { LabResult, type LabResultProps }
