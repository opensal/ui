// Places to walk to. The sun turns into a moon in dark mode, because its token does.
import type { Picture } from "./picture"

export const LAKE: Picture = { width: 390, height: 260, layers: [
  { shapes: [
    { r: [0, 0, 390, 260, 0], fill: "sceneSky" },
  ] },
  { move: "sun", shapes: [
    { c: [232, 50, 24], fill: "sceneSun" },
  ] },
  { move: "cloud1", shapes: [
    { d: "M296 112a10.8 10.8 0 0 1 3.6 -20.7a15.3 15.3 0 0 1 28.8 -3.6a11.7 11.7 0 0 1 7.2 24.3z", fill: "primaryForeground", o: 0.9 },
  ] },
  { move: "cloud2", shapes: [
    { d: "M76 60a8.4 8.4 0 0 1 2.8 -16.1a11.9 11.9 0 0 1 22.4 -2.8a9.1 9.1 0 0 1 5.6 18.9z", fill: "primaryForeground", o: 0.9 },
  ] },
  { shapes: [
    { d: "M0 150L60 88L98 118L158 44L214 116L250 86L322 140L390 96V260H0Z", fill: "sceneFar" },
    { d: "M158 44L178 70L164 66L152 78L140 66Z", fill: "primaryForeground" },
    { d: "M0 178C60 140 110 152 160 160S280 130 390 160V260H0Z", fill: "sceneMid" },
    { d: "M0 196C90 180 180 190 390 186V260H0Z", fill: "sceneLake" },
  ] },
  { move: "wave1", shapes: [
    { d: "M120 206H176", stroke: "primaryForeground", w: 2.5, o: 0.6 },
  ] },
  { move: "wave2", shapes: [
    { d: "M210 218H288", stroke: "primaryForeground", w: 2.5, o: 0.6 },
  ] },
  { move: "wave3", shapes: [
    { d: "M150 230H196", stroke: "primaryForeground", w: 2.5, o: 0.6 },
  ] },
  { shapes: [
    { d: "M0 214C50 200 90 216 120 260H0Z", fill: "sceneNear" },
    { d: "M390 200C340 206 306 226 286 260H390Z", fill: "sceneNear" },
    { d: "M26 163.9L43.5 196.3H35.5L49 226H3L16.5 196.3H8.4Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M58 192L71 216H65L75 238H41L51 216H45Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M366 163.6L384.2 197.2H375.8L389.8 228H342.2L356.2 197.2H347.8Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M336 200.3L348.4 223.1H342.6L352.1 244H319.9L329.4 223.1H323.6Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
  ] },
] }

export const WOOD: Picture = { width: 390, height: 260, layers: [
  { shapes: [
    { r: [0, 0, 390, 260, 0], fill: "sceneSky" },
  ] },
  { move: "sun", shapes: [
    { c: [292, 58, 24], fill: "sceneSun" },
  ] },
  { move: "cloud1", shapes: [
    { d: "M90 60a10.8 10.8 0 0 1 3.6 -20.7a15.3 15.3 0 0 1 28.8 -3.6a11.7 11.7 0 0 1 7.2 24.3z", fill: "primaryForeground", o: 0.9 },
  ] },
  { shapes: [
    { d: "M0 142C80 96 150 120 210 128S330 90 390 116V260H0Z", fill: "sceneFar" },
    { d: "M0 170C70 140 160 150 230 164S350 146 390 150V260H0Z", fill: "sceneMid" },
    { d: "M20 144.6L31.7 166.2H26.3L35.3 186H4.7L13.7 166.2H8.3Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M60 143.2L70.4 162.4H65.6L73.6 180H46.4L54.4 162.4H49.6Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M100 138L113 162H107L117 184H83L93 162H87Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M300 138.6L311.7 160.2H306.3L315.3 180H284.7L293.7 160.2H288.3Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M340 135.7L353.6 160.9H347.4L357.9 184H322.1L332.6 160.9H326.4Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M378 140.9L389.1 161.3H383.9L392.4 180H363.6L372.1 161.3H366.9Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M0 186C120 170 260 176 390 184V260H0Z", fill: "sceneNear" },
    { d: "M176 260C182 232 226 226 216 206S176 194 190 180", stroke: "scenePath", w: 16 },
    { d: "M40 174.4L60.8 212.8H51.2L67.2 248H12.8L28.8 212.8H19.2Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M92 196.5L108.2 226.5H100.8L113.2 254H70.8L83.2 226.5H75.8Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M300 185.6L318.2 219.2H309.8L323.8 250H276.2L290.2 219.2H281.8Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
    { d: "M354 167.8L376.1 208.6H365.9L382.9 246H325.1L342.1 208.6H331.9Z", fill: "sceneTree", stroke: "sceneTree", w: 3 },
  ] },
] }

export const HILLS: Picture = { width: 390, height: 260, layers: [
  { shapes: [
    { r: [0, 0, 390, 260, 0], fill: "sceneDawn" },
  ] },
  { move: "sun", shapes: [
    { c: [96, 118, 24], fill: "sceneSun" },
  ] },
  { move: "cloud1", shapes: [
    { d: "M268 112a9 9 0 0 1 3 -17.2a12.8 12.8 0 0 1 24 -3a9.8 9.8 0 0 1 6 20.2z", fill: "primaryForeground", o: 0.9 },
  ] },
  { shapes: [
    { d: "M0 160C60 120 130 130 190 150S320 110 390 140V260H0Z", fill: "sceneMeadow" },
    { d: "M0 196C90 164 170 176 240 188S350 170 390 178V260H0Z", fill: "sceneGrass" },
    { d: "M150 260C170 226 250 214 230 188S262 158 300 150", stroke: "scenePath", w: 10 },
    { d: "M330 143.8L339.1 160.6H334.9L341.9 176H318.1L325.1 160.6H320.9Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
    { d: "M352 140.6L363.7 162.2H358.3L367.3 182H336.7L345.7 162.2H340.3Z", fill: "sceneNear", stroke: "sceneNear", w: 3 },
  ] },
] }
