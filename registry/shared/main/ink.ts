// Drawing with a finger, a pen or a mouse. Points are kept in the pad's own units, so a signature looks the same at any size.
import * as React from "react"

/** The size a pad is drawn at. Show the ink in a box of the same shape. */
export const INK_WIDTH = 960, INK_HEIGHT = 300

/** Puts a point of the page into the pad's units. The pad keeps its shape inside the box, with even room around it. */
export function toInk(x: number, y: number, width: number, height: number, inkWidth = INK_WIDTH, inkHeight = INK_HEIGHT) {
  const k = Math.min(width / inkWidth, height / inkHeight) || 1
  return `${Math.round((x - (width - inkWidth * k) / 2) / k)} ${Math.round((y - (height - inkHeight * k) / 2) / k)}`
}

/** Holds the line while it is being drawn, so a fast hand loses no points between two renders. */
export function useInk(onChange: (path: string) => void, path: string) {
  const line = React.useRef<string | null>(null)
  return {
    down: (point: string) => { line.current = `${path}M${point}L${point}`; onChange(line.current) },
    move: (point: string) => { if (line.current !== null) { line.current += `L${point}`; onChange(line.current) } },
    up: () => { line.current = null },
  }
}
