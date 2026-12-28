"use server"

import { redirect } from "next/navigation"
import { endSession, isClinic, startSession } from "@/lib/session"

export async function chooseClinic(form: FormData) {
  const clinic = form.get("clinic")
  if (!isClinic(clinic)) return
  await startSession(clinic)
  redirect("/welcome")
}
export async function signOut() {
  await endSession()
  redirect("/sign-in")
}
