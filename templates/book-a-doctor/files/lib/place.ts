import * as Location from "expo-location"

/** Looks once where they are, and gives back only the name of the town. Null when they said no, or it can't tell. */
export async function townHere(): Promise<string | null> {
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return null
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), [at] = await Location.reverseGeocodeAsync(coords); return at?.city ?? at?.postalCode ?? null
  } catch { return null }
}
