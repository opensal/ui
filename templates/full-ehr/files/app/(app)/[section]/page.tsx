import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Coming } from "@/features/frame/coming"
import { PLACES } from "@/features/frame/places"
import { requireSession } from "@/lib/session"

const find = (section: string) => PLACES.find((p) => p.href === `/${section}`)
type Props = { params: Promise<{ section: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: find((await params).section)?.label } }

/** Sections that arrive in a later version of the template. Your own page in `app` takes the place of this one. */
export default async function Page({ params }: Props) {
  await requireSession()
  const place = find((await params).section)
  if (!place) notFound()
  return <Coming title={place.label} />
}
