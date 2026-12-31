import { useLocalSearchParams } from "expo-router"

import { Chart } from "@/features/chart"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Chart id={id} /> }
