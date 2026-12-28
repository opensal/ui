import type { Metadata } from "next"

import { source } from "@/data"
import { Calendar } from "@/features/calendar/calendar"
import { date } from "@/lib/check"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Calendar" }
export default async function Page({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const me = await requireSession(), { week: asked } = await searchParams
  let day: string | null = null
  try { day = asked ? date(asked) : null } catch { /* Not a day: show this week. */ }
  const week = await source().week(me, day)
  return <Calendar key={week.days[0]} week={week} />
}
