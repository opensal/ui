import { useLocalSearchParams } from "expo-router"

import { Refill } from "@/features/medicines"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Refill id={id} /> }
