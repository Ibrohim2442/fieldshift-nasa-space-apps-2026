# Server capacity and mocked load validation — 1 October 2026

`pnpm test:load` replaces all external fetches with local mock responses. No NASA or OpenAI endpoint received these test requests.

## Results

- Latest v75 rerun, 1 October: 1,000 distinct NASA POWER history requests through the handler all returned HTTP 200 in 397 ms; peak mock upstream concurrency was 32, equal to the configured per-process cap.
- In that rerun, 1,000 concurrent requests through the actual production HTTP router for one cold coordinate all returned HTTP 200 in 355 ms; the loopback server observed 128 active requests at peak, and the requests shared one mocked upstream read.
- 1,000 different coordinates through the actual production HTTP router from one loopback client returned 29 HTTP 200 and 971 expected per-client HTTP 429 responses in 79 ms. Only the 29 accepted reads reached the mocked upstream. The same client had already used one of its 30 cold-read allowances in the preceding router batch. This checks bounded admission through the real route without bypassing the application's rate limit.
- Isolated production process memory check: a separate `node server/index.mjs` child handled 1,000 same-key HTTP requests while the parent supplied up to 128 local client sockets. All 1,000 returned HTTP 200 in 217 ms and shared one mocked upstream read. With 25 ms memory sampling, the child reached 83,714,048 bytes RSS (79.8 MiB) and 20,788,008 bytes V8 heap (19.8 MiB); it started at 50,561,024 bytes RSS (48.2 MiB). This is a local process sample under this request shape, not a container-wide memory limit or a deployment capacity guarantee.
- 1,000 simultaneous cold reads for one POWER coordinate: all succeeded and shared exactly one upstream fetch.
- 1,000 warm-cache reads: all succeeded without additional upstream fetches.
- Under mocked HTTP 503 upstream failures, each of SoilGrids, HLS point, HLS field, and NASA NEX received 1,000 concurrent synthetic client requests. Every route returned a bounded 502 or 503 response; the global mocked upstream peak stayed at 32 and the queue drained to zero after each batch. NEX's two failed shared raster reads were reused across all requests.
- 10,000 synthetic rate-limit keys retained no more than the configured test cap of 256.
- Isolated gate saturation at 2 active + 3 queued: 15 excess requests rejected promptly; the queued aborted request was removed; response helper returned HTTP 503 with `Retry-After: 2`.
- Streaming-body gate check: with two response bodies intentionally held open, only two fetches started and the third stayed queued. Draining one body started the queued request. All three bodies completed and the gate returned to zero active/queued tasks.
- Aborting a request during body streaming canceled the reader and returned the gate to zero active/queued tasks.
- Response-size check: a 5-byte mocked body was rejected under a 4-byte isolated test cap, and its concurrency permit was released. Production default is 2,000,000 bytes per upstream response, configurable up to 16,000,000.
- The run completed in about five seconds on this local machine. The combined load-test runner itself peaked at 314,982,400 bytes RSS (300.4 MiB) and 150,932,736 bytes V8 heap (143.9 MiB) because it retains synthetic client results, mock payloads, and multiple test batches; those figures are not the isolated server-process measurement above.

The latest exact status counts, timings, and memory samples are saved in `validation-results/load-test-2026-10-01.json`. All test fetches were mocked; no NASA or OpenAI requests were made.

## Operational limits

These results validate mocked endpoint behavior and the local production HTTP listener. The successful 1,000-unique-coordinate POWER batch uses separate synthetic client identities at the handler; the real-router unique-coordinate batch uses one client identity and therefore includes expected 429 responses. The isolated RSS sample covers the Node server process only; it is not browser RAM, whole-container memory, a NASA availability test, or a deployment/multi-replica capacity test. Concurrency and request limits are per Node process. A multi-replica deployment still needs platform-wide rate limits and staging tests. Public NASA services must not be stress-tested.
