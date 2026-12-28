import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { PatientProfile } from "@/features/insurance/profiles"
import { isoToday } from "@/lib/day"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Insurance of a patient" }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSession(), { id } = await params, [profile, chart] = await Promise.all([source().insuranceOf(me, id), source().chart(me, id)]); if (!profile || !chart) notFound()
  return <PatientProfile profile={profile} today={isoToday()} me={me.name} record={chart.record} />
}
