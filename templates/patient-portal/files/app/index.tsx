import { Redirect } from "expo-router"

import { Home } from "@/features/home"
import { useApp } from "@/lib/app"

export default function Page() { return useApp().signedIn ? <Home /> : <Redirect href="/intro" /> }
