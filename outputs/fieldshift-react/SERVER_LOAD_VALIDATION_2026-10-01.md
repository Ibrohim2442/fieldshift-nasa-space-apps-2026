# Server capacity and mocked load validation — 1 October 2026

`pnpm test:load` replaces all external fetches with local mock responses. No NASA or OpenAI endpoint received these test requests.

## Results

- Latest v82 run: 1,000 distinct NASA POWER history-handler reads returned HTTP 200 in 1,670 ms; mocked provider concurrency peaked at five, matching `FIELDSHIFT_POWER_CONCURRENCY=5`.
- The actual production HTTP router handled 1,000 same-key POWER history requests with HTTP 200 in 717 ms and one mocked upstream read. A separate 1,000-request same-key current-climate burst returned 1,000 HTTP 200 responses and shared two provider reads (one daily response and one climatology response).
- 1,000 different coordinates through the actual production router from one loopback client returned 29 HTTP 200 and 971 expected per-client HTTP 429 responses in 106 ms. Only 29 requests were admitted to the mocked upstream. This checks bounded admission without bypassing the per-client limit.
- An isolated production `node server/index.mjs` child handled 1,000 same-key history requests, then 1,000 unique-coordinate current-climate requests in 4,126 ms; all 2,000 returned HTTP 200. The unique batch made 2,000 mocked POWER requests and peaked at five active upstream fetches. The child used `FIELDSHIFT_TRUSTED_PROXY_HOPS=1`, with 1,000 distinct synthetic forwarded client addresses. This exercises the production router and gate, not a real proxy or its header policy.
- 25 ms sampling measured the isolated child at 230,461,440 bytes peak RSS (219.8 MiB) and 70,263,440 bytes peak V8 heap (67.0 MiB); it started at 51,011,584 bytes RSS (48.6 MiB) and ended at 227,151,872 bytes RSS (216.6 MiB). The compressed-only response cache lowered the previous same-harness peak from 264.5 MiB to 219.8 MiB. This is a local Node-process sample, not browser memory, container memory, or a deployment capacity guarantee; verify the selected host's memory budget.
- The complete load-test runner peaked at 329,117,696 bytes RSS (313.9 MiB) and 163,878,440 bytes V8 heap (156.3 MiB) because it also retains synthetic clients, mock fixtures, and the test batches. Do not report these runner figures as the isolated server-process memory.
- Under mocked HTTP 503 failures, each of SoilGrids, HLS point, HLS field, and NASA NEX received 1,000 concurrent synthetic requests. Every response was a bounded 502 or 503; global upstream concurrency stayed at 32 and the queue drained. NEX's failed shared raster reads were reused across requests.
- 10,000 synthetic rate-limit keys retained no more than the configured test cap of 256. Gate saturation at 2 active + 3 queued rejected 15 excess reads with HTTP 503 and `Retry-After: 2`; canceled queued work was removed. Streaming response, abort, and response-size tests confirmed permits stay held until body completion and oversized bodies are rejected.
- NASA POWER recent Daily + Climatology uses a 100-entry/16 MiB compressed-response cache, six-hour TTL, same-coordinate coalescing, and default five-fetch provider cap. The handler preserves NASA's payload shape; clients without gzip receive a decompressed identity response with the same JSON body.
- Under mocked HTTP 503 upstream failures, each of SoilGrids, HLS point, HLS field, and NASA NEX received 1,000 concurrent synthetic client requests. Every route returned a bounded 502 or 503 response; the global mocked upstream peak stayed at 32 and the queue drained to zero after each batch. NEX's two failed shared raster reads were reused across all requests.
- 10,000 synthetic rate-limit keys retained no more than the configured test cap of 256.
- Isolated gate saturation at 2 active + 3 queued: 15 excess requests rejected promptly; the queued aborted request was removed; response helper returned HTTP 503 with `Retry-After: 2`.
- Streaming-body gate check: with two response bodies intentionally held open, only two fetches started and the third stayed queued. Draining one body started the queued request. All three bodies completed and the gate returned to zero active/queued tasks.
- Aborting a request during body streaming canceled the reader and returned the gate to zero active/queued tasks.
- Response-size check: a 5-byte mocked body was rejected under a 4-byte isolated test cap, and its concurrency permit was released. Production default is 2,000,000 bytes per upstream response, configurable up to 16,000,000.
- The run completed in about ten seconds on this local machine. All fetches were mocked; no NASA or OpenAI request traffic was sent.

The latest exact status counts, timings, and memory samples are saved in `validation-results/load-test-2026-10-01.json`. All test fetches were mocked; no NASA or OpenAI requests were made.

## Operational limits

These results validate mocked endpoint behavior and the local production HTTP listener. The 1,000-unique-coordinate isolated-router batch uses synthetic trusted-proxy client addresses; it shows all requests can be admitted behind the configured default queue and concurrency cap but does not validate the actual edge proxy. The 1,000-unique-coordinate batch from one untrusted loopback client continues to return the expected 429s. The isolated RSS sample covers the Node server process only; it is not browser RAM, whole-container memory, a NASA availability test, or a deployment/multi-replica capacity test. Concurrency and request limits are per Node process. A multi-replica deployment still needs platform-wide rate limits and staging tests. Public NASA services must not be stress-tested.
