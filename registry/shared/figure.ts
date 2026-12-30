// A small drawing inside a block: what to draw, and the same numbers as a table for anyone who can't see it.
import type { Mark, Reading } from "./chart"

export interface Figure { width: number; height: number; marks: Mark[]; head: string[]; rows: string[][]; /** What to say about each part when someone points at it. */ readings?: Reading[]; /** Where the line that marks a reading starts and ends. */ cross?: [number, number] }
