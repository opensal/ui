"use client"
// Pills, or small rounded corners, for one component or a whole app. The web and React Native both read it here.
import * as React from "react"

/** "pill" has round ends, and is what you get if you set nothing. "rounded" has small corners. */
export type Shape = "pill" | "rounded"
const ShapeContext = React.createContext<Shape>("pill")

/** Sets the shape of everything inside it. A component with its own `shape` keeps it. */
export function ShapeProvider({ shape, children }: { shape: Shape; children: React.ReactNode }) {
  return React.createElement(ShapeContext.Provider, { value: shape }, children)
}
/** Whether to draw a pill: the component's own shape, or else the one around it. */
export function usePill(own?: Shape) {
  const around = React.useContext(ShapeContext)
  return (own ?? around) === "pill"
}
