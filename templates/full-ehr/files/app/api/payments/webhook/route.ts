import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { stripeMessage } from "@/data/payments"

/** Stripe calls this when somebody paid, also when they closed the page first. Point a webhook at it for payment_intent.succeeded and checkout.session.completed. */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET, signature = request.headers.get("stripe-signature")
  if (!secret || !signature) return new Response(null, { status: 404 })
  let payment: string | null
  try { payment = stripeMessage(await request.text(), signature, secret) } catch { return new Response(null, { status: 400 }) }
  // The message only says which payment to look at. What happened is asked from Stripe again, and written down once.
  if (payment) { await source().settlePayment(payment); revalidatePath("/", "layout") }
  return Response.json({ received: true })
}
