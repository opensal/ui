import "server-only"

import { createHmac } from "node:crypto"

/** What a browser needs to join a call. `url` is null for the test service: nothing leaves the browser then. */
export type Ticket = { url: string | null; token: string }
/**
 * The connection to a video service. Write one of these for your own service, and return it from data/connections.ts.
 * The room, the waiting room, the chat and what is shared stay in this app. The service only carries picture and sound.
 */
export interface Video {
  name: string
  /** True for a service that connects nobody. The app says so on the screen. */
  test: boolean
  /** Whether it can write down what is said. Only then the app offers captions and drafts. */
  hears: boolean
  /** Whether it can record. Leave it false until you have a safe place for recordings. */
  records: boolean
  ticket(room: string, person: { id: string; name: string; host: boolean }): Promise<Ticket>
  record(room: string, on: boolean): Promise<void>
  /** Puts everybody out and closes the room. */
  close(room: string): Promise<void>
}

export const testVideo: Video = {
  name: "Test video", test: true, hears: true, records: true,
  async ticket() { return { url: null, token: "" } },
  async record() {},
  async close() {},
}

const part = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url")
/** LiveKit, in its cloud or on your own server. The secret never leaves this file, and a ticket opens one room for one person for ten minutes. */
export function liveKit({ url, key, secret }: { url: string; key: string; secret: string }): Video {
  const sign = (who: string, name: string, video: object) => { const now = Math.floor(Date.now() / 1000), body = `${part({ alg: "HS256", typ: "JWT" })}.${part({ iss: key, sub: who, name, nbf: now - 5, exp: now + 600, video })}`; return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}` }
  return {
    name: "LiveKit", test: false, hears: false, records: false,
    async ticket(room, p) { return { url, token: sign(p.id, p.name, { room, roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: false }) } },
    async record() { throw new Error("Set up a safe place for recordings first") },
    async close(room) {
      const r = await fetch(`${url.replace(/^ws/, "http").replace(/\/$/, "")}/twirp/livekit.RoomService/DeleteRoom`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${sign("server", "", { roomCreate: true })}` }, body: JSON.stringify({ room }), signal: AbortSignal.timeout(10_000) })
      // A room that nobody is in any more is gone already.
      if (!r.ok && r.status !== 404) throw new Error("The room didn’t close")
    },
  }
}
