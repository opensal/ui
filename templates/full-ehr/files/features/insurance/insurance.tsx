"use client"

import * as React from "react"

import type { Hue } from "@/components/opensal/main/parts"
import { cn } from "@/components/opensal/lib/utils"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { toast } from "@/components/opensal/ui/toast"
import { GROUPS, type Approval, type Claim, type ClaimGroup, type Covered, type Insurance as InsuranceOf, type InsurerPayment, type OneClaim } from "@/data/insurance"
import type { Enrolling } from "@/data/profiles"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"
import { dollars, money } from "@/data/money"
import type { Who } from "@/data/work"
import { Mark } from "../chart/bits"
import { Slide } from "../chart/pages"
import { DetailHead, WhoClip } from "../parts/detail"
import { SearchBox, Timeline } from "../parts/form"
import { AlertCircleIcon, CheckIcon, ClockIcon, CreditCardIcon, DownloadIcon, FileIcon, ImmunizationIcon, PlusIcon } from "../parts/icons"
import { Actions, ListAndDetail, RecordList } from "../parts/list"
import { Line, Page, PageHead, Section } from "../parts/page"
import { PatientPicker } from "../parts/patient-picker"
import { useTask } from "../parts/use-task"
import { checkCoverage, newClaim, openClaim } from "./actions"
import { ClaimPanel } from "./claim-panel"
import { Enrollments, Providers } from "./profiles"
import { Appeal, AskApproval, AskInsurer, chartLink, ClaimNotePanel, CoveragePanel, FixClaim, OpenApproval, PaymentPanel, SendClaim } from "./panels"

const TABS = [{ value: "claims", label: "Claims" }, { value: "approvals", label: "Approvals" }, { value: "coverage", label: "Coverage today" }, { value: "payments", label: "Payments received" }, { value: "providers", label: "Provider profiles" }, { value: "enrollments", label: "Enrollments" }] as const
export type InsuranceTab = (typeof TABS)[number]["value"]
const PIPE: [box: string, words: string][] = [["bg-blue-surface", "text-blue-foreground"], ["bg-violet-surface", "text-violet-foreground"], ["bg-amber-surface", "text-amber-foreground"], ["bg-green-surface", "text-green-foreground"]]
const ENDS = "flex shrink-0 flex-col items-end gap-1 py-2 sm:flex-row sm:items-center sm:gap-2.5"
type Doing = "form" | "send" | "fix" | "appeal"
const NUMBER = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"]

/** Claims from the visit to the money, approvals, who is covered today, and what insurers paid. */
export function Insurance({ insurance: s, providers, enrolling, today, me, start }: { insurance: InsuranceOf; providers: ProviderProfile[]; enrolling: Enrolling; today: string; me: string; start?: { tab?: InsuranceTab; group?: ClaimGroup; claim?: string } }) {
  const [tab, setTab] = React.useState<InsuranceTab>(start?.tab ?? "claims"), [group, setGroup] = React.useState<ClaimGroup | null>(start?.group ?? null), [words, setWords] = React.useState(""), [picked, setPicked] = React.useState<string | null>(start?.claim ?? null), [open, setOpen] = React.useState(false), task = useTask()
  const [doing, setDoing] = React.useState<{ what: Doing; claim: OneClaim } | null>(null), [asking, setAsking] = React.useState<Claim | null>(null), [noting, setNoting] = React.useState<Claim | null>(null), [approval, setApproval] = React.useState<Approval | null>(null), [who, setWho] = React.useState<{ who: Who; diagnosis?: string } | null>(null), [choose, setChoose] = React.useState<"claim" | "approval" | null>(null), [covered, setCovered] = React.useState<string | null>(null), [paid, setPaid] = React.useState<string | null>(null)
  const has = words.trim().toLowerCase(), rows = s.claims.filter((c) => (group === null || c.group === group) && `${c.who.name} ${c.id} ${c.plan}`.toLowerCase().includes(has)), one = rows.find((c) => c.id === picked) ?? rows[0], fixes = s.claims.filter((c) => c.group === 2).length, all = s.totals.reduce((t, x) => t + x.count, 0)
  // The form is read when it opens, so nobody works on an old copy.
  const go = async (what: Doing, id: string) => { try { const claim = await openClaim(id); if (!claim) throw new Error("Gone"); setDoing({ what, claim }) } catch { toast.error("The claim didn’t open", { description: "Try again." }) } }
  const check = () => task.run(async () => { const r = await checkCoverage(s.coverage.map((c) => c.who.id)); toast.success(`${s.coverage.length} plans checked. ${r.active} active${r.needed ? `, ${r.needed} ${r.needed === 1 ? "card" : "cards"} needed` : ""}.`) })
  const cover = s.coverage.find((c) => c.who.id === covered) as Covered | undefined, pay = s.payments.find((p) => p.id === paid) as InsurerPayment | undefined, line = "min-h-16.5"
  return (
    <Page>
      <PageHead title="Insurance" detail={fixes ? `${NUMBER[fixes] ?? fixes} ${fixes === 1 ? "claim" : "claims"} came back and can be fixed today` : "Nothing came back"} actions={<><Button variant="secondary" className="max-sm:hidden" onClick={() => setChoose("approval")}>Ask for approval</Button><Button aria-label="New claim" onClick={() => setChoose("claim")} className="max-sm:size-12 max-sm:p-0"><Icon icon={PlusIcon} size={18} /><span className="max-sm:hidden">New claim</span></Button></>} />
      <div className="flex"><Slide><Segmented<InsuranceTab> aria-label="Show" size="lg" value={tab} onValueChange={(t) => { setTab(t); setOpen(false) }} options={[...TABS]} className="sm:*:px-3.75" /></Slide></div>
      {tab === "claims" && <>
        <div role="group" aria-label="One step only" className="grid grid-cols-2 gap-2.5 @4xl/page:grid-cols-4 @4xl/page:gap-3.5">{GROUPS.map((g, i) => <button key={g} type="button" aria-pressed={group === i} onClick={() => { setGroup(group === i ? null : (i as ClaimGroup)); setPicked(null) }} className={cn("cursor-pointer rounded-[24px] border-2 border-transparent px-4 py-3.5 text-left outline-offset-2 outline-ring focus-visible:outline-2 aria-pressed:border-ring", PIPE[i][0])}><span className={cn("block font-semibold", PIPE[i][1])}>{g}</span><b className="text-[30px]/9 font-bold tracking-[-0.8px] tabular-nums">{s.totals[i].count}</b> <span className="text-[13px]/4.5 tabular-nums">{dollars(s.totals[i].amount)}</span></button>)}</div>
        <div className="flex flex-wrap items-center gap-2.5"><SearchBox label="Name or claim number" value={words} onChange={setWords} /><span aria-live="polite" className="text-muted-foreground max-sm:hidden">{group === null ? `Newest of ${all} claims` : "One step only. Press it again for all."}</span></div>
        <ListAndDetail back="Claims" label="The claim" open={open} onClose={() => setOpen(false)}
          list={<RecordList<Claim> label="Claims" rows={rows} id={(c) => c.id} name={(c) => `${c.who.name}, ${c.id}, ${money(c.amount)}, ${c.mark.text}`} selected={one?.id} onSelect={(c) => { setPicked(c.id); setOpen(true) }} tall="min-h-16.5" empty="No claims match." grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.5fr)_72px_140px] min-[68.75rem]:grid-cols-[minmax(0,1.4fr)_76px_minmax(0,0.5fr)_72px_136px]" columns={[
            { head: "Claim", cell: (c) => <WhoClip who={c.who} detail={c.plan} /> }, { head: "Number", from: "computer", cell: (c) => <span className="font-mono text-[13px]/4.5 text-muted-foreground">{c.id}</span> }, { head: "Visit", from: "tablet", cell: (c) => <span className="text-muted-foreground tabular-nums">{c.visit}</span> }, { head: "Amount", from: "tablet", end: true, cell: (c) => <b className="font-semibold tabular-nums">{dollars(c.amount)}</b> },
            { head: "", end: true, cell: (c) => <span className="flex flex-col items-end gap-1"><b className="font-semibold tabular-nums sm:hidden">{dollars(c.amount)}</b><Mark mark={c.mark} /></span> }]} />}
          detail={one && <><DetailHead who={one.who} detail={one.plan} mark={one.mark} /><div className="flex items-center justify-between"><span className="font-mono text-muted-foreground">{one.id}</span><b className="text-[26px]/8 font-bold tracking-[-0.6px] tabular-nums">{dollars(one.amount)}</b></div>
            {one.back && <div className="flex flex-col gap-2.5 rounded-[20px] bg-amber-surface px-4.5 py-4"><span className="flex items-center gap-2 font-semibold text-status-high"><Icon icon={AlertCircleIcon} size={20} />Why it came back</span><b className="text-base/5.5 font-semibold">{one.back.why}</b><span>{one.back.have}</span></div>}
            <div><b className="font-semibold">What was billed</b>{one.billed.map((b) => <div key={b.code + b.what} className="flex min-h-11.5 items-center justify-between gap-4 border-t border-border py-1.75"><span><b className="block font-semibold">{b.what}</b><span className="block font-mono text-[13px]/4.5 text-muted-foreground">{b.code} for {b.for || "no diagnosis"}</span></span><span className="tabular-nums">{dollars(b.amount)}</span></div>)}</div><Timeline moments={one.steps} />
            <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => go("form", one.id)}><Icon icon={FileIcon} size={18} />CMS-1500</Button><Button variant="secondary" onClick={() => { const c = s.coverage.find((x) => x.who.id === one.who.id); if (c) setCovered(c.who.id); else void task.run(() => checkCoverage([one.who.id]), "Coverage checked just now") }}><Icon icon={ImmunizationIcon} size={18} />Check coverage</Button>{chartLink(one.who.id)}<Button variant="secondary" onClick={() => setNoting(one)}>{one.notes.length ? `Notes, ${one.notes.length}` : "Add a note"}</Button></div>
            <Actions>{one.group === 0 ? <Button onClick={() => go("send", one.id)}>Check and send</Button> : one.group === 1 ? <Button onClick={() => setAsking(one)}>Ask the insurer</Button> : one.group === 2 ? <><Button variant="secondary" onClick={() => go("appeal", one.id)}>Appeal</Button><Button onClick={() => go("fix", one.id)}>Fix and send again</Button></> : <Button disabled={!one.payment} onClick={() => setPaid(one.payment ?? null)}>See the payment</Button>}</Actions></>} />
      </>}
      {tab === "approvals" && <Section title="Approvals" detail="Before the visit, so the claim is not sent back" action={<Button onClick={() => setChoose("approval")}><Icon icon={PlusIcon} size={18} />Ask for approval</Button>}>{s.approvals.map((a) => { const ok = a.mark.level === "ok", hue: Hue = ok ? "green" : "amber"; return <Line key={a.id} className={line} icon={ok ? CheckIcon : ClockIcon} hue={hue} title={`${a.who.name}, ${a.what}`} detail={`${a.plan}. ${a.detail}`}><span className={ENDS}><Mark mark={a.mark} /><Button variant="secondary" aria-label={`Open the approval of ${a.who.name}, ${a.what}`} onClick={() => setApproval(a)}>Open</Button></span></Line> })}</Section>}
      {tab === "providers" && <Providers providers={providers} today={today} me={me} />}
      {tab === "enrollments" && <Enrollments enrolling={enrolling} today={today} me={me} />}
      {tab === "coverage" && <Section title="Coverage for today’s visits" detail={s.checked} action={<Button disabled={task.busy} onClick={check}>{task.busy ? "Checking" : "Check all again"}</Button>}>{s.coverage.map((c) => <Line key={c.who.id} className={line} icon={ImmunizationIcon} hue={c.mark.level === "ok" ? "green" : "amber"} title={c.who.name} detail={`${c.plan}. ${c.detail}`}><span className={ENDS}><Mark mark={c.mark} /><Button variant="secondary" aria-label={`Details of the coverage of ${c.who.name}`} onClick={() => setCovered(c.who.id)}>Details</Button></span></Line>)}</Section>}
      {tab === "payments" && <Section title="Payments from insurers" detail="Each payment is matched to its claims" action={<a href="/api/download/insurer-payments" download className={buttonVariants({ variant: "secondary", className: "gap-2 rounded-full pr-4.5 pl-4 no-underline" })}><Icon icon={DownloadIcon} size={18} />Download</a>}>{s.payments.map((p) => <Line key={p.id} className={line} icon={CreditCardIcon} hue="green" title={p.plan} detail={p.detail}><span className={ENDS}><b className="font-semibold tabular-nums">{money(p.amount)}</b><Button variant="secondary" aria-label={`Open the payment of ${p.plan}`} onClick={() => setPaid(p.id)}>Open</Button></span></Line>)}</Section>}
      {doing?.what === "form" && <ClaimPanel key={doing.claim.id} claim={doing.claim} onClose={() => setDoing(null)} onSend={() => void go("send", doing.claim.id)} />}{doing?.what === "send" && <SendClaim claim={doing.claim} onClose={() => setDoing(null)} onForm={() => void go("form", doing.claim.id)} />}{doing?.what === "fix" && <FixClaim claim={doing.claim} onClose={() => setDoing(null)} onForm={() => void go("form", doing.claim.id)} />}{doing?.what === "appeal" && <Appeal claim={doing.claim} onClose={() => setDoing(null)} />}
      {asking && <AskInsurer claim={asking} onClose={() => setAsking(null)} />}{noting && <ClaimNotePanel claim={noting} onClose={() => setNoting(null)} />}{approval && <OpenApproval approval={approval} onClose={() => setApproval(null)} onMore={() => { setWho({ who: approval.who, diagnosis: approval.ask.diagnosis }); setApproval(null) }} />}{who && <AskApproval who={who.who} diagnosis={who.diagnosis} onClose={() => setWho(null)} />}{cover && <CoveragePanel covered={cover} onClose={() => setCovered(null)} />}{pay && <PaymentPanel payment={pay} onClose={() => setPaid(null)} />}
      {choose && <PatientPicker title={choose === "claim" ? "New claim" : "Ask for approval"} onClose={() => setChoose(null)} onPick={async (id, person) => { const c = choose; setChoose(null); if (c === "approval") { setWho({ who: person }); return } let no = ""; if (await task.run(async () => { no = await newClaim(id) })) { setTab("claims"); setGroup(null); setPicked(no); void go("form", no) } }} />}
    </Page>
  )
}
