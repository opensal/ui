// The design boards, rebuilt with the real components. tests/design.test.mjs measures them against the design.
import * as React from "react"
import { LabTrend } from "../registry/web/charts/lab-trend"
import { Status } from "../registry/web/clinical/status"
import { Button } from "../registry/web/ui/button"
import { Card, CardTitle } from "../registry/web/ui/card"
import { Checkbox } from "../registry/web/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "../registry/web/ui/field"

const Row = (p: React.ComponentProps<"div">) => <div className="flex flex-wrap items-center gap-2.5" {...p} />
const Spec = ({ title, children }: { title: string; children: React.ReactNode }) => <Card data-spec={title}><CardTitle>{title}</CardTitle>{children}</Card>
const Icon = ({ d }: { d: string[] }) => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d.map((x) => <path key={x} d={x} />)}</svg>
const HBA1C = [["2025-03-15", 8.9], ["2025-06-15", 8.6], ["2025-09-15", 8.4], ["2025-12-15", 8.2], ["2026-03-15", 8.1], ["2026-06-15", 7.9], ["2026-09-15", 7.9], ["2026-12-15", 7.8]].map(([at, value]) => ({ at: `${at}T12:00:00`, value: value as number }))

export function Boards() {
  const [food, setFood] = React.useState(true), [told, setTold] = React.useState(false)
  return (
    <main className="grid w-360 grid-cols-3 items-start gap-6 bg-background p-16 text-sm">
      <div className="flex min-w-0 flex-col gap-6">
        <Spec title="Button">
          <Row><Button>Save note</Button><Button variant="outline">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive">Withdraw</Button></Row>
          <Row><Button variant="outline"><Icon d={["M12.001 4.00101V20.001", "M20.001 12.001L4.00098 12.001"]} />Add allergy</Button></Row>
          <Row><Button variant="outline" disabled>Disabled</Button><Button variant="outline" onClick={() => new Promise(() => {})}>Saving</Button></Row>
        </Spec>
        <Spec title="Form, label and text field">
          <Field name="dose" invalid><FieldLabel>Dose in mg</FieldLabel><Input defaultValue=".5" inputMode="decimal" /><FieldError>Write 0.5, with the zero first</FieldError></Field>
          <Field name="record" disabled><FieldLabel>Record number</FieldLabel><Input className="font-mono" defaultValue="DEMO-0042" /><FieldDescription>Set by the clinic</FieldDescription></Field>
          <Row><Button>Send for review</Button><Button variant="ghost">Cancel</Button></Row>
        </Spec>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <Spec title="Checkbox">
          <label className="flex min-h-7 cursor-pointer items-center gap-2.5"><Checkbox checked={food} onCheckedChange={(v) => setFood(v === true)} />Take with food</label>
          <label className="flex min-h-7 cursor-pointer items-center gap-2.5"><Checkbox checked={told} onCheckedChange={(v) => setTold(v === true)} />Patient reported this medicine</label>
        </Spec>
        <Spec title="Badge"><div className="flex flex-wrap items-center gap-2"><Status kind="high" /><Status kind="low" /><Status kind="critical" /><Status kind="normal" /></div></Spec>
        <Spec title="Status"><div className="flex flex-wrap items-center gap-2"><Status kind="pending" /><Status kind="draft" /><Status kind="stale">Stale, 3 h old</Status></div></Spec>
      </div>
      <LabTrend data-spec="Lab trend" title="Lab trend" summary="HbA1c fell from 8.9 to 7.8% in 21 months. Still above range." name="HbA1c" unit="%" spacing="even" range={{ low: 4, high: 5.6 }} points={HBA1C} />
    </main>
  )
}
