import type { Href, useRouter } from "expo-router"

import type { Place } from "@/data/source"

/** The address of something that waits. Addresses hold an id, and never a name or anything about somebody's health. */
export const goTo = (p: Place): Href => (p.to === "result" ? `/patient/${p.patient}/result/${p.id}` : p.to === "refill" ? `/refill/${p.id}` : p.to === "visit" ? `/patient/${p.patient}/visit` : `/patient/${p.patient}`)
/** Back to where they came from, or to today when the app was opened right here. */
export const back = (router: ReturnType<typeof useRouter>) => (router.canGoBack() ? router.back() : router.replace("/"))
