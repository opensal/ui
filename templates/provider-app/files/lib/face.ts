import * as Local from "expo-local-authentication"
import * as React from "react"
import { Platform } from "react-native"

import type { Said } from "@/components/opensal/shared/staff-sign-in"

const { AuthenticationType: T, SecurityLevel } = Local
/** What this phone calls it, or null when it can't check a face, a finger or a code. A browser gets null too, unless you are trying things out. */
export function useQuick() {
  const [quick, setQuick] = React.useState<string | null>(null)
  React.useEffect(() => {
    let live = true
    if (Platform.OS === "web") { if (__DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes") setQuick("Face ID"); return }
    void Promise.all([Local.getEnrolledLevelAsync(), Local.supportedAuthenticationTypesAsync()]).then(([level, types]) => {
      if (!live || level === SecurityLevel.NONE) return
      const ios = Platform.OS === "ios", weak = level === SecurityLevel.SECRET
      setQuick(weak ? "the code of this phone" : types.includes(T.FACIAL_RECOGNITION) ? (ios ? "Face ID" : "my face") : ios ? "Touch ID" : "my fingerprint")
    }).catch(() => undefined)
    return () => { live = false }
  }, [])
  return quick
}
/** Asks the phone to check that it is them. The phone never tells us anything about the face or the finger. */
export async function look(why: string): Promise<Said> {
  if (Platform.OS === "web") return undefined
  const r = await Local.authenticateAsync({ promptMessage: why, cancelLabel: "Cancel", biometricsSecurityLevel: "strong" })
  return r.success ? undefined : r.error === "user_cancel" || r.error === "system_cancel" || r.error === "app_cancel" ? "Nothing was opened." : "The phone couldn’t tell it was you. Try again, or use your password."
}
