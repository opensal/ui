import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { ChoosePerson, InvoiceScreen } from "@/features/billing/invoice"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "New invoice" }
export default async function Page({ searchParams }: { searchParams: Promise<{ patient?: string }> }) {
  const me = await requireSession(), { patient } = await searchParams, s = source()
  if (typeof patient !== "string") return <ChoosePerson people={await s.billable(me)} />
  if (!(await s.chart(me, patient))) notFound()
  const [{ invoice, unbilled }, services, { service }] = await Promise.all([s.startInvoice(me, patient), s.services(me), s.billing(me)])
  return <InvoiceScreen key={patient} invoice={invoice} saved={null} unbilled={unbilled} services={services} service={service} clinicians={CLINICIANS} />
}
const CLINICIANS = ["Dr. Test", "Dr. Sample", "Nurse Demo"]
