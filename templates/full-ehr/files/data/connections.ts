import "server-only"

import { sampleAllowed } from "@/lib/session"
import { testPrescribing, type Prescribing } from "./prescribing"
import { liveKit, testVideo, type Video } from "./video"

/*
 * The outside services of the clinic. Each one is an interface with a test service behind it.
 * Return your own here. Keep its keys in environment variables on the server, never in the code.
 */
export function prescribing(): Prescribing {
  if (!sampleAllowed()) throw new Error("The test pharmacy network is off in production. Return your own service in data/connections.ts.")
  return testPrescribing
}
/** LiveKit when its three settings are there, or a test service that connects nobody. */
export function video(): Video {
  const { LIVEKIT_URL: url, LIVEKIT_API_KEY: key, LIVEKIT_API_SECRET: secret } = process.env
  if (url && key && secret) return liveKit({ url, key, secret })
  if (!sampleAllowed()) throw new Error("The test video service is off in production. Set LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET, or return your own service in data/connections.ts.")
  return testVideo
}
