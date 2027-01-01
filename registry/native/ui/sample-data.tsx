import * as React from "react"
import { Pressable, View } from "react-native"

import { SampleIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Card, CardTitle } from "./card"
import { Sheet } from "./dialog"
import { Icon } from "./icon"
import { Text } from "./text"

/** The edge of anything that holds sample data. */
const edge = "border-dashed border-input"

type SampleDataProps = {
  /** Why it is an example, and what happens with real patients. Only promise what your app does. */
  children?: string
  /** The heading of what opens. */
  title?: string
  /** Room for the phone's home bar, from your safe area library. */
  bottomInset?: number
  className?: string
}

/** A mark for one part of a screen that holds sample data. Pressing it says why, in a sheet. */
function SampleData({ children = "Its people and numbers are made up.", title = "This part is an example", bottomInset, className }: SampleDataProps) {
  const [open, setOpen] = React.useState(false), pill = usePill()
  return (
    <>
      <Pressable role="button" aria-label="Sample data. What is this?" onPress={() => setOpen(true)} className={cn("-my-2.25 min-h-11 shrink-0 justify-center active:opacity-70", className)}>
        <View className={cn("min-h-6.5 flex-row items-center gap-1.5 rounded-chip border px-2.5", edge, pill && "rounded-full")}><Icon icon={SampleIcon} size={14} strokeWidth={2.4} color="mutedForeground" /><Text className="text-[13px]/4.5 font-semibold text-muted-foreground">Sample data</Text></View>
      </Pressable>
      <Sheet open={open} onOpenChange={setOpen} title={title} bottomInset={bottomInset}><Text className="text-muted-foreground">{children}</Text></Sheet>
    </>
  )
}

type SampleCardProps = React.ComponentProps<typeof Card> & { title: string; /** What the mark says when it is pressed. */ reason?: string; bottomInset?: number }

/** A card whose content is sample data, with a dashed edge and the mark beside its title. */
function SampleCard({ title, reason, bottomInset, className, children, ...props }: SampleCardProps) {
  return <Card {...props} className={cn("gap-3", edge, className)}><View className="min-h-6.5 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2"><CardTitle className="shrink">{title}</CardTitle><SampleData bottomInset={bottomInset}>{reason}</SampleData></View>{children}</Card>
}

/** One line on top of a screen where everything is sample data. Then the cards under it need no marks. */
function SampleNote({ children = "The people and numbers on this page are made up.", className }: { children?: string; className?: string }) {
  return <View role="note" className={cn("w-full flex-row items-center gap-2.5 rounded-inset border px-4 py-3", edge, className)}><Icon icon={SampleIcon} size={18} strokeWidth={2.2} color="mutedForeground" /><Text className="min-w-0 flex-1 text-[15px]/5.5 text-muted-foreground"><Text className="text-[15px]/5.5 font-semibold">Sample data.</Text> {children}</Text></View>
}

export { SampleCard, SampleData, SampleNote, type SampleCardProps, type SampleDataProps }
