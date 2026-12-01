# Per-bull photo set

40 bulls (bull-01..40): 28 lots plus 12 spares. Six are "rough" (thin, long-toed, poor feet and legs) so a bad lot looks bad.

## Run
1. Paste line N of `prompts.txt` into Midjourney v7 as one job. Line order equals `bull_manifest.json` order.
2. Of the 4 variants, keep the single best. Reuse no variant across bulls, so each photo is a different animal.
3. Save as `bull-NN.jpg` (bull-01.jpg ... bull-40.jpg) in this folder.

## Plug-in
`bull_manifest.json` maps each lot to a photo: `lot.year` and `lot.seq` give the lot slot (year 1: 4 lots, years 2-5: 6 each), `photo` the file, `catalogName` the bull-catalog.js row it mirrors (bull-01..06 mirror the prototype lots in data.js, which are not in the catalog). Catalog rows carry no id, age or frame, so age, coat and build here are assigned from tier and $Beef. Lot assignment is in order and can be remapped. The game should look up `photo` by lot, falling back to the existing supabase/assets/bulls photos until bull-NN.jpg exists.
