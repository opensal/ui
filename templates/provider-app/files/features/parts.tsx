import Constants from "expo-constants"
import * as React from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Path, Svg } from "react-native-svg"

import { Picture } from "@/components/opensal/motion/picture"
import { useTheme } from "@/components/opensal/lib/use-theme"
import { PEOPLE, PERSON } from "@/components/opensal/shared/art/people"
import { ChevronLeftIcon } from "@/components/opensal/shared/icons"
import { NoConnection } from "@/components/opensal/staff/no-connection"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Skeleton } from "@/components/opensal/ui/skeleton"
import { Text } from "@/components/opensal/ui/text"
import { connected } from "@/data"
import type { FaceName } from "@/data/source"
import { useOnline } from "@/lib/online"
import { useSession } from "@/lib/session"
import type { Asked } from "@/lib/use-ask"

/** Your clinic: what the app is called, from app.json, and the number for what can't wait. */
export const CLINIC = { app: Constants.expoConfig?.name ?? "Provider app", phone: "555 010 0100", line: "Everyone you care for, in one place." }

/** Your logo. On a filled panel it is white. */
export function Logo({ size = 28, white }: { size?: number; white?: boolean }) {
  const { primary, primaryForeground } = useTheme()
  return <Svg aria-hidden width={size * 0.76} height={size} viewBox="5.75 0 36.5 48"><Path fill={white ? primaryForeground : primary} d="M13.24 32.36A18.8 18.8 0 0 1 25.25 1.68L25.60 10.75A9.8 9.8 0 0 0 19.65 25.95ZM34.76 15.64A18.8 18.8 0 0 1 8.29 42.12L14.70 35.70A9.8 9.8 0 0 0 28.35 22.05ZM28.81 7.82a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0Z" /></Svg>
}
/** What shows while nobody may see the app: in the list of open apps, and before it knows who you are. */
export const Cover = () => <View className="flex-1 items-center justify-center bg-background"><Logo size={64} /></View>

const FACES = { rowan: PERSON, ada: PEOPLE.maya, ben: PEOPLE.finn, cleo: PEOPLE.noor, test: PEOPLE.iris }
/** A made-up face, only for the made-up people. Everybody else shows their initials until you put an Image with a photo from your own server here. */
export const face = (name: FaceName | undefined, size = 44) => (name && !connected ? <Picture picture={FACES[name]} width={Math.round(size * 0.88)} /> : undefined)

/** The people on the sign-in panel of a tablet. */
export function Everybody() {
  const each = Math.min(150, Math.floor((useWindowDimensions().width * 0.44 - 64) / 3))
  return <>{(["rowan", "ada", "ben"] as const).map((n) => <Picture key={n} picture={FACES[n]} width={each} />)}</>
}

/** Room for two columns: a tablet, either way up. */
export const useWide = () => useWindowDimensions().width >= 744
/** Room for a list beside a whole chart: a tablet on its side. */
export const useVeryWide = () => useWindowDimensions().width >= 1000

/** The part of a screen that scrolls, with room for the clock and the home bar. */
export function Page({ children, footer, inTabs, className = "gap-4.5" }: { children: React.ReactNode; footer?: React.ReactNode; /** The tab bar brings its own edge. */ inTabs?: boolean; className?: string }) {
  const { top, bottom } = useSafeAreaInsets(), online = useOnline(), wide = useWide()
  return <View className="flex-1 bg-background"><ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName={`${wide ? "px-7" : "px-4"} ${className}`} contentContainerStyle={{ paddingTop: (online ? top : 0) + 14, paddingBottom: (inTabs && !wide) || footer ? 20 : bottom + 20 }}>{children}</ScrollView>{footer && <View className="border-t border-border bg-card px-4 pt-3" style={{ paddingBottom: Math.max(12, bottom) }}>{footer}</View>}</View>
}
export function Head({ title, detail, onBack, aside }: { title: string; detail?: string; onBack?: () => void; aside?: React.ReactNode }) {
  return <View className="flex-row items-center gap-2">{onBack && <Button variant="ghost" size="icon" className="-ml-2.5" aria-label="Back" onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} color="accentForeground" /></Button>}<View className="min-w-0 flex-1"><Text role="heading" className={onBack ? "text-xl/6.5 font-semibold" : "text-[28px]/8.5 font-semibold tracking-[-0.7px]"}>{title}</Text>{detail && <Text className="text-muted-foreground">{detail}</Text>}</View>{aside}</View>
}
/** Two columns with room, and one without. */
export function Columns({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  const wide = useWide()
  return <View className={wide ? "flex-row items-start gap-5" : "gap-4.5"}><View className={wide ? "min-w-0 flex-1 gap-4.5" : "gap-4.5"}>{left}</View><View className={wide ? "min-w-0 flex-1 gap-4.5" : "gap-4.5"}>{right}</View></View>
}

/** What a screen shows until its answer is there: grey shapes, no connection, or that there is nothing. */
export function Answer<T>({ ask, children }: { ask: Asked<T>; children: (data: T) => React.ReactNode }) {
  const { unsaved } = useSession(), { top } = useSafeAreaInsets()
  if (ask.data !== undefined) return children(ask.data)
  if (ask.failed === "OFFLINE") return <View className="flex-1 justify-center bg-background px-5"><NoConnection unsaved={unsaved ?? undefined} onRetry={ask.again} phone={CLINIC.phone} /></View>
  if (ask.failed) return <View className="flex-1 items-center justify-center gap-4 bg-background px-6"><Text role="heading" className="text-center text-xl/6.5 font-semibold">{ask.failed === "NOT_FOUND" ? "There is nothing here" : "That didn’t work"}</Text><Text className="text-center text-muted-foreground">{ask.failed === "NOT_FOUND" ? "It may be gone, or it isn’t part of your job here." : "Nothing was changed. Try it again in a moment."}</Text>{ask.failed === "FAILED" && <Button variant="secondary" onPress={ask.again}>Try again</Button>}</View>
  return <View accessible aria-label="Loading" className="flex-1 gap-4 bg-background px-4" style={{ paddingTop: top + 20 }}><Skeleton className="h-9 w-1/2" /><Skeleton className="h-36 rounded-panel" /><Skeleton className="h-17 rounded-card" /><Skeleton className="h-17 rounded-card" /></View>
}
/** Words for something that went wrong while saving. */
export const LOST = "Check your connection and try again."
