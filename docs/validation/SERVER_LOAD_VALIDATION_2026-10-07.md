# Server capacity and mocked-load validation — 7 October 2026

`pnpm run test:load` ran on the local Windows workstation. All NASA and OpenAI fetches were mocked; no load was sent to public services. Exact machine-readable measurements are in [`results/load-test-2026-10-07.json`](results/load-test-2026-10-07.json).

## Request results

- 1,000 distinct NASA POWER history-handler requests returned HTTP 200 in 2,037 ms. Mock upstream concurrency peaked at five, matching the configured provider cap.
- The production HTTP router handled 1,000 coalesced same-key requests with HTTP 200 in 878 ms and one upstream read. A separate 1,000-request current-climate burst returned HTTP 200 for every request and shared two upstream reads (daily and climatology).
- From one client address, 1,000 unique-coordinate requests produced 29 HTTP 200 and 971 expected HTTP 429 responses in 160 ms; only the 29 admitted requests reached mocked upstreams.
- In the isolated production server process, 1,000 unique-coordinate requests using synthetic trusted-proxy addresses all returned HTTP 200 in 4,081 ms. The batch made 2,000 mocked POWER reads and peaked at five active provider requests. This does not validate a real proxy or deployment edge.
- Mocked 503 outage batches sent 1,000 requests to each of SoilGrids, HLS point, HLS field, and NEX. Responses remained bounded to HTTP 502/503, global mocked upstream concurrency stayed at 32, and the request queue drained.
- 10,000 synthetic rate-limit keys retained 256 entries. An isolated gate capped at two active and three queued requests rejected 15 excess reads with HTTP 503 and `Retry-After: 2`; aborted queued work was removed. Streaming, cancellation, and oversized-body checks passed.

## Process memory

- The isolated production server child started at 47,611,904 bytes RSS and peaked at 242,741,248 bytes RSS (about 231.5 MiB) and 76,191,768 bytes V8 heap (about 72.7 MiB) during the 2,000-request synthetic run. It ended at the same sampled RSS and 54,032,608 bytes V8 heap.
- The parent load-test process peaked at 257,536,000 bytes RSS (about 245.6 MiB) and 102,281,384 bytes V8 heap (about 97.5 MiB). It retains synthetic clients, mock fixtures, and response batches; this is not the isolated server measurement.

These are single-process local samples, not browser RAM, a whole-container budget, or hosting capacity guarantees. The upstream concurrency, queue, and rate-limit settings apply per Node process. Multi-replica deployment still needs platform-wide controls and staging measurements. Public NASA services must not be used for load tests.
