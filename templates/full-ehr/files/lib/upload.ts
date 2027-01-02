/** The biggest file somebody can send, in bytes. Some hosts take less than we do: UPLOAD_LIMIT says so, when the app is built. */
export const MOST_UPLOAD = Number(process.env.MOST_UPLOAD) || 20_000_000
export const MOST_UPLOAD_MB = Math.floor(MOST_UPLOAD / 1_000_000)
