import { useLocalSearchParams } from "expo-router"

import { Pay } from "@/features/bills"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Pay id={id} /> }
