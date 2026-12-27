// The main screens, as wide as they are beside a sidebar. Each one is its docs example. On a narrow window they fill it.
import * as React from "react"

const FILES = import.meta.glob<{ default: () => React.JSX.Element }>("../../docs/examples/*-screen.tsx", { eager: true })
/** The width beside an open sidebar, a folded one, or none. */
const WIDTH: Record<string, number> = {
  "chart-visit": 1184, "chart-story": 1375, "chart-body": 1375, "call-note": 1440, "call-picture": 1440, "call-board": 1440, "call-board-patient": 390, "home-day": 1184, "home-floor": 1375, "home-numbers": 1184,
  "form-build": 1440, "form-paths": 1440, "form-chart": 1440, "fill-page": 390, "fill-scale": 390, "fill-body": 390, "sign-fields": 1440, "sign-paper": 390, "sign-words": 1440, "sign-together": 1375,
}
const full = new URLSearchParams(location.search).has("full")
export const MAIN: Record<string, () => React.JSX.Element> = Object.fromEntries(Object.entries(WIDTH).flatMap(([name, width]) => {
  const Screen = FILES[`../../docs/examples/${name}-screen.tsx`]?.default
  return Screen ? [[name, () => <div data-main="" style={full ? undefined : { width: `min(100vw, ${width}px)` }}><Screen /></div>]] : []
}))
