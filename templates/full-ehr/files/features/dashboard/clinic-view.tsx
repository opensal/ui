"use client"

import { UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { cn } from "@/components/opensal/lib/utils"
import type { Hue } from "@/components/opensal/main/parts"
import { CalendarIcon, ClockIcon, FileIcon, ImmunizationIcon, type IconShape } from "@/components/opensal/shared/icons"
import { CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { buttonVariants } from "@/components/opensal/ui/button"
import type { Day } from "@/data/types"
import { Line, Section, textLink, Tile, Tiles } from "../parts/page"

const LOOK: Record<Day["clinic"]["look"][number]["kind"], { icon: IconShape; hue: Hue }> = { claims: { icon: ImmunizationIcon, hue: "rose" }, bills: { icon: CreditCardIcon, hue: "amber" }, phone: { icon: UserCircleIcon, hue: "violet" }, calendar: { icon: CalendarIcon, hue: "teal" } }
const PART = [["missed", "Did not come", "bg-amber"], ["video", "By video", "bg-violet"], ["inPerson", "In person", "bg-primary"]] as const

/** For the owner or manager: money, visits, and what is worth a look. */
export function ClinicView({ clinic }: { clinic: Day["clinic"] }) {
  const all = (d: (typeof clinic.week)[number]) => d.inPerson + d.video + d.missed, most = Math.max(...clinic.week.map(all))
  return (
    <>
      <Tiles>
        <Tile icon={CreditCardIcon} hue="blue" label="Money in" value={clinic.moneyIn} href="/reports" /><Tile icon={UserCircleIcon} hue="amber" label="Did not come" value={String(clinic.missed)} unit="visits" />
        <Tile icon={ClockIcon} hue="teal" label="Average wait" value={String(clinic.averageWait)} unit="min" href="/reports" /><Tile icon={FileIcon} hue="green" label="Forms on time" value={clinic.formsOnTime} href="/forms" />
      </Tiles>
      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-4.5 @4xl/page:grid-cols-2">
        <Section title="Visits last week" action={<a href="/reports" className={textLink}>Reports</a>}>
          <div aria-hidden="true" className="flex flex-wrap gap-4 pb-2.5 text-[13px]/4.5 text-muted-foreground">{[...PART].reverse().map(([k, label, look]) => <span key={k} className="flex items-center gap-1.5"><span className={cn("size-3 rounded-[4px]", look)} />{label}</span>)}</div>
          <table className="sr-only"><caption>Visits by day</caption><thead><tr><th>Day</th>{PART.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead><tbody>{clinic.week.map((d) => <tr key={d.day}><th>{d.day}</th>{PART.map(([k]) => <td key={k}>{d[k]}</td>)}</tr>)}</tbody></table>
          <div aria-hidden="true" className="flex gap-2">{clinic.week.map((d) => <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5"><b className="font-semibold tabular-nums">{all(d)}</b><div className="flex h-41 w-full max-w-13.5 flex-col justify-end gap-0.5">{PART.map(([k, , look]) => <span key={k} className={cn("rounded-[7px]", look)} style={{ height: `${(d[k] / most) * 88}%` }} />)}</div><span className="text-muted-foreground">{d.day}</span></div>)}</div>
        </Section>
        <Section title="Worth a look"><ul>{clinic.look.map((l) => <li key={l.id}><Line icon={LOOK[l.kind].icon} hue={LOOK[l.kind].hue} title={l.title} detail={l.detail}><a href={l.href} aria-label={`${l.action}: ${l.title}`} className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>{l.action}</a></Line></li>)}</ul></Section>
      </div>
    </>
  )
}
