const api = 'https://appeears.earthdatacloud.nasa.gov/api'
const expected = ['HLSL30_VI.020', 'HLSS30_VI.020', 'HLSL30.020', 'HLSS30.020']

async function readJson(path) {
  const response = await fetch(`${api}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  })
  const body = await response.json()
  return { status: response.status, body }
}

const catalog = await readJson('/product')
if (catalog.status !== 200 || !Array.isArray(catalog.body)) {
  throw new Error(`AppEEARS product catalog failed with HTTP ${catalog.status}.`)
}
const products = new Map(catalog.body.map(product => [product.ProductAndVersion, product]))
const missing = expected.filter(id => !products.has(id))
if (missing.length) throw new Error(`AppEEARS catalog no longer lists: ${missing.join(', ')}`)

const details = {}
for (const id of expected) {
  const response = await readJson(`/product/${id}`)
  if (response.status !== 200 || !response.body || typeof response.body !== 'object') {
    throw new Error(`AppEEARS product details for ${id} failed with HTTP ${response.status}.`)
  }
  details[id] = response.body
}

const viIds = expected.slice(0, 2)
const sourceIds = expected.slice(2)
const viQuality = {}
for (const id of viIds) viQuality[id] = await readJson(`/quality/${id}`)
const fmaskDecode = {}
for (const id of sourceIds) fmaskDecode[id] = await readJson(`/quality/${id}/Fmask`)

const layerSummary = (id, layerName) => {
  const layer = details[id]?.[layerName]
  if (!layer) throw new Error(`AppEEARS product metadata does not contain ${id}/${layerName}.`)
  return {
    available: layer.Available,
    layer: layer.Layer,
    dataType: layer.DataType,
    fillValue: layer.FillValue,
    scaleFactor: layer.ScaleFactor,
    validMin: layer.ValidMin,
    validMax: layer.ValidMax,
    resolution: products.get(id).Resolution,
    doi: products.get(id).DOI,
  }
}

for (const id of viIds) {
  for (const layerName of ['NDVI', 'NDMI']) {
    const layer = layerSummary(id, layerName)
    if (!layer.available || layer.dataType !== 'int16' || layer.fillValue !== -19999
      || layer.scaleFactor !== 0.0001 || layer.validMin !== -1 || layer.validMax !== 1) {
      throw new Error(`Unexpected AppEEARS HLS-VI metadata for ${id}/${layerName}.`)
    }
  }
}

for (const id of sourceIds) {
  const fmask = details[id]?.Fmask
  if (!fmask?.IsQA || fmask.DataType !== 'uint8' || fmask.FillValue !== 255) {
    throw new Error(`Unexpected HLS Fmask metadata for ${id}.`)
  }
}

console.log(JSON.stringify({
  checkedAt: new Date().toISOString(),
  authentication: 'Not used; only public product and quality metadata endpoints were queried.',
  productCatalog: { status: catalog.status, productCount: catalog.body.length },
  products: Object.fromEntries(expected.map(id => [id, {
    available: products.get(id).Available,
    apiProductAndVersion: products.get(id).ProductAndVersion,
    doi: products.get(id).DOI,
    temporalExtentStart: products.get(id).TemporalExtentStart,
    temporalExtentEnd: products.get(id).TemporalExtentEnd,
  }])),
  viLayers: Object.fromEntries(viIds.map(id => [id, {
    NDVI: layerSummary(id, 'NDVI'),
    NDMI: layerSummary(id, 'NDMI'),
  }])),
  qualityApiForVi: Object.fromEntries(viIds.map(id => [id, viQuality[id]])),
  sourceFmask: Object.fromEntries(sourceIds.map(id => [id, {
    metadata: details[id].Fmask,
    decodedClasses: fmaskDecode[id].status === 200
      ? [...new Set(fmaskDecode[id].body.map(row => row.Name))]
      : { status: fmaskDecode[id].status, body: fmaskDecode[id].body },
  }])),
}, null, 2))
