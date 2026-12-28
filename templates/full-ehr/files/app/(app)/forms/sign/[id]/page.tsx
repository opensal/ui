import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { SignPaper } from "@/features/signing/sign-paper"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Sign a document" }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSession(), { id } = await params, [paper, saved, clinic] = await Promise.all([source().paper(me, id), source().savedSignature(me), source().clinicCard()])
  if (!paper) notFound()
  return <SignPaper paper={paper} me={{ id: me.id, name: me.name }} saved={saved ?? undefined} clinic={{ name: clinic.name, address: clinic.address }} />
}
