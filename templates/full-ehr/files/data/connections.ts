import "server-only"

import { after } from "next/server"

import { realSignIn, sampleAllowed } from "@/lib/session"
import { stediClaims } from "./stedi"
import { testClaims, type Claims } from "./claims"
import { stripePayments, testPayments, type Payments } from "./payments"
import { testPrescribing, type Prescribing } from "./prescribing"
import { assemblyAI, type Speech } from "./speech"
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
/** Stripe when its keys are there, or a test service that moves no money. */
export function payments(): Payments {
  const { STRIPE_SECRET_KEY: secret, STRIPE_PUBLISHABLE_KEY: key, STRIPE_READER: reader } = process.env
  if (secret && key) return stripePayments({ secret, key, reader: reader || undefined })
  if (!sampleAllowed()) throw new Error("Test payments are off in production. Set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY, or return your own service in data/connections.ts.")
  return testPayments
}
/**
 * AssemblyAI when its key is there, or nothing: then notes are typed. There is no test service on purpose, because made-up words don't belong in a note.
 * With the real sign-in it also waits until you say that the agreement about patient data (a BAA) is signed.
 */
export function speech(): Speech | null {
  const { ASSEMBLYAI_API_KEY: key, ASSEMBLYAI_URL: url, ASSEMBLYAI_LANGUAGE: language } = process.env
  if (!key || (realSignIn() && process.env.ASSEMBLYAI_BAA_SIGNED !== "yes")) return null
  return assemblyAI({ key, url: url || undefined, language: language || undefined, later: after })
}
/** Stedi when its key is there, or a test service that sends nothing. */
export function claims(): Claims {
  const { STEDI_API_KEY: key } = process.env
  if (key) return stediClaims({ key, testPayer: process.env.STEDI_TEST_PAYER === "yes" })
  if (!sampleAllowed()) throw new Error("The test claims service is off in production. Set STEDI_API_KEY, or return your own service in data/connections.ts.")
  return testClaims
}
