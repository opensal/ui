"use client"

import * as React from "react"

import { KNEE } from "../../shared/art/scenes"
import type { Picture as Drawing } from "../../shared/art/picture"
import { Picture } from "./parts"

type PictureProps = { /** How wide it is. It is drawn 360 by 330. */ width: number; /** What it shows, for someone who can't see it. */ label: string }
const tall = (width: number) => Math.round((width * 330) / 360)

/** A knee from the side, with a needle going in. */
const NeedlePicture = ({ width, label }: PictureProps) => <Picture picture={KNEE} width={width} height={tall(width)} label={label} />
/** A line that falls, for what a treatment can do. Use your own numbers. */
function LessPainPicture({ width, label, values, title = "Pain", from, to }: PictureProps & { /** From 0, none, to 100, worst. */ values: number[]; title?: string; from: string; to: string }) {
  const p = values.map((v, i) => [20 + (i * 320) / (values.length - 1), 250 - v * 1.9] as const), [x, y] = p[p.length - 1]
  return <svg viewBox="0 0 360 330" width={width} height={tall(width)} role="img" aria-label={label} className="block"><rect y={20} width={360} height={250} rx={28} className="fill-card" /><path d={`M${p.map(([a, b]) => `${Math.round(a)} ${Math.round(b)}`).join("L")}`} fill="none" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" className="stroke-green" /><circle cx={x} cy={y} r={13} className="fill-green" /><g className="fill-green-foreground text-lg"><text x={24} y={50} className="font-semibold">{title}</text><text x={14} y={306}>{from}</text><text x={346} y={306} textAnchor="end">{to}</text></g></svg>
}
/** Twenty people, some of them colored, for how often something happens. */
function HowManyPicture({ width, label, count, note }: PictureProps & { /** How many of the 20. */ count: number; note: string }) {
  return <svg viewBox="0 0 360 330" width={width} height={tall(width)} role="img" aria-label={label} className="block overflow-visible">{Array.from({ length: 20 }, (_, i) => <g key={i} transform={`translate(${20 + (i % 5) * 68} ${14 + Math.floor(i / 5) * 78})`} className={i < count ? "fill-amber" : "fill-amber-soft"}><circle cx={24} cy={14} r={13} /><path d="M0 62C0 42 10 32 24 32S48 42 48 62Z" /></g>)}<text x={180} y={348} textAnchor="middle" className="fill-amber-foreground text-[19px] font-semibold">{note}</text></svg>
}
function PersonPicture({ width, label, picture }: PictureProps & { picture: Drawing }) {
  return <div className="flex items-end justify-center" style={{ width, height: tall(width) }}><Picture picture={picture} label={label} width={width * 0.78} height={(width * 0.78 * picture.height) / picture.width} /></div>
}

export { HowManyPicture, LessPainPicture, NeedlePicture, PersonPicture }
