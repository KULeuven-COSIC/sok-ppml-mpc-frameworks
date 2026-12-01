[← Back to README](../../README.md)

---

### Findings and Research Gaps

This page consolidates the findings of the systematization (MPC design, ML functionality, theoretical costs, and the MPC Puzzle) together with the evidence behind each one and the community it primarily concerns. Non-linear layers, built on comparisons, dominate online communication (F8), support for Transformer building blocks (Softmax, GELU, normalization) is growing but still limited, and the choice of security model and functionality definition strongly affects both guarantees and efficiency [159](../../Bibliography/references.md#DBLP:conf/camlis/SantosMUJRSV24).

---

#### Summary of findings

Summary of findings, their supporting evidence, and implications. **D**: protocol designers, **I**: implementers, **P**: practitioners deploying PPML.

| # | Finding | Evidence | Implication | For |
| :-: | --- | --- | --- | :-: |
| F1 | 49 of 78 frameworks target the dishonest-majority setting | [Comprehensive MPC Design](../Systematization/systematization-mpc.md) | Honest-majority 3PC/4PC designs remain under-explored relative to their efficiency headroom | D |
| F2 | 74 of 78 ($\approx 95\%$) frameworks use power-of-two rings | [Comprehensive MPC Design](../Systematization/systematization-mpc.md) | Fields are justified mainly by malicious-security arguments. Ring-based checks are preferred otherwise | D, I |
| F3 | 17 of 19 dealer-assisted frameworks are dishonest-majority | [Comprehensive MPC Design](../Systematization/systematization-mpc.md) | Preprocessing is the bottleneck of dishonest-majority PPML. Secure outsourcing of preprocessing is a first-class problem | D, P |
| F4 | Outsourcing is the dominant deployment mode (55 of 78) | [Comprehensive MPC Design](../Systematization/systematization-mpc.md) | Batching and amortization favour server-side MPC. Client-server remains bound by client availability | P |
| F5 | 40 of 55 outsourcing frameworks target high-throughput networks, 19 of 25 client-server ones target low-latency or mixed networks | [Comprehensive MPC Design](../Systematization/systematization-mpc.md) | Deployment mode and network assumptions are coupled. Protocol choice should follow the expected network | P |
| F6 | Online gains overstate total gains (e.g., $2048\times$ online vs. $1.0\%$ total for a dot product) | [Dot-Product costs](../Theoretical-analysis/theoretical-analysis-dot-product.md) | Report and compare total (offline + online) cost, not online cost alone | D, P |
| F7 | 49 of 59 frameworks (83%) use probabilistic (incl. stochastic) truncation | ML support: [2PC](../Systematization/systematization-ml-2pc.md), [MPC](../Systematization/systematization-ml-mpc.md) | Its leakage and failure probability require explicit functionalities | D, I |
| F8 | ReLU accounts for 76–84% (sigmoid 84–90%) of online communication in a standard three-layer NN | [ReLU costs](../Theoretical-analysis/theoretical-analysis-relu.md), [Sigmoid costs](../Theoretical-analysis/theoretical-analysis-sigmoid.md) | Further linear-layer optimizations have limited impact on online communication. Non-linear layers are the main target | D |
| F9 | Only 2 of 29 Softmax and 3 of 16 normalization implementations are exact | [Softmax](../Theoretical-analysis/theoretical-analysis-softmax.md), [Normalization](../Theoretical-analysis/theoretical-analysis-normalization.md) | Efficiency claims must be read together with the accuracy impact of approximations | D, P |
| F10 | A conversion is local when each target share is derivable from the party's own source shares, and interactive when it needs a share component the party lacks, with preprocessed target randomness ([Proposition 1](../MPC-Puzzle/mpc-puzzle.md#local-conversions-proposition-1)). Moving to a disjoint party set always requires resharing | MPC Puzzle: [3PC conversions](../MPC-Puzzle/mpc-puzzle.md#3-party-3pc), [adding or omitting parties](../MPC-Puzzle/mpc-puzzle.md#adding-or-omitting-parties) | Conversions enable hybrid designs, e.g., $\approx 53\%$ less online communication for ABY2.0 + FSS ReLU, at the cost of a dealer | D, I |

---

#### Research gaps

The gap matrix below cross-tabulates the frameworks in our overview tables by party setting, security model, and supported workloads. Three regions are sparse. First, maliciously secure frameworks that support both Softmax and normalization layers, the building blocks of Transformers, remain rare. Only Pika [177](../../Bibliography/references.md#Pika/DBLP:journals/popets/Wagh22) (honest-majority $(2{+}1)$-PC) in 2PC and AdamInPrivate [12](../../Bibliography/references.md#AdamInPrivate/DBLP:journals/popets/AttrapadungHIKM22) and Mosformer [43](../../Bibliography/references.md#Mosformer/DBLP:journals/iacr/ChengXSFQSZ25) in 3PC support both, and no 4PC or $N$-party framework does. LightShark [196](../../Bibliography/references.md#LightSharkDBLP:journals/iacr/ZengFHL26), Trident [39](../../Bibliography/references.md#trident/DBLP:conf/ndss/ChaudhariRS20), Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22), FANNG-MPC [2](../../Bibliography/references.md#Fanng-MPC/DBLP:journals/tches/AarajAGMMPSSSSS25), and SMASH [126](../../Bibliography/references.md#lv2026smash) provide only the underlying primitives. Second, maliciously secure 2PC training is supported by a single framework, Pika [177](../../Bibliography/references.md#Pika/DBLP:journals/popets/Wagh22), although 2PC is the most studied setting. 2PC is the natural starting point for secure computation and fits the client–server setting, where a client holds the query and a server holds the model. Pika assumes an honest majority among three parties, so no dishonest-majority 2PC framework supports maliciously secure training. Third, honest-majority 3PC has only one semi-honest framework with Softmax and normalization support, despite its efficiency advantage (Finding F1). These cells, rather than further optimizations of well-covered 2PC semi-honest inference, mark the most open directions.

**Gap matrix:** number of frameworks per party setting and security model, and how many support inference, training, and both Softmax and normalization layers (Transformer building blocks). Counts from the overview tables ([2PC](../Systematization/systematization-overview-2pc.md), [3/4PC](../Systematization/systematization-overview-34pc.md), [nPC](../Systematization/systematization-overview-npc.md)) and the ML support tables ([2PC](../Systematization/systematization-ml-2pc.md), [MPC](../Systematization/systematization-ml-mpc.md)). A framework may appear in several rows. **SH**: semi-honest. **Mal.**: malicious, including abort, fairness, robustness, covert, and malicious-client security. Training and Softmax + Norm. count only frameworks with a dedicated protocol for the layer (✓ in the ML support tables), not those that provide only the underlying primitives (◐).

| Setting | Sec. | Total | Inference | Training | Softmax + Norm. |
| --- | --- | --: | --: | --: | --: |
| 2PC | SH | 37 | 36 | 9 | 5 |
|  | Mal. | 9 | 9 | 1 | 1 |
| 3PC | SH | 11 | 10 | 5 | 1 |
|  | Mal. | 12 | 12 | 7 | 2 |
| 4PC | SH | 2 | 2 | 2 | 0 |
|  | Mal. | 6 | 6 | 3 | 0 |
| $N$PC | SH | 4 | 4 | 1 | 0 |
|  | Mal. | 6 | 6 | 1 | 0 |

---

## Related Tables & Navigation

| Topic | Table(s) |
| --- | --- |
| 🗂️ Notation | [Notation & Abbreviations](../notation.md) |
| 📚 Related Work | [Related Work Comparison](../Related-work/related-work-comparison.md) |
| 🧭 Decision Graph | [Decision Graph](../Decision-graph/decision-graph.md) |
| ⚙️ Design & Deployment | [Comprehensive MPC Design](../Systematization/systematization-mpc.md), [2PC](../Systematization/systematization-overview-2pc.md), [3/4PC](../Systematization/systematization-overview-34pc.md), [nPC](../Systematization/systematization-overview-npc.md) |
| 🌳 Genealogy | [Genealogy](../Genealogy/genealogy.md) |
| 🤖 ML Support | [2PC](../Systematization/systematization-ml-2pc.md), [MPC](../Systematization/systematization-ml-mpc.md) |
| 🔐 Theoretical Costs | [Dot-Product](../Theoretical-analysis/theoretical-analysis-dot-product.md), [Truncation](../Theoretical-analysis/theoretical-analysis-truncation.md), [ReLU](../Theoretical-analysis/theoretical-analysis-relu.md), [Softmax](../Theoretical-analysis/theoretical-analysis-softmax.md), [Sigmoid](../Theoretical-analysis/theoretical-analysis-sigmoid.md), [GELU](../Theoretical-analysis/theoretical-analysis-gelu.md), [Normalization](../Theoretical-analysis/theoretical-analysis-normalization.md) |
| 🧩 MPC Puzzle | [MPC Puzzle](../MPC-Puzzle/mpc-puzzle.md) |
| 📌 Findings & Gaps | [Findings & Research Gaps](../Findings/findings.md) |
| 📖 Bibliography | [Bibliography](../../Bibliography/references.md) |

[← Back to README](../../README.md)
