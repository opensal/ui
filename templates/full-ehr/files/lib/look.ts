// Light or dark, and the size of the words. It is kept on this device only, in a cookie that says nothing about anybody.
export const LOOKS = { system: "Same as device", light: "Light", dark: "Dark" } as const
export type Look = keyof typeof LOOKS
/** Runs before anything is drawn, so the page never flashes in the wrong color. */
export const LOOK_SCRIPT = `(()=>{const d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),g=k=>(document.cookie.match("(?:^|; )"+k+"=([a-z]+)")||[])[1],f=()=>{const l=g("look");d.classList.toggle("dark",l==="dark"||(l!=="light"&&m.matches));d.dataset.words=g("words")==="large"?"large":"normal"};f();m.addEventListener("change",f);addEventListener("look",f)})()`
export function readLook(): { look: Look; large: boolean } { const g = (k: string) => new RegExp(`(?:^|; )${k}=([a-z]+)`).exec(document.cookie)?.[1], l = g("look"); return { look: l === "light" || l === "dark" ? l : "system", large: g("words") === "large" } }
export function writeLook(what: "look" | "words", value: string) { document.cookie = `${what}=${value}; path=/; max-age=31536000; samesite=lax`; dispatchEvent(new Event("look")) }
