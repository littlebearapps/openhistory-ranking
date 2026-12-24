/**
 * Shared record and search types.
 */

// =============================================================================
// Common Language Types
// =============================================================================

export type UnifiedFormat = "image" | "text" | "object" | "av" | "place";
export type AccessStatus = "open" | "restricted" | "subscription" | "unknown";

// =============================================================================
// Thin Index Types (Schema Migration 0020)
// =============================================================================

/** Minimal metadata stored in DB for search result display */
export interface TinyMetadata {
  title: string;
  thumb_url: string | null;
}

/**
 * Rich provenance and categorisation metadata — stored as JSON TEXT in DB.
 * Fields accept `null` (included in JSON) or `undefined` (omitted from JSON).
 * Prefer `null` over `undefined` for fields that may vary between API calls,
 * to ensure stable JSON serialisation and consistent content hashing.
 */
export interface RichMetadata {
  institution?: string | null;
  institution_id?: string | null;
  collection?: string | null;
  record_type?: string | null;
  category?: string | null;
  catalogue_id?: string | null;
  /** `undefined` is omitted from the JSON (no hash change); a list of refs is PROV P5's agencies / persons. */
  flags?: Record<string, string | number | boolean | null | undefined | ReadonlyArray<Record<string, string | null | undefined>>>;
  identifiers?: Record<string, string> | null;
  state?: string | null;
  year_end?: number | null;
  publication?: string | null;
  publication_id?: string | null;
}

/** Thin search record (search_records table row shape) */
export interface ThinRecord {
  id: string;
  source: string;
  external_id: string;
  url: string;
  license: string;
  attribution: string;
  vector_id: string | null;
  tiny_metadata: string;
  rich_metadata: string | null;
  year: number | null;
  lat: number | null;
  lon: number | null;
  unified_format: UnifiedFormat | null;
  access_status: AccessStatus | null;
  institution: string | null;
  unified_subtype: string | null;
  viewable_online: number | null;
  state: string | null;
  /** place-filters P2 (migration 066): NULL = recorded or no state; 'inferred' = filled by an inference rule (src/lib/state-source.ts). */
  state_source?: string | null;
  has_image: number | null;
  decade: number | null;
  licence_category: string | null;
  /** Field-level provenance JSON. Migration 018. See src/lib/provenance.ts. */
  normalisation_flags: string | null;
  content_hash: string | null;
  last_verified_at: number | null;
  /** #398 — a Trove article's newspaper title id (migration 053); NULL on every other row. */
  trove_publication_id?: string | null;
  /** #1499 — a Trove article's illustrated flag, 1/0 (migration 096); NULL when unknown and on every other row. */
  illustrated?: number | null;
  /** #380 — a PROV item's/image's series ("VPRS24", migration 048); NULL on every other row. */
  prov_series?: string | null;
  /** Soft-delete (migration 028): set by a reaper / scope removal; search drops the row (#546). */
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
  /**
   * Optional server-computed display title. Populated by the search layer
   * (see src/search/display.ts) for sources where the raw tiny_metadata.title
   * benefits from contextual enrichment (e.g. Trove generic headings like
   * "Advertising" annotated with publication + date + category). Never
   * derived from articleText or any §4.4(e)-protected content field.
   */
  display_title?: string;
  /** #396 — PROV items/images: "VPRS 948 · <series title>" (src/search/display.ts). */
  series_label?: string;
  /** source-provenance P3 — the registry name by record identity (masked under D3); absent when nothing resolves. */
  institution_display?: string;
  /** source-provenance P5 — PROV agencies from the record's flags, linked through the registry's VA rows. */
  agency_links?: AgencyLink[];
  /** entity-hubs P2b — set only on a picked-place search (`place=`): the record's tier (null = none), and for `nearby`
   *  the km past the place's edge. */
  placeTier?: "in" | "mostly" | "nearby" | "wider" | null;
  distanceKm?: number;
  /** entity-hubs D44 — on a picked-place search: at or above the relevance floor the tier sort applies. */
  placeOnTopic?: boolean;
}

/** source-provenance P5 item 4 — one PROV agency on a record; `records_url` is null when the VA has no registry row. */
export interface AgencyLink {
  role: "creating" | "responsible" | "item";
  id: string;
  display_name: string;
  records_url: string | null;
}

/** Record for ingestion (input to smartUpsert) */
export interface ThinIngestRecord {
  id: string;
  source: string;
  external_id: string;
  url: string;
  license: string;
  attribution: string;
  tiny_metadata: string;
  rich_metadata: string | null;
  year: number | null;
  lat: number | null;
  lon: number | null;
  unified_format: string | null;
  access_status: string;
  unified_subtype?: string | null;
  viewable_online?: number | null;
  state?: string | null;
  /**
   * Field-level provenance JSON — optional. Transforms emit this when a
   * normaliser modifies an upstream value (e.g. state drift → null).
   * Serialised via `src/lib/provenance.ts`. Merged with licence provenance
   * at ingest time. See migration 018.
   */
  normalisation_flags?: string | null;
  /** Text to embed for semantic search. Persisted to search_records_text sidecar table. */
  embeddingText: string;
  /**
   * partner-quality P3 (migration 065): 1 = the source's description field carries text, 0 = not; unset/NULL = n/a
   * (Trove; GHAP, which failed the P3 review). Set by each transform via `src/lib/description-presence.ts`; not a content-hash input (S11).
   */
  has_description?: 0 | 1 | null;
  /**
   * prov-unit-seek D3: a seek key the transform sets directly (PROV items' `VPRS<s>.<u>.P<c>` unit key); unset = derive
   * from `rich_metadata` (NMA, VHD). Not a content-hash input (S11) and never inside `rich_metadata`: TOUCH COALESCE-fills it.
   */
  catalogue_ref?: string | null;
  /**
   * source-provenance P4 (migration 070): a Trove WORK's holders beyond `holding[0]`, set by `transformTroveWork` only
   * (`[]` when single-held; absent on every other record). NOT a content-hash input and never inside `rich_metadata`:
   * smartUpsert writes it to `trove_work_holdings` on INSERT, UPDATE and TOUCH alike.
   */
  extraHoldings?: { firstNuc: string | null; holders: TroveExtraHolder[] };
}

// =============================================================================
// Smart Sync Types
// =============================================================================

/** One extra holder of a Trove work: a NUC, or a name-only holder (Internet Archive) with `nuc` null. */
export interface TroveExtraHolder {
  nuc: string | null;
  name: string | null;
}

export interface SmartSyncStats {
  source: string;
  added: number;
  updated: number;
  unchanged: number;
  deleted: number;
  verified: number;
  d1WritesSaved: number;
  vectorizeOpsSaved: number;
  executionMs: number;
  /** Sched-work P2 — UPDATEs whose re-embed was skipped (counted as would-skip while the flag is OFF). */
  embedSkipped?: number;
  /** Sched-work P2 — of those, the ones whose filter payload changed (a `setFilterPayloads`, no embed). */
  payloadOnly?: number;
  /** source-provenance P4 — Trove works seen with ≥ 1 extra holder, the extra holders written, and works whose first holder has no NUC but a later one does. */
  multiHeld?: number;
  extraHolders?: number;
  firstHolderNoNuc?: number;
}

// =============================================================================
// Source Types
// =============================================================================

export type DataSource =
  | "vhd"
  | "acmi"
  | "prov"
  | "trove"
  | "nma"
  | "museums-victoria"
  | "ala"
  | "ghap"
  | "ga-hap"
  | "pm-transcripts"
  | "qagoma"
  | "wa-museum";

export const ALL_SOURCES: DataSource[] = [
  "vhd",
  "acmi",
  "prov",
  "trove",
  "nma",
  "museums-victoria",
  "ala",
  "ghap",
  "ga-hap",
  "pm-transcripts",
  "qagoma",
  "wa-museum",
];

export const SOURCE_URLS: Record<DataSource, string> = {
  vhd: "https://vhd.heritagecouncil.vic.gov.au/",
  acmi: "https://www.acmi.net.au/",
  prov: "https://prov.vic.gov.au/",
  trove: "https://trove.nla.gov.au/",
  nma: "https://www.nma.gov.au/",
  "museums-victoria": "https://collections.museumsvictoria.com.au/",
  ala: "https://www.ala.org.au/",
  ghap: "https://tlcmap.org/",
  "ga-hap": "https://www.ga.gov.au/",
  "pm-transcripts": "https://pmtranscripts.pmc.gov.au/",
  qagoma: "https://collection.qagoma.qld.gov.au/",
  "wa-museum": "https://museum.wa.gov.au/",
};

export const SOURCE_LICENSES: Record<DataSource, string> = {
  vhd: "CC-BY-4.0",
  acmi: "CC0",
  prov: "CC-BY-NC",
  trove: "Various",
  nma: "CC-BY-NC",
  "museums-victoria": "CC-BY-4.0",
  ala: "Various",
  ghap: "Various", // per layer, no default (#532)
  "ga-hap": "CC-BY-4.0",
  "pm-transcripts": "Crown Copyright",
  qagoma: "CC-BY-4.0",
  "wa-museum": "CC-BY-4.0",
};

// =============================================================================
// Source Status
// =============================================================================

export interface SourceStatus {
  source: string;
  last_crawled: string | null;
  record_count: number;
  error_count: number;
  status: "pending" | "indexing" | "complete" | "error";
  cursor: string | null;
  created_at: string;
  updated_at: string;
  // Migration 027 (#220 Phase 2). NULL until the indexer has completed at
  // least one full scan; cycle counter resets to 0 on full-scan completion
  // and increments on each modified-since cycle.
  last_full_scan_at: string | null;
  cycles_since_full_scan: number;
  // Migration 031 (#242 G5). Per-source consecutive-failure circuit breaker.
  // runs_failed_window is a JSON array of ISO timestamps within the trailing
  // 7-day window; cb_state is the state-machine position; cb_cooldown_until
  // is the ISO timestamp at which an `open` state becomes eligible to probe
  // (transitioning to `half-open`); cb_cooldown_hours tracks the current
  // cooldown duration to drive the 6→12→24 exponential escalation on
  // half-open → open re-failures. See src/sources/circuit-breaker.ts.
  runs_failed_window: string | null;
  cb_state: "closed" | "open" | "half-open";
  cb_cooldown_until: string | null;
  // Migration 095 (#1507). Soft-deleted rows, written daily by the progress snapshot; NULL = not yet measured.
  deleted_count?: number | null;
  cb_cooldown_hours: number | null;
  // Migration 056 (scheduled-work efficiency P1). Start of the last COMPLETED modified-since cycle
  // (trove only); NULL until a stamped cycle completes, and again after a full-scan completion.
  delta_watermark_at: string | null;
  // Migration 073 (#1143). JSON of the deletion-reaper fire still owed for the latest full scan; NULL = none.
  reaper_owed?: string | null;
  // Migration 075 (#1188). Errors the latest run added (its ctx.errors); NULL = none recorded since 075.
  last_run_errors?: number | null;
}

// =============================================================================
// Search Types
// =============================================================================

export interface Attribution {
  source: string;
  license: string;
  attribution: string;
  url: string;
}
