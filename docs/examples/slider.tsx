import * as React from "react"
import { Slider } from "@/components/opensal/ui/slider"

export default function Example() {
  const [pain, setPain] = React.useState(4)
  return (
    <div className="flex w-72 flex-col gap-2">
      <div className="flex justify-between"><b className="font-semibold">Pain score</b><span>{pain} of 10</span></div>
      <Slider aria-label="Pain score" min={0} max={10} step={1} ticks={1} value={pain} onValueChange={setPain} />
    </div>
  )
}
