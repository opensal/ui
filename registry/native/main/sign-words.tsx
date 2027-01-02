import * as React from "react"
import { ScrollView, View } from "react-native"

import { PlayIcon } from "../../shared/app-icons"
import { CheckIcon, ChevronLeftIcon } from "../../shared/icons"
import { sameName, signState } from "../../shared/main/sign"
import { cn } from "../lib/utils"
import { Enter, Glide } from "../motion/motion"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { FootBar, Frame, HUES, InkPad, PillButton, RoundButton, type Hue, type Insets } from "./parts"

type SignPart = { id: string; title: string; text: string; hue: Hue; /** A drawing of it, as wide as you are told. */ picture: (width: number) => React.ReactNode }
type SignWordsScreenProps = Insets & {
  parts: SignPart[]
  signer: { name: string; short: string }
  /** Who answers questions, such as "Dr. Test". */
  doctor: string
  onReadAloud?: (part: SignPart) => void
  onFullPaper: () => void
  /** A question holds the signature back until it is taken away again. */
  onQuestion?: (part: SignPart, asked: boolean) => void
  onBack: () => void
  /** Called when a person has read every part, has no open question, and signs. */
  onSign: (signature: { ink?: string; name?: string }) => unknown
  onDecline: () => unknown
}

/** A consent in plain words: one idea at a time with a picture, then the signature. */
function SignWordsScreen({ top = 0, bottom = 0, parts, signer, doctor, onReadAloud, onFullPaper, onQuestion, onBack, onSign, onDecline }: SignWordsScreenProps) {
  const [at, setAt] = React.useState(0), [read, setRead] = React.useState<string[]>([]), [asked, setAsked] = React.useState<string[]>([]), [signed, setSigned] = React.useState(false)
  const [ink, setInk] = React.useState(""), [name, setName] = React.useState(""), [typing, setTyping] = React.useState(false), [wrong, setWrong] = React.useState(false)
  const part = parts[at] as SignPart | undefined, state = signState(parts.length, read.length, asked.length, doctor), has = !!part && asked.includes(part.id)
  const sign = () => { if (!state.ok) return; if (typing && !sameName(name, signer.name)) return setWrong(true); setSigned(true); return onSign(typing ? { name: name.trim() } : { ink }) }
  if (part) { const hue = HUES[part.hue]; return (
    <View className="flex-1 bg-card">
      <View className={cn("flex-1", hue.surface)}><View className="shrink-0 flex-row items-center gap-3 pr-5 pl-2" style={{ paddingTop: top + 5 }}><RoundButton icon={ChevronLeftIcon} size={24} color={hue.ink} label="Back" onPress={() => (at ? setAt(at - 1) : onBack())} /><View accessible role="img" aria-label={`Part ${at + 1} of ${parts.length}`} className="min-w-0 flex-1 flex-row items-center gap-1.5">{parts.map((p, i) => <Glide key={p.id} ms={500} className={cn("h-2.5 flex-1 rounded-full", i <= at ? INKED[part.hue] : "bg-card")} />)}</View>{onReadAloud && <RoundButton icon={PlayIcon} size={22} color={hue.ink} label="Read it to me" onPress={() => onReadAloud(part)} />}</View>
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName="w-full max-w-160 grow self-center"><Enter key={part.id} className="flex-1 items-center justify-center py-3">{part.picture(258)}</Enter><View aria-live="polite" className="px-5.5 pb-5"><Text role="heading" className="text-4xl/10.25 font-bold tracking-[-1.1px]">{part.title}</Text><Text className="mt-2 min-h-27 text-[19px]/6.75">{part.text}</Text></View></ScrollView></View>
      <View className="shrink-0 bg-card px-4 pt-3.5" style={{ paddingBottom: Math.max(16, bottom) }}><View className="w-full max-w-152 gap-2.5 self-center"><Button size="lg" personOnly onPress={() => { setRead((r) => (r.includes(part.id) ? r : [...r, part.id])); setAt(at + 1) }}>I understand</Button><Button variant="secondary" size="lg" aria-pressed={has} onPress={() => { setAsked(has ? asked.filter((a) => a !== part.id) : [...asked, part.id]); onQuestion?.(part, !has) }}>{has ? `We will ask ${doctor}` : "I have a question"}</Button></View></View>
    </View>
  ) }
  if (signed) return <Enter how="pop" role="status" className="flex-1 items-center justify-center bg-green-surface px-7"><View className="size-28 items-center justify-center rounded-[48px] bg-green-solid"><Icon icon={CheckIcon} size={56} strokeWidth={2.2} color="onSolid" /></View><Text role="heading" className="mt-5 text-center text-[34px]/10 font-bold tracking-[-1px]">Signed. Thank you, {signer.short}.</Text><Text className="mt-2 text-center text-lg/6.5">Your copy is on its way. You can still change your mind.</Text><Button variant="secondary" size="lg" onPress={() => setAt(0)} className="mt-5.5 bg-card">See what I signed</Button></Enter>
  return (
    <Frame contentClassName="gap-0 px-5 pt-0 pb-5" foot={<FootBar bottom={bottom} className="border-t-0 pt-3.5"><View className="flex-1 gap-2.5"><Button size="lg" personOnly disabled={!state.ok || (typing ? !name.trim() : !ink)} onPress={sign}>I agree and sign</Button><Button variant="secondary" size="lg" onPress={() => setAt(0)}>Read it again</Button></View></FootBar>}>
      <View style={{ height: top + 17 }} /><Text role="heading" className="text-[34px]/10 font-bold tracking-[-1px]">Sign if you agree</Text><Text aria-live="polite" className="mt-1.5 text-muted-foreground">{state.text}</Text>
      {typing ? <View className="mt-5 min-h-57.5 gap-2"><Text className="font-semibold">Your full name</Text><Input autoComplete="name" accessibilityLabel="Your full name" value={name} onChangeText={(v) => { setName(v); setWrong(false) }} className={wrong ? "border-destructive" : undefined} />{wrong && <Text role="alert" className="text-destructive">Type your name as it is on the form: {signer.name}</Text>}</View>
        : <InkPad value={ink} onValueChange={setInk} label="Your signature" hint="Draw your name here" hintClassName="inset-0 items-center justify-center" className="mt-5 h-57.5 rounded-[28px] border border-border bg-card" />}
      <View className="mt-2 flex-row flex-wrap items-center justify-between"><PillButton onPress={() => setTyping(!typing)} className="-ml-4 h-11" textClassName="text-base/5 text-accent-foreground">{typing ? "Draw my name" : "Type my name"}</PillButton><PillButton onPress={onFullPaper} className="h-11" textClassName="text-base/5 text-accent-foreground">The full paper</PillButton><PillButton onPress={() => { setInk(""); setName(""); setWrong(false) }} className="-mr-4 h-11" textClassName="text-base/5">Clear</PillButton></View>
      <PillButton onPress={onDecline} className="mt-1 h-11 self-center" textClassName="text-base/5">I do not want this</PillButton>
    </Frame>
  )
}
const INKED: Record<Hue, string> = { blue: "bg-blue-foreground", violet: "bg-violet-foreground", green: "bg-green-foreground", amber: "bg-amber-foreground", teal: "bg-teal-foreground", rose: "bg-rose-foreground", coral: "bg-coral-foreground" }

export { SignWordsScreen, type SignPart, type SignWordsScreenProps }
