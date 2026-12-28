"use server"

import { source } from "@/data"
import type { Person } from "@/data/types"
import { requireSession } from "@/lib/session"

/** The search runs on the server, so the browser only ever holds the few people it shows. */
export async function findPeople(words: string): Promise<Person[]> {
  if (typeof words !== "string" || words.length > 100) throw new Error("Bad request")
  return source().findPeople(await requireSession(), words.trim())
}
