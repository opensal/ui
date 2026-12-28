"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE, person } from "@/components/opensal/shared/art/people"
import type { Chart } from "@/data/chart"

const DOCTOR = person({ skin: "skin1", hair: "hairBrown", clothes: "primaryForeground", shirt: "primary" })
/** A living picture. Your own is turned around, as in a mirror. */
export function Live({ track, mirror, className, label }: { track: MediaStreamTrack; mirror?: boolean; className?: string; label: string }) {
  const ref = React.useRef<HTMLVideoElement>(null)
  React.useEffect(() => { const v = ref.current; if (!v) return; v.srcObject = new MediaStream([track]); void v.play().catch(() => {}); return () => { v.srcObject = null } }, [track])
  return <video ref={ref} aria-label={label} autoPlay playsInline muted className={cn("absolute inset-0 size-full object-cover", mirror && "-scale-x-100", className)} />
}
/** A made-up room, behind a drawn person. */
export const Scene = () => <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full"><rect width="800" height="500" className="fill-blue-soft" /><rect x="76" y="56" width="170" height="190" rx="14" className="fill-card" /><rect x="90" y="70" width="67" height="162" rx="6" className="fill-accent" /><rect x="165" y="70" width="67" height="162" rx="6" className="fill-accent" /><rect x="560" y="150" width="190" height="12" rx="6" className="fill-blue-solid" /><rect x="580" y="98" width="16" height="52" rx="4" className="fill-violet-solid" /><rect x="600" y="88" width="18" height="62" rx="4" className="fill-teal-solid" /><rect x="622" y="104" width="14" height="46" rx="4" className="fill-amber-solid" /><circle cx="704" cy="124" r="26" className="fill-green-solid" /><rect x="690" y="134" width="28" height="18" rx="5" className="fill-background" /><rect y="418" width="800" height="82" className="fill-primary opacity-28" /></svg>
/** Stands in for a camera in the test service. */
export const Drawn = ({ face, className }: { face: Chart["face"] | "doctor"; className?: string }) => <Picture picture={face === "doctor" ? DOCTOR : PEOPLE[face]} className={cn("absolute -bottom-0.5 left-1/2 h-auto max-h-[88%] w-[96%] -translate-x-1/2", className)} />
export const NameTag = ({ children }: { children: React.ReactNode }) => <span className="absolute bottom-3.5 left-3.5 max-w-[calc(100%-28px)] truncate rounded-full bg-foreground px-3.25 py-1.25 text-[13px]/4.5 font-semibold text-background">{children}</span>
