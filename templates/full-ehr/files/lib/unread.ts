/** Stands above words that were written from speech, until a person says they read them. It is in the words of the note, so every screen and every server shows it. */
export const UNREAD = "[Written from speech. Nobody has read it yet.]"
export const isUnread = (words: string) => words.includes(UNREAD)
/** After somebody said that they read all of it. */
export const readAll = (words: string) => words.split(`${UNREAD}\n`).join("").split(UNREAD).join("")
