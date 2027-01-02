import { Asset } from "expo-asset"
import * as React from "react"

const WEIGHTS: [string, number][] = [["400", require("@expo-google-fonts/figtree/400Regular/Figtree_400Regular.ttf")], ["500", require("@expo-google-fonts/figtree/500Medium/Figtree_500Medium.ttf")], ["600", require("@expo-google-fonts/figtree/600SemiBold/Figtree_600SemiBold.ttf")]]
/** In a browser, each weight is loaded once. When one doesn't come, the words show in the browser's own typeface. */
export function useTypeface() {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => { void Promise.allSettled(WEIGHTS.map(async ([weight, file]) => document.fonts.add(await new FontFace("Figtree", `url(${Asset.fromModule(file).uri})`, { weight }).load()))).then(() => setReady(true)) }, [])
  return ready
}
