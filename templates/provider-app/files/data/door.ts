import type { AfterPassword, Passkey, Said, SignedInDevice } from "@/components/opensal/shared/staff-sign-in"

export type Staff = { id: string; name: string; /** "Internal medicine" */ job: string; clinic: string; place: string; places: string[]; email: string; /** Minutes without a touch before the app locks. The clinic can make it shorter, never longer than 5. */ lockAfter: number; /** True when the app has to open locked, such as after it was closed. */ locked?: boolean }
export type Methods = { password: string; passkeys: Passkey[]; app: boolean; devices: SignedInDevice[] }
/** Set when somebody signs in for the first time and has no second step yet. */
export type After = AfterPassword | { next: "set-up" }

/**
 * Signing in. Every check happens on your server. A function gives back what is wrong, in words, or nothing when it was right.
 * It throws when there is no connection.
 */
export interface Door {
  /** Who is signed in on this device, or null. */
  who(): Promise<Staff | null>
  password(email: string, password: string): Promise<After>
  code(code: string): Promise<Said>
  /** Leave it out until your app and your domain are set up for passkeys. */
  passkey?: () => Promise<Said>
  backup(code: string): Promise<Said>
  forgot(email: string): Promise<void>
  startApp(): Promise<{ link: string; key: string }>
  finishApp(code: string): Promise<Said>
  /** Makes the first passkey, as the second step, and uses it once to sign in. */
  makePasskey?: () => Promise<Said>
  /** Makes one more for this phone, for somebody who is signed in. */
  addPasskey?: () => Promise<Said>
  backupCodes(): Promise<string[]>
  /** Open the locked app again. */
  unlock(password: string): Promise<Said>
  /** What opens this app besides the password: true for the phone's own face or finger check, "passkey" for a passkey, and false for nothing. */
  quick?: () => Promise<boolean | "passkey">
  /** Has the phone check the face, the finger or its code, and then lets this same session go on, if it was not away for too long. */
  unlockHere(): Promise<Said>
  lock(): Promise<void>
  /** Show once more that it is them, before signing. */
  prove(code: string): Promise<Said>
  /** The same check by the phone, before signing. */
  proveHere(): Promise<Said>
  choosePlace(place: string): Promise<void>
  methods(): Promise<Methods>
  removePasskey(id: string): Promise<Said>
  signOutDevice(id: string): Promise<Said>
  signOut(): Promise<void>
}
