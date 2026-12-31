import type { AfterPassword, Passkey, Said, SignedInDevice } from "@/components/opensal/shared/staff-sign-in"

export type Staff = { id: string; name: string; /** "Internal medicine" */ job: string; clinic: string; place: string; places: string[]; email: string; /** Minutes without a touch before the app locks. The clinic can make it shorter, never longer than 5. */ lockAfter: number }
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
  makePasskey?: () => Promise<Said>
  backupCodes(): Promise<string[]>
  /** Open the locked app again. */
  unlock(password: string): Promise<Said>
  /** The phone checked the face, the finger or its code. Your server lets this same session go on, if it was not away for too long. */
  unlockHere(): Promise<Said>
  lock(): Promise<void>
  /** Show once more that it is them, before signing. */
  prove(code: string): Promise<Said>
  proveHere(): Promise<Said>
  choosePlace(place: string): Promise<void>
  methods(): Promise<Methods>
  removePasskey(id: string): Promise<Said>
  signOutDevice(id: string): Promise<Said>
  signOut(): Promise<void>
}
