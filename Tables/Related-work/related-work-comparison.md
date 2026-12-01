[← Back to README](../../README.md)

---

### High-level comparison of our SoK with prior SoKs, covering supported techniques, deployment settings, ML tasks, and unique contributions.

Columns are grouped as **Techniques** (MPC, FSS, FHE, Hybrid), **Setting** (C/S, TTP, Outsourcing), and **ML** (Inference, Training). A more detailed comparison, including relevant surveys, is given in the [detailed comparison below](#comparison-of-our-sok-to-related-surveys-and-soks-in-the-domain-of-ppml).

| Reference | Year | MPC | FSS | FHE | Hybrid (MPC/(F)HE) | C/S | TTP | Outsourcing | Inference | Training | Added value |
| --- | ---: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | --- |
| Riazi et al. [152](../../Bibliography/references.md#DBLP:journals/ieeesp/RiaziRK19) | 2019 | ✓ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Overview of attacks on ML |
| Azraoui et al. [13](../../Bibliography/references.md#DBLP:conf/primelife/AzraouiBBCCEMMO19) | 2019 | ✓ | ✗ | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | Limited experimental evaluation |
| Cabrero-Holgueras et al. [34](../../Bibliography/references.md#DBLP:journals/popets/Cabrero-Holgueras21) | 2021 | ✓ | ✗ | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | Bridge between research and industry |
| Ng and Chow [134](../../Bibliography/references.md#DBLP:conf/sp/NgC23) | 2023 | ✓ | ✗ | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | Genealogy |
| Khan et al. [99](../../Bibliography/references.md#DBLP:journals/popets/KhanBNM24) | 2024 | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | ✓ | Experimental evaluation |
| Chen et al. [42](../../Bibliography/references.md#chen2026sokprivate) | 2026 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | Transformer inference benchmarks |
| **This Work** | **2026** | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **Low-level protocol analysis, Conversion protocols, Genealogy** |

---

### Comparison of our SoK to related surveys and SoKs in the domain of PPML.

| Reference                     |     Year | SoK/Survey |  MPC  |  FSS  |  FHE  |  TEE  | Hybrid (MPC/(F)HE) |  C/S  |  TTP  | Outsourcing | Inference | Training | Added value                                            |
| ----------------------------- | -------: | :--------: | :---: | :---: | :---: | :---: | :----: | :---: | :---: | :---------: | :-------: | :------: | ------------------------------------------------------ |
| Riazi et al. [152](../../Bibliography/references.md#DBLP:journals/ieeesp/RiaziRK19)              |     2019 |     SoK    |   ✓   |   ✗   |   ✗   |   ✗   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Overview of attacks on ML                              |
| Tanuwidjaja et al. [169](../../Bibliography/references.md#DBLP:conf/ml4cs/TanuwidjajaCK19)        |     2019 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Intro to PPML methods                                  |
| Azraoui et al. [13](../../Bibliography/references.md#DBLP:conf/primelife/AzraouiBBCCEMMO19)            |     2019 |     SoK    |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Limited evaluation                                     |
| Boulemtafes et al. [23](../../Bibliography/references.md#BOULEMTAFES202021)        |     2020 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✗   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Broad taxonomy overview                                |
| Tanuwidjaja et al. [168](../../Bibliography/references.md#DBLP:journals/access/TanuwidjajaCBK20)        |     2020 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Review for MLaaS settings                              |
| Yang [187](../../Bibliography/references.md#DBLP:conf/ml4cs/Yang20)                      |     2020 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | PPML architecture overview                             |
| Pulido-Gaytan et al. [141](../../Bibliography/references.md#DBLP:conf/carla/Pulido-GaytanTC20)      |     2020 |   Survey   |   ✗   |   ✗   |   ✓   |   ✗   |    ✗   |   ✗   |   ✗   |      ✓      |     ✓     |     ✓    | Challenges in HE-based PPML                            |
| Liu et al. [119](../../Bibliography/references.md#DBLP:journals/access/LiuXWZXYV21)                |     2021 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Attack and defense analysis                            |
| Tiwari et al. [171](../../Bibliography/references.md#KapilSJ21/10.1007/978-981-16-4486-3_3)             |     2021 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Threat–defense mapping                                 |
| Zhang et al. [200](../../Bibliography/references.md#ZhangXW21/9352960)             |     2021 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | MPC benchmarks                                         |
| Pulido-Gaytan et al. [142](../../Bibliography/references.md#DBLP:journals/ppna/Pulido-GaytanTC21)     |     2021 |   Survey   |   ✗   |   ✗   |   ✓   |   ✗   |    ✗   |   ✗   |   ✗   |      ✓      |     ✓     |     ✓    | Extended HE survey                                     |
| Cabrero-Holgueras et al. [34](../../Bibliography/references.md#DBLP:journals/popets/Cabrero-Holgueras21) |     2021 |     SoK    |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Bridging research and industry                         |
| Podschwadt et al. [140](../../Bibliography/references.md#DBLP:journals/access/PodschwadtTHRC22)        |     2022 |   Survey   |   ✗   |   ✗   |   ✓   |   ✗   |    ✗   |   ✗   |   ✗   |      ✓      |     ✓     |     ✓    | HE taxonomy                                            |
| Rechberger et al. [151](../../Bibliography/references.md#DBLP:series/lncs/RechbergerW22)        |     2022 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | End-to-end ML view                                     |
| Kuzniewski et al. [106](../../Bibliography/references.md#kuzniewski2022high)        |     2022 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✗   |   ✗   |   ✓   |      ✓      |     ✓     |     ✗    | Limited benchmarks                                     |
| Ng and Chow [134](../../Bibliography/references.md#DBLP:conf/sp/NgC23)                |     2023 |     SoK    |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Genealogy                                              |
| Mann et al. [129](../../Bibliography/references.md#DBLP:journals/csur/MannWCB24)              |     2024 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | Integrated view                                        |
| Khan et al. [99](../../Bibliography/references.md#DBLP:journals/popets/KhanBNM24)              |     2024 |     SoK    |   ✓   |   ✗   |   ✓   |   ✗   |    ✗   |   ✗   |   ✗   |      ✓      |     ✗     |     ✓    | Experimental evaluation                                |
| Qin et al. [144](../../Bibliography/references.md#DBLP:journals/tkde/QinHFKLC24)               |     2024 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Crypto primitives mapping                              |
| Zhou et al. [207](../../Bibliography/references.md#DBLP:journals/access/ZhouTPAFL24)              |     2024 |   Survey   |   ✓   |   ✗   |   ✗   |   ✗   |    ✗   |   ✓   |   ✗   |      ✓      |     ✓     |     ✓    | MPC-centric taxonomy                                   |
| Allaart et al. [9](../../Bibliography/references.md#DBLP:journals/csur/AllaartABBGHK25)           |     2025 |   Survey   |   ✓   |   ✗   |   ✓   |   ✗   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Distributed DL challenges                              |
| Njungle et al. [135](../../Bibliography/references.md#NjungleJWMSK25/10947759)           |     2025 |   Survey   |   ✓   |   ✗   |   ✓   |   ✓   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Recommendation system                                  |
| Chen et al. [40](../../Bibliography/references.md#CongcongACM25/10.1145/3729234)              |     2025 |   Survey   |   ✓   |   ✓   |   ✗   |   ✗   |    ✓   |   ✓   |   ✓   |      ✓      |     ✓     |     ✓    | Holistic synthesis                                     |
| Chen et al. [42](../../Bibliography/references.md#chen2026sokprivate) | 2026 | SoK | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | Transformer inference benchmarks |
| Ma et al. [127](../../Bibliography/references.md#ma2026crosslayer) | 2026 | Survey | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | LLM inference, hardware co-design |
| **This Work**                 | **2026** |   **SoK**  | **✓** | **✓** | **✗** | **✗** |  **✓** | **✓** | **✓** |    **✓**    |   **✓**   |   **✓**  | **Low-level protocol analysis, Conversion protocols, Genealogy** |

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
