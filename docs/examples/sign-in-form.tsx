import { SignInForm, SignInFrame } from "@/components/opensal/signin/sign-in-form"

const wait = () => new Promise<void>((done) => setTimeout(done, 400))

/** Your server checks these. Here any password works, and so do any six numbers but 000000. */
export default function Example() {
  return (
    <SignInFrame app={{ name: "Example Clinic" }} line="Everyone you care for, in one place.">
      <SignInForm
        defaultEmail="dr.test@example.com"
        note="Only for staff of this clinic."
        onPassword={async (_email, password) => { await wait(); return password === "wrong" ? { wrong: "The email or the password isn’t right." } : { next: "app" } }}
        onCode={async (code) => { await wait(); if (code === "000000") return "Those numbers aren’t right. Use the newest ones." }}
        onPasskey={wait}
        onBackupCode={wait}
        onForgot={wait}
      />
    </SignInFrame>
  )
}
