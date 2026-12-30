"use client"

import * as React from "react"
import { Segmented } from "@/components/opensal/ui/segmented"

type Mode = "system" | "light" | "dark"
const DARK = "(prefers-color-scheme: dark)"
function apply(mode: Mode) {
  const dark = mode === "dark" || (mode === "system" && matchMedia(DARK).matches)
  document.documentElement.classList.toggle("dark", dark)
}

/** Light, dark, or the same as the device. The choice stays on this device. */
export function ColorMode() {
  const [mode, setMode] = React.useState<Mode | null>(null)
  React.useEffect(() => {
    const kept = localStorage.getItem("mode")
    setMode(kept === "light" || kept === "dark" ? kept : "system")
  }, [])
  React.useEffect(() => {
    if (!mode) return
    const media = matchMedia(DARK), follow = () => apply(mode)
    follow()
    localStorage.setItem("mode", mode)
    media.addEventListener("change", follow)
    return () => media.removeEventListener("change", follow)
  }, [mode])
  return (
    <Segmented
      aria-label="Colors"
      value={mode}
      onValueChange={setMode}
      options={[
        { value: "system", label: "Same as device" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
    />
  )
}
