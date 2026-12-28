import "server-only"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

export type StaffMember = { id: string; name: string; initials: string; role: "clinician" | "nurse" | "front-desk"; /** The national number of a clinician, for orders and prescriptions. */ npi?: string; clinic: { id: string; name: string; place: string } }

/*
 * THE SAMPLE SIGN-IN. IT PROTECTS NOTHING: anybody who opens the page is let in as Dr. Test.
 * Put your own sign-in here before real people use this. Keep the three functions and the pages go on working.
 */
const COOKIE = "sample-clinic"
const CLINICS = { main: { id: "main", name: "Example Clinic", place: "Main Street" }, riverside: { id: "riverside", name: "Example Clinic", place: "Riverside" } }
export type ClinicId = keyof typeof CLINICS
export const isClinic = (id: unknown): id is ClinicId => typeof id === "string" && Object.hasOwn(CLINICS, id)
/** True while you develop, or on a test site where you said so. */
export const sampleAllowed = () => process.env.NODE_ENV !== "production" || process.env.OPENSAL_SAMPLE === "yes"

/** Who is signed in, or null. */
export const getSession = cache(async (): Promise<StaffMember | null> => {
  const id = (await cookies()).get(COOKIE)?.value
  return sampleAllowed() && isClinic(id) ? { id: "dr-test", name: "Dr. Test", initials: "DT", role: "clinician", npi: "1234567893", clinic: CLINICS[id] } : null
})
/** Who is signed in. Sends everybody else to the sign-in page. Call it in every page and every action. */
export async function requireSession() {
  return (await getSession()) ?? redirect("/sign-in")
}
export async function startSession(clinic: ClinicId) {
  if (!sampleAllowed()) throw new Error("The sample sign-in is off in production. Write your own in lib/session.ts.")
  ;(await cookies()).set(COOKIE, clinic, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })
}
export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}
/** Asks for the password again before something big. The sample takes any words. */
export async function checkPassword(who: StaffMember, password: string) {
  return sampleAllowed() && !!who.id && password.length > 0
}
