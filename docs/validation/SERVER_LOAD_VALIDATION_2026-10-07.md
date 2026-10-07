# Server capacity and mocked-load validation — 7 October 2026

The latest `pnpm run test:load` run used the local Windows workstation. NASA and OpenAI fetches were mocked; no generated load was sent to public services. Machine-readable measurements are in [`results/load-test-2026-10-07.json`](results/load-test-2026-10-07.json).

## Request results

- 1,000 distinct NASA POWER history-handler requests returned HTTP 200 in 1,242 ms. Mock upstream concurrency peaked at five, matching the configured POWER provider cap.
- The production HTTP router handled 1,000 simultaneous same-key history requests with HTTP 200 in 855 ms and one mocked upstream read. A separate 1,000-request current-climate burst returned HTTP 200 for every request and shared two mocked reads (daily and climatology). The router observed up to 128 concurrent inbound requests.
- From one synthetic client address, 1,000 unique-coordinate requests produced 29 HTTP 200 and 971 expected HTTP 429 responses in 102 ms; only the 29 admitted requests reached mocked upstreams.
- An isolated production server child completed a 1,000-request same-key history burst in 243 ms with one upstream read. A subsequent 1,000-unique-coordinate burst using synthetic trusted-proxy addresses returned HTTP 200 for all requests in 3,903 ms. It made 2,000 mocked POWER reads and peaked at five active provider requests. This does not validate a real proxy or deployment edge.
- Mocked 503 outage batches sent 1,000 requests to each of SoilGrids, HLS point, HLS field, and NEX. The first three routes returned only HTTP 502/503 responses and made 2,080 mocked calls apiece; NEX returned HTTP 502 for all requests and made two mocked calls. Peak mocked upstream concurrency was 32. Requests drained without an unbounded queue.
- 10,000 synthetic rate-limit keys retained 256 entries. An isolated gate capped at two active and three queued requests rejected 15 excess reads with HTTP 503 and `Retry-After: 2`; an aborted queued request was removed. Streaming response draining and cancellation, plus oversized-body rejection, also passed.

## Process memory

- The isolated production server child started at 47,681,536 bytes RSS and peaked at 234,315,776 bytes (about 223.5 MiB) RSS and 85,468,168 bytes (about 81.5 MiB) V8 heap during its two 1,000-request mocked batches. It ended at 218,112,000 bytes RSS (about 208.0 MiB) and 28,387,344 bytes V8 heap (about 27.1 MiB).
- The parent load-test process peaked at 277,368,832 bytes RSS (about 264.4 MiB) and 120,842,848 bytes V8 heap (about 115.2 MiB). It contains the production router, synthetic clients, and mocked response batches, so this is not the isolated server measurement.

These are single-process local samples, not browser RAM, a whole-container budget, or hosting-capacity guarantees. Upstream concurrency, queue, and rate-limit settings apply per Node process. Multi-replica deployment still needs platform-wide controls and staging measurements. Public NASA services must not be used for load tests.
