"use client"

import type { Who } from "@/data/work"
import { PersonLine } from "../parts/people"

const ageOf = (born: string) => { const d = new Date(`${born} 12:00 UTC`), n = new Date(); return Number.isNaN(d.getTime()) ? "" : Math.max(0, n.getUTCFullYear() - d.getUTCFullYear() - (n.getUTCMonth() < d.getUTCMonth() || (n.getUTCMonth() === d.getUTCMonth() && n.getUTCDate() < d.getUTCDate()) ? 1 : 0)) }
/** Who a panel is about, so nobody works on the wrong person. */
export const Person = ({ who }: { who: Who }) => <PersonLine person={{ ...who, age: ageOf(who.born) }} />
