# Container build attempt — 7 October 2026

The local production image was not built or run. The Dockerfile and allow-list `.dockerignore` were reviewed, and Docker Desktop 4.94.0 / Engine 29.8.2 responded before the build attempts. Both `docker build` attempts lost the BuildKit connection with `rpc error: code = Unavailable ... EOF` during dependency installation. The Docker Desktop engine then stopped. A follow-up `wsl --list --verbose` reported no installed WSL distributions, and the Docker client was no longer available in the current shell.

The first build transferred a 494.99 kB context under the `.dockerignore` allow-list and reached the frozen-lockfile install. No completed `fieldshift` image was present after either attempt. Therefore the image build, container healthcheck, in-container non-root identity, container API routing, and container shutdown have not been verified. The local Node production preview and process-level shutdown checks are separate evidence and do not close these container gates.

Retry after Docker Desktop's WSL backend is healthy. Then build the image, run it on a loopback-only host port, and verify `/healthz`, a valid and invalid API request, the in-container user, and SIGTERM draining. Verify the chosen hosting platform separately before claiming deployment readiness.
