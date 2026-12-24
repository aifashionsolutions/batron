# Batron — trial build 2026-12-24.34 (verification build)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Rollback: the production file is untouched; the pre-change copy is `index-2026-12-24.32.html` in this
repository and `backups/index-2026-12-24.32-pre-unify.html`. The old allowance engine is still in the
file and is selected with `BatronEngine.setSAMode('legacy')`.

## What changed
One function now produces the cut line (`cutGeometry` -> `saOutlineUnified`). The preview, the sheet,
PLT, DXF, SVG and PDF all read that one result (`p.cut`). The PDF used to draw the seam line as the
outer path and carried no cut line at all; it now draws the cut line solid and the seam line dashed.

Geometry fixes: a miter may not be longer than half the shorter edge it joins; reflex corners take a
single offset point; narrow dart openings are bridged (the dart stays on the seam line as a marking);
a piece whose segments form a bare ring (pockets) gets its closing edge; the fold trim only trims the
corners that touch the fold line.

## Tests (all executed on this build)
| test | result |
|---|---|
| 220 garment/size combinations, 1672 pieces | 0 build errors, 0 self-intersecting cut lines (was 176) |
| pieces whose cut area is smaller than the seam area | 0 (was 110; worst ratio 0.659 -> 1.081) |
| allowance on 16 500 seam edges | cap/edge/length/cuff/side/waist exactly 1.00 cm, hem exactly 4.00 cm |
| tight crotch curve on small kids sizes | 88 pieces flagged, minimum 0.22 cm (curve radius < allowance) |
| unit shapes: square, acute, reflex, cusp | offsets exact, no crossing |
| dimensions: 462 pieces re-read from PLT / DXF / SVG | worst 0.0024 / 0.0001 / 0.0009 cm |
| PDF 1:1 page size and 100 mm calibration square | page 210.00 x 297.00 mm, square 100.0 x 100.0 mm |
| seam line and measurements vs the old build | 1628 pieces, zero difference |
| old vs new cut line | 867 of 1628 pieces changed; median 0.65 mm, 90th pct 9.19 cm, max 17.65 cm |

## Independent readers
- DXF: ezdxf 1.4.5 (dimensions) and LibreOffice Draw (import + render; cut and seam arrive on separate
  layers and are drawn in different colours).
- PLT: read back with a standalone HP-GL parser written for this check (no plotter software is installed
  here). Pen 1 = cut, one closed path; pen 2 = seam, markings, notches and the piece label.
- PDF: PyMuPDF (page box and the calibration square) and pdftoppm at 72 dpi (raster measurement).

## Layout (fixed in .34)
The sheet now packs the CUT outlines instead of the seam outlines, and the page margin is added after
packing. Over 220 garment/size combinations: 0 overlapping cut boxes (was 56), 0 cut paths inside the
2 cm margin (lowest coordinate exactly 2.00 cm), smallest gap between neighbouring cut boxes exactly
3.00 cm. Exports re-measured after the change: PLT 0.0012 cm, DXF 0.0000 cm, SVG 0.0005 cm worst
error against the engine cut line; PDF still 210.00 x 297.00 mm with a 100.0 x 100.0 mm square.

## Still open

PLT pen assignment for text and the calibration square; cut-only / full-drawing export modes; the audit
does not yet check the cut line; fixed tolerances; the printed drafting step 3 disagrees with the
constants table on the front crotch formula; DXF header and AAMA conformance are unverified.

A physical sample is still required before any pattern is released for production.
