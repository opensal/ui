import { useLocalSearchParams } from "expo-router"

import { Start } from "@/features/start"

export default function Page() { const { step } = useLocalSearchParams<{ step: string }>(); return <Start step={step} /> }
