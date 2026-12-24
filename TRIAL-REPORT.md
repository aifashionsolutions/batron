# Batron — trial build 2026-12-24.35 (verification build)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Rollback: production is untouched; the pre-change copy of the engine is
`backups/index-2026-12-24.34-pre-crotch.html` and the production file is `index-2026-12-24.32.html`.
Previous trial build was 2026-12-24.34.

## 1. The reflex-corner defect and its fix

At the crotch (and at every reflex corner) the cut line is an outward offset of the seam line. The
corner turns through more than 180 degrees, so the offset point has to go into the open side of the
notch. The old code limited that point by the length of the two neighbouring seam edges
(`miterLimit * min(d1,d2) / 2`). On the crotch the neighbouring edges are short, so the allowance was
clamped down to a fraction of a centimetre: the cut line collapsed onto the seam line and the tailor
lost the seam allowance exactly where a trouser is stressed most.

The fix: the cut-in point of a reflex corner is limited by the allowance itself, not by the length of
the neighbouring edge. The edge-length limit stays where it belongs — narrow dart openings, which are
bridged separately so the dart remains a marking on the seam line.

| measurement (all 22 sizes) | before | after |
|---|---|---|
| minimum cut-to-seam gap at the crotch | 0.22 – 0.54 cm | 1.19 – 1.20 cm |
| crotch corner interior angle | 222.6° (kids 92) – 243.5° (men 54) | unchanged (seam is not touched) |
| seam line, every piece, every size | — | identical to 2026-12-24.34 (checksum of all seam points) |
| cut line changed | — | 88 pieces (tracksuit 44, pants 44), max point shift 1.105 cm |

## 2. Sewing allowances as factory operations (new)

Allowances are no longer one global number. Each operation carries four facts: the default allowance,
an approved mandatory minimum (empty until the workshop approves one — the default is never treated as
a floor), the fabric it suits, and the sewing/finishing method.

| operation | default | approved minimum | fabric | method |
|---|---|---|---|---|
| 4-thread overlock (knit) | 1.0 cm | not set | jersey, stretch cotton, knit | 4-thread overlock, 4 mm trimmed edge |
| overlock (coat, shirt) | 1.5 cm | not set | wool, poplin, heavy woven | overlock + plain seam, pressed open |
| trouser seam (cotton, twill) | 1.2 cm | not set | cotton, twill, gabardine | overlock + plain seam on crotch and side |
| hem | 4.0 cm | not set | all fabrics | 4 cm turned hem |
| fold edge | 0 cm | not set | all fabrics | cut on the fold |

A factory profile holds these values. The general table only seeds a new profile; the active profile
is the unit that is edited, stamped and exported. The profile name and fingerprint are printed on the
sheet, in the summary line and in the notes of every export (PLT, DXF, SVG, PDF), so a file can always
be traced back to the settings that produced it. Changing the profile changes the new drawing only;
nothing already exported changes silently.

## 3. Export gate

- Allowance below an **approved mandatory minimum** → production files (PLT, DXF, PDF 1:1, SVG, VIT)
  are disabled, the piece and the seam are named on screen, and a **review-only SVG** stays available
  with a clear "not approved for cutting" mark.
- Allowance below the **default** but not below an approved minimum → warning only, no block.
- With the defaults as they stand (no approved minimums yet) the app produces **0 blocks and 28
  warnings** across the full 220-combination sweep. All 28 are the front armhole and the front-lining
  armhole of the coat and shirt, at 1.33–1.34 cm against the 1.5 cm default: the same reflex clamp at
  the armhole, and the next geometric item to look at.

## 4. Tests (all executed on this build)

| test | result |
|---|---|
| 220 garment/size combinations, 1672 pieces | 0 build errors, 0 cut self-intersections, 0 audit failures |
| seam line vs 2026-12-24.34 | identical on every piece (checksum of all seam points) |
| cut line vs 2026-12-24.34 | 88 pieces changed, max shift 1.105 cm |
| crotch allowance, 22 sizes | 0.22–0.54 cm → 1.19–1.20 cm |
| PLT readback, 54 cases / 1404 piece checks | worst deviation 0.0018 cm |
| DXF readback, same cases | worst deviation 0.0001 cm |
| SVG readback, same cases | worst deviation 0.0011 cm |
| PDF 1:1 readback (tiled, cut line solid) | worst deviation 0.0070 cm |
| layout, 220 combinations | 0 cut-box overlaps, smallest gap 4.92 cm, 0 pieces outside the sheet |
| export gate, forced approved minimum 1.5 cm on knit overlock | PLT/DXF/PDF/SVG/VIT disabled, 15 pieces named, review SVG enabled |
| browser smoke test (headless Chrome) | app boots, draws, profile line shows name + fingerprint, exports enabled with defaults |

## 5. Open items

- No approved mandatory minimum is set yet. Until the workshop approves the real floor per operation,
  the gate can only warn; nothing blocks production.
- Coat and shirt front armhole and lining armhole: 1.33–1.34 cm against the 1.5 cm default. Warning
  only; the geometric cause (the reflex clamp at the armhole) is the next item to review.
- Factory profile contents that are not built yet: machine types and settings, fabric library, area
  rules per region, plotter and export settings, multiple saved profiles with switching, and the
  precedence rule (model setting → area rule → factory setting → general default).
- A real PLT cut on the workshop plotter and a sewn physical sample remain required before anything
  is approved for production.
