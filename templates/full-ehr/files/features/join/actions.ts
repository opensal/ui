"use server"

import { source } from "@/data"
import type { Joined } from "@/data/team"
import { some, text, yes } from "@/lib/check"

// The person has no account yet. The id from their link is all that lets them in here.
export async function acceptInvite(id: string, x: Joined) { await source().acceptInvite(some(id), { name: some(x.name, 100), credentials: text(x.credentials, 40), phone: text(x.phone, 30), languages: text(x.languages, 100), about: text(x.about, 2000), npi: text(x.npi, 10), license: { state: text(x.license.state, 40), number: text(x.license.number, 40), ends: text(x.license.ends, 40) }, trained: yes(x.trained) }) }
export async function askForNewInvite(id: string) { await source().askForNewInvite(some(id)) }
