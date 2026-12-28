// Anybody can call an action, not only our buttons. These check what came in, and refuse the rest.
export function text(v: unknown, max = 200) { if (typeof v !== "string" || v.length > max) throw new Error("Bad request"); return v.trim() }
export function some(v: unknown, max = 200) { const t = text(v, max); if (!t) throw new Error("Bad request"); return t }
export function yes(v: unknown) { if (typeof v !== "boolean") throw new Error("Bad request"); return v }
export function one<T extends string>(v: unknown, of: readonly T[]): T { if (!of.includes(v as T)) throw new Error("Bad request"); return v as T }
export function many<T extends string>(v: unknown, of: readonly T[]): T[] { if (!Array.isArray(v) || v.length > of.length) throw new Error("Bad request"); return [...new Set(v.map((x) => one(x, of)))] }
export function email(v: unknown) { const t = some(v, 254).toLowerCase(); if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(t)) throw new Error("Bad request"); return t }
