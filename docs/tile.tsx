import { SmartphoneIcon } from "@/components/opensal/shared/app-icons"
import { CodeIcon } from "@/components/opensal/shared/main-icons"
import { LibraryTile } from "@/components/opensal/site/library-tile"
import { Icon } from "@/components/opensal/ui/icon"
import { Both } from "./both"
import type { Doc } from "./content"

const TONES = ["blue", "rose", "teal", "green", "amber", "violet"] as const, PLAIN = new Set(["Components", "Charts", "Data and agents", "Website parts"]), DATA = new Set(["Data and agents"])
export const toneOf = (doc: Doc) => (PLAIN.has(doc.group) ? "plain" as const : TONES[[...doc.name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length])
/** An item in the gallery, with a picture of the real thing. */
export function Tile({ doc, heading = "h3" }: { doc: Doc; heading?: "h3" | "h4" }) {
  const shot = doc.kind === "native" ? doc.screens?.[0].picture ?? doc.phone : undefined, web = doc.kind === "web" ? doc.name : doc.twin?.split("/").pop()
  return (
    <LibraryTile title={doc.title} href={doc.path} tone={toneOf(doc)} web={doc.kind === "web"} phone={doc.kind === "native" || !!doc.twin} isNew={doc.isNew} heading={heading}>
      {shot ? <Both src={(t) => `phones/${shot}-${t}.webp`} alt="" width={780} height={1688} className="absolute top-6 left-1/2 h-auto w-40 -translate-x-1/2 rounded-t-[22px] border-4 border-b-0 border-device" />
        : DATA.has(doc.group) || !web ? <div className="flex h-full items-center justify-center text-muted-foreground"><Icon icon={doc.kind === "native" && !DATA.has(doc.group) ? SmartphoneIcon : CodeIcon} size={44} /></div>
        // The same size on every screen, in the middle. A wide tile on a phone gets more room around it, never a bigger picture.
          : <div className="absolute inset-0 flex items-center justify-center"><Both src={(t) => `tiles/${web}-${t}.webp`} alt="" width={640} height={488} className="h-auto w-full max-w-63" /></div>}
    </LibraryTile>
  )
}
