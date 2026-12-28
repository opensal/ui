import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignIn } from "@/features/sign-in/sign-in"
import { getSession, sampleAllowed } from "@/lib/session"

export const metadata: Metadata = { title: "Sign in" }
export default async function Page() {
  if (await getSession()) redirect("/")
  return <SignIn sample={sampleAllowed()} />
}
