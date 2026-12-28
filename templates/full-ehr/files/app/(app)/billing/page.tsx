import type { Metadata } from "next"

import { source } from "@/data"
import { Billing } from "@/features/billing/billing"
import { isoToday, weekDay } from "@/lib/day"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Billing" }
const TABS = ["invoices", "charges", "payments", "day"] as const
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; invoice?: string }> }) {
  const me = await requireSession(), { tab, invoice } = await searchParams, today = weekDay(isoToday())
  return <Billing billing={await source().billing(me)} today={today} month={today.split(" ")[1]} start={{ tab: TABS.find((t) => t === tab), invoice }} />
}
