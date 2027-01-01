import "server-only"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { fromPhone } from "@/lib/their-headers"
import { RIGHT_IDS, type Reach, type Right } from "@/data/team"

export type StaffMember = {
  id: string; name: string; initials: string; role: "clinician" | "nurse" | "front-desk"; /** The national number of a clinician, for orders and prescriptions. */ npi?: string
  clinic: { id: string; name: string; place: string }
  /** What they may do. data/rights.ts checks it for every read and every save. */
  rights: Right[]; reach: Reach; owner: boolean
  /** True when they showed that it is them in the last ten minutes. Signing needs it. */
  proved: boolean
}

/*
 * WHO IS SIGNED IN. Every page and every action asks here, so this one file is the place to change for another sign-in service.
 *   With DATABASE_URL set, staff sign in for real, with Better Auth on your own Postgres: see lib/real-session.ts.
 *   Without it, a sample sign-in lets anybody in as Dr. Test. It protects nothing, and refuses to run in production.
 */
export const realSignIn = () => !!process.env.DATABASE_URL
const COOKIE = "sample-clinic"
const NAME = process.env.APP_NAME || "Example Clinic", CLINICS = { main: { id: "main", name: NAME, place: "Main Street" }, riverside: { id: "riverside", name: NAME, place: "Riverside" } }
export type ClinicId = keyof typeof CLINICS
export const isClinic = (id: unknown): id is ClinicId => typeof id === "string" && Object.hasOwn(CLINICS, id)
/** True while you develop, or on a test site where you said so. It lets the made-up people and the test services run. */
export const sampleAllowed = () => process.env.NODE_ENV !== "production" || process.env.OPENSAL_SAMPLE === "yes"
const real = () => import("./real-session")

/** Who is signed in, or null. Null as well when the app is locked, or their access was turned off. */
export const getSession = cache(async (): Promise<StaffMember | null> => {
  if (realSignIn()) { const s = await (await real()).look(); return s.at === "in" ? s.who : null }
  const phone = fromPhone.getStore(), id = phone ? phone.get("cookie")?.match(/(?:^|; )sample-clinic=(\w+)/)?.[1] : (await cookies()).get(COOKIE)?.value
  return sampleAllowed() && isClinic(id) ? { id: "dr-test", name: "Dr. Test", initials: "DT", role: "clinician", npi: "1234567893", clinic: CLINICS[id], rights: [...RIGHT_IDS], reach: "all", owner: true, proved: true } : null
})
/** Who is signed in. Sends everybody else to the sign-in page. Call it in every page and every action. */
export async function requireSession() {
  const me = (await getSession()) ?? redirect("/sign-in")
  if (realSignIn()) await (await real()).seen()
  return me
}
export async function startSession(clinic: ClinicId) {
  if (realSignIn() || !sampleAllowed()) throw new Error("The sample sign-in is off here. See the README.")
  ;(await cookies()).set(COOKIE, clinic, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })
}
export async function endSession() {
  if (realSignIn()) return (await real()).leave()
  ;(await cookies()).delete(COOKIE)
}
/** Asks for the password again before something big. The sample takes any words. */
export async function checkPassword(who: StaffMember, password: string) {
  if (realSignIn()) return (await real()).tryPassword(password)
  return sampleAllowed() && !!who.id && password.length > 0
}
/** Minutes without a touch before the app locks. Null in the sample, which never locks. */
export async function lockAfter() { return realSignIn() ? (await real()).lockAfter() : null }
