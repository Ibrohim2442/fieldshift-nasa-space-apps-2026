# Container deployment preparation — 1 October 2026

The app now has a multi-stage Dockerfile and an allowlist `.dockerignore`. The builder uses Node 24 and pnpm 11.19.0 to create `dist`; the runtime stage contains `dist`, the Node API modules, and only production dependencies, and runs as the `node` user. The app binds to `0.0.0.0` and honors the platform-provided `PORT`. The image healthcheck polls `/healthz` with a bounded timeout. The image declares `SIGTERM` for shutdown; the Node entrypoint drains accepted HTTP requests for a configurable period (25 seconds by default).

## Runtime-layout smoke check

Docker is not installed on the development workstation (`docker` command is unavailable), so no image build is claimed. The production runtime layout was assembled in an isolated directory and checked independently:

- `pnpm install --prod --frozen-lockfile --offline` succeeded with 18 production packages and skipped development dependencies.
- `node server/index.mjs` started with `PORT=4183`.
- `/healthz`, `/`, the generated JavaScript, and both generated CSS assets returned HTTP 200.
- An incomplete NEX request returned HTTP 400 before any upstream request.
- The exact Node healthcheck probe succeeded against the live local production server on port 4178.
- The isolated server was stopped after the smoke check. No NASA or OpenAI request was issued.
- `pnpm test:functional` also checks the container's build/runtime stages, production-only dependency install, non-root user, `/healthz` healthcheck, API server entrypoint, source allowlist, and absence of environment-secret exceptions in `.dockerignore`.
- `pnpm test:shutdown` exercised the production entrypoint with a test-only simulated `SIGTERM` through IPC. One accepted request completed before a two-second deadline and the process exited 0; another exceeded a 150 ms deadline and the process exited 1. New local connections were rejected after the signal in both cases. All upstream data were mocked.

## Remaining container release check

Run the documented `docker build` and `docker run` commands on a machine with Docker, then confirm `/healthz`, the host-assigned port, non-root runtime, API routing, server-side secret injection, and real `SIGTERM` delivery with a termination allowance longer than the configured drain. Run these checks again in the selected hosting platform before release.
