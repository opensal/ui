"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { BODY } from "../../shared/art/scenes"
import { PulseIcon } from "../../shared/icons"
import { BODY_SPOTS, SPOT_ICONS, type BodyPlace } from "../../shared/patient"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"
import { FOCUS, TINT } from "../staff/parts"
import { Icon } from "../ui/icon"

type BodyPlacesProps = Omit<React.ComponentProps<"div">, "children" | "hidden"> & { places: BodyPlace[]; height?: number }

/** The parts of a record on a body, for people who think of a place before the name of a list. Every place is also a button with words. */
function BodyPlaces({ places, height = 452, className, style, ...props }: BodyPlacesProps) {
  const tall = height - 34, k = tall / BODY.height, half = (BODY.width * k) / 2
  return (
    <div role="group" aria-label="My body" {...props} className={cn("relative w-full min-w-0 overflow-hidden rounded-panel bg-body-ground text-sm/4.5", className)} style={{ height, ...style }}>
      <Picture picture={BODY} width={half * 2} height={tall} className="absolute top-4.5 left-1/2 -translate-x-1/2" />
      {places.map((p) => {
        const s = BODY_SPOTS[p.at], off = s.x * k - half, y = 18 + s.y * k, near = s.side === "left", hue = TINT[p.hue ?? "blue"], x = `calc(50% + ${off.toFixed(1)}px)`
        const box = cn("absolute flex min-h-12 max-w-[46%] -translate-y-1/2 items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1.5 text-left", near ? "left-2.5" : "right-2.5")
        const inside = <><span aria-hidden="true" className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", hue.surface, hue.text)}><Icon icon={p.icon ?? SPOT_ICONS[p.at] ?? PulseIcon} size={18} /></span><span className="min-w-0"><span className="block font-semibold wrap-anywhere">{p.label}</span>{p.detail && <span className="block text-xs/4 text-muted-foreground wrap-anywhere">{p.detail}</span>}</span></>
        return (
          <React.Fragment key={p.id}>
            <span aria-hidden="true" className="absolute h-0.5 bg-foreground/40" style={near ? { left: 40, right: `calc(50% - ${off.toFixed(1)}px)`, top: y - 1 } : { left: x, right: 40, top: y - 1 }} /><span aria-hidden="true" className="absolute size-3 -translate-1/2 rounded-full border-2 border-card bg-primary" style={{ left: x, top: y }} />
            {p.onPress ? <ButtonPrimitive type="button" onClick={() => void p.onPress?.()} className={cn(box, "cursor-pointer hover:bg-muted", FOCUS)} style={{ top: y }}>{inside}</ButtonPrimitive> : <div className={box} style={{ top: y }}>{inside}</div>}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export { BodyPlaces, type BodyPlacesProps }
