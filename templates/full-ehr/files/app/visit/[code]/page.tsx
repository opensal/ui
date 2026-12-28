import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { PatientVisit } from "@/features/video-visit/patient-visit"

export const metadata: Metadata = { title: "Your video visit", referrer: "no-referrer", robots: { index: false } }
/** The page behind the link a patient gets. It says nothing about them before they gave their name and birth date. */
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params, link = await source().linkWorks(code), key = (await cookies()).get(`visit-${code}`)?.value, room = key ? await source().patientRoom(code, key) : null
  if (!link && !room) notFound()
  return <PatientVisit code={code} clinic={link?.clinic ?? room?.clinic ?? ""} who={link?.with ?? room?.with ?? ""} at={link?.at ?? room?.at ?? ""} room={room} />
}
