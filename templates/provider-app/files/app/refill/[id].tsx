import { useLocalSearchParams } from "expo-router"

import { RefillScreen } from "@/features/refill"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <RefillScreen id={id} /> }
