import { useLocalSearchParams } from "expo-router"

import { Result } from "@/features/result"

export default function Page() { const { id, result } = useLocalSearchParams<{ id: string; result: string }>(); return <Result patient={id} id={result} /> }
