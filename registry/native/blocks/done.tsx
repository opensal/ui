import * as React from "react"
import { View } from "react-native"

import { CheckIcon } from "../../shared/icons"
import { Icon } from "../ui/icon"

/** The green tick beside something finished. The words next to it say what. */
const DoneMark = () => <View className="size-13 items-center justify-center rounded-[15px] bg-status-normal-surface"><Icon icon={CheckIcon} size={28} color="statusNormal" /></View>

export { DoneMark }
