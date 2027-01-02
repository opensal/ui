import Constants from "expo-constants"
import { View } from "react-native"

import { HeartPulseIcon } from "@/components/opensal/shared/app-icons"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"

/** What the app is called, from app.json. */
export const NAME = Constants.expoConfig?.name ?? "Patient portal"
/** Your logo. */
export const Brand = ({ words }: { words?: boolean }) => <View accessible aria-label={NAME} className="flex-row items-center gap-2.5"><View className="size-8.5 items-center justify-center rounded-[11px] bg-primary"><Icon icon={HeartPulseIcon} size={20} color="primaryForeground" /></View>{words && <Text numberOfLines={1} className="shrink font-semibold">{NAME}</Text>}</View>
