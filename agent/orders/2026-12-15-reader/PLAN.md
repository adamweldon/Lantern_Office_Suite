# Lantern's own reader of the library's files: the plan (sub-lead, 2026-12-14, for the build of 2026-12-15)

Planning only. No module, test or tool was changed. Scratch work (not in the repository):
`/tmp/claude-0/-home-claude/ecec3c9e-d272-5e71-98e4-f47acd0cd346/scratchpad/` -- `spec/` (libzim, zstd and xz files
fetched tonight from raw.githubusercontent.com), `zt/make.py` (a test ZIM made tonight with python-libzim), `venv/`.

Adam (2026-12-09, 2026-12-14): "build our own kiwix server into lantern that accesses the files for wikipedia just like
the AI server that we incorporated"; "If we have it built into the browser it should run no matter what device we
utilize (tablet, mac, pc, etc.)". So the page reads the ZIM files itself. kiwix-serve stays as the other way in.

How sure each fact is: **[read: X]** means read on a page or a file tonight (X names it). **[made: X]** means seen in
a file made tonight. **[memory]** means from memory, to be read before building. Code facts about Lantern give the
line of `src/lantern.inner.html` (v1.24.57) they were read at.

## 1. How Lantern reaches the library today

**LIBRARY_ENGINE** (L30995-31817, ~14,900 tokens [read: `foreman contracts`]). Every request goes through one
function, `get(url, ms)` (L31096): if `Lantern.libraryFetch` is a function (LIBRARY_PREFETCH sets it) it calls
`libraryFetch(url, ms, LIBRARY_ENGINE_raw)`, else `LIBRARY_ENGINE_raw(url, ms)` (L31100): `fetch` with an
AbortController timer of `ms`; a non-2xx answer throws `Error("library answered " + status)`; it resolves to
`r.text()`. Every address is `LIB.endpoint() + ...`. `LIB.endpoint()` (L31085) = `Lantern.store "library.endpoint"`,
else `LIB.defaultEndpoint()` (an http page on a local host gives `http://host:8081/`, else "").

There are **four** kinds of address, not three (the catalog is the fourth):

| address | when | timeout | what the engine reads out of the answer |
|---|---|---|---|
| `catalog/v2/entries?count=200` | `LIB.detect()` at page open (L31118), again on `setEndpoint` and from LIBRARY_STARTER | 5 s | OPDS Atom XML via DOMParser: each `<entry>`; its `<link type="text/html" href=".../content/<id>">` gives the book id (no such link: entry skipped); direct children `<name>`, `<flavour>` (else from the id by `/^(.+?)_(mini\|nopic\|maxi\|nodet)_\d{4}-\d{2}$/`); `<title>`, `<language>`, `<articleCount>`; `fulltext` = `<tags>` contains `_ftindex:yes`. No entries: "the library server has no books". AbortError: "no answer". |
| `suggest?content=<id>&term=<phrase>&count=5` | `titleMatch` (L31230), each phrase in turn until 3 exact titles | 6 s | `JSON.parse`; keeps items with `kind === "path"`, a `path`, and `value` equal to the phrase case-folded; makes `{book, path, title: value}`. Bad JSON or failure: [] (never throws). |
| `search?books.name=<id>&pattern=<words>&format=xml&pageLength=<n>` | `fullText` (L31225): all words, then up to 4 sets "all words minus one", then single words if nothing | 10 s | RSS XML: each `<item>`'s `<link>` matched by `/\/content\/([^\/]+)\/(.+)$/` (book, path), `<title>`, `<description>` (snippet, spaces folded). Throws on failure (caller catches). |
| `raw/<id>/content/<path>` | `LIB.read(hit)` (L31361) | 10 s | the HTML text, parsed by `LIBRARY_ENGINE_parse`: `#mw-content-text` or body; infobox rows; h2-h4, p, li, dd; `<title>` else `hit.title`. |

`hit.path` goes into the raw address exactly as the suggest/search answer gave it (no encoding added, L31363). Source
links shown to people are `LIB.endpoint() + "content/" + book + "/" + path` (L31727; opened by LIBRARY_PANEL's `<a
target=_blank>`, L32752). `state.books[i].fulltext` is used only by LIBRARY_PANEL's line "(no full-text index: titles
only)" (L32725). The clock (`LIB.clock`) counts what passes through `get()`, so it keeps working with a reader.

**LIBRARY_PREFETCH** (L31819-32006) sets `Lantern.libraryFetch(url, ms, raw)` (L31986): within a lookup it sends up to 3
of the engine's likely next addresses (built from `LIB.endpoint()`, the engine's phrase rules and answers in), at most
4 in flight, and calls the engine's `raw` for each. So a reader that answers inside `raw` is used by both, unchanged.

**LIBRARY_STARTER** (L32767-32805) already *wraps* `LIB.defaultEndpoint` from outside (L32785: `def0 =
LIB.defaultEndpoint; LIB.defaultEndpoint = function () {...}`), its header says "(extends Lantern.library)". That is
the precedent the reader follows for its address. **LIBRARY_PANEL** (L32698-32765) is an `aiPanels` entry (id
"library", order 25). **LIBRARY_CATALOG** (L83664-84068) is Lantern's own catalog of shelves for the prompt: it sends
no request and needs nothing from the reader. LIBRARY_CHECKS and LIBRARY_BENCH_DATA send none either.

**How the built-in engine gets model files** (the module script, from L101736; modern syntax, not the classic
script's rules): SYS_FOLDERS (L106458) keeps `showDirectoryPicker({id:'llm-models', mode:'read'})` handles in
IndexedDB `llm-workbench` / store `folders`, `queryPermission` at open, `requestPermission` from a click, and walks
two levels for `*.gguf` (`sysFoldersFiles`). `llmStartAtOpen` (L107181) loads silently only when every remembered
folder is already granted, else asks for a tap. The classic script sees it only as `Lantern.llm.folders = {supported,
list, add, forget}` (L107243); `list()` returns rows `{id, name, handle, granted}`. `sysFoldersFiles` is not exported.
MODEL_STORE/MODEL_SCAN take plain `File` objects (`loadModelFiles(files)`); the GGUF reader reads ranges of a File.
The kit keeps `<stick>/Lantern/models` and `<stick>/Lantern/library/*.zim` side by side [read: kit/setup-kit.sh
L63-64, kit/start-lantern.sh L38-39], so the folder a person grants for the models (`D:\Lantern`) holds the library
one level down.

## 2. The ZIM format

Neither the openZIM wiki page (wiki.openzim.org: refused by the session's proxy, and WebFetch's approval timed out)
nor download.kiwix.org (proxy 403) could be opened tonight. libzim's own sources on GitHub could
(raw.githubusercontent.com/openzim/libzim/main: `src/fileheader.cpp`, `src/_dirent.h`, `src/dirent.cpp`,
`src/cluster.cpp`, `src/cluster.h`, `src/fileimpl.cpp`, `src/fileimpl.h`, `src/dirent_lookup.h`, `src/file_compound.cpp`,
`src/compression.cpp`, `src/suggestion.cpp`, `src/writer/creator.cpp`, `include/zim/zim.h`). **libzim is GPL-2.0
[read: its COPYING]: facts only, no code.** A test ZIM was made tonight with python-libzim 4.1.0 and its bytes read.

**Header** (80 bytes, little-endian) [read: fileheader.cpp `write`/`read`; made: t.zim]:

| offset | size | field |
|---|---|---|
| 0 | 4 | magic 0x044D495A ("ZIM\x04") |
| 4 | 2 | majorVersion: 5 (old) or 6; anything else is refused |
| 6 | 2 | minorVersion (t.zim: 6.3). **New namespace scheme when minorVersion >= 1** [read: fileheader.h `useNewNamespaceScheme`] |
| 8 | 16 | uuid |
| 24 | 4 | entryCount ("articleCount": every entry of every namespace) |
| 28 | 4 | clusterCount |
| 32 | 8 | pathPtrPos (the URL/path pointer list) |
| 40 | 8 | titleIdxPos (v0 title list); **all ones = no v0 list** (t.zim has none) |
| 48 | 8 | clusterPtrPos |
| 56 | 8 | mimeListPos (80; 72 allowed in very old files; checksum only when >= 80) |
| 64 | 4 | mainPage (all ones = none) |
| 68 | 4 | layoutPage (all ones = none) |
| 72 | 8 | checksumPos (16-byte MD5 of everything before it; t.zim: file size - 16) |

**MIME list** at mimeListPos: zero-terminated strings, ended by an empty string; the 16-bit mime numbers in entries
index it [read: fileimpl.cpp `readMimeTypes`]. **Path pointer list**: entryCount x uint64 file offsets of directory
entries, sorted by (namespace byte, path bytes) [read: fileimpl.cpp L236, dirent_lookup.h `compareWithDirentAt`].
**Title pointer list v0**: entryCount x uint32 entry indexes, sorted by (namespace, title) [read: fileimpl.cpp L274-276;
the comparison by namespace first is read for the lookup; that v0 itself is so ordered is memory]. **Cluster pointer
list**: clusterCount x uint64 offsets. Where a cluster ends is not stored: take the next cluster's offset, else the
smallest of pathPtrPos, clusterPtrPos, titleIdxPos, checksumPos, file size that is above it (t.zim puts the pointer
lists after the clusters: pathPtrPos 60080, clusters at 2048 and 2269 [made]).

**Directory entry** [read: dirent.cpp `initDirent`, _dirent.h]: uint16 mime (0xFFFF redirect, 0xFFFE link target,
0xFFFD deleted), uint8 parameterLen, char namespace, uint32 revision; then a redirect has uint32 target entry index,
a content entry uint32 cluster + uint32 blob (link target / deleted: neither); then path (zero-terminated), title
(zero-terminated; **empty title means the title is the path**), then parameterLen bytes. Entry length is not stored:
read 256 bytes and more if the strings do not end in them (libzim does the same).

**Cluster** [read: cluster.cpp, cluster.h, zim.h]: first byte: low 4 bits compression -- 0 or 1 none, 2 zip and 3
bzip2 (no longer read by libzim), **4 LZMA (xz container: libzim calls `lzma_stream_decoder`, compression.cpp L31)**, **5
zstd**; bit 0x10 **extended** (offsets are uint64, else uint32). After the byte (decompressed, if compressed): a table
of offsets; the first offset / its size = the number of offsets; blob n is bytes offset[n] .. offset[n+1] of the
cluster's data. t.zim: cluster 0 byte 0x05 (zstd), cluster 1 byte 0x01 (none) [made]. In an uncompressed cluster a blob
can be read straight from the file (libzim does: `getBlobOffset`, fileimpl.cpp L552).

**Namespaces.** New scheme (minor >= 1) [made: t.zim's 16 entries]: `C` content (Everest, Kenya, Mount_Everest), `M`
metadata (Counter, Creator, Date, Description, Flavour, Language, Name, Publisher, Title), `W` (mainPage), `X` indexes
(fulltext/xapian, listing/titleOrdered/v1, title/xapian). Old scheme: `A` articles, `I` images, `M` metadata, `-`
layout files, `X` / `Z` indexes [memory; libzim's reader also tries `Z` `/fulltextIndex/xapian`, read: fileimpl.cpp
L869]. A path is given without its namespace (python-libzim shows `Kenya`, not `C/Kenya`) [made].

**Title listing v1** `X/listing/titleOrdered/v1`: a blob of uint32 entry indexes of the **front articles** only, sorted
by title bytes [read: creator.cpp `TitleListingProvider`, L434, L957-959]; written uncompressed, and a reader skips it
if its cluster is compressed [read: fileimpl.cpp L306-318]. Used before v0 [read: fileimpl.cpp L265-277]. Whether
Wikipedia's redirects are marked front articles (so "Everest" is in the list) is **memory, to be seen on a real
file**. Title comparison is `std::string::compare`, i.e. **UTF-8 bytes**, not JavaScript's UTF-16 order
[read: dirent_lookup.h L75].

**Full-text and title indexes**: `X/fulltext/xapian` and `X/title/xapian`, entries whose blob is a whole Xapian
database [read: fileimpl.cpp L867, suggestion.cpp L55, creator.cpp L998]; the title index is written uncompressed
(`addItemData(..., false)`, creator.cpp L1001) [read]; the full-text one too [memory]. That it is a single-file
"glass" database is [memory]. kiwix's suggestions use `X/title/xapian` when present, else a title-prefix range of the
title listing (`findByTitle`) [read: suggestion.cpp L232-245].

**Checksum**: MD5 of bytes 0 .. checksumPos-1, stored at checksumPos [read: fileimpl.cpp `verify`]. **Split files**:
`name.zimaa`, `name.zimab`, ... up to `zz`, concatenated in that order as one file [read: file_compound.cpp L57-105].
A FAT32 stick cannot hold one file over 4 GB, so a big Wikipedia on one would be split.

## 3. Decompression in a page

`DecompressionStream` accepts "gzip", "deflate", "deflate-raw", and in the newest spec "brotli" and "zstd"
[read: MDN, DecompressionStream() constructor]. **"zstd" is not in Chrome (to 162), Chrome Android, Safari iOS (to
27.2); Firefox 138+ has it off by default** [read: caniuse, mdn-api_decompressionstream_decompressionstream_zstd]. xz is
in none. So Lantern needs its own zstd and xz decoders (an order may use `DecompressionStream("zstd")` when a test
shows it present, but must not depend on it).

Both decoders decode **a whole cluster into one output buffer** (Frame_Content_Size when the frame gives it, else
growing). Then the "window" or "dictionary" is the output itself: no ring buffer, and the dictionary size only needs
checking, not allocating. A cluster is small (libzim's default is about 2 MB [memory]).

**zstd** (format: RFC 8878; tonight read as `doc/zstd_compression_format.md` v0.4.8 in facebook/zstd, whose notice
allows copying the document, and whose code is BSD/GPL-2.0, not to be copied) [read]: frame magic 0xFD2FB528;
skippable frames 0x184D2A50-0x184D2A5F followed by a uint32 size, to be skipped; frame header descriptor (reserved
bit, checksum flag, dictionary-id flag, single-segment, content-size flag); blocks: 3-byte header (last, type: raw,
RLE, compressed, reserved), Block_Maximum_Size = min(Window_Size, 128 KiB); literals section (raw, RLE, compressed,
treeless; 1 or 4 Huffman streams with a jump table); Huffman tree description (weights direct or FSE-compressed);
sequences section (counts, the three modes predefined/RLE/FSE/repeat for literal lengths, offsets, match lengths;
default distributions; backward bit stream); repeat offsets; optional XXH64-based content checksum (4 bytes). Not
needed: dictionaries (a frame with a dictionary id is refused with a plain error). The XXH64 check needs 64-bit
arithmetic: skip it in the first version and say so.

Modules (each under 10,000 characters; ES5 syntax, typed arrays):

| module | exports | holds |
|---|---|---|
| ZSTD_BITS | `Lantern.zstdBits = { BackReader(bytes, start, end), fseTable(bytes, pos, maxSymbol, maxLog) -> {table, log, pos}, fseFromDefault(kind) -> {table, log}, fseRle(symbol) -> {table, log} }` | backward bit reader; FSE table description and decode-table build; the three default distributions |
| ZSTD_HUF | `Lantern.zstdHuf = { readTree(bytes, pos) -> {table, maxBits, pos}, decode(tree, bytes, start, end, streams, out, outPos, count) -> outPos }` | Huffman weights (direct, FSE), table build, 1 and 4 streams |
| ZSTD_SEQ | `Lantern.zstdSeq = { read(bytes, pos, end, st) -> {count, ll, ml, of} }` (`st` keeps the previous tables for repeat mode) | sequences header, code tables (LL, ML, OF baselines and extra bits), sequence decoding |
| ZSTD_FRAME | `Lantern.zstd = { decode(input, sizeHint) -> Uint8Array }` | frames, skippable frames, blocks, literals section header, executing sequences with repeat offsets, several frames in a row, errors that say what is wrong |

**xz** [read: tukaani-project/xz `doc/xz-file-format.txt` v1.2.1, which xz's COPYING (L24) says is public domain]:
stream header `FD 37 7A 58 5A 00` + 2 flag bytes (check type: 0 none, 0x01 CRC32, 0x04 CRC64, 0x0A SHA-256) + CRC32;
blocks (header size byte, flags, optional sizes, filter flags, padding, CRC32); filter 0x21 = LZMA2 with one property
byte (dictionary size: 6 bits, mantissa and exponent, 4 KiB .. 4 GiB); index; stream footer (`59 5A`); stream padding
in multiples of 4; streams may follow each other. **LZMA2 chunks** [read: liblzma `src/liblzma/lzma/lzma2_decoder.c`,
SPDX 0BSD]: control 0x00 = end; 0x01 = uncompressed chunk with dictionary reset; 0x02 = uncompressed, no reset (then
2 bytes big-endian size-1); 0x80-0xFF = LZMA chunk: bits 0-4 are bits 16-20 of (uncompressed size - 1), then 2 bytes
of it, then 2 bytes (compressed size - 1); 0x80-0x9F nothing reset, 0xA0-0xBF state reset, 0xC0-0xDF state reset +
a properties byte, 0xE0-0xFF dictionary reset + state reset + properties; >= 0xE0 or 0x01 is required first. **The
LZMA decoder itself** (range decoder, probabilities, literal coder with lc/lp/pb, state machine of 12 states, match
and rep0-rep3, length decoder, distance slots and align bits): its description is the LZMA SDK's
`lzma-specification.txt`, which is public domain [memory: neither 7-zip.org nor a copy was opened tonight]; liblzma's
`lzma_decoder.c` (0BSD) was fetched [read: header line] but **not read** for the algorithm. Filters other than LZMA2
alone (BCJ, delta) are refused with a plain error: ZIM's writer used plain LZMA2 [memory].

| module | exports | holds |
|---|---|---|
| LZMA_RC | `Lantern.lzmaRc = { Range(bytes, pos), bit(rc, probs, i) -> 0/1, tree(rc, probs, base, bits) -> n, reverse(rc, probs, base, bits) -> n, direct(rc, bits) -> n, Len() -> {probs}, len(rc, lenProbs, posState) -> n }` | the range decoder and its bit-tree helpers, the length decoder |
| LZMA_DEC | `Lantern.lzma = { Decoder() -> {props(byte), resetState(), resetDict(outPos), run(bytes, pos, end, out, outPos, outEnd) -> {pos, outPos}} }` | the LZMA decoder proper, writing into the output buffer that is its dictionary |
| XZ_STREAM | `Lantern.xz = { decode(input, sizeHint) -> Uint8Array, crc32(bytes, start, end) -> uint32 }` | the container, LZMA2 chunks, CRC32 of headers and (check type 1) of the data; CRC64 and SHA-256 data checks skipped and said |

**Licences of code that exists** [read tonight unless marked]: fzstd (MIT: not allowed, needs its notice), Kiwix JS
and javascript-libzim (GPL-3.0: no), libzim (GPL-2.0: no), zstd's reference code (BSD/GPL-2.0: no), **liblzma and
xz-embedded (0BSD)**: 0BSD is Lantern's own second licence, but CLAUDE.md says "take text only from the public domain
or CC0", so porting liblzma/xz-embedded is **Adam's question** (Q1). Until he says yes, both decoders are written from
the specifications, and a worker opens no decoder's source.

## 4. What a browser allows, device by device

- **Every browser**: `<input type=file multiple>` gives `File` objects; `file.slice(a, b).arrayBuffer()` (or
  `FileReader` on older Safari) reads one range without loading the file. A 100 GB file is never read whole: the
  reader reads the header, the pointer entries it needs, and clusters. The choice is **made again each time the page
  opens** [read: web.dev Kiwix PWA case study: with the File API "users must re-pick files every time the app is
  launched"].
- **Desktop Chrome and Edge** (Windows, Mac, Linux): `showDirectoryPicker`; handles kept in IndexedDB survive; at the
  next open `queryPermission` may say "prompt", and `requestPermission` must come from a click [read: SYS_FOLDERS;
  web.dev case study]. Works on a page opened as `file://` as well as served [memory: SYS_FOLDERS is used there today,
  LANTERN_LEAD Job zero, but no test of a ZIM was made].
- **Android Chrome 132+**: `showOpenFilePicker` and `showDirectoryPicker` shipped [read: blink-dev "Intent to Ship:
  File System Access on Android and WebView", M132]; whether a handle kept in IndexedDB is still readable at the next
  open, and how fast a 90 GB file on a USB-C stick or SD card reads, only a phone or tablet can show (the case study
  says reading from microSD through the File API was "painfully slow").
- **Safari, Mac and iPad**: no `showDirectoryPicker`/`showOpenFilePicker` [memory]; file input only. Whether iPadOS
  hands the page the file on the stick in place or **copies it first** (a 90 GB copy would fail), and whether a File
  stays readable for the whole session, is **unknown: only Adam's iPad can show** (Q3). Firefox: file input only
  [memory].
- **The app's browser pane** (Claude desktop): could not reach port 8081 (found 2026-11-05); a reader needs no port,
  but whether the pane lets a page pick files is not known.
- `file://` vs served: `fetch` of the library is not used at all by the reader, so a file page and a served page behave
  alike; IndexedDB on `file://` in Chrome works [memory].

## 5. Search without kiwix-serve

What the engine needs (section 1, and s2-library.md section 1): **exact titles** from `suggest` (a phrase of the
question's words equal to a title, case-folded; these get +15/+6 in the ranking), and **candidates** from `search`
(full-text hits; all are read and ranked). What a reader can do first without Xapian:

1. **Exact title**: binary search on the title listing (v1, else v0 within the content namespace) by UTF-8 bytes. The
   phrase is lower case; titles are not. Try the casings a title has (as given; first letter capital; every word
   capital; all capitals), then scan forward from the lower bound of the first-letter-capital form while the titles
   still start with that prefix case-folded (at most 200 entries), keeping those equal case-folded. Also look the
   path up (spaces as `_`, first letter capital) in the content namespace; a redirect is followed for reading but
   keeps its own title as `value`.
2. **Suggest**: the same range scan, giving up to `count` titles that start with the term case-folded, exact first.
3. **Search of titles' words** (answering `search?`): for each word of the pattern (and each 2-word run), the titles
   that start with it (range scan, at most 60 each), scored by how many of the pattern's words the title holds (whole
   words, case-folded), fewer extra words first; the top `pageLength`. A title that holds a word but does not start
   with it ("2010 Haiti cholera outbreak") is not found: that needs the title index (`X/title/xapian`) or full text.
   `fulltext` is reported false, so the panel says "titles only".

How much that loses: by eye, not a run, about 34-37 of the 40 bench library questions name the answering article's
title among their own words (Kenya, Malaria, Mount Everest, Ohm, Insulin, Scurvy ...). Those that need the text:
"Which metal has the highest electrical conductivity?" (Silver), "Which metal is liquid at room temperature?"
(Mercury), possibly the air-nitrogen and currency questions. **Measured only on Adam's laptop**: set A and set B with
the reader and with kiwix-serve, the `fact` rows side by side (Q4).

**The Xapian reader is a later, separate job** (its own sub-lead plan): read the glass B-tree format (blocks, keys,
the postlist / termlist / docdata tables), the English stemmer (Snowball's "english" algorithm, writable from its
published description), the term prefixes kiwix's indexer uses, BM25 ranking close to Xapian's, and snippets.
Risks: the on-disk format is documented only by Xapian's GPL source (facts may be read, code may not); whether
tags are zlib-compressed (then `DecompressionStream("deflate")` helps) is memory; ranking that differs from
kiwix-serve changes which articles the engine reads; a 90 GB Wikipedia's index is many GB of random reads. Its first
use would be `X/title/xapian` (small, word-anywhere titles), then full text.

## 6. The orders

### Shared contracts (every order's notes point here; fixed now)

C1. **The one line in LIBRARY_ENGINE** (owned by order R6; a hub edit by adding), as the first line of
`LIBRARY_ENGINE_raw(url, ms)`:
`var z = window.Lantern && window.Lantern.libraryLocal; if (z && typeof z.answers === "function" && z.answers(url)) return z.fetchText(url, ms);`
Nothing else in LIBRARY_ENGINE, LIBRARY_PREFETCH, LIBRARY_PANEL or LIBRARY_STARTER changes.

C2. **The address.** `Lantern.libraryLocal.endpoint === "lantern-library:/"` (not http: nothing can fetch it by
mistake). LIBRARY_LOCAL wraps `LIB.defaultEndpoint` as LIBRARY_STARTER does: it returns the reader's endpoint when
the reader has books open **and** the earlier default did not answer (Kiwix first while it answers: it has full
text; Q2). A typed address in `library.endpoint` still wins, as today. After opening or closing books LIBRARY_LOCAL
calls `LIB.detect()`.

C3. **Answers**, as kiwix-serve gives them (compare with `tests/fixtures/kiwix/catalog.xml`, `search_sample.xml`
and tests/library.js L85-118). `fetchText(url, ms)` resolves to a string; a missing book or entry rejects with
`Error("library answered 404")`, a bad address with `Error("library answered 400")`; past `ms` rejects with an Error
whose `name` is `"AbortError"`.
- catalog: Atom `<feed>` with one `<entry>` a book: `<title>` (M/Title, else the id), `<language>` (M/Language),
  `<name>` (M/Name), `<flavour>` (M/Flavour), `<tags>` (M/Tags, with `_ftindex:yes` never set by this version),
  `<articleCount>` (front articles: the v1 listing's length, else content-namespace entries), and
  `<link type="text/html" href="/content/<id>"/>`. **Book id** = the file name without `.zim` / `.zimaa`.
- suggest: a JSON array of `{ "value": title, "label": title, "kind": "path", "path": P }`.
- search: `<rss><channel>` with `<item><title>`, `<link>/content/<id>/P</link>`, `<description>` (the first 200
  characters of nothing: empty in this version), `<book><title>`.
- raw: the entry's bytes decoded as UTF-8, redirects followed (at most 10).
- **P**, a path in answers: the content-namespace path without its namespace, each segment
  `encodeURIComponent`-encoded, `/` kept; raw decodes it. The same P must come back from suggest and search for the
  same article (the engine de-duplicates by book/path).

C4. **Sources**: `source = { name, size, read(offset, length) -> Promise<Uint8Array> }`; offsets are plain numbers
(safe below 2^53); a source made of split parts reads across them.

C5. **Archives**: `Lantern.zim.open(source) -> Promise<archive>`; `archive = { id, source, header, mimeTypes,
newScheme, contentNs ("C" or "A"), titleCount, direntAt(i), findPath(ns, path), titleAt(k), titleLowerBound(ns,
title), content(dirent), metadata(name), hasFulltext }`; `dirent = { index, mime (number; -1 redirect, -2 link target,
-3 deleted), mimeType (string), ns, path, title, cluster, blob, redirect }`. Every method returns a Promise.
`content(dirent)` follows redirects and resolves `{ dirent, mimeType, bytes }`.

C6. **Rules of the classic script for every module** (CLAUDE.md, "Build and gates"): ES5 syntax (no arrow, let,
const, template literal; Promise chains, no async/await in new modules), typed arrays allowed, no quote in a regex
literal, non-ASCII as escapes, every hook feature-detected, each module under 10,000 characters, every module
droppable (the page and every existing test unchanged when it is taken out).

### The stubs (`create`, in this order, the first `after: "LIBRARY_STARTER"`, each after the one before)

| name | depends | exports (stub defines each, does nothing) |
|---|---|---|
| ZSTD_BITS | NONE | `Lantern.zstdBits = { BackReader: function (bytes, start, end) {}, fseTable: function (bytes, pos, maxSymbol, maxLog) { return null; }, fseFromDefault: function (kind) { return null; }, fseRle: function (symbol) { return null; } }` |
| ZSTD_HUF | ZSTD_BITS | `Lantern.zstdHuf = { readTree: function (bytes, pos) { return null; }, decode: function (tree, bytes, start, end, streams, out, outPos, count) { return outPos; } }` |
| ZSTD_SEQ | ZSTD_BITS | `Lantern.zstdSeq = { read: function (bytes, pos, end, st) { return null; } }` |
| ZSTD_FRAME | ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ | `Lantern.zstd = { decode: function (input, sizeHint) { throw new Error("zstd: not built"); } }` |
| LZMA_RC | NONE | `Lantern.lzmaRc = { Range: function (bytes, pos) {}, bit: ..., tree: ..., reverse: ..., direct: ..., Len: ..., len: ... }` (signatures as section 3) |
| LZMA_DEC | LZMA_RC | `Lantern.lzma = { Decoder: function () { return null; } }` |
| XZ_STREAM | LZMA_DEC | `Lantern.xz = { decode: function (input, sizeHint) { throw new Error("xz: not built"); }, crc32: function (bytes, start, end) { return 0; } }` |
| ZIM_SOURCE | NONE | `Lantern.zimSource = { fromFiles: function (files) { return []; }, fromBytes: function (name, bytes) { return null; } }` |
| ZIM_CLUSTER | NONE (zstd and xz through `Lantern.zstd` / `Lantern.xz`, feature-detected) | `Lantern.zimCluster = { open: function (source, header) { return null; } }` -> `{ blob(cluster, blob) -> Promise<Uint8Array>, kind(cluster) -> Promise<{comp, extended}> }` |
| ZIM_ARCHIVE | ZIM_CLUSTER | `Lantern.zim = { open: function (source) { return Promise.reject(new Error("zim: not built")); } }` |
| ZIM_TITLES | ZIM_ARCHIVE | `Lantern.zimTitles = { exact: function (archive, phrase) { return Promise.resolve([]); }, suggest: function (archive, term, count) { return Promise.resolve([]); }, words: function (archive, words, n) { return Promise.resolve([]); } }` |
| LIBRARY_LOCAL | LIBRARY_ENGINE (Lantern.library, feature-detected); the reader modules through their exports | `Lantern.libraryLocal = { endpoint: "lantern-library:/", answers: function (url) { return false; }, fetchText: function (url, ms) { return Promise.reject(new Error("library answered 404")); }, open: function (sources) { return Promise.resolve({ books: [], errors: [] }); }, close: function () {}, books: function () { return []; }, onChange: function (fn) {} }` |
| LIBRARY_LOCAL_FILES | NONE (Lantern.libraryLocal, Lantern.zimSource, Lantern.llm.folders: feature-detected at call time) | `Lantern.libraryFiles = { canFolder: function () { return false; }, pick: function () { return Promise.resolve([]); }, addFolder: function () { return Promise.resolve(""); }, remembered: function () { return Promise.resolve([]); }, gather: function (ask) { return Promise.resolve([]); }, openAll: function (files, ask) { return Promise.resolve(null); } }` |
| LIBRARY_LOCAL_PANEL | NONE (Lantern.aiPanels, Lantern.libraryFiles, Lantern.libraryLocal, Lantern.guide) | none (an aiPanels entry, id "library-files", order 26) |

The `Depends:` lines name only modules that do not lead back (pc_compat checks it); hooks are named below the header.

### Orders

**Wave 1** (eight orders, no `after`):

- **R1 zstd** (Opus). Owns ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME. Goal: `Lantern.zstd.decode` gives exactly the
  bytes zstd compressed, for every frame a zstd encoder writes at any level, with skippable frames skipped and several
  frames joined; refuses a dictionary frame, a reserved block type and a truncated input with an Error that names it;
  never loops on bad input. Written from RFC 8878 / the format document only (section 3). The content checksum is
  not checked (say so in the header). Check: `tests/zstd_decode.js`.
- **R2 xz** (Opus). Owns LZMA_RC, LZMA_DEC, XZ_STREAM. Goal: `Lantern.xz.decode` gives exactly what Python's
  `lzma.compress(format=FORMAT_XZ)` compressed, every preset 0-9 and extreme, check types none/CRC32/CRC64/SHA-256 (data
  check verified for CRC32 only), uncompressed LZMA2 chunks, several streams and stream padding; refuses BCJ/delta
  filters and a bad header CRC32 plainly. Written from the specifications (section 3; Q1 decides whether liblzma may
  be read). Check: `tests/xz_decode.js`.
- **R3 sources** (Sonnet). Owns ZIM_SOURCE. Goal: C4 from `File`/`Blob` (`slice().arrayBuffer()`, else
  `FileReader`) and from bytes; split parts `.zimaa`..`.zimzz` given in any order are sorted and joined (a missing
  part in the run is an error that names it); a block cache (64 KiB blocks, at most 32 MiB, least recently used out)
  so neighbouring small reads cost one file read. Check: `tests/zim_source.js`.
- **R4 archive and clusters** (Opus). Owns ZIM_CLUSTER, ZIM_ARCHIVE. Goal: C5 for major 5 and 6 files, old and new
  namespaces, v1 and v0 title lists, the MIME list, redirects, metadata, uncompressed clusters read blob by blob from
  the file, compressed ones decompressed whole with `Lantern.zstd`/`Lantern.xz` (absent: a plain Error "this file's
  articles are compressed with zstd, which this page cannot read"), extended clusters, a cache of the last 8 decoded
  clusters (at most 64 MiB), dirents cached by index (a few thousand). Never reads a pointer list whole. Check:
  `tests/zim_reader.js` (its compressed parts stand in Node's `zlib.zstdDecompressSync` and a Python-made xz table
  until R1/R2 land; staged with `__foreman.wave`).
- **R5 titles** (Opus; a rule that finds, so a reviewer follows). Owns ZIM_TITLES. Goal: section 5, items 1-3, comparing
  UTF-8 bytes; each method bounded (at most 200 entries scanned per call). Check: `tests/zim_titles.js`.
- **R6 the answerer** (Opus). Owns LIBRARY_LOCAL and C1's line in LIBRARY_ENGINE. Goal: C1-C3; catalog, suggest
  (exact first, then prefix), search (titles' words), raw; `open(sources)` opens each archive, skips one that fails
  and reports why; the wrap of `LIB.defaultEndpoint` per C2. Check: `tests/library_local.js`.
- **R7 test ZIM writer** (Sonnet). Owns `tools/make_test_zims.py` (no module). Goal: writes, with only the Python
  standard library, an **old-format ZIM** (major 5, minor 0, `A`/`M` namespaces, a v0 title list, xz clusters
  compressed with `lzma.compress(format=FORMAT_XZ)`, byte 4), the same with **one extended cluster** (0x10, uint64
  offsets), and that file **split** in three parts; from given HTML files and titles, with a redirect and metadata,
  MD5 checksum. Its check: python-libzim (in a scratch venv, never in the repository) opens each and every entry's
  path, title, redirect, mime and content match the input. The new-format fixtures are made by the lead (below).
- **R8 files** (Sonnet). Owns LIBRARY_LOCAL_FILES. Goal: files given as models are: `pick()` (an `<input type=file
  multiple>` without an accept filter, from a click), `addFolder()` where `showDirectoryPicker` exists (its own
  IndexedDB `lantern-library` / `folders`; never writes `llm-workbench`), `remembered()`, `gather(ask)` (every `*.zim`
  and `*.zim[a-z][a-z]` two levels down in its own folders and in `Lantern.llm.folders.list()` rows that are granted;
  `ask` requests permission, from a click), `openAll(files, ask)` = `Lantern.zimSource.fromFiles` then
  `Lantern.libraryLocal.open`. At page open: when every remembered folder is already granted, open silently, else
  nothing (a tap is needed). Check: `tests/library_files.js` (jsdom, fake handles).

**Wave 2** (`after: R6, R8`: a screen after what it shows):

- **R9 panel** (Sonnet). Owns LIBRARY_LOCAL_PANEL. Goal: an "Offline library on this device" section: "Open library
  files..." (everywhere) and "Add the library folder..." (where folders can be kept), the books open with their
  article counts and "titles only: no full-text search on this device yet", what failed and why, a "Forget folders"
  button; clicks on links that start with `lantern-library:/content/` open the article (its HTML as a Blob URL in a
  new tab, pictures not shown, said); `Lantern.guide.append("ai", ...)` with the steps per device. Check:
  `tests/browser/library_files_e2e.py`.

Reviewers (CLAUDE.md "A new rule is tried by someone who did not write it"): after R5 and after R6 PASS, one each
(Opus), given the goal and the candidate: R5's with titles of its own (case, accents, apostrophes, numbers, very long
and one-letter titles, redirects) against python-libzim's `get_entry_by_title` and a brute-force list; R6's with
addresses of its own against the kiwix-serve shapes. Their inputs go to `tests/fixtures/zim/review_*.json` and stay.

### Acceptance checks the lead writes before anyone starts (and runs once to see them fail)

Fixtures (`tools/make_codec_fixtures.js`, `.py`, by the lead; total under 1 MB in `tests/fixtures/zim/`, `zstd/`, `xz/`):
- **zstd**: Node 22's `zlib.zstdCompressSync` (present in the session's Node v22.23.5 [made: tonight], with
  `ZSTD_c_compressionLevel`, `ZSTD_c_windowLog`, `ZSTD_c_checksumFlag`): text, random bytes (raw blocks), zeros (RLE),
  sizes 0, 1, 1 KiB, 200 KiB, 2 MiB, levels 1, 3, 9, 19, 22; two frames joined; a skippable frame first; the checksum
  flag on. The 2 MiB cases are made at test time (not committed) when `zlib.zstdCompressSync` exists.
- **xz**: Python's `lzma` (present [made]): the same inputs, presets 0, 6, 9, 9|EXTREME, check types 0/1/4/10, two
  streams with padding, a BCJ x86 filter file (must be refused).
- **ZIM, new format**: python-libzim 4.1.0 (`pip download libzim` works from the session: PyPI reachable; installed
  into a scratch venv, never the repository) [made: t.zim]: `tests/fixtures/zim/climate_mini.zim` from
  `tests/fixtures/kiwix/*.html` and tests/library.js's SYN articles (the same titles and book ids, with redirects such
  as "Everest" -> Mount_Everest), zstd clusters; and a copy with every item uncompressed. Their reference:
  `tests/fixtures/zim/*.json` written by python-libzim (every entry: path, title, redirect target, mimetype, sha256 of
  content; title order; metadata; `get_entry_by_title` for each title; its suggestion results for 40 terms).
- download.kiwix.org is not reachable from a session (proxy 403 tonight): **no real Kiwix ZIM** in the checks; the
  first real file is Adam's.

Tests (each with its line in `tests/run_all.js`, and a key in `foreman.probe.js`, area `libraryLocal`):
- `tests/zstd_decode.js` (R1): every fixture decodes byte-for-byte; the refusals throw Errors with those words; a
  2 MiB text decodes in under 400 ms in Node; ends `ALL ZSTD CHECKS PASS`.
- `tests/xz_decode.js` (R2): likewise; ends `ALL XZ CHECKS PASS`.
- `tests/zim_source.js` (R3): reads at random offsets across part boundaries equal the joined bytes; a 100-read run
  over one 64 KiB block reads the file once; a missing `.zimab` is named.
- `tests/zim_reader.js` (R4): every entry of every fixture ZIM equals its JSON; a redirect chain and a loop (the loop
  stops at 10 with an Error); old xz, extended, split (from R7's tool: staged to the last wave); counts of `read()`
  calls stay below a bound per lookup (no pointer list read whole).
- `tests/zim_titles.js` (R5): exact title for every title of the fixture in lower case; prefix suggestions equal a
  brute force over the JSON's title list; titles' words search returns every title that starts with a word.
- `tests/library_local.js` (R6): tests/library.js's scenarios with the stand-in kiwix replaced by the reader over
  `climate_mini.zim` and the SYN book: the same sources for each question that titles answer, the rest listed with
  why; with LIBRARY_LOCAL dropped every library test unchanged; catalog parsed into `state.books` with id, flavour,
  `fulltext: false`; 404, 400 and AbortError as C3; the PREFETCH path (`Lantern.libraryFetch`) answered by the reader
  too.
- `tests/library_files.js` (R8): fake directory handles (two levels, `.zim`, `.zimaa`/`.zimab`, `.gguf` ignored),
  granted and not, `Lantern.llm.folders` present and absent; nothing asked without a click.
- `tests/browser/library_files_e2e.py` (R9): Chromium (the session has Playwright's Chromium in /opt/pw-browsers; no
  WebKit), served and as `file://`: `set_input_files` with `climate_mini.zim`, then `Lantern.library.ready()`, a
  lookup from the panel's search box gives sources, the source link opens the article.
- probe `libraryLocal`: the exports exist; a 60-byte zstd frame and a 70-byte xz stream (inline base64) decode in the
  page; `Lantern.libraryLocal.answers("lantern-library:/suggest?content=x&term=y&count=5") === true`,
  `answers("http://127.0.0.1:8081/suggest?...") === false`. `expect.probeChanges: ["libraryLocal"]`.

Every order's notes name: CLAUDE.md "Build and gates" (rules) and "Evidence"; this plan's sections 1, 3 (or 2), 6;
that the worker runs suites in a scratch copy only; that no library's source code is opened for the decoders (R1, R2,
R4) and libzim is read for facts only.

## 7. The first version, what waits, and what only Adam can show

**The first version** (nine orders, two waves; about 14 new modules, one added line): a person on any browser picks
the `.zim` files (or, on desktop Chrome and Edge and Android Chrome, grants the Lantern folder once), and Lantern's
library answers fact and explanation questions from them **by title**, with no kiwix-serve; Kiwix is still used first
when it answers. Tested in the session with stand-ins only: small ZIMs made by python-libzim and by R7's tool, Node's
zstd and Python's xz as references, jsdom and Chromium. Not tested: a real Wikipedia, a tablet, a Mac, Safari.

**Waits** (later versions, in this order): the Xapian title index (`X/title/xapian`: words anywhere in titles); the
full-text Xapian reader (its own sub-lead, section 5); decoding in a Web Worker (a 2 MB xz cluster may hold the page
for a tenth of a second [memory: typical JS LZMA speed]); XXH64 and MD5 checks (a "check this file" button: MD5 of 90
GB is an hour); pictures in the article view; the GitHub bench with a small ZIM and the reader (the CI has no ZIM
today; a Wikipedia subset ZIM of ~10 MB built by python-libzim in the workflow from openly licensed text would let the
0.8B/2B/4B runs include library questions).

**Only Adam's machines can show**: the reader on his `D:` Wikipedia (open time, a lookup's seconds cold and warm, set A
and B with the reader against kiwix-serve, `summary.libraryTime`); his iPad (does a picked 90 GB file stay readable,
is it copied, how fast); a Mac in Safari and Chrome; an Android tablet; whether the app's browser pane lets a page pick
files. Whether the stick is FAT32 (split files) or exFAT.

**Questions for Adam** (for `agent/QUESTIONS.md`):
- Q1. May decoder code under 0BSD (liblzma, xz-embedded: the xz authors' own decoder) be ported into Lantern? It is
  Lantern's own second licence, but CLAUDE.md asks for public domain or CC0 only. Without it both decoders are written
  from the specifications (slower to get right, not impossible).
- Q2. When both are there, which answers first: kiwix-serve (full-text search, needs the program) or the files (any
  device, titles only for now)? The plan says Kiwix first.
- Q3. Which devices can you try: iPad (model, iPadOS), Android tablet, Mac? And is the Wikipedia on `D:` one `.zim`
  or split parts?
- Q4. Is "titles only" good enough to ship for tablets while the full-text reader is built (perhaps 3 to 6 fewer of
  the 40 library questions answered), or should the reader wait for full text?
- Q5. The Xapian full-text reader is the big piece (perhaps 8 to 12 more orders and a version of its own): build it
  next, or the title index first?

**Risks**, biggest first: (1) **iPad and Safari** may not let a page read a 90 GB file in place, which is the device the
request is about; nothing in a session can show it. (2) **Titles only** loses the questions whose answer sits in an
article the question does not name, and the full-text reader is a large job on a format documented only by GPL source.
(3) **Hand-written decoders**: a wrong zstd or LZMA corner case breaks an article silently on some cluster of a real
file; the fixtures are small, so the first real Wikipedia on Adam's laptop is the true test (compare every article
the bench reads with kiwix-serve's raw answer: a tool for that belongs in R6's check list for Adam's run).
