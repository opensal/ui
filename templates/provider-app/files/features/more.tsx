import { useRouter } from "expo-router"
import * as React from "react"
import { Pressable, View } from "react-native"

import { DayIcon, SmartphoneIcon } from "@/components/opensal/shared/app-icons"
import { CheckIcon, ClockIcon, HomeIcon, LockIcon } from "@/components/opensal/shared/icons"
import { PadlockIcon } from "@/components/opensal/shared/main-icons"
import type { Said } from "@/components/opensal/shared/staff-sign-in"
import { THEMES, type ThemeId } from "@/components/opensal/shared/themes"
import { SignInMethods } from "@/components/opensal/signin/sign-in-methods"
import { MenuList } from "@/components/opensal/staff/menu-list"
import { PersonSpot } from "@/components/opensal/staff/parts"
import { Alert } from "@/components/opensal/ui/alert"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { SegmentedField } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { door } from "@/data"
import { back } from "@/lib/go"
import { useLook, type Mode } from "@/lib/look"
import { useProof } from "@/lib/prove"
import { useMe, useSession } from "@/lib/session"
import { useAsk } from "@/lib/use-ask"
import { Answer, face, Head, LOST, Page } from "./parts"

const minutes = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`
/** You, where you work today, how you sign in, and the lock. */
export function More() {
  const me = useMe(), { lock, signOut } = useSession(), router = useRouter(), look = useLook()
  return (
    <Page inTabs><View className="w-full max-w-170 gap-4.5 self-center">
      <Head title="More" />
      <View className="flex-row items-center gap-3 rounded-card border border-border bg-card px-4 py-3.5"><PersonSpot name={me.name} hue="amber" picture={face("test", 56)} size={56} /><View className="min-w-0 flex-1"><Text className="text-lg/6 font-semibold">{me.name}</Text><Text className="text-sm/5 text-muted-foreground">{`${me.job}, ${me.clinic}`}</Text></View></View>
      <MenuList aria-label="Settings" items={[
        { id: "place", title: me.place, detail: "Where you are today", icon: HomeIcon, hue: "blue", ...(me.places.length > 1 && { onPress: () => router.push("/settings/place") }) },
        { id: "sign-in", title: "Passkeys and sign-in app", detail: "And the devices you are signed in on", icon: PadlockIcon, hue: "teal", onPress: () => router.push("/settings/sign-in") },
        { id: "look", title: "Colors", detail: "And seven themes", value: look.mode === "system" ? "This device" : look.mode === "dark" ? "Dark" : "Light", icon: DayIcon, hue: "green", onPress: () => router.push("/settings/look") },
        { id: "lock", title: "Locks after", detail: "When nobody touches the app", value: minutes(Math.min(5, me.lockAfter)), icon: ClockIcon, hue: "amber" },
        { id: "records", title: "Nothing is kept on this device", detail: "Charts come from your clinic each time, so they need a connection", icon: SmartphoneIcon, hue: "violet" },
      ]} />
      <View className="flex-row gap-2.5"><Button variant="secondary" size="lg" className="flex-1" onPress={lock}><Icon icon={LockIcon} size={20} />Lock now</Button><Button variant="secondary" size="lg" className="flex-1" onPress={signOut}>Sign out</Button></View>
    </View></Page>
  )
}

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => { const router = useRouter(); return <Page><View className="w-full max-w-170 gap-4.5 self-center"><Head title={title} onBack={() => back(router)} />{children}</View></Page> }
const Choice = ({ name, detail, on, onPress, children }: { name: string; detail?: string; on: boolean; onPress: () => void; children?: React.ReactNode }) => <Pressable role="radio" aria-label={detail ? `${name}, ${detail}` : name} aria-checked={on} accessibilityState={{ checked: on }} onPress={onPress} className={`min-h-17 flex-row items-center gap-3 rounded-card border bg-card px-4 py-3 ${on ? "border-primary bg-accent" : "border-border active:bg-muted"}`}>{children}<View className="min-w-0 flex-1"><Text className="font-semibold">{name}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}</View>{on && <Icon icon={CheckIcon} size={22} color="accentForeground" />}</Pressable>

function ChoosePlace() {
  const me = useMe(), { refresh } = useSession(), router = useRouter(), [error, setError] = React.useState(false)
  const choose = async (place: string) => { try { await door.choosePlace(place); await refresh(); back(router) } catch { setError(true) } }
  return <Panel title="Where are you today?">{error && <Alert variant="destructive">{LOST}</Alert>}<View role="radiogroup" aria-label="Location" className="gap-2.5">{me.places.map((p) => <Choice key={p} name={p} detail={me.clinic} on={p === me.place} onPress={() => void choose(p)} />)}</View></Panel>
}
function Look() {
  const look = useLook()
  return <Panel title="Colors"><SegmentedField label="Light or dark" value={look.mode} onValueChange={(m) => look.setMode(m as Mode)} options={[{ value: "system", label: "This device" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} /><View role="radiogroup" aria-label="Theme" className="gap-2.5">{(Object.keys(THEMES) as ThemeId[]).map((id) => <Choice key={id} name={THEMES[id].name} detail={THEMES[id].about} on={look.colors === id} onPress={() => look.setColors(id)}><View aria-hidden className="size-9 rounded-full" style={{ backgroundColor: THEMES[id].main[0], borderWidth: 6, borderColor: THEMES[id].ground[0] }} /></Choice>)}</View><Text className="text-sm/5 text-muted-foreground">Warnings and results keep their own colors in every theme.</Text></Panel>
}
function HowYouSignIn() {
  const ask = useAsk(door.methods, "methods"), { withProof, sheet } = useProof()
  /** A passkey is a way in, so the server asks who they are before it adds or removes one. Closing that question changes nothing. */
  const change = (what: string, work: () => Promise<Said>) => async () => { const said = await withProof(what, async () => (await work()) || "done"); if (said === "done") { ask.again(); return undefined } return said }
  return <><Answer ask={ask}>{(m) => <Panel title="How you sign in"><SignInMethods password={m.password} passkeys={m.passkeys} app={m.app} devices={m.devices} onAddPasskey={door.addPasskey && change("Add a passkey", door.addPasskey)} onRemovePasskey={(id) => change("Remove a passkey", () => door.removePasskey(id))()} onSignOut={async (id) => { const said = await door.signOutDevice(id); if (!said) ask.again(); return said }} /></Panel>}</Answer>{sheet}</>
}
export const SETTINGS: Record<string, () => React.ReactNode> = { place: ChoosePlace, look: Look, "sign-in": HowYouSignIn }
