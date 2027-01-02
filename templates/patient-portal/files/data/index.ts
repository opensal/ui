import { sample, SAMPLE } from "./sample"
import type { Profile, Source } from "./source"

const SAMPLE_PEOPLE = __DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes"
/** The made-up people let anybody in with any six numbers, so a released app never has them. */
function only<T>(it: T): T { if (!SAMPLE_PEOPLE) throw new Error("The made-up people are off in a released app. Return your own Source in data/index.ts."); return it }
/** Who answers the screens. Put your own object here when your server is ready, and delete sample.ts. */
export const source: Source = only(sample)
/** What the app shows before it knows who they are. */
export const startWith: Profile = SAMPLE
/** The clinic, and the emergency number of your country. */
export const CLINIC = { name: "Riverside Sample Clinic", phone: "(555) 010-0142", hours: "Monday to Friday, 8:00 AM to 5:00 PM.", address: "12 Maple Street, Sampletown", where: "12 Maple Street, floor 2", emergency: "911", crisis: "988", arriving: [["door", "Blue door on Maple Street", "Take the lift to floor 2"], ["steps", "No steps", "Ramp on the left of the door"], ["parking", "Parking", "Free for 2 hours behind the clinic"]] as const }
