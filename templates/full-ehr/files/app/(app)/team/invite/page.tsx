import type { Metadata } from "next"

import { source } from "@/data"
import { InvitePage } from "@/features/team/invite"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Invite someone" }
export default async function Page() {
  const me = await requireSession(), team = await source().team(me)
  return <InvitePage clinicians={team.filter((c) => c.state === "working" && c.job === "clinician").map((c) => c.name)} clinic={me.clinic.name} from={me.name} />
}
