import * as React from "react"
import { useColorScheme } from "react-native"
import { ScopedTheme, Uniwind } from "uniwind"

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

const Always = React.createContext<"light" | "dark" | null>(null)
/** Everything inside is dark, whatever the phone is set to: a screen that is locked, a picture on a stage. */
export const AlwaysDark = ({ children }: { children: React.ReactNode }) => React.createElement(Always.Provider, { value: "dark" }, React.createElement(ScopedTheme, { theme: "dark", children }))
/** The same, but light: a face on a dark stage, a card that is shown to someone else. */
export const AlwaysLight = ({ children }: { children: React.ReactNode }) => React.createElement(Always.Provider, { value: "light" }, React.createElement(ScopedTheme, { theme: "light", children }))

/** Token colors as plain values, for places that can't take a class name, such as SVG. */
export function useTheme(): Colors {
  const all = React.useSyncExternalStore(watch, () => now, () => now), phone = useColorScheme() === "dark" ? "dark" : "light", always = React.useContext(Always)
  return all[always ?? phone]
}
