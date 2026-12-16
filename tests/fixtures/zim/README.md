# ZIM fixtures for Lantern's own library reader

Made 2026-12-15 for the reader orders (`agent/orders/2026-12-15-reader/PLAN.md`, sections 2 and 6). No real Kiwix
file is here (download.kiwix.org is not reachable from a session). Total about 220 KB.

| file | bytes | made by | what |
|---|---|---|---|
| `wikipedia_en_climate_change_mini_2024-06.zim` | 102,633 | `tools/make_zim_fixtures.py` (python-libzim 4.1.0 Creator) | new format 6.3, 52 entries, cluster 0 zstd (info 5), cluster 1 stored (info 1), v1 title listing, Xapian title and full-text indexes, main page |
| `wikipedia_en_climate_change_mini_2024-06.json` | ~27 KB | same, from python-libzim's reading of the finished file | reference |
| `wikipedia_en_all_mini_2026-09.zim` | 40,049 | `tools/make_zim_fixtures.py` | new format 6.3, 27 entries, every cluster stored (info 1), v1 listing, a Xapian title index (python-libzim writes it even with indexing off), no full text, no main page |
| `wikipedia_en_all_mini_2026-09.json` | ~13 KB | same | reference |
| `old_xz.zim` | 2,341 | `tools/make_test_zims.py` (standard library only) | old format 5.0, 26 entries, namespaces `-` `A` `I` `M`, v0 title list, no v1 listing; cluster 0 xz (info 4, articles), cluster 1 stored (info 1: a PNG and a CSS file), cluster 2 xz (metadata); MD5 checksum |
| `old_xz_ext.zim` | 2,341 | same | the same, cluster 0 **extended** (info 0x14: xz, uint64 offsets) |
| `old_xz_ext.zimaa` `.zimab` `.zimac` | 150, 1,077, 1,114 | same | `old_xz_ext.zim` split: the first cut inside the path pointer list, the second inside cluster 0 (cuts in its JSON, `split`) |
| `old_xz.json`, `old_xz_ext.json` | ~10 KB each | same, from the writer's inputs | reference |

The `.zim` files made by python-libzim get a new uuid each time the tool is run, so the JSON is rewritten with them:
run the tool for both or neither. The old-format files are byte-for-byte reproducible.

## Verification (2026-12-15)

- New format: `tools/make_zim_fixtures.py` reads each file back with python-libzim (`Archive.check()` true; every C
  entry's title, redirect target, mime type and content) and with its own header and directory reader for the other
  namespaces, and stops on any difference; a stored blob read straight from the file's bytes equals python-libzim's
  content.
- Old format: python-libzim 4.1.0 opened `old_xz.zim`, `old_xz_ext.zim`, and the three parts (as `old_xz_ext.zim` in
  a folder holding only the parts: `is_multipart` true). For each: `check()` true, its `checksum` equal to the MD5 in
  the JSON, every entry's path (`ns/path`), title, redirect target, mime type, size and sha256 of content equal to
  the JSON, the title order (`iter_by_title`) equal to `titleOrder`, metadata equal, main entry `A/Main_Page`.

## What is in them

**(a) `wikipedia_en_climate_change_mini_2024-06`** (book id = file name). C namespace, path -> title:
the five `tests/fixtures/kiwix/*.html` articles (Carbon_dioxide, Coral_bleaching, Greenhouse_gas, Methane_emissions,
Ocean_acidification; their own HTML, CC BY-SA, see that folder's README.txt) and, written for this file (CC0):
Main_Page "Main Page" (the main page), Albedo (h2/h3 sections; links `Glacier`, `../Coral_bleaching#Causes`,
`https://example.org/`, `#Snow_and_ice`, and `Cloud_feedback`, which is not in the file), Glacier (sections; links
`Sea_level_rise`, `./Methane_emissions`, `Albedo#Snow_and_ice`), Sea_level_rise, Carbon_cycle, Permafrost,
Photosynthesis, Fossil_fuel, Water_vapour, Nitrous_oxide, Ozone_layer, Kelvin, `Ångström`,
`El_Niño` "El Niño", `Newton's_laws_of_motion` (apostrophe; three h2 sections), `1815_eruption_of_Mount_Tambora`
(starts with a digit), `C` (one letter), a 300-byte title (path = title with `_`), `Ice_age` "Ice age" and `Ice_Age`
"Ice Age" (differ only in case), `Climate_change/Glossary` (a slash in the path; links `../Albedo`, `../Permafrost`),
Greek `Θερμοκρασία`, Japanese `気候変動`,
`\U0001F30D_Earth` "\U0001F30D Earth" (astral), `ＣＯ２_(fullwidth)` (sorts before the emoji in UTF-8,
after it in UTF-16), and `Earth.png` (image/png, not a front article).
Redirects: CO2 -> Carbon_dioxide; Carbon_Dioxide "Carbon Dioxide" -> Carbon_dioxide; the chain GHG ->
Greenhouse_gases -> Greenhouse_gas_(chain) -> Greenhouse_gas; Methane_emission -> Methane_emissions (NOT a front
article: absent from the v1 listing and from `get_entry_by_title`); `Å` -> `Ångström`.
python-libzim's Creator **removes a redirect loop** at finish, so no loop is in (a) or (b); the loop is in the old files.
M: Counter, Creator, Date, Description, Flavour "mini", Language "eng", Name "wikipedia_en_climate_change", Publisher,
Tags, Title "Climate change by Wikipedia". W: mainPage (a redirect to Main_Page). X: fulltext/xapian,
listing/titleOrdered/v1 (36 front articles), title/xapian.

**(b) `wikipedia_en_all_mini_2026-09`**: the 14 `SYN` articles of `tests/library.js` (BOOK2) with the same paths,
titles (`_` as space) and HTML, read out of that file by the tool, plus Everest -> Mount_Everest. M as above (Title
"Wikipedia", Name "wikipedia_en_all", Flavour "mini"). X: listing/titleOrdered/v1 (15), title/xapian.

**old_xz / old_xz_ext**: A: Boiling_point, Main_Page (main page), Water (links Ice, Steam), Salt, Ice, Steam (title
"Water vapour (steam)"), Rust (EMPTY title: the title is the path), `Écume`, Zinc (title "zinc", lower case);
redirects H2O -> Water, Sodium_chloride "NaCl" -> Salt, the chain Chain_one -> Chain_two -> Chain_three -> Ice, and
the **loop Loop_A -> Loop_B -> Loop_A**. I: logo.png (image/png, stored cluster). -: s/style.css (text/css, stored
cluster). M: Creator, Date, Description, Flavour "maxi", Language, Name "lantern_test_old", Tags, Title. MIME list:
text/html, image/png, text/css, text/plain.

`python3 tools/make_test_zims.py --big N out.zim` writes a synthetic old-format file of N tiny articles (stored
clusters of 500) at test time, for read-count bounds; it prints a JSON summary.

## The JSON's shape

```
{ file, madeBy,
  header: { magic, major, minor, uuid, entryCount, clusterCount, pathPtrPos, titleIdxPos (null: none), clusterPtrPos,
            mimeListPos, mainPage (entry index or null), layoutPage, checksumPos, fileSize, md5 },
  mimeTypes: [string],                 // the MIME list in order
  clusters: [{ offset, end, info, compression, extended }],
  newScheme: bool, contentNs: "C" | "A",
  entries: [{ index, ns, path, title,  // every entry of every namespace, in path order; title = path when stored empty
              mime,                    // number; -1 redirect
              mimetype,                // string, or null for a redirect
              redirect,                // target path (one hop) or null; redirectIndex: its entry index
              final,                   // redirects: the path at the end of the chain, null for a loop (loop: true)
              cluster, blob,           // content entries
              size, sha256,            // of the content, redirects followed; null where not known (none here
                                       // except a loop)
              libzimId? }],            // new format, C only: python-libzim's entry id
  titleListV1: [index] | absent,       // new format: the X/listing/titleOrdered/v1 blob as entry indexes
  titleListV0: [index] | absent,       // old format: the v0 title pointer list (all namespaces)
  titleOrder: [{ path, title }],       // content-namespace titles in the file's title order (front articles for v1)
  metadata: { name: value },
  byTitle: { title: path | null },     // python-libzim get_entry_by_title (new format); the writer's (old format)
  suggest: { term: [path] },           // new format only: python-libzim SuggestionSearcher (Xapian), information only
  libzim: {...} (new format), split: {parts, sizes, cuts} (old_xz_ext only) }
```
