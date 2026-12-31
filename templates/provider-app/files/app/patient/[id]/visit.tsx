import { useLocalSearchParams } from "expo-router"

import { Visit } from "@/features/visit"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Visit id={id} /> }
