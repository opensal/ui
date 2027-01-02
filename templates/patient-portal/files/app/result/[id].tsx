import { useLocalSearchParams } from "expo-router"

import { OneResult } from "@/features/results"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneResult id={id} /> }
