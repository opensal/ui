// Light or dark, the color theme, and the size of the words. It is kept on this device only, in a cookie that says nothing about anybody.
import { THEMES, type ThemeId } from "@/components/opensal/shared/themes"

export const LOOKS = { system: "Same as device", light: "Light", dark: "Dark" } as const
export type Look = keyof typeof LOOKS
/** Runs before anything is drawn, so the page never flashes in the wrong color. */
export const LOOK_SCRIPT = `(()=>{const d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),g=k=>(document.cookie.match("(?:^|; )"+k+"=([a-z]+)")||[])[1],f=()=>{const l=g("look");d.classList.toggle("dark",l==="dark"||(l!=="light"&&m.matches));d.dataset.words=g("words")==="large"?"large":"normal";const t=g("theme");if(t&&t!=="default")d.dataset.theme=t;else delete d.dataset.theme};f();m.addEventListener("change",f);addEventListener("look",f)})()`
export function readLook(): { look: Look; large: boolean; theme: ThemeId } { const g = (k: string) => new RegExp(`(?:^|; )${k}=([a-z]+)`).exec(document.cookie)?.[1], l = g("look"), t = g("theme"); return { look: l === "light" || l === "dark" ? l : "system", large: g("words") === "large", theme: t && Object.hasOwn(THEMES, t) ? t as ThemeId : "default" } }
export function writeLook(what: "look" | "words" | "theme", value: string) { document.cookie = `${what}=${value}; path=/; max-age=31536000; samesite=lax`; dispatchEvent(new Event("look")) }
