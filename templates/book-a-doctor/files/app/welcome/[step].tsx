import { useLocalSearchParams } from "expo-router"

import { Welcome } from "@/features/welcome"

export default function Page() { const { step } = useLocalSearchParams<{ step: string }>(); return <Welcome step={Number(step)} /> }
