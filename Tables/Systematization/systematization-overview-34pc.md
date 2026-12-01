[← Back to README](../../README.md)

---

### Systematic overview of 3PC and 4PC frameworks. (✓) denotes availability, (◐) partial availability, (✗) unavailability. Abbreviations: **O** = Outsourcing, **C-S** = Client–Server. Additional abbreviations are defined in [Table of Notation](../notation.md).

| Scheme                  | Year |   2   |   3   |  4  |  HE |  OT |  GC |  ZK |  SS | Setting |  Sec.  | Training | Inference | Theoretical | Experimental |
| ----------------------- | ---: | :---: | :---: | :-: | :-: | :-: | :-: | :-: | :-: | :-----: | :----: | :------: | :-------: | :---------: | :----------: |
| ABY3 [132](../../Bibliography/references.md#ABY3/DBLP:conf/ccs/MohasselR18)                | 2018 |   ✗   |   ✓   |  ✗  |  ✗  |  ✓  |  ✓  |  ✗  |  ✓  |    O    |  SH/A  |     ✓    |     ✓     |    ◐ [T4]    |       ✓      |
| SecureNN [178](../../Bibliography/references.md#SecureNN/DBLP:journals/popets/WaghGC19)            | 2018 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |  SH/A  |     ✓    |     ✓     |      ✓      |       ✓      |
| ASTRA [38](../../Bibliography/references.md#astra/DBLP:conf/ccs/ChaudhariCPS19)               | 2019 | ◐ [T2] |   ✓   |  ✗  |  ✗  |  ✓  |  ✓  |  ✗  |  ✓  |    O    | SH/A/F |     ✗    |     ✓     |    ◐ [T4]    |     ◐ [T3]    |
| Cryptflow [105](../../Bibliography/references.md#cryptflow/DBLP:conf/sp/0001RCGR020)           | 2019 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |  SH/A  |     ✗    |     ✓     |      ✓      |       ✓      |
| Shen et al. [162](../../Bibliography/references.md#Efficient3pcNN/DBLP:conf/esorics/ShenCSDF20)         | 2020 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |  C-S/O  |   SH   |     ✗    |     ✓     |      ✗      |     ◐ [T3]    |
| Falcon [179](../../Bibliography/references.md#Falcon/DBLP:journals/popets/WaghTBKMR21)              | 2020 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |  SH/A  |     ✓    |     ✓     |    ◐ [T4]    |       ✓      |
| BLAZE [139](../../Bibliography/references.md#BLAZE/DBLP:conf/ndss/PatraS20)               | 2020 |   ✗   |   ✓   |  ✗  |  ✗  |  ✓  |  ✓  |  ✓  |  ✓  |    O    |    F   |     ✓    |     ✓     |      ✓      |     ◐ [T3]    |
| pMPL [164](../../Bibliography/references.md#pMPL/DBLP:conf/ccs/SongWWTLRWH22)                | 2022 |   ✓   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   SH   |     ✓    |     ✓     |    ◐ [T5]    |       ✓      |
| AdamInPrivate [12](../../Bibliography/references.md#AdamInPrivate/DBLP:journals/popets/AttrapadungHIKM22)       | 2022 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |  SH/A  |     ✓    |     ✓     |      ✓      |     ◐ [T3]    |
| Meteor [61](../../Bibliography/references.md#meteor/DBLP:conf/www/DongCJLW23)             | 2023 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   SH   |     ✗    |     ✓     |    ◐ [T5]    |       ✓      |
| PrivFormer [7](../../Bibliography/references.md#PrivFormer/DBLP:conf/eurosp/AkimotoFAS23)         | 2023 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   SH   |     ✗    |     ✗     |      ✓      |     ◐ [T3]    |
| Trio [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25)               | 2024 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   SH   |     ✗    |     ✓     |    ◐ [T4]    |       ✓      |
| Brüggemann et al. [31](../../Bibliography/references.md#Impostor/DBLP:conf/sp/BruggemannSSSY24) | 2024 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |  ✓  |  C-S/O  |    A   |     ✗    |     ✓     |    ◐ [T4]    |     ◐ [T3]    |
| Mosformer [43](../../Bibliography/references.md#Mosformer/DBLP:journals/iacr/ChengXSFQSZ25) | 2025 |   ✗   |   ✓   |  ✗  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |    A   |     ✗    |     ✓     |      ✓      |       ✓      |
| ECHO [64](../../Bibliography/references.md#duan2026echo) | 2026 | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | O | Cov | ✓ | ✓ | ✗ | ✓ |
| Trident [39](../../Bibliography/references.md#trident/DBLP:conf/ndss/ChaudhariRS20)            | 2019 |   ✗   | ◐ [T2] |  ✓  |  ✗  |  ✓  |  ✓  |  ✗  |  ✓  |    O    |    F   |     ✓    |     ✓     |      ✓      |     ◐ [T3]    |
| PrivPy [109](../../Bibliography/references.md#PrivPy/DBLP:conf/kdd/LiX19)             | 2019 |   ✗   |   ✗   |  ✓  |  ✗  |  ✓  |  ✗  |  ✗  |  ✓  |    O    |   SH   |     ✓    |     ✓     |      ✗      |     ◐ [T3]    |
| FLASH [33](../../Bibliography/references.md#Flash/DBLP:journals/popets/ByaliCPS20)              | 2020 |   ✗   |   ✗   |  ✓  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   A/R  |     ✗    |     ✓     |      ✓      |     ◐ [T3]    |
| SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21)              | 2020 |   ✗   |   ✓   |  ✓  |  ✗  |  ✗  |  ✗  |  ✓  |  ✓  |    O    |    R   |   ◐ [T1]  |     ✓     |      ✓      |     ◐ [T3]    |
| Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21)     | 2021 |   ✗   |   ✓   |  ✓  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |   A/R  |     ✓    |     ✓     |    ◐ [T4]    |     ◐ [T3]    |
| Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22)             | 2021 | ◐ [T2] |   ✗   |  ✓  |  ✗  |  ✓  |  ✓  |  ✗  |  ✓  |    O    |   F/R  |     ✓    |     ✓     |    ◐ [T4]    |     ◐ [T3]    |
| Force [48](../../Bibliography/references.md#Force/DBLP:conf/nordsec/DaiDJLMS23) | 2023 | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | O | SH | ✓ | ✓ | ✗ | ✓ |
| Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25)               | 2024 |   ✗   |   ✗   |  ✓  |  ✗  |  ✗  |  ✗  |  ✗  |  ✓  |    O    |    A   |     ✗    |     ✓     |    ◐ [T4]    |       ✓      |


### Tablenotes
[T1] Training of LinReg and LogReg only.
[T2] Online phase.
[T3] Implementation not public.
[T4] Only primitives (no ML functionalities).
[T5] No costs for offline phase.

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
