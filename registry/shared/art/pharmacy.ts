// What a pharmacy hands over.
import type { Picture } from "./picture"

export const BAG: Picture = { width: 120, height: 120, layers: [
  { shapes: [
    { e: [60, 114, 44, 5], fill: "foreground", o: 0.12 },
  ] },
  { move: "bag", shapes: [
    { d: "M22 34H98L104 104a8 8 0 0 1 -8 8H24a8 8 0 0 1 -8 -8Z", fill: "primaryForeground" },
    { d: "M22 34L30 22H90L98 34Z", fill: "labelLine" },
    { d: "M44 46v-14a16 16 0 0 1 32 0v14", stroke: "navy", w: 5 },
    { c: [60, 78, 18], fill: "amber" },
    { d: "M60 69v18M51 78h18", stroke: "primaryForeground", w: 5.5 },
  ] },
] }
