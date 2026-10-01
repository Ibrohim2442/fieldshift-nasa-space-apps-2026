# Responsive readability pass — 1 October 2026

The v65 change is limited to `src/responsive-polish.css`. At widths up to 680 px, the mobile navigation label size increases to 10 px and the page reserves more bottom space for it. Field profile labels, help text, selectors, coordinate inputs, and priority controls become larger, with 44 px minimum heights for the primary form controls. At widths up to 420 px, the form switches to one column.

Validation after the CSS edit:

- `pnpm build`: passed; TypeScript and Vite produced `index-BgtiJPcH.js` and `index--tZcPwIn.css`.
- `pnpm test:functional`: passed with zero external requests.
- `pnpm test:load`: passed with fully mocked upstreams; the real-router 1,000-request batches and outage cases remained bounded. See `SERVER_LOAD_VALIDATION_2026-10-01.md`.
- `node work/fieldshift-pitch-v8-build/verify_ui_only_v65.mjs`: all 43 protected TypeScript, Node server, script, package, and lock files matched the v64 checkpoint byte for byte. No feature implementation, NASA parser, route, scoring rule, or dependency file changed.

Browser layout and keyboard/screen-reader behavior at 320, 375, 420, 680, and desktop widths still require visual and interaction review in an allowed target browser. A successful build and source comparison do not prove that text never clips or wraps awkwardly.
