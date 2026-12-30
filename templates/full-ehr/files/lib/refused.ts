/** Thrown when somebody may not see or do something. The `digest` is all a browser gets to know. */
export class Refused extends Error {
  digest: "NOT_ALLOWED" | "NEEDS_PROOF"
  constructor(why: "NOT_ALLOWED" | "NEEDS_PROOF", detail = "") { super(`${why}${detail && `: ${detail}`}`); this.name = "Refused"; this.digest = why }
}
export const whyRefused = (e: unknown) => (typeof e === "object" && e !== null && "digest" in e ? String(e.digest) : "")
