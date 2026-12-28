import type { Metadata } from "next"

import { source } from "@/data"
import { Referrals } from "@/features/referrals/referrals"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Referrals and records" }
export default async function Page() {
  const me = await requireSession()
  return <Referrals referrals={await source().referrals(me)} />
}
