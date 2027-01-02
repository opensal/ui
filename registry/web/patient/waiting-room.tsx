"use client"

import * as React from "react"

import { OFFICE } from "../../shared/art/scenes"
import { CloseIcon, VideoIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"

type WaitingRoomProps = Omit<React.ComponentProps<"section">, "title" | "hidden"> & {
  /** "Dr. Ben is getting ready" */
  title: string
  /** When it starts, and how many are before them. */
  detail: string
  /** Who they wait for. */
  picture: React.ReactNode
  /** The clinician let them in. Until then nobody can join. */
  ready: boolean
  onJoin: () => unknown
  onLeave: () => unknown
}

/** Before a video visit. It says who comes and what is next, and the way in opens when the clinician is ready. */
function WaitingRoom({ title, detail, picture, ready, onJoin, onLeave, children, className, ...props }: WaitingRoomProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} {...props} className={cn("relative isolate flex min-h-170 w-full min-w-0 flex-col overflow-hidden bg-office-wall text-base/5.5", className)}>
      <Picture picture={OFFICE} fill className="-z-10" />
      <div className="p-3"><Button variant="secondary" size="icon" aria-label="Leave" className="size-11 bg-card" onClick={onLeave}><Icon icon={CloseIcon} size={22} /></Button></div>
      <div aria-hidden="true" className="-mb-7 flex min-h-55 flex-1 items-end justify-center [&>*]:h-auto [&>*]:w-[86%] [&>*]:max-w-97.5">{picture}</div>
      <div className="relative rounded-t-panel bg-background px-5 pt-5.5 pb-5"><div className="mx-auto flex w-full max-w-152 flex-col gap-4">
        <div role="status"><h1 id={id} className="text-[27px]/8 font-semibold tracking-[-0.3px]">{title}</h1><p className="text-muted-foreground">{detail}</p></div>
        {children}
        <Button size="lg" disabled={!ready} onClick={onJoin}>{ready && <Icon icon={VideoIcon} size={20} />}{ready ? "Doctor is ready: join" : "You can join in a moment"}</Button>
      </div></div>
    </section>
  )
}

export { WaitingRoom, type WaitingRoomProps }
