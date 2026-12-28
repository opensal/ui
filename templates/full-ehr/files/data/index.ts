import "server-only"

import { sampleAllowed } from "@/lib/session"
import { sample } from "./sample"
import type { Source } from "./source"

/** Where records come from. Return your own Source here. */
export function source(): Source {
  if (!sampleAllowed()) throw new Error("The made-up records are off in production. Return your own Source in data/index.ts.")
  return sample
}
