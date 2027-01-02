import { useLocalSearchParams } from "expo-router"

import { Doctor } from "@/features/doctor"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Doctor id={id} /> }
