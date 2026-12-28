import { cn } from "@/components/opensal/lib/utils"
import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { HUES } from "@/components/opensal/main/parts"
import { CalendarIcon, EyeIcon, HeartAddIcon, VisitIcon } from "../parts/icons"
import { CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { JOB_IDS, JOBS, type Colleague, type Job } from "@/data/team"
import type { CardOption } from "../parts/form"

export const Badge = ({ person, size = 40 }: { person: Pick<Colleague, "initials" | "hue">; size?: number }) => <span aria-hidden="true" style={{ width: size, height: size }} className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold", size > 48 ? "text-lg/6" : "text-[13px]/4.5", HUES[person.hue].surface, HUES[person.hue].text)}>{person.initials}</span>
export function HowItIs({ person }: { person: Colleague }) {
  if (person.state === "off") return <Tag tone="neutral">Turned off</Tag>
  switch (person.flag) {
    case "license-ends": return <Status kind="high">License ends soon</Status>
    case "no-second-step": return <Status kind="pending">No second step</Status>
    case "check-license": return <Status kind="pending">Check license</Status>
    case "not-opened": return <Tag tone="neutral">Not opened</Tag>
    case "expired": return <Status kind="critical">Expired</Status>
    default: return person.state === "working" ? <Status kind="normal">Working</Status> : <Tag tone="neutral">Invited</Tag>
  }
}
const LOOK = { clinician: { icon: VisitIcon, hue: "blue" }, nurse: { icon: HeartAddIcon, hue: "teal" }, desk: { icon: CalendarIcon, hue: "amber" }, billing: { icon: CreditCardIcon, hue: "green" }, guest: { icon: EyeIcon, hue: "violet" } } as const satisfies Record<Job, Pick<CardOption, "icon" | "hue">>
export const JOB_CARDS: CardOption[] = JOB_IDS.map((j) => ({ value: j, title: JOBS[j].name, detail: JOBS[j].detail, ...LOOK[j] }))
export const jobLine = (p: Colleague) => (p.owner ? `Owner, ${JOBS[p.job].name.toLowerCase()}` : JOBS[p.job].name)
