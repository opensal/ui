import * as React from "react"
import { Modal, View } from "react-native"

import { MoreIcon } from "../../shared/icons"
import { nextSigner, signSays, type SignEvent, type SignPerson } from "../../shared/main/sign"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Text } from "../ui/text"
import { FootBar, Frame, Initials, InkPad, RoundButton, TopBar, type Insets } from "./parts"

type SignTogetherScreenProps = Insets & {
  title: string
  /** In the order they sign. */
  people: SignPerson[]
  /** What someone who signs on this phone reads first. */
  handover: { role: string; text: string; action: string }
  /** Called when a person has drawn their name and pressed the button. */
  onSignHere: (person: SignPerson, ink: string) => unknown
  /** You sign with your own sign-in. Your app asks for it. */
  onSignMe: (person: SignPerson) => unknown
  /** Newest first. */
  events: SignEvent[]
  onSendCopies: () => unknown
  onBack: () => void
  /** Called when the handed over screen closes, signed or not. Handing over is not a lock: whoever holds the phone can close it. Ask for your own sign-in here before the rest of the app shows. */
  onHandedBack?: () => void
  onMore?: () => void
}

/** One document and everyone who signs it, in order. Someone in the room signs on this phone, and sees only their own page. */
function SignTogetherScreen({ top = 0, bottom = 0, title, people, handover, onSignHere, onSignMe, events, onSendCopies, onBack, onHandedBack, onMore }: SignTogetherScreenProps) {
  const [handed, setHanded] = React.useState<string>(), [ink, setInk] = React.useState(""), next = nextSigner(people), person = people.find((p) => p.id === handed && !p.signed), close = () => { setHanded(undefined); setInk(""); onHandedBack?.() }
  return (
    <Frame contentClassName="pt-1.5 pb-5" head={<TopBar top={top} title={title} detail={<Text aria-live="polite" className="text-[13px]/4.5 text-muted-foreground">{signSays(people)}</Text>} onBack={onBack} actions={onMore && <RoundButton icon={MoreIcon} label="More" onPress={onMore} />} />}
      foot={<FootBar bottom={bottom}>{!next ? <Button size="lg" agentConfirm="Sends everyone a copy" onPress={onSendCopies} className="flex-1">Send everyone a copy</Button> : next.here ? <Button size="lg" onPress={() => { setInk(""); setHanded(next.id) }} className="flex-1">{`Hand it to ${next.short}`}</Button> : next.me ? <Button size="lg" personOnly onPress={() => onSignMe(next)} className="flex-1">{`Sign as ${next.name}`}</Button> : <Text className="flex-1 py-3.5 text-center text-muted-foreground">Waiting for {next.short}</Text>}</FootBar>}
      over={<Modal visible={!!person} animationType="fade" onRequestClose={close}>{person && <View role="dialog" aria-label={`${person.short}, please sign`} className="flex-1 bg-violet-surface"><View className="w-full max-w-160 flex-1 self-center px-5" style={{ paddingTop: top + 17, paddingBottom: Math.max(16, bottom) }}>
        <Text className="font-semibold text-violet-foreground">{handover.role}</Text><Text role="heading" className="mt-1.5 text-[40px]/11.25 font-bold tracking-[-1.3px]">Hello, {person.short}.</Text><Text className="mt-2 text-lg/6.5">{handover.text}</Text>
        <InkPad value={ink} onValueChange={setInk} label={`${person.short}’s signature`} hint="Draw your name here" hintClassName="bottom-15 left-6" className="my-5 min-h-45 flex-1 rounded-[30px] bg-card" />
        <Button size="lg" personOnly disabled={!ink} onPress={() => { close(); return onSignHere(person, ink) }}>{handover.action}</Button><Button variant="secondary" size="lg" onPress={close} className="mt-2.5 bg-card">Not now</Button></View></View>}</Modal>}>
      <View className="gap-1 rounded-[32px] border border-border bg-card px-1.5 py-2">{people.map((p, i) => { const turn = next?.id === p.id; return <View key={p.id} className={cn("min-h-19 flex-row items-center gap-3 rounded-[26px] px-4", turn && p.here && "bg-violet-surface")}><Initials hue={p.hue} size={46} className={p.hue === "violet" ? "bg-violet-soft" : undefined}>{p.initials}</Initials><View className="min-w-0 flex-1"><Text className="font-semibold">{p.me ? "You" : p.name}</Text><Text className="pt-1 text-[13px]/4.5 text-muted-foreground">{[p.role, p.here ?? p.signed?.when].filter(Boolean).join(", ")}</Text></View>{p.signed ? <Status kind="normal" className="self-center">Signed</Status> : turn ? <Text className={cn("font-semibold", p.here ? "text-violet-foreground" : "text-accent-foreground")}>Next</Text> : <Text className="text-muted-foreground">{i === people.length - 1 ? "Last" : "Not yet"}</Text>}</View> })}</View>
      <View className="rounded-[28px] border border-border bg-card px-4.5 pt-4 pb-1.5"><Text role="heading" className="mb-1.5 font-semibold">What happened</Text>{events.map((e) => <View key={e.id} className="min-h-13.75 flex-row items-center gap-3 border-t border-border"><Text className="min-w-0 flex-1">{e.short ?? e.title}</Text><Text className="text-muted-foreground tabular-nums">{e.when}</Text></View>)}</View>
    </Frame>
  )
}

export { SignTogetherScreen, type SignTogetherScreenProps }
