"use client"

import * as React from "react"

import type { Picture as Drawing } from "../../shared/art/picture"
import { CheckIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Scene } from "./scene"

type DoneBannerProps = Omit<React.ComponentProps<"div">, "title"> & { title: string; picture: Drawing; wide?: Drawing }

/** Something went well: a picture, a tick, and what happens next in words. */
function DoneBanner({ title, children, picture, wide, className, ...props }: DoneBannerProps) {
  return (
    <div role="status" {...props} className={cn("flex w-full min-w-0 flex-col gap-10.5 text-base/5.5", className)}>
      <div className="relative"><Scene picture={picture} wide={wide} className="h-42.5 min-h-0 rounded-panel" /><span className="absolute -bottom-7.5 left-4 flex size-21 items-center justify-center rounded-full border-6 border-background bg-status-normal text-background"><Icon icon={CheckIcon} size={36} strokeWidth={2} /></span></div>
      <div><h2 className="text-3xl/9 font-semibold tracking-[-0.3px]">{title}</h2>{children && <p className="text-pretty text-muted-foreground">{children}</p>}</div>
    </div>
  )
}

export { DoneBanner, type DoneBannerProps }
