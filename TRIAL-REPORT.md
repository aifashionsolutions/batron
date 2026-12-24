# Batron — trial build 2026-12-24.41 (seam check closed)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Frozen build + results: `release/2026-12-24.41/`.

Stage 1 is closed here: the six items he listed, plus the waistband decision. Nothing went to
commercial production, no stitch line, cut line or allowance engine was changed, and the geometry of
all 1 672 pieces hashes identically to .39.

## The waistband decision, as applied

The 1 % shortening stays as the value of **this trouser block only**. It is now a setting in the
factory profile, not a constant in the check:

- `طريقة تركيب الحزام` — مطاط مخفي · حزام قماش بسحاب · مطاط ظاهر · وسط بكورد (each carries its own defaults)
- `تقصير الحزام (٪)` — default 1.0 for this block, editable
- `التفاوت (± ٪)` — default 0.5
- `معامل المطاط` — elastic length ÷ fabric band length, default 0.94

Three lengths are represented and shown separately for every waistband verdict:
**طول حزام القماش** (the piece as cut) · **طول المطاط** (fabric × elastic ratio) · **الطول النهائي عند
التركيب** (the front+back waist it is sewn to). Example at EU 48 with the default: fabric 42.57 cm,
elastic 40.02 cm, final 43.00 cm, verdict مطابق. The waistband geometry itself is untouched.

## The six items

**1. PDF instructions corrected.** The pack cover is regenerated. The old sentence that said the
calibration square is inside the production knife file is gone; it now says the square is in the PDF
(page 1) and in the DXF on the separate `CAL` layer, and explicitly not in the knife file.

**2. Production knife files carry cut paths only.** Verified in the files, not the code:

| file | cut paths | mark paths | labels | calibration square |
|---|---|---|---|---|
| tshirt-men48-knife.plt | 4 (= pieces) | 0 | 0 | none |
| shirt-darts-men48-knife.plt | 11 (= pieces) | 0 | 0 | none |
| trousers-men48-SAMPLE-knife.plt | 5 (= pieces) | 0 | 0 | none |

Pen files keep the separation: cut on pen 1, marks and text on pen 2 (t-shirt 4 cut / 9 mark / 6
label, shirt 11 / 23 / 13, trousers 5 / 11 / 7).

**3. Fabric settings survive save and reopen.** Proven in the running app, not in memory: the waistband
values (طريقة `visible`, تقصير 2.5 ٪, تفاوت 0.6 ٪, معامل 0.92) and an edited allowance (`trouser` default
1.3 cm) were entered in the profile card, then the page was reloaded. After the reload the profile
reads back identical, the fabric class of every operation is still there (`woven` for the trouser op),
and the seam card immediately judged the waistband with the new setting (−2.5 ٪ → فرق 1.54 ٪) and
closed production export for that drawing. A profile saved before this build resolves its fabric class
from the operation id, so old saved files are not silently judged by the wrong rule.

**4. Valid and invalid cases on the final rules.**

| suite | result |
|---|---|
| positive sweep, every size of every garment (220 combinations) | 1 430 seam checks: 990 match, 439 ease, 1 mismatch |
| injected faults | **10 of 10 caught** |
| waistband setting cases (valid and invalid under two configs) | **6 of 6 correct** |
| hem band rule, hoodie/sweat (as drafted, and +15 %) | **2 of 2 correct** |

Injected faults, all caught: trousers side +3 % and −2 %, trousers waistband +5 % and −4 %, t-shirt side
+5 % (knit 3 % band), shirt side +2 % (woven 1.2 % band), coat capFront +15 %, shirt shoulder +2 %,
trousers inseam +2 %, t-shirt collar +10 %.
Waistband setting cases: default 1 % with the band as drafted → match; band +2 % → mismatch; band −3 %
→ mismatch; workshop sets 3 % with the band at −1 % → mismatch; workshop sets 3 % with the band drafted
at −3 % → match; workshop sets 0 % with the band at −1 % → mismatch.

**5. Where every rule and tolerance comes from.**

| rule | value | source |
|---|---|---|
| match threshold | 0.5 mm | measurement noise between two seam lengths, not a sewing tolerance |
| side seam, knit | 0.2–3 %, cap 30 mm | fabric class of the garment's operation (`knitOverlock`, 4-thread overlock) |
| side seam, woven | 0.2–1.2 %, cap 12 mm | woven operation (`wovenWool`, `trouser`) — 1.2 % is this rule, not a general law |
| waistband shortening | 1 % default, tol ±0.5 % | the trouser block drafts the band at waist × 0.99; now a per-profile setting |
| elastic ratio | 0.94 default | elastic cut shorter than the fabric band so the band gathers |
| hem band, hoodie/sweat | 90 % of hem + 1 cm, tol 12 mm | the block's own band construction and its `ratioCheck` |
| armhole ↔ cap | ≤ 8 % | block rule: the cap is longer than the armhole so it rolls |
| shoulder | ≤ 0.5 % | block rule: shoulder matches half to half |
| neck ↔ collar | ×2 + 2 cm overlap, ≤ 3 % | block rule |
| cuff band | 90 % of sleeve + 1 cm, ≤ 3 % | block rule |
| inseam | 0.5 % | block rule |
| fabric class | garment block + operation | not yet a fabric field: a woven fabric run on a knit block would be judged knit |

**6. Final industrial test set for the three models** (`industrial-trial/`, pack regenerated, 96 pages):

| model | pieces | files | status |
|---|---|---|---|
| t-shirt | 4 | PLT pen · PLT knife · DXF · PDF | جاهز لاختبار العينة |
| shirt with darts | 11 | PLT pen · PLT knife · DXF · PDF | جاهز لاختبار العينة |
| trousers | 5 | PLT pen · PLT knife · DXF · PDF | **جاهز لاختبار العينة — غير معتمد للإنتاج التجاري** |

The trousers file name changed from `trousers-men48-REVIEW-*` to `trousers-men48-SAMPLE-*` to carry
his status wording. The app no longer blocks their export, but the status line, the pack cover and the
report all say sample-only.

## What did not move

- Geometry hash of all 1 672 pieces identical to .39 and .40 (seam and cut points).
- Stitch line identical to .34; layout 220 combinations, 0 problems; allowance gate 0 blocks.
- Export round-trip, worst deviation: PLT 0.0018 cm, DXF 0.0001 cm, SVG 0.0011 cm, PDF 0.0070 cm.

## Gaps on record

1. One pre-existing case above its rule: shirt, kids 92, back armhole ↔ cap 8.05 % against the 8 % rule.
   Unchanged by this work; it is the single mismatch in the sweep.
2. Fabric class still comes from the block and the operation, not from a fabric field.
3. No machine has been tested. No compatibility claim is made for any plotter or cutter; the make and
   model are still unknown, and the first run on the real machine is the real test.
