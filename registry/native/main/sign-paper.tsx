import * as React from "react"
import { Pressable, View } from "react-native"

import { LanguageIcon, SignatureIcon } from "../../shared/main-icons"
import { sameName } from "../../shared/main/sign"
import { Enter } from "../motion/motion"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { FootBar, Frame, Ink, InkPad, PillButton, RoundButton, TopBar, type Insets } from "./parts"

type SignPaperScreenProps = Insets & {
  title: string
  detail?: string
  /** Who is signing, as it is on the paper. */
  signer: string
  /** What the page says. */
  heading: string
  paragraphs: string[]
  onBack: () => void
  onLanguage?: () => void
  /** Called when a person has signed and pressed Finish. Exactly one of `ink` and `name` is set. */
  onFinish: (signature: { ink?: string; name?: string }) => unknown
}

/** A document to sign on a phone: read it, press where it says Sign here, and draw or type your name. */
function SignPaperScreen({ top, bottom = 0, title, detail, signer, heading, paragraphs, onBack, onLanguage, onFinish }: SignPaperScreenProps) {
  const [pad, setPad] = React.useState(true), [ink, setInk] = React.useState(""), [typing, setTyping] = React.useState(false), [name, setName] = React.useState(""), [wrong, setWrong] = React.useState(false), [done, setDone] = React.useState(false)
  const use = () => { if (typing && !sameName(name, signer)) return setWrong(true); setDone(true); setPad(false) }
  return (
    <Frame contentClassName="pt-0 pb-0" head={<TopBar top={top} title={title} detail={detail} onBack={onBack} actions={onLanguage && <RoundButton icon={LanguageIcon} label="Change language" onPress={onLanguage} />} />}
      foot={pad ? <Enter className="shrink-0 rounded-t-[32px] border-t border-border bg-card px-4 pt-4" style={{ paddingBottom: Math.max(16, bottom) }}><View className="w-full max-w-152 self-center"><View className="flex-row items-center justify-between"><Text role="heading" className="text-lg/5.5 font-semibold">{typing ? "Type your name" : "Draw your name"}</Text><PillButton onPress={() => { setInk(""); setName(""); setWrong(false) }}>Clear</PillButton></View>
        {typing ? <View className="mt-2 mb-3 min-h-33.5 justify-center gap-2"><Text className="font-semibold">Your full name</Text><Input autoFocus autoComplete="name" accessibilityLabel="Your full name" value={name} onChangeText={(v) => { setName(v); setWrong(false) }} className={wrong ? "border-destructive" : undefined} />{wrong && <Text role="alert" className="text-[15px]/5 text-destructive">Type your name as it is on the paper: {signer}</Text>}</View>
          : <InkPad value={ink} onValueChange={setInk} label="Your signature" hint="Draw your name here" hintClassName="bottom-11 left-6" className="mt-2 mb-3 h-33.5 rounded-[24px] bg-background"><View className="absolute inset-x-6 bottom-8.5 h-px bg-input" /></InkPad>}
        <View className="flex-row gap-2.5"><Button variant="secondary" size="lg" onPress={() => { setTyping(!typing); setWrong(false) }} className="flex-1">{typing ? "Draw it" : "Type it"}</Button><Button size="lg" personOnly disabled={typing ? !name.trim() : !ink} onPress={use} className="flex-1">Use this</Button></View></View></Enter>
        : <FootBar bottom={bottom}><Button size="lg" personOnly onPress={() => onFinish(typing ? { name: name.trim() } : { ink })} className="flex-1">Finish</Button></FootBar>}>
      <View className="grow rounded-t-[24px] border border-b-0 border-border bg-card px-5 pt-5 pb-8"><Text role="heading" className="mb-2.5 text-[21px]/6.75 font-semibold tracking-[-0.4px]">{heading}</Text>{paragraphs.map((p) => <Text key={p} className="mb-3 text-[15px]/6">{p}</Text>)}
        <Pressable role="button" aria-label={done ? "Signed. Press to sign again" : "Sign here"} onPress={() => { setPad(true); setDone(false) }} className="h-20.5 flex-row items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-accent-foreground bg-accent active:opacity-80">{!done ? <><Icon icon={SignatureIcon} size={24} color="accentForeground" /><Text className="font-semibold text-accent-foreground">Sign here</Text></> : typing ? <Enter how="pop"><Text className="text-2xl font-medium text-accent-foreground italic">{name.trim()}</Text></Enter> : <Enter how="pop"><Ink value={ink} strokeWidth={12} width={240} height={75} color="accentForeground" label="Signature" /></Enter>}</Pressable></View>
    </Frame>
  )
}

export { SignPaperScreen, type SignPaperScreenProps }
