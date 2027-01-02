import * as React from "react"
import { View } from "react-native"

import type { Picture as Drawing } from "../../shared/art/picture"
import { cn } from "../lib/utils"
import { Picture } from "../motion/picture"
import { useRoom } from "../staff/parts"

type SceneProps = { /** For a phone. */ picture: Drawing; /** For a tablet or a window, where a phone's picture would be cut. */ wide?: Drawing; height: number; paused?: boolean; /** Words and buttons on the sky. Keep them in the upper half. */ children?: React.ReactNode; className?: string }

/** A landscape behind the top of a page. It follows light and dark, so evening comes by itself. */
function Scene({ picture, wide, height, paused, children, className }: SceneProps) {
  const [room, measure] = useRoom()
  return (
    <View onLayout={measure} className={cn("overflow-hidden bg-scene-sky", className)} style={{ height }}>
      <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="absolute inset-0"><Picture picture={wide && room >= 560 ? wide : picture} width={room} height={height} fill="bottom" paused={paused} /></View>
      {children}
    </View>
  )
}

export { Scene, type SceneProps }
