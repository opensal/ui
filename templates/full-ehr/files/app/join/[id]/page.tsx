import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { people } from "@/data"
import { Join } from "@/features/join/join"
import { realSignIn } from "@/lib/session"

export const metadata: Metadata = { title: "Join your clinic", referrer: "no-referrer", robots: { index: false } }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const invitation = await people().invitation((await params).id)
  if (!invitation) notFound()
  if (!realSignIn()) return <Join invitation={invitation} />
  // Somebody who set up their sign-in and stopped there goes on with their details.
  const s = await (await import("@/lib/real-session")).look()
  return <Join invitation={invitation} real ready={s.at === "new" && !!s.staff && s.person.email === invitation.email} />
}
