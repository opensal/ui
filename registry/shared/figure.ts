// A small drawing inside a block: what to draw, and the same numbers as a table for anyone who can't see it.
import type { Mark } from "./chart"

export interface Figure { width: number; height: number; marks: Mark[]; head: string[]; rows: string[][] }
