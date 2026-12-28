import type { Metadata } from "next"

import { source } from "@/data"
import { Insurance } from "@/features/insurance/insurance"
import { isoToday } from "@/lib/day"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Insurance" }
const TABS = ["claims", "approvals", "coverage", "payments", "providers", "enrollments"] as const, GROUPS = { send: 0, insurer: 1, fix: 2, paid: 3 } as const
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; show?: string; claim?: string }> }) {
  const { tab, show, claim } = await searchParams, me = await requireSession(), s = source(), [insurance, providers, enrolling] = await Promise.all([s.insurance(me), s.providers(me), s.enrolling(me)])
  return <Insurance insurance={insurance} providers={providers} enrolling={enrolling} today={isoToday()} me={me.name} start={{ tab: TABS.find((t) => t === tab), group: show && Object.hasOwn(GROUPS, show) ? GROUPS[show as keyof typeof GROUPS] : undefined, claim }} />
}
