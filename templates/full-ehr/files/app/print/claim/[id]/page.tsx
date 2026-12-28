import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { Cms1500 } from "@/components/opensal/clinical/cms-1500"
import { PrintButton } from "@/features/parts/print-button"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Claim form" }
/** A copy of the claim for the clinic's own file, without the rest of the app around it. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const claim = await source().claim(await requireSession(), (await params).id); if (!claim) notFound()
  return <main className="light mx-auto max-w-240 bg-card p-4 text-sm text-foreground sm:p-8 print:max-w-none print:p-0"><div className="flex flex-wrap items-center justify-between gap-3 pb-4 print:hidden"><p>A copy for your own file. To mail a claim, print onto the official red form.</p><PrintButton /></div><Cms1500 form={claim.form} payer={claim.plan} payerAddress={claim.payerAddress} doctor={claim.form["31"]?.split(", ").reverse().join(" ") ?? ""} /></main>
}
