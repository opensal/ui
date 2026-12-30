// app/api/clinical/route.ts
import { createClinikApiAdapter } from "@/components/opensal/shared/data/clinikapi"
import { createClinicalHandler } from "@/components/opensal/shared/data/server"

const apiKey = process.env.CLINIKAPI_API_KEY

// Write these two with your own sign-in and your own rules.
declare function sessionOf(request: Request): Promise<{ id: string; clinicId: string } | null>
declare function maySee(user: { id: string; clinicId: string }, patientId: string): Promise<boolean>

export const POST = createClinicalHandler({
  authorize: async (request, { patientId }) => {
    const user = await sessionOf(request)
    if (!apiKey || !user || (patientId && !(await maySee(user, patientId)))) return null
    return { adapter: createClinikApiAdapter({ apiKey, clinicId: user.clinicId }), context: { user: user.id } }
  },
})
