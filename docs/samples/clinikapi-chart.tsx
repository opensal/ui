"use client"
import { Allergies } from "@/components/opensal/blocks/allergies"
import { Booking } from "@/components/opensal/blocks/booking"
import { Prescriptions } from "@/components/opensal/blocks/prescriptions"
import { Problems } from "@/components/opensal/blocks/problems"
import { ClinicalProvider, useBookingData, usePatient, useRecords } from "@/components/opensal/shared/data/hooks"
import { createHttpAdapter } from "@/components/opensal/shared/data/http"

const adapter = createHttpAdapter({ url: "/api/clinical" })

function Chart({ patientId }: { patientId: string }) {
  const { patient, error } = usePatient(patientId), allergies = useRecords(patientId, "allergies"), problems = useRecords(patientId, "problems"), prescriptions = useRecords(patientId, "prescriptions"), booking = useBookingData(patientId)
  if (error) return <p role="alert">{error}</p>
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">{patient?.name ?? "Loading"}</h1>
      <Allergies allergies={allergies.items} onAdd={allergies.add} />
      <Problems problems={problems.items} onAdd={problems.add} />
      <Prescriptions prescriptions={prescriptions.items} />
      {booking.services && <Booking services={booking.services} clinicians={booking.clinicians} loadSlots={booking.loadSlots} onBook={booking.onBook} onCancel={booking.onCancel} />}
    </main>
  )
}

export function PatientChart({ patientId }: { patientId: string }) {
  return <ClinicalProvider adapter={adapter}><Chart patientId={patientId} /></ClinicalProvider>
}
