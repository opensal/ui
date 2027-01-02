import { Scene } from "@/components/opensal/patient/scene"
import { CLINIC, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"

export default function Example() {
  return <Scene picture={CLINIC} wide={CLINIC_WIDE} className="h-64 rounded-panel px-5 pt-5 text-foreground"><p className="text-base/5.5">Good morning, Rowan</p><h2 className="text-3xl/9 font-semibold tracking-[-0.4px]">Find a doctor</h2></Scene>
}
