import { Passkey } from "react-native-passkey"
import { Platform } from "react-native"

/** What the phone's own passkey window gave back, for your server to check. Or what to tell the person. */
export type Key = { reply: object } | { said: string }
const SAYS: Record<string, string> = {
  UserCancelled: "Nothing was opened.", Aborted: "Nothing was opened.", TimedOut: "That took too long. Try again.", Interrupted: "Something came in between. Try again.",
  NoCredentials: "There is no passkey for this clinic on this phone. Use your password.", CredentialAlreadyExists: "This phone already has a passkey for you.", NoCreateOption: "Turn on a screen lock and a password manager on this phone first.",
  NotSupported: "This phone is too old for passkeys. Use your password.", BadConfiguration: "This app can’t use passkeys here yet. Use your password.",
}
async function ask(window: () => Promise<object>): Promise<Key> {
  try { return { reply: await window() } } catch (e) { return { said: SAYS[(e as { error?: string } | null)?.error ?? ""] ?? "The phone didn’t use a passkey. Try again, or use your password." } }
}
/** Opens the phone's window to choose a passkey. It looks at the face, the finger or the phone's code. */
export const openPasskey = (question: object) => ask(() => Passkey.get(question as Parameters<typeof Passkey.get>[0]))
/** Opens the phone's window to make a passkey. */
export const makePasskey = (question: object) => ask(() => Passkey.create(question as Parameters<typeof Passkey.create>[0]))
/** The name it gets in the list: "Passkey, iPhone". */
export const passkeyName = () => `Passkey, ${Platform.OS === "ios" ? (Platform.isPad ? "iPad" : "iPhone") : "Android"}`
