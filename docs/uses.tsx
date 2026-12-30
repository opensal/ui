import { docAt } from "./content"
import { Tile } from "./tile"
import { H2 } from "./ui"

/** The items a guide is made with, as pictures that lead to their pages. */
export const Uses = ({ names }: { names: string[] }) => <><H2>What it is made from</H2><div className="grid gap-x-5.5 gap-y-7 sm:grid-cols-3">{names.map((n) => <Tile key={n} doc={docAt(`/components/${n}`)!} />)}</div></>
