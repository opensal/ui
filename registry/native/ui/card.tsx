import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

function Card({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View {...props} className={cn("rounded-card border border-border bg-card px-4 py-3 shadow-card", className)} />
}

function CardTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text role="heading" {...props} className={cn("font-semibold", className)} />
}

export { Card, CardTitle }
