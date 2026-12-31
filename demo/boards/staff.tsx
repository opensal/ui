// Signing in with two steps, in the states the tests walk through. `?fail` loses the connection.
import * as React from "react"
import Backup from "../../docs/examples/backup-codes"
import Boxes from "../../docs/examples/code-input"
import Password from "../../docs/examples/new-password"
import { ConfirmIdentity } from "../../registry/web/signin/confirm-identity"
import { LockScreen, useIdleLock } from "../../registry/web/signin/lock-screen"
import { SecondStep } from "../../registry/web/signin/second-step"
import { SignInForm, SignInFrame } from "../../registry/web/signin/sign-in-form"
import { SignInMethods } from "../../registry/web/signin/sign-in-methods"
import { Button } from "../../registry/web/ui/button"

const q = new URLSearchParams(location.search), HOLD = "flex min-h-svh items-start justify-center bg-background p-5 text-foreground md:p-10"
const note = (what: string) => { (globalThis as { said?: string[] }).said = [...((globalThis as { said?: string[] }).said ?? []), what]; if (q.has("fail")) throw new Error("no") }
const check = (what: string) => (code: string) => { note(`${what} ${code}`); return code === "000000" || code === "wrong" ? "That isn’t right. Try again." : undefined }

const Form = () => <SignInFrame app={{ name: "Example Clinic" }} line="Everyone you care for, in one place." detail="For the staff of the clinic."><SignInForm note="Only for staff of this clinic." onPassword={async (email, password) => { note(`password ${email}`); return password === "wrong" ? { wrong: "The email or the password isn’t right." } : { next: password === "passkey" ? "passkey" : "app" } }} onCode={check("code")} onPasskey={() => note("passkey")} onBackupCode={check("backup")} onForgot={(email) => note(`forgot ${email}`)} /></SignInFrame>
const Second = () => <main className={HOLD}><SecondStep ways={q.has("app") ? ["app"] : undefined} onPasskey={() => note("passkey")} onStartApp={async () => { note("start"); return { link: "otpauth://totp/Example%20Clinic:dr.test@example.com?secret=DEMODEMODEMODEMO&issuer=Example%20Clinic", key: "DEMODEMODEMODEMO" } }} onCode={check("code")} onBack={() => note("back")} /></main>
function Lock() {
  const [locked, setLocked] = React.useState(!q.has("idle")), start = useIdleLock({ minutes: 15, paused: q.has("call"), onLock: () => setLocked(true), onHere: () => note("here") })
  return <main className="p-8"><h1>Potassium 6.2</h1><input className="h-11" aria-label="Note" defaultValue="What I wrote" /><button type="button" onClick={() => note("behind")}>Behind</button><LockScreen open={locked} name="Dr. Test" unsaved="Your note" onPasskey={() => note("passkey")} onPassword={check("password")} onSwitch={() => note("switch")} onOpen={() => { note("open"); start(); setLocked(false) }} /></main>
}
function Confirm() {
  const [asking, setAsking] = React.useState(true)
  return <main className={HOLD}><Button onClick={() => setAsking(true)}>Sign the note</Button><ConfirmIdentity open={asking} onClose={() => { note("closed"); setAsking(false) }} what="One more check before you sign the note." note="You won’t be asked again for 10 minutes." onPasskey={() => note("passkey")} onCode={check("code")} onConfirmed={() => { note("confirmed"); setAsking(false) }} /></main>
}
function Methods() {
  const [passkeys, setPasskeys] = React.useState([{ id: "mac", name: "Passkey, Mac", detail: "Added October 2" }, { id: "long", name: "Passkey, the shared computer in room four beside the window", detail: "Added December 12" }])
  return <main className="min-h-svh bg-background p-4 md:p-8"><SignInMethods password="Changed 3 months ago" passkeys={passkeys} devices={[{ id: "here", name: "Chrome on a Mac", detail: "Main Street, now", here: true }, { id: "phone", name: "Safari on iPhone", detail: "Yesterday, 6:12 PM", phone: true }]} onChangePassword={() => note("change")} onSetUpApp={() => note("app")} onNewCodes={() => note("codes")} onAddPasskey={() => note("add")} onRemovePasskey={(id) => { note(`remove ${id}`); setPasskeys(passkeys.filter((k) => k.id !== id)) }} onSignOut={(id) => note(`out ${id}`)} /></main>
}
export const STAFF = { "staff-form": Form, "staff-second": Second, "staff-codes": () => <main className={HOLD}><Backup /></main>, "staff-password": () => <main className={HOLD}><Password /></main>, "staff-boxes": () => <main className={HOLD}><Boxes /></main>, "staff-lock": Lock, "staff-confirm": Confirm, "staff-methods": Methods }
