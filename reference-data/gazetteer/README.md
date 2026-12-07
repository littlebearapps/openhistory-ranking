# Gazetteer — ABS suburbs, localities and urban centres

`gazetteer.jsonl` lets search recognise a town or suburb typed in a query and turn it into a bounding box
(`src/search/gazetteer.ts`). It is query-side reference data: no record is stored, changed or re-embedded.

## Source and licence

**Source: Australian Bureau of Statistics, Australian Statistical Geography Standard (ASGS) Edition 3** —
Suburbs and Localities (SAL) 2021 and Urban Centres and Localities (UCL) 2021, GDA2020 digital boundary files.

> Copyright Commonwealth of Australia administered by the ABS. Unless otherwise noted, content is licensed under a
> Creative Commons Attribution 4.0 International licence.

Read on 2026-11-13 on the
[ASGS Ed. 3 digital boundary files page](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files),
and in each file's own ISO 19139 metadata (`SAL_2021_AUST_GDA2020.xml`, `UCL_2021_AUST_GDA2020.xml`: "Creative
Commons Attribution 4.0 International (CC BY 4.0)"). We use names, state codes and bounding boxes only, derived
from the boundaries; no geometry is kept.

| Input | Download (zip) | Inside | sha256 of the `.gpkg` |
|---|---|---|---|
| SAL | `…/digital-boundary-files/ASGS_Ed3_Non_ABS_Structures_GDA2020_updated_2025.zip` (671 MB; zip sha256 `1ae078ad…b3b8c`) | `ASGS_Ed3_Non_ABS_Structures_GDA2020_updated_2025.gpkg`, table `SAL_2021_AUST_GDA2020` (15,353 rows) | `8a4751149fe32affad0d1179c3813a21ea4686ec2bc5222ad724445bf8e8778d` |
| UCL | `…/digital-boundary-files/ASGS_2021_SUA_UCL_SOS_SOSR_GPKG_GDA2020.zip` (138 MB; zip sha256 `a4c3c17d…21711`) | `ASGS_2021_SUA_UCL_SOS_SOSR_GPKG_GDA2020.gpkg`, table `UCL_2021_AUST_GDA2020` (1,837 rows) | `ba106cb9110bccce4af71a8c89c3f1f06186cf6bf8d604f6ef7c83b3dba67a7b` |

Both `.gpkg` sha256s are also in the file's header line. The inputs are never committed.

## Format

The first line is a header, `{"edition", "sal_sha256", "ucl_sha256"}`. Every other line is one place, sorted by `id`:

```json
{"id":"UCL202005","name":"Ballarat","state":"VIC","kind":"ucl","bbox":[latMin,lonMin,latMax,lonMax]}
```

- `id` is the ABS code with its structure prefix (`SAL…` / `UCL…`), a stable key for later hub pages.
- `name` has the ABS qualifier removed: "Richmond (Vic.)", "Springfield (Central Coast - NSW)" and "Clunes (L) (NSW)"
  become "Richmond", "Springfield" and "Clunes". A cross-border UCL part keeps its own town ("Albury - Wodonga
  (Albury Part)" → "Albury"); a twin-town UCL keeps both ("Nowra - Bomaderry"), and either town matches it.
- `bbox` comes from the GeoPackage R-tree (float32, so up to ~1 m outward), rounded to 4 decimals (~11 m).
- **Datum:** GDA2020, which is within ~2 m of WGS84 — negligible against the 5–50 km boost radius, so the boxes are
  used as WGS84, the datum search uses throughout.
- Dropped at build: "No usual address", "Migratory – Offshore – Shipping" and "Remainder of State" pseudo-areas;
  Other Territories and "Outside Australia" (no state code); and any SAL whose half-diagonal exceeds 100 km (D4;
  an outback locality's centre can sit far from its town, and the same-named UCL covers the town).

`stopnames.txt` lists names and phrases that never trigger a match (D3), one per line with a `# why`.
`bigtowns.txt` lists the UCL ids whose one-word name resolves with no state cue (D11: ABS SOSR band ≥ 20,000,
minus named exclusions); its header holds the read-only query that produced it. Rebuild it with each edition.

## Rebuild

Built by a script in Open History's private repository; the inputs and their sha256 are listed above. A new
edition renames the tables (`*_2021_*`), so the script fails loudly until its table names are updated. Any change
to this folder or to `place-aliases.jsonl` changes `gazetteerGeneration()`.
