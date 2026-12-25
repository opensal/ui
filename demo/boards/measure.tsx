import * as React from "react"
import type { LabPanel, LabValue } from "../../registry/shared/blocks/labs"
import type { VitalRanges, VitalReading } from "../../registry/shared/blocks/vitals"
import { toF, toLb } from "../../registry/shared/blocks/vitals"
import { LabResults } from "../../registry/web/blocks/lab-results"
import { VitalsEntry } from "../../registry/web/blocks/vitals-entry"
import { VitalsHistory } from "../../registry/web/blocks/vitals-history"

/** Example ranges for an adult. A real clinic sets its own. */
const RANGES: VitalRanges = { systolic: { low: 90, high: 129, criticalHigh: 180 }, diastolic: { low: 60, high: 79, criticalHigh: 120 }, pulse: { low: 60, high: 100, criticalLow: 40, criticalHigh: 130 }, oxygen: { low: 95, high: 100, criticalLow: 90 }, temperature: { low: 97, high: 99.5, criticalLow: 95, criticalHigh: 104 }, breathing: { low: 12, high: 20, criticalLow: 8, criticalHigh: 30 } }
const PAST = { systolic: [150, 144, 141, 138, 142], pulse: [78, 80, 76, 75, 77], oxygen: [97, 98, 97, 96, 97], temperature: [98.2, 98.4, 98.0, 98.1, 98.3], weight: [181, 180.5, 179.8, 180.2, 179.6] }
const TREND = [["systolic", "Pressure", "systolic, mmHg"], ["pulse", "Pulse", "bpm"], ["oxygen", "Oxygen", "%"], ["temperature", "Temp", "°F"], ["weight", "Weight", "lb"]] as const, MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov"], LAB = ["Aug", "Sep", "Oct", "Nov"], LIPID = ["Jun", "Jul", "Aug", "Sep"]
const row = (name: string, value: string, unit: string, low: number | undefined, high: number | undefined, past: number[], more: Partial<LabValue> = {}, months = LAB): LabValue => ({ id: name, name, value, unit, range: { low, high }, history: past.map((v, i) => ({ label: months[i], value: v })), ...more })
const PANELS: LabPanel[] = [
  { id: "chem", name: "Blood chemistry", shortName: "chemistry", date: "2026-12-24", taken: "Taken today, 7:40 AM", results: [row("Potassium", "6.2", "mmol/L", 3.5, 5.1, [4.4, 4.6, 4.9, 5.3], { critical: true }), row("Creatinine", "1.32", "mg/dL", 0.55, 1.02, [1.12, 1.16, 1.18, 1.21]), row("eGFR", "48", "mL/min", 60, undefined, [58, 56, 54, 53]), row("Glucose", "148", "mg/dL", 70, 99, [161, 158, 152, 150], { corrected: "It was first reported as 184." }), row("Sodium", "139", "mmol/L", 135, 145, [140, 139, 141, 140])] },
  { id: "count", name: "Blood count", date: "2026-12-24", taken: "Taken today, 7:40 AM", results: [row("Hemoglobin", "11.4", "g/dL", 12, 15.5, [12.1, 11.9, 11.8, 11.6]), row("White cells", "6.8", "10⁹/L", 4, 11, [7.1, 6.5, 6.9, 7.0]), row("Platelets", "245", "10⁹/L", 150, 400, [251, 239, 248, 242])] },
  { id: "lipids", name: "Lipids", date: "2026-10-22", taken: "Taken 22 Oct 2026", acknowledged: { by: "Dr. Test", when: "today at 9:31 AM" }, results: [row("LDL cholesterol", "88", "mg/dL", undefined, 99, [141, 126, 104, 95], {}, LIPID), row("Triglycerides", "132", "mg/dL", undefined, 149, [188, 170, 151, 140], {}, LIPID)] },
  { id: "urine", name: "Urine culture", date: "2026-12-24", taken: "Taken today, 7:45 AM", preliminary: true, expected: "Final result expected 26 Dec.", results: [{ id: "Growth", name: "Growth", value: "None yet" }] },
]

export function Measure() {
  const [saved, setSaved] = React.useState<VitalReading[]>([]), [panels, setPanels] = React.useState(PANELS), [log, setLog] = React.useState<string[]>([])
  const points = (id: keyof typeof PAST) => { const r = saved.find((x) => x.id === id), value = r && (r.unit === "°C" ? toF(r.value) : r.unit === "kg" ? toLb(r.value) : r.value); return [...PAST[id].map((v, i) => ({ value: v, label: MONTHS[i], when: i === 4 ? "26 Nov" : undefined })), ...(value === undefined ? [] : [{ value: Math.round(value * 10) / 10, label: "Today", when: "today" }])] }
  return (
    <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <div className="grid grid-cols-3 items-start gap-6">
        <VitalsEntry data-spec="Vitals" className="col-span-2" ranges={RANGES} lastWeight={179.6} taken="Taken today, 9:26 AM, sitting" defaultValues={{ systolic: "136", diastolic: "82", pulse: "74", oxygen: "97", temperature: "98.1" }} onSave={(r, o) => { setSaved((s) => [...s.filter((x) => !r.some((y) => y.id === x.id)), ...r]); setLog((l) => [...l, JSON.stringify({ r, confirmed: o.confirmed })]); return { outcome: "applied" } }} />
        <VitalsHistory data-spec="Vitals trend" description="A new reading joins the line when you save it." vitals={TREND.map(([id, label, unit]) => ({ id, label, unit, range: id === "weight" ? undefined : RANGES[id], points: points(id) }))} />
      </div>
      <LabResults data-spec="Lab results" today="2026-12-24" panels={panels} onAcknowledge={(p, note) => { setLog((l) => [...l, `ack ${p.id}: ${note ?? ""}`]); setPanels((all) => all.map((x) => (x.id === p.id ? { ...x, acknowledged: { by: "Dr. Test", when: "today at 9:31 AM", note } } : x))); return { ok: true } }} />
      <output data-testid="log" className="hidden">{log.join("|")}</output>
    </main>
  )
}
