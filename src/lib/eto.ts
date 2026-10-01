export type WeatherDay = {
  date: string
  tempMean: number
  tempMax: number
  tempMin: number
  relativeHumidity: number
  wind2m: number
  solarRadiation: number
  surfacePressure: number
}

const invalid = (value: number) => !Number.isFinite(value) || value <= -900
const saturationVaporPressure = (temperature: number) => 0.6108 * Math.exp((17.27 * temperature) / (temperature + 237.3))

function extraterrestrialRadiation(latitudeRadians: number, dayOfYear: number) {
  const inverseDistance = 1 + 0.033 * Math.cos((2 * Math.PI / 365) * dayOfYear)
  const solarDeclination = 0.409 * Math.sin((2 * Math.PI / 365) * dayOfYear - 1.39)
  const sunsetAngle = Math.acos(Math.max(-1, Math.min(1, -Math.tan(latitudeRadians) * Math.tan(solarDeclination))))
  return (24 * 60 / Math.PI) * 0.082 * inverseDistance * (
    sunsetAngle * Math.sin(latitudeRadians) * Math.sin(solarDeclination) +
    Math.cos(latitudeRadians) * Math.cos(solarDeclination) * Math.sin(sunsetAngle)
  )
}

/** FAO-56 daily grass-reference ET₀ estimate. Returns null for incomplete input rows. */
export function estimateReferenceEt0(day: WeatherDay, latitudeDegrees: number, elevationMeters: number): number | null {
  const values = [day.tempMean, day.tempMax, day.tempMin, day.relativeHumidity, day.wind2m, day.solarRadiation, day.surfacePressure]
  const temperaturesPlausible = [day.tempMean,day.tempMax,day.tempMin].every(value=>value>=-90&&value<=65)
    && day.tempMin<=day.tempMax
    && day.tempMean>=day.tempMin-1
    && day.tempMean<=day.tempMax+1
  if (values.some(invalid)
    || !Number.isFinite(latitudeDegrees) || Math.abs(latitudeDegrees)>90
    || !Number.isFinite(elevationMeters)
    || !temperaturesPlausible
    || day.surfacePressure<10 || day.surfacePressure>120
    || day.relativeHumidity<0 || day.relativeHumidity>100
    || day.wind2m<0 || day.solarRadiation<0) return null
  const dayOfYear = Math.floor((Date.UTC(Number(day.date.slice(0,4)), Number(day.date.slice(4,6))-1, Number(day.date.slice(6,8))) - Date.UTC(Number(day.date.slice(0,4)),0,0)) / 86_400_000)
  const t = day.tempMean, tMax = day.tempMax, tMin = day.tempMin, rh = day.relativeHumidity
  const es = (saturationVaporPressure(tMax) + saturationVaporPressure(tMin)) / 2
  const ea = es * rh / 100 // FAO-56 Eq. 19: daily mean RH; less preferred than separate RHmax/RHmin inputs.
  const delta = 4098 * saturationVaporPressure(t) / ((t + 237.3) ** 2)
  const pressure = day.surfacePressure // NASA POWER PS is in kPa.
  const psychrometric = 0.000665 * pressure
  const ra = extraterrestrialRadiation(latitudeDegrees * Math.PI / 180, dayOfYear)
  const clearSky = Math.max(0.1, (0.75 + 2e-5 * elevationMeters) * ra)
  const shortwaveNet = 0.77 * day.solarRadiation
  const cloudiness = Math.max(0.05, Math.min(1, 1.35 * day.solarRadiation / clearSky - 0.35))
  const longwaveNet = 4.903e-9 * (((tMax + 273.16) ** 4 + (tMin + 273.16) ** 4) / 2) * (0.34 - 0.14 * Math.sqrt(Math.max(0, ea))) * cloudiness
  const netRadiation = shortwaveNet - longwaveNet
  const et0 = (0.408 * delta * netRadiation + psychrometric * (900 / (t + 273)) * day.wind2m * (es - ea)) /
    (delta + psychrometric * (1 + 0.34 * day.wind2m))
  return Number.isFinite(et0) ? Math.max(0, et0) : null
}
