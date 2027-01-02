import { useLocalSearchParams } from "expo-router"

import { FormPage } from "@/features/forms"

export default function Page() { const { page } = useLocalSearchParams<{ page: string }>(); return <FormPage page={page} /> }
