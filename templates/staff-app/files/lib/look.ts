import * as React from "react"
import { Uniwind } from "uniwind"

import { setColorTheme, useColorTheme } from "@/components/opensal/lib/use-theme"
import type { ThemeId } from "@/components/opensal/shared/themes"

export type Mode = "system" | "light" | "dark"
let mode: Mode = "system"
/** Light or dark, and the colors. The choice lasts until the app closes: keep it with the person on your server if you want more. */
export function useLook() {
  const [now, setNow] = React.useState(mode), colors = useColorTheme()
  return { mode: now, setMode: (to: Mode) => { mode = to; Uniwind.setTheme(to); setNow(to) }, colors, setColors: (id: ThemeId) => setColorTheme(id) }
}
