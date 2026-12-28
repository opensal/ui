import "server-only"

import { sampleAllowed } from "@/lib/session"
import { testPrescribing, type Prescribing } from "./prescribing"

/*
 * The outside services of the clinic. Each one is an interface with a test service behind it.
 * Return your own here. Keep its keys in environment variables on the server, never in the code.
 */
export function prescribing(): Prescribing {
  if (!sampleAllowed()) throw new Error("The test pharmacy network is off in production. Return your own service in data/connections.ts.")
  return testPrescribing
}
