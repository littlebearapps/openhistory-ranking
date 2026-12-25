# Open History ranking

This is how [Open History](https://openhistory.au) ranks search results. Open History searches the catalogue
records of Australian archives, libraries and museums, and links each result back to the institution that holds it.

The repository holds:

- **`src/search/`**: the ranking core: how results from keyword and meaning-based search are merged, the boosts
  that move a result up or down, grouping of near-duplicates, sorting and paging;
- **`src/search/ranking-constants.ts`**: every number that tunes the ranking, in one file;
- **`reference-data/place-aliases/`**: the place-name aliases used to widen a search (for example a historical
  name for a town);
- **`reference-data/places/`**, **`reference-data/gazetteer/`** and **`reference-data/trove-titles/`**: the
  places a search can be limited to, the towns search recognises, and where each Trove newspaper was published;
- **`benchmarks/queries.json`**: the 50 queries the weekly ranking check uses;
- the tests for all of the above.

The plain-language explanation is on the "How search ranks results" page, and the weekly exposure report shows how
often each source appears near the top of results. Both will be linked from openhistory.au when search opens.

## A one-way export

This is a copy of selected files from Open History's private repository, published by a script. The database,
the search service and the indexing code are not here, so this repository doesn't run a search engine. It builds and
its tests run:

```sh
npm ci
npm run typecheck
npm test
```

Each sync is one commit, `Sync from private @<commit>`. History before the first sync isn't published.

## Licences

- Code: [AGPL-3.0-or-later](LICENSES/AGPL-3.0-or-later.txt).
- Documentation, the place-alias data and the eval queries: [CC BY 4.0](LICENSES/CC-BY-4.0.txt). The Indigenous
  place names in that data are the exception: they keep their custodians' terms, as set out in
  [`reference-data/place-aliases/README.md`](reference-data/place-aliases/README.md#indigenous-place-names). The
  same holds for the VICNAMES rows flagged `aboriginal_origin` in `reference-data/places/`.
- Third-party reference data keeps its own licence and credit, listed in each folder's README and in `REUSE.toml`:
  ABS data (CC BY 4.0), VICNAMES from DataVic (CC BY 4.0), Wikidata (CC0) and the GLAM Workbench newspaper
  locations ([MIT](LICENSES/MIT.txt)).
- Trove newspaper titles (`title-places.jsonl` and `curated.jsonl` in `reference-data/trove-titles/`) are used under
  the Trove API Terms of Use. Open History can't license them to you, so
  [check the library's terms](LICENSES/LicenseRef-Trove-Title-Metadata.txt) before you reuse them.
- Record metadata shown in Open History stays under each institution's own licence; none of it is in this repository.

`REUSE.toml` records which licence covers which file.

## Feedback

- **A result ranked oddly?** Use the **Ranking feedback** issue form.
- **Questions and ideas:** post in [Discussions](https://github.com/littlebearapps/openhistory-ranking/discussions)
  or email hello@openhistory.au.
- **Pull requests aren't accepted,** because each sync overwrites this repository. If you have a fix, describe it in
  an issue and it will be made upstream.

Code comments cite `#NNN` issues and decision ids such as D12 or P4 from Open History's private repository, not
issues here. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).
