import * as React from "react"
import { View } from "react-native"

import type { Entry } from "../../shared/blocks/use-entry"
import { outcomeWords } from "../../shared/clinical"
import { type IconShape } from "../../shared/icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

/** Rows with a line above each. The first line sits on the card's own edge. */
function RowCard({ empty, className, children }: { empty: string; className?: string; children: React.ReactNode[] }) {
  return <Card className={cn("px-4 py-0", className)}>{children.length ? <View className="-mt-px">{children}</View> : <Text className="py-3 text-muted-foreground">{empty}</Text>}</Card>
}

function RecordRow({ icon, name, detail, pending, onWithdraw }: { icon: IconShape; name: string; detail?: string; pending?: boolean; onWithdraw?: () => unknown }) {
  return (
    <View className="flex-row items-start gap-3 border-t border-border py-3">
      <View className="pt-px"><Icon icon={icon} size={22} color="mutedForeground" /></View>
      <View accessible aria-label={`${name}. ${detail ?? ""}${pending ? ". Pending review" : ""}`} className="min-w-0 flex-1"><Text className="font-semibold">{name}</Text>{!!detail && <Text className="text-muted-foreground">{detail}</Text>}</View>
      {pending && <View className="items-end gap-1"><Status kind="pending" className="self-end" />{onWithdraw && <Button variant="link" size="link" aria-label={`Withdraw ${name}`} onPress={() => { onWithdraw() }}>Withdraw</Button>}</View>}
    </View>
  )
}

/** What happened to an entry, once it was sent. */
function Said<D extends object>({ entry }: { entry: Entry<D> }) {
  const said = entry.sent && outcomeWords(entry.sent.name, entry.sent.outcome)
  return said && !entry.open ? <Alert role="status" accessibilityLiveRegion="polite" title={said.title} /> : null
}
const Failed = ({ children }: { children: string | null }) => (children ? <Alert variant="destructive" title="Not saved.">{children}</Alert> : null)

export { Failed, RecordRow, RowCard, Said }
