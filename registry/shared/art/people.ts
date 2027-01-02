// Faces for a clinician and the people they care for. Made up, and nobody in particular.
import type { Picture } from "./picture"

export type PersonLook = { skin: "skin1" | "skin2" | "skin3" | "skin4" | "skin5"; hair: "hair" | "hairBrown" | "hairNight" | "hairChestnut" | "hairFair" | "hairGrey"; clothes: string; shirt: string; /** Hair up in a bun. */ bun?: boolean; /** Hair down to the shoulders. */ long?: boolean; beard?: boolean }

/** Draws a person from the shoulders up. A stand-in for a photo or a video until your app has one. */
export const person = ({ skin, hair, clothes, shirt, bun, long, beard }: PersonLook, ink = "hair"): Picture => ({ width: 120, height: 130, layers: [
  { shapes: [
    ...(bun ? [{ c: [74, 22, 13], fill: hair }] : []),
    ...(long ? [{ d: "M30 56C28 24 44 18 60 18S92 24 90 56V98H30Z", fill: hair }] : []),
    { d: "M6 130C6 102 30 92 60 92S114 102 114 130Z", fill: clothes },
    { d: "M44 92L60 112L76 92Z", fill: shirt },
    { r: [50, 76, 20, 24, 10], fill: skin },
    { e: [60, 56, 25, 28], fill: skin },
    { d: "M34 54C32 28 46 20 62 20S90 32 86 54C80 48 78 40 70 38C58 44 44 42 34 54Z", fill: hair },
    ...(beard ? [{ d: "M37 62C38 82 48 86 60 86S82 82 83 62C78 74 70 72 60 72S42 74 37 62Z", fill: hair }] : []),
  ] },
  { move: "eyes", shapes: [
    { c: [50, 58, 2.8], fill: ink },
    { c: [70, 58, 2.8], fill: ink },
  ] },
  { shapes: [
    { d: beard ? "M52 76c3 4 13 4 16 0" : "M52 70c3 4 13 4 16 0", stroke: beard ? "onSolid" : ink, w: 2.6 },
  ] },
] })

export const CLINICIAN = person({ skin: "skin1", hair: "hair", clothes: "onSolid", shirt: "primary", bun: true })
export const PERSON = person({ skin: "skin2", hair: "hairBrown", clothes: "studio", shirt: "onSolid" })
export const CHILD = person({ skin: "skin2", hair: "hairBrown", clothes: "shirtGreen", shirt: "onSolid" })
export const PATIENT = person({ skin: "skin1", hair: "hair", clothes: "shirtGreen", shirt: "onSolid", bun: true })
export const DOCTOR = person({ skin: "skin2", hair: "hairBrown", clothes: "onSolid", shirt: "primary" })
export const RELATIVE = person({ skin: "skin2", hair: "hair", clothes: "studio", shirt: "onSolid", bun: true })
/** Made-up people for a list or a schedule. */
export const PEOPLE = {
  rowan: person({ skin: "skin2", hair: "hairBrown", clothes: "studio", shirt: "onSolid", bun: true }),
  maya: PATIENT,
  finn: person({ skin: "skin2", hair: "hair", clothes: "shirtGreen", shirt: "onSolid" }),
  theo: person({ skin: "skin2", hair: "hairBrown", clothes: "primary", shirt: "onSolid" }),
  esme: person({ skin: "skin1", hair: "hair", clothes: "primary", shirt: "onSolid" }),
  iris: person({ skin: "skin1", hair: "hairBrown", clothes: "studio", shirt: "onSolid", bun: true }),
  noor: person({ skin: "skin2", hair: "hair", clothes: "shirtGreen", shirt: "onSolid", bun: true }),
}
/** The made-up clinicians of the apps for patients. */
export const CLINICIANS = {
  ada: person({ skin: "skin4", hair: "hairNight", clothes: "onSolid", shirt: "primary", bun: true }, "hairNight"),
  ben: person({ skin: "skin2", hair: "hairChestnut", clothes: "onSolid", shirt: "primary" }, "hairNight"),
  mira: person({ skin: "skin1", hair: "hairNight", clothes: "onSolid", shirt: "violet", long: true }, "hairNight"),
  jonas: person({ skin: "skin1", hair: "hairFair", clothes: "onSolid", shirt: "teal", beard: true }, "hairNight"),
  lena: person({ skin: "skin1", hair: "hairChestnut", clothes: "onSolid", shirt: "primary", long: true }, "hairNight"),
  omar: person({ skin: "skin4", hair: "hairNight", clothes: "onSolid", shirt: "green", beard: true }, "hairNight"),
  priya: person({ skin: "skin2", hair: "hairNight", clothes: "onSolid", shirt: "amber", long: true }, "hairNight"),
  tom: person({ skin: "skin5", hair: "hairNight", clothes: "onSolid", shirt: "primary" }, "hairNight"),
}
/** The made-up people they care for. */
export const FAMILY = {
  rowan: person({ skin: "skin2", hair: "hairChestnut", clothes: "chart3", shirt: "onSolid" }, "hairNight"),
  milo: person({ skin: "skin2", hair: "hairChestnut", clothes: "green", shirt: "onSolid" }, "hairNight"),
  june: person({ skin: "skin2", hair: "hairGrey", clothes: "violet", shirt: "onSolid", bun: true }, "hairNight"),
}
