"use server"

import { revalidatePath } from "next/cache"
import { isSignature } from "@/components/opensal/shared/signature"
import { source } from "@/data"
import { requireSession } from "@/lib/session"

const text = (v: unknown) => { if (typeof v !== "string" || !v || v.length > 100) throw new Error("Bad request"); return v }

export async function initial(paper: string) { await source().initialPaper(await requireSession(), text(paper)); revalidatePath("/forms", "layout") }
/** The browser sends only the drawing. Who, when and what come from the server. */
export async function sign(paper: string, signer: string, signature: unknown) {
  const me = await requireSession()
  if (!isSignature(signature)) throw new Error("Bad request")
  await source().signPaper(me, text(paper), text(signer), signature); revalidatePath("/forms", "layout")
}
export async function finish(paper: string) { await source().finishPaper(await requireSession(), text(paper)); revalidatePath("/", "layout") }
