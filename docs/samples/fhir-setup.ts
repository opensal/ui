import { createSmart, memoryStore } from "@/components/opensal/shared/data/smart"

export const smart = createSmart({
  servers: [{ id: "city", name: "City Hospital", fhirUrl: process.env.FHIR_URL!, clientId: process.env.SMART_CLIENT_ID! }],
  callbackUrl: "https://your-app.example/smart/callback",
  home: "/chart",
  failed: "/sign-in",
  scopes: "openid fhirUser patient/Patient.r patient/AllergyIntolerance.crs patient/Condition.rs",
  // For building. Before real patients, use Redis or a table.
  store: memoryStore(),
  secret: process.env.SMART_SECRET!,
})
