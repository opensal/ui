import { BarsIcon } from "@/components/opensal/shared/app-icons"
import { AllergyIcon, CalendarIcon, LabResultIcon, TelehealthIcon } from "@/components/opensal/shared/icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return <div className="flex gap-4">{[CalendarIcon, AllergyIcon, LabResultIcon, TelehealthIcon, SignatureIcon, BarsIcon].map((icon, i) => <Icon key={i} icon={icon} size={24} />)}</div>
}
