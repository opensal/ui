"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { toast } from "@/components/opensal/ui/toast"
import type { Chart } from "@/data/chart"
import { loadChart } from "./actions"
import { ChartProvider, type Panel } from "./context"
import { ChartPanel } from "./panels"

type Got = { chart: Chart; me: { name: string; npi?: string; clinician: boolean } }
/** What to open: a panel, or a way to choose one when the chart is there. */
export type Ask = { patient: string; panel: Panel | ((chart: Chart) => Panel | null) }
/** Opens one panel of a chart from any page, so there is one safe way to do each thing. */
export function PatientPanel({ ask, onClose }: { ask: Ask; onClose: () => void }) {
  const router = useRouter(), [got, setGot] = React.useState<Got | null>(null), [panel, setPanel] = React.useState<Panel | null>(null), [note, setNote] = React.useState<Chart["visit"]["note"]>(), first = React.useRef({ ask, onClose })
  React.useEffect(() => {
    let on = true; const { ask: a, onClose: end } = first.current
    loadChart(a.patient).then((x) => { if (!on) return; const p = x && (typeof a.panel === "function" ? a.panel(x.chart) : a.panel); if (!x || !p) { toast.error("This can’t be opened", { description: "Open the chart to see what changed." }); end(); return } setGot(x); setNote(x.chart.visit.note); setPanel(p) }, () => { if (on) { toast.error("The chart didn’t open", { description: "Try again." }); end() } })
    return () => { on = false }
  }, [])
  // An order that was added has to show at once, so the chart is read again after every change.
  const open = (p: Panel) => { setPanel(p); void loadChart(ask.patient).then((x) => { if (x) setGot(x) }, () => {}) }
  if (!got || !panel || !note) return null
  const go = (tab: string) => { onClose(); router.push(`/patients/${got.chart.id}?tab=${tab}`) }
  return <ChartProvider value={{ ...got, tab: "summary", go, step: 0, toStep: (n) => go(`visit&step=${n + 1}`), test: null, showTest: () => go("results"), open, close: onClose, note, setNote: setNote as React.Dispatch<React.SetStateAction<Chart["visit"]["note"]>>, saveNote: async () => {}, reload: async () => { const x = await loadChart(got.chart.id); if (x) setGot(x) } }}><ChartPanel key={JSON.stringify(panel)} panel={panel} /></ChartProvider>
}
/** Keeps the panel that is open on a page. */
export function usePatientPanel() { const [ask, setAsk] = React.useState<Ask | null>(null); return { ask: (patient: string, panel: Ask["panel"]) => setAsk({ patient, panel }), panel: ask && <PatientPanel key={`${ask.patient}${String(typeof ask.panel === "function" ? "" : ask.panel.name)}`} ask={ask} onClose={() => setAsk(null)} /> } }
/** The medicine that a refill request is about. */
export const medicineIn = (name: string, what: "refill" | "refuse" | "dose") => (c: Chart): Panel | null => { const m = c.medicines.find((x) => x.name.toLowerCase().startsWith(name.split(",")[0].toLowerCase())); return m ? { name: what, medicine: m } : null }
