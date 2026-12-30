import * as React from "react"
import { CodeInput } from "@/components/opensal/signin/code-input"

export default function Example() {
  const [code, setCode] = React.useState("402")
  return <CodeInput value={code} onChange={setCode} />
}
