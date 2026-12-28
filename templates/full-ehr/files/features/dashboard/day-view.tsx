"use client"

import { cn } from "@/components/opensal/lib/utils"
import { Status } from "@/components/opensal/clinical/status"
import { Picture, type Hue } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import { CapsuleIcon, EditIcon, LabResultIcon, MessageIcon, type IconShape } from "@/components/opensal/shared/icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"
import { buttonVariants } from "@/components/opensal/ui/button"
import type { Day, Need, Visit, VisitState } from "@/data/types"
import { Facts, Line, Section, textLink } from "../parts/page"
import { PersonFace } from "../parts/people"

const NEED: Record<Need["kind"], { icon: IconShape; hue: Hue }> = { critical: { icon: LabResultIcon, hue: "rose" }, message: { icon: MessageIcon, hue: "blue" }, refill: { icon: CapsuleIcon, hue: "teal" }, note: { icon: EditIcon, hue: "violet" }, sign: { icon: SignatureIcon, hue: "amber" } }
const KIND: Record<VisitState, "normal" | "pending" | null> = { done: "normal", roomed: "pending", waiting: "pending", booked: null }
export const VisitStatus = ({ visit }: { visit: Visit }) => { const kind = KIND[visit.state]; return kind ? <Status kind={kind}>{visit.stateText}</Status> : <span className="inline-flex h-6.5 items-center rounded-full bg-muted px-2.75 text-[13px]/4.5 font-semibold whitespace-nowrap text-status-draft">{visit.stateText}</span> }
const link = (className?: string) => buttonVariants({ variant: "secondary", className: cn("rounded-full px-4.5 no-underline", className) })

/** One clinician's day: who is in front of you, who is next, and what needs you. */
export function DayView({ day }: { day: Day }) {
  const { now, next } = day
  return (
    <>
      {now && <section aria-label="With you now" className="flex min-h-44 items-stretch overflow-hidden rounded-[28px] bg-primary text-primary-foreground"><div className="flex min-w-0 flex-1 flex-col pt-4 pb-5 pl-4.5 sm:pt-5 sm:pl-6.5"><span className="font-semibold">{now.where}</span><h2 className="text-[25px]/7.5 font-bold tracking-[-0.6px] sm:text-3xl/9 sm:tracking-[-0.8px]">{now.visit.person.name}</h2><p className="sm:text-base/5.75">{now.summary}{now.alert && <> <b className="font-semibold">{now.alert}</b></>}</p><div className="mt-auto flex flex-wrap gap-2 pt-3"><a href={`/patients/${now.visit.person.id}?tab=visit`} className={link("bg-primary-foreground text-primary-deep hover:bg-primary-foreground")}>Open visit</a><a href={`/patients/${now.visit.person.id}`} className={link("bg-primary-deep text-primary-foreground hover:bg-primary-deep max-sm:hidden")}>Open chart</a><a href={`/patients/${now.visit.person.id}?tab=visit&step=2`} className={link("bg-primary-deep text-primary-foreground hover:bg-primary-deep max-sm:hidden")}>Start note</a></div></div><div className="flex items-end pr-3 sm:pr-5.5"><Picture picture={PEOPLE[now.visit.person.face]} width={140} height={152} className="max-sm:w-24" /></div></section>}
      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-4.5 @4xl/page:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section title="Your schedule" detail="Press a person to open their chart" action={<a href="/calendar" className={textLink}>Calendar</a>}>
          <table className="w-full table-fixed border-separate border-spacing-0">
            <thead className="text-left text-[13px]/5 text-muted-foreground"><tr className="*:h-0 *:font-normal sm:*:h-9">{HEADS.map(([name, look]) => <th key={name} scope="col" className={look}><span className="max-sm:sr-only">{name}</span></th>)}</tr></thead>
            <tbody>{day.visits.map((v, i) => <tr key={v.id} className="relative *:h-14.5 hover:*:bg-background *:first:rounded-l-[18px] *:last:rounded-r-[18px]"><td className="pl-2.5 font-semibold tabular-nums">{v.time}</td><td><a href={`/patients/${v.person.id}`} className={cn("flex items-center gap-3 text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:outline-2 focus-visible:after:outline-ring", i > 0 && "before:absolute before:inset-x-2.5 before:top-0 before:border-t before:border-border")}><span className="max-sm:hidden"><PersonFace person={v.person} size={38} /></span><span className="min-w-0 flex-1"><b className="block truncate font-semibold max-[23rem]:whitespace-normal">{v.person.name}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{v.reason}</span></span></a></td><td className="hidden text-muted-foreground @3xl/page:table-cell">{v.room}</td><td className="hidden @3xl/page:table-cell">{v.form}</td><td className="pr-2.5 text-right"><VisitStatus visit={v} /></td></tr>)}</tbody>
          </table>
        </Section>
        <div className="flex min-w-0 flex-col gap-3.5 sm:gap-4">
          <Section title="Needs you" action={<a href="/inbox" className={textLink}>Inbox</a>}><ul>{day.needs.map((n) => <li key={n.id}><Line icon={NEED[n.kind].icon} hue={NEED[n.kind].hue} title={n.title} detail={n.detail}><a href={n.href} aria-label={`${n.action}: ${n.title}`} className={link()}>{n.action}</a></Line></li>)}</ul></Section>
          {next && <Section title={`Next: ${next.visit.person.name.split(" ")[0]}, ${next.visit.time}`}><div className="flex items-center gap-3 pb-2.5"><PersonFace person={next.visit.person} size={44} /><p className="flex-1">{next.summary}</p></div><Facts items={next.facts} /><div className="flex flex-wrap gap-2 pt-3"><a href={`/patients/${next.visit.person.id}?tab=visit`} className={link()}>Prepare the visit</a><a href={`/patients/${next.visit.person.id}`} className={link()}>Open chart</a></div></Section>}
        </div>
      </div>
    </>
  )
}
// The widths sit on the heads, so every row follows them. Room and form are left out when there is no space.
const HEADS = [["Time", "w-15 pl-2.5 sm:w-16.5"], ["Patient", ""], ["Room", "hidden w-[13%] @3xl/page:table-cell"], ["Form", "hidden w-[16%] @3xl/page:table-cell"], ["Status", "w-33.5 pr-2.5 text-right sm:w-36"]]
