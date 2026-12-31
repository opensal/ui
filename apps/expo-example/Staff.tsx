// Signing in with two steps, on a phone or a tablet, with made-up people. The docs take each example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { ScrollView, View } from "react-native"
import type { Edges } from "./Apps"
import { BackupCodes } from "./src/native/signin/backup-codes"
import { CodeInput } from "./src/native/signin/code-input"
import { ConfirmIdentity } from "./src/native/signin/confirm-identity"
import { LockScreen, useIdleLock } from "./src/native/signin/lock-screen"
import { NewPassword } from "./src/native/signin/new-password"
import { SecondStep } from "./src/native/signin/second-step"
import { SignInForm, SignInFrame } from "./src/native/signin/sign-in-form"
import { SignInMethods } from "./src/native/signin/sign-in-methods"
import { Button } from "./src/native/ui/button"
import { Text } from "./src/native/ui/text"

const SPACE = globalThis as { lastSent?: string; serverDown?: boolean }
const server = (what: string) => { if (SPACE.serverDown) throw new Error("no"); SPACE.lastSent = what }
const check = (what: string) => (code: string) => { server(`${what} ${code}`); return code === "000000" || code === "wrong" ? "That isn’t right. Try again." : undefined }
const Page = ({ top = 0, bottom = 0, children }: Edges & { children: React.ReactNode }) => <ScrollView keyboardShouldPersistTaps="handled" className="flex-1 bg-background" contentContainerClassName="px-5" contentContainerStyle={{ paddingTop: top + 24, paddingBottom: Math.max(24, bottom) }}>{children}</ScrollView>

// sign-in-form
function SignIn(e: Edges) {
  return (
    <SignInFrame {...e} app={{ name: "Example Clinic" }} line="Everyone you care for, in one place.">
      <SignInForm defaultEmail="dr.test@example.com" note="Only for staff of this clinic." onPassword={async (email, password) => { server(`password ${email}`); return password === "wrong" ? { wrong: "The email or the password isn’t right." } : { next: password === "passkey" ? "passkey" : "app" } }} onCode={check("code")} onPasskey={() => server("passkey")} onBackupCode={check("backup")} onForgot={(email) => server(`forgot ${email}`)} />
    </SignInFrame>
  )
}

// second-step
function Second(e: Edges) {
  // Make the link and the key on your server, for this person only. These are made up.
  return <Page {...e}><SecondStep onPasskey={() => server("passkey")} onStartApp={async () => { server("start"); return { link: "otpauth://totp/Example%20Clinic:dr.test@example.com?secret=DEMODEMODEMODEMO&issuer=Example%20Clinic", key: "DEMODEMODEMODEMO" } }} onCode={check("code")} onBack={() => server("back")} /></Page>
}

// backup-codes
function Codes(e: Edges) {
  return <Page {...e}><BackupCodes codes={["4K7P-DEMO", "9QRT-DEMO", "B2XW-DEMO", "H8LM-DEMO", "T5VC-DEMO", "M3ZN-DEMO", "W6GD-DEMO", "R1JY-DEMO"]} onDone={() => server("done")} /></Page>
}

// new-password
function Password(e: Edges) {
  const [password, setPassword] = React.useState("a long made-up")
  return <Page {...e}><Text role="heading" className="mb-4 text-2xl/8 font-semibold">Choose a password</Text><NewPassword value={password} onChange={setPassword} not={["Dr. Test", "dr.test@example.com"]} /></Page>
}

// code-input
function Boxes(e: Edges) {
  const [code, setCode] = React.useState("402")
  return <Page {...e}><Text role="heading" className="mb-4 text-2xl/8 font-semibold">Type the 6 numbers</Text><CodeInput value={code} onChange={setCode} onFull={(all) => server(`full ${all}`)} /></Page>
}

// lock-screen
function Lock(e: Edges) {
  const [locked, setLocked] = React.useState(true), idle = useIdleLock({ minutes: 5, onLock: () => setLocked(true) })
  return (
    <View {...idle.touch} className="flex-1 gap-4 bg-background px-4" style={{ paddingTop: (e.top ?? 0) + 24 }}>
      <Text role="heading" className="text-xl/6.5 font-semibold">Potassium 6.2</Text><Button onPress={() => setLocked(true)}>Lock it now</Button>
      <LockScreen {...e} open={locked} name="Dr. Test" unsaved="Your note" quick="Face ID" onPasskey={() => server("face")} onPassword={check("password")} onSwitch={() => server("switch")} onOpen={() => { idle.opened(); setLocked(false) }} />
    </View>
  )
}

// confirm-identity
function Confirm(e: Edges) {
  const [asking, setAsking] = React.useState(true), [signed, setSigned] = React.useState(false)
  return <Page {...e}><Button personOnly disabled={signed} onPress={() => setAsking(true)}>{signed ? "Note signed" : "Sign the note"}</Button><ConfirmIdentity open={asking} bottom={e.bottom} onClose={() => setAsking(false)} what="One more check before you sign the note." note="You won’t be asked again for 10 minutes." quick="Face ID" onPasskey={() => server("face")} onCode={check("code")} onConfirmed={() => { setAsking(false); setSigned(true) }} /></Page>
}

// sign-in-methods
function Methods(e: Edges) {
  const [passkeys, setPasskeys] = React.useState([{ id: "phone", name: "Passkey, iPhone", detail: "Added December 12" }, { id: "mac", name: "Passkey, Mac", detail: "Added October 2" }])
  return <Page {...e}><SignInMethods password="Changed 3 months ago" passkeys={passkeys} devices={[{ id: "here", name: "This iPhone", detail: "Now", here: true, phone: true }, { id: "mac", name: "Chrome on a Mac", detail: "Main Street, today at 9:10" }]} onChangePassword={() => server("change")} onSetUpApp={() => server("app")} onNewCodes={() => server("codes")} onAddPasskey={() => server("add")} onRemovePasskey={(id) => { server(`remove ${id}`); setPasskeys(passkeys.filter((k) => k.id !== id)) }} onSignOut={(id) => server(`out ${id}`)} /></Page>
}

export const STAFF: Record<string, (e: Edges) => React.ReactNode> = { signinform: SignIn, secondstep: Second, backupcodes: Codes, newpassword: Password, codeinput: Boxes, lockscreen: Lock, confirmidentity: Confirm, signinmethods: Methods }
