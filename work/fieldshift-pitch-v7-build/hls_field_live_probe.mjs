const points = [
  { longitude: 69.24, latitude: 41.29995 },
  { longitude: 69.237568, latitude: 41.30175 },
  { longitude: 69.242432, latitude: 41.30175 },
  { longitude: 69.237568, latitude: 41.29825 },
  { longitude: 69.242432, latitude: 41.29825 },
  { longitude: 69.24, latitude: 41.30175 },
  { longitude: 69.239865, latitude: 41.29825 },
  { longitude: 69.237703, latitude: 41.29995 },
  { longitude: 69.242297, latitude: 41.29995 },
  { longitude: 69.238784, latitude: 41.30095 },
  { longitude: 69.241216, latitude: 41.30095 },
  { longitude: 69.241081, latitude: 41.29905 },
];

const baseUrl = process.env.FIELD_SHIFT_URL || "http://localhost:4177";
const response = await fetch(`${baseUrl}/api/hls-field-sample`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ points }),
});
const body = await response.json();
const summary = {
  httpStatus: response.status,
  available: body.available,
  reason: body.reason,
  sampleCount: body.sampleCount,
  searchedScenes: body.searchedScenes,
  failedScenes: body.failedScenes,
  noValidPixelScenes: body.noValidPixelScenes,
  observations: (body.observations || []).map((item) => ({
    date: item.observedAt,
    scene: item.scene,
    requested: item.requestedSamples,
    valid: item.validSamples,
    sampleRows: item.samples?.length,
    pairedRows: item.samples?.filter((site) => site.ndvi !== null && site.ndmi !== null).length,
    firstSite: item.samples?.[0],
  })),
  error: body.error,
};
console.log(JSON.stringify(summary, null, 2));
if (!response.ok || body.available !== true || !(body.observations || []).every((item) => item.samples?.length === points.length)) {
  process.exitCode = 1;
}
