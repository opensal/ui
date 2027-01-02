import { File, Paths } from "expo-file-system"
import * as Sharing from "expo-sharing"

import { toast } from "@/components/opensal/ui/toast"

/** Writes a file and lets them choose where it goes. The app's own copy is taken away after. */
export async function saveFile(name: string, text: string, type: string) {
  const file = new File(Paths.cache, name)
  try { if (file.exists) file.delete(); file.create(); file.write(text); await Sharing.shareAsync(file.uri, { mimeType: type, dialogTitle: name }) } catch { toast.error("The copy was not made. Try again.") } finally { try { if (file.exists) file.delete() } catch { /* It is in the cache, which the phone empties. */ } }
}
