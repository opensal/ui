import { useSafeAreaInsets } from "react-native-safe-area-context"

import { LockScreen } from "@/components/opensal/signin/lock-screen"
import { door } from "@/data"
import { look, useQuick } from "@/lib/face"
import { useMe, useSession } from "@/lib/session"

/** Covers the app after nobody touched it for a while, or when they lock it. What was being written stays under it. */
export function Locked() {
  const { locked, chosen, unsaved, opened, signOut } = useSession(), me = useMe(), quick = useQuick(), { top, bottom } = useSafeAreaInsets()
  return <LockScreen top={top} bottom={bottom} open={locked} chosen={chosen} name={me.name} unsaved={unsaved ?? undefined} quick={quick ?? undefined} onPasskey={quick ? async () => (await look("Open the app again")) ?? door.unlockHere() : undefined} onPassword={door.unlock} onOpen={opened} onSwitch={signOut} />
}
