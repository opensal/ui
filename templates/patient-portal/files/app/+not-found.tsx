import { Redirect } from "expo-router"

/** An address that leads nowhere, such as an old link. */
export default function Page() { return <Redirect href="/" /> }
