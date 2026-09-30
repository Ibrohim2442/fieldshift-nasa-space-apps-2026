# FieldShift validation receipt v36

Date: 30 September 2026 (Asia/Tashkent)

- Confirmed the production Node server serves the built app and API routes on port 4177. The root production page returned HTTP 200.
- The POWER monthly-history proxy returned HTTP 502 with its generic unavailable message. This identifies a failed proxy request, not a NASA service outage. The exact Tashkent demo-point verified 2001-2025 snapshot remains the bounded UI fallback; it is labeled as archived history and is not used for other coordinates.
- Browser visual inspection remains unverified because the user's saved browser permission blocks local-page automation. Generative AI remains optional and unconfigured; the offline evidence brief is available.
- App source, production bundle, and pitch v13 are unchanged from the independently verified v34 build/deck receipt. This checkpoint revision records current runtime evidence and repairs the handoff version/status metadata.
- Checkpoint v36 archive and sidecar are verified by `verify_checkpoint_v36.mjs`, which checks exact manifest membership, per-file hashes and sizes, required artifacts, and forbidden paths.
