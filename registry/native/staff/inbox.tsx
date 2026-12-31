import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { EditIcon, SearchIcon } from "../../shared/icons"
import { THREAD_KINDS, threadWords, useInbox, type InboxThread } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"
import { Count, IconSpot, PersonSpot, useRoom } from "./parts"

type InboxProps = Insets & {
  threads: InboxThread[]
  title?: string
  /** The one that is open. On a tablet it stands beside the list, and on a phone it takes the list's place. */
  open?: string | null
  onOpen: (thread: InboxThread) => unknown
  onWrite?: () => unknown
  /** The open one, such as a MessageThread. `beside` is true when the list is next to it, so it needs no way back. */
  children?: (beside: boolean) => React.ReactNode
  /** A box to search in what is listed. */
  search?: boolean
  /** Your tab bar. */
  bar?: React.ReactNode
}

/** Everything that waits for an answer: patients, results, refills and the team. What is urgent stays on top. */
function Inbox({ threads, title = "Inbox", open, onOpen, onWrite, children, search = true, bar, top = 0, bottom = 0 }: InboxProps) {
  const x = useInbox(threads), [room, measure] = useRoom(), beside = room >= 744, has = !!open && !!children
  const list = (
    <View className={cn("bg-background", beside ? "border-r border-border bg-card" : "flex-1")} style={beside ? { width: room >= 1000 ? 384 : 320 } : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3.5 px-4 pb-5" contentContainerStyle={{ paddingTop: top + 7, paddingBottom: bar && !beside ? 20 : bottom + 20 }}>
        <View className="flex-row items-center justify-between gap-3"><View className="min-w-0 flex-1"><Text role="heading" className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text><Text aria-live="polite" className="text-sm/5 text-muted-foreground">{x.waiting ? `${x.waiting} not read yet` : "All read"}</Text></View>{onWrite && <Button size="icon" aria-label="New message" onPress={onWrite}><Icon icon={EditIcon} size={20} color="primaryForeground" /></Button>}</View>
        {x.options.length > 2 && <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 grow-0" contentContainerClassName="min-w-full px-4"><View className="grow" style={{ minWidth: x.options.length * 82 }}><Segmented aria-label="Show" options={x.options} value={x.show} onValueChange={x.setShow} /></View></ScrollView>}
        {search && <View><Input aria-label="Search the inbox" placeholder="Name or words" autoCorrect={false} value={x.words} onChangeText={x.setWords} className="pl-11" /><View aria-hidden className="pointer-events-none absolute top-3.5 left-4"><Icon icon={SearchIcon} size={20} color="mutedForeground" /></View></View>}
        <View className={cn(beside ? "-mx-2" : "overflow-hidden rounded-card border border-border bg-card")}>
          {x.shown.map((t, at) => {
            const kind = THREAD_KINDS[t.kind], now = t.id === open
            return (
              <Pressable key={t.id} role="button" aria-label={threadWords(t)} aria-selected={now} accessibilityState={{ selected: now }} onPress={() => onOpen(t)} className={cn("min-h-18 flex-row items-center gap-3 px-3.5 py-2.5 active:bg-muted", beside ? "rounded-[20px] px-2.5" : at > 0 && "border-t border-border", now && beside && "bg-accent active:bg-accent")}>
                {t.picture || t.kind === "patient" || t.kind === "team" ? <PersonSpot {...t} hue={t.hue ?? kind.hue} /> : <IconSpot icon={kind.icon} hue={kind.hue} />}
                <View className="min-w-0 flex-1 gap-0.5"><View className="flex-row items-center gap-2"><Text numberOfLines={1} className={cn("min-w-0 flex-1", t.unread ? "font-semibold" : "font-medium")}>{t.name}</Text><Text className="text-[13px]/5 text-muted-foreground">{t.when}</Text></View><View className="flex-row items-center gap-2"><Text numberOfLines={1} className={cn("min-w-0 flex-1 text-sm/5", !t.unread && "text-muted-foreground")}>{t.preview}</Text>{t.urgent && <Status kind="critical" className="self-center">Urgent</Status>}{!!t.unread && <Count>{t.unread}</Count>}</View></View>
              </Pressable>
            )
          })}
          {!x.shown.length && <Text className="px-4 py-8 text-center text-muted-foreground">{threads.length ? "Nothing here with those words" : "Nothing is waiting"}</Text>}
        </View>
      </ScrollView>
    </View>
  )
  return (
    <View onLayout={measure} className="flex-1 bg-background">
      {beside ? <View className="min-h-0 flex-1 flex-row">{list}<View className="min-w-0 flex-1 bg-card">{has ? children(true) : <View className="flex-1 items-center justify-center p-6"><Text className="text-center text-muted-foreground">Choose one to read it here.</Text></View>}</View></View> : has ? children(false) : list}
      {(beside || !has) && bar}
    </View>
  )
}

export { Inbox, type InboxProps }
