/**
 * Query keyword tables: format intent and source hints.
 *
 * Place-name expansion (historical, Indigenous and dual names) moved to `place-aliases.ts` (search-qa Phase 9).
 */

// =============================================================================
// Format Synonyms
// =============================================================================

/** Format-related keywords → unified_format mapping */
const FORMAT_KEYWORDS: Record<string, string> = {
  photograph: "image",
  photo: "image",
  photos: "image",
  photographs: "image",
  picture: "image",
  pictures: "image",
  image: "image",
  images: "image",
  aerial: "image",
  digitised: "image",

  newspaper: "text",
  newspapers: "text",
  article: "text",
  articles: "text",
  transcript: "text",
  transcripts: "text",
  speech: "text",
  document: "text",
  documents: "text",
  letter: "text",
  letters: "text",
  report: "text",

  film: "av",
  films: "av",
  movie: "av",
  movies: "av",
  documentary: "av",
  television: "av",
  video: "av",
  videogame: "av",

  object: "object",
  objects: "object",
  artefact: "object",
  artefacts: "object",
  artifact: "object",
  museum: "object",
  specimen: "object",
  specimens: "object",
  boomerang: "object",
  medal: "object",

  heritage: "place",
  building: "place",
  buildings: "place",
  church: "place",
  churches: "place",
  station: "place",
  bridge: "place",
  shipwreck: "place",
  shipwrecks: "place",
  placename: "place",
  placenames: "place",
};

// =============================================================================
// Source Hint Keywords
// =============================================================================

/** Keywords that hint at a specific source */
const SOURCE_HINTS: Record<string, string[]> = {
  trove: ["newspaper", "trove", "nla", "national library"],
  prov: ["vprs", "prov", "victorian archives", "state records", "government records"],
  vhd: ["heritage", "heritage listed", "shipwreck", "vhd", "heritage council"],
  nma: ["national museum", "nma"],
  "museums-victoria": ["museums victoria", "museum victoria", "scienceworks"],
  ala: ["species", "fauna", "flora", "biodiversity", "ala", "atlas of living"],
  acmi: ["film", "movie", "acmi", "cinema", "videogame", "television"],
  ghap: ["placename", "gazetteer", "ghap", "tlcmap"],
  "ga-hap": ["aerial photo", "aerial photograph", "geoscience", "ga hap"],
  "pm-transcripts": ["prime minister", "pm transcript", "curtin", "menzies", "hawke", "keating", "howard", "rudd", "gillard", "chifley", "whitlam"],
  qagoma: ["qagoma", "queensland art gallery", "gallery of modern art"],
  "wa-museum": ["wa museum", "western australian museum", "shipwreck"],
};

// =============================================================================
// Public API
// =============================================================================

/**
 * Detect format intent from query words.
 * Returns the unified_format if a format keyword is found, else undefined.
 */
export function detectFormatIntent(queryWords: string[]): string | undefined {
  for (const word of queryWords) {
    const format = FORMAT_KEYWORDS[word.toLowerCase()];
    if (format) return format;
  }
  return undefined;
}

/**
 * Detect source hints from query text.
 * Returns source IDs that the query likely targets.
 */
export function detectSourceHints(query: string): string[] {
  const lower = query.toLowerCase();
  const hints: string[] = [];

  for (const [source, keywords] of Object.entries(SOURCE_HINTS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      hints.push(source);
    }
  }

  return hints;
}
