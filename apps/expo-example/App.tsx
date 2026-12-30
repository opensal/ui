import "./global.css"
import * as React from "react"
import { Linking, Platform } from "react-native"
import { useFonts } from "expo-font"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"
import { Gallery } from "./Gallery"
import { Screens } from "./Screens"
import { setColorTheme } from "./src/native/lib/use-theme"
import { ShapeProvider } from "./src/shared/shape"
import { THEMES, type ThemeId } from "./src/shared/themes"

// On a phone, the expo-font plugin in app.json builds the fonts into the app. A browser loads them here.
const WEB_FONTS: Record<string, number> = Platform.OS === "web" ? { "Figtree": require("./assets/fonts/figtree.ttf"), "Geist Mono": require("./assets/fonts/geist-mono.ttf") } : {}

/** "opensal://gallery/charts/600" on a phone, or "/?gallery/charts" in a browser, opens a gallery screen, scrolled that far. Add "?shape=rounded" to see any screen with small corners, and "theme=sand" for another color theme. */
const routeOf = (url?: string | null) => { const [, kind, screen, offset] = url?.match(/(gallery|screen)\/([a-z]+)(?:\/(\d+))?/) ?? []; return screen ? { kind, screen, offset: Number(offset ?? 0), rounded: url!.includes("shape=rounded"), theme: (Object.keys(THEMES) as ThemeId[]).find((t) => url!.includes(`theme=${t}`)) ?? ("default" as const) } : null }

function Home() {
  const [route, setRoute] = React.useState<ReturnType<typeof routeOf>>(null), inset = useSafeAreaInsets(), theme = route?.theme ?? "default"
  React.useEffect(() => setColorTheme(theme), [theme])
  React.useEffect(() => { Linking.getInitialURL().then((u) => setRoute(routeOf(u))); const s = Linking.addEventListener("url", (e) => setRoute(routeOf(e.url))); return () => s.remove() }, [])
  return <ShapeProvider shape={route?.rounded ? "rounded" : "pill"}>{route?.kind === "gallery" ? <Gallery screen={route.screen} offset={route.offset} top={inset.top} bottom={inset.bottom} /> : <Screens screen={route?.screen ?? "summary"} top={inset.top} bottom={inset.bottom} />}</ShapeProvider>
}

export default function App() {
  const [ready] = useFonts(WEB_FONTS)
  if (!ready) return null
  return <SafeAreaProvider><StatusBar style="auto" /><Home /></SafeAreaProvider>
}
