"use client"

import * as React from "react"

import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { authClient } from "@/lib/auth-client"
import { NewPassword, passwordIsFine } from "../parts/account-steps"
import { bigButton, SplitScreen } from "../parts/split"
import { StepHead } from "../parts/wizard"

/** From the link in the email. The second step is still asked for after this. */
export function ChooseNew({ token, brand }: { token: string; brand: string }) {
  const [password, setPassword] = React.useState(""), [wrong, setWrong] = React.useState(""), [done, setDone] = React.useState(false), [busy, setBusy] = React.useState(false)
  // The secret in the link leaves the address, so it isn't kept in the history.
  React.useEffect(() => { history.replaceState(null, "", "/sign-in/new-password") }, [])
  const save = async () => { if (!passwordIsFine(password)) return setWrong("Choose a longer password that nobody could guess."); setBusy(true); setWrong(""); const r = await authClient.resetPassword({ newPassword: password, token }).catch(() => null); setBusy(false); if (r && !r.error) setDone(true); else setWrong("This link has ended. Ask for a new one.") }
  return <SplitScreen brand={brand} line="Everyone you care for, in one place.">{done ? <><StepHead title="Your new password is ready" detail="You were signed out everywhere else." /><a href="/sign-in" className={buttonVariants({ className: `${bigButton} rounded-full no-underline` })}>Sign in</a></> : <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); void save() }}><StepHead title="Choose a new password" detail="You still need your second step after this." /><NewPassword value={password} onChange={setPassword} />{wrong && <p role="alert" className="font-semibold text-destructive">{wrong}</p>}<Button type="submit" disabled={busy} className={bigButton}>Save</Button><a href="/sign-in" className="text-center font-semibold text-foreground">Back to sign in</a></form>}</SplitScreen>
}
