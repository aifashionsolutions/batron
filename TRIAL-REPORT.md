# Batron — trial build 2026-12-24.36 (verification build)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Rollback: production is untouched; the pre-change engines are
`backups/index-2026-12-24.35-pre-armhole.html`, `backups/index-2026-12-24.34-pre-crotch.html` and
`index-2026-12-24.32.html`. Previous trial build was 2026-12-24.35.

## 1. Corner geometry: one rule, applied twice

The cut line is an outward offset of the seam line. Two different corner problems came from the same
place — a corner being limited by the length of the seam edges next to it instead of by the allowance.

**Reflex corner (crotch), fixed in .35.** At the crotch the offset point goes into the open side of the
notch. The old code limited it by the two neighbouring edge lengths, which are short there, so the
allowance collapsed to a fraction of a centimetre.

**Convex corner (armhole, shoulder, neck, underarm), fixed in .36.** Where the miter had room, the old
test compared it to half the shorter neighbouring edge and demoted it to a bevel. The armhole is
sampled with short edges (0.45–1.3 cm), so the armhole/shoulder, shoulder/neck and side/armhole corners
were all bevelled, and the chamfer cut inside the corner: 1.33–1.34 cm where 1.5 cm was asked for. The
same test also replaced the exact offset vertex on every smooth curve with the midpoint of two offset
points, which loses a little allowance on every vertex of every curve.

The fix, in both places: whether a corner may be cut sharp is decided by the allowance
(`miterLimit × allowance`), never by the length of the neighbouring edge. A narrow dart opening is
still rejected, because its two offset lines are nearly parallel and their intersection lands far
outside that limit, and those openings are bridged separately anyway.

| measurement (all 220 combinations, 1672 pieces) | .35 | .36 |
|---|---|---|
| named edges below their allowance | 28 (armhole, 1.33–1.34 of 1.5) | 0 |
| worst allowance ratio (got / wanted) | 0.89 | 1.000 |
| export gate with the defaults | 0 blocks, 28 warnings | 0 blocks, 0 warnings |
| cut self-intersections | 0 | 0 |
| seam line | identical to .34 | identical to .34 |
| longest miter, as a multiple of its allowance | — | 1.48× (1.77 cm); nothing above 1.5× |

Cut line movement against .34: 1100 pieces, largest 1.418 cm (the crotch, from .35), everything else a
few tenths of a millimetre on curves and corners. Against .35 the change is the three real corners of
each coat and shirt front and back (bevel → miter) plus the curve vertices.

## 2. Sewing allowances as factory operations (from .35)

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

A factory profile holds these values. The general table only seeds a new profile; the active profile is
the unit that is edited, stamped and exported. The profile name and fingerprint are printed on the
sheet, in the summary line and in the notes of every export, so a file can be traced back to the
settings that produced it.

## 3. Export gate

- Allowance below an **approved mandatory minimum** → production files (PLT, DXF, PDF 1:1, SVG, VIT)
  are disabled, the piece and the seam are named on screen, and a **review-only SVG** stays available
  with a clear "not approved for cutting" mark.
- Allowance below the **default** but not below an approved minimum → warning only, no block.
- With the defaults as they stand (no approved minimums yet) the app now produces **0 blocks and 0
  warnings** across the full sweep.

## 4. Tests (all executed on this build)

| test | result |
|---|---|
| 220 garment/size combinations, 1672 pieces | 0 build errors, 0 cut self-intersections, 0 audit failures |
| seam line vs 2026-12-24.34 | identical on every piece |
| cut vs 2026-12-24.34 | 1100 pieces moved, largest 1.418 cm (crotch) |
| allowance on every named edge, every piece | exactly as configured (worst ratio 1.000) |
| cut area vs seam area, every piece | always larger; worst ratio 1.081 |
| longest miter in the whole sweep | 1.48× its allowance (1.77 cm) |
| PLT readback, 54 cases / 1404 piece checks | worst deviation 0.0018 cm |
| DXF readback, same cases | worst deviation 0.0001 cm |
| SVG readback, same cases | worst deviation 0.0011 cm |
| PDF 1:1 readback (tiled, cut line solid) | worst deviation 0.0070 cm |
| layout, 220 combinations | 0 cut-box overlaps, smallest gap 4.93 cm, 0 pieces outside the sheet |
| export gate, forced approved minimum 1.5 cm on knit overlock | PLT/DXF/PDF/SVG/VIT disabled, 15 edges named, review SVG enabled |
| browser smoke test (headless Chrome) | app boots, draws, profile line shows name + fingerprint, exports enabled with defaults |

## 5. Open items

- No approved mandatory minimum is set yet. Until the workshop approves the real floor per operation,
  the gate can only warn; nothing blocks production.
- Factory profile contents that are not built yet: machine types and settings, fabric library, area
  rules per region, plotter and export settings, multiple saved profiles with switching, and the
  precedence rule (model setting → area rule → factory setting → general default).
- A real PLT cut on the workshop plotter and a sewn physical sample remain required before anything
  is approved for production.
