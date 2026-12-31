import type { Metadata } from "next"

import { source } from "@/data"
import { Inbox } from "@/features/inbox/inbox"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Inbox" }
export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const me = await requireSession()
  return <Inbox inbox={await source().inbox(me)} me={{ clinician: me.rights.includes("sign") }} first={(await searchParams).show} />
}
