import type { ConfigContext, ExpoConfig } from "expo/config"

/** Everything is in app.json. This adds the one thing that depends on your clinic's address: an iPhone uses its passkeys only when the app names it. */
export default function config({ config }: ConfigContext): ExpoConfig {
  const on = process.env.EXPO_PUBLIC_PASSKEYS === "yes", server = process.env.EXPO_PUBLIC_SERVER?.trim(), app = config as ExpoConfig
  if (!on || !server?.startsWith("https://")) return app
  return { ...app, ios: { ...app.ios, associatedDomains: [...(app.ios?.associatedDomains ?? []), `webcredentials:${new URL(server).hostname}`] } }
}
