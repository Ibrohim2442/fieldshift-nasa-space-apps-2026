# Container build attempt — 7 October 2026

The local production image was not built or run. The Dockerfile and allow-list `.dockerignore` were reviewed, and Docker Desktop 4.94.0 / Engine 29.8.2 responded before the build attempts. Both `docker build` attempts lost the BuildKit connection with `rpc error: code = Unavailable ... EOF` during dependency installation. The Docker Desktop engine then stopped. A follow-up `wsl --list --verbose` reported no installed WSL distributions, and the Docker client was no longer available in the current shell.

The first local build transferred a 494.99 kB context under the `.dockerignore` allow-list and reached the frozen-lockfile install. No completed `fieldshift` image was present after either local attempt. The image build, container healthcheck, in-container non-root identity, container API routing, and container shutdown were not verified locally. The local Node production preview and process-level shutdown checks are separate evidence and do not close these local container gates.

A local retry still requires a healthy Docker Desktop WSL backend. Run the image on a loopback-only host port and verify `/healthz`, a valid and invalid API request, the in-container user, and SIGTERM draining. Verify the chosen hosting platform separately before claiming deployment readiness.

## Follow-up hosted CI validation — 7 October 2026

After the local Docker attempt, GitHub Actions run [#19](https://github.com/Ibrohim2442/fieldshift-nasa-space-apps-2026/actions/runs/37609108407) successfully built the checked-in image on `ubuntu-latest`. Its smoke step observed the image healthcheck reach `healthy`, received HTTP 200 from `/healthz` and `/`, received HTTP 400 from an invalid POWER coordinate request, confirmed the runtime user was `node`, and confirmed a `docker stop --time 35` exit status of 0. CI shortened only the healthcheck interval and start period to make this check quick and deterministic. This verifies those image and runtime behaviors on GitHub's hosted Linux runner. It does not verify local Docker Desktop, valid provider-backed API behavior, the default healthcheck timing, or the selected production host and network edge.
