import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { useConsent, type ConsentItem, type ConsentOptions, type ConsentWording } from "../../shared/blocks/care"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { RowCard } from "./record-list"

type ConsentProps = Insets & ConsentOptions & { /** The clinic's own words, with their version. The kit has none. */ wordingFor: (item: ConsentItem) => ConsentWording; onBack?: () => void }

/** The words fill the screen and have to be read to the end. A short text that already fits counts as read. */
function Wording({ wording, onRead }: { wording: ConsentWording; onRead: () => void }) {
  const box = React.useRef(0), text = React.useRef(0), fits = () => { if (box.current && text.current && text.current <= box.current + 8) onRead() }
  return (
    <ScrollView aria-label="Consent wording" className="min-h-0 flex-1 rounded-card border border-border bg-card" contentContainerClassName="px-4.5 pt-4 pb-1" scrollEventThrottle={64} onLayout={(e) => { box.current = e.nativeEvent.layout.height; fits() }} onContentSizeChange={(_, h) => { text.current = h; fits() }} onScroll={({ nativeEvent: e }) => { if (e.contentOffset.y + e.layoutMeasurement.height >= e.contentSize.height - 8) onRead() }}>
      {wording.paragraphs.map((p, i) => <Text key={i} className="mb-3 text-[17px]/6.5">{p}</Text>)}
    </ScrollView>
  )
}

/** Agreeing and withdrawing take the same effort. */
function Consent({ wordingFor, onBack, top, bottom, ...options }: ConsentProps) {
  const pill = usePill()
  const c = useConsent(options), item = c.item, wording = item && wordingFor(item)
  return (
    <Screen title={item?.name ?? "Your choices"} onBack={onBack} top={top} bottom={bottom} scroll={false} footer={item && wording && <>
      <Text accessibilityLiveRegion="polite" className="text-[15px]/5.5 text-muted-foreground">{c.question}</Text>
      <View role="radiogroup" aria-label="Your answer" className="flex-row gap-2.5">{[true, false].map((yes) => { const on = c.agree === yes; return <Pressable key={String(yes)} role="radio" aria-checked={on} aria-label={yes ? "I agree" : "I do not agree"} accessibilityState={{ checked: on, disabled: !c.read }} disabled={!c.read} onPress={() => c.choose(yes)} className={cn("min-h-12.5 flex-1 items-center justify-center rounded-control-lg border border-border-strong bg-card px-2.5", pill && "rounded-full", on && "border-2 border-ring bg-accent", !c.read && "border-muted bg-muted")}><Text className={cn("text-base/5 font-semibold", !c.read && "text-muted-foreground")}>{yes ? "I agree" : "I do not agree"}</Text></Pressable> })}</View>
      {c.agree && <Field invalid={!!c.nameError} agentSecret><FieldLabel>Type your full name to sign</FieldLabel><Input autoComplete="off" autoCorrect={false} value={c.name} onChangeText={c.sign} /><FieldError>{c.nameError ?? ""}</FieldError></Field>}
      {c.error && <Alert variant="destructive" title="Not saved.">{c.error}</Alert>}
      <Button size="lg" personOnly disabled={!c.ready} onPress={() => c.save(wording)}>Save my answer</Button>
    </>}>
      {item && wording ? <Wording key={`${item.id}-${wording.version}`} wording={wording} onRead={() => { if (!c.read) c.finishReading() }} /> : <>
        {c.message && <Alert role="status" accessibilityLiveRegion="polite">{c.message}</Alert>}{c.error && <Alert variant="destructive" title="Not saved.">{c.error}</Alert>}
        <RowCard empty="Nothing to decide">{options.items.map((i) => <View key={i.id} className="flex-row items-center gap-3 border-t border-border py-3"><View className="min-w-0 flex-1"><Text className="font-semibold">{i.name}</Text><Text className="text-sm/5.5 text-muted-foreground">{i.detail}</Text></View>{i.status === "agreed" ? <Button variant="secondary" className="h-11" personOnly aria-label={`Withdraw ${i.name.toLowerCase()}`} onPress={() => c.withdraw(i)}>Withdraw</Button> : <Button variant="secondary" className="h-11" aria-label={`Read and decide: ${i.name.toLowerCase()}`} onPress={() => c.open(i.id)}>Read</Button>}</View>)}</RowCard>
      </>}
    </Screen>
  )
}

export { Consent, type ConsentProps }
