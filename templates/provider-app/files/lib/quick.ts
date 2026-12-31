import * as Local from "expo-local-authentication"
import * as React from "react"
import { Platform } from "react-native"

import { door } from "@/data"

const { AuthenticationType: T, SecurityLevel } = Local
/** What this phone calls it, or null when it can't check a face, a finger or a code. A browser gets null too, unless you are trying things out. */
export function useQuick() {
  const [quick, setQuick] = React.useState<string | null>(null)
  React.useEffect(() => {
    let live = true
    if (Platform.OS === "web") { if (__DEV__ || process.env.EXPO_PUBLIC_SAMPLE === "yes") setQuick("Face ID"); return }
    void Promise.all([Local.getEnrolledLevelAsync(), Local.supportedAuthenticationTypesAsync(), door.quick?.() ?? true]).then(([level, types, ready]) => {
      if (!live || !ready || level === SecurityLevel.NONE) return
      const ios = Platform.OS === "ios", weak = level === SecurityLevel.SECRET
      setQuick(weak ? "the code of this phone" : types.includes(T.FACIAL_RECOGNITION) ? (ios ? "Face ID" : "my face") : ios ? "Touch ID" : "my fingerprint")
    }).catch(() => undefined)
    return () => { live = false }
  }, [])
  return quick
}
