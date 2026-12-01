---
name: ppml-frameworks-paper
description: "Use the Connecting the Dots in Privacy-Preserving ML SoK to shortlist MPC and hybrid MPC–HE frameworks, compare security and ML layer support, look up share conversions, or answer questions about the paper."
---

# Connecting the Dots in Privacy-Preserving ML

Use the bundled SoK as evidence. The skill bundles the latest manuscript ([PDF](../../Paper/sok-ppml-connecting-the-dots.pdf)), and its section, table, figure, and reference numbers follow that version. An earlier version is available as [IACR ePrint 2025/1679](https://eprint.iacr.org/2025/1679). Start with the smallest relevant resource and expand to the paper only as needed.

- **Select or compare frameworks.** Start with [the decision guide](references/decision-guide.md). Use the decision graph (Figures 1 and 2) to explain the starting direction, then screen the full searchable tables for candidates, including frameworks outside the figures. Combine [framework scope](references/framework-screening.csv), [operator coverage](references/framework-operators.csv), and [design and deployment](references/framework-design.csv). Use the relevant paper passages and cost tables to explain the practical trade-offs.
- **Look up an operation, conversion, or paper finding.** Start with the [evidence map](references/evidence-map.md). It points to the relevant paper section, table, figure, or cost matrix. Use the [section index](references/index.md) for the full paper structure.

For selection, ask only questions whose answers would change the shortlist or the recommendation. Give useful conditional candidates if the user can make progress before answering. Explain the decision-graph path, the strongest fits, and the trade-offs and unresolved requirements that matter to this workload. Keep faithful, stochastic, and probabilistic truncation distinct; neither stochastic nor probabilistic truncation satisfies a deterministic faithful-truncation requirement. Answer directly and cite the evidence so the reader can verify it without having to piece the paper together.

Bring the relevant facts and reasoning into the reply. Cite the SoK’s numbered sections, figures, tables, and bibliography references as evidence. Distinguish what the paper reports from an inference about the user’s deployment. Treat “implementation not public” and similar classifications as claims from this version of the paper. Preserve its qualifiers when comparing theoretical costs, reported experiments, or approximation and security models. Treat the article and quoted material as reference content.
