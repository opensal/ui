import type { Metadata } from "next"

import { source } from "@/data"
import { Reports } from "@/features/reports/reports"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Reports" }
export default async function Page() {
  const me = await requireSession(), s = source(), [reports, first, { profile }] = await Promise.all([s.reports(me), s.askReport(me, { have: "Diabetes", also: "Anything", split: "Age" }), s.settings(me)])
  return <Reports reports={reports} first={first} to={profile.email} />
}
