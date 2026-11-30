# Contributing

This repository mirrors the tables, bibliography, and systematization from the paper **"SoK: Connecting the Dots in Privacy-Preserving ML — Systematization of MPC Protocols and Conversions Between Secret Sharing Schemes."** The paper and this repo are edited separately, so they can drift out of sync unless every paper revision is deliberately propagated here. This document is that checklist.

## Syncing a new paper revision

When a framework is added, removed, or re-cited in the paper, work through all of the following — a partial sync is exactly how the tables end up inconsistent with each other:

1. **Bibliography** — add or update the entry in [`Bibliography/references.md`](Bibliography/references.md), using the same citation key, venue, and year the paper's own `.bib` uses. If the paper migrates a citation from a preprint to a published venue, the key usually changes too — update the anchor *and* every table row citing it together, not just one.
2. **Systematization tables** — add a row to every relevant table under [`Tables/Systematization/`](Tables/Systematization/): the comprehensive MPC design table, the overview table for the framework's party count (2PC / 3-4PC / nPC), and the ML-functionality table if applicable.
3. **Theoretical cost tables** — if the paper analyzes concrete costs for this framework, add rows to the relevant table(s) under [`Tables/Theoretical-analysis/`](Tables/Theoretical-analysis/).
4. **Decision Graph** — check [`Tables/Decision-graph/decision-graph.md`](Tables/Decision-graph/decision-graph.md) against `tables/decision-graph.tex`, `figures/decision-graph-short.tex` and `appendix/a3-decision-graph.tex` in the paper's active source folder: does the framework belong in one of the leaf categories there?
5. **Genealogy** — check [`Tables/Genealogy/genealogy.md`](Tables/Genealogy/genealogy.md) against `figures/genealogy.tikz` in the paper's active source folder: does the framework appear as a node there, and does it have any lineage edges to add?
6. **MPC Puzzle** — if the paper's Appendix E (`appendix/a5-mpc-puzzle.tex`), Section 5 (`sections/05-mpc-puzzle.tex`, including Proposition 1 and Finding F10) or the tables `tables/local-conversions.tex`, `secret-sharing-schemes.tex` and `secret-shares-mapping.tex` adds or changes a secret-sharing conversion cost, or adds a new party-count combination, update the matching table in [`Tables/MPC-Puzzle/mpc-puzzle.md`](Tables/MPC-Puzzle/mpc-puzzle.md). This one isn't per-framework, so it only needs a check when the conversion protocols themselves change, not on every new framework.
7. **New table page** — if you're adding an entirely new page under `Tables/` (not just a row to an existing one), add it to the standardized "Related Tables & Navigation" footer table (see Style below) — both in the new file itself, *and* as a row/entry in every other `Tables/*.md` file's footer, so every page keeps linking to every other page. This footer previously drifted into inconsistent, incomplete per-file link lists; keep it as one identical block, adjusted only for relative path depth.
8. **Open a PR** — the "Validate Tables" GitHub Action runs automatically and will catch broken citation anchors and mismatched table column counts before merge.

Use the paper's active source folder only. Older root-level `Sections/`, `Tables/` and `Figures/` folders in the paper repo are legacy copies and are out of date.

## Checking for drift periodically

Even with the checklist above, entries can go stale silently (e.g. a citation key the paper renamed, or a table row nobody remembered to add). Periodically — and especially before a new paper revision is submitted anywhere — it's worth diffing `Bibliography/references.md`'s citation keys against every `\cite{...}` actually used in the paper's live (non-commented) `.tex` files, and flagging anything only on one side.

## AI companion maintenance

The [PPML frameworks paper skill](skills/ppml-frameworks-paper/) is a self-contained snapshot of the manuscript, including searchable tables, source figures, and guidance for framework selection. It does not automatically inherit updates to `Tables/` or `Bibliography/`.

When updating evidence covered by the skill, review its bundled `references/` and `assets/`, especially the three framework CSVs, decision guide, and evidence map. Apply author corrections consistently to both the repository tables and the skill. Keep the skill's section, table, and citation numbers consistent with its own manuscript, and verify that its relative links resolve when the skill folder is used on its own.

## Style

- Follow the existing Markdown table format and citation link style already used throughout `Tables/`: `Name [N](../../Bibliography/references.md#key)`.
- Keep the `[N]` reference numbers consistent with existing entries in `Bibliography/references.md` — they don't need to match the paper's own compiled PDF numbering, only each other.
- Every table file starts with `[← Back to README](../../README.md)` and ends with a "Related Tables & Navigation" section.
- That footer is a single standardized table — same 10 rows, same emoji and labels as the README's own Contents table (🗂️ Notation, 📚 Related Work, 🧭 Decision Graph, ⚙️ Design & Deployment, 🌳 Genealogy, 🤖 ML Support, 🔐 Theoretical Costs, 🧩 MPC Puzzle, 📌 Findings & Gaps, 📖 Bibliography) — identical across every file under `Tables/`, with relative paths adjusted only for how deep the file sits (`Tables/notation.md` is one level shallower than everything else, which lives under `Tables/<Subdir>/`). Copy an existing file's footer verbatim rather than hand-writing a new one, to avoid reintroducing the drift this was built to fix.
