// Moss, a pebble with a sprout. It grows a leaf for each small thing done, and it never wilts.
import type { Picture } from "./picture"

export const PEBBLE: Picture = { width: 192, height: 168, layers: [
  { shapes: [
    { e: [98, 156, 70, 8], fill: "foreground", o: 0.12 },
    { d: "M96 50C96 34 97 24 96 10", stroke: "moss", w: 5 },
  ] },
  { move: "leaf1", shapes: [
    { d: "M96 40C92 28 78 22 66 26C70 38 84 44 96 40Z", fill: "moss" },
  ] },
  { move: "leaf2", shapes: [
    { d: "M96 34C100 20 116 14 128 18C124 32 110 38 96 34Z", fill: "leaf" },
  ] },
  { move: "leaf3", shapes: [
    { d: "M96 22C90 10 78 4 68 6C70 18 84 26 96 22Z", fill: "moss" },
  ] },
  { move: "leaf4", shapes: [
    { c: [105, 6, 7], fill: "roseSoft" },
    { c: [98.8, 14.6, 7], fill: "roseSoft" },
    { c: [88.7, 11.3, 7], fill: "roseSoft" },
    { c: [88.7, 0.7, 7], fill: "roseSoft" },
    { c: [98.8, -2.6, 7], fill: "roseSoft" },
    { c: [96, 6, 6], fill: "sunshine" },
  ] },
  { shapes: [
    { d: "M58 154C36 154 22 138 22 114C22 78 52 46 96 46C142 46 174 78 174 116C174 140 158 154 136 154Z", fill: "pebble" },
    { d: "M44 74C56 56 76 46 96 46C120 46 140 55 153 70C146 80 138 70 130 76C122 83 116 72 106 76C96 80 92 70 82 76C72 82 66 72 58 78C52 82 46 80 44 74Z", fill: "moss" },
    { c: [46, 126, 5], fill: "pebbleSpot" },
    { c: [150, 134, 7], fill: "pebbleSpot" },
    { c: [138, 144, 3], fill: "pebbleSpot" },
    { e: [64, 112, 9, 6], fill: "pebbleCheek", o: 0.75 },
    { e: [132, 112, 9, 6], fill: "pebbleCheek", o: 0.75 },
  ] },
  { move: "eyes", shapes: [
    { e: [80, 98, 6, 7.5], fill: "pebbleEye" },
    { e: [116, 98, 6, 7.5], fill: "pebbleEye" },
    { c: [82, 95, 2], fill: "primaryForeground" },
    { c: [118, 95, 2], fill: "primaryForeground" },
  ] },
  { shapes: [
    { d: "M88 113c4 5 16 5 20 0", stroke: "pebbleEye", w: 4 },
  ] },
] }

export const PEBBLE_ASLEEP: Picture = { width: 192, height: 168, layers: [
  { shapes: [
    { e: [98, 156, 70, 8], fill: "foreground", o: 0.12 },
    { d: "M96 50C96 34 97 24 96 10", stroke: "moss", w: 5 },
  ] },
  { move: "leaf1", shapes: [
    { d: "M96 40C92 28 78 22 66 26C70 38 84 44 96 40Z", fill: "moss" },
  ] },
  { move: "leaf2", shapes: [
    { d: "M96 34C100 20 116 14 128 18C124 32 110 38 96 34Z", fill: "leaf" },
  ] },
  { move: "leaf3", shapes: [
    { d: "M96 22C90 10 78 4 68 6C70 18 84 26 96 22Z", fill: "moss" },
  ] },
  { move: "leaf4", shapes: [
    { c: [105, 6, 7], fill: "roseSoft" },
    { c: [98.8, 14.6, 7], fill: "roseSoft" },
    { c: [88.7, 11.3, 7], fill: "roseSoft" },
    { c: [88.7, 0.7, 7], fill: "roseSoft" },
    { c: [98.8, -2.6, 7], fill: "roseSoft" },
    { c: [96, 6, 6], fill: "sunshine" },
  ] },
  { shapes: [
    { d: "M58 154C36 154 22 138 22 114C22 78 52 46 96 46C142 46 174 78 174 116C174 140 158 154 136 154Z", fill: "pebble" },
    { d: "M44 74C56 56 76 46 96 46C120 46 140 55 153 70C146 80 138 70 130 76C122 83 116 72 106 76C96 80 92 70 82 76C72 82 66 72 58 78C52 82 46 80 44 74Z", fill: "moss" },
    { c: [46, 126, 5], fill: "pebbleSpot" },
    { c: [150, 134, 7], fill: "pebbleSpot" },
    { c: [138, 144, 3], fill: "pebbleSpot" },
    { e: [64, 112, 9, 6], fill: "pebbleCheek", o: 0.75 },
    { e: [132, 112, 9, 6], fill: "pebbleCheek", o: 0.75 },
    { d: "M72 99c4 5 12 5 16 0M108 99c4 5 12 5 16 0", stroke: "pebbleEye", w: 4 },
    { d: "M88 113c4 5 16 5 20 0", stroke: "pebbleEye", w: 4 },
  ] },
] }
