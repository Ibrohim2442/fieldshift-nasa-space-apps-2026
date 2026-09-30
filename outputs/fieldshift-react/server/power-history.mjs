const firstYear = 2001
const precipitationBaselineStartYear = 2001
const precipitationBaselineEndYear = 2020
const precipitationReviewThreshold = 3.5
const cacheTtlMs = 24 * 60 * 60_000
const cache = new Map()
const requestWindows = new Map()

function validCoordinate(value, limit) {
  return Number.isFinite(value) && Math.abs(value) <= limit
}

function parsePowerValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && value.trim() === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) && parsed > -900 ? parsed : null
}

function linearSlope(points, getValue) {
  const meanX = points.reduce((sum, point) => sum + point.year, 0) / points.length
  const meanY = points.reduce((sum, point) => sum + getValue(point), 0) / points.length
  const denominator = points.reduce((sum, point) => sum + (point.year - meanX) ** 2, 0)
  if (!denominator) return 0
  return points.reduce((sum, point) => sum + (point.year - meanX) * (getValue(point) - meanY), 0) / denominator
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  if (!sorted.length) return null
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function reviewPrecipitation(years) {
  const baseline = years.filter(point => point.year >= precipitationBaselineStartYear && point.year <= precipitationBaselineEndYear)
  const expectedBaselineYears = precipitationBaselineEndYear - precipitationBaselineStartYear + 1
  const common = {
    baselineStartYear: precipitationBaselineStartYear,
    baselineEndYear: precipitationBaselineEndYear,
    baselineYearCount: baseline.length,
    expectedBaselineYears,
    threshold: precipitationReviewThreshold,
    method: 'Exploratory modified z-score: 0.6745 × (annual total − baseline median) / baseline MAD; absolute scores above 3.5 are potential review flags.',
    flaggedYears: [],
  }
  if (baseline.length !== expectedBaselineYears) {
    return { ...common, status: 'insufficient-baseline', baselineMedianMm: null, baselineMadMm: null }
  }

  const baselineMedian = median(baseline.map(point => point.precipitationMm))
  const baselineMad = median(baseline.map(point => Math.abs(point.precipitationMm - baselineMedian)))
  if (baselineMedian === null || baselineMad === null || baselineMad === 0) {
    return {
      ...common,
      status: 'zero-spread',
      baselineMedianMm: baselineMedian === null ? null : Number(baselineMedian.toFixed(1)),
      baselineMadMm: baselineMad === null ? null : Number(baselineMad.toFixed(1)),
    }
  }

  const flaggedYears = years.flatMap(point => {
    const modifiedZ = 0.6745 * (point.precipitationMm - baselineMedian) / baselineMad
    if (Math.abs(modifiedZ) <= precipitationReviewThreshold) return []
    return [{
      year: point.year,
      precipitationMm: point.precipitationMm,
      modifiedZ: Number(modifiedZ.toFixed(2)),
      direction: modifiedZ > 0 ? 'high' : 'low',
    }]
  })
  return {
    ...common,
    status: 'assessed',
    baselineMedianMm: Number(baselineMedian.toFixed(1)),
    baselineMadMm: Number(baselineMad.toFixed(1)),
    flaggedYears,
  }
}

function limited(req) {
  const now = Date.now()
  const key = req.socket?.remoteAddress || 'unknown'
  const recent = (requestWindows.get(key) || []).filter(at => now - at < 10 * 60_000)
  if (recent.length >= 30) {
    requestWindows.set(key, recent)
    return true
  }
  recent.push(now)
  requestWindows.set(key, recent)
  if (requestWindows.size > 1_000) {
    for (const [address, times] of requestWindows) {
      if (!times.some(at => now - at < 10 * 60_000)) requestWindows.delete(address)
    }
  }
  return false
}

export async function handlePowerHistory(req, res) {
  const send = (status, body, cacheControl = 'no-store') => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(JSON.stringify(body))
  }

  if (req.method !== 'GET') return send(405, { error: 'Use GET for NASA POWER climate history.' })
  if (limited(req)) return send(429, { error: 'Climate-history request limit reached. Try again later.' })

  const query = new URL(req.url || '/', 'http://localhost').searchParams
  const latitudeText = query.get('latitude')
  const longitudeText = query.get('longitude')
  if (latitudeText === null || latitudeText.trim() === '' || longitudeText === null || longitudeText.trim() === '') {
    return send(400, { error: 'Provide valid latitude and longitude coordinates.' })
  }
  const latitude = Number(latitudeText)
  const longitude = Number(longitudeText)
  if (!validCoordinate(latitude, 90) || !validCoordinate(longitude, 180)) {
    return send(400, { error: 'Provide valid latitude and longitude coordinates.' })
  }

  const endYear = new Date().getUTCFullYear() - 1
  if (endYear - firstYear + 1 < 10) return send(503, { error: 'NASA POWER does not yet have a ten-year comparison period.' })
  const key = `${latitude.toFixed(6)},${longitude.toFixed(6)},${firstYear}-${endYear}`
  const cached = cache.get(key)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(key)
    cache.set(key, cached)
    return send(200, cached.value, 'private, max-age=3600, stale-while-revalidate=86400')
  }
  if (cached) cache.delete(key)

  const params = new URLSearchParams({
    parameters: 'PRECTOTCORR,T2M',
    community: 'AG',
    longitude: String(longitude),
    latitude: String(latitude),
    start: String(firstYear),
    end: String(endYear),
    format: 'JSON',
  })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25_000)
  try {
    const response = await fetch(`https://power.larc.nasa.gov/api/temporal/monthly/point?${params}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return send(response.status === 429 ? 503 : 502, { error: `NASA POWER monthly service returned ${response.status}.` })
    const text = await response.text()
    if (text.length > 1_000_000) return send(502, { error: 'NASA POWER returned an unexpectedly large climate-history response.' })
    let body
    try { body = JSON.parse(text) } catch { return send(502, { error: 'NASA POWER returned an unreadable climate-history response.' }) }
    if (body?.messages?.length) {
      return send(502, { error: 'NASA POWER could not build this monthly climate history.' })
    }
    if (body?.parameters?.PRECTOTCORR?.units !== 'mm/day' || body?.parameters?.T2M?.units !== 'C') {
      return send(502, { error: 'NASA POWER climate-history units changed or were not reported; annual values were not calculated.' })
    }
    const parameters = body?.properties?.parameter
    const rainSeries = parameters?.PRECTOTCORR
    const temperatureSeries = parameters?.T2M
    if (!rainSeries || !temperatureSeries || typeof rainSeries !== 'object' || typeof temperatureSeries !== 'object') {
      return send(502, { error: 'NASA POWER returned an incomplete monthly climate history.' })
    }

    const years = []
    for (let year = firstYear; year <= endYear; year += 1) {
      let precipitationMm = 0
      let temperatureWeighted = 0
      let validDays = 0
      let validMonths = 0
      for (let month = 1; month <= 12; month += 1) {
        const key = `${year}${String(month).padStart(2, '0')}`
        const meanDailyRain = parsePowerValue(rainSeries[key])
        const meanTemperature = parsePowerValue(temperatureSeries[key])
        if (meanDailyRain === null || meanDailyRain < 0 || meanTemperature === null || meanTemperature < -90 || meanTemperature > 65) continue
        const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
        precipitationMm += meanDailyRain * daysInMonth
        temperatureWeighted += meanTemperature * daysInMonth
        validDays += daysInMonth
        validMonths += 1
      }
      if (validMonths === 12) {
        years.push({
          year,
          precipitationMm: Number(precipitationMm.toFixed(1)),
          meanTemperatureC: Number((temperatureWeighted / validDays).toFixed(2)),
          validMonths,
        })
      }
    }
    if (years.length < 10) return send(502, { error: 'NASA POWER returned fewer than ten complete years for this location.' })
    const result = {
      available: true,
      startYear: years[0].year,
      endYear: years.at(-1).year,
      years,
      annualRainfallTrendMmPerYear: Number(linearSlope(years, point => point.precipitationMm).toFixed(2)),
      annualTemperatureTrendCPerDecade: Number((linearSlope(years, point => point.meanTemperatureC) * 10).toFixed(3)),
      precipitationReview: reviewPrecipitation(years),
      source: 'NASA POWER Agroclimatology Monthly API',
      sourceUrl: 'https://power.larc.nasa.gov/docs/services/api/temporal/monthly/',
      precipitationMethod: 'Monthly mean daily PRECTOTCORR multiplied by calendar days and summed by year.',
      temperatureMethod: 'Monthly T2M values weighted by calendar days; annual records require all 12 valid paired months.',
      interpretation: 'Retrospective gridded climate context. Linear slopes are descriptive ordinary-least-squares fits only; they are not significance tests, climate attribution, forecasts, or crop-impact estimates.',
    }
    cache.set(key, { savedAt: Date.now(), value: result })
    while (cache.size > 100) cache.delete(cache.keys().next().value)
    return send(200, result, 'private, max-age=3600, stale-while-revalidate=86400')
  } catch (error) {
    if (error?.name === 'AbortError') return send(504, { error: 'NASA POWER monthly history timed out. Try again later.' })
    console.error('FieldShift POWER history error:', error?.message || 'unknown')
    return send(502, { error: 'NASA POWER monthly history is unavailable.' })
  } finally {
    clearTimeout(timeout)
  }
}
