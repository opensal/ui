// Anybody can call an action, not only our buttons. These check what came in, and refuse the rest.
export function text(v: unknown, max = 200) { if (typeof v !== "string" || v.length > max) throw new Error("Bad request"); return v.trim() }
export function some(v: unknown, max = 200) { const t = text(v, max); if (!t) throw new Error("Bad request"); return t }
export function yes(v: unknown) { if (typeof v !== "boolean") throw new Error("Bad request"); return v }
export function one<T extends string>(v: unknown, of: readonly T[]): T { if (!of.includes(v as T)) throw new Error("Bad request"); return v as T }
export function many<T extends string>(v: unknown, of: readonly T[]): T[] { if (!Array.isArray(v) || v.length > of.length) throw new Error("Bad request"); return [...new Set(v.map((x) => one(x, of)))] }
export function email(v: unknown) { const t = some(v, 254).toLowerCase(); if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(t)) throw new Error("Bad request"); return t }

/** Checks an object against a list of its fields. Anything that isn't in the list is left out. */
type Rule = "text" | "words" | "some" | "yes"
export function fields<R extends Record<string, Rule>>(v: unknown, rules: R) {
  if (typeof v !== "object" || v === null) throw new Error("Bad request")
  const from = v as Record<string, unknown>
  return Object.fromEntries(Object.entries(rules).map(([k, r]) => [k, r === "yes" ? yes(from[k]) : r === "some" ? some(from[k], 300) : text(from[k], r === "words" ? 20000 : 300)])) as { [K in keyof R]: R[K] extends "yes" ? boolean : string }
}
/** A day, such as 2026-12-28. */
export function date(v: unknown) { const t = text(v, 10), d = new Date(`${t}T12:00:00Z`); if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== t) throw new Error("Bad request"); return t }
/** A time of the day, in minutes after midnight. */
export function minutes(v: unknown) { if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v >= 1440) throw new Error("Bad request"); return v }
/** An amount of money, in whole cents. */
export function cents(v: unknown, least = 0) { if (typeof v !== "number" || !Number.isInteger(v) || v < least || v > 100_000_000) throw new Error("Bad request"); return v }
export function number(v: unknown, least: number, most: number, whole = false) { if (typeof v !== "number" || !Number.isFinite(v) || v < least || v > most || (whole && !Number.isInteger(v))) throw new Error("Bad request"); return v }
