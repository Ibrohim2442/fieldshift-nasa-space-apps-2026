# Deployment and release checklist

- **Status reviewed:** 7 October 2026
- **Production site:** [fieldshift-nasa-space-apps-2026.netlify.app](https://fieldshift-nasa-space-apps-2026.netlify.app/)
- **Evidence:** [validation index](../validation/README.md)

## Netlify production status

The FieldShift application is deployed to Netlify. Git-connected production builds use the **codex/internal** branch. The site serves the React application and a Netlify Function that routes the same-origin API requests.

The 7 October production review verified the app shell and referenced assets over HTTPS, the health route, API input guards, the NASA map, and low-volume climate, soil, HLS, NEX, and evidence-brief workflows. The local-to-production report records the tested user flows and their limitations. Recheck provider statuses, dates, and the configured deployment commit before a public presentation.

The optional generative AI advisor has no OPENAI_API_KEY configured in the local or Netlify environment. The rules-based evidence brief works without it. If the team chooses to enable AI, add the key as a Netlify runtime secret and verify the advisor in a controlled staging check.

## Verified evidence

- The 7 October functional report records an earlier successful build. A later local attempt failed with a V8 Zone Allocation error near 250 MiB; the functional suite passed afterward. Rerun the build successfully on the release host before another application deployment.
- The 7 October functional suite passed 18 application checks and 10 Netlify-adapter checks with zero external requests. See [functional validation](../validation/FUNCTIONAL_VALIDATION_2026-10-07.md).
- Mocked load and graceful-shutdown checks passed. They exercise the local production router and test fixtures; they do not establish Netlify multi-instance capacity or NASA quotas. See [server-load validation](../validation/SERVER_LOAD_VALIDATION_2026-10-07.md).
- Low-volume production HTTPS checks confirmed the app shell, health route, API guards, and selected live data workflows. See [Netlify deployment validation](../validation/NETLIFY_DEPLOYMENT_2026-10-07.md) and [end-to-end parity](../validation/END_TO_END_DEPLOY_PARITY_2026-10-07.md).
- GitHub Actions run [#19](https://github.com/Ibrohim2442/fieldshift-nasa-space-apps-2026/actions/runs/37609108407) built and smoke-tested the container on a hosted Linux runner. The image healthcheck reached healthy, the health route and app returned HTTP 200, the process ran as node, and the container stopped cleanly. This is container evidence; the deployed Netlify application does not use that image.
- A local Docker Desktop build attempt failed after the BuildKit connection ended. The host then stopped. The hosted CI run passed its separate container smoke test. Details are in [container build validation](../validation/CONTAINER_BUILD_ATTEMPT_2026-10-07.md).

## Before the next release or presentation

- [ ] Confirm the intended commit is deployed on the production branch and open the live site from the presentation device.
- [ ] Check the live date ranges, valid-day coverage, archive ages, and partial/error states for NASA POWER, HLS, SoilGrids, NEX, and map layers.
- [ ] Confirm the browser saves the ICASA weather file, Markdown brief, and GeoJSON export where expected. Automated checks verify generated content and browser download handoff; repeat the saved-file check in the event browser.
- [ ] Review keyboard focus and screen-reader behavior in the target browser. The dated responsive report covers one browser engine and the listed viewport sizes.
- [ ] Review Netlify function usage, timeouts, error rates, provider quotas, and multi-instance behavior before inviting high traffic. Function caches, queues, and rate limits are per instance. The local mocked load suite does not send generated traffic to NASA.
- [ ] Re-run the frozen install, production build, functional suite, mocked load suite, shutdown suite, and production smoke check after application changes. Use the pinned Node.js and pnpm versions from the version files and package manifest.

Before high traffic, check the current function timeout, memory, and account limits in the [Netlify function documentation](https://docs.netlify.com/build/functions/configuration/) and the team’s usage dashboard. The project’s earlier billing snapshot may have changed.

## Container deployment path

The container image passed the documented hosted CI smoke check. The workstation’s Docker Desktop attempt did not complete, so container behavior has not been verified on this machine. If the team selects a container host, test its assigned port, healthcheck timing, non-root user, API routes, real SIGTERM delivery, termination allowance, runtime secrets, and network edge there. These container checks are separate from the Netlify release.

## NASA Space Apps and redistribution gates

- [ ] Confirm the selected Local Event’s rules for reusing pre-event research and code with its Local Lead.
- [ ] Have the copyright owners choose and add the project license. No root LICENSE is present.
- [ ] Complete source-license and provenance review for packages, fonts, icons, bundled assets, tiles, datasets, and team-created material. The package inventory records declared metadata and is not legal clearance.
- [ ] Add third-party notices and source citations required by the selected event.

See the [NASA submission license recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md), [third-party notices](../governance/THIRD_PARTY_NOTICES.md), and [2026 preparation checklist](../governance/SPACEAPPS_2026_PREP_CHECKLIST.md). Do not present unresolved licensing or code-reuse questions as cleared.
