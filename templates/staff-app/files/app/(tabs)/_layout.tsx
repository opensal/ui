import { Tabs, useIsFocused, useRouter } from "expo-router"
import { Platform, Pressable, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { CalendarIcon, HomeIcon, InboxIcon, MenuIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { PersonSpot } from "@/components/opensal/staff/parts"
import { TabBar } from "@/components/opensal/ui/tab-bar"
import { source } from "@/data"
import { face, Logo, useWide } from "@/features/parts"
import { useMe } from "@/lib/session"
import { useAsk } from "@/lib/use-ask"

const TABS = [{ value: "index", label: "Today", icon: HomeIcon }, { value: "patients", label: "Patients", icon: UsersIcon }, { value: "inbox", label: "Inbox", icon: InboxIcon }, { value: "calendar", label: "Calendar", icon: CalendarIcon }, { value: "more", label: "More", icon: MenuIcon }]

/** In a browser, a place that isn’t open is taken away, so nobody hears it read out from behind. A phone does that by itself. */
function Place({ children }: { children: React.ReactNode }) {
  const open = useIsFocused()
  return Platform.OS === "web" ? <View className={open ? "flex-1" : "hidden"}>{children}</View> : children
}

/** The five places of the app: at the bottom of a phone, and down the edge of a tablet. */
export default function Layout() {
  const me = useMe(), router = useRouter(), side = useWide(), { top, bottom } = useSafeAreaInsets(), waiting = useAsk(source.inbox, "waiting").data?.filter((t) => t.unread).length
  return (
    <Tabs screenLayout={({ children }) => <Place>{children}</Place>} screenOptions={{ headerShown: false, tabBarPosition: side ? "left" : "bottom", sceneStyle: { backgroundColor: "transparent" } }} tabBar={({ state, navigateToTab }) => (
      <TabBar side={side} topInset={top} bottomInset={bottom} head={<Logo size={34} />} foot={<Pressable role="button" aria-label={`${me.name}, your account`} onPress={() => router.navigate("/more")}><PersonSpot name={me.name} hue="amber" picture={face("test", 46)} size={46} /></Pressable>} value={state.routes[state.index].name} onValueChange={(name) => navigateToTab(state.routes.find((r) => r.name === name)!.key)} items={TABS.map((t) => ({ ...t, ...(t.value === "inbox" && { count: waiting }) }))} />
    )}>{TABS.map((t) => <Tabs.Screen key={t.value} name={t.value} />)}</Tabs>
  )
}
