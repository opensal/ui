"use server"

import { people } from "@/data"
import type { Joined } from "@/data/team"
import { some, text, yes } from "@/lib/check"
import { realSignIn } from "@/lib/session"

// The id from their link is all that lets them in here. With the real sign-in, the last step also needs the account they just made.
export async function startJoining(id: string, password: string) { if (realSignIn()) await (await import("@/data/staff")).startJoining(some(id), typeof password === "string" ? password : "") }
export async function acceptInvite(id: string, x: Joined) { const s = realSignIn() ? await (await import("@/lib/real-session")).look() : null; await people().acceptInvite(some(id), { name: some(x.name, 100), credentials: text(x.credentials, 40), phone: text(x.phone, 30), languages: text(x.languages, 100), about: text(x.about, 2000), npi: text(x.npi, 10), license: { state: text(x.license.state, 40), number: text(x.license.number, 40), ends: text(x.license.ends, 40) }, trained: yes(x.trained) }, s?.at === "new" ? s.person : null) }
export async function askForNewInvite(id: string) { await people().askForNewInvite(some(id)) }
