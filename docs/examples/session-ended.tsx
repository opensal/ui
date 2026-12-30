import * as React from "react"
import { SessionEnded } from "@/components/opensal/signin/session-ended"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  const [open, setOpen] = React.useState(false)
  return <><Button onClick={() => setOpen(true)}>End the session</Button><SessionEnded open={open} place="City Hospital" minutes={30} unsaved="Your note" onSignIn={() => setOpen(false)} onLeave={() => setOpen(false)} /></>
}
