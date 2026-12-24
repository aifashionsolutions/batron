# Batron — trial build 2026-12-24.40 (seam check)

Trial page: https://aifashionsolutions.github.io/batron/trial.html
Production page (unchanged): https://aifashionsolutions.github.io/batron/ — version 2026-12-24.32
Frozen build + results: `release/2026-12-24.40/` (README, results/, SHA256SUMS).

This build answers stage 1 only: the trouser seam check. No stitch line, cut line or allowance engine
was touched. Stage 4 was not started.

## What .40 changes

**1. A seam verdict is now a rule with a source, not one global percentage.**
Each pair in the walk carries the rule that applies to it, and the verdict records the rule, its
source, its reason and the fabric class:

| pair | rule in .39 | rule in .40 |
|---|---|---|
| side seam (all garments, incl. trousers) | fixed 1.2 % | by fabric: knit 0.2–3 % cap 30 mm, woven 0.2–1.2 % cap 12 mm |
| waist / waistband (trousers and tops with a band) | front ×2 ↔ band at 90 % + 1 cm | band ↔ the real front **+ back** waist length, target −1 % ± 0.5 % |
| armhole ↔ cap, shoulder, neck, cuff, inseam | unchanged | unchanged, now each with its stated source |

**1.2 % is not a global rule any more.** The knit band (3 %, cap 30 mm) and the woven band (1.2 %,
cap 12 mm) are two different rules, and each verdict prints which one it used and why.

**2. The waist check compares the band with the waist it will actually be sewn to.** In .39 the
waistband was compared with `front ×2`, which ignores the back piece and the −1 % the band is drafted
shorter by design. The new check sums the front and back waist seam lengths and compares that with the
band at −1 % ± 0.5 %.

**3. The knife PLT no longer carries the calibration square.**
In .39 the 100 mm square was on the cut pen in knife mode, so a knife would cut it as if it were a
piece. That was wrong, and it is fixed: a production knife file now contains the piece cut paths and
nothing else. The square is emitted only when a caller asks for it explicitly (`testSquare`), which is
what a test file does. The three knife files in the test set were regenerated: t-shirt 4 cut paths,
shirt with darts 11, trousers 5, with zero mark paths and zero labels in all three.

**4. The screen explains the verdict.** The seam card shows, for every pair: the two lengths, the
difference in mm and %, the rule, the fabric and the source, and the reason in Arabic. Example
(trousers EU 48): «الخياطة الجانبية: 105.75 ↔ 106.42 سم · +6.7 مم · 0.63% · القماش: منسوج · مسموح
0.2٪–1.2٪ وبحد 12 مم · المصدر: قماش منسوج · أوفرلوك + درزة عادية» → سماحية.

**5. Fabric class reaches the check from saved factory settings.** The factory profile copy now keeps
each operation's fabric class, and a profile saved before .40 resolves it from the operation id. Before
this, a t-shirt side seam was judged with the woven rule (the class was dropped when the profile was
copied), which is a wrong verdict for knit.

## Before / after — trousers, all 22 sizes

| | old rule (.39) | new rule (.40) |
|---|---|---|
| side seam (front ↔ back) | 22 / 22 **فرق** (mismatch) | 22 / 22 **سماحية** (ease), 4.9–10.4 mm = 0.56–1.08 % |
| waist ↔ waistband | 22 / 22 **فرق**, 13.4–34.1 mm = 5.73–7.73 % | 22 / 22 **مطابق** (match), 0.0 mm, true −1.00 % |

The geometry did not change to make this happen: the side seam is the same 6.7 mm / 0.63 % at EU 48
that the old check called a fault. What changed is the judgement, and it is now stated per pair.

Per-size table: `release/2026-12-24.40/results/seamcheck-before-after.csv` (also `.md`).

## Negative tests — a check that passes everything proves nothing

Ten faults were injected into copies of real pieces, one at a time, and the check was run again:

| injected fault | verdict |
|---|---|
| trousers side +3 % | caught — mismatch 3.65 %, woven band 0.2–1.2 % cap 12 mm |
| trousers side −2 % | caught — mismatch −1.38 % |
| trousers waistband +5 % | caught — mismatch 5.00 %, target −1 % ±0.5 % |
| trousers waistband −4 % | caught — mismatch −4.00 % |
| t-shirt side +5 % (knit) | caught — mismatch 5.00 %, knit band 0.2–3 % |
| shirt side +2 % (woven) | caught — mismatch 2.00 %, woven cap 1.2 % |
| coat capFront +15 % | caught — mismatch 20.35 % |
| shirt shoulder +2 % | caught — mismatch 3.72 % |
| trousers inseam +2 % | caught — mismatch 2.01 % |
| t-shirt collar +10 % | caught — mismatch 11.01 % |

**10 of 10 caught.** Positive sweep across 220 garment/size combinations: 1 408 seam checks, 968
match, 439 ease, 1 mismatch (see gaps).

## Nothing else moved

- Geometry hash of all 1 672 pieces (seam points and cut points) is identical between .39 and .40.
- Stitch line identical to .34; layout test 220 combinations, 0 problems; allowance gate 0 blocks.
- Export round-trip, all four formats, worst deviation: PLT 0.0018 cm, DXF 0.0001 cm, SVG 0.0011 cm,
  PDF 0.0070 cm (own readers); independent readers: PLT 0.0175 mm, DXF 0.0007 mm, SVG 0.0110 mm,
  PDF 0.0697 mm — all inside the stated thresholds.

## Honest gaps

1. **The −1 % waistband is treated as the design value.** The new check targets −1 % ± 0.5 % because
   that is what the block drafts. If the intended value is different, the check needs that number.
2. **One pre-existing ease case is above its rule:** shirt, kids 92, back armhole ↔ cap at 8.05 % against
   the 8 % armhole rule. It is unchanged by this work and it is the only mismatch in the sweep.
3. **Fabric class comes from the garment block and the factory operation, not from a fabric field.** If
   a workshop runs a woven fabric on a knit block, the class must come from the fabric. That field does
   not exist yet.
4. **The review pack PDF is stale in one sentence.** Page 2 (written in .39) says the knife file contains
   the cut paths and the square. The knife files no longer contain it; the sentence needs regenerating.
5. **Trousers stay review-only.** The app would now export them, but the classification is a decision, so
   the files keep their review note until it is approved.
6. No machine has been tested. No compatibility claim is made for any plotter or cutter; the make and
   model are still unknown.
