import * as React from "react"

import { FillBodyScreen } from "@/components/opensal/main/fill-body"

const NOTHING = () => undefined

export default function Example() {
  const [spots, setSpots] = React.useState(["left-shoulder"])
  return <FillBodyScreen question="Where does it hurt?" page={{ at: 5, of: 8 }} value={spots} onValueChange={setSpots} onBack={NOTHING} onNext={NOTHING} />
}
