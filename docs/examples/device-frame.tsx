import { Status } from "@/components/opensal/clinical/status"
import { DeviceFrame } from "@/components/opensal/site/device-frame"

const screen = <div className="flex h-full flex-col gap-3 p-6 pt-10 text-sm"><b className="text-lg font-semibold">Potassium</b><span className="text-3xl font-semibold">6.2</span><span><Status kind="critical" /></span></div>

export default function Example() {
  return (
    <div className="flex w-full flex-wrap items-end justify-center gap-6">
      <DeviceFrame className="h-90 w-44">{screen}</DeviceFrame>
      <DeviceFrame kind="tablet" className="h-90 w-68">{screen}</DeviceFrame>
      <DeviceFrame kind="browser" address="your-clinic.example" className="h-60 w-80">{screen}</DeviceFrame>
    </div>
  )
}
