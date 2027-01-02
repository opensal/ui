import { useLocalSearchParams } from "expo-router"

import { CheckIn } from "@/features/check-in"

export default function Page() { const { step } = useLocalSearchParams<{ step: string }>(); return <CheckIn step={step} /> }
