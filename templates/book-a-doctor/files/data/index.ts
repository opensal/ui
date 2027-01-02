import { sample, SAMPLE } from "./sample"
import type { Profile, Source } from "./source"

const SAMPLE_PEOPLE = __DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes"
/** The made-up people let anybody in with any six numbers, so a released app never has them. */
function only<T>(it: T): T { if (!SAMPLE_PEOPLE) throw new Error("The made-up people are off in a released app. Return your own Source in data/index.ts."); return it }
/** Who answers the screens. Put your own object here when your server is ready, and delete sample.ts. */
export const source: Source = only(sample)
/** What the app starts with before anybody signs in. For real people, start with empty words: the app asks. */
export const startWith: Profile = SAMPLE
/** The clinic's own number, and the emergency number of your country. */
export const CLINIC = { phone: "(555) 010-0142", desk: "Riverside front desk", emergency: "911", crisis: "988" }
