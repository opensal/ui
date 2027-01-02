import { useLocalSearchParams } from "expo-router"

import { YouPage } from "@/features/you"

export default function Page() { const { page } = useLocalSearchParams<{ page: string }>(); return <YouPage page={page} /> }
