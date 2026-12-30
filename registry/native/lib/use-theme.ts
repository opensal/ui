import * as React from "react"
import { useColorScheme } from "react-native"
import { Uniwind } from "uniwind"

import type { ThemeId } from "../../shared/themes"
import { theme, themes } from "../theme"

type Color = keyof typeof theme.light
type Colors = Record<Color, string>
const BASE = { light: theme.light as Colors, dark: theme.dark as Colors }, listeners = new Set<() => void>(), dash = (n: string) => n.replace(/[A-Z]|\d+$/g, (c) => `-${c.toLowerCase()}`)
let now: { id: ThemeId; light: Colors; dark: Colors } = { id: "default", ...BASE }

/** Changes the colors of the whole app, light and dark, at once. Call it before the first screen, or from your own settings. Keep the choice yourself. */
export function setColorTheme(id: ThemeId) {
  const own = id === "default" ? null : themes[id]
  now = { id, light: { ...BASE.light, ...own?.light }, dark: { ...BASE.dark, ...own?.dark } }
  // Every color any theme touches, so the one before leaves nothing behind.
  const touched = [...new Set(Object.values(themes).flatMap((t) => Object.keys(t.light) as Color[]))]
  for (const mode of ["light", "dark"] as const) Uniwind.updateCSSVariables(mode, Object.fromEntries(touched.map((n) => [`--color-${dash(n)}`, now[mode][n]])))
  listeners.forEach((l) => l())
}
const watch = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
/** Which color theme is on. */
export const useColorTheme = () => React.useSyncExternalStore(watch, () => now.id, () => now.id)

/** Token colors as plain values, for places that can't take a class name, such as SVG. */
export function useTheme(): Colors {
  const all = React.useSyncExternalStore(watch, () => now, () => now)
  return all[useColorScheme() === "dark" ? "dark" : "light"]
}
