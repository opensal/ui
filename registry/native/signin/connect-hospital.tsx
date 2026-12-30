import { Pressable, ScrollView, View } from "react-native"

import { ChevronLeftIcon, ChevronRightIcon, LockIcon, SearchIcon } from "../../shared/icons"
import { placeInitials, toneOf, useConnect, type CarePlace, type ConnectOptions } from "../../shared/sign-in"
import { usePill } from "../../shared/shape"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Spinner } from "../ui/spinner"
import { Text } from "../ui/text"
import { AppTile, PlaceTile, type SignInApp } from "./parts"

type ConnectHospitalProps = Insets & ConnectOptions & {
  app: SignInApp
  title?: string
  description?: string
  onBack?: () => unknown
  /** "Do this later". Leave it out when there is no way on without a record. */
  onLater?: () => unknown
  /** Someone's hospital isn't in the list. Ask them which one it is. */
  onMissing?: (words: string) => unknown
}

function Place({ place, busy, off, onPick }: { place: CarePlace; busy: boolean; off: boolean; onPick: () => unknown }) {
  return (
    <Pressable role="button" aria-label={[place.name, place.town, place.connected && "connected"].filter(Boolean).join(", ")} accessibilityState={{ busy, disabled: off }} disabled={off} onPress={onPick} className="min-h-17 flex-row items-center gap-3.5 rounded-[22px] border border-border bg-card py-2.5 pr-3.5 pl-3 active:border-input">
      <PlaceTile initials={placeInitials(place)} logo={place.logo} tone={toneOf(place)} />
      <View className="min-w-0 flex-1"><Text className="font-semibold">{place.name}</Text>{place.town && <Text className="text-sm/5.5 text-muted-foreground">{place.town}</Text>}</View>
      {busy ? <Spinner size={20} color="mutedForeground" /> : place.connected ? <Status kind="normal" className="self-center">Connected</Status> : <Icon icon={ChevronRightIcon} size={20} color="mutedForeground" />}
    </Pressable>
  )
}

/** The bar above both pages: a way back, or your name when there is none. */
export function SignInBar({ app, onBack, away, onAway }: { app: SignInApp; onBack?: () => unknown; away: string; onAway?: () => unknown }) {
  return <View className="min-h-11 flex-row items-center justify-between px-3">{onBack ? <Button variant="ghost" size="icon" aria-label="Back" onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} /></Button> : <View className="flex-row items-center gap-2.5 pl-2"><AppTile app={app} size={32} /><Text className="font-semibold">{app.name}</Text></View>}{onAway && <Button variant="ghost" onPress={onAway}>{away}</Button>}</View>
}

/** Where somebody gets care: they pick a hospital or a clinic, and sign in on its own page. */
function ConnectHospital({ app, places, onSearch, onPick, onBack, onLater, onMissing, title = "Where do you get care?", description = "Pick a place and your record comes with you.", top = 0, bottom = 0 }: ConnectHospitalProps) {
  const c = useConnect({ places, onSearch, onPick }), pill = usePill()
  return (
    <ScrollView keyboardShouldPersistTaps="handled" className="flex-1 bg-background" contentContainerClassName="min-h-full" contentContainerStyle={{ paddingTop: top + 7 }}>
      <SignInBar app={app} onBack={onBack} away="Do this later" onAway={onLater} />
      <View className="w-full max-w-170 grow gap-4.5 self-center px-5 pt-2" style={{ paddingBottom: Math.max(20, bottom) }}>
        <View className="gap-2"><Text role="heading" className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</Text><Text className="text-muted-foreground">{description}</Text></View>
        <View className="justify-center"><Input inputMode="search" returnKeyType="search" aria-label="Hospital, clinic or town" placeholder="Hospital, clinic or town" autoCorrect={false} autoCapitalize="words" value={c.words} onChangeText={c.setWords} className={cn("pl-12", pill && "pl-12")} /><View pointerEvents="none" className="absolute left-4.5"><Icon icon={SearchIcon} size={20} color="mutedForeground" /></View></View>
        {c.error && <Alert variant="destructive" title="Not connected.">{c.error}</Alert>}
        {c.looking && <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2.5"><Spinner size={20} color="mutedForeground" /><Text className="text-muted-foreground">Looking</Text></View>}
        {c.none && <View accessibilityLiveRegion="polite"><Text className="font-semibold">Nothing by that name</Text><Text className="text-muted-foreground">{`Check the spelling, or try the town.${onMissing ? " If it still isn’t there, tell us." : ""}`}</Text></View>}
        {c.list.length > 0 && <View role="list" className="gap-2">{c.list.map((p) => <View key={p.id} role="listitem"><Place place={p} busy={c.busy === p.id} off={!!c.busy} onPick={() => c.pick(p)} /></View>)}</View>}
        <View className="mt-auto items-center gap-2">
          <View className="flex-row items-start gap-2"><View className="mt-px"><Icon icon={LockIcon} color="mutedForeground" /></View><Text className="shrink text-sm text-muted-foreground">You sign in on your hospital’s own page. We never see your password.</Text></View>
          {onMissing && <Button variant="ghost" className="h-11" onPress={() => onMissing(c.words.trim())}><Text className="text-accent-foreground">I can’t find mine</Text></Button>}
        </View>
      </View>
    </ScrollView>
  )
}

export { ConnectHospital, type ConnectHospitalProps }
