export type FieldCoordinates = { latitude: number; longitude: number }

function parseCoordinate(value: string, maximum: number): number | null {
  if (!value.trim()) return null
  const coordinate = Number(value)
  return Number.isFinite(coordinate) && Math.abs(coordinate) <= maximum ? coordinate : null
}

/** Empty strings stay invalid; numeric zero is a valid location on both axes. */
export function parseCoordinates(latitude: string, longitude: string): FieldCoordinates | null {
  const parsedLatitude = parseCoordinate(latitude, 90)
  const parsedLongitude = parseCoordinate(longitude, 180)
  return parsedLatitude === null || parsedLongitude === null
    ? null
    : { latitude: parsedLatitude, longitude: parsedLongitude }
}
