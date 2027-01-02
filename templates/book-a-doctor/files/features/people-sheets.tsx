import * as React from "react"
import { View } from "react-native"

import { DateOfBirth } from "@/components/opensal/ui/date-picker"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import type { PersonILookAfter } from "@/data/source"
import { newKey, useApp } from "@/lib/app"
import { Ask, Chips, Face, Over, Press, Wrong } from "./parts"

const THEY_ARE = ["Child", "Parent", "Partner", "Someone else"] as const
/** Somebody else they book for. */
export function AddPerson({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded?: (id: string) => void }) {
  const { profile, change } = useApp(), [name, setName] = React.useState(""), [birth, setBirth] = React.useState<string | null>(null), [are, setAre] = React.useState<(typeof THEY_ARE)[number] | null>(null), [wrong, setWrong] = React.useState<string | null>(null)
  const add = () => {
    if (!name.trim() || !birth || !are) return setWrong("Fill in the name, date of birth and who they are.")
    const id = newKey(); change({ people: [...profile.people, { id, name: name.trim(), detail: are === "Someone else" ? "Asked me to book for them" : `My ${are.toLowerCase()}` }] }); onAdded?.(id); setName(""); setBirth(null); setAre(null); onClose(); toast.success(`${name.trim()} added`)
  }
  return (
    <Over open={open} onClose={onClose} title="Add someone" footer={<Press onPress={add}>Add</Press>}>
      <Ask label="Full name" value={name} onChange={(t) => { setName(t); setWrong(null) }} autoComplete="off" /><DateOfBirth labelClassName="font-medium" label="Date of birth" value={birth} onValueChange={(d) => { setBirth(d); setWrong(null) }} />
      <View className="gap-1.5"><Text className="font-medium">They are my</Text><Chips one label="They are my" options={THEY_ARE} on={(v) => v === are} onPress={(v) => { setAre(v); setWrong(null) }} /></View><Wrong>{wrong}</Wrong>
    </Over>
  )
}
/** One of them, to book for or to take away. */
export function OnePerson({ person, onClose, onBook }: { person: PersonILookAfter | null; onClose: () => void; onBook: (id: string) => void }) {
  const { profile, change, setDraft } = useApp(); if (!person) return null
  return (
    <Over open onClose={onClose} title={person.me ? "You" : person.name} footer={<>{!person.me && <Press tone="bad" onPress={() => { change({ people: profile.people.filter((p) => p.id !== person.id) }); setDraft({ who: profile.people.find((p) => p.me)?.id ?? "" }); onClose(); toast.success("Removed") }}>Remove</Press>}<Press onPress={() => { onClose(); onBook(person.id) }}>{person.me ? "Book for me" : "Book for them"}</Press></>}>
      <View className="flex-row items-center gap-3"><Face who={person} size={52} /><View className="min-w-0 flex-1"><Text className="text-xl/7 font-semibold">{person.name}</Text><Text className="text-muted-foreground">{person.detail}</Text></View></View>
    </Over>
  )
}
