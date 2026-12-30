"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { ChevronRightIcon, LockIcon, SearchIcon } from "../../shared/icons"
import { placeInitials, toneOf, useConnect, type CarePlace, type ConnectOptions } from "../../shared/sign-in"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Spinner } from "../ui/spinner"
import { Coming, PlaceTile, SignInPage, type SignInApp } from "./parts"

type ConnectHospitalProps = Omit<React.ComponentProps<"section">, "children" | "title"> & ConnectOptions & {
  app: SignInApp
  title?: string
  description?: string
  onBack?: () => unknown
  /** "Do this later". Leave it out when there is no way on without a record. */
  onLater?: () => unknown
  /** Someone's hospital isn't in the list. Ask them which one it is. */
  onMissing?: (words: string) => unknown
}

function Place({ place, busy, off, onPick }: { place: CarePlace; busy: boolean; off: boolean; onPick: () => unknown }) {
  return (
    <ButtonPrimitive disabled={off} aria-busy={busy || undefined} data-agent-confirm={`Goes on to connect ${place.name}`} onClick={onPick} className="flex min-h-17 w-full cursor-pointer items-center gap-3.5 rounded-[22px] border border-border bg-card py-2.5 pr-3.5 pl-3 text-left outline-offset-2 hover:border-input focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-progress">
      <PlaceTile name={place.name} initials={placeInitials(place)} logo={place.logo} tone={toneOf(place)} />
      <span className="min-w-0 flex-1"><b className="block font-semibold text-pretty">{place.name}</b>{place.town && <span className="text-sm text-muted-foreground">{place.town}</span>}</span>
      {busy ? <Spinner className="size-5 text-muted-foreground" /> : place.connected ? <Status kind="normal" size="sm">Connected</Status> : <Icon icon={ChevronRightIcon} size={20} className="text-muted-foreground" />}
    </ButtonPrimitive>
  )
}

/** Where somebody gets care: they pick a hospital or a clinic, and sign in on its own page. */
function ConnectHospital({ app, places, onSearch, onPick, onBack, onLater, onMissing, title = "Where do you get care?", description = "Pick a place and your record comes with you.", ...props }: ConnectHospitalProps) {
  const c = useConnect({ places, onSearch, onPick }), pill = usePill(), missing = onMissing && <Button variant="ghost" className="text-accent-foreground" onClick={() => onMissing(c.words.trim())}>I can’t find mine</Button>
  return (
    <SignInPage aria-label="Connect your health record" {...props} app={app} onBack={onBack} away="Do this later" onAway={onLater}>
      <div className="flex min-w-0 flex-1 px-5 pt-2 pb-8.5 @4xl/page:gap-8 @4xl/page:px-8 @4xl/page:pt-0 @4xl/page:pb-8">
        <div className="hidden w-100 shrink-0 flex-col overflow-hidden rounded-[32px] bg-blue-surface p-9 @6xl/page:flex">
          <p className="text-[38px]/11 font-semibold tracking-[-1.2px]">Bring your record with you</p>
          <p className="mt-3 text-[17px]/6.25">Your allergies, medicines and results, from the places that look after you.</p>
          <Coming />
        </div>
        <div className="mx-auto flex w-full max-w-196 min-w-0 flex-1 flex-col gap-4.5 @4xl/page:gap-5 @4xl/page:px-10 @4xl/page:pt-6">
          <div className="flex flex-col gap-2"><h1 className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</h1><p className="text-muted-foreground">{description}</p></div>
          <div className="relative"><Icon icon={SearchIcon} size={20} className="pointer-events-none absolute top-3.5 left-4.5 z-1 text-muted-foreground" /><Input type="search" aria-label="Hospital, clinic or town" placeholder="Hospital, clinic or town" autoComplete="off" spellCheck={false} value={c.words} onValueChange={c.setWords} className={cn("h-12 pr-4.5 pl-12 text-base pointer-coarse:h-12", pill && "pr-4.5 pl-12")} /></div>
          <p role="status" className="sr-only">{c.looking ? "Looking" : c.words.trim() ? `${c.list.length} found` : ""}</p>
          {c.error && <Alert variant="destructive" title="Not connected.">{c.error}</Alert>}
          {c.looking && <p className="flex items-center gap-2.5 text-muted-foreground"><Spinner className="size-5" />Looking</p>}
          {c.none && <div><p className="font-semibold">Nothing by that name</p><p className="text-muted-foreground">Check the spelling, or try the town.{onMissing ? " If it still isn’t there, tell us." : ""}</p></div>}
          {c.list.length > 0 && <ul className="grid gap-2 @3xl/page:grid-cols-2 @3xl/page:gap-3">{c.list.map((p) => <li key={p.id} className="flex min-w-0"><Place place={p} busy={c.busy === p.id} off={!!c.busy} onPick={() => c.pick(p)} /></li>)}</ul>}
          {missing && <div className="hidden @4xl/page:block">{missing}</div>}
          <div className="mt-auto flex flex-col items-center gap-2 @4xl/page:items-start @4xl/page:pb-3">
            <p className="flex items-start gap-2 text-sm text-muted-foreground"><Icon icon={LockIcon} className="mt-px" /><span>You sign in on your hospital’s own page. We never see your password.</span></p>
            {missing && <div className="@4xl/page:hidden">{missing}</div>}
          </div>
        </div>
      </div>
    </SignInPage>
  )
}

export { ConnectHospital, type ConnectHospitalProps }
