"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Card } from "@/components/opensal/ui/card"
import { Icon } from "@/components/opensal/ui/icon"
import type { CatalogItem, Medicine, Order as Waits } from "@/data/chart"
import type { Pharmacy } from "@/data/prescribing"
import { AlertCircleIcon, CapsuleIcon, CheckIcon, ChevronRightIcon, InfoIcon, PhoneIcon } from "../parts/icons"
import { Note, Picker, Pills, SearchBox, TextArea, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { Facts, Line } from "../parts/page"
import { change as changeChart, findPharmacies, signOrders } from "./actions"
import { count, Mark, signLabel, useChange, Waiting } from "./bits"
import { useChart } from "./context"
import { ReadPanel, TaskPanel } from "./task-panel"
import { FindOrder } from "./visit"

const SMALL = "text-[13px]/4.5 text-muted-foreground"
export function Order() {
  const { chart: c, open, close } = useChart(), orders = c.visit.orders
  return <TaskPanel wide title="Order" detail="Nothing goes out until you sign" label={signLabel(orders)} agent="Look over the orders before they are signed" off={!orders.length} no="Keep for later" run={() => {}} then={() => open({ name: "sign-orders" })} onNo={close} allergies>{c.visit.closed ? <Note hue="amber" icon={InfoIcon}>Today’s visit is closed. Open a new visit to order something.</Note> : <div className="grid grid-cols-1 items-start gap-4 @2xl/page:grid-cols-[minmax(0,1fr)_300px]"><div className="min-w-0"><FindOrder tall="max-h-112" /></div><Card className="gap-0 rounded-[22px] px-4.5 py-3.5"><div className="flex justify-between"><h3 className="text-[15px]/5.25 font-semibold">Ready to sign</h3><span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-muted px-1.5 text-[13px]/4.5 font-semibold tabular-nums">{orders.length}</span></div><Waiting narrow /></Card></div>}</TaskPanel>
}
/** An order that isn't safe for this person. It takes a reason, in words, and only a person can go on. */
export function StopAndCheck({ item }: { item: CatalogItem }) {
  const { chart: c, me, open, close } = useChart(), { change, busy } = useChange(), [why, setWhy] = React.useState(""), pain = /ibuprofen|naproxen/i.test(item.name)
  return (
    <TaskPanel title="Stop and check" label="Do not order" agent="Close this without ordering" run={() => {}} then={close} no="Back to the list" onNo={() => open({ name: "order" })}>
      <div className="rounded-[22px] bg-destructive-surface px-5 py-4.5"><span className="flex items-center gap-2 font-semibold text-destructive"><Icon icon={AlertCircleIcon} size={20} />{item.name}</span><p className="pt-1.5 text-base/6">{item.warning}</p></div>
      <div><b className="font-semibold">Safer choices</b>{pain && <Line icon={CapsuleIcon} hue="teal" title="Acetaminophen 500 mg tablet" detail="For pain"><Button variant="secondary" disabled={busy} agentConfirm="Put acetaminophen on the list to sign" onClick={async () => { if (await change({ do: "order", item: "acetaminophen-500-mg-tablet", because: "" }, "Acetaminophen added. Not signed yet.")) open({ name: "order" }) }}>Use this</Button></Line>}<Line icon={PhoneIcon} title="Ask a pharmacist" detail={c.pharmacy}><a href="tel:5550190" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>Call</a></Line></div>
      <TextArea label="If you still want it, say why" value={why} onChange={setWhy} placeholder="Your reason is saved in the chart" />
      <Button variant="destructive" personOnly disabled={!why.trim() || busy || !me.clinician} className="w-full" onClick={async () => { if (await change({ do: "order", item: item.id, because: why }, `${item.name} added with your reason. Not signed yet.`)) open({ name: "order" }) }}>Order it anyway</Button>
      <p className={SMALL}>For {c.name} only. The check uses allergies, other medicines and results in this chart.</p>
    </TaskPanel>
  )
}
export function WhichProblem({ order: o }: { order: Waits }) {
  const { chart: c, close } = useChart(), { change, busy } = useChange(), [code, setCode] = React.useState(""), set = async (x: string) => { if (await change({ do: "order-code", order: o.id, code: x }, "Diagnosis linked to the order")) close() }
  return <ReadPanel title="Which problem is this for?" detail={o.name}>{c.problems.map((p) => <button key={p.name} type="button" disabled={busy} onClick={() => set(p.code)} className="flex w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><span className="flex-1"><b className="font-semibold">{p.name}</b><span className={`block ${SMALL}`}>{p.code}</span></span><Icon icon={p.code === o.code ? CheckIcon : ChevronRightIcon} size={18} /></button>)}<div className="flex items-end gap-2"><TextBox label="Or another code" value={code} onChange={setCode} maxLength={10} placeholder="For example E11.22" className="flex-1" /><Button disabled={busy || !/^[A-Z]\d[\dA-Z](\.[\dA-Z]{1,4})?$/i.test(code.trim())} onClick={() => set(code.trim().toUpperCase())}>Link</Button></div></ReadPanel>
}
export function SignOrders() {
  const { chart: c, me, open } = useChart(), orders = c.visit.orders, bare = orders.filter((o) => !o.code), rx = orders.filter((o) => o.rx)
  return (
    <TaskPanel title="Sign orders" detail="Last look before they go" label="Sign orders" agent="" person off={!orders.length || !!bare.length || !me.clinician} said={`${count(orders.length, "order")} signed and sent`} run={() => signOrders(c.id, orders.map((o) => o.id))} allergies>
      <Waiting />
      {bare.length ? <Note hue="amber" icon={InfoIcon} action={<Button variant="secondary" onClick={() => open({ name: "code", order: bare[0] })}>Choose</Button>}><b className="font-semibold">{bare[0].name}</b> needs a diagnosis.</Note> : orders.some((o) => o.because) ? <Note hue="amber" icon={AlertCircleIcon}><b className="font-semibold">One order had a warning.</b> Your reason goes with it.</Note> : <Note hue="green" icon={CheckIcon}><b className="font-semibold">No warning is open</b> for these orders.</Note>}
      <Facts items={[...(rx.length ? [{ label: "Pharmacy", value: c.pharmacy }] : []), { label: "Signed as", value: `${me.name}${me.npi ? `, NPI ${me.npi}` : ""}` }]} />
      <p className={SMALL}>Signing sends these to the lab, pharmacy and nurse. Only a clinician can sign.</p>
    </TaskPanel>
  )
}
const SETS: Record<string, { id: string; name: string; detail: string; on: boolean }[]> = {
  "Diabetes visit": [{ id: "hemoglobin-a1c", name: "Hemoglobin A1c", detail: "Every 3 to 6 months", on: false }, { id: "basic-metabolic-panel", name: "Metabolic panel", detail: "Once a year or more", on: false }, { id: "urine-albumin-creatinine", name: "Urine albumin/creatinine", detail: "Every year", on: true }],
  "High blood pressure": [{ id: "basic-metabolic-panel", name: "Metabolic panel", detail: "Every 6 months", on: true }, { id: "ekg-12-lead", name: "EKG, 12-lead", detail: "Once, then if needed", on: true }],
  "Care gaps": [{ id: "shingles-vaccine-dose-2", name: "Shingles vaccine, dose 2", detail: "2 to 6 months after the first", on: false }, { id: "flu-vaccine-2026-27", name: "Flu vaccine, 2026-27", detail: "Every year", on: false }, { id: "mammogram-screening", name: "Mammogram, screening", detail: "As their plan says", on: false }, { id: "bone-density-scan", name: "Bone density scan", detail: "As their plan says", on: false }],
}
export function OrderSets() {
  const { chart: c } = useChart(), [set, setSet] = React.useState("Diabetes visit"), [on, setOn] = React.useState<string[]>(SETS[set].filter((o) => o.on).map((o) => o.id)), due = c.gaps.filter((g) => g.state.level === "high")
  return <TaskPanel title="Order sets" label="Add to orders" agent="Put these on the list to sign" off={!on.length || !!c.visit.closed} said="Added to the order list. Not signed yet." run={async () => { for (const item of on) await changeChart(c.id, { do: "order", item, because: "" }) }}><Pills label="Set" value={set} onChange={(s) => { setSet(s); setOn(SETS[s].filter((o) => o.on).map((o) => o.id)) }} options={Object.keys(SETS)} />{set === "Care gaps" && (due.length ? <Note hue="amber" icon={InfoIcon}><b className="font-semibold">Due now:</b> {due.map((g) => g.name).join(", ")}.</Note> : <p className="text-muted-foreground">Nothing is due.</p>)}<div>{SETS[set].map((o) => <Toggle key={o.id} label={o.name} detail={o.detail} checked={on.includes(o.id)} onChange={(v) => setOn(v ? [...on, o.id] : on.filter((x) => x !== o.id))} />)}</div></TaskPanel>
}

// ------------------------------------------------------------ medicines
export function Refill({ medicine: m }: { medicine: Medicine }) {
  const { chart: c, me, open } = useChart(), a = useAnswers({ count: "90", refills: "3" }), v = c.vitals[c.vitals.length - 1], risky = m.state.level === "critical" || m.state.level === "high"
  return <TaskPanel title="Refill" label="Approve and send" agent="" person off={!me.clinician || !/^\d+$/.test(a.v.count) || !/^\d+$/.test(a.v.refills)} said="Refill sent to the pharmacy" change={{ do: "refill", name: m.name, ...a.v }} no="Say no" onNo={() => open({ name: "refuse", medicine: m })} allergies><Card className="gap-0 rounded-[22px] px-4.5 py-4"><b className="font-semibold">{m.name}</b><p>{m.how}</p></Card>{risky && <Note hue="amber" icon={AlertCircleIcon}><b className="font-semibold">{m.state.text}.</b> Look at the results before you send more.</Note>}<Two><TextBox label="How many" {...a.text("count")} inputMode="numeric" /><TextBox label="Refills" {...a.text("refills")} inputMode="numeric" /></Two><Facts items={[{ label: "Last filled", value: m.filled || "Not known" }, { label: "Last visit", value: c.last }, { label: "Blood pressure", value: v ? `${v.pressure}, ${v.when}` : "Not known" }, { label: "Pharmacy", value: c.pharmacy }]} /></TaskPanel>
}
export function RefuseRefill({ medicine: m }: { medicine: Medicine }) {
  const { me } = useChart(), a = useAnswers({ why: "Needs a visit first", words: "We need to see you before we refill this. Please book a visit.", offerVisit: true })
  return <TaskPanel title="Say no to this refill" detail={m.name} label="Send" agent="" person off={!me.clinician || !a.v.words.trim()} said="Refill refused, patient told" change={{ do: "refuse-refill", name: m.name, ...a.v }}><Picker label="Why" {...a.text("why")} options={["Needs a visit first", "Medicine was stopped", "Too early", "Not our patient"]} /><TextArea label="Tell the patient" {...a.text("words")} /><Toggle label="Offer a visit in the same message" detail="They can pick a time" {...a.on("offerVisit")} /></TaskPanel>
}
/** Writes a prescription, or a new dose of something they take. It goes on the list, and out only when it is signed. */
export function Prescribe({ medicine: m }: { medicine: Medicine }) {
  const { chart: c } = useChart(), a = useAnswers({ name: m.name, dose: "", route: "By mouth", often: "Once a day", count: "", refills: "0", words: "", generic: true }), ok = a.v.name.trim() && a.v.dose.trim() && /^\d+$/.test(a.v.count) && /^\d+$/.test(a.v.refills)
  return <TaskPanel title="Prescription" detail="It goes out when you sign" label="Add to orders" agent={`Put ${m.name} on the list to sign`} off={!ok || !!c.visit.closed} said="Prescription added. Not signed yet." change={{ do: "prescribe", name: a.v.name, how: `${a.v.dose} ${a.v.route.toLowerCase()} ${a.v.often.toLowerCase()}`, count: a.v.count, refills: a.v.refills, words: a.v.words, generic: a.v.generic }} allergies><p>Takes now: <b className="font-semibold">{m.how}</b></p><TextBox label="Medicine and strength" {...a.text("name")} /><Two><TextBox label="Dose" {...a.text("dose")} placeholder="For example 1 tablet" /><Picker label="How" {...a.text("route")} options={["By mouth", "In the ear", "On the skin", "Inhaled"]} /><Picker label="How often" {...a.text("often")} options={["Once a day", "Twice a day", "At bedtime", "Every 8 hours if needed"]} /><TextBox label="How many" {...a.text("count")} inputMode="numeric" /><TextBox label="Refills" {...a.text("refills")} inputMode="numeric" /></Two><TextBox label="Note to the pharmacist" {...a.text("words")} placeholder="Optional" /><Toggle label="Allow a generic" detail="Usually cheaper" {...a.on("generic")} /><Facts items={[{ label: "Pharmacy", value: c.pharmacy }]} /><p className={SMALL}>Stop the old dose as well, so they don’t take both.</p></TaskPanel>
}
export function StopMedicine({ medicine: m }: { medicine: Medicine }) {
  const { chart: c, me } = useChart(), a = useAnswers({ name: m.name, why: "Unsafe with another medicine", tellPharmacy: true })
  return <TaskPanel title="Stop a medicine" label="Stop it" agent="" person risky off={!me.clinician} said={a.v.tellPharmacy ? "Medicine stopped. The pharmacy was told." : "Medicine stopped"} change={{ do: "stop-medicine", ...a.v }}><div role="radiogroup" aria-label="Which medicine" className="flex flex-col gap-2.5">{c.medicines.map((x) => <label key={x.name} className="flex cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 outline-offset-2 hover:bg-background has-checked:border-ring has-checked:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-ring"><input type="radio" name="medicine" checked={a.v.name === x.name} onChange={() => a.set({ name: x.name })} className="size-5 accent-primary" /><span className="flex-1"><b className="font-semibold">{x.name}</b><span className={`block ${SMALL}`}>{x.how}</span></span></label>)}</div><Picker label="Why" {...a.text("why")} options={["Side effect", "Not working", "No longer needed", "Unsafe with another medicine"]} /><Toggle label="Tell the pharmacy to cancel refills" {...a.on("tellPharmacy")} /></TaskPanel>
}
export function Outside() {
  const { chart: c } = useChart(), [taking, setTaking] = React.useState(""), only = c.id === "rowan"
  return <TaskPanel title="Medications from other places" label="Finish" agent="Say that the medication list was matched" off={only && !taking} said="Medication list matched" change={{ do: "review", what: "medicines", undo: false }}><p className="text-muted-foreground">Found in pharmacy records and outside charts. Choose what is true today.</p>{c.medicines.map((m) => <Card key={m.name} className="gap-0 rounded-[22px] px-4.5 py-3.5"><div className="flex items-start justify-between gap-2"><b className="font-semibold">{m.name}</b><Mark mark={m.state} /></div><p className={SMALL}>{m.how}. {m.by}</p></Card>)}{only && <Card className="gap-0 rounded-[22px] px-4.5 py-3.5"><div className="flex items-start justify-between gap-2"><b className="font-semibold">Naproxen 220 mg tablet</b><Status kind="high">Not on our list</Status></div><p className={SMALL}>Example Pharmacy, bought December 12</p><div className="pt-2.5"><Pills quiet label="Naproxen" value={taking} onChange={setTaking} options={["Taking", "Not taking", "Not sure"]} /></div>{taking === "Taking" && <p className="pt-2 text-status-high">It is like ibuprofen, and not safe with lisinopril and kidney disease. Tell the clinician.</p>}</Card>}</TaskPanel>
}
export function ChoosePharmacy() {
  const { chart: c } = useChart(), [words, setWords] = React.useState(""), [got, setGot] = React.useState<{ test: boolean; name: string; list: Pharmacy[] } | null>(null), [failed, setFailed] = React.useState(false), [name, setName] = React.useState(c.pharmacy), now = got?.list.find((p) => p.name === name)
  React.useEffect(() => { let on = true; const t = setTimeout(() => findPharmacies(words).then((x) => { if (on) { setGot(x); setFailed(false) } }, () => { if (on) setFailed(true) }), words ? 200 : 0); return () => { on = false; clearTimeout(t) } }, [words])
  return <TaskPanel title="Choose a pharmacy" label="Use this pharmacy" agent={`Send prescriptions to ${name}`} off={!now} said="Pharmacy saved" change={{ do: "pharmacy", name }}><SearchBox label="Name or street" value={words} onChange={setWords} className="max-w-none" />{failed ? <p className="text-destructive">The list didn’t open. Try again.</p> : got && (got.list.length ? <Pills quiet label="Pharmacy" value={name} onChange={setName} options={got.list.map((p) => p.name)} /> : <p className="text-muted-foreground">No pharmacy matches.</p>)}{now && <Facts items={[{ label: "Address", value: now.address }, { label: "Hours", value: now.hours }, { label: "Phone", value: now.phone }]} />}{got?.test && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">{got.name}.</b> Nothing is sent to a real pharmacy.</Note>}</TaskPanel>
}
export function GiveVaccine() {
  const { chart: c } = useChart(), a = useAnswers({ name: "Flu, 2026-27", lot: "", expires: "", where: "Left arm", by: "Nurse Demo", sheet: false, safe: false }), old = !!a.v.expires && new Date(`${a.v.expires}T23:59:59`) < new Date()
  return <TaskPanel title="Give a vaccine" label="Record the vaccine" agent={`Record a vaccine for ${c.name}`} off={!a.v.lot.trim() || !a.v.expires || old || !a.v.sheet || !a.v.safe} said="Vaccine recorded" change={{ do: "vaccine", ...a.v }} allergies><Pills label="Vaccine" {...a.text("name")} options={["Flu, 2026-27", "Shingles, dose 2", "Tetanus, Tdap", "COVID-19, 2026-27"]} /><Two><TextBox label="Lot number" {...a.text("lot")} placeholder="Scan or type" autoComplete="off" /><TextBox label="Expires" {...a.text("expires")} type="date" error={old ? "This one is too old to give" : undefined} /><Picker label="Where" {...a.text("where")} options={["Left arm", "Right arm", "Left thigh"]} /><Picker label="Given by" {...a.text("by")} options={["Nurse Demo", "Dr. Test"]} /></Two><Toggle person label="Information sheet given" detail="The newest one" {...a.on("sheet")} /><Toggle person label="No fever today, no past reaction" {...a.on("safe")} /></TaskPanel>
}
export function Refer() {
  const { chart: c, me } = useChart(), a = useAnswers({ kind: "Kidney", to: "Dr. Fixture, Example Kidney Clinic", soon: "Within 2 weeks", visits: "3", ask: "", attach: true })
  return <TaskPanel title="Refer to a specialist" label="Sign and send" agent="" person off={!me.clinician || !a.v.ask.trim()} said="Referral signed and sent" change={{ do: "send", what: "letter", to: a.v.to, words: `${a.v.kind}, ${a.v.soon.toLowerCase()}, ${a.v.visits} visits. ${a.v.ask}` }}><Pills label="Specialty" {...a.text("kind")} options={["Kidney", "Hematology", "Physical therapy", "Heart", "Eye"]} /><Picker label="To" {...a.text("to")} options={["Dr. Fixture, Example Kidney Clinic", "Dr. Placeholder, City Kidney", "Any clinician"]} /><Two><Picker label="How soon" {...a.text("soon")} options={["Within 2 weeks", "Routine", "Urgent, today"]} /><TextBox label="Visits" {...a.text("visits")} inputMode="numeric" /></Two><TextArea label="What are you asking" {...a.text("ask")} placeholder="The question, and what you already know" /><Toggle label="Attach results, medication list and last note" {...a.on("attach")} /></TaskPanel>
}
