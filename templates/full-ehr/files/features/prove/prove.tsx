"use client"

import * as React from "react"

import { ConfirmIdentity } from "@/components/opensal/signin/confirm-identity"
import { authClient } from "@/lib/auth-client"
import { proveByCode, ways } from "./actions"

let ask: ((answer: (yes: boolean) => void) => void) | null = null
/** Asks whether it is really them, and waits for the answer. Signing, prescribing and changing access come here by themselves, through `useTask`. */
export const prove = () => new Promise<boolean>((answer) => (ask ? ask(answer) : answer(false)))

/** The question itself. The app frame shows it once, above everything. */
export function ProveHost() {
  const [answer, setAnswer] = React.useState<((yes: boolean) => void) | null>(null), [has, setHas] = React.useState<{ app: boolean; passkey: boolean } | null>(null)
  React.useEffect(() => { ask = (a) => { setHas(null); setAnswer(() => a); void ways().then((w) => setHas(w ?? { app: false, passkey: false }), () => setHas({ app: false, passkey: false })) }; return () => { ask = null } }, [])
  if (!answer) return null
  const end = (yes: boolean) => { setAnswer(null); answer(yes) }
  return <ConfirmIdentity open onClose={() => end(false)} onConfirmed={() => end(true)} what="Signing and changing access need one more check." note="You won’t be asked again for 10 minutes."
    onPasskey={has?.passkey ? async () => { const r = await authClient.signIn.passkey().catch(() => null); if (!r || r.error) return "That didn’t work. Try again." } : undefined}
    onCode={has?.app ? async (code) => { if (!(await proveByCode(code).catch(() => false))) return "Those numbers aren’t right. Use the newest ones." } : undefined} />
}
