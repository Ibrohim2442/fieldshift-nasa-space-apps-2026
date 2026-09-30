# Server capacity and mocked load validation — 1 October 2026

`pnpm test:load` replaces all external fetches with local mock responses. No NASA or OpenAI endpoint received these test requests.

## Results

- 1,000 distinct NASA POWER history requests: all 1,000 returned HTTP 200 in 296 ms in the final rerun; peak mock upstream concurrency was 32, equal to the configured per-process cap.
- 1,000 simultaneous cold reads for one POWER coordinate: all succeeded and shared exactly one upstream fetch.
- 1,000 warm-cache reads: all succeeded without additional upstream fetches.
- Under mocked HTTP 503 upstream failures, each of SoilGrids, HLS point, HLS field, and NASA NEX received 1,000 concurrent synthetic client requests. Every route returned a bounded 502 or 503 response; the global mocked upstream peak stayed at 32 and the queue drained to zero after each batch. NEX's two failed shared raster reads were reused across all requests.
- 10,000 synthetic rate-limit keys retained no more than the configured test cap of 256.
- Isolated gate saturation at 2 active + 3 queued: 15 excess requests rejected promptly; the queued aborted request was removed; response helper returned HTTP 503 with `Retry-After: 2`.
- The run completed in about five seconds on this local machine.

The exact per-endpoint status counts and timings are saved in `validation-results/load-test-2026-10-01.json`.

## Operational limits

This validates in-process behavior against mocked responses; it is not a NASA availability test, browser RAM measurement, or a deployment/multi-replica load test. Concurrency and request limits are per Node process. A multi-replica deployment still needs platform-wide rate limits and staging tests. Public NASA services must not be stress-tested.
