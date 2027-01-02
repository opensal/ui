import * as Clipboard from "expo-clipboard"
import * as Linking from "expo-linking"
import { Platform, Share } from "react-native"

import { toast } from "@/components/opensal/ui/toast"

const digits = (phone: string) => phone.replace(/[^\d+]/g, "")
/** In a browser a website opens next to the app, so nobody loses their place. */
const open = async (url: string, sorry: string) => { try { if (Platform.OS === "web" && url.startsWith("https:")) return void window.open(url, "_blank", "noopener"); await Linking.openURL(url) } catch { toast.error(sorry) } }

export const copy = async (text: string, said: string) => { try { await Clipboard.setStringAsync(text); toast.success(said) } catch { toast.error("It was not copied. Press and hold the words instead.") } }
export const call = (phone: string) => open(`tel:${digits(phone)}`, `This device can’t call. The number is ${phone}.`)
export const email = (subject: string, body: string) => open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "No email app is set up here.")
/** The phone's own way to send something. A browser without one copies it instead. */
export const share = async (text: string) => { if (Platform.OS === "web" && !("share" in navigator)) return copy(text, "Copied. Paste it in a message"); try { await Share.share({ message: text }) } catch { /* They closed it. */ } }
/** An address in a maps app. */
export const openMaps = (app: "apple" | "google", address: string) => open(app === "apple" ? `https://maps.apple.com/?q=${encodeURIComponent(address)}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, "No maps app opened. Copy the address instead.")
