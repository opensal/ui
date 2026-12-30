import * as React from "react"
import { SignInMethods } from "@/components/opensal/signin/sign-in-methods"

export default function Example() {
  const [passkeys, setPasskeys] = React.useState([{ id: "mac", name: "Passkey, Mac", detail: "Added October 2" }, { id: "phone", name: "Passkey, iPhone", detail: "Added December 12" }])
  const [devices, setDevices] = React.useState([{ id: "here", name: "Chrome on a Mac", detail: "Main Street, now", here: true }, { id: "phone", name: "Safari on iPhone", detail: "Yesterday, 6:12 PM", phone: true }])
  return <SignInMethods password="Changed 3 months ago" passkeys={passkeys} app devices={devices} onChangePassword={() => {}} onNewCodes={() => {}} onAddPasskey={() => setPasskeys([...passkeys, { id: `${passkeys.length}`, name: "Passkey, this device", detail: "Added now" }])} onRemovePasskey={(id) => setPasskeys(passkeys.filter((k) => k.id !== id))} onSignOut={(id) => setDevices(devices.filter((d) => d.id !== id))} />
}
