import "./global.css"
import * as React from "react"
import { Platform } from "react-native"
import { useFonts } from "expo-font"
import { StatusBar } from "expo-status-bar"
import { PotassiumScreen } from "./PotassiumScreen"

// On a phone, the expo-font plugin in app.json builds the fonts into the app. A browser loads them here.
const WEB_FONTS: Record<string, number> = Platform.OS === "web" ? { "SN Pro": require("./assets/fonts/sn-pro.ttf"), "Geist Mono": require("./assets/fonts/geist-mono.ttf") } : {}

export default function App() {
  const [done, setDone] = React.useState(false), [ready] = useFonts(WEB_FONTS)
  if (!ready) return null
  return <><StatusBar style="auto" /><PotassiumScreen done={done} onAcknowledge={() => setDone(true)} /></>
}
