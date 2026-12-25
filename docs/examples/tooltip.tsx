import { PrinterIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Tooltip } from "@/components/opensal/ui/tooltip"

export default function Example() {
  return (
    <Tooltip content="Print chart">
      <Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button>
    </Tooltip>
  )
}
