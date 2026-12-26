import * as React from "react"
import { View } from "react-native"

import { DoneMark } from "../blocks/done"
import { Card } from "../ui/card"
import { Text } from "../ui/text"

/** What the patient sees once their answers have left the phone. */
function SentCard({ title = "Sent to the clinic", children }: { title?: string; children: string }) {
  return <Card accessibilityLiveRegion="polite" role="status" className="items-center gap-3 px-4 py-6"><DoneMark /><View className="items-center gap-1"><Text className="text-lg/6 font-semibold">{title}</Text><Text className="text-center text-muted-foreground">{children}</Text></View></Card>
}

export { SentCard }
