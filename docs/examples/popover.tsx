import { Status } from "@/components/opensal/clinical/status"
import { InfoIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/opensal/ui/popover"

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>eGFR 48<Icon icon={InfoIcon} /></PopoverTrigger>
      <PopoverContent>
        <div className="flex items-center justify-between"><PopoverTitle>eGFR</PopoverTitle><Status kind="low" /></div>
        <span className="text-muted-foreground">How well the kidneys filter blood.</span>
      </PopoverContent>
    </Popover>
  )
}
