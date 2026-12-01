[← Back to README](../README.md)

---

## List of notation and abbreviations

### Notation

| Symbol | Description |
| :--- | :--- |
| $N$ | Number of parties |
| $t$ | Corruption threshold |
| $\ell$ | Size of the ring $\mathbb{Z}_{2^{\ell}}$ in bits |
| $p$ | Prime modulus of the field $\mathbb{F}_p$ |
| $\ell_x$ | Input magnitude in fixed-point arithmetic |
| $n$ | Vector size, unless mentioned explicitly |
| $\mu / \nu$ | Input/Output bitwidth in mixed computation |
| $f(\cdot)$ | Function |
| $\Lambda$ | Computational security parameter |
| $\kappa$ | Statistical security parameter |
| $s$ | Slack in SPDZ2k [46](../Bibliography/references.md#SPDZ2K/DBLP:conf/crypto/CramerDESX18), chosen such that $s - \log(s+1) \geq \kappa$ |
| $k$, $\sigma$ | Protocol-specific extra bits, as defined in the cited work (see the theoretical cost tables) |
| $\mathsf{CT}$ | Size of an HE ciphertext |
| $\mathsf{a / r / m}$ | additive / replicated / masked secret sharing |
| $\xleftarrow{\$_{i,j}} M$ | Uniform random sampling from a set $M$ from a shared PRNG seed between parties $P_i$ and $P_j$ |

### Abbreviations

| Abbreviation | Definition |
| :--- | :--- |
| Sec. | Security |
| Tech. | Technique |
| Comm. | Communication |
| SH | Semi-honest security |
| HM / DM | Honest / Dishonest Majority |
| A$^C$ / A$^S$ | Malicious client / server |
| A / F / R | Security with Abort / Fairness / Robustness |
| Cov | Covert Security |
| TTP | Trusted Third Party |
| BT | Beaver Triples |
| A-B-G | Arithmetic-Boolean-Garbled |
| PRNG | Pseudo-random number generator |
| O | Outsourcing Model |
| C-S | Client-Server Model |

---

## Related Tables & Navigation

| Topic | Table(s) |
| --- | --- |
| 🗂️ Notation | [Notation & Abbreviations](notation.md) |
| 📚 Related Work | [Related Work Comparison](Related-work/related-work-comparison.md) |
| 🧭 Decision Graph | [Decision Graph](Decision-graph/decision-graph.md) |
| ⚙️ Design & Deployment | [Comprehensive MPC Design](Systematization/systematization-mpc.md), [2PC](Systematization/systematization-overview-2pc.md), [3/4PC](Systematization/systematization-overview-34pc.md), [nPC](Systematization/systematization-overview-npc.md) |
| 🌳 Genealogy | [Genealogy](Genealogy/genealogy.md) |
| 🤖 ML Support | [2PC](Systematization/systematization-ml-2pc.md), [MPC](Systematization/systematization-ml-mpc.md) |
| 🔐 Theoretical Costs | [Dot-Product](Theoretical-analysis/theoretical-analysis-dot-product.md), [Truncation](Theoretical-analysis/theoretical-analysis-truncation.md), [ReLU](Theoretical-analysis/theoretical-analysis-relu.md), [Softmax](Theoretical-analysis/theoretical-analysis-softmax.md), [Sigmoid](Theoretical-analysis/theoretical-analysis-sigmoid.md), [GELU](Theoretical-analysis/theoretical-analysis-gelu.md), [Normalization](Theoretical-analysis/theoretical-analysis-normalization.md) |
| 🧩 MPC Puzzle | [MPC Puzzle](MPC-Puzzle/mpc-puzzle.md) |
| 📌 Findings & Gaps | [Findings & Research Gaps](Findings/findings.md) |
| 📖 Bibliography | [Bibliography](../Bibliography/references.md) |

[← Back to README](../README.md)
