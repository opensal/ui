import { ChevronDownIcon, CopyIcon, EditIcon, TrashIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/opensal/ui/menu"

export default function Example() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Note actions<Icon icon={ChevronDownIcon} /></MenuTrigger>
      <MenuContent aria-label="Note actions" className="w-60">
        <MenuItem icon={EditIcon} shortcut="E">Edit draft</MenuItem>
        <MenuItem icon={CopyIcon}>Copy to new note</MenuItem>
        <MenuSeparator />
        <MenuItem icon={TrashIcon} destructive>Discard draft</MenuItem>
      </MenuContent>
    </Menu>
  )
}
