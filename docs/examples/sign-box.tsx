import * as React from "react"

import { SignBox } from "@/components/opensal/patient/sign-box"
import { NOT_SIGNED, signingProblem } from "@/components/opensal/shared/patient"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  const [value, setValue] = React.useState(NOT_SIGNED), [said, setSaid] = React.useState("")
  return (
    <form className="flex w-full max-w-110 flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setSaid(signingProblem(value, "Rowan Sample") ?? "Signed. Your server keeps it now.") }}>
      <SignBox value={value} onValueChange={(v) => { setValue(v); setSaid("") }} />
      {said && <p role="status" className="font-medium">{said}</p>}
      <Button personOnly size="lg" type="submit">Sign</Button>
    </form>
  )
}
