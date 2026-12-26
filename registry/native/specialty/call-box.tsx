import * as React from "react"
import { View } from "react-native"

import { AlertCircleIcon, PhoneIcon } from "../../shared/icons"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type CallBoxProps = { /** Ends the sentence "Call us right away if". It comes from your clinic. */ children: string; onCall?: () => void }
/** When to stop reading and call. */
function CallBox({ children, onCall }: CallBoxProps) {
  if (onCall) return <View className="gap-2.5 rounded-card bg-destructive-surface px-4 py-3"><Text><Text className="font-semibold text-destructive">Call us right away</Text>{` if ${children}`}</Text><Button variant="secondary" className="self-start bg-card" onPress={onCall}><Icon icon={PhoneIcon} size={20} />Call the clinic</Button></View>
  return <View className="gap-1 rounded-card bg-destructive-surface px-4 py-3.5"><View className="flex-row items-center gap-2"><Icon icon={AlertCircleIcon} size={20} color="destructive" /><Text className="font-semibold text-destructive">Call us right away if</Text></View><Text>{children}</Text></View>
}

export { CallBox, type CallBoxProps }
