import type { ErrorBoundaryProps } from "expo-router"
import { View } from "react-native"

import { Button } from "@/components/opensal/ui/button"
import { Text } from "@/components/opensal/ui/text"

/** When a screen breaks. It never shows what went wrong in detail, because that could hold something about a patient. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <View className="flex-1 items-center justify-center gap-4 bg-background px-6"><Text role="heading" className="text-center text-xl/6.5 font-semibold">This screen broke</Text><Text className="text-center text-muted-foreground">Try it again. If it keeps happening, tell your clinic.</Text><Button onPress={() => void retry()}>Try again</Button></View>
}
