import { createFhirAdapter } from "@/components/opensal/shared/data/fhir"
import { createClinicalHandler } from "@/components/opensal/shared/data/server"
import { smart } from "./fhir-setup"

export const POST = createClinicalHandler({
  authorize: async (request) => {
    const connection = await smart.connection(request)
    if (!connection) return null
    return { adapter: createFhirAdapter({ ...connection, timeZone: "America/New_York" }) }
  },
})
