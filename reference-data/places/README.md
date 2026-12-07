# Place backbone: ABS ASGS Edition 4 units, containment, postcodes, historical names

One edition-qualified id per place, with its containing areas, for the entity-hubs place layer. P1's link
builder, P1c/P1d, P2b's rings and tiers and P3b's picker read it through `src/search/place-backbone.ts`. It is
reference data only: no record is stored, changed or re-embedded.

## Attribution and licences

- **ABS:** Based on Australian Bureau of Statistics data, ASGS Edition 4 (2026), CC BY 4.0; UCL from ASGS Edition 3
  (2021), CC BY 4.0. "Copyright Commonwealth of Australia administered by the ABS. Unless otherwise noted, content is
  licensed under a Creative Commons Attribution 4.0 International licence." We keep names, codes, bounding boxes,
  centroids and Mesh Block area sums, not geometry.
- **VICNAMES:** Register of Geographic Place Names (VICNAMES), State of Victoria, via DataVic, CC BY 4.0
  (`open-data-platform:gnr`).
- **Wikidata:** structured data released under CC0 (no attribution required; credited anyway).
- **Indigenous place names:** VICNAMES rows flagged `aboriginal_origin` (and their `aboriginal_origin: true` rows in
  `aliases.jsonl`) are Aboriginal names. Keep the flag wherever a row travels. They keep their custodians' terms, as
  set out in `reference-data/place-aliases/README.md`.
- **Postcodes** come from ABS POA 2026 only. Australia Post data, and any list derived from it, is barred (D17: its
  terms forbid publishing, derivatives and combining).

## Files

| File | Rows | Bytes | What |
|---|---|---|---|
| `backbone-2026.jsonl` | header + 23,484 | 4,566,753 | one unit per line |
| `containment-2026.jsonl` | 128,777 | 8,270,299 | child → parent with the child's share |
| `poa-2026.jsonl` | 15,528 | 987,514 | postcode → SALs (the input alias, never a link target) |
| `remap-sal-2021-2026.jsonl` | 15,488 | 900,139 | Ed. 3 SAL id → Ed. 4 SAL id, with the ABS ratio |
| `aliases.jsonl` | 951 | 90,355 | generated historical and variant names (782 Wikidata, 169 VICNAMES; 16 period-bound) |
| `aliases-curated.jsonl` | 1 | 183 | hand-kept; overrides every generated row with the same name |
| `sameas.jsonl` | 3,012 | 209,370 | generated place id → Wikidata QID, 1:1 only (`wikidata-asgs-v1`; dropped: 444 QIDs on several ids, 4 ids with several QIDs, 4 unmapped codes) |
| `src/vicnames-historical.csv` | 4,947 | 483,557 | the VICNAMES `HISTORICAL` pull |
| `src/wikidata-asgs.csv` (+ `.rq`) | 6,006 | 443,109 | the one Wikidata SPARQL pull and its query |

Units per kind (build 2026-11-14): SAL 15,377 (19 non-spatial) · POA 2,645 (3 non-spatial) · LGA 567 · SA2 2,571 ·
SA3 367 · SA4 108 · GCCSA 35 · state 10 · UCL 2021 1,804 (the gazetteer's set; 4 tiny ones hold no Mesh Block centre,
so their area is 0).

### Formats

- **Ids** are `<kind>-<year>-<code>` (D20): `sal-2026-20112`, `ucl-2021-203001`, `sa4-2026-201`. The code is ABS's
  own, verbatim, so GCCSA codes are alphanumeric (`gccsa-2026-2GMEL`) and POA keeps its leading zero
  (`poa-2026-0800`): the pattern is `^(ucl|sal|lga|poa|sa[1234]|gccsa|ste)-\d{4}-[0-9A-Z]+$`.
- **Unit:** `{"id","kind","code","name","state","bbox":[latMin,lonMin,latMax,lonMax],"centroid":[lat,lon],"r_km","area_km2"}`.
  `name` is ABS's, qualifier included ("Richmond (Vic.)"). `state` is null for POA (POAs cross borders). `bbox`
  (4 dp) and `centroid` (5 dp, the area-weighted polygon centroid) come from the GeoPackage WKB; `r_km` is the bbox
  half-diagonal (P2b's r_P). `area_km2` is the sum of the unit's Mesh Block areas, so every share and overlap is a sum.
  ABS non-spatial codes ("No usual address", "Migratory - Offshore - Shipping") have null geometry and area 0.
- **Containment:** `{"child","parent","share"}`, `share` = the child's Mesh Block area inside the parent ÷ the child's
  area (6 dp). Recorded parents: SAL → LGA, UCL, SA2–SA4, GCCSA, state; UCL → LGA, SA2–SA4, GCCSA, state; LGA → SA4,
  GCCSA, state; SA2 → SA3 upward, and so on. SAL, LGA and POA don't nest (ABS: "no
  connection between SAL and LGA"), so a straddling unit has several parents of a kind and the largest share is its
  dominant parent. The overlap 2·O/(Q+D) of any recorded pair is `2·share·Q/(Q+D)`.
- **Postcode:** `{"poa","sal","share"}`, `share` = the POA's area in that SAL; a POA's shares sum to 1. PO-Box-only
  postcodes have no POA, so they resolve to nothing.
- **Alias:** `{"alias","id","from","to","src"}` (+ `aboriginal_origin`). `from`/`to` are years or null; a bounded row
  matches only a date in range (the Sandhurst trap: Sandhurst → Bendigo carries `to: 1891`, and Sandhurst (Vic.) is
  today a Melbourne locality). Rows join backbone ids by ASGS code (Wikidata P10112; Ed. 3 SALs remapped forward) or
  VICNAMES id (P3472 → that item), else by VICNAMES coordinates → the containing SAL; never by bare name. Wikidata
  codes other than `SAL…`/`UCL…` (SA2–SA4 2021, LGA, electoral) are dropped; VICNAMES keeps the NEIGHBOURHOOD and
  LOCALITY features only (not creeks, schools or exchanges).

## Inputs (never committed; sha256 also in the backbone header)

ABS pages, all CC BY 4.0, downloaded once each on 2026-11-14:
[Ed. 4 digital boundary files](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-4-july-2026-june-2031/access-and-downloads/digital-boundary-files),
[allocation files](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-4-july-2026-june-2031/access-and-downloads/allocation-files),
[correspondences](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-4-july-2026-june-2031/access-and-downloads/correspondences),
and the [Ed. 3 boundary files](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files) for UCL 2021.

| File (download → used) | sha256 |
|---|---|
| `ASGS_Ed4_Non_ABS_Structures_GDA2020_GPKG.zip` | `2e075da92240a20763aac082d2ad904cd87a9ac9168ff6f67e42d5835c4fe33b` |
| → `ASGS_Ed4_Non_ABS_Structures_GDA2020.gpkg` (SAL, LGA, POA 2026) | `71b407c4748926bdb10d93d8098a7d34aa1d12fc9ce243c611ae5e0fd0fbc164` |
| `ASGS_2026_MAIN_STRUCTURE_GPKG_GDA2020.zip` | `9563ee465596a3daae9d6b1b8b404eddb3a4635d4bf5e811248ae5d5d84c7ef6` |
| → `ASGS_Ed4_2026_Main_Structure_GDA2020.gpkg` (MB, SA2–SA4, GCCSA, state) | `596fd76a45eb05034329ca6c3631e262dd8f3ba95f0ef0086295e638daf15d1f` |
| `ASGS_2021_SUA_UCL_SOS_SOSR_GPKG_GDA2020.zip` (the gazetteer's) | `a4c3c17d1b0f959674c04fb4caebcf04a4d02120ba3323caa1ebab8754621711` |
| → `ASGS_2021_SUA_UCL_SOS_SOSR_GPKG_GDA2020.gpkg` (UCL 2021) | `ba106cb9110bccce4af71a8c89c3f1f06186cf6bf8d604f6ef7c83b3dba67a7b` |
| `MB_2026_AUST.xlsx` | `b4b06c3c0d25b8f52ac1543c6ccb4fd46ee64aae80ac159b3cc8ffb2a9c303b0` |
| `SAL_2026_AUST.xlsx` | `75e2ae8de8a228a5717ed6b72fdf7c18f32ab628ab4c2edd44a2d464225f0f55` |
| `LGA_2026_AUST.xlsx` | `37ab0e845db778a7288fd3e196f49d399c913879a1405247603ed0e6dbc5494a` |
| `POA_2026_AUST.xlsx` | `e56fe0a95d1d1edbd618156d6d14b2abaeaac06b4988124be125189b8dd38fb3` |
| `CG_SAL_2021_SAL_2026.csv` | `1dff075c8456ea72aa69606ce1930dd6a20270f5d1289dd63f562590edf952b1` |

Committed pulls (2026-11-14): `src/vicnames-historical.csv` sha256
`1a7c07383f4dc21b1b3d8b485455696b4efdd8aa4c804baa85bfd99a531a4478` (WFS
`https://opendata.maps.vic.gov.au/geoserver/wfs`, `typeNames=open-data-platform:gnr`,
`CQL_FILTER=name_status='HISTORICAL'`, `outputFormat=csv`, `sortBy=name_id`, three pages of 2,000);
`src/wikidata-asgs.csv` sha256 `74d261d4ad68763881b998155703bc42c100f66a7a4b97d0f23016123782a139`
(`src/wikidata-asgs.rq` against `https://query.wikidata.org/sparql`, `Accept: text/csv`).

## Rebuild

Built by a script in Open History's private repository; the inputs and their sha256 are listed above. The build reads
the files without network access and checks that every SAL's dominant state is its own and every SA2 has one SA3 at
share 1; 2026-11-14: 15,358/15,358 and 2,552/2,552, and MB-sum area = ABS area to 4 dp for every Ed. 4 kind.

**UCL 2021 on Ed. 4 Mesh Blocks** is a geometry join: each MB goes to the UCL polygon holding its R-tree box centre.
Per-UCL MB-sum area ÷ ABS area: p25–p75 1.000, Sydney 0.998, Melbourne 1.002, Ballarat 1.000, p95 1.42 (small towns
whose fringe MB is large). The SA1 correspondence route was tried first and lost Sydney and Melbourne outright. UCL
2026 (Oct 2027) replaces this with an exact MB join and new `ucl-2026-…` ids, which add to these rather than replace them.

A new edition renames the tables and columns (`*_2026_*`), so the build fails loudly until it is
updated. Any change to these six files changes `backboneGeneration()`.
