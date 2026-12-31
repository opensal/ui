import { Redirect, useLocalSearchParams } from "expo-router"

import { SETTINGS } from "@/features/more"

export default function Page() { const { page } = useLocalSearchParams<{ page: string }>(), Panel = Object.hasOwn(SETTINGS, page) ? SETTINGS[page] : null; return Panel ? <Panel /> : <Redirect href="/more" /> }
