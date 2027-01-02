import * as DocumentPicker from "expo-document-picker"
import * as ImagePicker from "expo-image-picker"
import { Platform } from "react-native"

export type From = "camera" | "photos" | "files"
/** The name of what they chose, "closed" when they changed their mind, or "refused" when the phone said no. Upload the file itself here, to your own server. */
export async function pickFile(from: From): Promise<{ name: string } | "closed" | "refused"> {
  try {
    if (from === "files") { const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"], copyToCacheDirectory: false }); return r.canceled ? "closed" : { name: r.assets[0].name } }
    // A browser asks by itself when it opens the camera.
    if (from === "camera" && Platform.OS !== "web" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return "refused"
    const r = from === "camera" ? await ImagePicker.launchCameraAsync({ quality: 0.7 }) : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 }); return r.canceled ? "closed" : { name: r.assets[0].fileName ?? "photo.jpg" }
  } catch { return "refused" }
}
