# Responsive and navigation validation — 7 October 2026

The React interface was inspected in the Codex in-app browser. A temporary local viewport harness gave the embedded application exact 320 × 655, 768 × 655, and 1,024 × 655 CSS-pixel viewports; a direct browser view was 1,265 × 714 pixels. The 490 × 655 check below was recorded earlier the same day.

## Results

- At 320 pixels, the planner became a single column, the location controls fit, the three-item bottom navigation stayed visible, and no horizontal clipping appeared in the captured view. The top actions wrapped into two rows while retaining the brief, GeoJSON, and climate refresh controls.
- The 768-pixel layout kept the desktop sidebar and collapsed the planner/results workspace to one column before the content became cramped.
- At 1,024 pixels, the compact desktop layout kept the field form readable and all top actions in one row. The 1,265-pixel desktop screenshot showed the two-column planner and pathway comparison.
- At 320 pixels, selecting Climate signals and Satellite view scrolled to their sections and changed the highlighted navigation item. The current item is exposed with `aria-current="location"`. A functional source-contract check covers the planner/results boundary so the planner tab stays selected until the Satellite section comes into view.
- Keyboard-only review at desktop: Tab reaches the brand link and workspace controls with a visible focus outline. Enter on Climate signals and Satellite view scrolls to the requested content while retaining visible focus. Rotation planner remains current while pathway results are still in view; Satellite view becomes current at its section.
- The earlier 490 × 655 screenshot also showed a one-column form and no visible horizontal clipping.
- `pnpm run build` and `pnpm run test:functional` passed after the navigation change. The functional suite includes source-contract checks for passive, frame-coalesced scroll tracking, the planner/results boundary, and the accessible current-location state.

The navigation change only synchronizes the selected-section indicator with the existing section scroll controls. Rotation inputs, calculations, ranking, data requests, and exports were not changed. Browser checks used one page at a time and ordinary app startup requests; no generated load was sent to NASA services. Load testing remains fixture-only as recorded in [`server load validation`](SERVER_LOAD_VALIDATION_2026-10-07.md).

## Remaining scope

These checks cover one browser engine and the listed viewports. Keyboard-only navigation, screen-reader output, other browser engines, and physical-device safe-area behavior still need separate review. This evidence does not certify hosted deployment behavior.
