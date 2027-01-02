import { useLocalSearchParams } from "expo-router"

import { OneBill } from "@/features/bills"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneBill id={id} /> }
