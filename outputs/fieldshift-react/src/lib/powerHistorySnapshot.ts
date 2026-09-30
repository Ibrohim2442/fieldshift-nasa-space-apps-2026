import type { PowerClimateHistory } from './powerHistory'

export const TASHKENT_POWER_SNAPSHOT_DATE = '2026-09-30'

// Display-precision values transcribed from the embedded workbook in the v7 pitch deck.
// A direct NASA POWER response on 30 September 2026 revalidated all 25 annual values at display precision.
// The raw request and response are archived in work/fieldshift-pitch-v8-build/power-monthly-demo-capture-2026-09-30.json.
const tashkentPowerArchive: PowerClimateHistory = {
  available: true,
  startYear: 2001,
  endYear: 2025,
  years: [
    [2001, 330.7, 14.69], [2002, 461.7, 14.63], [2003, 549.4, 13.87], [2004, 408.2, 14.96], [2005, 386.5, 14.49],
    [2006, 400.3, 14.69], [2007, 395.4, 14.47], [2008, 309.8, 14.17], [2009, 508.2, 13.95], [2010, 430.3, 14.99],
    [2011, 459.2, 13.8], [2012, 344.0, 13.41], [2013, 356.2, 14.81], [2014, 271.0, 13.94], [2015, 479.8, 14.55],
    [2016, 481.4, 15.28], [2017, 451.6, 14.32], [2018, 387.1, 14.25], [2019, 388.6, 14.71], [2020, 443.3, 13.52],
    [2021, 348.5, 14.61], [2022, 571.1, 14.91], [2023, 387.8, 15.05], [2024, 484.1, 14.16], [2025, 333.0, 15.75],
  ].map(([year, precipitationMm, meanTemperatureC]) => ({ year, precipitationMm, meanTemperatureC, validMonths: 12 })),
  annualRainfallTrendMmPerYear: 0.28,
  annualTemperatureTrendCPerDecade: 0.138,
  precipitationReview: {
    status: 'assessed',
    baselineStartYear: 2001,
    baselineEndYear: 2020,
    baselineYearCount: 20,
    expectedBaselineYears: 20,
    baselineMedianMm: 404.3,
    baselineMadMm: 51.5,
    threshold: 3.5,
    method: 'Exploratory modified z-score: 0.6745 x (annual total - baseline median) / baseline MAD; absolute scores above 3.5 are potential review flags.',
    flaggedYears: [],
  },
  source: 'NASA POWER Agroclimatology Monthly API',
  sourceUrl: 'https://power.larc.nasa.gov/docs/services/api/temporal/monthly/',
  precipitationMethod: 'Monthly mean daily PRECTOTCORR multiplied by calendar days and summed by year.',
  temperatureMethod: 'Monthly T2M values weighted by calendar days; annual records require all 12 valid paired months.',
  interpretation: 'Retrospective gridded climate context. Linear slopes are descriptive ordinary-least-squares fits only; they are not significance tests, climate attribution, forecasts, or crop-impact estimates.',
}

/** Return the archived NASA result only for the exact demo pin, never for another farm location. */
export function getTashkentPowerArchiveSnapshot(latitude: number, longitude: number): PowerClimateHistory | null {
  if (latitude.toFixed(6) !== '41.300000' || longitude.toFixed(6) !== '69.240000') return null
  return tashkentPowerArchive
}
