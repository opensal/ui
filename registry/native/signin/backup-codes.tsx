import * as React from "react"
import { Pressable, Share, View } from "react-native"

import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Text } from "../ui/text"

type BackupCodesProps = {
  /** Made on your server, each good for one use. Show them once and keep only their hashes. */
  codes: string[]
  onDone: () => unknown
  title?: string
  className?: string
}

/** Codes for the day a phone is lost. They can be saved to a password app or printed, and nobody goes on without saying they saved them. */
function BackupCodes({ codes, onDone, title = "Save these codes", className }: BackupCodesProps) {
  const [kept, setKept] = React.useState(false), [asked, setAsked] = React.useState(false)
  return (
    <View className={cn("w-full max-w-100 gap-4.5 self-center", className)}>
      <View className="gap-1.5"><Text role="heading" className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</Text><Text className="text-muted-foreground">If you lose this phone, each code gets you in once.</Text></View>
      <View className="flex-row flex-wrap rounded-[22px] border border-border bg-card px-5 py-3.5">{codes.map((c) => <Text key={c} selectable className="min-w-32 grow basis-[45%] font-mono text-base/8.5 tabular-nums">{c}</Text>)}</View>
      <Button variant="secondary" size="lg" personOnly onPress={() => { Share.share({ message: codes.join("\n") }).catch(() => {}) }}>Save or print them</Button>
      <Pressable role="switch" aria-checked={kept} accessibilityState={{ checked: kept }} aria-label="I saved them somewhere safe" accessibilityHint="Not in your email, and not only on this phone" onPress={() => { setKept(!kept); setAsked(false) }} className="min-h-14 flex-row items-center gap-3"><View className="min-w-0 flex-1"><Text className="font-semibold">I saved them somewhere safe</Text><Text className="text-sm/5.5 text-muted-foreground">Not in your email, and not only on this phone</Text></View><View data-track="" className={cn("h-8 w-13 justify-center rounded-full border border-input bg-input px-0.5", kept && "border-primary bg-primary")}><View className={cn("size-6.5 rounded-full bg-primary-foreground", kept && "self-end")} /></View></Pressable>
      {asked && <Alert variant="destructive">Save the codes first. You see them only once.</Alert>}
      <Button size="lg" personOnly onPress={() => (kept ? onDone() : setAsked(true))}>Continue</Button>
    </View>
  )
}

export { BackupCodes, type BackupCodesProps }
