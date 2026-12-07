/**
 * Every value that sets the order of search results, in one file importing only node:crypto (ranking-transparency P1).
 *
 * `docs/about/how-search-ranks.md` and the portal's `/how-ranking-works` table are pinned to these values under test
 * (`ranking-constants.test.ts`, `src/public/config.test.ts`). Changing one fails CI until the doc's fingerprint,
 * its `Last changed:` date (= `RANKING_LAST_CHANGED` in `src/public/config.ts`) and a changelog line move with it.
 */
import { createHash } from "node:crypto";

// Metadata boosts (boost.ts) — multiplicative, applied after fusion; tuned conservatively to avoid swamping RRF.
export const TITLE_EXACT_BOOST = 1.5;
// #782/#784: an exact title on a long search names one record, so it must beat a meaning-match #1 (weight 2) in fusion.
export const TITLE_EXACT_LONG_BOOST = 3.0;
export const TITLE_EXACT_LONG_MIN_WORDS = 4; // query words of 3+ characters (a file number like 76/2114 also counts as long, #784)
export const TITLE_SUBSTRING_BOOST = 1.2;
export const YEAR_MAX_BOOST = 1.3; // at an exact year match
export const GEO_MAX_BOOST = 1.25; // at the exact location
export const FORMAT_MATCH_BOOST = 1.15;
export const ACCESS_OPEN_BOOST = 1.05;
export const YEAR_SIGMA = 10; // Gaussian decay outside the year range, in years
export const GEO_DEFAULT_RADIUS_KM = 50;

// Fusion (fusion.ts) and the legs it fuses.
export const RRF_K = 60;
export const FTS_BM25_RANK = "bm25(8.0, 3.0, 1.0)"; // title, description, subjects column weights
export const FTS_RELAXED_WEIGHT = 0.5;
// Thin-record keyword pilot (#994 D9): the fts5-keywords leg, off unless OH_KEYWORD_LEG is set. UNMEASURED — P2 runs
// 0.5 and 1.0 as arms; it joins RANKING_CONSTANTS (and the doc table) only when the leg is flipped on in prod.
export const KEYWORD_LEG_WEIGHT = 0.5;
export const VECTOR_PRIMARY_WEIGHT = 2.0;
export const VECTOR_VARIANT_WEIGHT = 1.0;
export const PROV_SERIES_SEEK_WEIGHT = 4.0;
export const CATALOGUE_REF_SEEK_WEIGHT = 4.0;
// #398 P2: a newspaper-title filter's rows in index order — #1 scores under a word match's 200th (0.2/61 < 1/260).
export const PUBLICATION_SEEK_WEIGHT = 0.2;

// Pool sizes (engine.ts).
export const CANDIDATE_COUNT = 200;
export const RERANK_WINDOW = 80; // the RERANK_COUNT env default

// Picked-place search (entity hubs P2b, #991; place-tier.ts reads these as its PlaceParams). The rule is ruled (D18);
// these numbers are not: each is set by a blind-judged evaluation (D31), bar the unswept starting points noted below.
// D31 (ruled (a), 2026-12-04): floor fraction, fusion floor, decay K and leg weight are set by the blind-judged tune +
// held-out accept (#991). shortcut: the ring sizes, overlap cut-offs, floor min and walk cap are unswept starting points
// (they need re-captures, not the offline sweep); measure them when P1d text links land.
export const PLACE_FLOOR_FRACTION = 0.8; // on-topic = rerank score ≥ max(MIN, FRACTION · best); tuned 12-04 (#991 D31 (a)): Voyage and Qwen both best at 0.8, so they share it
export const PLACE_FLOOR_MIN = 0; // none until the tune set's score distribution sets one
export const PLACE_FUSION_FLOOR_FRACTION = 0.5; // the same floor on the fused score when nothing reranked
export const PLACE_AREA_RING_K = 1; // the area ring reaches clamp(K · r_P, MIN_KM, MAX_KM) past P's edge
export const PLACE_AREA_RING_MIN_KM = 5; // the metro anchor
export const PLACE_AREA_RING_MAX_KM = 20; // the rural anchor
export const PLACE_DECAY_K = 1; // nearby decay: gauss(d_edge; scale K · r_P, decay 0.5)
export const PLACE_OVERLAP_HI = 0.5; // container overlap 2·O/(Q+D) ≥ HI is "mostly"
export const PLACE_OVERLAP_LO = 0.05; // [LO, HI) is "wider"; below LO, no tier
export const PLACE_LEG_WEIGHT = 1; // the place leg's fusion weight: a plain ranked list's
export const PLACE_LEG_N_LEAD = 5000; // the place leg's link-walk cap (VECTOR_EXACT_N_LEAD's)

/** The 31 values by name — what the doc table, the portal mirror and the fingerprint read. */
export const RANKING_CONSTANTS = {
  TITLE_EXACT_BOOST, TITLE_EXACT_LONG_BOOST, TITLE_EXACT_LONG_MIN_WORDS, TITLE_SUBSTRING_BOOST, YEAR_MAX_BOOST, GEO_MAX_BOOST, FORMAT_MATCH_BOOST, ACCESS_OPEN_BOOST,
  YEAR_SIGMA, GEO_DEFAULT_RADIUS_KM, RRF_K, FTS_BM25_RANK, FTS_RELAXED_WEIGHT, VECTOR_PRIMARY_WEIGHT,
  VECTOR_VARIANT_WEIGHT, PROV_SERIES_SEEK_WEIGHT, CATALOGUE_REF_SEEK_WEIGHT, PUBLICATION_SEEK_WEIGHT, CANDIDATE_COUNT, RERANK_WINDOW,
  PLACE_FLOOR_FRACTION, PLACE_FLOOR_MIN, PLACE_FUSION_FLOOR_FRACTION, PLACE_AREA_RING_K, PLACE_AREA_RING_MIN_KM, PLACE_AREA_RING_MAX_KM,
  PLACE_DECAY_K, PLACE_OVERLAP_HI, PLACE_OVERLAP_LO, PLACE_LEG_WEIGHT, PLACE_LEG_N_LEAD,
} as const;

/** The fingerprint `docs/about/how-search-ranks.md` pins, and every search's `_served.rankingSha` (portal-reports P5). */
export const RANKING_SHA = createHash("sha256").update(JSON.stringify(RANKING_CONSTANTS)).digest("hex").slice(0, 12);

/**
 * online-ranking-learning P2 (#995, D3): live interleaving comparisons, by id. Arm A is the served order; arm B
 * reorders only the same reranked window (a rerank/fusion blend or a post-rerank override), so a comparison costs no
 * extra vector query, embed or rerank. `OH_INTERLEAVE=<id>` turns one on; empty until P3 registers the first.
 */
export type InterleaveArm = (window: ReadonlyArray<{ id: string; boostedScore: number; rerankScore?: number }>) => string[];
export const INTERLEAVE_COMPARISONS: Record<string, InterleaveArm> = {};
