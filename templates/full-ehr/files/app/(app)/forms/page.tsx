import type { Metadata } from "next"

import { source } from "@/data"
import { Forms } from "@/features/forms/forms"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Forms and eSignature" }
export default async function Page() {
  const me = await requireSession()
  return <Forms forms={await source().forms(me)} />
}
