/** Lower case and without accents, so "jose" finds "José". */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** Which options to show for what was typed. The whole list comes back once the text is one of them. */
export function searchOptions<T extends { label: string }>(options: T[], query: string): T[] {
  const q = fold(query.trim())
  return !q || options.some((o) => fold(o.label) === q) ? options : options.filter((o) => fold(o.label).includes(q))
}
