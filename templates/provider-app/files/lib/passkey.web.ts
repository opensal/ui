import type { Key } from "./passkey"

// The same for a browser, when the app is served from the address of your clinic. A phone uses passkey.ts.
async function ask(window: () => Promise<Credential | null>): Promise<Key> {
  try { const key = (await window()) as PublicKeyCredential | null; return key ? { reply: key.toJSON() as object } : { said: "Nothing was opened." } } catch (e) {
    const name = e instanceof Error ? e.name : ""
    return { said: name === "InvalidStateError" ? "This device already has a passkey for you." : name === "NotAllowedError" ? "Nothing was opened." : "This browser didn’t use a passkey. Try again, or use your password." }
  }
}
export const openPasskey = (question: object) => ask(() => navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(question as PublicKeyCredentialRequestOptionsJSON) }))
export const makePasskey = (question: object) => ask(() => navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(question as PublicKeyCredentialCreationOptionsJSON) }))
export const passkeyName = () => "Passkey, browser"
