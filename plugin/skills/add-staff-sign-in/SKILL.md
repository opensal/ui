---
name: add-staff-sign-in
description: Use when staff or patients need to sign in with a second step, unlock a screen, confirm who they are before signing, or manage passkeys.
---

# Add a staff sign-in

These items draw the screens and keep the rules. Your server checks the password, the code and the passkey. Use a sign-in library or service for that, never your own cryptography. The Full EHR template has one built in: read `start-a-whole-app` if a whole app is wanted.

| Item | When |
|---|---|
| `sign-in-form` | Email and password, then the second step, a backup code, or a forgotten password |
| `second-step` | Setting up a passkey or a sign-in app |
| `backup-codes` | Right after that, once |
| `new-password` | Choosing one, or changing it |
| `lock-screen` | Nobody touched the app for a while |
| `confirm-identity` | Before signing, a refill, or changing who may do what |
| `sign-in-methods` | Passkeys, the sign-in app and devices, in settings |
| `code-input` | Six numbers, in a screen of your own |

```tsx
import * as React from "react"
import { ConfirmIdentity } from "@/components/opensal/signin/confirm-identity"
import { LockScreen, useIdleLock } from "@/components/opensal/signin/lock-screen"
import { Button } from "@/components/opensal/ui/button"

/** Each one asks your server. It gives back what is wrong, or nothing. */
declare function checkPassword(password: string): Promise<string | undefined>
declare function checkCode(code: string): Promise<string | undefined>
declare function checkPasskey(): Promise<string | undefined>
declare function signNote(): Promise<void>

export function NoteScreen({ children }: { children: React.ReactNode }) {
  const [locked, setLocked] = React.useState(false), [asking, setAsking] = React.useState(false), start = useIdleLock({ minutes: 15, onLock: () => setLocked(true) })
  return (
    <>
      <div inert={locked}>{children}<Button personOnly onClick={() => setAsking(true)}>Sign the note</Button></div>
      <ConfirmIdentity open={asking} onClose={() => setAsking(false)} what="One more check before you sign the note." onPasskey={checkPasskey} onCode={checkCode} onConfirmed={() => { setAsking(false); void signNote() }} />
      <LockScreen open={locked} name="Dr. Test" unsaved="Your note" onPasskey={checkPasskey} onPassword={checkPassword} onOpen={() => { start(); setLocked(false) }} />
    </>
  )
}
```

## What to get right

- **The server decides.** A locked screen and a hidden button protect nothing by themselves. Lock the session on the server too, and check the right and the recent proof again on every request that signs or saves.
- **Two steps for all staff.** A passkey or a sign-in app. Never text messages, and never a code by email.
- **Give nothing away.** The same answer for a wrong password and an unknown email. The same answer for a new password, whether the email is known or not.
- **Slow guessing down** on the server, for each account and each address.
- **Codes are shown once.** Keep only their hashes. A lost phone is helped by a colleague with the right to do it, and that is written in the log.
- **15 minutes on the web, 5 on a phone**, or less. What was being written stays.
- Never put a password, a code, a setup key or a session in a URL, a log or the browser's storage, and never ask for one in a chat.
- **Passkeys in a phone app** work only when the website names the app: `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`. On the server, accept the app's own origin (`android:apk-key-hash:...`) and no other, insist that the phone checked the person, and use each challenge once. The Full EHR and the Provider app templates do all of this.
- Signing in through a hospital is another job: see `connect-fhir`.

Don't say that a sign-in makes an app compliant with a law.
