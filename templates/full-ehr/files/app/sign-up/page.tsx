import type { Metadata } from "next"

import { redirect } from "next/navigation"

import { SignUp } from "@/features/sign-up/sign-up"
import { realSignIn } from "@/lib/session"

export const metadata: Metadata = { title: "Create your clinic" }
export default async function Page() {
  if (!realSignIn()) return <SignUp />
  if (process.env.ALLOW_SIGN_UP !== "yes") redirect("/sign-in")
  const s = await (await import("@/lib/real-session")).look(); if (s.at === "in") redirect("/")
  // Somebody who stopped half way goes on where the clinic starts: they are signed in already.
  return <SignUp real person={s.at === "new" ? { name: s.person.name, email: s.person.email } : undefined} />
}
