import * as React from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { ConfirmIdentity } from "@/components/opensal/signin/confirm-identity"
import { door } from "@/data"
import { Refused } from "@/data/source"
import { look, useQuick } from "./face"

/** Does something only this person may do. When your server asks for a fresh proof, it asks them, and then does it. Put `sheet` on the screen. */
export function useProof() {
  const [asking, setAsking] = React.useState<{ what: string; done: (ok: boolean) => void } | null>(null), quick = useQuick(), { bottom } = useSafeAreaInsets()
  const withProof = async <T,>(what: string, work: () => Promise<T>): Promise<T | null> => {
    try { return await work() } catch (e) { if (!(e instanceof Refused) || e.why !== "NEEDS_PROOF") throw e }
    if (!(await new Promise<boolean>((done) => setAsking({ what, done })))) return null
    return work()
  }
  const close = (ok: boolean) => { asking?.done(ok); setAsking(null) }
  const sheet = <ConfirmIdentity open={!!asking} bottom={bottom} onClose={() => close(false)} what={asking?.what ?? ""} note="You won’t be asked again for 10 minutes." quick={quick ?? undefined} onPasskey={quick ? async () => (await look("Show that it is you")) ?? door.proveHere() : undefined} onCode={door.prove} onConfirmed={() => close(true)} />
  return { withProof, sheet }
}
