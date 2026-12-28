"use client"

import * as React from "react"

import { Cms1500Editor } from "@/components/opensal/clinical/cms-1500"
import { checkCms1500, type Cms1500Form } from "@/components/opensal/shared/claims/cms-1500"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import type { OneClaim } from "@/data/insurance"
import { Timeline } from "../parts/form"
import { MailSendIcon, PrinterIcon } from "../parts/icons"
import { PersonFace } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { saveClaim } from "./actions"

const CARD = "rounded-[22px] border border-border bg-card px-5 py-4.5", plain = (f: Cms1500Form) => JSON.stringify(Object.entries(f).sort())
/** The claim form of one visit, with its buttons always in view. */
export function ClaimPanel({ claim, onClose, onSend }: { claim: OneClaim; onClose: () => void; /** Opens the last check before it goes. */ onSend: () => void }) {
  const task = useTask(), [form, setForm] = React.useState(claim.form), sent = claim.group === 1 || claim.group === 3, wrong = checkCms1500(form, claim.known).some((c) => !c.ok), changed = plain(form) !== plain(claim.form), save = (said?: string) => task.run(() => saveClaim(claim.id, form), said)
  return (
    <SidePanel open large onClose={onClose} title="CMS-1500 claim form" detail="Version 02/12, all 33 boxes. Press a box number to see what goes in it." footer={<><a href={`/print/claim/${claim.id}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "secondary", className: "gap-2 rounded-full px-4.5 no-underline" })}><Icon icon={PrinterIcon} size={18} />Print</a>{!sent && <><Button variant="secondary" disabled={!changed || task.busy} onClick={() => save("Claim form saved")}>Save</Button><Button disabled={wrong || task.busy} onClick={async () => { if (!changed || (await save())) onSend() }}><Icon icon={MailSendIcon} size={18} />Send claim</Button></>}</>}>
      <div className="flex items-center gap-3 @3xl/page:-mb-13.5"><PersonFace person={claim.who} size={40} /><span><b className="font-semibold">{claim.who.name}</b><span className="text-muted-foreground">, {claim.id}, visit {claim.visit}</span><span className="block text-[13px]/4.5 text-muted-foreground">{claim.plan.toUpperCase()}</span></span></div>
      <Cms1500Editor form={form} onFormChange={setForm} readOnly={sent} known={claim.known} back={claim.back} payer={claim.plan} payerAddress={claim.payerAddress} doctor={form["31"]?.split(", ").reverse().join(" ")}
        history={<><section className={CARD}><h3 className="pb-3 text-base/6 font-semibold">Claim {claim.id}</h3><Timeline moments={claim.steps} /></section>{!!claim.changes.length && <section className={CARD}><h3 className="pb-1 text-base/6 font-semibold">Changes to the form</h3>{claim.changes.map((c, i) => <p key={i} className="border-t border-border py-2"><b className="font-semibold">Box {c.box}</b>, {c.when}, by {c.by}<span className="block font-mono text-[13px]/4.5">{c.from || "Empty"} → {c.to || "Empty"}</span></p>)}</section>}<p className="text-[13px]/4.5 text-muted-foreground">Every change to this form is kept, with who made it and when.</p></>} />
    </SidePanel>
  )
}
