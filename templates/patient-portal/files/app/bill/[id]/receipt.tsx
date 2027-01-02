import { useLocalSearchParams } from "expo-router"

import { Receipt } from "@/features/bills"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Receipt id={id} /> }
