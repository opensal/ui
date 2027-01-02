import { useLocalSearchParams } from "expo-router"

import { TheWay } from "@/features/doctor"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <TheWay id={id} /> }
