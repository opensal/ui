/** "Dr. Rowan Sample" as "RS". Titles don't count. */
export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w) && !/\.$/.test(w))
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((w) => w?.[0] ?? "").join("").toUpperCase()
}
