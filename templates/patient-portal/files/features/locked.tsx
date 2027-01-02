import * as React from "react"
import { useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { AlwaysDark, AlwaysLight } from "@/components/opensal/lib/use-theme"
import { Picture } from "@/components/opensal/motion/picture"
import { WOOD } from "@/components/opensal/shared/art/scenery"
import { LockIcon } from "@/components/opensal/shared/icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { useApp } from "@/lib/app"
import { toRoot } from "@/lib/go"
import { Face, Press, Wrong } from "./parts"

/** Night over the record: after five quiet minutes, or when they press the lock. */
export function Locked() {
  const { profile, unlock, signOut } = useApp(), { width } = useWindowDimensions(), { bottom } = useSafeAreaInsets(), [wrong, setWrong] = React.useState<string | null>(null), me = profile.records.find((r) => r.me) ?? profile.records[0]
  const open = async () => { try { await unlock(); toast.success("Unlocked") } catch { setWrong("That did not work. Try again, or use your email.") } }
  return (
    <AlwaysDark><View className="flex-1 bg-scene-sky">
      <View className="flex-1 items-center justify-center gap-4 px-5"><AlwaysLight><Face who={me} size={84} /></AlwaysLight><View><Text role="heading" className="text-center text-[31px]/9 md:text-[38px]/11 font-semibold tracking-[-0.4px]">{`Hello again, ${profile.nick}`}</Text><Text className="text-center">Locked to keep your record private</Text></View></View>
      <View style={{ height: 270 }} className="overflow-hidden"><Picture picture={WOOD} width={width} height={270} fill="bottom" /></View>
      <View className="-mt-7 items-center rounded-t-[28px] bg-background px-5 pt-5.5" style={{ paddingBottom: bottom + 26 }}><View className="w-full max-w-110 gap-3"><Press icon={LockIcon} onPress={open}>Unlock</Press><Press tone="plain" onPress={async () => { await signOut(); toRoot("/sign-in") }}>Use my email instead</Press><Wrong>{wrong}</Wrong></View></View>
    </View></AlwaysDark>
  )
}
