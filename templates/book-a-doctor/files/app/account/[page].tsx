import { useLocalSearchParams } from "expo-router"

import { AccountPage } from "@/features/account"

export default function Page() { const { page } = useLocalSearchParams<{ page: string }>(); return <AccountPage page={page} /> }
