import type { Notices } from "@/data/source"

// The same for a browser.
export async function askForReminders(): Promise<boolean> { try { return "Notification" in window && (await Notification.requestPermission()) === "granted" } catch { return false } }
export async function wantReminders(notices: Notices) { if (notices.phone) await askForReminders() }
