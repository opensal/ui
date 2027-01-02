import { router } from "expo-router"

/** Back to where they came from, or to a page that makes sense when the app was opened right here. */
export const back = (or: string) => (router.canGoBack() ? router.back() : router.replace(or as "/"))
/** To one of the main places, with nothing behind it. */
export const toRoot = (path: string) => { if (router.canDismiss()) router.dismissAll(); router.replace(path as "/") }
export const go = (path: string) => router.push(path as "/")
