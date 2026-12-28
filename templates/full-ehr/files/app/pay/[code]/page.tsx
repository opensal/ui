import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { PayPage } from "@/features/billing/pay-page"

export const metadata: Metadata = { title: "Pay your invoice", referrer: "no-referrer", robots: { index: false } }
/** The page behind a pay link. It says how much, and nothing about the visit. */
export default async function Page({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ payment?: string }> }) {
  const { code } = await params, { payment } = await searchParams, page = await source().payPage(code)
  if (!page) notFound()
  return <PayPage phone={(await source().clinicCard()).phone} code={code} page={page} payment={typeof payment === "string" ? payment : undefined} />
}
