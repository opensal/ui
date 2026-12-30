// One docs example in the middle of the page, the way a page that centers its content holds it: ?board=one&name=day-plan
import * as React from "react"

const examples = import.meta.glob<{ default: React.ComponentType }>("../../docs/examples/*.tsx")
export function One() {
  const name = new URLSearchParams(location.search).get("name") ?? "", [Example] = React.useState(() => React.lazy(examples[`../../docs/examples/${name}.tsx`]))
  return <main data-spec={name} className="flex min-h-svh items-center justify-center p-4 text-sm"><React.Suspense><Example /></React.Suspense></main>
}
