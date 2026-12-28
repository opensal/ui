import * as React from "react"
import { Text as TextPrimitive } from "react-native"

import { cn } from "../lib/utils"

// React Native text doesn't inherit styles from its parent, so a parent such as Button passes them down here.
const TextClassContext = React.createContext<string | undefined>(undefined)

function Text({ className, ...props }: React.ComponentProps<typeof TextPrimitive>) {
  return <TextPrimitive {...props} className={cn("font-sans text-base/5.5 text-foreground tabular-nums", React.useContext(TextClassContext), className)} />
}

export { Text, TextClassContext }
