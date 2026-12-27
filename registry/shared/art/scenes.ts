// Rooms behind the people in a video visit, the body from the front, and the pictures of a consent. Made up.
import type { Picture } from "./picture"

/** A living room, for the patient's side. */
export const HOME_ROOM: Picture = { width: 800, height: 600, layers: [
  { shapes: [
    { r: [0, 0, 800, 600, 0], fill: "roomWall" },
    { r: [70, 60, 210, 250, 14], fill: "roomFrame" },
    { r: [84, 74, 86, 222, 6], fill: "roomSky" },
    { r: [180, 74, 86, 222, 6], fill: "roomSky" },
    { d: "M84 250C120 220 150 240 170 226V296H84ZM180 232C210 214 240 236 266 218V296H180Z", fill: "roomHill" },
    { r: [560, 120, 190, 12, 6], fill: "roomShelf" },
    { r: [580, 62, 18, 58, 4], fill: "roomViolet" },
    { r: [601, 54, 22, 66, 4], fill: "tealSolid" },
    { r: [626, 70, 16, 50, 4], fill: "roomFrame" },
    { c: [696, 98, 22], fill: "roomFrame" },
    { d: "M660 600V470H760V600Z", fill: "roomShelf" },
    { d: "M710 480C690 400 640 380 620 330C680 340 706 390 712 430C716 370 740 320 790 300C790 360 750 400 718 480Z", fill: "roomLeaf" },
    { d: "M0 600V470C0 440 30 430 60 430H560C600 430 620 450 620 480V600Z", fill: "roomSofa" },
  ] },
] }

/** A consulting room, for the clinician's side. */
export const OFFICE: Picture = { width: 800, height: 600, layers: [
  { shapes: [
    { r: [0, 0, 800, 600, 0], fill: "officeWall" },
    { r: [520, 70, 190, 240, 14], fill: "officePaper" },
    { d: "M545 110H685M545 140H660M545 170H685M545 200H640", stroke: "officeWall", w: 10 },
    { r: [60, 180, 200, 12, 6], fill: "roomShelf" },
    { r: [84, 112, 22, 68, 4], fill: "primaryDeep" },
    { r: [110, 124, 18, 56, 4], fill: "roomHill" },
    { c: [190, 150, 26], fill: "roomHill" },
    { r: [176, 168, 28, 12, 0], fill: "roomShelf" },
  ] },
] }

/** A person from the front, as one flat shape. */
export const BODY: Picture = { width: 260, height: 510, layers: [
  { shapes: [
    { e: [130, 46, 24, 30], fill: "bodyFigure" },
    { d: "M130 66V96", fill: "bodyFigure", stroke: "bodyFigure", w: 22 },
    { d: "M100 100C84 102 80 116 84 138C89 168 98 184 98 206C98 228 90 240 87 264L131 268V100Z", fill: "bodyFigure", stroke: "bodyFigure", w: 14 },
    { d: "M86 116C70 148 66 182 60 220L52 262", stroke: "bodyFigure", w: 23 },
    { d: "M51 266L49 280", fill: "bodyFigure", stroke: "bodyFigure", w: 22 },
    { d: "M85 264C78 322 92 348 91 376C89 412 97 440 99 486H117C121 440 125 410 124 376C125 340 129 312 129 262Z", fill: "bodyFigure", stroke: "bodyFigure", w: 7 },
    { d: "M107 494L95 499", fill: "bodyFigure", stroke: "bodyFigure", w: 16 },
    { d: "M100 100C84 102 80 116 84 138C89 168 98 184 98 206C98 228 90 240 87 264L131 268V100Z", fill: "bodyFigure", stroke: "bodyFigure", w: 14, t: "matrix(-1 0 0 1 260 0)" },
    { d: "M86 116C70 148 66 182 60 220L52 262", stroke: "bodyFigure", w: 23, t: "matrix(-1 0 0 1 260 0)" },
    { d: "M51 266L49 280", fill: "bodyFigure", stroke: "bodyFigure", w: 22, t: "matrix(-1 0 0 1 260 0)" },
    { d: "M85 264C78 322 92 348 91 376C89 412 97 440 99 486H117C121 440 125 410 124 376C125 340 129 312 129 262Z", fill: "bodyFigure", stroke: "bodyFigure", w: 7, t: "matrix(-1 0 0 1 260 0)" },
    { d: "M107 494L95 499", fill: "bodyFigure", stroke: "bodyFigure", w: 16, t: "matrix(-1 0 0 1 260 0)" },
  ] },
] }

/** A needle going into the space behind the kneecap. */
export const KNEE: Picture = { width: 360, height: 330, layers: [
  { shapes: [
    { d: "M96 0C92 70 98 118 118 150C132 176 128 220 118 330H214C212 262 222 214 232 176C238 146 240 70 246 0Z", fill: "skin2" },
    { d: "M128 0C126 60 132 96 140 122C150 142 188 142 200 122C210 96 212 60 214 0Z", fill: "primaryForeground" },
    { d: "M146 170C156 154 190 154 200 170C206 196 196 250 194 330H148C148 262 140 210 146 170Z", fill: "primaryForeground" },
    { e: [118, 142, 15, 26], fill: "primaryForeground", t: "rotate(8 118 142)" },
    { d: "M136 140C150 152 192 152 206 138C208 150 206 158 202 164C188 154 156 154 144 166C138 158 136 150 136 140Z", fill: "blue" },
  ] },
  { move: "needle", shapes: [
    { d: "M20 206L128 152", stroke: "mutedForeground", w: 4 },
    { d: "M-34 218L22 190L32 210L-24 238Z", fill: "violet" },
  ] },
] }
