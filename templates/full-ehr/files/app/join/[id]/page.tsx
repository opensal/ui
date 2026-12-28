import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { Join } from "@/features/join/join"

export const metadata: Metadata = { title: "Join your clinic", referrer: "no-referrer", robots: { index: false } }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const invitation = await source().invitation((await params).id)
  if (!invitation) notFound()
  return <Join invitation={invitation} />
}
