import { PEOPLE } from "@/components/opensal/shared/art/people"
import { Face } from "@/components/opensal/main/parts"
import type { Person } from "@/data/types"

export const PersonFace = ({ person, size = 40 }: { person: { face: Person["face"] }; size?: number }) => <Face picture={PEOPLE[person.face]} size={size} />
/** Who this is about, at the top of every task. Always the name, the birth date and the record number. */
export const PersonLine = ({ person }: { person: Pick<Person, "face" | "name" | "born" | "record"> & { age: string | number } }) => <div className="flex items-center gap-3 rounded-[20px] bg-background px-3.5 py-3"><PersonFace person={person} size={44} /><span className="min-w-0 flex-1"><b className="font-semibold">{person.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground tabular-nums">{person.born}, {person.age} years, record {person.record}</span></span></div>
