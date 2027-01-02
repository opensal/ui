import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { CLINIC, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"

export default function Example() {
  return <DoneBanner className="max-w-110" picture={CLINIC} wide={CLINIC_WIDE} title="You are booked">We emailed you the details. See you there, Rowan.</DoneBanner>
}
