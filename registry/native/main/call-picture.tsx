import * as React from "react"
import { useWindowDimensions, View } from "react-native"

import { RELATIVE } from "../../shared/art/people"
import { ChevronLeftIcon, CloseIcon, MoreIcon } from "../../shared/icons"
import { callTime } from "../../shared/main/call"
import { Enter } from "../motion/motion"
import { Text } from "../ui/text"
import { CallControls, Caption, Feed, LeaveButton, SelfView, Warn, type CallBase, type Person } from "./call-parts"
import { Face, PillButton, RoundButton, type Insets } from "./parts"

type CallPictureScreenProps = Insets & CallBase & {
  /** Someone at the door, such as { name: "Sam", role: "Maya’s sister. She was invited." }. */
  waiting?: Person
  /** Only a person lets someone into a visit. */
  onLetIn: (person: Person) => unknown
  onTurnAway: (person: Person) => unknown
  /** Others who joined. */
  guests?: Person[]
  onBack: () => void
  /** For the tools that don't fit. */
  onMore: () => void
}

/** A video visit where the person fills the screen. Everything else floats over the picture. */
function CallPictureScreen({ top = 0, bottom = 0, person, self, warning, seconds, media, onMediaChange, caption, waiting, onLetIn, onTurnAway, guests = [], onBack, onMore, onLeave }: CallPictureScreenProps) {
  const thumb = Math.min(56, Math.round(useWindowDimensions().width * 0.15))
  return (
    <View className="flex-1 bg-stage"><Feed person={person} width={300} lift={290} className="absolute inset-0" />
      <View className="absolute left-4 items-start gap-2" style={{ top: top + 7 }}><View className="h-11 flex-row items-center gap-2 rounded-full bg-stage pr-4 pl-1.5"><RoundButton icon={ChevronLeftIcon} label="Back" color="primaryForeground" onPress={onBack} hitSlop={4} className="size-9 active:bg-navy-raised" /><Text role="heading" className="font-semibold text-primary-foreground">{person.name}</Text><Text className="text-navy-mist tabular-nums">{callTime(seconds)}</Text></View>{!!warning && <Warn>{warning}</Warn>}</View>
      <View className="absolute right-4 gap-3" style={{ top: top + 7 }}><SelfView self={self} on={media.camera} width={92} height={124} radius={22} ring="outline-stage" />{guests.map((g) => <Enter key={g.id} how="pop" className="h-31 w-23 overflow-hidden rounded-[22px] border-3 border-stage"><Feed person={{ drawing: RELATIVE, ...g }} width={84} office className="flex-1" /></Enter>)}</View>
      <View className="absolute inset-x-4 items-center gap-3" style={{ bottom: Math.max(16, bottom + 2) }}><View className="w-full max-w-152 gap-3">
        {waiting && <Enter how="pop" aria-live="polite" className="flex-row flex-wrap items-center gap-3 rounded-[24px] bg-stage py-3 pr-3 pl-3.5"><Face picture={waiting.drawing ?? RELATIVE} photo={waiting.video} size={48} className="bg-navy-mist" /><View className="min-w-28 flex-1"><Text className="font-semibold text-primary-foreground">{waiting.name} is waiting</Text>{!!waiting.role && <Text className="text-[13px]/4.5 text-navy-mist">{waiting.role}</Text>}</View><PillButton onPress={() => onLetIn(waiting)} aria-label={`Let ${waiting.name} in`} className="bg-primary-foreground" textClassName="text-navy-ink">Let in</PillButton><RoundButton icon={CloseIcon} label="Do not let in" color="primaryForeground" onPress={() => onTurnAway(waiting)} className="active:bg-navy-raised" /></Enter>}
        <Caption media={media} caption={caption} className="rounded-[26px] bg-stage px-4.5 py-3" textClassName="text-lg/6.25 font-medium" />
        <View className="flex-row items-center justify-between rounded-full bg-stage p-2.5"><CallControls media={media} onMediaChange={onMediaChange} look="stage" size={thumb} /><RoundButton icon={MoreIcon} label="More" size={24} color="primaryForeground" onPress={onMore} className="bg-navy-raised active:opacity-70" style={{ width: thumb, height: thumb }} /><LeaveButton onLeave={onLeave} short size={thumb} /></View>
      </View></View>
    </View>
  )
}

export { CallPictureScreen, type CallPictureScreenProps }
