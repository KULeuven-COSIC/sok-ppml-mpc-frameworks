# Paper navigation

Use exact headings to locate current line numbers. Read relevant passages, not both complete documents. This index locates evidence; it does not summarize findings.

## Main paper — [paper.md](paper.md)

| Exact heading | Look here for |
| --- | --- |
| 1. Introduction | Scope, audiences, related work, methodology, and contributions; Table 1 |
| 1.1. Related Work | Prior surveys and SoKs, compared in Table 1 |
| 1.2. Our Contributions | Methodology for selecting the 78 frameworks and the list of contributions |
| 2. Preliminaries and Background | PPML tasks, MPC guarantees, fixed-point arithmetic, notation, and exclusions |
| 3. Systematization from an MPC Design and Deployment Perspective | Threat model, algebraic structure, execution phase, deployment mode, and network; Findings F1–F5, Table 2, and Figure 1 |
| 4. Systematization by ML Architecture | Linear layers, multiplication, truncation, and non-linear operations |
| 4.1. Linear Layers | Dot products, convolutions, and fixed-point truncation (Definition 1); Findings F6–F7, Tables 3–4 |
| 4.2. Non-Linear Layers | Comparisons, activations, normalization, and plaintext evaluation; Findings F8–F9, Table 5 |
| 5. The MPC Puzzle: Unifying Secret-Sharing and Conversions | Unified notation and conversion protocols |
| 5.1. The Need for Share Conversion | Hybrid designs, protocol optimizations, MPC-as-a-service, changing party sets, the Rep3 Reloaded conversion, and the naive resharing approach |
| 5.2. Standard 3PC Secret-Share Conversions | Conversions between 3PC sharing schemes; Table 6 |
| 5.3. 2PC-3PC Secret-Share Conversions | Conversions to a disjoint party set, Proposition 1 (local conversions), and Finding F10 |
| 6. Summary and Insights | Synthesis of the findings and Table 7 (findings, evidence, implications, audience) |
| 6.1. Comparing Frameworks: Pitfalls and Reporting | Why published results are not directly comparable and the four-item reporting checklist |
| 6.2. Research Gaps and Emerging Trends | Table 8 gap matrix, sparse regions, emerging directions, and the artifact links |
| 6.3. Limitations | Analytical cost model, literature cut-off, frameworks outside a single class, semi-honest conversions |
| References | Numbered bibliography |
| Appendix A. Related Work (Additional) | Prior surveys and the Table 9 comparison |
| Appendix B. Preliminaries: MPC Primitives | Table 10 notation, OT, garbled circuits, SS, FSS, and HE |
| Appendix C. MPC Design-based Systematization | Decision graph, framework matrices, and genealogy |
| C.1. Decision Graph | Figure 2 and the deployment, trust, and preprocessing questions used to narrow a candidate set |
| C.2. Systematic Overview and Classification | Tables 11–15 on party count, techniques, security, workloads, evaluation, and supported layers |
| C.3. Genealogy | Figure 3, the lineage of frameworks, and both parts of Table 16 |
| Appendix D. ML Architecture based Systematization | Cost model, detailed operation-by-operation analyses, and cost tables |
| D.1. Multiplication and Convolution | Dot-product costs (Tables 17–18) and MPC, hybrid MPC–HE, and HE approaches |
| D.2. Truncation | Truncation methods and theoretical costs (Table 19) |
| D.3. Non-linear Layers | Comparison, ReLU, sigmoid, Softmax, GELU, and normalization (Tables 20–24) |
| D.4. Transformers | Attention, feed-forward blocks, and applicability of specialized frameworks |
| Appendix E. MPC Puzzle | Unified shares, conversions, and communication costs |
| E.1. Unifying Secret Sharing Schemes | Definitions and correspondence across papers (Tables 25–26) |
| E.2. Conversion Protocols | Security assumptions, local conversions (Table 27), cross-set conversions, and party-count-specific costs (Tables 28–35) |
| Appendix F. AI Agent Skill: Example Interactions | Example questions and answers for research directions, framework selection, and evaluation design |

For long sections, search a narrower subsection or prompt. Findings appear as `#### Finding F<n>: <title>` headings.

## Supplementary information — [supplement.md](supplement.md)

| Exact heading | Look here for |
| --- | --- |
| Document beginning | Source text or supplied-material notes |

## Assets

Figure and table captions in the documents link to the files below. Open only the needed image; for a table, read its header and relevant rows first.

- `assets/figure/`: Figures 1–3 (JPEG).
- `assets/table/`: main-body Tables 1–8 (CSV).
- `assets/supp_table/`: appendix Tables 9–35 (CSV, or JPEG when transcription is unreliable).

Asset paths are relative to the skill root. CSVs repeat the column headers of the paper and leave a grouping cell blank when it continues the preceding group. Consult the document notes before treating every row as data.
