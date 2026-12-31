import * as Local from "expo-local-authentication"
import { Platform } from "react-native"

import type { Said } from "@/components/opensal/shared/staff-sign-in"

/** Asks the phone to check that it is them. The phone never tells us anything about the face or the finger. */
export async function look(why: string): Promise<Said> {
  if (Platform.OS === "web") return undefined
  const r = await Local.authenticateAsync({ promptMessage: why, cancelLabel: "Cancel", biometricsSecurityLevel: "strong" })
  return r.success ? undefined : r.error === "user_cancel" || r.error === "system_cancel" || r.error === "app_cancel" ? "Nothing was opened." : "The phone couldn’t tell it was you. Try again, or use your password."
}
