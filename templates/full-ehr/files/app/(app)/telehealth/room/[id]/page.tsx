import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { VideoRoom } from "@/features/telehealth/room"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Video room" }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSession(), room = await source().room(me, (await params).id), chart = room && (await source().chart(me, room.patient))
  if (!room || !chart) notFound()
  const { licenses } = await source().telehealth(me)
  return <VideoRoom key={room.id} room={room} chart={chart} licenses={licenses} me={{ name: me.name, npi: me.npi, clinician: me.rights.includes("sign") }} />
}
