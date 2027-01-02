import { useLocalSearchParams } from "expo-router"

import { Booked } from "@/features/book"

export default function Page() { const { id } = useLocalSearchParams<{ id: string }>(); return <Booked id={id} /> }
