// =============================================================================
// Rerank-window instrumentation (#54; search-eval reads it)
// =============================================================================
//
// Flattens the cross-encoder rerank-input window into one row per candidate,
// carrying the per-candidate `source` + `rerankScore` + input/final/fused ranks, so a
// single captured rerank pass (explain=true) can be replayed offline.
//
// `buildRerankWindow` is pure (no DB, no vectors, no I/O) and emitted ONLY under explain=true — the non-explain
// search path never calls it, so the production ordering surface stays byte-identical.
//
// Rank semantics (deliberately three distinct ranks):
//   - rerankInputRank : position in the reranker-INPUT window (boostedScore order) — the
//                       order candidates were handed to Qwen3, before it reordered them.
//   - finalRank       : position in the AUTHORITATIVE final returned ordering (post-rerank
//                       `boosted`). The offline sim derives page membership from THIS —
//                       never by re-sorting rerankScore offline (ties / missing scores /
//                       stable-sort quirks make an offline re-sort diverge from live output).
//   - fusedRank       : position in the post-filter fused pool — a fusion-vs-rerank diagnostic.

import { envVar } from "../lib/env.js";

/** #1670 — places in the rerank window kept for relaxed keyword hits. UNMEASURED; joins RANKING_CONSTANTS if it's flipped on. */
export const RERANK_RELAXED_SLOTS = 10;

/** #1670 — default OFF: switching it on changes results, so it waits for an eval. */
export function rerankRelaxedEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return envVar("RERANK_RELAXED", env) === "true";
}

/**
 * The reranker's input: the first `count` pooled ids, with the last places given to the first relaxed keyword hits that
 * are in the pool but outside it. At weight 0.5 fusion ranks a relaxed-only hit under the vector leg's 180th row.
 */
export function withRelaxedSlots(pool: readonly string[], relaxed: readonly string[], count: number): string[] {
  const rest = new Set(pool.slice(count));
  const slots = Math.min(RERANK_RELAXED_SLOTS, Math.floor(count / 2));
  const kept = relaxed.filter((id) => rest.has(id)).slice(0, slots);
  return [...pool.slice(0, count - kept.length), ...kept];
}

export interface RerankWindowRow {
  id: string;
  /** Data source of the candidate (recordMap), or "unknown" if unresolved. */
  source: string;
  /** Cross-encoder relevance score; undefined if the reranker did not score this id. */
  rerankScore?: number;
  /** Position in the reranker-input window (0-based). */
  rerankInputRank: number;
  /** Position in the final returned ordering (0-based); -1 if absent from that order. */
  finalRank: number;
  /** Position in the post-filter fused pool (0-based); -1 if absent from that pool. */
  fusedRank: number;
}

export interface BuildRerankWindowParams {
  /** The reranker-input candidate ids, in input order (defines rerankInputRank). */
  rerankSetIds: string[];
  /** The final returned ordering (post-rerank `boosted`) — defines finalRank. */
  finalOrder: Array<{ id: string }>;
  /** The post-filter fused pool — defines fusedRank. */
  fusedOrder: Array<{ id: string }>;
  /** Resolve a candidate's source (caller maps recordMap → "unknown" fallback). */
  sourceOf: (id: string) => string;
  /** Resolve a candidate's rerank score (undefined if unscored). */
  rerankScoreOf: (id: string) => number | undefined;
}

/**
 * Build the per-candidate rerank-window rows for `_explain.rerankWindow`.
 *
 * Output row order follows `rerankSetIds` (reranker-input order) and is NOT re-sorted —
 * the offline simulation relies on `finalRank`/`fusedRank` for ordering, so keeping the
 * array stable makes the capture deterministic and diff-able.
 */
export function buildRerankWindow(p: BuildRerankWindowParams): RerankWindowRow[] {
  const finalRankMap = new Map(p.finalOrder.map((r, i) => [r.id, i] as const));
  const fusedRankMap = new Map(p.fusedOrder.map((r, i) => [r.id, i] as const));

  return p.rerankSetIds.map((id, i) => ({
    id,
    source: p.sourceOf(id),
    rerankScore: p.rerankScoreOf(id),
    rerankInputRank: i,
    finalRank: finalRankMap.get(id) ?? -1,
    fusedRank: fusedRankMap.get(id) ?? -1,
  }));
}
