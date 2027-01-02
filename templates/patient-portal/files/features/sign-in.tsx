import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IntroPage } from "@/components/opensal/patient/intro-page"
import { LAKE } from "@/components/opensal/shared/art/scenery"
import { CopyIcon, LockIcon, PhoneIcon } from "@/components/opensal/shared/icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import { Refused } from "@/data/source"
import { useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { call, copy } from "@/lib/phone"
import { Ask, looksLikeEmail, LOST, Over, Page, Press, SixNumbers, Wrong } from "./parts"

// The address they typed, until the numbers came. Only in memory.
let typed = ""
export const CannotSignIn = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Over open={open} onClose={onClose} title="Cannot sign in?" footer={<><Press tone="plain" icon={CopyIcon} onPress={() => { onClose(); return copy(CLINIC.phone, "Number copied") }}>Copy number</Press><Press icon={PhoneIcon} onPress={() => call(CLINIC.phone)}>Call</Press></>}><Text>Call the front desk, or ask for a new code when you visit. They check who you are first.</Text><Text className="text-3xl/9 font-semibold">{CLINIC.phone}</Text></Over>
)
/** Six numbers by email, or a passkey. There is no password. */
export function SignIn() {
  const { enter } = useApp(), { top, bottom } = useSafeAreaInsets(), [email, setEmail] = React.useState(typed), [wrong, setWrong] = React.useState<string | null>(null), [help, setHelp] = React.useState(false)
  const send = async () => { if (!looksLikeEmail(email)) return setWrong("Enter your email, like you@example.com."); try { await source.sendCode(email.trim()); typed = email.trim(); go("/code") } catch { setWrong(LOST) } }
  const passkey = async () => { try { enter(await source.usePasskey()); toRoot("/"); toast.success("You are signed in") } catch { setWrong("The passkey did not open. Use your email instead.") } }
  return <><IntroPage top={top} bottom={bottom} picture={LAKE} title="Welcome back" next="Email me 6 numbers" onNext={send} error={wrong}
    ask={<Ask label="Email" value={email} onChange={(t) => { setEmail(t); setWrong(null) }} placeholder="you@example.com" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect={false} onSubmitEditing={send} />}
    more={<><Press tone="plain" icon={LockIcon} onPress={passkey}>Use a passkey</Press><View className="flex-row justify-between"><Press small tone="quiet" onPress={() => go("/start/code")}>First time here?</Press><Press small tone="quiet" onPress={() => setHelp(true)}>Cannot sign in?</Press></View></>}>{CLINIC.name}</IntroPage><CannotSignIn open={help} onClose={() => setHelp(false)} /></>
}
export function Code() {
  const { enter } = useApp(), [code, setCode] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const check = async () => { if (!/^\d{6}$/.test(code)) return setWrong("Enter the 6 numbers from the email."); setBusy(true); try { enter(await source.signIn(typed, code)); toRoot("/"); toast.success("You are signed in") } catch (e) { setWrong(e instanceof Refused ? "Those numbers are not right. Look at the newest email." : LOST) } finally { setBusy(false) } }
  return <Page title="Enter the numbers" narrow="form" from="/sign-in"><View className="pt-5"><Text className="text-muted-foreground">{`We sent 6 numbers to ${typed || "your email"}. They work for 10 minutes.`}</Text></View><SixNumbers value={code} onChange={(c) => { setCode(c); setWrong(null) }} onDone={check} /><Wrong>{wrong}</Wrong><Press disabled={busy} onPress={check}>Sign in</Press><Press tone="quiet" onPress={() => { source.sendCode(typed).then(() => toast.success("New numbers sent"), () => setWrong(LOST)) }}>Send new numbers</Press></Page>
}
