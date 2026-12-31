import "server-only"

import { AsyncLocalStorage } from "node:async_hooks"
import { headers } from "next/headers"

/** A question from the phone app brings its session in the Authorization header, never in a cookie. lib/phone.ts puts it here for as long as the answer takes. */
export const fromPhone = new AsyncLocalStorage<Headers>()
export const theirHeaders = async (): Promise<Headers> => fromPhone.getStore() ?? (await headers())
