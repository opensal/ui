// One example alone in a window: `/preview#allergies`, or `/preview?dark#rounded-allergies`.
import * as React from "react"
import { ShapeProvider } from "@/components/opensal/shared/shape"
import { example, WEB } from "./content"
import { Catch } from "./ui"

const read = () => { const [, small, name] = /^#(?:only-)?(rounded-)?(.*)$/.exec(location.hash) ?? []; return { shape: small ? "rounded" as const : "pill" as const, name: name ?? "" } }
export function Preview() {
  const [what, setWhat] = React.useState(read), [Now, setNow] = React.useState<{ name: string; Example: React.ComponentType } | null>(null)
  React.useEffect(() => { const go = () => setWhat(read()); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go) }, [])
  React.useEffect(() => { let live = true; void example(what.name)?.load().then((m) => { if (live) setNow({ name: what.name, Example: m.default }) }); return () => { live = false } }, [what.name])
  // A screen fills the window, a card is as tall as what is in it, and something small sits in the middle at its own size.
  const doc = WEB.find((d) => d.name === what.name), how = !doc?.wide ? "items-center [&>*]:max-w-full" : doc.name.endsWith("-screen") ? "[&>*]:w-full" : "items-start [&>*]:w-full"
  return <main className={`flex min-h-dvh justify-center p-4 text-sm ${how}`}>{Now && <Catch key={Now.name}><ShapeProvider shape={what.shape}><Now.Example /></ShapeProvider></Catch>}</main>
}
