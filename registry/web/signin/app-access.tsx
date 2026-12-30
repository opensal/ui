"use client"

import * as React from "react"

import { placeInitials, toneOf, useAccess, type AccessKind, type AccessOptions, type CarePlace } from "../../shared/sign-in"
import { FileIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Switch } from "../ui/switch"
import { AppTile, PlaceTile, SignInPage, Tile, type SignInApp } from "./parts"

type AppAccessProps = Omit<React.ComponentProps<"section">, "children"> & AccessOptions & {
  app: SignInApp
  place: CarePlace
  onBack?: () => unknown
  onCancel?: () => unknown
  /** Where someone changes their mind later: "Settings". It has to be true. */
  changeIn?: string
}

/** What your app may see and add, one switch each, before the hospital asks the same. Only a person can answer. */
function AppAccess({ app, place, see, add, canKeep, onContinue, onBack, onCancel, changeIn, ...props }: AppAccessProps) {
  const a = useAccess({ see, add, canKeep, onContinue })
  const row = (kind: "see" | "add") => (k: AccessKind, i: number) => (
    <label key={k.id} className={cn("flex min-h-16 cursor-pointer items-center gap-3 py-2", i > 0 && "border-t border-border")}>
      <Tile tone={k.tone ?? "neutral"} size={40}><Icon icon={k.icon ?? FileIcon} size={20} /></Tile>
      <span className="min-w-0 flex-1"><b className="block font-semibold">{k.name}</b><span className="text-sm text-muted-foreground">{k.why}</span></span>
      <Switch data-person-only="" agentConfirm="Only a person can do this" aria-label={k.name} aria-description={k.why} checked={a.isOn(kind, k.id)} onCheckedChange={(to: boolean, details?: unknown) => { if ((details as { source?: string } | undefined)?.source !== "agent") a.turn(kind, k.id, to) }} />
    </label>
  )
  const mind = "Turn off anything you’d rather keep.", asks = `${place.name} asks you once more, on its own page.`, go = <Button size="lg" personOnly className="w-full" disabled={a.nothing} onClick={a.go}>{`Continue to ${place.name}`}</Button>
  const under = <><p className="text-center text-sm text-muted-foreground @4xl/page:text-left">{a.nothing ? "Turn on at least one thing to go on." : asks}</p>{a.error && <Alert variant="destructive" title="Not connected.">{a.error}</Alert>}</>
  const join = (size: number) => <div aria-hidden="true" className="flex items-center"><AppTile app={app} size={size} /><svg width="56" height="12" viewBox="0 0 56 12" className="text-input"><path d="M4 6h48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 7" /></svg><PlaceTile name={place.name} initials={placeInitials(place)} logo={place.logo} tone={toneOf(place)} size={size} /></div>
  return (
    <SignInPage aria-label={`What ${app.name} may see`} {...props} app={app} onBack={onBack} away="Cancel" onAway={onCancel}>
      <div className="mx-auto grid w-full max-w-140 min-w-0 flex-1 content-start gap-4 px-5 pt-1 pb-8.5 @4xl/page:max-w-280 @4xl/page:grid-cols-[minmax(0,1fr)_minmax(0,min(520px,48%))] @4xl/page:content-center @4xl/page:items-center @4xl/page:gap-x-10 @4xl/page:px-8 @4xl/page:pt-6 @4xl/page:pb-12 @6xl/page:gap-x-18 @6xl/page:max-w-272 @6xl/page:px-0">
        <div className="flex min-w-0 flex-col items-start gap-4 @4xl/page:gap-6">
          <div className="@4xl/page:hidden">{join(48)}</div><div className="hidden @4xl/page:block">{join(72)}</div>
          <div className="flex flex-col gap-1 @4xl/page:gap-3"><h1 className="text-[26px]/8 font-semibold tracking-[-0.7px] text-pretty @4xl/page:text-[36px]/10.5 @4xl/page:tracking-[-1.1px] @6xl/page:text-[44px]/12.5 @6xl/page:tracking-[-1.4px]">{`What may ${app.name} see at ${place.name}?`}</h1><p className="text-muted-foreground @4xl/page:hidden">{mind}</p><p className="hidden text-lg/6.5 text-muted-foreground @4xl/page:block">{changeIn ? `${mind} You can change your mind in ${changeIn}, any day.` : mind}</p></div>
          <div className="hidden w-full max-w-85 @4xl/page:block">{go}</div><div className="hidden flex-col gap-3 @4xl/page:flex">{under}</div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-label="It may see" className="rounded-card border border-border bg-card px-3.5 py-1 @4xl/page:rounded-panel @4xl/page:px-5 @4xl/page:pt-4.5 @4xl/page:pb-1.5"><h2 className="hidden font-semibold @4xl/page:block">It may see</h2>{see.map(row("see"))}</section>
          {!!add?.length && <section aria-label="It may add" className="rounded-card border border-border bg-card px-3.5 py-1 @4xl/page:rounded-panel @4xl/page:px-5 @4xl/page:pt-4.5 @4xl/page:pb-1.5"><h2 className="hidden font-semibold @4xl/page:block">It may add</h2>{add.map(row("add"))}</section>}
          {canKeep && <div className="flex flex-col gap-2"><span aria-hidden="true" className="font-semibold">For how long?</span><Segmented personOnly size="lg" aria-label="For how long?" value={a.keep ? "keep" : "today"} onValueChange={(v) => a.setKeep(v === "keep")} options={[{ value: "today", label: "Just today" }, { value: "keep", label: "Until I stop it" }]} /></div>}
          <div className="flex flex-col gap-3 pt-3 @4xl/page:hidden">{go}{under}</div>
        </div>
      </div>
    </SignInPage>
  )
}

export { AppAccess, type AppAccessProps }
