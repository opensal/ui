"use client"

import { Button } from "@/components/opensal/ui/button"
import { Page, PageHead, Section } from "../parts/page"
import { useTask } from "../parts/use-task"
import { becomeOwner } from "./actions"

/** Saying yes or no to becoming the owner. */
export function BecomeOwner({ clinic }: { clinic: string }) {
  const task = useTask(), say = async (yes: boolean) => { if (await task.run(() => becomeOwner(yes), yes ? "You are the owner now" : "Nothing changed")) location.assign("/account") }
  return <Page><PageHead title="Become the owner" detail={clinic} /><Section title="You were asked to take over this clinic"><p className="pb-4">As the owner you decide who works here and what they may do, and nobody can turn off your access. The owner of today keeps their job and the settings.</p><div className="flex gap-2.5 pb-4"><Button variant="secondary" disabled={task.busy} onClick={() => say(false)}>No, thank you</Button><Button personOnly disabled={task.busy} onClick={() => say(true)}>Yes, make me the owner</Button></div></Section></Page>
}
