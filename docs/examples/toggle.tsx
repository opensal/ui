import * as React from "react"
import { Toggle } from "@/components/opensal/ui/toggle"

export default function Example() {
  const [on, setOn] = React.useState(false)
  return <Toggle pressed={on} onPressedChange={setOn}>Show ended medicines</Toggle>
}
