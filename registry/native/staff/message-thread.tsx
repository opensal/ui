import * as React from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native"

import type { SaveOptions } from "../../shared/clinical"
import { AlertCircleIcon, ChevronLeftIcon, FileIcon, LinkIcon } from "../../shared/icons"
import { MailSendIcon } from "../../shared/main-icons"
import { MESSAGE_STATE, useReply, type Sent, type Someone, type ThreadMessage } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Spinner } from "../ui/spinner"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"
import { PersonSpot } from "./parts"

type MessageThreadProps = Insets & Someone & {
  /** Under their name: "45 years, diabetes". */
  detail?: string
  messages: ThreadMessage[]
  /** Send it, and add it to `messages`. Return `{ error }` when it didn't go: their words stay in the box. */
  onSend?: (text: string, options: SaveOptions) => Sent | Promise<Sent>
  /** Try one again that shows as not sent. */
  onRetry?: (message: ThreadMessage) => unknown
  onBack?: () => void
  onOpenChart?: () => unknown
  onAttach?: () => unknown
  /** Short answers to start from. Pressing one puts it in the box, and sends nothing. */
  suggestions?: string[]
  /** Under the box: "Not for emergencies. Call 911." */
  note?: string
  defaultText?: string
}

/** One conversation, with a box to answer in above the keyboard. Nothing is sent until somebody presses Send, and words that didn't go are still there. */
function MessageThread({ name, picture, hue, detail, messages, onSend, onRetry, onBack, onOpenChart, onAttach, suggestions, note, defaultText, top = 0, bottom = 0 }: MessageThreadProps) {
  const r = useReply({ onSend, defaultText }), log = React.useRef<React.ComponentRef<typeof ScrollView>>(null), end = () => log.current?.scrollToEnd({ animated: false })
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-card">
      <View className="flex-row items-center gap-3 border-b border-border px-3 pb-3" style={{ paddingTop: top + 10 }}>{onBack && <Button variant="ghost" size="icon" className="-mr-1 -ml-1" aria-label="Back to the inbox" onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} color="accentForeground" /></Button>}<PersonSpot name={name} picture={picture} hue={hue} /><View className="min-w-0 flex-1"><Text role="heading" numberOfLines={1} className="text-lg/6 font-semibold">{name}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}</View>{onOpenChart && <Button variant="ghost" size="icon" aria-label="Open chart" onPress={onOpenChart}><Icon icon={FileIcon} size={22} /></Button>}</View>
      <ScrollView ref={log} role="log" aria-label={`Messages with ${name}`} onLayout={end} onContentSizeChange={end} keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="grow justify-end gap-2.5 px-4 py-4">
        {!messages.length && <Text className="my-auto text-center text-muted-foreground">No messages yet</Text>}
        {messages.map((m, i) => { const mine = m.mine && "text-primary-foreground"; return (
          <React.Fragment key={m.id}>
            {m.day && m.day !== messages[i - 1]?.day && <Text className="self-center py-1 text-sm/5 text-muted-foreground">{m.day}</Text>}
            <View className={cn("max-w-[84%] gap-1 rounded-[22px] px-4 py-2.75", m.mine ? "self-end rounded-br-lg bg-primary" : "self-start rounded-bl-lg bg-muted")}>
              <Text className="sr-only">{m.mine ? "You" : (m.by ?? name)}</Text>{m.by && !m.mine && <Text aria-hidden className="text-sm/5 font-semibold">{m.by}</Text>}
              <Text selectable className={cn("max-w-136", mine)}>{m.text}</Text>
              {m.files?.map((f) => <Pressable key={f.name} role="button" aria-label={f.name} disabled={!f.onOpen} onPress={() => f.onOpen?.()} className={cn("min-h-11 flex-row items-center gap-2 rounded-[14px] px-3", m.mine ? "bg-primary-foreground/15" : "bg-card")}><Icon icon={FileIcon} color={m.mine ? "primaryForeground" : "foreground"} /><Text className={cn("shrink text-sm/5 font-semibold", mine)}>{f.name}</Text></Pressable>)}
              <View className="flex-row flex-wrap items-center gap-1.5">{m.state === "failed" && <Icon icon={AlertCircleIcon} size={15} strokeWidth={2} color="primaryForeground" />}<Text className={cn("text-[13px]/4.5", m.mine ? mine : "text-muted-foreground")}>{[m.at, m.mine && m.state && MESSAGE_STATE[m.state]].filter(Boolean).join(", ")}</Text>{m.state === "failed" && onRetry && <Pressable role="button" aria-label="Try again" hitSlop={12} onPress={() => onRetry(m)}><Text className="text-[13px]/4.5 font-semibold text-primary-foreground underline">Try again</Text></Pressable>}</View>
            </View>
          </React.Fragment>
        ) })}
      </ScrollView>
      {onSend && <View className="gap-2.5 border-t border-border px-3 pt-3" style={{ paddingBottom: Math.max(12, bottom) }}>
        {!!suggestions?.length && !r.text && <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" className="-mx-3 grow-0" contentContainerClassName="gap-2 px-3">{suggestions.map((s) => <Button key={s} variant="secondary" className="h-11" onPress={() => r.setText(s)}>{s}</Button>)}</ScrollView>}
        {r.error && <Alert variant="destructive" title="Not sent.">{`${r.error} Your words are still here.`}</Alert>}
        <View className="flex-row items-end gap-2">{onAttach && <Button variant="ghost" size="icon" className="size-12" aria-label="Add a file" onPress={onAttach}><Icon icon={LinkIcon} size={22} /></Button>}<Textarea aria-label={`Message to ${name}`} placeholder="Write a message" value={r.text} onChangeText={r.setText} className="max-h-40 min-h-12 min-w-0 flex-1 py-2.75 web:field-sizing-content web:resize-none" /><Button size="icon" className="size-12" aria-label="Send" agentConfirm={`Send this message to ${name}`} disabled={!r.ready} onPress={() => void r.send()}>{r.busy ? <Spinner /> : <Icon icon={MailSendIcon} size={22} color={r.ready ? "primaryForeground" : "mutedForeground"} />}</Button></View>
        {note && <Text className="text-sm/5 text-muted-foreground">{note}</Text>}
      </View>}
    </KeyboardAvoidingView>
  )
}

export { MessageThread, type MessageThreadProps }
