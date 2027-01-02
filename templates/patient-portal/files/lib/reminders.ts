import * as Notifications from "expo-notifications"

import type { Notices } from "@/data/source"

/** Asks the phone whether the app may send notifications. True when it may. */
export async function askForReminders(): Promise<boolean> {
  try { const now = await Notifications.getPermissionsAsync(); return now.granted || (await Notifications.requestPermissionsAsync()).granted } catch { return false }
}
/** They changed what they hear about. Your server sends the notifications, so tell it here which phone this is: ask `Notifications.getDevicePushTokenAsync()`. A notification never says the doctor, the reason or anything about somebody's health. */
export async function wantReminders(notices: Notices) { if (notices.phone) await askForReminders() }
