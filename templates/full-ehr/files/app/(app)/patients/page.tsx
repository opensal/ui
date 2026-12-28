import type { Metadata } from "next"

import { source } from "@/data"
import { Patients } from "@/features/patients/patients"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Patients" }
export default async function Page({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const me = await requireSession(), [people, lists] = await Promise.all([source().patients(me), source().lists(me)])
  return <Patients people={people} lists={lists} add={(await searchParams).add !== undefined} />
}
