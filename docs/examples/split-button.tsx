import * as React from "react"

import { CopyIcon, FileIcon, PrinterIcon } from "@/components/opensal/shared/icons"
import { SplitButton } from "@/components/opensal/site/split-button"

export default function Example() {
  const [said, setSaid] = React.useState("Nothing yet")
  return (
    <div className="flex flex-col items-center gap-4">
      <SplitButton variant="default" menuLabel="More ways to share" onClick={() => setSaid("Copied")} actions={[{ label: "Copy as plain text", icon: CopyIcon, onSelect: () => setSaid("Copied as plain text") }, { label: "Print", icon: PrinterIcon, onSelect: () => setSaid("Sent to the printer") }, { label: "Save as a file", icon: FileIcon, onSelect: () => setSaid("Saved") }]}>Copy the summary</SplitButton>
      <p role="status" className="text-muted-foreground">{said}</p>
    </div>
  )
}
