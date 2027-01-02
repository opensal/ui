import { useLocalSearchParams } from "expo-router"

import { OneVisit } from "@/features/visits"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneVisit id={id} /> }
