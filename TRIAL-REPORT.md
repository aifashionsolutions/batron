# Batron — trial build 2026-12-24.39 (industrial-trial build)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Frozen build + test set + results: `release/2026-12-24.39/` (see its README and SHA256SUMS).

## What .39 adds over .37

**A device layer, outside the pattern engine.** A plotter or cutter is not part of the pattern: units
per cm, which pen carries the cut, which carries the marks, pen-draw versus knife-cut mode, the
offsets and the maximum drawing width all come from a device profile, one per machine, editable in the
app. The PLT is generated against the active profile, so the same pattern can go to two machines
unchanged. Defaults are HP-GL values a pen plotter usually accepts; they are defaults, not a claim
about any machine.

**Knife mode carries cut paths only.** In knife mode the file contains the cut outline of every piece
plus the 100 mm calibration square, and nothing else: no stitch line, no notch, no grain or fold line,
no label text. Pen mode puts the cut on the cut pen and every mark on the marks pen. Both were proven
in the files, not only in the code (see §Device proof).

**Every PLT documents itself.** The first `CO` line states mode, units per cm, cut pen, marks pen,
offset and maximum width, so a workshop can match the file to its machine.

**A width guard.** If the sheet is wider than the device allows, the export stops with a clear message
instead of producing a file the machine cannot take.

Geometry is unchanged: the same 1672 pieces hash identically in .37 and .39 (all seam and cut points),
so the allowance engine is untouched.

## Device proof (files, both modes)

| file | cut pen paths | mark pen paths | text labels | calibration square |
|---|---|---|---|---|
| tshirt-men48-pen.plt | 4 | 25 | 6 | 10.00 × 10.00 cm |
| tshirt-men48-knife.plt | 5 (4 pieces + the square) | **0** | **0** | 10.00 × 10.00 cm |
| shirt-darts-men48-pen.plt | 11 | 62 | 13 | 10.00 × 10.00 cm |
| shirt-darts-men48-knife.plt | 12 (11 pieces + the square) | **0** | **0** | 10.00 × 10.00 cm |
| trousers-men48-REVIEW-pen.plt | 5 | 26 | 7 | 10.00 × 10.00 cm |
| trousers-men48-REVIEW-knife.plt | 6 (5 pieces + the square) | **0** | **0** | 10.00 × 10.00 cm |

DXF: cut on layer `1` (one closed polyline per piece), stitch `14`, notch `4`, grain `7`, fold `8`,
text `TEXT`, notes `notes`, calibration square on its own `CAL` layer, `$INSUNITS = 4` (mm).
PDF: A4 at 1:1, calibration square measured from the drawing operators at exactly 10.000 × 10.000 cm.

## Industrial test set

| sample | size | pieces | files | status |
|---|---|---|---|---|
| t-shirt | EU 48 (H176 B96 SL62 L72) | 4 | PLT pen, PLT knife, DXF, PDF | ready |
| shirt with darts | EU 48 (H176 B96 W84 Hip100) | 11 | PLT pen, PLT knife, DXF, PDF | ready |
| trousers | EU 48 (W84 Hip100 L72) | 5 | PLT pen, PLT knife, DXF, PDF | **review only** |

**Why the trousers are review-only:** the app's own seam check rejects the trouser block in every
size — the side seam is 6.7 mm longer than the piece it joins at EU 48 (1%), and the waist 28.7 mm
(5.7%). The app therefore disables production export for trousers, and it did so in .32 as well: this
is a pre-existing fault in the trouser block, not something these builds introduced (the stitch line
is unchanged from .34). The files in the set are marked review-only in their notes.

Review pack: `industrial-trial/Batron-industrial-test-set.pdf` (96 pages: Arabic cover with what to
check, then the three garment PDFs).

## Not tested, and not claimed

No plotter or cutter has been chosen, so no machine has been tried. Nothing here says a device will
read these files correctly. The trial is pending the machine.

---

# Previous builds


Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Rollback copies: `backups/index-2026-12-24.36-pre-gate.html`, `backups/index-2026-12-24.35-pre-armhole.html`,
`backups/index-2026-12-24.34-pre-crotch.html`, `index-2026-12-24.32.html`.
Previous trial builds: .35 (crotch), .36 (armhole).

---

## 1. The 1.19 cm / 1.16 cm difference (his question 1)

Two different measurements were printed under the same name.

| measurement | .34 (before) | .35 | .37 |
|---|---|---|---|
| **seam side**: distance from a seam edge to the cut line (the tailor's question) | 0.22–0.33 cm front, 0.34–0.54 back | 1.193–1.197 | **1.200 exactly** |
| **cut side**: distance from a cut vertex to the nearest seam point | 0.19–0.29 front, 0.29–0.48 back | 1.128–1.182 front, 1.197–1.198 back | 1.129–1.183 front, 1.200 back |

The report's 1.19–1.20 was the seam-side figure. The image labels (1.16 and 1.18) were the cut-side
figure, computed at a single cut vertex. The seam-side number is the allowance; the cut-side number
reads 2–7 hundredths of a centimetre lower because at the reflex notch the nearest point on the seam
to a cut vertex is a neighbouring vertex, not the perpendicular foot. **The image label was wrong, not
the report**, and the image has been regenerated with the seam-side measurement
(`crotch_allowance_corrected.png`: .34 shows 0.32 / 0.22 cm, .37 shows 1.20 / 1.20 cm).

A third number sometimes appears if the minimum is taken between the two polylines globally: 0.81–1.14
at .35. That one is invalid — it mixes the two sides of a narrow notch and trips over duplicate
zero-length seam vertices, which is why the edge report skips edges shorter than 3.5 mm.

Per-size table (seam side, front / back, cm): every size moved from 0.22–0.54 to exactly 1.200. Full
table in the attached CSV (`changed-pieces-before-after.csv`).

## 2. Corner geometry — one rule, applied three times

The cut line is an outward offset of the seam line. Three separate defects came from the same mistake:
limiting a corner by the length of the seam edges next to it instead of by the allowance.

- **.35 — reflex corner (crotch).** The cut-in point at a reflex corner is now limited by the allowance
  (`miterLimit × allowance`), never by the neighbouring edge length. Narrow dart openings are still
  bridged, because their offset lines are nearly parallel and intersect far outside the limit.
- **.36 — convex corner (armhole, shoulder, neck, underarm).** The miter-versus-bevel decision now uses
  the allowance too. The armhole is sampled with short edges (0.45–1.3 cm), so those corners were
  being demoted to a bevel whose chord cuts inside the corner: 1.33–1.34 cm where 1.5 was asked for.
- **.37 — marks.** Notches were drawn as solid strokes in the PDF and in the cut colour in the SVG.
  Both now carry their own colour, dash and entity type (see §6).

| measurement (220 combinations, 1672 pieces) | .35 | .37 |
|---|---|---|
| named edges below their allowance | 28 | **0** |
| worst allowance ratio (achieved ÷ wanted) | 0.89 | **1.000** |
| cut self-intersections | 0 | 0 |
| longest miter, as a multiple of its allowance | — | 1.48× (1.77 cm) |
| seam line vs .34 | identical | identical |

Corner census over the whole sweep: 39,600 corners — 37,601 smooth curve vertices, 6,113 miters,
1,144 turn-backs, 88 cut-ins, 0 invalid.

## 3. Armhole ↔ sleeve cap (his question 2, second half)

352 pairs (8 sleeve garments × 22 sizes × front/back). Ease distribution: 3.06%–8.04%, median 5.33%;
351 pairs inside the 8% ease rule, one pair at 8.04% (shirt, kids 92, back armhole — 0.04 points over
the rule, and the same as before these changes because the stitch line is untouched).

The stitch line did not move: 1672 pieces compared against .34, **0 pieces changed**.

## 4. Nothing new broken (his questions 3 and 4)

- 1672 pieces: 0 build errors, 0 cut self-intersections, 0 audit failures, 0 exceptions.
- Cut area is larger than seam area on every piece (worst ratio 1.081).
- Sheet packing, 220 combinations: 0 cut-box overlaps, smallest gap 4.93 cm, 0 pieces off the sheet.
- Longest miter anywhere: 1.77 cm at the waist/crotch corner = 1.48× its 1.2 cm allowance; nothing
  above 1.5×, so no needle points.

## 5. Before/after for every changed piece (his question 5)

1100 of 1672 pieces changed, largest 1.418 cm (the crotch, from .35), everything else tenths of a
millimetre on curves and corners. Attached: `changed-pieces-before-after.pdf` (46 pages, every changed
piece zoomed on its changed corner, .34 in blue, .37 in gold) and `changed-pieces-before-after.csv`
(all 1672 pieces with cut-point counts, max shift and minimum allowance before/after).

## 6. Independent round-trip per format (his final-test requirement)

The .36 round-trip quoted earlier (PLT 0.0018, DXF 0.0001, SVG 0.0011, PDF 0.0070 cm) was read back by
parsers written for this project, not by third-party readers. It is not the test he asked for. It has
been redone with independent readers.

| format | reader (independent of the Batron engine) | pieces | worst deviation | threshold | passed |
|---|---|---|---|---|---|
| PLT | standalone HP-GL tokenizer written for this test | 150/150 | 0.0175 mm | 0.05 mm | yes |
| DXF | **ezdxf 1.4.5** | 150/150 | 0.0007 mm | 0.01 mm | yes |
| SVG | **lxml 6.2** + path grammar | 150/150 | 0.0110 mm | 0.02 mm | yes |
| PDF | **PyMuPDF 1.28.2** (`get_drawings`, tiled pages rebuilt) | 150/150 | 0.0697 mm | 0.20 mm | yes |

18 cases (tee, tracksuit, coat, shirt, trousers, nightdress × kids/women/men), 150 pieces.

Why each threshold: PLT stores integers at 400 units/cm → 1 unit = 0.025 mm, so 0.05 mm is two units.
DXF stores millimetres with three decimals → 0.0005 mm quantum; 0.01 mm allows 20 quanta for the float
path. SVG stores millimetres with two decimals → 0.005 mm quantum; 0.02 mm is four quanta. PDF stores
centimetres with two decimals → 0.1 mm quantum plus the tile transform; 0.2 mm is two quanta. All four
formats pass by more than an order of magnitude below the tightest threshold, and all are far inside
the ±1 mm a cutting room works to.

Units and 1:1: PLT is HP-GL at 400 units/cm with a 100×100 mm calibration square drawn on the sheet;
DXF declares `$INSUNITS = 4` (millimetres); SVG declares width/height in millimetres with a matching
viewBox; PDF is A4 (21.00 × 29.70 cm measured) at 1:1 with the same 100 mm square. No piece is lost:
cut paths found = pieces in every file.

### Marks must not become cut paths (his item 6)

| format | cut entity | seam | grain | fold | notch | label |
|---|---|---|---|---|---|---|
| PLT | pen 1, one closed path per piece | pen 2 | pen 2 | pen 2 | pen 2 | `LB` text, pen up |
| DXF | layer `1`, closed polyline | layer `14` | layer `7` | layer `8` | layer `4` | layer `TEXT` |
| SVG | `stroke #000`, width 0.6, no dash | `#c33`, dashed 4 2 | `#0a7`, no dash | `#08c`, dashed 4 2 | `#7a3fb5`, dashed 1 1 | `<text>` |
| PDF | solid stroke, 0.035 w | dashed 0.45/0.28 | dashed 0.5/0.3 | dashed 0.5/0.3 | dashed 0.2/0.2 | text (`Tj`) |

Checks run on all 18 cases: PLT — 150 cut paths, 834 pen-2 mark paths, 186 labels, no pen-1 path that
is not a piece loop. DXF — 150 closed polylines on layer `1` and none open, 213 seam, 414 notch, 150
grain, 39 fold, 150 text, 18 notes, nothing else on the cut layer. SVG — 150 cut paths; every other
path is either dashed or in a colour other than the cut colour. PDF — 150 cut loops, 1,339 dashed
mark strokes, no solid stroke wider than the cut pen. Two defects were found and fixed here: notches
were solid cut strokes in the PDF, and cut-coloured in the SVG.

## 7. Factory settings and the export gate (his factory section)

- No mandatory minimum is set anywhere. The values in the table stay **indicative defaults**.
- The profile carries an explicit state: **غير معتمدة / معتمدة من الورشة**, shown on the settings card.
- **No approved limits, no critical error → production files are allowed**, with the notice printed in
  the app, on the sheet and in the notes of every exported file: «تنبيه: السماحات مبنية على إعدادات
  افتراضية لم تعتمدها الورشة — الملف يحتاج مراجعة فنية قبل القص».
- **Approved limit violated → production blocked**, review file only.
- **Critical geometric error → production blocked always**, whatever the client settings say. Critical
  means: no cut line, a non-finite coordinate, or a cut line that crosses itself. These are defined in
  code (`saCritical`) and listed by piece and reason on the card.
- Every allowance records its layer and reason: model setting → area rule → factory setting → general
  default (`saProvenance`). The card lists them per edge, and the export notes carry a one-line summary
  with the profile fingerprint.

Gate tests, all run in headless Chrome on this build: default profile → `unapproved`, PLT/DXF/SVG/PDF
enabled, notice present in the app and in the notes handed to all four exporters; approved minimum
1.5 cm on knit overlock → `blocked`, production disabled, 15 edges named, review available; approved
minimum 1.0 cm met → `ok`, enabled, no notice; injected critical error → `critical`, production
disabled, review available, error named.

## 8. Preserved

Client codes, download balances and the admin dashboard were not touched: the changes are inside the
geometry engine and the export/gate layer of the trial file only. Production `index.html` is still
2026-12-24.32 (196,026 bytes, sha256 `ea57769b…`), verified live after this publish.

## 9. Open

- No third-party HP-GL reader exists on this machine; the PLT reader is a standalone tokenizer written
  for the test, separate from the engine. A real plotter run is still the only true proof for PLT.
- The PDF's notes block is drawn as an image, not text, so it was verified through the exporter call,
  not by text extraction.
- One armhole/cap pair sits 0.04 points above the 8% ease rule (shirt kids 92 back); unchanged by these
  fixes.
- No workshop-approved mandatory minimums yet, so the block path is proven with a forced value.
- A physical sample cut and sewn on the workshop plotter is still required before production approval.
