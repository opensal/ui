import { SecondStep } from "@/components/opensal/signin/second-step"

/** Make the link and the key on your server, for this person only. These are made up. */
const startApp = async () => ({ link: "otpauth://totp/Example%20Clinic:dr.test@example.com?secret=DEMODEMODEMODEMO&issuer=Example%20Clinic", key: "DEMODEMODEMODEMO" })

export default function Example() {
  return <SecondStep onPasskey={() => {}} onStartApp={startApp} onCode={(code) => (code === "000000" ? "Those numbers aren’t right. Use the newest ones." : undefined)} onBack={() => {}} />
}
