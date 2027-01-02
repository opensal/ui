import { useLocalSearchParams } from "expo-router"

import { OneThread } from "@/features/messages"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneThread id={id} /> }
