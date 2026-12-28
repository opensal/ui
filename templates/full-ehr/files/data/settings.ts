import type { StaffMember } from "@/lib/session"
import type { DayHours } from "./team"

export type Profile = { name: string; email: string; phone: string; npi: string; license: string; dea: string; about: string }
export const FIRST = { "/": "Dashboard", "/calendar": "Calendar", "/inbox": "Inbox" } as const
export type FirstPage = keyof typeof FIRST
export const TELL = {
  messages: { name: "Patient messages", detail: "In the app, and by email" }, refills: { name: "Refill requests", detail: "In the app" }, claims: { name: "Claims that come back", detail: "Once a day" }, morning: { name: "A summary each morning", detail: "At 7:30, by email" },
  second: { name: "Two-step sign-in", detail: "A code from your phone on every new device" }, lock: { name: "Lock when I step away", detail: "After 5 minutes on a shared computer" },
} as const
export type Tell = keyof typeof TELL
export type Away = { on: boolean; from: string; until: string }
export type ClinicFacts = { name: string; phone: string; address: string; fax: string; tax: string; npi: string }
export type Place = { id: string; name: string; detail: string; kind: "Location" | "Exam room" | "Procedure room" | "Video room" }
/** What patients see on invoices, letters and messages, and the names to choose from. */
export type ClinicCard = { name: string; phone: string; address: string; places: { name: string; detail: string }[]; /** Everybody who sees patients. */ clinicians: string[] }
export type Priced = { id: string; name: string; code: string; minutes: number; /** In cents. */ price: number; online: boolean }
export type Snippet = { id: string; name: string; text: string }
export const CONNECTED = { lab: "Lab", pharmacy: "Pharmacy", claims: "Claims", vaccines: "Vaccines", records: "Records", cards: "Cards", video: "Video" } as const
export type Connection = { id: keyof typeof CONNECTED; name: string; detail: string; state: "on" | "test" | "off"; sends: string; receives: string; used: string; /** Where its keys go. Never show a key. */ setup?: string }
export type Device = { id: string; name: string; detail: string; here: boolean; phone: boolean }
export type Opened = { id: string; initials: string; what: string; detail: string; at: string; kind: "Charts" | "Payments" | "Settings" }
export type Settings = {
  profile: Profile; first: FirstPage; tell: Record<Tell, boolean>; away: Away; passkeys: { id: string; name: string; added: string }[]; devices: Device[]; passwordChanged: string
  clinic: ClinicFacts; locations: Place[]; rooms: Place[]; services: Priced[]; hours: DayHours[]; templates: Snippet[]; phrases: Snippet[]; sets: Snippet[]; connections: Connection[]; opened: Opened[]; owner: boolean
}
export type SettingsChange =
  | { do: "profile"; profile: Pick<Profile, "name" | "email" | "phone"> } | { do: "first"; page: FirstPage } | { do: "tell"; what: Tell; on: boolean } | { do: "away"; away: Away } | { do: "sign-out"; device: string } | { do: "no-passkey"; id: string }
  | { do: "clinic"; clinic: ClinicFacts } | { do: "place"; id: string | null; name: string; kind: Place["kind"]; detail: string } | { do: "service"; service: Omit<Priced, "id"> & { id: string | null } } | { do: "hours"; hours: DayHours[] }
  | { do: "snippet"; list: "templates" | "phrases" | "sets"; id: string | null; name: string; text: string } | { do: "no-snippet"; list: "templates" | "phrases" | "sets"; id: string }

export interface SettingsSource {
  /** The clinic’s card. The page behind a pay link shows the phone number, so put nothing private in it. */
  clinicCard(): Promise<ClinicCard>
  settings(who: StaffMember): Promise<Settings>
  /** Only an owner changes the clinic. Everybody changes their own. */
  changeSettings(who: StaffMember, change: SettingsChange): Promise<void>
  /** False when the current password is wrong. Signs out every other device. */
  changePassword(who: StaffMember, now: string, next: string): Promise<boolean>
  /** Calls the service and says whether it answered. */
  testConnection(who: StaffMember, id: Connection["id"]): Promise<{ ok: boolean; said: string }>
}
