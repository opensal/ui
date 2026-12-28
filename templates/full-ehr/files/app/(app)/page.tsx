import type { Metadata } from "next"

import { source } from "@/data"
import { Dashboard } from "@/features/dashboard/dashboard"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Dashboard" }
export default async function Page() {
  const me = await requireSession()
  return <Dashboard day={await source().day(me)} />
}
