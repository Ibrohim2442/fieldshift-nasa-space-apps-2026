# FieldShift validation receipt v34

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER product-source correction

- Updated the final slide 5 of pitch v13 after checking NASA's current primary documentation. The POWER Monthly / Annual API says meteorological parameters are derived from MERRA-2. NASA's POWER methodology describes the higher-resolution GPM IMERG rainfall as a daily product on an approximately 0.1° grid. The app's recent daily rainfall and the coarser POWER MERRA-2 climatology therefore need a cross-product qualifier.
- Replaced the visible 2001–25 source label with `POWER MONTHLY · MERRA-2 · 2001-25`; the footnote states that recent daily IMERG is a separate product and that the linear fits summarize the historical record.
- Replaced the incorrect speaker-note claim that monthly rain and temperature grids differ. The Uzbek notes now identify both monthly meteorological series as MERRA-2 at about 0.5° × 0.625°, distinguish the recent ~0.1° daily IMERG series, and cite the Monthly API, climatology API, product metadata, and source methodology.
- Primary references: [NASA POWER Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/), [NASA POWER data-source methodology](https://power.larc.nasa.gov/docs/methodology/data/sources/), [NASA POWER Climatology API](https://power.larc.nasa.gov/docs/services/api/temporal/climatology/), and [POWER meteorology climatology metadata](https://www.arcgis.com/home/item.html?id=97423bcb014a4dbbbb30a89c65e9bbcf).

## Deck integrity and visual review

- Final deliverable: `outputs/FieldShift_NASA_Space_Apps_Pitch_v13.pptx`; SHA-256 `72f6cf280605250c0d8904fbf1e72dddfd3a1cf298cb078277545da68cc28100`.
- Preserved all 8 slides, the existing theme, chart positions, and chart data. Slide 5 retained two native editable charts with embedded workbooks: one bar chart and one line chart, each with 50 numeric points. Slide 5 geometry did not change; same-renderer PNG hashes match v12 for slides 1–4 and 6–8.
- Inspected the final slide 5 render. The source label and new one-line caveat fit, and chart titles, axes, trends, archived date, footer, and page number remain visible.
- Presentation finalization passed: package integrity and slide layout each returned zero findings; first-party Artifact Tool import passed; 8 slides and both chart owners were confirmed. The source deck remains available as v12.
- Limit: the finalizer verified the portable PPTX structure and Artifact Tool import, not opening in Microsoft PowerPoint. The browser preview was not refreshed because the saved local-page permission blocked automated access.

## Checkpoint

- Checkpoint v34 is independently verified: 252 archive entries, 251 per-file SHA-256/byte-count checks, 111 required artifacts, and zero forbidden paths. Its archive digest is recorded in the adjacent `.sha256` sidecar.
