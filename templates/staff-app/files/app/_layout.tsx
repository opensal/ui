import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { Platform, View } from "react-native"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"

import { ConnectionBar } from "@/components/opensal/staff/no-connection"
import { Toaster } from "@/components/opensal/ui/toast"
import { Locked } from "@/features/locked"
import { Cover } from "@/features/parts"
import { SignIn } from "@/features/sign-in"
import { OnlineProvider, useOnline } from "@/lib/online"
import { SessionProvider, useSession } from "@/lib/session"

export { ErrorBoundary } from "@/features/broken"

// In an app, the expo-font plugin in app.json builds the typeface in. A browser, for trying things out, loads one weight here.
const WEB_FONTS: Record<string, number> = Platform.OS === "web" ? { Figtree: require("@expo-google-fonts/figtree/400Regular/Figtree_400Regular.ttf"), "Geist Mono": require("@expo-google-fonts/geist-mono/400Regular/GeistMono_400Regular.ttf") } : {}

function App() {
  const { me } = useSession(), online = useOnline(), { top } = useSafeAreaInsets()
  if (!me) return <View className="flex-1">{!online && <ConnectionBar online={false} top={top}>You need a connection to sign in.</ConnectionBar>}<SignIn /></View>
  return <View className="flex-1 bg-background"><ConnectionBar online={online} top={top} /><View className="flex-1"><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} /></View><Locked /><Toaster /></View>
}
export default function Layout() {
  const [ready] = useFonts(WEB_FONTS)
  if (!ready) return null
  return <SafeAreaProvider><StatusBar style="auto" /><OnlineProvider><SessionProvider cover={<Cover />}><App /></SessionProvider></OnlineProvider></SafeAreaProvider>
}
