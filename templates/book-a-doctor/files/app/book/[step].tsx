import { useLocalSearchParams } from "expo-router"

import { Book } from "@/features/book"

export default function Page() { const { step } = useLocalSearchParams<{ step: string }>(); return <Book step={step} /> }
