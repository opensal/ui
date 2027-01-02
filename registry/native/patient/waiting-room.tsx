import * as React from "react"
import { ScrollView, View } from "react-native"

import { OFFICE } from "../../shared/art/scenes"
import { CloseIcon, VideoIcon } from "../../shared/icons"
import { Loop } from "../motion/motion"
import { Picture } from "../motion/picture"
import { useRoom } from "../staff/parts"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"

type WaitingRoomProps = Insets & {
  /** "Dr. Ben is getting ready" */
  title: string
  /** When it starts, and how many are before them. */
  detail: string
  /** Who they wait for, as wide as you are told. */
  picture: (width: number) => React.ReactNode
  /** The clinician let them in. Until then nobody can join. */
  ready: boolean
  onJoin: () => unknown
  onLeave: () => unknown
  /** Something useful to do while they wait. */
  children?: React.ReactNode
}

/** Before a video visit. It says who comes and what is next, and the way in opens when the clinician is ready. */
function WaitingRoom({ title, detail, picture, ready, onJoin, onLeave, children, top = 0, bottom = 0 }: WaitingRoomProps) {
  const [room, measure] = useRoom(), [tall, setTall] = React.useState(0), [sheet, setSheet] = React.useState(0)
  return (
    <View onLayout={(e) => { measure(e); setTall(e.nativeEvent.layout.height) }} className="flex-1 bg-office-wall">
      <View aria-hidden className="absolute inset-0">{tall > 0 && <Picture picture={OFFICE} width={room} height={tall} fill="middle" />}</View>
      <View aria-hidden className="absolute inset-x-0 items-center" style={{ bottom: Math.max(0, sheet - 28) }}><Loop name="nod" ms={6000} style={{ transformOrigin: "bottom" }}>{picture(Math.min(room * 0.86, 390, Math.max(160, tall - sheet - top - 20)))}</Loop></View>
      <View className="px-3" style={{ paddingTop: top + 10 }}><Button variant="secondary" size="icon" className="bg-card" aria-label="Leave" onPress={onLeave}><Icon icon={CloseIcon} size={22} /></Button></View>
      <View onLayout={(e) => setSheet(e.nativeEvent.layout.height)} className="mt-auto max-h-[72%] overflow-hidden rounded-t-panel bg-background"><ScrollView style={{ flexGrow: 0 }} contentContainerClassName="w-full max-w-152 gap-4 self-center px-5 pt-5.5" contentContainerStyle={{ paddingBottom: bottom + 20 }}>
        <View role="status" aria-live="polite"><Text role="heading" className="text-[27px]/8 font-semibold tracking-[-0.3px]">{title}</Text><Text className="text-muted-foreground">{detail}</Text></View>
        {children}
        <Button size="lg" disabled={!ready} onPress={onJoin}>{ready && <Icon icon={VideoIcon} size={20} color="primaryForeground" />}{ready ? "Doctor is ready: join" : "You can join in a moment"}</Button>
      </ScrollView></View>
    </View>
  )
}

export { WaitingRoom, type WaitingRoomProps }
