/** What we keep about a session besides Better Auth's own fields. Nobody can set these from a browser. */
export const SESSION_FIELDS = {
  /** True when a second step made this session. Without it, nothing opens but the page to set one up. */
  strong: { type: "boolean", required: true, defaultValue: false, input: false },
  /** The last time they showed it is them. Signing asks again after a while. */
  provedAt: { type: "date", required: false, input: false },
  /** The last time they did something. After a while the app locks. */
  seenAt: { type: "date", required: false, input: false },
  /** Wrong tries to unlock or confirm. Five end the session. */
  tries: { type: "number", required: true, defaultValue: 0, input: false },
  /** The location they work at today. */
  place: { type: "string", required: false, input: false },
  /** The hash of a word that only the person's phone has. See db/002-phone.sql. */
  deviceKey: { type: "string", required: false, input: false },
} as const
