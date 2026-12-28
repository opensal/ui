import type { Metadata } from "next"

import { source } from "@/data"
import { amounts } from "@/data/money"
import { Billing } from "@/features/billing/billing"
import { isoToday, weekDay } from "@/lib/day"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Billing" }
const TABS = ["invoices", "charges", "payments", "day"] as const
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; invoice?: string; patient?: string }> }) {
  const me = await requireSession(), { tab, invoice, patient } = await searchParams, today = weekDay(isoToday()), billing = await source().billing(me)
  // From a chart: their invoice with something still to pay, or their newest.
  const theirs = patient ? billing.invoices.filter((i) => i.patient === patient) : [], one = theirs.find((i) => amounts(i).due > 0) ?? theirs[0]
  return <Billing billing={billing} today={today} month={today.split(" ")[1]} start={{ tab: TABS.find((t) => t === tab), invoice: invoice ?? one?.id }} />
}
