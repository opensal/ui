import { Status } from "@/components/opensal/clinical/status"
import { LibraryTile } from "@/components/opensal/site/library-tile"

export default function Example() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <LibraryTile title="Status" href="#status" tone="rose" web phone isNew><div className="flex h-full items-center justify-center"><Status kind="critical" /></div></LibraryTile>
      <LibraryTile title="Status, framed" href="#framed" tone="green" web framed><div className="flex h-full items-center justify-center"><Status kind="normal" /></div></LibraryTile>
    </div>
  )
}
