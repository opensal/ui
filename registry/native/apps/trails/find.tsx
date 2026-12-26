import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"

import type { Picture as Drawing } from "../../../shared/art/picture"
import { BookmarkIcon, MapIcon } from "../../../shared/app-icons"
import type { IconShape } from "../../../shared/icons"
import { SearchIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Picture } from "../../motion/picture"
import { Input } from "../../ui/field"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Choices, Panel, RoundButton } from "../parts"

export type Trail = { id: string; title: string; place: string; picture: Drawing; pictureHeight?: number; facts: { icon: IconShape; text: string }[] }
type TrailsFindScreenProps = Insets & {
  title?: string
  subtitle: string
  /** The first one is on at the start. */
  filters: { value: string; label: string; grow?: number }[]
  /** Trails that fit the filter and the words, nearest first. */
  find: (filter: string, words: string) => Trail[]
  saved: string[]
  onSavedChange: (saved: string[]) => void
  onOpen: (trail: Trail) => void
  onMap?: () => void
  bar?: React.ReactNode
}

/** Trails near you, with what matters before you set off: how far, how steep, how long, and whether it is step-free. */
function TrailsFindScreen({ title = "Where to today?", subtitle, filters, find, saved, onSavedChange, onOpen, onMap, bar, ...edges }: TrailsFindScreenProps) {
  const [filter, setFilter] = React.useState(filters[0].value), [words, setWords] = React.useState(""), width = useWindowDimensions().width - 32, trails = find(filter, words)
  return (
    <AppScreen {...edges} hue="green" title={title} subtitle={subtitle} aside={onMap && <RoundButton icon={MapIcon} label="Open the map" onPress={onMap} />} bar={bar} hero={<>
      <View className="mt-3 justify-center"><Input aria-label="Find a trail" placeholder="Find a trail" value={words} onChangeText={setWords} returnKeyType="search" className="pl-12" /><View pointerEvents="none" className="absolute left-4.5"><Icon icon={SearchIcon} size={20} color="mutedForeground" /></View></View>
      <Choices aria-label="Show trails that are" className="mt-2.5" options={filters} value={filter} onValueChange={setFilter} />
    </>}>
      {trails.map((t, i) => { const on = saved.includes(t.id), height = t.pictureHeight ?? 150; return (
        <Panel key={t.id} delay={i * 60} className="overflow-hidden rounded-[28px]">
          <Pressable role="button" aria-label={`${t.title}. ${t.place}. ${t.facts.map((f) => f.text).join(", ")}`} onPress={() => onOpen(t)} className="active:opacity-80">
            <View style={{ height }} className="overflow-hidden"><Picture picture={t.picture} width={width} height={height} fill="middle" /></View>
            <View className="px-4 pt-3 pb-3.5"><Text className="text-xl/6.5 font-bold tracking-[-0.3px]">{t.title}</Text><Text className="text-sm/5 text-muted-foreground">{t.place}</Text><View className="mt-2 flex-row flex-wrap gap-3.5">{t.facts.map((f) => <View key={f.text} className="flex-row items-center gap-1.25"><Icon icon={f.icon} size={17} color="greenForeground" /><Text className="text-sm/5 font-semibold">{f.text}</Text></View>)}</View></View>
          </Pressable>
          <Pressable role="button" aria-pressed={on} aria-label={`Save ${t.title}`} onPress={() => onSavedChange(on ? saved.filter((s) => s !== t.id) : [...saved, t.id])} className={cn("absolute top-3 right-3 size-12 items-center justify-center rounded-full active:opacity-80", on ? "bg-green-solid" : "bg-primary-foreground")}><Icon icon={BookmarkIcon} size={22} strokeWidth={2} color={on ? "primaryForeground" : "forest"} /></Pressable>
        </Panel>) })}
      {!trails.length && <Text role="status" className="py-6 text-center text-muted-foreground">No trails like that nearby. Try fewer words or another filter.</Text>}
    </AppScreen>
  )
}

export { TrailsFindScreen, type TrailsFindScreenProps }
