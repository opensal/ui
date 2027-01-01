import "server-only"

/*
 * THE PHONE APP THAT MAY USE THE PASSKEYS OF THIS ADDRESS. An iPhone and an Android phone each read a small file here first, and refuse when your app isn't in it.
 * Without these settings the files don't exist, and no phone app can ask for a passkey.
 */
const list = (name: string, good: RegExp, looks: string) => (process.env[name] ?? "").split(",").map((w) => w.trim()).filter(Boolean).map((w) => { if (!good.test(w)) throw new Error(`${name} has to look like ${looks}`); return w })
/** Your Apple team, a dot, and the bundle id. */
export const appleApps = () => list("PHONE_APP_IOS", /^[A-Z0-9]{10}\.[\w-]+(\.[\w-]+)+$/, "ABCDE12345.com.example.provider")
/** The package name, and the SHA-256 of every certificate it is signed with. */
export function androidApp() {
  const [name] = list("PHONE_APP_ANDROID", /^[a-z]\w*(\.[a-z]\w*)+$/i, "com.example.provider"), keys = list("PHONE_APP_ANDROID_KEYS", /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/i, "32 pairs with colons between them, such as 1A:2B:3C").map((k) => k.toUpperCase())
  return name && keys.length ? { name, keys } : null
}
/** What an Android app says instead of an address when it answers with a passkey. An iPhone app says the address of this site. */
export const androidOrigins = () => (androidApp()?.keys ?? []).map((k) => `android:apk-key-hash:${Buffer.from(k.replaceAll(":", ""), "hex").toString("base64url")}`)
