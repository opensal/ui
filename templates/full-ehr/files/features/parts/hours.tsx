"use client"

import type { DayHours } from "@/data/team"
import { Input } from "@/components/opensal/ui/field"
import { Switch } from "@/components/opensal/ui/switch"

export const WEEK: DayHours[] = [["Monday", "8:30 AM", "5:00 PM"], ["Tuesday", "8:30 AM", "5:00 PM"], ["Wednesday", "8:30 AM", "5:00 PM"], ["Thursday", "10:00 AM", "7:00 PM"], ["Friday", "8:30 AM", "3:00 PM"], ["Saturday", "", ""], ["Sunday", "", ""]].map(([day, from, to]) => ({ day, open: !!from, from: from || "9:00 AM", to: to || "1:00 PM" }))

/** Opening hours for a week. A closed day keeps its times for when it opens again. */
export function Hours({ value, onChange }: { value: DayHours[]; onChange: (hours: DayHours[]) => void }) {
  const set = (day: string, part: Partial<DayHours>) => onChange(value.map((d) => (d.day === day ? { ...d, ...part } : d)))
  return <ul>{value.map((d) => <li key={d.day} className="grid min-h-14.5 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 border-t border-border py-2 @md/page:grid-cols-[auto_104px_minmax(0,1fr)] @md/page:py-0"><Switch aria-label={`Open on ${d.day}`} checked={d.open} onCheckedChange={(open: boolean) => set(d.day, { open })} /><b className="font-semibold">{d.day}</b>{d.open ? <span className="flex items-center gap-2 max-sm:col-span-2 @md/page:justify-self-end"><Input aria-label={`${d.day}, from`} value={d.from} maxLength={10} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set(d.day, { from: e.target.value })} className="@md/page:w-26.5" /><span className="text-muted-foreground">to</span><Input aria-label={`${d.day}, until`} value={d.to} maxLength={10} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set(d.day, { to: e.target.value })} className="@md/page:w-26.5" /></span> : <span className="text-muted-foreground max-sm:hidden @md/page:justify-self-end">Closed</span>}</li>)}</ul>
}
