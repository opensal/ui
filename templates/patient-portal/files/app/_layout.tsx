import { Stack, usePathname } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { View } from "react-native"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"

import { BillIcon, HeartPulseIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, HomeIcon, MessageIcon } from "@/components/opensal/shared/icons"
import { CheckSquareIcon } from "@/components/opensal/shared/main-icons"
import { ConnectionBar } from "@/components/opensal/staff/no-connection"
import { TabBar } from "@/components/opensal/ui/tab-bar"
import { Toaster } from "@/components/opensal/ui/toast"
import { Brand } from "@/features/brand"
import { Locked } from "@/features/locked"
import { useSize } from "@/features/parts"
import { AppProvider, useApp } from "@/lib/app"
import { toRoot } from "@/lib/go"
import { OnlineProvider, useOnline } from "@/lib/online"
import { useTypeface } from "@/lib/typeface"

export { ErrorBoundary } from "@/features/broken"

const TABS = [{ value: "/", label: "Home", icon: HomeIcon }, { value: "/visits", label: "Visits", icon: CalendarIcon }, { value: "/messages", label: "Messages", icon: MessageIcon }, { value: "/health", label: "Health", icon: HeartPulseIcon }, { value: "/you", label: "You", icon: UserCircleIcon }]
/** A computer has room for two more. Elsewhere they are in You. */
const MORE = [{ value: "/bills", label: "Bills", icon: BillIcon }, { value: "/forms", label: "Forms", icon: CheckSquareIcon }]
const PLACES: [RegExp, string][] = [[/^\/(messages|thread|new-message)/, "/messages"], [/^\/(health|result|medicine|document)/, "/health"], [/^\/(bill|bills|insurance)(\/|$)/, "/bills"], [/^\/(form|forms)(\/|$)/, "/forms"], [/^\/you/, "/you"], [/^\/(visits|visit|request|booked|check-in|way)/, "/visits"]]
/** The first pages and a video visit have the whole screen. */
const isWhole = (path: string) => /^\/(intro|sign-in|code|start)(\/|$)|^\/visit\/[^/]+\/(waiting|call)$/.test(path)

function App() {
  // The places stand at the bottom of a phone, at the edge of a tablet, and with their words on a computer.
  const { ready, signedIn, locked, awake } = useApp(), online = useOnline(), { top, bottom } = useSafeAreaInsets(), { tablet, desk } = useSize(), path = usePathname()
  if (!ready) return <View className="flex-1 bg-background" />
  const found = PLACES.find(([at]) => at.test(path))?.[1] ?? "/", place = !desk && MORE.some((m) => m.value === found) ? "/you" : found
  const bar = signedIn && !isWhole(path) && <TabBar shape={tablet ? "pill" : "rounded"} side={desk ? "wide" : tablet && "block"} head={<Brand words={desk} />} topInset={top} bottomInset={bottom} value={place} onValueChange={toRoot} items={desk ? [...TABS, ...MORE] : TABS} />
  return (
    <View className="flex-1 bg-background" onStartShouldSetResponderCapture={() => { awake(); return false }}>
      {/* What is behind the lock stays where it was, and nobody can see or read it. */}
      <View className="flex-1" style={locked && { display: "none" }}>
        <ConnectionBar online={online} top={top}>You can read what is open. Sending needs a connection.</ConnectionBar>
        <View className="flex-1 flex-row">{tablet && bar}<View className="min-w-0 flex-1"><View className="flex-1"><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
          {/* Somebody who is not signed in lands on the first one, and it shows them the way in. */}
          <Stack.Screen name="index" /><Stack.Screen name="intro" /><Stack.Screen name="sign-in" /><Stack.Screen name="code" /><Stack.Screen name="start/[step]" />
          <Stack.Protected guard={signedIn}><Stack.Screen name="notices" /><Stack.Screen name="visits" /><Stack.Screen name="visit/[id]/index" /><Stack.Screen name="visit/[id]/[part]" /><Stack.Screen name="request" /><Stack.Screen name="booked/[id]" /><Stack.Screen name="check-in/[step]" /><Stack.Screen name="way" /><Stack.Screen name="messages" /><Stack.Screen name="thread/[id]" /><Stack.Screen name="new-message" /><Stack.Screen name="health/index" /><Stack.Screen name="health/[page]" /><Stack.Screen name="result/[id]" /><Stack.Screen name="medicine/[id]/index" /><Stack.Screen name="medicine/[id]/refill" /><Stack.Screen name="document/[id]" /><Stack.Screen name="bills" /><Stack.Screen name="bill/[id]/index" /><Stack.Screen name="bill/[id]/pay" /><Stack.Screen name="bill/[id]/receipt" /><Stack.Screen name="insurance" /><Stack.Screen name="forms" /><Stack.Screen name="form/[page]" /><Stack.Screen name="you/index" /><Stack.Screen name="you/[page]" /></Stack.Protected>
        </Stack></View>{!tablet && bar}</View></View>
      </View>
      {locked && <Locked />}<Toaster short bottom={tablet ? 96 : 148} />
    </View>
  )
}
export default function Layout() {
  if (!useTypeface()) return null
  return <SafeAreaProvider><StatusBar style="auto" /><OnlineProvider><AppProvider><App /></AppProvider></OnlineProvider></SafeAreaProvider>
}
