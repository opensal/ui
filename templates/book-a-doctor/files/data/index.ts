import { sample, SAMPLE } from "./sample"
import type { Profile, Source } from "./source"

/** Who answers the screens. Put your own object here when your server is ready, and delete sample.ts. */
export const source: Source = sample
/** What the app starts with before anybody signs in. For real people, start with empty words: the app asks. */
export const startWith: Profile = SAMPLE
/** The clinic's own number, and the emergency number of your country. */
export const CLINIC = { phone: "(555) 010-0142", desk: "Riverside front desk", emergency: "911", crisis: "988" }
