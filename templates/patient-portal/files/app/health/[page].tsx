import { useLocalSearchParams } from "expo-router"

import { HealthPage } from "@/features/health"

export default function Page() { const { page } = useLocalSearchParams<{ page: string }>(); return <HealthPage page={page} /> }
