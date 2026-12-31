import { useLocalSearchParams, useRouter } from "expo-router"
import * as React from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import type { SaveOptions } from "@/components/opensal/shared/clinical"
import { Inbox as InboxList } from "@/components/opensal/staff/inbox"
import { MessageThread } from "@/components/opensal/staff/message-thread"
import { source } from "@/data"
import { goTo } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { useAsk } from "@/lib/use-ask"
import { Answer, CLINIC, face, LOST } from "./parts"

/** Everything that waits for an answer. A result or a refill opens on its own screen. */
export function Inbox() {
  const ask = useAsk(source.inbox, "inbox"), [open, setOpen] = React.useState<string | null>(null), router = useRouter(), edges = useSafeAreaInsets(), online = useOnline(), top = online ? edges.top : 0
  // A chart or today can ask for one message: open it, and forget that they asked.
  const { thread: wanted, patient } = useLocalSearchParams<{ thread?: string; patient?: string }>(), threads = ask.data
  React.useEffect(() => {
    if (!threads || (!wanted && !patient)) return
    const t = threads.find((x) => (wanted ? x.id === wanted : x.kind === "patient" && x.patient === patient))
    setOpen(t?.id ?? null); router.setParams({ thread: undefined, patient: undefined })
    if (t?.unread) void source.read(t.id).then(ask.again, () => undefined)
  }, [threads, wanted, patient, router, ask.again])
  const send = (thread: string) => async (text: string, options: SaveOptions) => { try { await source.send(thread, text, options); ask.again() } catch { return { error: LOST } } }
  return (
    <Answer ask={ask}>{(threads) => {
      const thread = threads.find((t) => t.id === open)
      return (
        <InboxList top={top} threads={threads.map((t) => ({ ...t, picture: face(t.face) }))} open={open}
          onOpen={(t) => { const x = threads.find((y) => y.id === t.id)!; if (x.place) return router.push(goTo(x.place)); setOpen(x.id); if (x.unread) void source.read(x.id).then(ask.again, () => undefined) }}>
          {(beside) => thread && <MessageThread key={thread.id} top={top} name={thread.name} hue={thread.hue} picture={face(thread.face)} detail={thread.detail} messages={thread.messages} suggestions={thread.suggestions} note={thread.kind === "patient" ? `Not for emergencies. They call ${CLINIC.phone}.` : undefined} onBack={beside ? undefined : () => setOpen(null)} onOpenChart={thread.kind === "patient" && thread.patient ? () => router.push(`/patient/${thread.patient}`) : undefined} onSend={send(thread.id)} />}
        </InboxList>
      )
    }}</Answer>
  )
}
