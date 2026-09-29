# FieldShift pitch deck v7 source

Deck v7 updates the HLS scene-count evidence and the NASA spatial-scale footnote in the v6 presentation while preserving its eight-slide layout. The two editable charts use the original embedded workbooks from v6.

## Rebuild sequence

1. Run `edit_deck.mjs` to import v6, apply the text and Uzbek speaker-note edits, and export `candidate.pptx`.
2. Run `restore_source_chart_workbooks.mjs` to restore the unchanged native chart parts and their original embedded workbooks into `candidate-chartfix.pptx`.
3. Run `finalize_deck.mjs` to validate and write the v7 deck and its validation receipt.

The presentation skill runtime and Artifact Tool dependencies are local to this Codex machine and are intentionally not included. The output was structurally validated and rendered with Artifact Tool; native PowerPoint opening was not verified.
