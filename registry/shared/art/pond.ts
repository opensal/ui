// A pond seen from above. The fish and the ripples are drawn by the Pond part, because they swim and spread.
import type { Picture } from "./picture"

export const POND: Picture = { width: 390, height: 330, layers: [
  { shapes: [
    { r: [0, 0, 390, 330, 0], fill: "pond" },
    { e: [195, 180, 180, 130], fill: "pondLight", o: 0.55 },
  ] },
  { move: "pad1", shapes: [
    { d: "M46 136L76 130.6A30 18.6 0 1 1 67.6 122.8Z", fill: "lily" },
  ] },
  { move: "pad2", shapes: [
    { e: [33, 127, 8, 5], fill: "roseSoft", t: "rotate(180 33.0 127.0)" },
    { e: [34.7, 124.1, 8, 5], fill: "roseSoft", t: "rotate(216 34.7 124.1)" },
    { e: [39.2, 122.2, 8, 5], fill: "roseSoft", t: "rotate(252 39.2 122.2)" },
    { e: [44.8, 122.2, 8, 5], fill: "roseSoft", t: "rotate(288 44.8 122.2)" },
    { e: [49.3, 124.1, 8, 5], fill: "roseSoft", t: "rotate(324 49.3 124.1)" },
    { e: [51, 127, 8, 5], fill: "roseSoft", t: "rotate(360 51.0 127.0)" },
    { c: [42, 127, 4], fill: "gold" },
  ] },
  { move: "pad3", shapes: [
    { d: "M324 70L352 65A28 17.4 0 1 1 344.2 57.7Z", fill: "lily" },
  ] },
  { move: "pad4", shapes: [
    { d: "M338 214L378 206.8A40 24.8 0 1 1 366.8 196.4Z", fill: "lily" },
  ] },
  { move: "pad5", shapes: [
    { e: [325, 205, 8, 5], fill: "roseSoft", t: "rotate(180 325.0 205.0)" },
    { e: [326.7, 202.1, 8, 5], fill: "roseSoft", t: "rotate(216 326.7 202.1)" },
    { e: [331.2, 200.2, 8, 5], fill: "roseSoft", t: "rotate(252 331.2 200.2)" },
    { e: [336.8, 200.2, 8, 5], fill: "roseSoft", t: "rotate(288 336.8 200.2)" },
    { e: [341.3, 202.1, 8, 5], fill: "roseSoft", t: "rotate(324 341.3 202.1)" },
    { e: [343, 205, 8, 5], fill: "roseSoft", t: "rotate(360 343.0 205.0)" },
    { c: [334, 205, 4], fill: "gold" },
  ] },
  { move: "pad6", shapes: [
    { d: "M40 250L70 244.6A30 18.6 0 1 1 61.6 236.8Z", fill: "lily" },
  ] },
  { move: "pad7", shapes: [
    { d: "M292 268L314 264A22 13.6 0 1 1 307.8 258.3Z", fill: "lily" },
  ] },
] }

export const KOI: Picture = { width: 80, height: 40, layers: [
  { move: "tail", shapes: [
    { d: "M-22 0C-34 -9 -38 -8 -40 -11C-37 0 -37 0 -40 11C-38 8 -34 9 -22 0Z", fill: "koi", o: 0.85, t: "translate(46 20)" },
  ] },
  { shapes: [
    { d: "M26 0C22 -10 4 -12 -24 0C4 12 22 10 26 0Z", fill: "koi", t: "translate(46 20)" },
    { d: "M10 -7C2 -9 -4 -7 -8 -3C-2 1 6 0 10 -7Z", fill: "koiWhite", t: "translate(46 20)" },
    { d: "M4 8l-6 8l12 -6zM4 -8l-6 -8l12 6z", fill: "koi", o: 0.8, t: "translate(46 20)" },
  ] },
] }

export const KOI_WHITE: Picture = { width: 80, height: 40, layers: [
  { move: "tail", shapes: [
    { d: "M-22 0C-34 -9 -38 -8 -40 -11C-37 0 -37 0 -40 11C-38 8 -34 9 -22 0Z", fill: "koiWhite", o: 0.85, t: "translate(46 20)" },
  ] },
  { shapes: [
    { d: "M26 0C22 -10 4 -12 -24 0C4 12 22 10 26 0Z", fill: "koiWhite", t: "translate(46 20)" },
    { d: "M10 -7C2 -9 -4 -7 -8 -3C-2 1 6 0 10 -7Z", fill: "koi", t: "translate(46 20)" },
    { d: "M4 8l-6 8l12 -6zM4 -8l-6 -8l12 6z", fill: "koiWhite", o: 0.8, t: "translate(46 20)" },
  ] },
] }
