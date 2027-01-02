// A small clinic on a hill, and the people who go there. Made up, and nobody in particular.
import type { Picture, PictureLayer, PictureShape } from "./picture"
import { person, type PersonLook } from "./people"
import { HILLS, LAKE, WOOD } from "./scenery"

/** The clinic by itself, 124 wide, standing on 0. */
const house = (x: number, y: number, k = 1): PictureShape[] => {
  const t = `translate(${x} ${y}) scale(${k})`
  return [
    { r: [0, -74, 112, 74, 6], fill: "sceneHouse", t }, { r: [-6, -84, 124, 16, 8], fill: "primary", t }, { r: [34, -112, 44, 34, 9], fill: "sceneHouse", t },
    { d: "M56 -84.5C48 -91.5 44 -95.5 44 -99.5C44 -105.5 53 -106.5 56 -100.5C59 -106.5 68 -105.5 68 -99.5C68 -95.5 64 -91.5 56 -84.5Z", fill: "primary", t },
    { r: [44, -42, 24, 42, 5], fill: "primaryDeep", t }, { r: [12, -54, 20, 22, 4], fill: "sceneWindow", t }, { r: [80, -54, 20, 22, 4], fill: "sceneWindow", t },
  ]
}
const isCloud = (l: PictureLayer) => !!l.move?.startsWith("cloud")
const still = (p: Picture) => p.layers.filter((l) => !isCloud(l))

/** Hills in the morning, with the clinic at the end of the path. */
export const CLINIC: Picture = { width: 390, height: 260, layers: [...still(HILLS), { shapes: house(236, 196) }] }

/** Stretches the land to a banner, and keeps the sun, the trees and the path in shape. */
function widen(p: Picture, extra: PictureShape[] = []): Picture {
  const K = 1200 / p.width, move = (s: PictureShape, x: number): PictureShape => ({ ...s, t: `translate(${x} 0)` })
  return { width: 1200, height: p.height, layers: [...p.layers.map((l) => ({ ...l, shapes: l.shapes.flatMap((s) => (s.c || isCloud(l) ? [move(s, 560)] : s.stroke && !s.fill ? [move(s, 440)] : s.stroke ? [0, 330, 810].map((x) => move(s, x)) : [{ ...s, t: `scale(${K} 1)` }])) })), ...(extra.length ? [{ shapes: extra }] : [])] }
}
export const CLINIC_WIDE = widen({ ...HILLS, layers: still(HILLS) }, house(856, 196)), HILLS_WIDE = widen(HILLS), WOOD_WIDE = widen(WOOD), LAKE_WIDE = widen(LAKE)

/** Somebody in the front row, drawn down to the bottom edge. */
const stand = (look: PersonLook, x: number, y: number, k: number): PictureShape[] => {
  const t = `translate(${x} ${y}) scale(${k})`
  return [{ r: [6, 128, 108, 160, 0], fill: look.clothes, t }, ...person(look, "hairNight").layers.flatMap((l) => l.shapes).map((s) => ({ ...s, t }))]
}
/** A family and a doctor in front of the clinic, for the first page of an app. The words go under it. */
export const WELCOME: Picture = { width: 390, height: 520, layers: [
  { shapes: [{ r: [0, 0, 390, 520, 0], fill: "sceneDawn" }] },
  ...still(HILLS).slice(1).map((l) => ({ shapes: l.shapes.map((s) => ({ ...s, t: "translate(-30 70) scale(1.2)" })) })),
  { shapes: [{ r: [0, 370, 390, 150, 0], fill: "sceneGrass" }, ...house(143, 317, 1.15)] },
  { shapes: stand({ skin: "skin2", hair: "hairGrey", clothes: "violet", shirt: "onSolid", bun: true }, -6, 318, 1.15) },
  { shapes: stand({ skin: "skin4", hair: "hairNight", clothes: "onSolid", shirt: "primary", bun: true }, 238, 262, 1.35) },
  { shapes: stand({ skin: "skin2", hair: "hairChestnut", clothes: "chart3", shirt: "onSolid" }, 92, 284, 1.45) },
  { shapes: stand({ skin: "skin2", hair: "hairChestnut", clothes: "green", shirt: "onSolid" }, 196, 372, 1.12) },
] }

/** A tablet and a capsule, as the medicines of a day. */
export const TABLET: Picture = { width: 60, height: 60, layers: [{ shapes: [{ c: [30, 32, 21], fill: "blue" }, { c: [30, 28, 21], fill: "blueSoft" }, { d: "M16 28H44", stroke: "blue", w: 3 }] }] }
export const CAPSULE: Picture = { width: 60, height: 60, layers: [{ shapes: [{ r: [6, 19, 48, 22, 11], fill: "sunshine", t: "rotate(-40 30 30)" }, { d: "M30 19H43A11 11 0 0 1 43 41H30Z", fill: "bottle", t: "rotate(-40 30 30)" }] }] }
