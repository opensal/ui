import * as React from "react"
import { CookieChoice } from "@/components/opensal/site/cookie-choice"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  // Your app remembers the answer, and loads its analytics only after a yes.
  const [answer, setAnswer] = React.useState<"yes" | "no">()
  return (
    // The bar is fixed to the window. This box holds it in the example.
    <div className="relative flex h-70 w-full items-start justify-center contain-layout">
      {answer ? <div className="flex flex-col items-center gap-3 pt-10"><p role="status">{answer === "yes" ? "Analytics can start now." : "Nothing is loaded."}</p><Button variant="secondary" onClick={() => setAnswer(undefined)}>Ask again</Button></div>
        : <CookieChoice onChoose={(accepted) => setAnswer(accepted ? "yes" : "no")}>We use analytics to make this site better. Nothing is collected unless you accept. <a href="#privacy" className="font-semibold underline underline-offset-3">Privacy policy</a></CookieChoice>}
    </div>
  )
}
