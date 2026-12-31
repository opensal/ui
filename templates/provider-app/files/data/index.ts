import { sample, sampleDoor } from "./sample"
import type { Door } from "./door"
import { SERVER, server, serverDoor } from "./server"
import type { Source } from "./source"

/** With EXPO_PUBLIC_SERVER set, everything comes from your clinic's server. Without it the app runs on made-up people, and never in a released app. */
export const connected = SERVER !== ""
const SAMPLE = __DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes"
function only<T>(it: T): T { if (!SAMPLE) throw new Error("The made-up records are off in a released app. Set EXPO_PUBLIC_SERVER, or return your own Source and Door in data/index.ts."); return it }
/** Where records come from. */
export const source: Source = connected ? server : only(sample)
/** How staff sign in. */
export const door: Door = connected ? serverDoor : only(sampleDoor)
