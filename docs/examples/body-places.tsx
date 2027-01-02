import { BodyPlaces } from "@/components/opensal/patient/body-places"
import { DropletIcon } from "@/components/opensal/shared/app-icons"
import { ImmunizationIcon } from "@/components/opensal/shared/icons"
import type { BodyPlace } from "@/components/opensal/shared/patient"

const open = () => undefined
const places: BodyPlace[] = [
  { id: "heart", at: "heart", label: "Heart", detail: "129 over 82", hue: "rose", onPress: open },
  { id: "blood", at: "blood", label: "Blood", detail: "1 new", icon: DropletIcon, hue: "amber", onPress: open },
  { id: "vaccines", at: "arm", label: "Vaccines", detail: "1 due", icon: ImmunizationIcon, hue: "green", onPress: open },
  { id: "medicines", at: "stomach", label: "Medicines", detail: "2 a day", hue: "blue", onPress: open },
]

export default function Example() {
  return <BodyPlaces className="max-w-110" places={places} />
}
