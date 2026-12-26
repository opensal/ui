// A drawing as data, so the web and React Native can draw the same one. Colors are token names, so it follows the theme.

/** One shape: a path, a circle (x, y, r), an ellipse (x, y, rx, ry) or a rectangle (x, y, width, height, corner). */
export type PictureShape = {
  d?: string
  c?: readonly number[]
  e?: readonly number[]
  r?: readonly number[]
  fill?: string
  stroke?: string
  /** Line width. */
  w?: number
  /** Opacity. */
  o?: number
  /** An SVG transform. */
  t?: string
  dash?: string
}
/** Shapes that move together. A layer without a name stays still. */
export type PictureLayer = { move?: string; shapes: readonly PictureShape[] }
export type Picture = { width: number; height: number; layers: readonly PictureLayer[] }
