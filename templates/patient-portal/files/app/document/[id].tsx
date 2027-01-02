import { useLocalSearchParams } from "expo-router"

import { OneDocument } from "@/features/documents"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <OneDocument id={id} /> }
