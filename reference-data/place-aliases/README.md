# Place-name aliases — provenance policy

`place-aliases.jsonl` bridges the names a place is known by, so a search using one name also reaches records
filed under another: Narrm/Naarm ↔ Melbourne, Uluru ↔ Ayers Rock, Sandhurst ↔ Bendigo. It is read by
`src/search/place-aliases.ts` at startup. Query-side only: nothing is re-embedded and no stored record changes.

Seeded from a research review in October 2026.

## Rules

- **Additive only.** An alias adds records to a search. It never replaces a name, hides either name, or ranks one
  of them as wrong (NLA Collection description policy §4.1; the ATSILIRN Protocols preamble).
- **A cited authority on every non-historical name.** Each Indigenous or dual name carries an `authority_url` to the
  register, government or Traditional Owner source that uses it. An entry without one is not added. No name is
  AI-generated.
- **The status says what kind of recognition the name has**, and is shown in search explain output
  (`_parsed.nameVariants`):
  - `gazetted-dual`: assigned as a dual name on a state or territory register;
  - `official-usage`: a government, council or park authority uses the name in its own voice (capital-city names
    cannot be gazetted as duals);
  - `community-usage`: a Traditional Owner body uses the name, but no government does;
  - `historical`: a colonial-era name.
- **Spellings.** Where a Traditional Owner form exists it is the displayed `name` (Narrm, Meeanjin, Warrane); every
  accepted variant goes in `spellings[]`. Matching is case-insensitive and whole-word.
- **Language attribution** uses AIATSIS AustLang codes. A place can carry more than one language (Melbourne is
  Woiwurrung S36 and Boonwurrung S35 Country).
- **`canonical` is the group key**, the place's current English register name. It implies no precedence between a
  dual name's two halves.
- **The 24 historical entries** migrated from the old `HISTORICAL_NAMES` table carry `authority_url: null` and
  `legacy_uncited: true`. They are colonial names and assert nothing cultural. "birrarung" (Yarra River) is held back
  until it is cited (the *Yarra River Protection (Wilip-gin Birrarung murron) Act 2017* (Vic) is the likely source).
- **Excluded from v1:** Ngambri (custodianship contested), Gulumoerrgin (a language endonym, not a place name),
  Warrang as the name of Sydney (it names the Cove), "The Olgas" (no register entry).

## Corrections and removal

A Traditional Owner body or community member can ask for a name to be corrected or removed (CARE Principles,
Authority to Control; ATSILIRN Protocol 5.5). Email hello@openhistory.au, or open an issue on the public
`littlebearapps/openhistory-ranking` repository. A removal
request is actioned without needing a counter-authority.

## Indigenous place names

This file holds 12 Indigenous place names (`"kind": "indigenous"`). Each belongs to its community and is shared on
the terms of its custodians. **The CC BY 4.0 licence on this folder covers the compilation and the historical names
only. It does not license the Indigenous names themselves.**

- **Use them in reference to the places**, as Open History does: a search for one name also finds records filed under
  the other. Don't use them commercially, or as a brand, a product name or artwork, without the custodians' approval.
- **palawa kani names** (Nipaluna for Hobart, Kunanyi for Mount Wellington): in palawa kani, the language of Tasmanian
  Aborigines. The Tasmanian Aboriginal Centre shares them "for public use when used in reference to the places
  themselves", and any secondary use needs its approval under its *Policy and Protocol for Use of palawa kani
  Aboriginal Language*: <https://tacinc.com.au/pulingina-to-lutruwita-place-names-map/>.
- **The other names** (Narrm, Meeanjin, Tarntanya, Boorloo, Garramilla, Mparntwe, Uluru, Kata Tjuta, Warrane,
  Gariwerd) come from the government, council, park or Traditional Owner source in each entry's `authority_url`.
  Follow that source's terms.
- **Language codes** come from AIATSIS AustLang, CC BY 4.0: <https://data.gov.au/data/dataset/austlang-dataset-001>.

A custodian can ask for a name to be corrected or removed (see above), and that is actioned without question.

## Format

One JSON object per line:

```json
{"canonical": "Melbourne", "state": "VIC", "reviewed_at": "2026-10-07",
 "names": [{"name": "Narrm", "kind": "indigenous", "language": "Woiwurrung; Boonwurrung", "austlang": ["S36", "S35"],
            "status": "official-usage", "authority_url": "https://www.melbourne.vic.gov.au/aboriginal-melbourne",
            "spellings": ["Naarm"]}]}
```

A malformed line is logged and skipped; the rest of the file still loads. A test in Open History's private repository
checks the file against these rules.
