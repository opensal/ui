// What somebody can choose about how an app looks. No React here, and nothing about a patient.
import type { Shape } from "./shape"
import { THEMES, type ThemeId } from "./themes"

export interface Look {
  theme: ThemeId
  dark: boolean
  shape: Shape
  /** Left out, the theme decides. */
  typeface?: string
}
export const FIRST_LOOK: Look = { theme: "default", dark: false, shape: "pill" }
/** The eight to press. The default colors are there twice, as Light and as Dark. */
export const CHOICES: { id: string; name: string; theme: ThemeId; dark: boolean }[] = [
  { id: "light", name: "Light", theme: "default", dark: false }, { id: "dark", name: "Dark", theme: "default", dark: true },
  ...(["sand", "ocean", "forest", "grape", "terminal", "editorial"] as const).map((theme) => ({ id: theme, name: THEMES[theme].name, theme, dark: THEMES[theme].opens === "dark" })),
]
/** Which of the eight a look is. A theme stays chosen when somebody changes it between light and dark. */
export const choiceOf = (look: Look) => (look.theme === "default" ? (look.dark ? "dark" : "light") : look.theme)
/** What to run and write to get this look in a project. */
export function lookSteps(look: Look): string {
  const flags = [...(look.theme === "default" ? [] : [`--theme ${look.theme}`]), ...(look.typeface ? [`--typeface ${look.typeface}`] : [])]
  return [`npx @opensal/ui@latest init${flags.length ? ` ${flags.join(" ")}` : ""}`, ...(look.dark ? ["", "Always dark, on the html element:", '<html class="dark">'] : []), ...(look.shape === "rounded" ? ["", "Small corners, around your app:", '<ShapeProvider shape="rounded">'] : [])].join("\n")
}
/** A look that was kept, or null when it isn't one. It may come from an older version, so nothing in it is trusted. */
export function readLook(kept: unknown): Look | null {
  const k = kept as Partial<Look> | null
  if (typeof k !== "object" || k === null || typeof k.theme !== "string" || !Object.hasOwn(THEMES, k.theme)) return null
  return { theme: k.theme, dark: k.dark === true, shape: k.shape === "rounded" ? "rounded" : "pill", ...(typeof k.typeface === "string" && /^[a-z-]{1,40}$/.test(k.typeface) && { typeface: k.typeface }) }
}
