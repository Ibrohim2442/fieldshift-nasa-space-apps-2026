# Netlify production deployment validation — 7 October 2026

## Release details

- Public production site: [https://fieldshift-nasa-space-apps-2026.netlify.app](https://fieldshift-nasa-space-apps-2026.netlify.app)
- Netlify project: `fieldshift-nasa-space-apps-2026`
- Source repository: `Ibrohim2442/fieldshift-nasa-space-apps-2026` (private GitHub repository)
- Production branch: `codex/internal`
- Initial production deploy recorded here: [`9491c23`](https://github.com/Ibrohim2442/fieldshift-nasa-space-apps-2026/commit/9491c23a308973d5d518b512e3fd94eb3ba571cb).
- Latest production deploy rechecked on 7 October: [`e900538`](https://github.com/Ibrohim2442/fieldshift-nasa-space-apps-2026/commit/e9005380cbe8eceea62ece6092ecd40468bfd2ef), from `codex/internal`. Git-connected production deploys are enabled for new commits to that branch.
- The initial deploy completed successfully. Netlify reported a 24-second build and 26-second total deploy, publishing the Vite site and one function bundle.
- Build configuration comes from the committed [`netlify.toml`](../../netlify.toml), `.node-version`, and `package.json`: `pnpm build`, `dist`, `netlify/functions`, Node.js 24.19.0, and pnpm 11.19.0.

## Hosted checks

All checks below ran against the renamed production URL over HTTPS on 7 October. Invalid-input probes return before provider requests.

| Request | Result | Observation |
| --- | --- | --- |
| `GET /` | 200 | FieldShift app rendered in the browser. |
| Main JavaScript and CSS assets | 200 | The current local build’s five JavaScript/CSS assets returned 200 and matched production by SHA-256; see [current parity check](END_TO_END_DEPLOY_PARITY_2026-10-07.md). Netlify adds its hosting disclosure and HUD script to the HTML response. |
| `GET /healthz` and `HEAD /healthz` | 200 | GET returned `{"status":"ok"}`; HEAD returned an empty body. |
| `GET /api/advisor` | 200 | `{"available":false}` because no OpenAI key is configured. |
| `POST /api/advisor` without a key | 503 | The optional advisor reports that it is not configured; it makes no OpenAI call. |
| Invalid `/api/power-climate` coordinates | 400 | Coordinate guard responded before NASA POWER access. |
| Missing coordinates on `/api/power-climate-history` | 400 | Input guard responded. |
| Missing coordinates on `/api/soilgrids-context` | 400 | Input guard responded. |
| Missing coordinates on `/api/hls-sample` | 400 | Input guard responded. |
| Empty sites on `POST /api/hls-field-sample` | 400 | Input guard responded. |
| Missing coordinates on `/api/nex-climate-horizon` | 400 | Input guard responded. |

The deployed dashboard loaded NASA POWER daily and monthly history for its demo Tashkent point, displayed NASA HLS point-index history and NASA CMR metadata, and displayed the configured NEX-GDDP-CMIP6 subset. The satellite section and Leaflet map rendered. The latest HLS pixel shown at the time was dated 10 June 2026 and correctly labeled as 119-day-old archive context, not a current crop measurement.

The latest recheck also confirmed `/healthz` returned HTTP 200, `/api/advisor` returned `{"available":false}`, and invalid NASA POWER coordinates were rejected with HTTP 400. The optional generative advisor is unavailable because no `OPENAI_API_KEY` is configured; the offline brief works. Current interactive workflow parity and asset hashes are recorded in [the end-to-end parity report](END_TO_END_DEPLOY_PARITY_2026-10-07.md).

The local-to-production workflow comparison and the later asset fingerprint check are recorded in [end-to-end deployment parity](END_TO_END_DEPLOY_PARITY_2026-10-07.md).

## Operational scope

- The local `pnpm test:functional` suite passed, including 10 Netlify adapter checks with zero external calls. The local build and mocked load/shutdown tests are documented in [`FUNCTIONAL_VALIDATION_2026-10-07.md`](FUNCTIONAL_VALIDATION_2026-10-07.md) and [`SERVER_LOAD_VALIDATION_2026-10-07.md`](SERVER_LOAD_VALIDATION_2026-10-07.md).
- This is a low-volume production smoke check, not a load test. Do not infer Netlify concurrency or NASA provider capacity from the local single-process mock run. Function instances do not share the app's in-process cache, queue, or rate-limit state.
- Netlify documents a 60-second synchronous function execution limit and 1,024 MB default memory. Review timeouts, request volume, function usage, and provider quotas before high-traffic events: [Netlify function configuration and limits](https://docs.netlify.com/build/functions/configuration/).
- The project dashboard showed a Functions allowance of up to 125,000 requests and 100 execution hours per month at deployment time. Check the team's current billing and usage dashboard before a public event; these plan details can change.
- No OpenAI API key or other secret was added. The offline evidence brief is available, while generative AI remains disabled.
