"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { requireSession } from "@/lib/session"

// Anybody can call an action, not only our buttons. So each one asks who it is, and the Source decides what they may do.
const id = (v: unknown) => { if (typeof v !== "string" || !v || v.length > 100) throw new Error("Bad request"); return v }

export async function checkIn(visit: string, to: string) { await source().checkIn(await requireSession(), id(visit), id(to)); revalidatePath("/") }
export async function bringIn(visit: string, room: string) { await source().bringIn(await requireSession(), id(visit), id(room)); revalidatePath("/") }
export async function checkOut(visit: string) { await source().checkOut(await requireSession(), id(visit)); revalidatePath("/") }
