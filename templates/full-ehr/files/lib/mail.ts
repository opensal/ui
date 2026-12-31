import "server-only"

import { createTransport } from "nodemailer"
import { sampleAllowed } from "./session"

/**
 * Sends an email through SMTP_URL. Only sign-in mail goes this way: invites, links and warnings. Never put anything about a patient in it.
 * Without SMTP_URL the email is printed where the app runs, and only while you develop or try things out.
 */
export async function sendMail(to: string, subject: string, words: string[]) {
  const text = words.join("\n\n")
  if (process.env.SMTP_URL) { if (!process.env.MAIL_FROM) throw new Error("Set MAIL_FROM, such as Example Clinic <no-reply@example.com>."); await createTransport(process.env.SMTP_URL).sendMail({ from: process.env.MAIL_FROM, to, subject, text }); return }
  if (!sampleAllowed()) throw new Error("Email is not set up. Set SMTP_URL and MAIL_FROM.")
  console.log(`\n--- Test email, not sent ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n---\n`)
}
