import * as React from "react"
import { Status } from "@/components/opensal/clinical/status"
import { ShapeProvider } from "@/components/opensal/shared/shape"
import { Button } from "@/components/opensal/ui/button"
import { Customize, FIRST_LOOK } from "@/components/opensal/ui/customize"

// For a whole app, use the look from useLook(). It puts the look on the page and remembers it.
export default function Example() {
  const [look, setLook] = React.useState(FIRST_LOOK)
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      <div data-theme={look.theme} data-typeface={look.typeface} className={look.dark ? "dark" : "light"}>
        <ShapeProvider shape={look.shape}>
          <div className="flex w-full max-w-72 flex-col gap-3 rounded-card border border-border bg-background p-5 text-foreground">
            <h3 className="text-lg/6 font-semibold">Potassium</h3>
            <p className="flex items-center gap-2.5"><b className="text-2xl/8">6.2</b><span className="text-muted-foreground">mmol/L</span><Status kind="critical" /></p>
            <Button>Review the result</Button><Button variant="secondary">Message Rowan</Button>
          </div>
        </ShapeProvider>
      </div>
      <Customize className="w-77" look={look} onLookChange={setLook} />
    </div>
  )
}
