import type { Metadata } from "next"

import { source } from "@/data"
import { Orders } from "@/features/orders/orders"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Orders and results" }
export default async function Page() {
  const me = await requireSession()
  return <Orders orders={await source().orderList(me)} me={{ clinician: me.rights.includes("sign") }} />
}
