import * as React from "react"
import { Uniwind } from "uniwind"

export type Look = "system" | "light" | "dark"
let look: Look = "system"
/** Light or dark. The choice lasts until the app closes: keep it with the person on your server if you want more. */
export function useLook() {
  const [now, setNow] = React.useState(look)
  return { look: now, setLook: (to: Look) => { look = to; Uniwind.setTheme(to); setNow(to) } }
}
export const LOOKS: { value: Look; label: string; detail?: string }[] = [{ value: "system", label: "Same as this phone", detail: "Changes with your phone" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark", detail: "Easier at night" }]
