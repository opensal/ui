import * as React from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { cn } from "@/components/opensal/lib/utils"
import type { SaveOptions } from "@/components/opensal/shared/clinical"
import { ArrowRightIcon, ChevronLeftIcon, FileIcon, PlusIcon } from "@/components/opensal/shared/icons"
import { useReply, type Sent, type ThreadMessage } from "@/components/opensal/shared/staff"
import { Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Spinner } from "@/components/opensal/ui/spinner"
import { Text } from "@/components/opensal/ui/text"
import { back } from "@/lib/go"
import { Round, useSize, Wrong } from "./parts"

type ConversationProps = { title: string; detail?: string; from: string; aside?: React.ReactNode; /** Over the messages: when to call instead. */ note?: string; messages: ThreadMessage[]; onSend: (text: string, options: SaveOptions) => Sent | Promise<Sent>; onAttach?: () => unknown; /** It is over: these words stand in place of the box. */ closed?: string }

/** A conversation with the clinic. Words that did not go stay in the box. */
export function Conversation({ title, detail, from, aside, note, messages, onSend, onAttach, closed }: ConversationProps) {
  const r = useReply({ onSend }), { top } = useSafeAreaInsets(), { tablet, desk } = useSize(), side = desk ? 40 : tablet ? 28 : 16, box = React.useRef<React.ComponentRef<typeof Input>>(null), log = React.useRef<React.ComponentRef<typeof ScrollView>>(null)
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-background">
      <View className="min-h-15 flex-row items-center gap-2" style={{ marginTop: top, paddingLeft: side - 8, paddingRight: side, paddingTop: desk ? 20 : tablet ? 14 : 8, paddingBottom: 8 }}><Round plain icon={ChevronLeftIcon} label="Back" onPress={() => back(from)} /><View className="min-w-0 flex-1"><Text role="heading" numberOfLines={1} className="text-xl/7 font-semibold">{title}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}</View>{aside}</View>
      <ScrollView ref={log} role="log" aria-label={`Messages with ${title}`} onContentSizeChange={() => log.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="gap-3" contentContainerStyle={{ paddingHorizontal: side, paddingTop: 4, paddingBottom: 24 }}>
        {note && <Text className="text-center text-sm/5 text-muted-foreground">{note}</Text>}
        {messages.map((m, i) => { const ink = m.mine && "text-primary-foreground"; return (
          <React.Fragment key={m.id}>
            {m.day && m.day !== messages[i - 1]?.day && <Text className="self-center text-sm/5 text-muted-foreground">{m.day}</Text>}
            <View className={cn("max-w-[82%] gap-0.5 rounded-[20px] border px-3.75 py-2.75", m.mine ? "self-end border-primary bg-primary" : "self-start border-border bg-card")}>
              <Text className="sr-only">{m.mine ? "You" : (m.by ?? title)}</Text><Text selectable className={cn("max-w-136", ink)}>{m.text}</Text>
              {m.files?.map((f) => <Pressable key={f.name} role="button" aria-label={f.name} disabled={!f.onOpen} onPress={() => f.onOpen?.()} className="min-h-11 flex-row items-center gap-2"><Icon icon={FileIcon} color={m.mine ? "primaryForeground" : "foreground"} /><Text className={cn("shrink", ink)}>{f.name}</Text></Pressable>)}
              <Text className={cn("text-sm/5", m.mine ? ink : "text-muted-foreground")}>{m.at}</Text>
            </View>
          </React.Fragment>
        ) })}
        <Wrong>{r.error ? `Not sent. ${r.error} Your words are still here.` : null}</Wrong>
      </ScrollView>
      {closed ? <View className="border-t border-border bg-card px-4 py-4.5"><Text className="text-center text-muted-foreground">{closed}</Text></View> : <View className="flex-row items-center gap-2.5 border-t border-border bg-card" style={{ paddingHorizontal: side, paddingTop: 12, paddingBottom: tablet ? 14 : 16 }}>
        {onAttach && <Round icon={PlusIcon} label="Add a photo or file" onPress={onAttach} />}
        <View className="min-w-0 flex-1"><Input ref={box} aria-label="Your message" placeholder="Write a message" value={r.text} onChangeText={r.setText} onSubmitEditing={() => void r.send()} submitBehavior="submit" className="rounded-full" /></View>
        <Pressable role="button" aria-label="Send" disabled={r.busy} onPress={() => (r.ready ? void r.send() : box.current?.focus())} className="size-11 items-center justify-center rounded-full bg-primary active:bg-primary-hover">{r.busy ? <Spinner /> : <Icon icon={ArrowRightIcon} size={22} color="primaryForeground" />}</Pressable>
      </View>}
    </KeyboardAvoidingView>
  )
}
