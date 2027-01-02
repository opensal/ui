/** What goes on the paper: a title, then lines. A pair stands as "name: value". */
export type Paper = { title: string; lines: (string | readonly [string, string])[] }
const safe = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
export const pageOf = ({ title, lines }: Paper) => `<!doctype html><meta charset="utf-8"><title>${safe(title)}</title><body style="font:16px/1.5 system-ui,sans-serif;margin:40px;color:#111"><h1 style="font-size:24px">${safe(title)}</h1>${lines.map((l) => (typeof l === "string" ? `<p>${safe(l)}</p>` : `<p><b>${safe(l[0])}</b><br>${safe(l[1])}</p>`)).join("")}</body>`
