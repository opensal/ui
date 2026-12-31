import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ChooseNew } from "@/features/sign-in/new-password"
import { realSignIn } from "@/lib/session"

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer", robots: { index: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token } = await searchParams; if (!realSignIn() || typeof token !== "string") notFound(); return <ChooseNew token={token} brand={process.env.APP_NAME || "OpenSal EHR"} /> }
