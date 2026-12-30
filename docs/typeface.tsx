import * as React from "react"
import { Status } from "@/components/opensal/clinical/status"
import { Segmented } from "@/components/opensal/ui/segmented"
import { FACES } from "./content"
import { setTypeface } from "./theme"

export type Face = keyof typeof FACES.all
const isFace = (id: string | null | undefined): id is Face => !!id && Object.hasOwn(FACES.all, id)
const now = () => { const id = document.documentElement.dataset.typeface; return isFace(id) ? id : FACES.default as Face }

/** Changes the typeface of the whole site, so every example can be seen in it. */
export function TypefaceSwitch() {
  const [face, setFace] = React.useState<Face>(FACES.default as Face)
  React.useEffect(() => setFace(now()), [])
  return <Segmented aria-label="Typeface" className="max-w-full self-start max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:rounded-card" options={Object.entries(FACES.all).map(([id, f]) => ({ value: id as Face, label: f.name }))} value={face} onValueChange={(id) => { setFace(id); setTypeface(id) }} />
}
/** The same few lines in each typeface: the letters people mix up, a name, a dose and a result. */
export function TypefaceSamples() {
  return <div className="grid gap-3 sm:grid-cols-2">{Object.entries(FACES.all).map(([id, f]) => (
    <section key={id} data-typeface={id} aria-label={f.name} className="flex flex-col gap-3 rounded-card border border-border bg-card p-5">
      <div><h3 className="text-xl/7 font-semibold tracking-[-0.3px]">{f.name}{id === FACES.default && <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground">Default</span>}</h3><p className="text-sm/5 text-muted-foreground">{f.about}.</p></div>
      <p className="text-3xl/10 whitespace-nowrap">Il1 O0 5S 8B</p>
      <div className="flex items-center justify-between gap-3 border-t border-border pt-3"><div><p className="font-semibold">Potassium</p><p className="text-sm/5 text-muted-foreground">Rowan Sample, 7:40 AM</p></div><div className="flex items-center gap-3"><span className="text-lg/6 font-semibold tabular-nums">6.4</span><Status kind="critical" /></div></div>
    </section>
  ))}</div>
}
