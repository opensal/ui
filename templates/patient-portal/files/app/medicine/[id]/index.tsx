import { useLocalSearchParams } from "expo-router"

import { OneMedicine } from "@/features/medicines"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneMedicine id={id} /> }
