import * as React from "react"
import { AllergyIcon, PlusIcon, PrinterIcon } from "../../registry/shared/icons"
import { Status } from "../../registry/web/clinical/status"
import { Alert } from "../../registry/web/ui/alert"
import { Avatar } from "../../registry/web/ui/avatar"
import { Button } from "../../registry/web/ui/button"
import { Checkbox } from "../../registry/web/ui/checkbox"
import { EmptyState } from "../../registry/web/ui/empty-state"
import { Field, FieldDescription, FieldError, FieldLabel, Input, Textarea } from "../../registry/web/ui/field"
import { Icon } from "../../registry/web/ui/icon"
import { Option } from "../../registry/web/ui/option"
import { Progress } from "../../registry/web/ui/progress"
import { Radio, RadioGroup } from "../../registry/web/ui/radio-group"
import { Select } from "../../registry/web/ui/select"
import { Separator } from "../../registry/web/ui/separator"
import { Skeleton } from "../../registry/web/ui/skeleton"
import { Slider } from "../../registry/web/ui/slider"
import { Spinner } from "../../registry/web/ui/spinner"
import { Switch } from "../../registry/web/ui/switch"
import { Column, Page, Row, Spec } from "./parts"

const SEVERITY = ["Moderate", "Mild", "Severe", "Unknown"].map((label) => ({ value: label.toLowerCase(), label }))

export function Wave1() {
  const [food, setFood] = React.useState(true), [told, setTold] = React.useState(false), [smoking, setSmoking] = React.useState("stopped"), [pain, setPain] = React.useState(4)
  return (
    <Page>
      <Column>
        <Spec title="Button">
          <Row><Button>Save note</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive">Withdraw</Button></Row>
          <Row><Button variant="secondary"><Icon icon={PlusIcon} />Add allergy</Button><Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button></Row>
          <Row><Button variant="secondary" disabled>Disabled</Button><Button variant="secondary" onClick={() => new Promise(() => {})}>Saving</Button></Row>
        </Spec>
        <Spec title="Form, label and text field">
          <Field name="dose" invalid><FieldLabel>Dose in mg</FieldLabel><Input defaultValue=".5" inputMode="decimal" /><FieldError>Write 0.5, with the zero first</FieldError></Field>
          <Field name="record" disabled><FieldLabel>Record number</FieldLabel><Input className="font-mono" defaultValue="DEMO-0042" /><FieldDescription>Set by the clinic</FieldDescription></Field>
          <Row><Button>Send for review</Button><Button variant="ghost">Cancel</Button></Row>
        </Spec>
        <Spec title="Textarea"><Field name="reaction"><FieldLabel>Reaction</FieldLabel><Textarea placeholder="What happened, and how soon after?" /></Field></Spec>
        <Spec title="Avatar"><div className="flex items-center gap-3"><Avatar name="Rowan Sample" size="lg" tone="accent" /><Avatar name="Dr. Test Clinician" /><Avatar /></div></Spec>
        <Spec title="Skeleton"><div className="flex items-center gap-3.5"><Skeleton className="size-10 rounded-control-lg" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="w-[55%]" /><Skeleton tone="soft" className="w-[85%]" /></div></div></Spec>
      </Column>
      <Column>
        <Spec title="Select"><Field name="severity"><FieldLabel>Severity</FieldLabel><Select options={SEVERITY} defaultValue="moderate" /></Field></Spec>
        <Spec title="Checkbox">
          <Option><Checkbox checked={food} onCheckedChange={(v) => setFood(v === true)} />Take with food</Option>
          <Option><Checkbox checked={told} onCheckedChange={(v) => setTold(v === true)} />Patient reported this medicine</Option>
        </Spec>
        <Spec title="Radio group">
          <Field name="smoking" className="gap-2"><FieldLabel>Smoking</FieldLabel>
            <RadioGroup value={smoking} onValueChange={(v) => setSmoking(String(v))}><Option><Radio value="never" />Never</Option><Option><Radio value="stopped" />Stopped</Option><Option><Radio value="current" />Current</Option></RadioGroup>
          </Field>
        </Spec>
        <Spec title="Switch"><Option className="justify-between">Visit reminders<Switch defaultChecked /></Option><Option className="justify-between">Compact rows<Switch /></Option></Spec>
        <Spec title="Slider">
          <div className="flex items-baseline justify-between"><span className="font-semibold">Pain score</span><span><b className="text-xl/5 font-semibold tabular-nums">{pain}</b> of 10</span></div>
          <div><Slider aria-label="Pain score" min={0} max={10} step={1} ticks={1} value={pain} onValueChange={setPain} /><div className="flex justify-between text-muted-foreground"><span>None</span><span>Worst</span></div></div>
        </Spec>
        <Spec title="Separator"><div className="flex h-5 items-center gap-3.5"><span>Female</span><Separator orientation="vertical" /><span>58 years</span></div><Separator /></Spec>
      </Column>
      <Column>
        <Spec title="Badge"><div className="flex flex-wrap items-center gap-2"><Status kind="high" /><Status kind="low" /><Status kind="critical" /><Status kind="normal" /></div></Spec>
        <Spec title="Status"><div className="flex flex-wrap items-center gap-2"><Status kind="pending" /><Status kind="draft" /><Status kind="stale">Stale, 3 h old</Status></div></Spec>
        <Spec title="Alert">
          <Alert title="Sent for review.">A clinician at the clinic decides whether this allergy joins the record.</Alert>
          <Alert variant="destructive" title="Note not saved.">You are offline. Your text is still here, so try again when you reconnect.</Alert>
        </Spec>
        <Spec title="Progress"><Progress label="Uploading referral letter" value={64} /></Spec>
        <Spec title="Spinner"><div role="status" className="flex items-center gap-2.5"><Spinner className="text-accent-foreground" />Loading results</div></Spec>
        <Spec title="Empty state"><EmptyState icon={AllergyIcon} title="No allergies recorded" description="This does not mean the patient has none. Ask, then record the answer."><Button variant="secondary">Record allergies</Button></EmptyState></Spec>
      </Column>
    </Page>
  )
}
