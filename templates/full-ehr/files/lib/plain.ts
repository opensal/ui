/**
 * A long record that a browser sent, such as an insurance profile. It takes only plain values, so nothing else can hide in it,
 * and refuses one that is far too long or deep. Links have to be web addresses. Your source still checks what the values say.
 */
export function plain<T>(v: T, { size = 200_000 } = {}): T {
  let left = size
  const walk = (x: unknown, key: string, deep: number): unknown => {
    if (deep > 8 || (left -= 8) < 0) throw new Error("Bad request")
    if (x === undefined || x === null || typeof x === "boolean") return x
    if (typeof x === "number") { if (!Number.isFinite(x)) throw new Error("Bad request"); return x }
    if (typeof x === "string") { if (x.length > 5000 || (left -= x.length) < 0 || ((key === "href" || key === "front" || key === "back") && x && !/^(https:\/\/|\/(?!\/)|#)/i.test(x))) throw new Error("Bad request"); return x }
    if (Array.isArray(x)) return x.map((y) => walk(y, key, deep + 1))
    if (typeof x !== "object" || Object.getPrototypeOf(x) !== Object.prototype) throw new Error("Bad request")
    return Object.fromEntries(Object.entries(x).map(([k, y]) => { if (k === "__proto__" || k === "constructor" || k === "prototype" || k.length > 60) throw new Error("Bad request"); return [k, walk(y, k, deep + 1)] }))
  }
  const out = walk(v, "", 0); if (typeof out !== "object" || out === null) throw new Error("Bad request"); return out as T
}
