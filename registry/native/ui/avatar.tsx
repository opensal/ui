import * as React from "react"
import { Image, View } from "react-native"

import { UserIcon } from "../../shared/icons"
import { initialsOf } from "../../shared/names"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type AvatarProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  /** Read out by a screen reader, and the source of the initials. Leave it out for an unknown person. */
  name?: string
  initials?: string
  src?: string
  size?: "sm" | "default" | "lg"
  tone?: "neutral" | "accent"
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
}

const SIZE = { sm: ["size-9 rounded-[10px]", "text-[13px]/4.5"], default: ["size-10 rounded-control-lg", "text-sm/5"], lg: ["size-14 rounded-2xl", "text-xl/6"] }

function Avatar({ name, initials, src, size = "default", tone = "neutral", shape, className, ...props }: AvatarProps) {
  const [broken, setBroken] = React.useState(false), letters = initials ?? (name ? initialsOf(name) : ""), accent = tone === "accent"
  return (
    <View accessible role="img" aria-label={name || "Unknown person"} {...props} className={cn("shrink-0 items-center justify-center overflow-hidden", SIZE[size][0], usePill(shape) && "rounded-full", accent ? "bg-accent" : "bg-status-draft-surface", className)}>
      {src && !broken ? <Image source={{ uri: src }} onError={() => setBroken(true)} className="size-full" /> : letters ? <Text className={cn("font-semibold", SIZE[size][1], accent ? "text-accent-foreground" : "text-status-draft")}>{letters}</Text> : <Icon icon={UserIcon} size={20} color={accent ? "accentForeground" : "statusDraft"} />}
    </View>
  )
}

export { Avatar, type AvatarProps }
