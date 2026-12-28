"use client"

import { Tag } from "@/components/opensal/clinical/tag"
import { cn } from "@/components/opensal/lib/utils"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { CalendarIcon, ConsentIcon, CreditCardIcon, EditIcon, EyeIcon, FileIcon, ImmunizationIcon, UploadIcon } from "../parts/icons"
import { HueIcon } from "@/components/opensal/main/parts"
import { Facts, Line, Section } from "../parts/page"
import { Heads, Mark, Row, Rows } from "./bits"
import { useChart } from "./context"

export function Documents() {
  const { chart: c, open } = useChart()
  return <Section title="Documents" action={<div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => open({ name: "upload" })}><Icon icon={UploadIcon} size={18} />Scan or upload</Button><Button onClick={() => open({ name: "form" })}><Icon icon={FileIcon} size={18} />Send a form</Button></div>}><Rows label="Documents" empty="No documents yet." heads={<Heads first="Document"><span className="w-1/4 shrink-0">Date</span><span className="w-40 shrink-0" /></Heads>}>{c.documents.map((d) => <Row key={d.name + d.when} className="min-h-15" start={<HueIcon icon={FileIcon} hue="violet" size={38} iconSize={18} />} title={d.name} detail={d.when} middle={<span className="w-1/4 shrink-0 text-muted-foreground max-sm:hidden">{d.when}</span>} label={`Open ${d.name}`} onClick={() => open(/check form/i.test(d.name) ? { name: "answers" } : d.state.level === "high" ? { name: "form" } : { name: "document", document: d })} end={<span className="flex shrink-0 justify-end sm:w-40"><Mark mark={d.state} /></span>} />)}</Rows></Section>
}
export function Messages() {
  const { chart: c, open } = useChart()
  return <Section title={`Messages with ${c.name}`} detail={c.portal} action={<Button onClick={() => open({ name: "message" })}><Icon icon={EditIcon} size={18} />Write a message</Button>}>{c.messages.length ? <ol className="flex flex-col gap-3 pt-1.5 pb-3">{c.messages.map((m, i) => <li key={i} className={cn("max-w-[78%] rounded-[22px] px-4 py-2.5", m.ours ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted")}><p>{m.text}</p><p className={cn("text-[13px]/4.5", !m.ours && "text-muted-foreground")}>{m.from}, {m.when}</p></li>)}</ol> : <p className="py-3 text-muted-foreground">No messages yet.</p>}</Section>
}
export function Appointments() {
  const { chart: c, open } = useChart()
  return <Section title="Appointments" action={<Button onClick={() => open({ name: "book" })}><Icon icon={CalendarIcon} size={18} />Book a visit</Button>}><Rows label="Appointments" empty="Nothing booked." heads={<div aria-hidden="true" className="flex min-h-9 items-center gap-3.5 px-2.5 text-[13px]/4.5 text-muted-foreground max-sm:hidden"><span className="w-1/3">When</span><span>Visit</span></div>}>{c.appointments.map((a) => <Row key={a.when + a.what} start={<b className="w-19.5 shrink-0 font-semibold tabular-nums sm:w-1/3">{a.when}</b>} title={a.what} detail={a.with} label={`Open the visit of ${a.when}`} onClick={() => open({ name: "appointment", appointment: a })} end={<Tag tone="neutral">{a.state}</Tag>} />)}</Rows></Section>
}
export function Details() {
  const { chart: c, open } = useChart()
  return (
    <div className="grid grid-cols-1 items-start gap-4 @2xl/page:grid-cols-2">
      <Section title="Personal details" action={<Button variant="secondary" onClick={() => open({ name: "details" })}>Edit</Button>}><Facts items={[{ label: "Name", value: c.name }, { label: "Born", value: `${c.born}, ${c.age} years` }, { label: "Sex", value: c.sex }, { label: "Language", value: c.language }, { label: "Phone", value: c.phone }, { label: "Email", value: <span className="wrap-anywhere">{c.email}</span> }, { label: "Address", value: c.address }, { label: "Emergency contact", value: c.contact }]} /></Section>
      <div className="flex min-w-0 flex-col gap-4">
        <Section title="Insurance" action={<Button variant="secondary" onClick={() => open({ name: "coverage" })}><Icon icon={ImmunizationIcon} size={18} />Check now</Button>}><Facts items={[{ label: "Plan", value: c.coverage.plan }, { label: "Member number", value: c.coverage.member }, { label: "Group", value: c.coverage.group || "None" }, { label: "Copay", value: c.coverage.copay }, { label: "Status", value: c.coverage.checked }]} /></Section>
        <Section title="Privacy and permission"><Line icon={ConsentIcon} hue="violet" title="Who may be told" detail={c.mayKnow.join(", ") || "Nobody"}><Button variant="secondary" aria-label="Change who may be told" onClick={() => open({ name: "may-know" })}>Change</Button></Line><Line icon={EyeIcon} title="Who opened this chart" detail="Every view is recorded"><Button variant="secondary" aria-label="See who opened this chart" onClick={() => open({ name: "access" })}>See</Button></Line></Section>
      </div>
    </div>
  )
}
export function Bills() {
  const { chart: c, open } = useChart(), link = buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })
  return <><Section title="What they owe"><b className="text-[34px]/9.5 font-bold tracking-[-1px] tabular-nums">{c.owes}</b><div className="flex flex-wrap gap-2 pt-3 pb-1.5"><a href={`/billing?patient=${c.id}`} className={buttonVariants({ className: "rounded-full pr-4.5 pl-3.5 no-underline" })}><Icon icon={CreditCardIcon} size={18} />Take payment</a><Button variant="secondary" onClick={() => open({ name: "reminder" })}>Send a statement</Button><a href={`/billing?patient=${c.id}`} className={link}>All invoices</a></div></Section><Section title="Coverage used for bills" action={<a href="/insurance" className={link}>See claims</a>}><Facts items={[{ label: "Primary", value: c.coverage.plan }, { label: "Copay", value: c.coverage.copay }, { label: "Checked", value: c.coverage.checked }]} /></Section></>
}
