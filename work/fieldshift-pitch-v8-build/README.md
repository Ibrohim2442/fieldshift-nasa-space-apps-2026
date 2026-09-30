# FieldShift pitch deck v8 source

Deck v8 preserves the 8-slide v7 presentation. It adds a dated 30 September 2026 HLS/POWER preview recheck and NASA's conditional HLS latency source to the Uzbek speaker notes on slide 6. The visible chart and 29 September satellite evidence remain explicitly dated.

## Rebuild

1. Make the bundled `@oai/artifact-tool` and `jszip` packages available to this build directory through the local workspace dependency runtime.
2. Set `RUNTIME_NODE_MODULES` to the bundled Node modules directory.
3. Run `edit_deck_v8.mjs` with the bundled Node executable. The script imports v7, updates its speaker note, restores the unchanged native chart parts and embedded workbooks, and finalizes v8.
4. Run `verify_final_v8.mjs` to import the final deck, verify all 8 slides, both editable charts and the added note, then render every slide and a montage.

The finalizer receipt and final slide renders are stored next to these scripts. The deck's native PowerPoint opening was not verified.
