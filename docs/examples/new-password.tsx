import * as React from "react"
import { NewPassword } from "@/components/opensal/signin/new-password"

export default function Example() {
  const [password, setPassword] = React.useState("a long made-up")
  return <NewPassword value={password} onChange={setPassword} not={["Dr. Test", "dr.test@example.com"]} />
}
