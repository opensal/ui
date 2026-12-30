import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { source } from "@/data"
import { BecomeOwner } from "@/features/account/owner"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Become the owner" }
export default async function Page() { const me = await requireSession(); if (!(await source().ownerAsked(me))) notFound(); return <BecomeOwner clinic={me.clinic.name} /> }
