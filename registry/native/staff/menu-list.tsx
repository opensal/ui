import * as React from "react"
import { Pressable, View } from "react-native"

import { ChevronRightIcon, type IconShape } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { STATUS, type StatusKind } from "../../shared/status"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { IconSpot, useRoom } from "./parts"

export interface MenuListItem { id: string; title: string; detail?: string; icon?: IconShape; hue?: Hue; /** Takes the place of the icon, such as somebody's picture. */ picture?: React.ReactNode; /** Its shape and word stand at the end of the row. */ status?: { kind: StatusKind; label?: string }; /** What it is set to now: "5 minutes". */ value?: string; onPress?: () => unknown }
type MenuListProps = { items: MenuListItem[]; title?: string; /** How many wait, beside the title. */ count?: number; /** When there is nothing in it. */ empty?: string; className?: string }

/** Rows that lead somewhere: what waits for you, the parts of a chart, or settings. A row that leads nowhere is not a button. */
function MenuList({ items, title, count, empty = "Nothing is waiting", className }: MenuListProps) {
  const [room, measure] = useRoom()
  return (
    <View onLayout={measure} className={cn("gap-2.5", className)}>
      {title && <Text role="heading" className="text-lg/6 font-semibold">{title}{count !== undefined && <Text className="text-lg/6 text-muted-foreground"> {count}</Text>}</Text>}
      <View className="overflow-hidden rounded-card border border-border bg-card">
        {items.map((i, at) => {
          const look = cn("min-h-17 flex-row items-center gap-3 px-3.5 py-2.5", at > 0 && "border-t border-border"), words = [i.title, i.detail, i.value, i.status && (i.status.label ?? STATUS[i.status.kind].label)].filter(Boolean).join(", ")
          const body = <>
            {i.picture ?? (i.icon && <IconSpot icon={i.icon} hue={i.hue} />)}
            <View className="min-w-0 flex-1"><Text className="font-semibold">{i.title}</Text>{i.detail && <Text className="text-sm/5 text-muted-foreground">{i.detail}</Text>}</View>
            {i.value && <Text className="max-w-[40%] text-right text-sm/5 text-muted-foreground">{i.value}</Text>}
            {i.status && <Status kind={i.status.kind} className="shrink-0 self-center">{i.status.label}</Status>}
            {i.onPress && (!i.status || room >= 448) && <Icon icon={ChevronRightIcon} size={20} color="mutedForeground" />}
          </>
          return i.onPress ? <Pressable key={i.id} role="button" aria-label={words} onPress={() => i.onPress?.()} className={cn(look, "active:bg-muted")}>{body}</Pressable> : <View key={i.id} accessible aria-label={words} className={look}>{body}</View>
        })}
        {!items.length && <Text className="px-4 py-7 text-center text-muted-foreground">{empty}</Text>}
      </View>
    </View>
  )
}

export { MenuList, type MenuListProps }
