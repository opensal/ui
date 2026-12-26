import * as React from "react"
import { View } from "react-native"

import { PEBBLE, PEBBLE_ASLEEP } from "../../../shared/art/pebble"
import { Enter, Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"

const ORIGINS = { leaf1: [96, 40], leaf2: [96, 34], leaf3: [96, 28], leaf4: [96, 22], eyes: [98, 98] } as const

/**
 * Moss, a stone with a sprout. It grows a leaf for each small thing you do and a flower for the last. It never wilts,
 * and it never looks sad because of something you didn't do. Change `hop` to make it jump.
 */
function Friend({ width, leaves, asleep, hop = 0 }: { width: number; /** From 0 to 4. */ leaves: number; asleep?: boolean; hop?: number }) {
  const foot = { transformOrigin: [(98 * width) / 192, (154 * width) / 192, 0] as [number, number, number] }
  const moss = <Picture picture={asleep ? PEBBLE_ASLEEP : PEBBLE} width={width} origins={ORIGINS} moves={Object.fromEntries([1, 2, 3, 4].map((n) => [`leaf${n}`, { transform: [{ scale: n <= leaves ? 1 : 0 }] }]))} />
  return <View aria-hidden pointerEvents="none">{hop ? <Enter key={hop} how="hop" style={foot}>{moss}</Enter> : asleep ? moss : <Loop name="settle" style={foot}>{moss}</Loop>}</View>
}

export { Friend }
