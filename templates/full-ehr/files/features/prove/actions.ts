"use server"

import { some } from "@/lib/check"
import { getSession, realSignIn } from "@/lib/session"

const real = async () => { if (!realSignIn()) throw new Error("Only with the real sign-in"); return import("@/lib/real-session") }
/** The person is still here. False when the app is locked, or the session is over. */
export async function here() { if (!realSignIn()) return true; if (!(await getSession())) return false; await (await real()).seen(); return true }
/** True when they confirmed that it is them in the last ten minutes. */
export async function isFresh() { return !!(await getSession())?.proved }
/** What this person can confirm with. */
export async function ways() { const s = await (await real()).look(); if (s.at === "none") return null; const { secondSteps } = await import("@/lib/auth"); return secondSteps(s.person.user) }
export async function proveByCode(code: string) { return (await real()).prove(some(code, 6)) }
export async function unlockByPassword(password: string) { if (typeof password !== "string" || !password || password.length > 128) return false; return (await real()).unlock(password) }
export async function lockNow() { await (await real()).lockNow() }
/** The location they work at today, chosen after signing in. */
export async function choosePlace(form: FormData) { await (await real()).choosePlace(some(form.get("place"))); (await import("next/navigation")).redirect("/welcome") }
