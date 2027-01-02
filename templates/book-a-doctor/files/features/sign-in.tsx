import * as React from "react"
import { View } from "react-native"

import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import { Refused } from "@/data/source"
import { useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { Ask, looksLikeEmail, LOST, Nothing, Page, Press, SixNumbers, Steps, Wrong } from "./parts"

// The address they typed, until the numbers came. Only in memory.
let typed = ""
/** Six numbers by email instead of a password. */
export function SignIn() {
  const { after } = useApp(), [email, setEmail] = React.useState(typed), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const send = async () => { if (!looksLikeEmail(email)) return setWrong("Enter your email, like you@example.com."); setBusy(true); try { await source.sendCode(email.trim()); typed = email.trim(); go("/code") } catch { setWrong(LOST) } finally { setBusy(false) } }
  return (
    <Page title="Your email" narrow="form" from="/">{after.current.startsWith("/book") && <Steps at={5} of={5} />}
      <View><Text role="heading" className="text-xl/7 font-semibold">Where should we send the details?</Text><Text className="text-muted-foreground">We email you 6 numbers. There is no password to remember.</Text></View>
      <Ask label="Email" value={email} onChange={(t) => { setEmail(t); setWrong(null) }} placeholder="you@example.com" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect={false} onSubmitEditing={send} /><Wrong>{wrong}</Wrong>
      <Press disabled={busy} onPress={send}>Send the numbers</Press><Text className="text-sm/5 text-muted-foreground">Your email is used for your visits and nothing else.</Text>
    </Page>
  )
}
export function Code() {
  const { signIn, after } = useApp(), [code, setCode] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const check = async () => {
    if (!/^\d{6}$/.test(code)) return setWrong("Enter the 6 numbers from the email.")
    setBusy(true)
    try { await signIn(typed, code); const to = after.current; after.current = "/"; toast.success("You are signed in"); if (to.startsWith("/book")) { toRoot("/find"); go(to) } else toRoot(to) } catch (e) { setWrong(e instanceof Refused ? "Those numbers are not right. Look at the newest email." : LOST) } finally { setBusy(false) }
  }
  return (
    <Page title="Enter the numbers" narrow="form" from="/sign-in">
      <Text className="text-muted-foreground">{`We sent 6 numbers to ${typed || "your email"}. They work for 10 minutes.`}</Text>
      <SixNumbers value={code} onChange={(c) => { setCode(c); setWrong(null) }} onDone={check} /><Wrong>{wrong}</Wrong><Press disabled={busy} onPress={check}>Continue</Press>
      <View className="flex-row flex-wrap"><Press small tone="quiet" onPress={() => { source.sendCode(typed).then(() => toast.success("New numbers sent"), () => setWrong(LOST)) }}>Send new numbers</Press><Press small tone="quiet" onPress={() => toRoot("/sign-in")}>Use another email</Press></View>
    </Page>
  )
}
/** In place of a page that needs to know who they are. */
export function AskToSignIn({ what, to }: { what: string; to: string }) {
  const { after } = useApp()
  return <Nothing title={`Sign in to see ${what}`} action={<Press small onPress={() => { after.current = to; go("/sign-in") }}>Sign in</Press>}>We email you 6 numbers. There is no password to remember.</Nothing>
}
