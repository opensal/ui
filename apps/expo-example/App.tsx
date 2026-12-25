import "./global.css"
import * as React from "react"
import { Linking, Platform } from "react-native"
import { useFonts } from "expo-font"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"
import { Gallery } from "./Gallery"
import { Screens } from "./Screens"

// On a phone, the expo-font plugin in app.json builds the fonts into the app. A browser loads them here.
const WEB_FONTS: Record<string, number> = Platform.OS === "web" ? { "SN Pro": require("./assets/fonts/sn-pro.ttf"), "Geist Mono": require("./assets/fonts/geist-mono.ttf") } : {}

/** "opensal://gallery/charts/600" on a phone, or "/?gallery/charts" in a browser, opens a gallery screen, scrolled that far. */
const routeOf = (url?: string | null) => { const [, kind, screen, offset] = url?.match(/(gallery|screen)\/([a-z]+)(?:\/(\d+))?/) ?? []; return screen ? { kind, screen, offset: Number(offset ?? 0) } : null }

function Home() {
  const [route, setRoute] = React.useState<ReturnType<typeof routeOf>>(null), inset = useSafeAreaInsets()
  React.useEffect(() => { Linking.getInitialURL().then((u) => setRoute(routeOf(u))); const s = Linking.addEventListener("url", (e) => setRoute(routeOf(e.url))); return () => s.remove() }, [])
  if (route?.kind === "gallery") return <Gallery {...route} top={inset.top} bottom={inset.bottom} />
  return <Screens screen={route?.screen ?? "summary"} top={inset.top} bottom={inset.bottom} />
}

export default function App() {
  const [ready] = useFonts(WEB_FONTS)
  if (!ready) return null
  return <SafeAreaProvider><StatusBar style="auto" /><Home /></SafeAreaProvider>
}
