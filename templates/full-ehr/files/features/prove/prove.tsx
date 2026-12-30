"use client"

import * as React from "react"

import { Button } from "@/components/opensal/ui/button"
import { authClient } from "@/lib/auth-client"
import { Code } from "../parts/account-steps"
import { SidePanel } from "../parts/side-panel"
import { proveByCode, ways } from "./actions"

let ask: ((answer: (yes: boolean) => void) => void) | null = null
/** Asks whether it is really them, and waits for the answer. Signing, prescribing and changing access come here by themselves, through `useTask`. */
export const prove = () => new Promise<boolean>((answer) => (ask ? ask(answer) : answer(false)))

/** The question itself. The app frame shows it once, above everything. */
export function ProveHost() {
  const [answer, setAnswer] = React.useState<((yes: boolean) => void) | null>(null), [has, setHas] = React.useState<{ app: boolean; passkey: boolean } | null>(null), [wrong, setWrong] = React.useState(""), [busy, setBusy] = React.useState(false), form = React.useId()
  React.useEffect(() => { ask = (a) => { setWrong(""); setHas(null); setAnswer(() => a); void ways().then(setHas, () => {}) }; return () => { ask = null } }, [])
  if (!answer) return null
  const end = (yes: boolean) => { setAnswer(null); answer(yes) }
  const key = async () => { setBusy(true); setWrong(""); const r = await authClient.signIn.passkey().catch(() => null); setBusy(false); if (r && !r.error) end(true); else setWrong("That didn’t work. Try again.") }
  return <SidePanel open onClose={() => end(false)} title="Is it you?" detail="Signing and changing access need one more check" footer={<><Button variant="secondary" onClick={() => end(false)}>Cancel</Button>{has?.app && <Button type="submit" form={form} disabled={busy}>Confirm</Button>}</>}>
    {has?.passkey && <Button personOnly variant={has.app ? "secondary" : "default"} disabled={busy} onClick={key} className="h-12 w-full">Use my passkey</Button>}
    {has?.app && <form id={form} method="post" className="flex flex-col gap-3" onSubmit={async (e) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get("code") ?? ""); if (code.length !== 6) return setWrong("Type all 6 numbers."); setBusy(true); const ok = await proveByCode(code).catch(() => false); setBusy(false); if (ok) end(true); else setWrong("Those numbers aren’t right. Use the newest ones.") }}><p>Type the 6 numbers from your sign-in app.</p><Code wrong={!!wrong} /></form>}
    {wrong && <p role="alert" className="font-semibold text-destructive">{wrong}</p>}<p className="text-[13px]/4.5 text-muted-foreground">You won’t be asked again for 10 minutes.</p>
  </SidePanel>
}
