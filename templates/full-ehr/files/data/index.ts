import "server-only"

import { realSignIn, sampleAllowed } from "@/lib/session"
import { guarded } from "./rights"
import { sample } from "./sample"
import type { Source } from "./source"
import { staff } from "./staff"
import type { TeamSource } from "./team"

/** Where records come from. Return your own Source here instead of `sample`. Keep `staff` for the real team, and `guarded` for the rights. */
export function source(): Source {
  if (!sampleAllowed()) throw new Error("The made-up records are off in production. Return your own Source in data/index.ts.")
  return guarded(realSignIn() ? staff(sample) : sample)
}
/** The team and the sign-in, on their own. Joining and opening a clinic work without any records. */
export const people = (): TeamSource => { if (realSignIn()) return guarded(staff(sample)); return source() }
