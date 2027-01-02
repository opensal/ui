import { View } from "react-native"

import type { Picture as Drawing } from "../../shared/art/picture"
import { CheckIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Enter } from "../motion/motion"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { Scene } from "./scene"

type DoneBannerProps = { title: string; /** What happens next. */ children?: string; picture: Drawing; wide?: Drawing; /** For the edges of the picture: "-mx-4" makes it as wide as a phone. */ sceneClassName?: string; className?: string }

/** Something went well: a picture, a tick, and what happens next in words. */
function DoneBanner({ title, children, picture, wide, sceneClassName, className }: DoneBannerProps) {
  return (
    <View role="status" accessibilityLiveRegion="polite" className={cn("gap-10.5", className)}>
      <View><Scene picture={picture} wide={wide} height={170} className={sceneClassName} /><Enter how="pop" className="absolute -bottom-7.5 left-0 size-21 items-center justify-center rounded-full border-6 border-background bg-status-normal"><Icon icon={CheckIcon} size={36} strokeWidth={2} color="background" /></Enter></View>
      <View><Text role="heading" className="text-3xl/9 font-semibold tracking-[-0.3px]">{title}</Text>{children && <Text className="text-muted-foreground">{children}</Text>}</View>
    </View>
  )
}

export { DoneBanner, type DoneBannerProps }
