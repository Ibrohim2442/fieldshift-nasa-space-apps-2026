export type FarmSystem = 'dryland' | 'irrigated'
export type PlanningPriority = 'Save water' | 'Build soil' | 'Avoid repeated families' | 'Manage salinity'
export type SoilTexture = 'Loam' | 'Sandy' | 'Clay'
export type WaterAvailability = 'Limited' | 'Moderate' | 'Reliable'

export type Crop = { label: string; family: string | null; category: string; isLegume?: boolean; isCover?: boolean; waterDemandClass: number }
export type Pathway = {
  name: string
  crops: string[]
  subtitle: string
  tradeoff: string
  evidence: string
  system: FarmSystem
  values: [number, number, number]
  scoreReasons?: [string, string, string]
  salinityFit?: { score: number; coveragePct: number } | null
}

export const cropCatalog: Record<string, Crop> = {
  sorghum: { label: 'Sorghum', family: 'Poaceae', category: 'cereal', waterDemandClass: 1 },
  wheat: { label: 'Winter wheat', family: 'Poaceae', category: 'cereal', waterDemandClass: 2 },
  pulses: { label: 'Pulses', family: 'Fabaceae', category: 'legume', isLegume: true, waterDemandClass: 2 },
  chickpea: { label: 'Chickpea', family: 'Fabaceae', category: 'legume', isLegume: true, waterDemandClass: 2 },
  soybean: { label: 'Soybean', family: 'Fabaceae', category: 'legume', isLegume: true, waterDemandClass: 3 },
  cover: { label: 'Winter cover crop', family: null, category: 'cover', isCover: true, waterDemandClass: 1 },
  cotton: { label: 'Cotton', family: 'Malvaceae', category: 'fiber', waterDemandClass: 4 },
  sunflower: { label: 'Sunflower', family: 'Asteraceae', category: 'broadleaf', waterDemandClass: 3 },
  safflower: { label: 'Safflower', family: 'Asteraceae', category: 'broadleaf', waterDemandClass: 2 },
  canola: { label: 'Canola', family: 'Brassicaceae', category: 'broadleaf', waterDemandClass: 3 },
  barley: { label: 'Barley', family: 'Poaceae', category: 'cereal', waterDemandClass: 2 },
  flax: { label: 'Flax', family: 'Linaceae', category: 'broadleaf', waterDemandClass: 2 },
  maize: { label: 'Maize', family: 'Poaceae', category: 'cereal', waterDemandClass: 4 },
}

// Botanical families drive repeat penalties; the Khorezm cover-crop species is unspecified, so it is not assigned a made-up family.
// Crop water-demand classes remain uncalibrated ordinal heuristics.
const regionalRotationLibrary: Omit<Pathway, 'values'>[] = [
  { name: 'Chickpea–wheat–safflower', crops: ['chickpea','wheat','safflower','wheat','chickpea'], subtitle: 'A rainfed sequence with a legume break and oilseed diversification.', tradeoff: 'Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm seed, markets, and sowing windows locally.', evidence: 'NT2 · Karshi rainfed field trial (2019–2023)', system:'dryland' },
  { name: 'Wheat–barley–wheat–flax', crops: ['wheat','barley','wheat','flax','wheat'], subtitle: 'The Karshi NT1 crop-year table reports a barley and flax break in a rainfed wheat system.', tradeoff: 'The paper’s abstract and methods list chickpea where its crop-year table lists barley. This provisional pathway follows the table; resolve the source discrepancy before treating it as advice. Trial results also combine no-till and residue management.', evidence: 'NT1 · Karshi crop-year table; sequence discrepancy flagged (2019–2023)', system:'dryland' },
  { name: 'Wheat–safflower–wheat–barley', crops: ['wheat','safflower','wheat','barley','wheat'], subtitle: 'Alternating cereals with a broadleaf crop in a rainfed winter sequence.', tradeoff: 'Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm sowing windows and soil conditions locally.', evidence: 'NT3 · Karshi rainfed field trial (2019–2023)', system:'dryland' },
  { name: 'Safflower–wheat–canola', crops: ['safflower','wheat','canola','wheat','safflower'], subtitle: 'Alternating winter crops add crop-family diversity across seasons.', tradeoff: 'Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm canola suitability, sowing window, and markets locally.', evidence: 'NT4 · Karshi rainfed field trial (2019–2023)', system:'dryland' },
  { name: 'Cotton–wheat–maize', crops: ['cotton','wheat','maize','cotton','wheat'], subtitle: 'A locally studied irrigated cotton rotation with a summer cereal phase.', tradeoff: 'The Tashkent study compared crop sequences with tillage systems, so sequence effects are not isolated. Fit residue management and water allocation locally.', evidence: 'Tashkent region cotton rotation field study (2014)', system:'irrigated' },
  { name: 'Cotton–wheat–soybean', crops: ['cotton','wheat','soybean','cotton','wheat'], subtitle: 'An irrigated cotton system with a legume break crop.', tradeoff: 'The Tashkent study compared crop sequences with tillage systems, so sequence effects are not isolated. Confirm soybean seed, timing, water budget, and market access locally.', evidence: 'Tashkent region cotton rotation field study (2014)', system:'irrigated' },
  { name: 'Cotton–wheat–sorghum', crops: ['cotton','wheat','sorghum','cotton','wheat'], subtitle: 'An irrigated cotton sequence with a lower-demand summer cereal phase.', tradeoff: 'Sorghum is lower-demand in the heuristic, not an irrigation prescription. The Tashkent study also varied tillage; validate this sequence and water plan locally.', evidence: 'Tashkent region cotton rotation field study (2014)', system:'irrigated' },
  { name: 'Cotton–cover crop–cotton', crops: ['cotton','cover','cotton','cover','cotton'], subtitle: 'A Khorezm cotton sequence with a winter cover crop; the species is not identified in the study record.', tradeoff: 'Khorezm experiments also varied bed/tillage, residue, nitrogen, and irrigation management. Confirm cover-crop species and local salinity, timing, and water needs.', evidence: 'Khorezm cotton / cover-crop / cotton study (2008–2009)', system:'irrigated' },
]

// FAO crop salt-tolerance thresholds/slopes (ECe, dS/m). Crops lacking a quantitative
// FAO threshold are excluded from this index rather than assigned an invented value.
// Generic "canola" is excluded because FAO reports different values for B. rapa and B. napus,
// while the crop catalog does not identify the species.
const salinityResponse: Record<string, { threshold: number; slope: number }> = {
  barley: { threshold: 8, slope: 5 }, maize: { threshold: 1.7, slope: 12 },
  cotton: { threshold: 7.7, slope: 5.2 }, flax: { threshold: 1.7, slope: 12 }, sorghum: { threshold: 6.8, slope: 16 },
  soybean: { threshold: 5, slope: 20 }, wheat: { threshold: 6, slope: 7.1 }, sunflower: { threshold: 4.8, slope: 5 },
}

export function rankPathways(input: {
  system: FarmSystem
  priority: PlanningPriority
  soil: SoilTexture
  water: WaterAvailability
  previousCrop: string
  horizon: number
  rainMatchedEt0Mm: number | null
  precipitationMinusEt0Mm: number | null
  heatDays: number | null
  precipitationValidDays: number
  precipitationExpectedDays: number
  etoValidDays: number
  etoCandidateDays: number
  salinityECe: number | null
}) {
  const previousFamily = ({ Cotton:'Malvaceae', 'Winter wheat':'Poaceae', Maize:'Poaceae', Pulses:'Fabaceae' } as Record<string,string>)[input.previousCrop]
  const et0Estimate = input.precipitationMinusEt0Mm === null || input.rainMatchedEt0Mm === null
    ? null
    : input.rainMatchedEt0Mm - input.precipitationMinusEt0Mm
  const aridity = et0Estimate && et0Estimate > 0 && input.rainMatchedEt0Mm !== null
    ? clamp((et0Estimate - input.rainMatchedEt0Mm) / et0Estimate, 0, 1)
    : null

  const ranked = regionalRotationLibrary.filter(p => p.system === input.system).map(pathway => {
    const sequence = pathway.crops.slice(0, input.horizon)
    const families = sequence.map(id => cropCatalog[id].family)
    const uniqueFamilies = new Set(families.filter((family):family is string=>family!==null)).size
    const meanDemand = sequence.reduce((sum,id) => sum + cropCatalog[id].waterDemandClass, 0) / Math.max(1, sequence.length)
    const accessAdjustment = input.water === 'Reliable' ? 10 : input.water === 'Moderate' ? 0 : -6
    const demandMultiplier = aridity === null ? 3 : 5 + 7 * aridity
    const demandPenalty = meanDemand * demandMultiplier
    const heatPenalty = input.heatDays !== null && input.heatDays >= 45 ? meanDemand * 1.5 : 0
    const soilPenalty = input.soil === 'Sandy' ? meanDemand * 1.25 : input.soil === 'Clay' ? meanDemand * 0.5 : 0
    const waterFit = 86 + accessAdjustment - demandPenalty - heatPenalty - soilPenalty

    const hasLegume = sequence.some(id => cropCatalog[id].isLegume)
    const hasCover = sequence.some(id => cropCatalog[id].isCover)
    const cropDiversity = 48 + uniqueFamilies * 10 + (hasLegume ? 8 : 0) + (hasCover ? 5 : 0)
    const adjacentFamilyRepeats = families.filter((family,index) => index > 0 && family !== null && family === families[index - 1]).length
    const repeatsPreviousFamily = Boolean(previousFamily && families[0] && families[0] === previousFamily)
    const rotationBalance = 52 + uniqueFamilies * 8 + (hasLegume ? 6 : 0) - adjacentFamilyRepeats * 9 - (repeatsPreviousFamily ? 8 : 0)
    const values = [waterFit,cropDiversity,rotationBalance].map(value => Math.round(clamp(value,30,90))) as [number,number,number]
    const signed = (value: number) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}`
    const climateReason = aridity === null || et0Estimate === null
      ? 'NASA POWER rain–ET₀ deficit factor unavailable; baseline demand multiplier 3 is used.'
      : `On ${input.etoValidDays} matched UTC days with complete ET₀ inputs, NASA POWER rain totals ${Math.round(input.rainMatchedEt0Mm!)} mm vs estimated reference ET₀ ${Math.round(et0Estimate)} mm, giving a ${Math.round(aridity * 100)}% deficit factor.`
    const climateCoverage = input.precipitationExpectedDays > 0
      ? `Rain and mean temperature were paired on ${input.precipitationValidDays}/${input.precipitationExpectedDays} expected UTC days (${Math.round(input.precipitationValidDays / input.precipitationExpectedDays * 100)}% coverage). Complete ET₀ inputs were available on ${input.etoValidDays}/${input.etoCandidateDays} of those paired days; the rain–ET₀ comparison uses only those matched dates${input.etoCandidateDays > 0 && input.etoValidDays < input.etoCandidateDays * 0.8 ? ' and is withheld below the 80% completeness threshold' : ''}.`
      : 'NASA POWER daily paired-day coverage is unavailable.'
    const heatReason = input.heatDays === null
      ? 'Heat context unavailable; heat penalty omitted.'
      : `${input.heatDays} days ≥35°C; this rule applies a penalty at 45 days.`
    const rawDiversity = 48 + uniqueFamilies * 10 + (hasLegume ? 8 : 0) + (hasCover ? 5 : 0)
    const rawBalance = 52 + uniqueFamilies * 8 + (hasLegume ? 6 : 0) - adjacentFamilyRepeats * 9 - (repeatsPreviousFamily ? 8 : 0)
    const scoreReasons: [string, string, string] = [
      `Water fit · base 86; water access ${signed(accessAdjustment)}; crop-demand penalty −${demandPenalty.toFixed(1)}; heat penalty −${heatPenalty.toFixed(1)}; soil penalty −${soilPenalty.toFixed(1)}. Raw ${waterFit.toFixed(1)} → ${values[0]} (clipped to 30–90). Mean demand class ${meanDemand.toFixed(1)}/4 across ${sequence.length} phases. ${climateReason} ${heatReason}`,
      `Crop diversity · 48 base + 10 × ${uniqueFamilies} known families + ${hasLegume ? 8 : 0} legume + ${hasCover ? 5 : 0} cover = ${rawDiversity.toFixed(1)} before clipping → ${values[1]} (30–90). Unspecified cover-crop families are not guessed.`,
      `Rotation balance · 52 base + 8 × ${uniqueFamilies} known families + ${hasLegume ? 6 : 0} legume − 9 × ${adjacentFamilyRepeats} adjacent repeats − ${repeatsPreviousFamily ? 8 : 0} previous-family repeat = ${rawBalance.toFixed(1)} before clipping → ${values[2]} (30–90). ${previousFamily ? `Previous crop family: ${previousFamily}.` : 'Previous crop family is not mapped, so that check is skipped.'}`,
    ]
    scoreReasons[0] = `${scoreReasons[0]} ${climateCoverage}`
    const salinityObservations = input.salinityECe === null ? [] : sequence.flatMap(id => {
      const response = salinityResponse[id]
      return response ? [Math.min(100, response.slope * Math.max(0, input.salinityECe! - response.threshold))] : []
    })
    const salinityFit = salinityObservations.length ? {
      score: Math.round(100 - salinityObservations.reduce((sum,value) => sum + value, 0) / salinityObservations.length),
      coveragePct: Math.round(salinityObservations.length / sequence.length * 100),
    } : null
    return { ...pathway, values, scoreReasons, salinityFit }
  })

  if (input.priority === 'Manage salinity' && input.salinityECe !== null) {
    return ranked.sort((a,b) => (b.salinityFit?.coveragePct ?? -1) - (a.salinityFit?.coveragePct ?? -1)
      || (b.salinityFit?.score ?? -1) - (a.salinityFit?.score ?? -1))
  }
  const sortIndex = input.priority === 'Save water' ? 0 : input.priority === 'Build soil' ? 1 : 2
  return ranked.sort((a,b) => b.values[sortIndex] - a.values[sortIndex])
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}


