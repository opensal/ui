import "server-only"

import { randomBytes } from "node:crypto"
import Stripe from "stripe"

/** What the browser needs to show the payment company's own form. There is never a card number in it. */
export type PayStart = { id: string; amount: number } & ({ kind: "test" } | { kind: "reader" } | { kind: "form"; key: string; secret: string } | { kind: "page"; url: string })
export type PayAnswer = { state: "paid" | "waiting" | "failed"; amount: number; /** Our invoice. */ invoice: string; /** Such as "Visa ending 4242". */ how: string; /** The one number of this payment, however it was asked about. It keeps it from being written down twice. */ ref: string; saved?: { customer: string; method: string; words: string } }
/** Takes card payments. Swap in another company by writing these seven. */
export interface Payments {
  name: string
  /** True while no real money moves. */ test: boolean
  /** Whether there is a card reader on the desk. */ reader: boolean
  /** `key` makes sure that pressing twice doesn't charge twice. */
  start(x: { invoice: string; amount: number; how: "form" | "reader"; keep: boolean; key: string }): Promise<PayStart>
  /** Charges a card they agreed to keep. */
  again(x: { invoice: string; amount: number; customer: string; method: string; key: string }): Promise<string>
  /** A page of the payment company, for somebody with a link. */
  page(x: { invoice: string; amount: number; back: string; key: string }): Promise<PayStart>
  ask(payment: string): Promise<PayAnswer>
  stop(payment: string): Promise<void>
  /** Gives money back to the same card. */
  refund(payment: string, amount: number, key: string): Promise<void>
}

const place = globalThis as typeof globalThis & { samplePayments?: Record<string, PayAnswer> }
const tests = () => (place.samplePayments ??= {})
/** Moves no money. The screen shows a stand-in form with "It worked" and "It failed". */
export const testPayments: Payments & { finish(payment: string, worked: boolean): void } = {
  name: "Test payments", test: true, reader: true,
  async start(x) { const id = `test_${randomBytes(9).toString("hex")}`; tests()[id] = { state: "waiting", amount: x.amount, invoice: x.invoice, ref: id, how: x.how === "reader" ? "test card, reader" : "test card", ...(x.keep && { saved: { customer: "test", method: "test", words: "Test card" } }) }; return { id, amount: x.amount, kind: "test" } },
  async again(x) { const id = `test_${randomBytes(9).toString("hex")}`; tests()[id] = { state: "paid", amount: x.amount, invoice: x.invoice, ref: id, how: "card on file" }; return id },
  async page(x) { return this.start({ ...x, how: "form", keep: false }) },
  async ask(id) { const p = Object.hasOwn(tests(), id) ? tests()[id] : undefined; if (!p) throw new Error("No such payment"); return { ...p } },
  async stop(id) { const p = tests()[id]; if (p?.state === "waiting") p.state = "failed" },
  async refund() {},
  finish(id, worked) { const p = Object.hasOwn(tests(), id) ? tests()[id] : undefined; if (p?.state === "waiting") p.state = worked ? "paid" : "failed" },
}

/** Stripe. The card is typed into Stripe's own form or tapped on its reader, so its number never touches this app. */
export function stripePayments({ secret, key, reader }: { secret: string; key: string; reader?: string }): Payments {
  const stripe = new Stripe(secret, { maxNetworkRetries: 2, timeout: 20_000 }), test = /^(sk|rk)_test_/.test(secret)
  // Only the number of the invoice goes along. Never a name or what the visit was about.
  const about = (invoice: string) => ({ description: `Invoice ${invoice}`, metadata: { invoice } })
  const words = (c?: Stripe.PaymentMethod.Card | Stripe.Charge.PaymentMethodDetails.Card | Stripe.Charge.PaymentMethodDetails.CardPresent | null) => (c?.last4 ? `${(c.brand ?? "card").replace(/^\w/, (l) => l.toUpperCase())} ending ${c.last4}` : "card")
  return {
    name: test ? "Stripe, test mode" : "Stripe", test, reader: !!reader,
    async start(x) {
      const customer = x.keep ? (await stripe.customers.create({ metadata: { invoice: x.invoice } }, { idempotencyKey: `${x.key}-customer` })).id : undefined
      const p = await stripe.paymentIntents.create({ amount: x.amount, currency: "usd", allowed_payment_method_types: [x.how === "reader" ? "card_present" as const : "card" as const], ...about(x.invoice), ...(customer && { customer, setup_future_usage: "off_session" as const }) }, { idempotencyKey: x.key })
      if (x.how === "reader") { if (!reader) throw new Error("There is no card reader"); await stripe.terminal.readers.processPaymentIntent(reader, { payment_intent: p.id }); return { id: p.id, amount: x.amount, kind: "reader" } }
      if (!p.client_secret) throw new Error("Stripe gave no secret")
      return { id: p.id, amount: x.amount, kind: "form", key, secret: p.client_secret }
    },
    async again(x) { return (await stripe.paymentIntents.create({ amount: x.amount, currency: "usd", customer: x.customer, payment_method: x.method, off_session: true, confirm: true, ...about(x.invoice) }, { idempotencyKey: x.key })).id },
    async page(x) {
      const s = await stripe.checkout.sessions.create({ mode: "payment", success_url: `${x.back}?payment={CHECKOUT_SESSION_ID}`, cancel_url: x.back, client_reference_id: x.invoice, metadata: { invoice: x.invoice }, payment_intent_data: about(x.invoice), line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: x.amount, product_data: { name: `Invoice ${x.invoice}` } } }] }, { idempotencyKey: x.key })
      if (!s.url) throw new Error("Stripe gave no page")
      return { id: s.id, amount: x.amount, kind: "page", url: s.url }
    },
    async ask(id) {
      let intent = id
      if (id.startsWith("cs_")) { const s = await stripe.checkout.sessions.retrieve(id); if (s.payment_status !== "paid" || !s.payment_intent) return { state: s.status === "expired" ? "failed" : "waiting", amount: s.amount_total ?? 0, invoice: s.metadata?.invoice ?? "", ref: id, how: "card" }; intent = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent.id }
      const p = await stripe.paymentIntents.retrieve(intent, { expand: ["latest_charge"] }), charge = typeof p.latest_charge === "object" ? p.latest_charge : null, card = charge?.payment_method_details?.card ?? charge?.payment_method_details?.card_present, how = words(card), customer = typeof p.customer === "string" ? p.customer : p.customer?.id, method = typeof p.payment_method === "string" ? p.payment_method : p.payment_method?.id
      return { state: p.status === "succeeded" ? "paid" : p.status === "canceled" ? "failed" : "waiting", amount: p.status === "succeeded" ? p.amount_received : p.amount, invoice: p.metadata.invoice ?? "", ref: p.id, how, ...(p.setup_future_usage && customer && method && p.status === "succeeded" && { saved: { customer, method, words: how } }) }
    },
    async stop(id) { if (id.startsWith("cs_")) return; if (reader) await stripe.terminal.readers.cancelAction(reader).catch(() => {}); const p = await stripe.paymentIntents.retrieve(id); if (p.status !== "succeeded" && p.status !== "canceled") await stripe.paymentIntents.cancel(id) },
    async refund(id, amount, key) { await stripe.refunds.create({ payment_intent: id, amount }, { idempotencyKey: key }) },
  }
}
/** Reads a message from Stripe, and gives the payment it is about. Null for anything else. Throws when Stripe didn't send it. */
export function stripeMessage(body: string, signature: string, secret: string) {
  const e = Stripe.webhooks.constructEvent(body, signature, secret)
  if (e.type === "payment_intent.succeeded") return e.data.object.metadata.invoice ? e.data.object.id : null
  return e.type === "checkout.session.completed" && e.data.object.metadata?.invoice ? e.data.object.id : null
}
