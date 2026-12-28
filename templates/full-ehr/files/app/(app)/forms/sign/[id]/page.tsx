import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { SignPaper } from "@/features/signing/sign-paper"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Sign a document" }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSession(), { id } = await params, [paper, saved] = await Promise.all([source().paper(me, id), source().savedSignature(me)])
  if (!paper) notFound()
  return <SignPaper paper={paper} me={{ id: me.id, name: me.name }} saved={saved ?? undefined} clinic={{ name: me.clinic.name, address: "1 Main Street, Exampletown, NY 10001" }} />
}
