import * as React from "react"
import { LockScreen, useIdleLock } from "@/components/opensal/signin/lock-screen"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  const [locked, setLocked] = React.useState(false), start = useIdleLock({ minutes: 15, onLock: () => setLocked(true) })
  return (
    <>
      <Button onClick={() => setLocked(true)}>Lock it now</Button>
      <LockScreen open={locked} name="Dr. Test" unsaved="Your note" onPasskey={() => {}} onPassword={(password) => (password === "wrong" ? "That isn’t right." : undefined)} onOpen={() => { start(); setLocked(false) }} />
    </>
  )
}
