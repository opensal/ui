import type { Metadata } from "next"

import { source } from "@/data"
import { OpenChart } from "@/features/chart/open-chart"
import { Patients } from "@/features/patients/patients"
import { requireSession } from "@/lib/session"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; step?: string }> }
// The name of a patient never goes in the title: it would stay in the browser's history.
export const metadata: Metadata = { title: "Patient chart" }
/** A chart that was opened by its address. The list is behind it. */
export default async function Page(props: Props) {
  const me = await requireSession(), [people, lists] = await Promise.all([source().patients(me), source().lists(me)])
  return <><Patients people={people} lists={lists} /><OpenChart {...props} /></>
}
