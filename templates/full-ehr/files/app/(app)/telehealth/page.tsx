import type { Metadata } from "next"

import { source } from "@/data"
import { Telehealth } from "@/features/telehealth/telehealth"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Telehealth" }
export default async function Page() {
  const me = await requireSession(), tele = await source().telehealth(me), open = tele.visits.filter((v) => v.group !== "past"), rooms = await Promise.all(open.map(async (v) => [v.id, (await source().room(me, v.id))?.code ?? ""] as const))
  return <Telehealth tele={tele} rooms={Object.fromEntries(rooms)} />
}
