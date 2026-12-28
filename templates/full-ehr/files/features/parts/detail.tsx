import type * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import type { Mark as MarkOf } from "@/data/chart"
import type { Who } from "@/data/work"
import { Mark } from "../chart/bits"
import { Clip } from "./list"
import { PersonFace } from "./people"

export const WhoClip = ({ who, detail, title }: { who: Who; detail: string; title?: string }) => <Clip start={<PersonFace person={who} />} title={title ?? who.name} detail={detail} />
/** The top of the details: a face that opens the chart, two lines, and how it is. */
export const DetailHead = ({ who, title, detail, mark }: { who: Who; title?: string; detail: string; mark?: MarkOf }) => <div className="flex items-center gap-3.5"><a href={`/patients/${who.id}`} aria-label={`Open the chart of ${who.name}`} className="rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><PersonFace person={who} size={52} /></a><div className="min-w-0 flex-1"><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{title ?? who.name}</h2><p className="text-muted-foreground">{detail}</p></div>{mark && <Mark mark={mark} />}</div>
export const Big = ({ value, children, small }: { value: string; children?: React.ReactNode; small?: boolean }) => <div><b className={cn("font-bold tracking-[-1.2px] tabular-nums", small ? "text-[34px]/9.5" : "text-[42px]/12")}>{value}</b> <span className="text-muted-foreground">{children}</span></div>
export const Bubble = ({ children }: { children: React.ReactNode }) => <p className="max-w-[92%] self-start rounded-[22px] bg-muted px-4 py-2.5 whitespace-pre-line">{children}</p>
