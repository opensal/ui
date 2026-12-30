"use client"

import { ARMS, NOT_GIVEN, useVaccineEntry, VACCINE_KINDS, vaccineCode, vaccineDate, vaccineDetail, type Immunization, type NewImmunization } from "../../shared/blocks/care"
import { outcomeWords, type Coded, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { today as todayHere } from "../../shared/dates"
import { CloseIcon, PlusIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Tag } from "../clinical/tag"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { SegmentedField } from "../ui/segmented"
import { Select } from "../ui/select"
import { Table } from "../ui/table"
import { Block, BlockTitle, type BlockProps } from "./record-list"

type ImmunizationsProps = Omit<BlockProps, "children"> & { records: Immunization[]; /** What can be recorded, each with its CVX code. */ vaccines?: Coded[]; onAdd?: (record: NewImmunization, options: SaveOptions) => SaveResult | Promise<SaveResult>; today?: string; defaultOpen?: boolean }

const Given = ({ record: r }: { record: Immunization }) => (r.status === "given" ? <Status kind="normal">Given</Status> : r.status === "pending" ? <Status kind="pending" /> : <Tag tone="outline" icon={CloseIcon}>Not given</Tag>)
const Details = ({ record: r }: { record: Immunization }) => <>{r.lot && <>Lot <span className="font-mono text-[13px]">{r.lot}</span></>}{vaccineDetail(r)}</>

/** Given here, given elsewhere, or not given and why. An expired vial can't be recorded as given. */
function Immunizations({ records, vaccines = [], onAdd, today = todayHere(), defaultOpen, title = "Immunizations", description, className, ...props }: ImmunizationsProps) {
  const e = useVaccineEntry({ records, vaccines, today, onAdd: onAdd ?? (() => ({ error: "" })), defaultOpen }), { draft: d, set, problem } = e, said = e.sent && outcomeWords(e.sent.name, e.sent.outcome)
  return (
    <Block aria-label={title} {...props} className={cn("gap-0 overflow-hidden p-0", className)}>
      <div className="flex items-center gap-2.5 px-6 pt-4.5 pb-3.5"><BlockTitle description={description} className="flex-1">{title}</BlockTitle>{onAdd && <Button variant="secondary" data-focus-next="" aria-expanded={e.open} onClick={() => { if (!e.open) e.start() }}><Icon icon={PlusIcon} />Record a vaccine</Button>}</div>
      {onAdd && e.open && (
        <div role="group" aria-label="Record a vaccine" className="mx-6 mb-4.5 flex flex-col gap-4 rounded-inset bg-background p-4">
          <div className="grid items-start gap-4 @lg:grid-cols-2">
            <SegmentedField label="What happened" options={VACCINE_KINDS} value={d.kind} onValueChange={(kind) => set({ kind })} />
            <Field><FieldLabel>Vaccine</FieldLabel><Select options={[{ value: "none", label: "Choose a vaccine" }, ...vaccines.map((v) => ({ value: v.text, label: v.text }))]} value={d.vaccine ?? "none"} onValueChange={(v) => set({ vaccine: v === "none" ? null : v })} /></Field>
          </div>
          {d.kind === "here" && <div className="grid items-start gap-4 @lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)]">
            <Field invalid={!!problem("lot")}><FieldLabel>Lot number</FieldLabel><Input className="font-mono" placeholder="On the vial" autoComplete="off" value={d.lot} onValueChange={(lot) => set({ lot })} /><FieldError>{problem("lot")}</FieldError></Field>
            <Field invalid={!!problem("expiry")}><FieldLabel>Expiry</FieldLabel><Input className="tabular-nums" placeholder="MM/YYYY" autoComplete="off" value={d.expiry} onValueChange={(expiry) => set({ expiry })} /><FieldError>{problem("expiry")}</FieldError></Field>
            <SegmentedField label="Arm" options={ARMS} value={d.arm} onValueChange={(arm) => set({ arm })} />
          </div>}
          {d.kind === "elsewhere" && <div className="grid items-start gap-4 @lg:grid-cols-2">
            <Field><FieldLabel>Where, if known</FieldLabel><Input placeholder="Pharmacy or clinic" autoComplete="off" value={d.place} onValueChange={(place) => set({ place })} /></Field>
            <Field invalid={!!problem("when")}><FieldLabel>When</FieldLabel><Input placeholder="Month and year, or just the year" autoComplete="off" value={d.when} onValueChange={(when) => set({ when })} /><FieldError>{problem("when")}</FieldError></Field>
          </div>}
          {d.kind === "not_given" && <SegmentedField label="Why not" options={NOT_GIVEN} value={d.reason} onValueChange={(reason) => set({ reason })} />}
          {e.warning && <Alert variant="destructive" className="py-3">{e.warning}</Alert>}
          {e.error && <Alert variant="destructive" title="Not saved." className="py-3">{e.error}</Alert>}
          <div className="flex gap-2"><Button agentConfirm={`Records ${d.vaccine ?? "a vaccine"} as ${d.kind === "here" ? "given here" : d.kind === "elsewhere" ? "given elsewhere, for review" : "not given"}`} onClick={e.submit}>{d.kind === "elsewhere" ? "Send for review" : "Save"}</Button><Button variant="ghost" onClick={e.cancel}>Cancel</Button></div>
        </div>
      )}
      {said && !e.open && <Alert role="status" title={said.title} className="mx-6 mb-4.5 py-3">{said.text}</Alert>}
      <Table density="list">
        <thead><tr><th scope="col" className="w-[36%] @max-[850px]:w-[32%]">Vaccine</th><th scope="col" className="w-[21%] @max-[850px]:w-[19%]">Date</th><th scope="col" className="w-[24%] @max-2xl:hidden">Details</th><th scope="col" className="w-[19%] @max-2xl:hidden @max-[850px]:w-[25%]">Record</th></tr></thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <th scope="row"><b className="font-semibold">{r.vaccine.text}</b><br /><span className="text-muted-foreground">{vaccineCode(r.vaccine)}</span>{/* On a phone the status sits under the name, so "Not given" can never be scrolled out of sight. */}<span className="block py-1 @2xl:hidden"><Given record={r} /><span className="mt-1 block text-muted-foreground"><Details record={r} /></span></span></th>
              <td>{vaccineDate(r.date)}</td>
              <td className="text-muted-foreground @max-2xl:hidden"><Details record={r} /></td>
              <td className="@max-2xl:hidden"><Given record={r} /></td>
            </tr>
          ))}
          {!records.length && <tr><td colSpan={4} className="text-muted-foreground">None recorded. Ask, because this does not mean none were given.</td></tr>}
        </tbody>
      </Table>
    </Block>
  )
}

export { Immunizations, type ImmunizationsProps }
