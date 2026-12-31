import * as React from "react"

import { BackupCodes } from "@/components/opensal/signin/backup-codes"
import { SecondStep } from "@/components/opensal/signin/second-step"
import { SignInForm, SignInFrame } from "@/components/opensal/signin/sign-in-form"
import { door } from "@/data"
import { useSession } from "@/lib/session"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { CLINIC, Everybody, Logo } from "./parts"

/** Signing in, and setting up the second step the first time. Nothing of the app is behind it. */
export function SignIn() {
  const { refresh } = useSession(), edges = useSafeAreaInsets(), [step, setStep] = React.useState<"form" | "second" | "codes">("form"), [codes, setCodes] = React.useState<string[]>([])
  // The person is in once the check gave nothing back.
  const enter = async (check: Promise<string | null | undefined | void>) => { const said = await check; if (!said) await refresh(); return said }
  const save = async (check: Promise<string | null | undefined | void>) => { const said = await check; if (!said) { setCodes(await door.backupCodes()); setStep("codes") } return said }
  return (
    <SignInFrame {...edges} app={{ name: CLINIC.app, mark: (size) => <Logo size={size} white /> }} line={CLINIC.line} art={<Everybody />}>
      {step === "form" && <SignInForm note="Only for staff of your clinic. Every sign-in is recorded."
        onPassword={async (email, password) => { const after = await door.password(email, password); if ("next" in after && after.next === "set-up") { setStep("second"); return { next: "done" } } return after as Exclude<typeof after, { next: "set-up" }> }}
        onCode={(code) => enter(door.code(code))} onPasskey={door.passkey && (() => enter(door.passkey!()))} onBackupCode={(code) => enter(door.backup(code))} onForgot={door.forgot} />}
      {step === "second" && <SecondStep ways={door.makePasskey ? ["passkey", "app"] : ["app"]} onPasskey={door.makePasskey && (() => save(door.makePasskey!()))} onStartApp={door.startApp} onCode={(code) => save(door.finishApp(code))} onBack={() => setStep("form")} />}
      {step === "codes" && <BackupCodes codes={codes} onDone={refresh} />}
    </SignInFrame>
  )
}
