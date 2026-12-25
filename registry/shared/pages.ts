/** The page numbers to show, with null where some are left out: 1 2 3 … 9. */
export function pageRange(page: number, count: number, around = 1): (number | null)[] {
  const keep = new Set([1, count, ...Array.from({ length: around * 2 + 1 }, (_, i) => page - around + i)].filter((n) => n >= 1 && n <= count))
  const sorted = [...keep].sort((a, b) => a - b), out: (number | null)[] = []
  sorted.forEach((n, i) => {
    const gap = n - (sorted[i - 1] ?? n)
    if (gap === 2) out.push(n - 1)
    else if (gap > 2) out.push(null)
    out.push(n)
  })
  return out
}
