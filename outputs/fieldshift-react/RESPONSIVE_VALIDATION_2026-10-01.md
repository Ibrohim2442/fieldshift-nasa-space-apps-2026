# Responsive readability and accessibility validation - 1 October 2026

## v78 NASA map controls

- The NASA imagery and field-location controls and the monthly NDVI timeline are exposed as named groups. The month slider now announces its displayed calendar date instead of only its numeric index.
- The GeoJSON file input stays available to the visible “Import GeoJSON” button but is removed as a separate, visually hidden tab stop.
- `pnpm build` passed with `index-C5IdtcjU.js` and `NasaMap-BnrAFxqS.js`; `pnpm test:functional` passed with zero external calls and static regression assertions for the new accessibility contracts.
- The live local preview served the current page, `/healthz`, and all current app/map JavaScript and CSS assets with HTTP 200. This does not replace rendered browser keyboard and screen-reader review, which remains pending.

## v75 selection states

- NASA map-layer and rotation-pathway buttons now expose their active selection with `aria-pressed`. Their existing labels, state updates, and score/map behavior are unchanged.
- `pnpm build` passed with `index-CrVLaSIM.js`; `pnpm test:functional` passed with zero external requests.
- The v74 1,000-request mocked load and graceful-shutdown validations remain applicable because this update only adds accessibility attributes to React controls.

## v74 selection semantics

- Planning priority controls now form a named accessible group and expose each option's pressed state, including the optional measured-salinity choice. Visual classes and click handlers are unchanged.
- `pnpm build` passed with `index-9cYQaP1r.js` and the existing `index-FfG8KGxZ.css`; `pnpm test:functional` passed with zero external requests.
- The v73 mocked 1,000-request load and shutdown results remain applicable because this update changes only React accessibility attributes.
- Browser keyboard and screen-reader behavior remains pending visual interaction review in an allowed browser.

## v73 UI update

- Crop sequences now wrap across lines instead of hiding later phases in narrow pathway cards. All crop steps remain in the original order; ranking, phase selection, and exports use the same data.
- The Crop phases range now has an associated visible label, an announced phase count, and a link to its existing explanatory note. The range remains 2-5 and its state handler is unchanged.
- `pnpm build` passed with `index-BUvaJ4GC.js` and `index-FfG8KGxZ.css`. `pnpm test:functional` passed with zero external requests.
- Compared current app source with the v72 checkpoint archive: only `src/App.tsx` and `src/responsive-polish.css` differ among application source, server modules, package/lockfile, Vite config, and HTML entrypoint.
- This is source and build evidence. Rendered wrapping, keyboard flow, and screen-reader announcement still need review in an allowed target browser.

## Earlier v65-v70 passes

The v65–v70 presentation updates are limited to responsive styling and regression assertions. At widths up to 680 px, the mobile navigation label size increases to 10 px and the page reserves more bottom space for it. Field profile labels, help text, selectors, coordinate inputs, and priority controls become larger, with 44 px minimum heights for the primary form controls. At widths up to 420 px, the form switches to one column. At 1051–1087 px, the planner/results columns collapse before their combined minimum width overflows the space left by the sidebar and gutters. A later readability pass darkens compact secondary text on light surfaces and raises selected fine print to 10 px; error and success status colors remain intact.

The new secondary text color `#526557` measures 6.25:1 on white and 5.45:1 on the darkest light surface checked (`#eaf1ed`), with intermediate pale surfaces between those values. This static color calculation supports the targeted selectors; it is not a full rendered-page WCAG audit.

Validation after the CSS edit:

- `pnpm build`: passed after the readability pass; TypeScript and Vite produced `index-C9YVk5iI.js` and `index-DozblfuX.css`.
- `pnpm test:functional`: passed with zero external requests and now checks the small-/medium-width layout rules, contrast tokens, and static container configuration.
- `pnpm test:load`: passed after the v67 medium-width adjustment: 1,000 unique handler reads in 358 ms, 1,000 same-key real-router reads in 375 ms, and 1,000 unique real-router coordinates from one client in 79 ms (29 accepted, 971 rate-limited). All service outage batches stayed bounded at 32 mock upstream calls.
- `pnpm audit --prod`: no known vulnerabilities found in production dependencies.
- `node work/fieldshift-pitch-v8-build/verify_functionality_sources_v67.mjs`: all 41 app, server, API-router, package, and dependency-lock files matched v66 byte for byte. No feature implementation, NASA parser, route, scoring rule, or dependency file changed.

Browser layout and keyboard/screen-reader behavior at 320, 375, 420, 680, 1050, 1051, 1087, 1088, and desktop widths still require visual and interaction review in an allowed target browser. A successful build and source comparison do not prove that text never clips or wraps awkwardly.
