import { useColorScheme } from "react-native"

import { theme } from "../theme"

/** Token colors as plain values, for places that can't take a class name, such as SVG. */
export function useTheme() {
  return theme[useColorScheme() === "dark" ? "dark" : "light"]
}
