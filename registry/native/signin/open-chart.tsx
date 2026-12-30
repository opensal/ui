import * as React from "react"
import { View } from "react-native"

import { today as todayHere, type PlainDate } from "../../shared/dates"
import { AllergyIcon, CloseIcon } from "../../shared/icons"
import { initialsOf } from "../../shared/names"
import { useOpenChart, type OpenChartOptions } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { Tile } from "./parts"

type OpenChartProps = Omit<React.ComponentProps<typeof View>, "children"> & Omit<OpenChartOptions, "today"> & {
  /** Where the record comes from: "City Hospital". */
  place: string
  /** Today as "2026-12-25". The device's own date when left out. */
  today?: PlainDate
  /** Leave it out when the record system closes the chart itself. */
  onClose?: () => unknown
  /** The record system has opened somebody else. Nothing changes here until a person says so. */
  other?: { name: string; onOpen: () => unknown; onStay: () => unknown }
  onStaySignedIn?: () => unknown
}

function Note({ tone, title, children, actions }: { tone: "other" | "ending"; title: string; children: string; actions?: React.ReactNode }) {
  return <View role="alert" accessibilityLiveRegion="assertive" className={cn("gap-3 py-3.5 pr-3.5 pl-4", tone === "other" ? "bg-status-high-surface" : "bg-status-pending-surface")}><Text><Text className="font-semibold">{title}</Text>{` ${children}`}</Text>{actions && <View className="flex-row flex-wrap gap-2">{actions}</View>}</View>
}

/** Whose chart is open, always in sight. It speaks up when the record system moves on to somebody else, and before the sign-in ends. */
function OpenChart({ patient, allergies, place, today = todayHere(), endsAt, warnAt, onEnded, onClose, other, onStaySignedIn, className, ...props }: OpenChartProps) {
  const o = useOpenChart({ patient, allergies, today, endsAt, warnAt, onEnded }), first = patient.name.split(" ")[0], theirs = other?.name.split(" ")[0], muted = o.calm
  return (
    <View role="region" aria-label={`Open chart: ${patient.name}, from ${place}`} {...props} className={cn("overflow-hidden rounded-[26px] border border-border bg-card", className)}>
      <View className="flex-row items-center gap-3 py-2.5 pr-2 pl-3">
        <Tile tone="blue" size={44} round letters={initialsOf(patient.name)} />
        <View className="min-w-0 flex-1">
          <Text className="font-semibold">{patient.name}</Text>
          <Text className="text-sm/5.5 text-muted-foreground">{o.bornShort}{patient.recordNumber && <>, <Text className="font-mono text-sm/4 text-muted-foreground">{patient.recordNumber}</Text></>}</Text>
          <View className="flex-row items-center gap-1"><Icon icon={AllergyIcon} size={16} color={muted ? "mutedForeground" : "statusHigh"} /><Text className={cn("shrink text-sm font-semibold", muted ? "text-muted-foreground" : "text-status-high")}>{o.allergyLine}</Text></View>
        </View>
        {onClose && <Button variant="ghost" size="icon" aria-label="Close chart" onPress={onClose}><Icon icon={CloseIcon} size={22} /></Button>}
      </View>
      {other && <Note tone="other" title={`${place} now shows ${other.name}.`} actions={<><Button variant="secondary" className="h-11 bg-card" onPress={other.onStay}>{`Stay with ${first}`}</Button><Button className="h-11" personOnly onPress={other.onOpen}>{`Open ${theirs}’s chart`}</Button></>}>{`You’re still in ${first}’s chart here.`}</Note>}
      {o.ending && <Note tone="ending" title={o.ending} actions={onStaySignedIn && <Button className="h-11" onPress={onStaySignedIn}>Stay signed in</Button>}>{onStaySignedIn ? "Save what you’re writing, or stay signed in." : "Save what you’re writing."}</Note>}
    </View>
  )
}

export { OpenChart, type OpenChartProps }
