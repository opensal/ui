import { Stack, usePathname } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { View } from "react-native"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"

import { BookmarkIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, HomeIcon, SearchIcon } from "@/components/opensal/shared/icons"
import { ConnectionBar } from "@/components/opensal/staff/no-connection"
import { TabBar } from "@/components/opensal/ui/tab-bar"
import { Toaster } from "@/components/opensal/ui/toast"
import { Brand } from "@/features/brand"
import { useSize } from "@/features/parts"
import { AppProvider, useApp } from "@/lib/app"
import { toRoot } from "@/lib/go"
import { OnlineProvider, useOnline } from "@/lib/online"
import { useTypeface } from "@/lib/typeface"

export { ErrorBoundary } from "@/features/broken"

const TABS = [{ value: "/", label: "Home", icon: HomeIcon }, { value: "/find", label: "Search", icon: SearchIcon }, { value: "/visits", label: "Visits", icon: CalendarIcon }, { value: "/saved", label: "Saved", icon: BookmarkIcon }, { value: "/account", label: "Account", icon: UserCircleIcon }]
/** Which of the main places a page belongs to. Null for the first pages and a video visit: those have the whole screen. */
const placeOf = (path: string) => (/^\/(welcome|goodbye)|^\/visit\/[^/]+\/(waiting|call)$/.test(path) ? null : path === "/" || path === "/notices" ? "/" : /^\/(doctor|book|sign-in|code)(\/|$)/.test(path) || path === "/find" ? "/find" : path === "/saved" ? "/saved" : path.startsWith("/account") ? "/account" : "/visits")

function App() {
  // The five places stand at the bottom of a phone, at the edge of a tablet, and with their words on a computer.
  const { ready, started } = useApp(), online = useOnline(), { top, bottom } = useSafeAreaInsets(), { tablet, desk } = useSize(), path = usePathname(), place = started || path !== "/" ? placeOf(path) : null
  if (!ready) return <View className="flex-1 bg-background" />
  const bar = place !== null && <TabBar shape={tablet ? "pill" : "rounded"} side={desk ? "wide" : tablet && "block"} head={<Brand words={desk} />} topInset={top} bottomInset={bottom} value={place} onValueChange={toRoot} items={TABS} />
  return <View className="flex-1 bg-background"><ConnectionBar online={online} top={top}>You can look around. Booking needs a connection.</ConnectionBar><View className="flex-1 flex-row">{tablet && bar}<View className="min-w-0 flex-1"><View className="flex-1"><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} /></View>{!tablet && bar}</View></View><Toaster short bottom={tablet ? 96 : 148} /></View>
}
export default function Layout() {
  if (!useTypeface()) return null
  return <SafeAreaProvider><StatusBar style="auto" /><OnlineProvider><AppProvider><App /></AppProvider></OnlineProvider></SafeAreaProvider>
}
