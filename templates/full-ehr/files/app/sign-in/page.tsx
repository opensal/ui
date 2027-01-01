import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignIn, type Start } from "@/features/sign-in/sign-in"
import { getSession, realSignIn, sampleAllowed } from "@/lib/session"

export const metadata: Metadata = { title: "Sign in" }
export default async function Page() {
  if (await getSession()) redirect("/welcome")
  if (!realSignIn()) return <SignIn sample={sampleAllowed()} brand={process.env.APP_NAME || undefined} />
  const s = await (await import("@/lib/real-session")).look()
  const start: Start = s.at === "place" ? { at: s.at, places: s.places } : s.at === "locked" ? { at: s.at, name: s.person.name, initials: s.initials } : { at: s.at === "in" ? "none" : s.at }
  if (s.at === "new" && !s.staff && process.env.ALLOW_SIGN_UP === "yes") redirect("/sign-up")
  return <SignIn sample={false} real start={start} brand={process.env.APP_NAME || "OpenSal EHR"} />
}
