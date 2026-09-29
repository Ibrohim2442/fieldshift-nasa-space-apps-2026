import { fetchJsonWithTimeout } from './http'

export type AnnualClimateValue = {
  year: number
  precipitationMm: number
  meanTemperatureC: number
  validMonths: number
}

export type PrecipitationReviewFlag = {
  year: number
  precipitationMm: number
  modifiedZ: number
  direction: 'high' | 'low'
}

export type PrecipitationReview = {
  status: 'assessed' | 'insufficient-baseline' | 'zero-spread'
  baselineStartYear: number
  baselineEndYear: number
  baselineYearCount: number
  expectedBaselineYears: number
  baselineMedianMm: number | null
  baselineMadMm: number | null
  threshold: number
  method: string
  flaggedYears: PrecipitationReviewFlag[]
}

export type PowerClimateHistory = {
  available: true
  startYear: number
  endYear: number
  years: AnnualClimateValue[]
  annualRainfallTrendMmPerYear: number
  annualTemperatureTrendCPerDecade: number
  precipitationReview: PrecipitationReview
  source: 'NASA POWER Agroclimatology Monthly API'
  sourceUrl: string
  precipitationMethod: string
  temperatureMethod: string
  interpretation: string
}

function isAnnualValue(value: unknown): value is AnnualClimateValue {
  if (!value || typeof value !== 'object') return false
  const point = value as Record<string, unknown>
  return Number.isInteger(point.year) && (point.year as number) >= 1981 && (point.year as number) <= new Date().getUTCFullYear() - 1
    && typeof point.precipitationMm === 'number' && Number.isFinite(point.precipitationMm) && point.precipitationMm >= 0 && point.precipitationMm <= 20_000
    && typeof point.meanTemperatureC === 'number' && Number.isFinite(point.meanTemperatureC) && point.meanTemperatureC >= -90 && point.meanTemperatureC <= 65
    && point.validMonths === 12
}

function isPrecipitationReview(value: unknown, years: AnnualClimateValue[]): value is PrecipitationReview {
  if (!value || typeof value !== 'object') return false
  const review = value as Record<string, unknown>
  const validStatus = review.status === 'assessed' || review.status === 'insufficient-baseline' || review.status === 'zero-spread'
  const validNullableNumber = (candidate: unknown) => candidate === null || (typeof candidate === 'number' && Number.isFinite(candidate))
  const flaggedYears = Array.isArray(review.flaggedYears) ? review.flaggedYears : []
  const validFlags = flaggedYears.every((flag: unknown) => {
    if (!flag || typeof flag !== 'object') return false
    const item = flag as Record<string, unknown>
    const annual = years.find(point => point.year === item.year)
    return Number.isInteger(item.year) && !!annual
      && typeof item.precipitationMm === 'number' && item.precipitationMm === annual.precipitationMm
      && typeof item.modifiedZ === 'number' && Number.isFinite(item.modifiedZ) && Math.abs(item.modifiedZ) > 3.5
      && (item.direction === 'high' || item.direction === 'low')
  })
  return validStatus
    && Number.isInteger(review.baselineStartYear) && Number.isInteger(review.baselineEndYear)
    && Number.isInteger(review.baselineYearCount) && Number.isInteger(review.expectedBaselineYears)
    && validNullableNumber(review.baselineMedianMm) && validNullableNumber(review.baselineMadMm)
    && typeof review.threshold === 'number' && review.threshold === 3.5
    && typeof review.method === 'string' && validFlags
    && ((review.status === 'assessed' && review.baselineYearCount === review.expectedBaselineYears
      && typeof review.baselineMedianMm === 'number' && typeof review.baselineMadMm === 'number' && review.baselineMadMm > 0)
      || (review.status !== 'assessed' && flaggedYears.length === 0))
}

export async function fetchPowerClimateHistory(latitude: number, longitude: number, signal?: AbortSignal): Promise<PowerClimateHistory> {
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new Error('Enter valid latitude and longitude before loading climate history.')
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) })
  const { response, body } = await fetchJsonWithTimeout(
    `/api/power-climate-history?${query}`,
    { signal, cache: 'no-store' },
    30_000,
    'NASA POWER climate-history request timed out.',
  )
  if (!response.ok) {
    const error = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' ? body.error : ''
    throw new Error(error || 'NASA POWER climate history is unavailable.')
  }
  if (!body || typeof body !== 'object') throw new Error('NASA POWER returned an invalid climate history.')
  const result = body as Record<string, unknown>
  const years = Array.isArray(result.years) ? result.years as AnnualClimateValue[] : []
  if (result.available !== true || years.length < 10
    || !years.every(isAnnualValue)
    || !Number.isInteger(result.startYear) || !Number.isInteger(result.endYear)
    || (result.startYear as number) > (result.endYear as number)
    || years[0]?.year !== result.startYear || years.at(-1)?.year !== result.endYear
    || typeof result.annualRainfallTrendMmPerYear !== 'number' || !Number.isFinite(result.annualRainfallTrendMmPerYear)
    || typeof result.annualTemperatureTrendCPerDecade !== 'number' || !Number.isFinite(result.annualTemperatureTrendCPerDecade)
    || !isPrecipitationReview(result.precipitationReview, years)
    || result.source !== 'NASA POWER Agroclimatology Monthly API'
    || typeof result.sourceUrl !== 'string' || typeof result.precipitationMethod !== 'string'
    || typeof result.temperatureMethod !== 'string' || typeof result.interpretation !== 'string') {
    throw new Error('NASA POWER returned an invalid climate-history summary.')
  }
  if (years.some((point, index) => index > 0 && point.year <= years[index - 1].year)) {
    throw new Error('NASA POWER returned unordered climate-history years.')
  }
  return result as PowerClimateHistory
}
