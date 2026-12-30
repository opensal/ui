import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { ShapeProvider, type Shape } from "@/components/opensal/shared/shape"
import { LookBar } from "@/components/opensal/site/look-bar"
import { Button } from "@/components/opensal/ui/button"

const FACES = [{ id: "figtree", name: "Figtree" }, { id: "hanken-grotesk", name: "Hanken Grotesk" }, { id: "sn-pro", name: "SN Pro" }, { id: "geist", name: "Geist" }]

export default function Example() {
  const [face, setFace] = React.useState("figtree"), [corners, setCorners] = React.useState<Shape>("pill"), [dark, setDark] = React.useState(false)
  return (
    <div data-typeface={face} className={dark ? "dark flex w-full flex-col items-center gap-6 rounded-card bg-background p-8 text-foreground" : "flex w-full flex-col items-center gap-6 rounded-card p-8"}>
      <ShapeProvider shape={corners}><div className="flex items-center gap-3"><Button>Add allergy</Button><Status kind="critical" /></div></ShapeProvider>
      <LookBar faces={FACES} face={face} onFaceChange={setFace} corners={corners} onCornersChange={setCorners} dark={dark} onDarkChange={setDark} />
    </div>
  )
}
