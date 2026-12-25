# Trove newspaper titles: place of publication, reach, audience

One row per Trove newspaper title, keyed by `trove_publication_id`, for the entity-hubs place layer. An article
gets a **published in** place by joining its `trove_publication_id` to this file: no article row is written, no hash
input changes and nothing is re-embedded (D23, D25). Published in is never `about`, so it never sets a place tier
(D27). Loader: `src/search/title-places.ts` (`titlePlace()`, `titlesIn()`).

## Attribution and licences

- **Trove title metadata** (the title strings, state and issue counts already stored as `trove-newspaper-title-<id>`
  rows) is metadata under the Trove API terms. The build reads those title rows only, never an article row and never
  article text (ToU §4.4(e)). Trove publishes no open licence for it, so `title-places.jsonl` and `curated.jsonl` carry
  no reuse licence from Open History.
- **GLAM Workbench title locations** (`src/trove-newspaper-titles-locations-2026-11-23.csv`), MIT, Copyright (c) 2019
  Tim Sherratt; the licence travels with the copy as `src/LICENSE-glam-workbench.txt`, and with any export of a row
  whose `place_src` is `glam-workbench`. Fetched 2026-11-23 from
  <https://raw.githubusercontent.com/GLAM-Workbench/trove-newspapers/master/data/trove-newspaper-titles-locations.csv>
  (repo <https://github.com/GLAM-Workbench/trove-newspapers>), sha256
  `ab835e521eb80cc78da96835247617e846b3dc9dc35ced96ad057eb7e0a3a4e8`, 1,879 rows (a title with several places has
  one row per place).
- **Place ids** are the ABS backbone's (`reference-data/places/`, CC BY 4.0).

## Files

| File | What |
|---|---|
| `title-places.jsonl` | header (rule versions, build date, input hashes) + 1,953 rows |
| `curated.jsonl` | hand rows; any field a hand row carries wins over the rules. Draft: the hand rows are still under review. |
| `src/` | the dated GLAM Workbench CSV and its MIT licence |

Row: `{"publication_id","title","town","place_id","state","reach","audience","place_src","reach_src"}`.
`town` is the backbone unit's ABS name (`Portland (Vic.)`), null when unplaced. `place_src` is `bracket` · `title` ·
`glam-workbench` · `curated` · `estimated` · `national` · `overseas` · `none`; `reach_src` is `rule` or `curated`.
`estimated` is a hand row's best guess (D35): shown with a flag, never used by a hard filter (`titlesIn()` leaves it
out unless asked).

Hand row: `{"publication_id","place_id"?,"reach"?,"audience"?,"note"}`, the note a one-line source. The header line
carries `draft` while the hand rows are under review.

## Rules

**`title-place/2`** (D35, 2026-11-23), in order, each candidate matched exactly by `(name, state)` in the P1b backbone
(historical aliases period-bound by the title's first year, plus today's names; UCL preferred, then SAL). A
`stopnames.txt` name is refused in the masthead but accepted inside the imprint, where it is the town ("(Hay, NSW :
…)"). No match, or two same-kind matches, is refused, never guessed. An unplaced title with state National reads
`national`; a hand row wins over every rule, and may set `estimated` (with a place), `overseas` or `none` (without):

1. `bracket`: the town in Trove's imprint, `(Town, St. : yyyy - yyyy)` (the first imprint of a two-place title). The
   imprint is authoritative, so when it names a town the masthead is never consulted.
2. `title`: when the imprint names no town, the leftmost place name in the masthead ("The Ballarat Star"), skipping
   masthead words that are also place names; if that leftmost name is ambiguous the rule doesn't fire.
3. `glam-workbench`: the CSV's place, only when it lists exactly one for the title.

**`title-reach/1`**: `national` (state National + a hand list) · `state-wide` (hand list of capital weeklies with
country circulation) · `metropolitan-daily` (a capital UCL and ≥ 250 issues/yr) · `regional` (a `bigtowns.txt` UCL,
or a SAL in one, or a non-capital daily) · `suburban` (dominant GCCSA a Greater-capital one, not the capital) ·
`local` (the rest). Issues/yr = `issue_count / (end_year − start_year + 1)`, which under-reads a gapped run.
**`audience`**: `general`, or `specialist:<religious|community|labour|sport|society|trade>` from masthead keywords.

## The curated head (draft)

The 103 VIC titles with the most issues (81.6 % of VIC issues). The pack's head is "the titles holding 90 % of
articles", but the title rows carry no article count (`flags.total_articles` is null) and the build reads no article
row, so issues stand in; the head may differ from the article-ranked one (metro dailies carry more articles per
issue). 76 rows restate the rule value; 26 override it (reach, audience or place) with the reason in the note; one
(The Lorgnette) keeps the rule value with a review flag, because no reach level fits a capital non-daily. Also open
for review: the today's-size-versus-then calls (Melton, Sunbury, Healesville … drafted `local`) and the capital
weeklies drafted `state-wide`.

## Rebuild

Built by a script in Open History's private repository: the GLAM Workbench CSV and its sha256 are listed above, and the title rows come from Open History's database. A bad curated
row stops the build.

**Re-curation when more states are harvested:** articles cover VIC only today. When another state's articles land,
draft its head the same way (≈ 400 more titles for 90 % of a full-catalogue article base) and put
the new rows through the same review.
