/** The address people open, without a slash at the end. Set APP_URL. On Vercel it can stay empty: Vercel says which address the live app has. */
export const appUrl = () => (process.env.APP_URL || (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).replace(/\/+$/, "")
