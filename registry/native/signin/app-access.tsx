import { Pressable, ScrollView, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { FileIcon } from "../../shared/icons"
import { placeInitials, toneOf, useAccess, type AccessKind, type AccessOptions, type CarePlace } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { useTheme } from "../lib/use-theme"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { SegmentedField } from "../ui/segmented"
import { Text } from "../ui/text"
import { SignInBar } from "./connect-hospital"
import { AppTile, iconColor, PlaceTile, Tile, type SignInApp } from "./parts"

type AppAccessProps = Insets & AccessOptions & {
  app: SignInApp
  place: CarePlace
  onBack?: () => unknown
  onCancel?: () => unknown
  /** Where someone changes their mind later: "Settings". It has to be true. */
  changeIn?: string
}

/** What your app may see and add, one switch each, before the hospital asks the same. Only a person can answer. */
function AppAccess({ app, place, see, add, canKeep, onContinue, onBack, onCancel, changeIn, top = 0, bottom = 0 }: AppAccessProps) {
  const a = useAccess({ see, add, canKeep, onContinue }), theme = useTheme()
  const row = (kind: "see" | "add") => (k: AccessKind, i: number) => {
    const on = a.isOn(kind, k.id)
    return (
      <Pressable key={k.id} role="switch" aria-checked={on} aria-label={k.name} accessibilityHint={k.why} accessibilityState={{ checked: on }} onPress={() => a.turn(kind, k.id, !on)} className={cn("min-h-16 flex-row items-center gap-3 py-2", i > 0 && "border-t border-border")}>
        <Tile tone={k.tone ?? "neutral"} size={40}><Icon icon={k.icon ?? FileIcon} size={20} color={iconColor(k.tone ?? "neutral")} /></Tile>
        <View className="min-w-0 flex-1"><Text className="font-semibold">{k.name}</Text><Text className="text-sm/5.5 text-muted-foreground">{k.why}</Text></View>
        <View data-track="" className={cn("h-8 w-13 justify-center rounded-full border border-input bg-input px-0.5", on && "border-primary bg-primary")}><View className={cn("size-6.5 rounded-full bg-primary-foreground", on && "self-end")} /></View>
      </Pressable>
    )
  }
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="min-h-full" contentContainerStyle={{ paddingTop: top + 7 }}>
      <SignInBar app={app} onBack={onBack} away="Cancel" onAway={onCancel} />
      <View className="w-full max-w-140 grow gap-4 self-center px-5 pt-1" style={{ paddingBottom: Math.max(20, bottom) }}>
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="flex-row items-center"><AppTile app={app} size={48} /><Svg width={56} height={12} viewBox="0 0 56 12"><Path d="M4 6h48" fill="none" stroke={theme.input} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 7" /></Svg><PlaceTile initials={placeInitials(place)} logo={place.logo} tone={toneOf(place)} size={48} /></View>
        <View className="gap-1"><Text role="heading" className="text-[26px]/8 font-semibold tracking-[-0.7px]">{`What may ${app.name} see at ${place.name}?`}</Text><Text className="text-muted-foreground">Turn off anything you’d rather keep.</Text></View>
        <View role="group" aria-label="It may see" className="rounded-card border border-border bg-card px-3.5 py-1">{see.map(row("see"))}</View>
        {!!add?.length && <View role="group" aria-label="It may add" className="rounded-card border border-border bg-card px-3.5 py-1">{add.map(row("add"))}</View>}
        {canKeep && <SegmentedField label="For how long?" size="lg" value={a.keep ? "keep" : "today"} onValueChange={(v) => a.setKeep(v === "keep")} options={[{ value: "today", label: "Just today" }, { value: "keep", label: "Until I stop it" }]} />}
        {changeIn && canKeep && a.keep && <Text className="text-sm text-muted-foreground">{`You can change your mind in ${changeIn}, any day.`}</Text>}
        <View className="mt-auto gap-3">
          <Button size="lg" personOnly disabled={a.nothing || a.busy} onPress={a.go}>{`Continue to ${place.name}`}</Button>
          <Text className="text-center text-sm text-muted-foreground">{a.nothing ? "Turn on at least one thing to go on." : `${place.name} asks you once more, on its own page.`}</Text>
          {a.error && <Alert variant="destructive" title="Not connected.">{a.error}</Alert>}
        </View>
      </View>
    </ScrollView>
  )
}

export { AppAccess, type AppAccessProps }
