// Faces for a clinician and the people they care for. Made up, and nobody in particular.
import type { Picture } from "./picture"

export const CLINICIAN: Picture = { width: 120, height: 130, layers: [
  { shapes: [
    { c: [74, 22, 13], fill: "hair" },
    { d: "M6 130C6 102 30 92 60 92S114 102 114 130Z", fill: "primaryForeground" },
    { d: "M44 92L60 112L76 92Z", fill: "primary" },
    { r: [50, 76, 20, 24, 10], fill: "skin1" },
    { e: [60, 56, 25, 28], fill: "skin1" },
    { d: "M34 54C32 28 46 20 62 20S90 32 86 54C80 48 78 40 70 38C58 44 44 42 34 54Z", fill: "hair" },
  ] },
  { move: "eyes", shapes: [
    { c: [50, 58, 2.8], fill: "hair" },
    { c: [70, 58, 2.8], fill: "hair" },
  ] },
  { shapes: [
    { d: "M52 70c3 4 13 4 16 0", stroke: "hair", w: 2.6 },
  ] },
] }

export const PERSON: Picture = { width: 120, height: 130, layers: [
  { shapes: [
    { d: "M6 130C6 102 30 92 60 92S114 102 114 130Z", fill: "studio" },
    { d: "M44 92L60 112L76 92Z", fill: "primaryForeground" },
    { r: [50, 76, 20, 24, 10], fill: "skin2" },
    { e: [60, 56, 25, 28], fill: "skin2" },
    { d: "M34 54C32 28 46 20 62 20S90 32 86 54C80 48 78 40 70 38C58 44 44 42 34 54Z", fill: "hairBrown" },
  ] },
  { move: "eyes", shapes: [
    { c: [50, 58, 2.8], fill: "hair" },
    { c: [70, 58, 2.8], fill: "hair" },
  ] },
  { shapes: [
    { d: "M52 70c3 4 13 4 16 0", stroke: "hair", w: 2.6 },
  ] },
] }

export const CHILD: Picture = { width: 120, height: 130, layers: [
  { shapes: [
    { d: "M6 130C6 102 30 92 60 92S114 102 114 130Z", fill: "shirtGreen" },
    { d: "M44 92L60 112L76 92Z", fill: "primaryForeground" },
    { r: [50, 76, 20, 24, 10], fill: "skin2" },
    { e: [60, 56, 25, 28], fill: "skin2" },
    { d: "M34 54C32 28 46 20 62 20S90 32 86 54C80 48 78 40 70 38C58 44 44 42 34 54Z", fill: "hairBrown" },
  ] },
  { move: "eyes", shapes: [
    { c: [50, 58, 2.8], fill: "hair" },
    { c: [70, 58, 2.8], fill: "hair" },
  ] },
  { shapes: [
    { d: "M52 70c3 4 13 4 16 0", stroke: "hair", w: 2.6 },
  ] },
] }
