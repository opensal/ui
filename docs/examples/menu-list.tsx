import { MenuList } from "@/components/opensal/staff/menu-list"
import { CapsuleIcon, EditIcon, LabResultIcon } from "@/components/opensal/shared/icons"

export default function Example() {
  return (
    <MenuList
      title="Needs you"
      count={3}
      items={[
        { id: "k", title: "Potassium 6.2, Rowan Sample", detail: "From the lab, 9:10 AM", icon: LabResultIcon, hue: "rose", status: { kind: "critical" }, onPress: () => undefined },
        { id: "refill", title: "Refill for Ada Example", detail: "Metformin 500 mg", icon: CapsuleIcon, hue: "teal", onPress: () => undefined },
        { id: "notes", title: "2 notes to sign", detail: "Oldest from yesterday", icon: EditIcon, hue: "amber", onPress: () => undefined },
      ]}
    />
  )
}
