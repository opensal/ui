"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { SignatureMark, SignaturePad, SignedBlock, type Signature } from "@/components/opensal/clinical/signature"
import { cn } from "@/components/opensal/lib/utils"
import { Press } from "@/components/opensal/main/parts"
import { CheckIcon, ChevronLeftIcon, PrinterIcon } from "@/components/opensal/shared/icons"
import { handOf } from "@/components/opensal/shared/signature"
import { Button } from "@/components/opensal/ui/button"
import { Card } from "@/components/opensal/ui/card"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { Paper, Signer } from "@/data/types"
import { Logo } from "../parts/logo"
import { Page, PageHead } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { finish, initial, sign } from "./actions"

type Props = { paper: Paper; me: { id: string; name: string }; saved?: { signature: Signature; detail: string }; clinic: { name: string; address: string } }

/** One document to sign: the paper on the left, and who signs now on the right. */
export function SignPaper({ paper, me, saved, clinic }: Props) {
  const router = useRouter(), task = useTask(), [who, setWho] = React.useState<"me" | "patient">("me"), [proof, setProof] = React.useState(false)
  const signer = who === "me" ? paper.clinician : paper.patient, mark = paper.marks[signer.id], mine = me.id === paper.clinician.id, ready = !!paper.initials && !!paper.marks[paper.patient.id] && !!paper.marks[paper.clinician.id]
  const steps = [{ title: "Read and initial", detail: "One place on the page", done: !!paper.initials }, { title: "The patient signs", detail: paper.marks[paper.patient.id] ? `${paper.patient.name}, signed` : paper.patient.name, done: !!paper.marks[paper.patient.id] }, { title: mine ? "You sign" : "The clinician signs", detail: paper.clinician.name, done: !!paper.marks[paper.clinician.id] }]
  return (
    <Page className="print:p-0">
      <PageHead title="Sign a document" detail={`${paper.title}, for ${paper.person.name}`} before={<a href="/forms" aria-label="Back to forms" className="-ml-2.5 flex size-10 shrink-0 items-center justify-center rounded-full text-foreground outline-ring hover:bg-muted focus-visible:outline-2 max-sm:size-11 print:hidden"><Icon icon={ChevronLeftIcon} size={22} /></a>} actions={<Button variant="secondary" onClick={() => window.print()} className="print:hidden"><Icon icon={PrinterIcon} size={18} />Print</Button>} />
      <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 @4xl/page:grid-cols-[minmax(0,1fr)_420px] print:block">
        <article aria-label={paper.title} className="flex min-w-0 flex-col gap-4.5 rounded-[24px] border border-border bg-card px-4.5 py-5 sm:p-6.5 @4xl/page:px-10 @4xl/page:py-9 print:border-0">
          <div className="flex items-start justify-between gap-4"><div className="flex items-center gap-2.5"><Logo /><span><b className="font-semibold">{clinic.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{clinic.address}</span></span></div><span className="text-right text-[13px]/4.5 text-muted-foreground tabular-nums">{paper.person.name}<br />Born {paper.person.born}<br />{paper.person.record}</span></div>
          <h2 className="mt-2.5 text-[26px]/8 font-semibold">{paper.title}</h2>
          {paper.parts.map((p) => <div key={p.title}><h3 className="text-base/6 font-semibold">{p.title}</h3><p className="pt-0.5 text-base/6.25">{p.text}</p></div>)}
          <div className="flex items-center gap-3 rounded-[18px] bg-background px-4 py-3"><span className="flex-1">{paper.initialsFor}</span>{paper.initials ? <span role="img" aria-label={`Initials ${paper.initials}`} className="flex h-11.5 min-w-28 items-center justify-center rounded-[14px] border border-input bg-card text-[26px] text-accent-foreground" style={{ fontFamily: `${handOf("marker").family}, cursive` }}>{paper.initials}</span> : <Press personOnly onClick={() => task.run(() => initial(paper.id))} className="h-11.5 min-w-28 cursor-pointer rounded-[14px] border-2 border-dashed border-ring bg-card px-3.5 font-semibold text-accent-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">Initial here</Press>}</div>
          <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">{[paper.patient, paper.clinician].map((s) => <Place key={s.id} signer={s} paper={paper} now={s.id === signer.id} />)}</div>
          <p className="text-[13px]/4.5 text-muted-foreground">Page 1 of 1. Document {paper.id}.</p>
        </article>
        <aside aria-label="Your signature" className="flex min-w-0 flex-col gap-4 print:hidden">
          <Card className="gap-2 rounded-[24px] px-5 py-4.5"><h2 className="font-semibold">Who is signing now</h2><div className="flex"><Segmented personOnly aria-label="Who is signing now" value={who} onValueChange={setWho} options={[{ value: "me", label: mine ? "You" : "The clinician" }, { value: "patient", label: "The patient, here" }]} /></div><p className="text-[13px]/4.5 text-muted-foreground">{who === "me" ? `You are signed in as ${me.name}.` : "Turn the screen to them, and stay with them. Your own account is still open."}</p></Card>
          <Card className="rounded-[24px] px-5 py-4.5">{mark ? <SignedBlock mark={mark} when={mark.when} actions={<Button variant="secondary" onClick={() => setProof(true)}>Proof of signing</Button>} /> : who === "me" && !mine ? <p>Only {paper.clinician.name} can sign here.</p> : <SignaturePad key={signer.id} signer={signer.name} saved={who === "me" ? saved : undefined} onSign={(s) => sign(paper.id, signer.id, s)} />}</Card>
          <Card className="gap-0 rounded-[24px] px-5 pt-3.5 pb-4.5"><ol>{steps.map((s, i) => <li key={s.title} className={cn("flex min-h-13 items-center gap-3 py-1", i && "border-t border-border")}>{s.done ? <Icon icon={CheckIcon} size={20} className="text-status-normal" /> : <span aria-hidden="true" className="mx-0.5 size-4 shrink-0 rounded-full border-2 border-input" />}<span className="flex-1"><b className="font-semibold">{s.title}</b><span className="sr-only">{s.done ? ", done" : ", to do"}</span><br /><span className="text-[13px]/4.5 text-muted-foreground">{s.detail}</span></span></li>)}</ol><Button personOnly disabled={!ready || paper.finished || task.busy} className="mt-3 h-11.5 w-full" onClick={async () => { if (await task.run(() => finish(paper.id), "Finished. A copy went to the patient and the chart.")) router.push("/") }}>{paper.finished ? "Finished" : "Finish"}</Button></Card>
        </aside>
      </div>
      <SidePanel open={proof} onClose={() => setProof(false)} title="Proof of signing" detail={`${paper.title}, document ${paper.id}`} footer={<Button variant="secondary" onClick={() => setProof(false)}>Close</Button>}><h3 className="font-semibold">What happened</h3><ol>{paper.events.map((e, i) => <li key={i} className="flex min-h-11.5 items-center justify-between gap-4 border-t border-border"><span className="text-muted-foreground tabular-nums">{e.at}</span><span className="text-right font-semibold">{e.what}</span></li>)}</ol><p className="text-muted-foreground">Your own server has to keep this record, with who was signed in and what the paper said at that moment.</p></SidePanel>
    </Page>
  )
}

function Place({ signer, paper, now }: { signer: Signer; paper: Paper; now: boolean }) {
  const mark = paper.marks[signer.id]
  return <div className="flex min-h-30 min-w-0 flex-col justify-end gap-1">{mark ? <SignatureMark signature={mark.signature} signer={mark.signer} className="h-14.5" /> : <span className={cn("mb-3 self-start rounded-full px-3.5 py-1.75 font-semibold", now ? "bg-primary text-primary-foreground" : "bg-status-pending-surface text-status-pending")}>Sign here</span>}<div className="border-t border-foreground pt-1.75"><b className="font-semibold">{signer.name}</b><p className="text-[13px]/4.5 text-muted-foreground tabular-nums">{signer.part}<br />{mark ? mark.when : "Not signed yet"}</p></div></div>
}
