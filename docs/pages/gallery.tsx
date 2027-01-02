import * as React from "react"
import { SearchIcon } from "@/components/opensal/shared/icons"
import { Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { GROUPS, PHONES, WEB } from "../content"
import { Tile } from "../tile"
import { H2 } from "../ui"

const VIEWS = { all: GROUPS, components: ["Components", "Website parts"], clinical: ["Clinical components", "Billing and insurance", "Sign-in and access", "Daily work", "Patient apps"], charts: ["Charts"], screens: ["Screens", "Specialties", "Health apps"] }
type View = keyof typeof VIEWS
const LABELS: { value: View; label: string }[] = [{ value: "all", label: "All" }, { value: "components", label: "Components" }, { value: "clinical", label: "Clinical" }, { value: "charts", label: "Charts" }, { value: "screens", label: "Screens" }]
/** Every item, by group, with a picture of each. */
export default function Gallery({ kind }: { kind: "web" | "native" }) {
  const [view, setView] = React.useState<View>("all"), [words, setWords] = React.useState(""), list = kind === "web" ? WEB : PHONES
  const found = list.filter((d) => VIEWS[view].includes(d.group) && words.toLowerCase().split(/\s+/).every((w) => `${d.title} ${d.description} ${d.name}`.toLowerCase().includes(w))), groups = GROUPS.filter((g) => found.some((d) => d.group === g))
  return <>
    <div className="flex flex-col justify-between gap-3 pt-2 lg:flex-row lg:items-center">
      <div className="max-w-full overflow-x-auto [scrollbar-width:none]"><Segmented aria-label="Show" className="w-max [&>button]:h-9.5 [&>button]:px-4 [&>button]:text-[15px]" options={LABELS} value={view} onValueChange={setView} /></div>
      <div className="relative lg:w-60"><Icon icon={SearchIcon} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Find a component" placeholder="Find a component" value={words} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWords(e.target.value)} className="h-11 pl-10.5" /></div>
    </div>
    <p role="status" data-private="" className={words ? "text-base/6 text-muted-foreground" : "sr-only"}>{found.length === 0 ? `Nothing here is called “${words}”. Try another word, or search the whole site.` : `${found.length} ${found.length === 1 ? "item" : "items"}`}</p>
    {groups.map((g) => { const docs = found.filter((d) => d.group === g); return <section key={g} className="flex flex-col gap-5"><div className="flex items-baseline gap-2.5"><H2>{g}</H2><span className="text-base/6 text-muted-foreground">{docs.length} {docs.length === 1 ? "item" : "items"}</span></div>{[...new Set(docs.map((d) => d.sub))].map((sub) => <React.Fragment key={sub ?? ""}>{sub && <h3 className="-mb-1 text-[17px]/6 font-semibold text-muted-foreground">{sub}</h3>}<div className="grid gap-x-5.5 gap-y-7 sm:grid-cols-2 md:grid-cols-3">{docs.filter((d) => d.sub === sub).map((d) => <Tile key={d.path} doc={d} heading={sub ? "h4" : "h3"} />)}</div></React.Fragment>)}</section> })}
  </>
}
