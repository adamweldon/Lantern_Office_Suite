# Lantern 1.25.0 • Assessment and Foreman results

December 18, 2026  |  Based on Lantern 1.24.61  |  Eight orders accepted in one wave

## What Lantern is for

The charter asks whether a person with one copy, modest hardware and no connection can learn a skill, check the explanation, do something useful and teach someone else. That makes the connections between tools especially important. A lesson that is hard to find, a rounding error in a shared budget or a lost draft can break the whole process.

The strongest part of the design is its reuse of the same local material. A lesson can be reached from an app, a calculation, a guide or a search. The working tools let someone apply an idea immediately. This release uses those connections for study, evidence checking and recovery. The optional AI can still help, and the core workflow works without a model.

**The largest remaining gap is evidence coverage.** Of 311 lessons, 42 supply source notes. The other 269 now identify that omission in Study. An existing source note is a starting point for review. This job did not independently verify the lesson claims or add citations. The next content review should prioritize material where a mistake has the greatest consequences.

## Try a complete offline task

1. Press `/` on Home, type **puncture** and press Enter. Open **Fixing a flat tyre**.
2. Choose **Study**, then **Check this lesson**. Read the source status. Insert the note template into an empty note and describe what would change your mind.
3. Add one question and answer in your own words. Save the lesson.
4. In **Flashcards → Saved lessons**, choose **Make deck** to practice. **Save reading pack (.txt)** creates a shareable text copy with available source notes. The personal note and practice answers stay out of the reading pack.
5. Use **Backup** separately for your private copy. Verify the downloaded file before changing browsers or moving the HTML.

## Results

| Measure | Supplied build | This release |
|---|---:|---:|
| Foreman modules | 742 | 755 |
| Apps with a guide | 43 of 48 | 48 of 48 |
| Lessons with a Study editor and source status | 0 | 311 |
| Built-in checks passing | 26 | 32 |
| Targeted calculation cases passing | 39 of 92 | 92 of 92 |
| Targeted sky, map and physics cases passing | 395 of 428 | 428 of 428 |
| Single-file edition, bytes | 8,861,416 | 8,989,507 |

Search covers **909 public entries**. There are 48 apps, 311 lessons, 48 guides, 343 function names, 47 recipes, 23 decks, 40 templates, 18 Compose tasks and 31 Chat commands. Saved lessons also appears as a shortcut. Search excludes personal documents and notes. Functions, commands and templates lead to their host apps. Lessons and guides open directly. Some function entries have a name only.

## What changed in each order

| Order | Modules touched | User-visible result |
|---|---:|---|
| Home | 7 | All apps remain in their original order. Category filters, stars, quick search, keyboard navigation and translated home controls make a large collection easier to use. CSV import handles a leading byte order mark. |
| Discovery | 10 | Full-text lesson and guide search, an exportable directory, five new guides, keyboard support for lesson links and correct quorum arithmetic. |
| Study | 4 | Saved lessons, evidence notes, recall questions, reading packs and clearer feedback about the next review. |
| Answers | 6 | Chat can retrieve numbered local excerpts with links. The review also corrected stale drill scores, unit labels, invalid electrical inputs and undefined percentages. |
| Math | 6 | Improved sums, rounding, conditional totals, variance, remainder handling, low-speed kinetic energy, sky time rounding, coordinate limits and map scales. |
| Office | 12 | Search, sort, duplicate and undo the last deletion in an open library. Pending edits follow the correct document. Fixed signed lists, draft dates, invoice credits, money totals, countdown alarms and invalid conversion inputs. |
| Preservation | 4 | Per-item save status and retry, reviewed restore groups, rollback on failed writes, disabled imported Forge overlays and better handling of presentation pictures. |
| Media | 8 | Editable Photo projects, unsaved-change warnings, validated replacement files and a 12-step PDF redo history. |

Foreman preserved the order and identifiers of all 742 original modules. It added 13 and revised 44, leaving 698 byte-for-byte unchanged. The 63-module engine script is unchanged. The 692 classic modules remain accessible to Forge. All additions are under the 2,500-token guide. The existing 227 oversized modules remain candidates for focused refactoring.

## How the release was checked

- **Foreman** passed its Studio merge and link checks without new findings. The QR rendering matched all 30,276 reference pixels. Foreman's own browser driver skipped Home and Calculator because it could not find a supported executable.
- **Qt WebEngine** independently ran the browser checks on the local files. All 48 apps opened and returned home. Every help guide and lesson opened, 127 lesson links resolved, and the traversal recorded no fetch calls or runtime errors. The phone calculator returned 42 for 6 × 7 and matched the original screenshot. The redesigned home stayed within the planned visual change limits.
- **Office and recovery** passed 167 library, date and productivity checks plus separate typing and asynchronous image tests. A browser round trip restored 11 data groups. Failure tests included blocked storage, a full store, failed writes, failed rollback and retry.
- **Learning and science** passed 71 study checks, 191 checks of practice, physics, engineering and probability, and 1,316 isolated meeting calculator cases. Chat passed 29 checks with simulated model responses. These are targeted test sets, with some overlap.
- **Media** covered layered Photo round trips, malformed files, PDF history, drawing pixels, five synthesized instruments, music metadata, captions and reopening a video project. Text Reader reproduced four test sentences in three fonts. A tightly cropped single line produced partial text. Check OCR results against the original.
- **Packaging** preserved all 44 release file paths and Unix modes. Only the two HTML editions, service worker, readme and changelog changed. The offline file is the same file found inside the ZIP.

These checks cover entry points and selected workflows. They do not establish correctness of every function or lesson. No live model, native installer, GPU workload, physical audio output, video encoding or physical low-memory hardware was tested. The home controls use nine languages. Broader translation coverage varies by tool.

## Moving existing work

Export a private backup from the old copy first. In the new copy, review the groups before restoring. Existing groups start unchecked. Replacing a group replaces all of its contents, including any newer documents. Keep both copies until you have opened your work. A failed restore attempts to undo its writes and warns if recovery is incomplete.

A backup can contain readable private material. Save separate media projects, external files and downloaded resources independently. A layered `.lphoto` file is uncompressed and includes hidden layers. The project reader limits each image to 25 megapixels and stored images and masks together to 64 megapixels. Check the downloaded copy before closing the editor.

## The next iteration

Use the refreshed PCS Foreman workspace for new changes. Its project guide includes a repeatable offline verification command and a browser scene that traverses every app, guide and lesson. The completed work orders and Foreman report are included for reference. The most valuable next tests are a real low-memory device, local-model answers checked against source passages, and an editorial review of unsourced lessons.
