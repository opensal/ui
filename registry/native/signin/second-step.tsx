import * as React from "react"
import { Linking, Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"
import { encode } from "uqr"

import { SmartphoneIcon } from "../../shared/app-icons"
import { PadlockIcon } from "../../shared/main-icons"
import { inFours, useSecondStep, WAYS, type SecondStepOptions } from "../../shared/staff-sign-in"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { CodeInput } from "./code-input"
import { iconColor, Tile } from "./parts"

type SecondStepProps = SecondStepOptions & { title?: string; detail?: string; onBack?: () => unknown; className?: string }

/** Choosing and setting up a second step: a passkey, or a sign-in app. On the phone that has the app, one press opens it. There is no text message on purpose, because a phone number can be stolen. */
function SecondStep({ title = "Add a second step", detail = "Health records need more than a password. Choose how you confirm it is you.", ways, onPasskey, onStartApp, onCode, onBack, className }: SecondStepProps) {
  const s = useSecondStep({ ways, onPasskey, onStartApp, onCode }), [none, setNone] = React.useState(false)
  return (
    <View className={cn("w-full max-w-100 gap-4.5 self-center", className)}>
      <View className="gap-1.5"><Text role="heading" className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</Text><Text className="text-muted-foreground">{detail}</Text></View>
      {s.ways.length > 1 && <View role="radiogroup" aria-label="How to confirm it is you" className="gap-2.5">{s.ways.map((w) => { const on = s.way === w, tone = w === "app" ? "teal" : "blue"; return <Pressable key={w} role="radio" aria-checked={on} accessibilityState={{ checked: on }} aria-label={WAYS[w].name} accessibilityHint={WAYS[w].detail} disabled={s.busy} onPress={() => s.choose(w)} className={cn("min-h-19 flex-row items-center gap-3 rounded-[22px] border border-border-strong bg-card px-3.5 py-3", on && "border-primary bg-accent")}><Tile tone={tone} size={40}><Icon icon={w === "app" ? SmartphoneIcon : PadlockIcon} size={20} color={iconColor(tone)} /></Tile><View className="min-w-0 flex-1"><Text className="font-semibold">{WAYS[w].name}</Text><Text className="text-sm/5.5 text-muted-foreground">{WAYS[w].detail}</Text></View><View className={cn("size-5 items-center justify-center rounded-full border border-input bg-card", on && "border-primary bg-primary")}>{on && <View className="size-2 rounded-full bg-primary-foreground" />}</View></Pressable> })}</View>}
      {s.way === "passkey" ? <Text className="text-sm text-muted-foreground">Your device asks for your face, fingerprint or PIN. Nothing leaves it.</Text> : <>
        <View className="flex-row flex-wrap items-center gap-4 rounded-[22px] border border-border bg-card p-3.5"><Scan link={s.app?.link} /><View className="min-w-36 flex-1 basis-36"><Text className="font-semibold">1. Scan this with your app</Text><Text selectable className="text-sm text-muted-foreground">{s.app ? `Or type: ${inFours(s.app.key)}` : "Making your code"}</Text><Text className="pt-2.5 font-semibold">2. Type its six numbers</Text></View></View>
        {s.app && <Button variant="secondary" personOnly onPress={() => { Linking.openURL(s.app!.link).then(() => setNone(false), () => setNone(true)) }}>Open my sign-in app</Button>}{none && <Text role="alert" className="text-sm text-muted-foreground">There is no sign-in app on this phone. Scan the code with the one that has it.</Text>}
        <CodeInput value={s.code} onChange={s.setCode} invalid={!!s.wrong && !!s.app} disabled={s.busy || !s.app} /></>}
      {s.wrong && <Alert variant="destructive">{s.wrong}</Alert>}
      <View className="gap-2.5"><Button size="lg" personOnly disabled={s.busy} onPress={s.next}>{s.way === "passkey" ? "Make a passkey" : s.app || !s.wrong ? "Continue" : "Try again"}</Button>{onBack && <Button variant="ghost" size="lg" disabled={s.busy} onPress={onBack}>Back</Button>}</View>
    </View>
  )
}

/** Always dark on white, in dark mode too, because not every camera reads it the other way round. */
function Scan({ link }: { link?: string }) {
  const theme = useTheme(), code = React.useMemo(() => { if (!link) return null; const q = encode(link, { border: 2 }); return { size: q.size, d: q.data.flatMap((row, y) => row.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : []))).join("") } }, [link])
  return code ? <View accessible role="img" aria-label="Code to scan with your sign-in app" className="size-35 overflow-hidden rounded-[14px] bg-on-solid"><Svg width={140} height={140} viewBox={`0 0 ${code.size} ${code.size}`}><Path d={code.d} fill={theme.navyInk} /></Svg></View> : <View aria-hidden className="size-35 rounded-[14px] bg-muted" />
}

export { SecondStep, type SecondStepProps }
