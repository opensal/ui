// Puts two sets of changes to one text together: yours, and the ones in a new version. Both started from the same original.

/** Which lines of `a` are still in `b`, in order, as pairs of line numbers. Myers' method. */
function common(a, b) {
  let start = 0, ea = a.length, eb = b.length
  const out = []
  while (start < ea && start < eb && a[start] === b[start]) { out.push([start, start]); start++ }
  const tail = []
  while (ea > start && eb > start && a[ea - 1] === b[eb - 1]) tail.push([--ea, --eb])
  const n = ea - start, m = eb - start, max = n + m, steps = []
  let v = new Map([[1, 0]])
  // Past this many changed lines the two are different texts, and comparing them line by line only costs time.
  const LIMIT = 1500
  let found = !max
  search: for (let d = 0; d <= Math.min(max, LIMIT) && max; d++) {
    steps.push(new Map(v))
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1)) ? v.get(k + 1) : v.get(k - 1) + 1, y = x - k
      while (x < n && y < m && a[start + x] === b[start + y]) { x++; y++ }
      v.set(k, x)
      if (x >= n && y >= m) { found = true; break search }
    }
  }
  if (!found) return [...out, ...tail.reverse()]
  const mid = []
  for (let d = steps.length - 1, x = n, y = m; d >= 0 && (x > 0 || y > 0); d--) {
    const was = steps[d], k = x - y, from = k === -d || (k !== d && (was.get(k - 1) ?? -1) < (was.get(k + 1) ?? -1)) ? k + 1 : k - 1, px = was.get(from), py = px - from
    while (x > px && y > py && x > 0 && y > 0) mid.push([start + --x, start + --y])
    x = px; y = py
  }
  return [...out, ...mid.reverse(), ...tail.reverse()]
}

/** `{ text, clashes }`. Where both changed the same lines, both are kept between markers, as Git does, for a person to choose. */
export function merge3(original, yours, theirs, { yourName = "yours", theirName = "new version" } = {}) {
  if (yours === theirs || theirs === original) return { text: yours, clashes: 0 }
  if (yours === original) return { text: theirs, clashes: 0 }
  const o = original.split("\n"), a = yours.split("\n"), b = theirs.split("\n"), inA = new Map(common(o, a)), inB = new Map(common(o, b)), out = []
  let io = 0, ia = 0, ib = 0, clashes = 0
  const same = (p, q) => p.length === q.length && p.every((l, i) => l === q[i])
  const settle = (to, ta, tb) => {
    const wo = o.slice(io, to), wa = a.slice(ia, ta), wb = b.slice(ib, tb)
    if (same(wa, wb) || same(wb, wo)) out.push(...wa)
    else if (same(wa, wo)) out.push(...wb)
    else { clashes++; out.push(`<<<<<<< ${yourName}`, ...wa, "=======", ...wb, `>>>>>>> ${theirName}`) }
    io = to; ia = ta; ib = tb
  }
  for (let i = 0; i < o.length; i++) {
    if (!inA.has(i) || !inB.has(i)) continue
    if (i > io || inA.get(i) > ia || inB.get(i) > ib) settle(i, inA.get(i), inB.get(i))
    out.push(o[i]); io = i + 1; ia = inA.get(i) + 1; ib = inB.get(i) + 1
  }
  settle(o.length, a.length, b.length)
  return { text: out.join("\n"), clashes }
}

const plain = (v) => typeof v === "object" && v !== null && !Array.isArray(v), equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
/** For package.json: value by value. Where both changed one value, yours stays and is named. */
export function mergeJson(original, yours, theirs, at = "") {
  const out = {}, kept = []
  for (const key of new Set([...Object.keys(yours), ...Object.keys(theirs)])) {
    if (key === "__proto__") continue
    const has = (x) => Object.hasOwn(x, key), o = has(original) ? original[key] : undefined, a = has(yours) ? yours[key] : undefined, b = has(theirs) ? theirs[key] : undefined, name = at ? `${at} ${key}` : key
    let v
    if (plain(a) && plain(b)) { const m = mergeJson(plain(o) ? o : {}, a, b, name); v = m.value; kept.push(...m.kept) }
    else if (equal(a, b) || equal(b, o)) v = a
    else if (equal(a, o)) v = b
    else { v = a; kept.push({ name, yours: a, theirs: b }) }
    if (v !== undefined) out[key] = v
  }
  return { value: out, kept }
}
export const hasClash = (text) => /^<{7} [^\n]*\n[\s\S]*?^={7}\n[\s\S]*?^>{7} /m.test(text)
