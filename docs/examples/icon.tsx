import { AllergyIcon, BloodPressureIcon, CapsuleIcon, GlucoseIcon, LabResultIcon, OxygenIcon, PulseIcon, TemperatureIcon } from "@/components/opensal/shared/icons"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-5">
      {[AllergyIcon, BloodPressureIcon, CapsuleIcon, GlucoseIcon, LabResultIcon, OxygenIcon, PulseIcon, TemperatureIcon].map((icon, i) => <Icon key={i} icon={icon} size={28} />)}
    </div>
  )
}
