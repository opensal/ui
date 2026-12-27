/** A small line for a tile or a list: where each value sits in a box of this size. `from` and `to` set the ends of the scale. */
export function trendPoints(values: readonly number[], width: number, height: number, { inset = 6, from = Math.min(...values), to = Math.max(...values) }: { inset?: number; from?: number; to?: number } = {}) {
  const wide = width - inset * 2, tall = height - inset * 2
  return values.map((v, i) => [inset + (values.length > 1 ? (i * wide) / (values.length - 1) : wide), height - inset - ((v - from) / (to - from || 1)) * tall] as const)
}
export const linePath = (points: readonly (readonly [number, number])[]) => `M${points.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}`
