import { sample, sampleDoor } from "./sample"
import type { Door } from "./door"
import type { Source } from "./source"

/** Where records come from. Return your own Source here. The made-up one never runs in a released app. */
const SAMPLE = __DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes"
function only<T>(it: T): T { if (!SAMPLE) throw new Error("The made-up records are off in a released app. Return your own Source and Door in data/index.ts."); return it }
export const source: Source = only(sample)
/** How staff sign in. */
export const door: Door = only(sampleDoor)
