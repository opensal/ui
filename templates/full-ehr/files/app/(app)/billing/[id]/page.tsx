import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { InvoiceScreen } from "@/features/billing/invoice"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Invoice" }
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pay?: string }> }) {
  const me = await requireSession(), s = source(), invoice = await s.invoice(me, (await params).id)
  if (!invoice) notFound()
  const [unbilled, services, { service }] = await Promise.all([s.unbilled(me, invoice.patient), s.services(me), s.billing(me)])
  return <InvoiceScreen key={`${invoice.id}${invoice.status}`} invoice={invoice} saved={invoice.id} unbilled={unbilled} services={services} service={service} clinicians={["Dr. Test", "Dr. Sample", "Nurse Demo"]} pay={(await searchParams).pay !== undefined} />
}
