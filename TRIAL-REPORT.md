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

---

# Build 2026-12-24.42 — the fabric field and the conflict report

Stage 1 closes with these seven items. Nothing in the allowance engine, the stitch lines, the client
codes or the balances changed, and the geometry of all 1 672 pieces still hashes identically to .39.
The industrial test files were not touched: they stay exactly as published in .41.

**1. Actual fabric is a field of its own, per model.** The design card carries «القماش الفعلي» (تريكو /
منسوج) plus a free fabric name (قطن جيرسي · بوبلين · كتان …). It is saved with the model and is separate
from the block type. Defaults follow the block, and the user can override.

**2. The seam rules read the actual fabric**, the seam method and the factory settings, not the template
name. Proven in the app: a t-shirt block marked as woven fabric is judged by the woven band (0.2–1.2 %,
cap 12 mm) and the card prints «القماش: منسوج» with the woven source, where the same block as knit is
judged 0.2–3 %, cap 30 mm.

**3. Factory settings that disagree with the block show a conflict; the pattern never moves.** A
«تعارضات» card lists each disagreement with what was not done about it:
- fabric ≠ block class → «القماش الفعلي منسوج والبلوك مبني على تريكو (أوفرلوك 4 فتلة)» + the rules follow the
  fabric, the pattern is not adjusted;
- waistband setting ≠ what the block drafts (1 %) → «إعداد الحزام 2.5٪ والبلوك مرسوم على 1٪» + the check follows
  the setting, the band geometry stays as drawn.
Both were triggered in the running app at once (2 conflicts) with the geometry hash unchanged.

**4. The 1 % waistband stays the value of this block**, and another setting is chosen per new model: the
model record stores the waistband settings in force when it was saved, and reopening a model restores
them.

**5. Armhole at kids 92 — documented, not changed.** Shirt, kids 92: back armhole 15.536 cm, cap 16.786 cm,
difference +12.5 mm = 8.05 % against the 8 % armhole rule, i.e. 0.05 % (about 0.1 mm of ease) above the
limit. It is the only mismatch in the 1 430-check sweep, it predates this work, and the geometry is left
exactly as it is. The open question is whether the 8 % rule or the kids-92 cap is the thing to change;
that is a decision, not a bug fix.

**6. Save and reopen tested per model, in the app.** Two models were saved — «تيشيرت كتان» (tee block,
woven fabric, name كتان) and «بنطال جيرسي» (trouser block, knit fabric, name جيرسي) — then the page was
reloaded. The project list came back with both, each with its own fabric; opening the first restored the
tee block, the woven fabric, the fabric name, the design options and the waistband settings, and the seam
card judged it woven again. The records are stored under `batron_models` in the browser.

**7. The industrial files stay as published** for the three models, with the status «جاهز لاختبار العينة —
غير معتمد للإنتاج التجاري». They are not approved for commercial production until the real cut and sew
test.

**Test results after the change:** positive sweep 220 combinations / 1 430 seam checks (990 match, 439
ease, 1 mismatch = the kids-92 case above); injected faults 10 of 10 caught; waistband setting cases 6 of
6 correct; hem-band cases 2 of 2; layout 220 combinations 0 problems; allowance gate 0 blocks; export
round-trip unchanged (PLT 0.0018 cm, DXF 0.0001, SVG 0.0011, PDF 0.0070).

## Documented exception — armhole at kids 92 (decision, not a fix)

His decision: the 8 % rule and the cap geometry stay as they are; the case is recorded as an exception
that needs a design review, not corrected.

| item | value |
|---|---|
| block / size | shirt, kids 92 |
| back armhole length | 15.536 cm |
| back cap length | 16.786 cm |
| actual difference | +12.5 mm = 8.05 % |
| rule applied | 8 % armhole ease — **a rule of this block, not an industry standard** |
| over the rule by | 0.05 % (about 0.1 mm) |
| occurrences in the sweep | 1 of 1 430 checks |

No tolerance was raised to make this case pass, and no cap geometry was touched. When sleeve attachment
rules are next worked on, they are to be tied to the fabric, the sleeve cut and the seam method — not to
a single global percentage. Nothing about the sleeve changes without a real sample test.
