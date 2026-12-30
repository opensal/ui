import { PlusIcon, PrinterIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center items-center gap-2.5">
      <Button>Save note</Button>
      <Button variant="secondary"><Icon icon={PlusIcon} />Add allergy</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Withdraw</Button>
      <Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button>
    </div>
  )
}
