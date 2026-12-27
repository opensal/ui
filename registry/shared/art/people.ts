// Faces for a clinician and the people they care for. Made up, and nobody in particular.
import type { Picture } from "./picture"

export type PersonLook = { skin: "skin1" | "skin2" | "skin3"; hair: "hair" | "hairBrown"; clothes: string; shirt: string; /** Hair up in a bun. */ bun?: boolean }

/** Draws a person from the shoulders up. A stand-in for a photo or a video until your app has one. */
export const person = ({ skin, hair, clothes, shirt, bun }: PersonLook): Picture => ({ width: 120, height: 130, layers: [
  { shapes: [
    ...(bun ? [{ c: [74, 22, 13], fill: hair }] : []),
    { d: "M6 130C6 102 30 92 60 92S114 102 114 130Z", fill: clothes },
    { d: "M44 92L60 112L76 92Z", fill: shirt },
    { r: [50, 76, 20, 24, 10], fill: skin },
    { e: [60, 56, 25, 28], fill: skin },
    { d: "M34 54C32 28 46 20 62 20S90 32 86 54C80 48 78 40 70 38C58 44 44 42 34 54Z", fill: hair },
  ] },
  { move: "eyes", shapes: [
    { c: [50, 58, 2.8], fill: "hair" },
    { c: [70, 58, 2.8], fill: "hair" },
  ] },
  { shapes: [
    { d: "M52 70c3 4 13 4 16 0", stroke: "hair", w: 2.6 },
  ] },
] })

export const CLINICIAN = person({ skin: "skin1", hair: "hair", clothes: "primaryForeground", shirt: "primary", bun: true })
export const PERSON = person({ skin: "skin2", hair: "hairBrown", clothes: "studio", shirt: "primaryForeground" })
export const CHILD = person({ skin: "skin2", hair: "hairBrown", clothes: "shirtGreen", shirt: "primaryForeground" })
export const PATIENT = person({ skin: "skin1", hair: "hair", clothes: "shirtGreen", shirt: "primaryForeground", bun: true })
export const DOCTOR = person({ skin: "skin2", hair: "hairBrown", clothes: "primaryForeground", shirt: "primary" })
export const RELATIVE = person({ skin: "skin2", hair: "hair", clothes: "studio", shirt: "primaryForeground", bun: true })
/** Made-up people for a list or a schedule. */
export const PEOPLE = {
  rowan: person({ skin: "skin2", hair: "hairBrown", clothes: "studio", shirt: "primaryForeground", bun: true }),
  maya: PATIENT,
  finn: person({ skin: "skin2", hair: "hair", clothes: "shirtGreen", shirt: "primaryForeground" }),
  theo: person({ skin: "skin2", hair: "hairBrown", clothes: "primary", shirt: "primaryForeground" }),
  esme: person({ skin: "skin1", hair: "hair", clothes: "primary", shirt: "primaryForeground" }),
  iris: person({ skin: "skin1", hair: "hairBrown", clothes: "studio", shirt: "primaryForeground", bun: true }),
  noor: person({ skin: "skin2", hair: "hair", clothes: "shirtGreen", shirt: "primaryForeground", bun: true }),
}
