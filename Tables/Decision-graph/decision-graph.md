[← Back to README](../../README.md)

---

### Decision Graph — Choosing a PPML Framework

Our taxonomy classifies MPC-based PPML frameworks across five design dimensions: **algebraic structure**, **threat model**, **execution phase**, **deployment mode**, and **network setting** (see the [Comprehensive MPC Design table](../Systematization/systematization-mpc.md)). Those dimensions describe protocol properties, but they don't by themselves tell you where to start looking. This page is a heuristic decision graph — a series of high-level questions about your application's requirements that narrows down which region of the taxonomy is relevant, and points at representative frameworks in that region.

This is a **first-stage filter**, not a final answer: once you've narrowed down to a handful of candidates, you still need to check the number of parties, supported training/inference operations, arithmetic domain, model architecture, network topology, hardware availability, implementation maturity, engineering effort, and operational cost — see the [Systematic Overview tables](../Systematization/systematization-mpc.md) and [Theoretical Cost tables](../Theoretical-analysis/theoretical-analysis-dot-product.md) for that level of detail.

---

#### Condensed decision graph

This mirrors the paper's main-body figure ("Condensed decision graph for selecting MPC-based PPML frameworks; a first-stage filter only"). It condenses the main branches of the [full graph below](#at-a-glance): the deployment mode first separates client–server from outsourcing. Latency-critical client–server inference (Finding F5) favours hybrid HE + FSS/GC designs, honest-majority outsourcing reduces to a choice of preprocessing model (Finding F3), and the remaining dishonest-majority cases split on the required security level, where preprocessing cost dominates (Finding F3). See [Findings & Research Gaps](../Findings/findings.md) for the findings.

```mermaid
flowchart TD
    S_ROOT{"Deployment mode?"}
    S_CS{"Client–server:<br/>latency or throughput?"}
    S_OUT{"Outsourcing:<br/>honest majority?"}
    S_LAT["<b>Hybrid HE + FSS/GC</b><br/><i>HE for linear, FSS/GC for non-linear layers</i><br/>e.g., Panther [71], BumbleBee [122]"]
    S_DM{"Dishonest majority:<br/>malicious security?"}
    S_HM{"Function-dependent<br/>preprocessing OK?"}
    S_MAL["<b>MAC-based, dishonest majority</b><br/>e.g., MD-ML [193], MD-SONIC [201];<br/>with dealer: Shark [77]"]
    S_SH["<b>Semi-honest 2PC</b><br/>compute-rich: FSS, e.g., Orca [92];<br/>else SS, e.g., ABY2.0 [138]"]
    S_FDEP["<b>3PC/4PC masked SS</b><br/>e.g., ASTRA [38], SWIFT [102], Tetrad [104]"]
    S_FIND["<b>3PC/4PC replicated SS</b><br/>e.g., ABY3 [132], Falcon [179], Fantastic Four [50]"]

    S_ROOT -->|"C/S"| S_CS
    S_ROOT -->|outsourcing| S_OUT
    S_CS -->|latency| S_LAT
    S_CS -->|throughput| S_DM
    S_OUT -->|yes| S_HM
    S_OUT -->|no| S_DM
    S_HM -->|yes| S_FDEP
    S_HM -->|no| S_FIND
    S_DM -->|yes| S_MAL
    S_DM -->|no| S_SH

    classDef decision fill:#eef4ff,stroke:#4a6fa5,stroke-width:1px;
    classDef leaf fill:#eefaf0,stroke:#3f9142,stroke-width:1px;
    class S_ROOT,S_CS,S_OUT,S_DM,S_HM decision;
    class S_LAT,S_MAL,S_SH,S_FDEP,S_FIND leaf;
```

Leaves of the condensed graph, with linked references:

- **Client–server → latency → Hybrid HE + FSS/GC**: HE for linear, FSS/GC for non-linear layers.
  Panther [71](../../Bibliography/references.md#Panther/DBLP:journals/tifs/FengWSZL25), BumbleBee [122](../../Bibliography/references.md#BumbleBee/DBLP:conf/ndss/LuHGL000WC25)
- **Dishonest majority → malicious security: yes → MAC-based, dishonest majority** (reached from client–server with throughput, or outsourcing without an honest majority).
  MD-ML [193](../../Bibliography/references.md#md-ml/DBLP:conf/uss/YuanYZ0G024), MD-SONIC [201](../../Bibliography/references.md#MD-SONIC/DBLP:journals/tifs/ZhangCDZHLC25); with dealer: Shark [77](../../Bibliography/references.md#Shark/DBLP:conf/sp/GuptaC0K025)
- **Dishonest majority → malicious security: no → Semi-honest 2PC**: compute-rich parties use FSS, otherwise SS.
  FSS: Orca [92](../../Bibliography/references.md#Orca/DBLP:conf/sp/JawalkarGBCGS24); SS: ABY2.0 [138](../../Bibliography/references.md#ABY2/DBLP:conf/uss/Patra0SY21)
- **Outsourcing → honest majority → function-dependent preprocessing OK: yes → 3PC/4PC masked SS**.
  ASTRA [38](../../Bibliography/references.md#astra/DBLP:conf/ccs/ChaudhariCPS19), SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21), Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22)
- **Outsourcing → honest majority → function-dependent preprocessing OK: no → 3PC/4PC replicated SS**.
  ABY3 [132](../../Bibliography/references.md#ABY3/DBLP:conf/ccs/MohasselR18), Falcon [179](../../Bibliography/references.md#Falcon/DBLP:journals/popets/WaghTBKMR21), Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21)

*The condensed graph is a first-stage filter only. The full graph with all branches and candidates follows below.*

---

#### At a glance

This mirrors the paper's Figure ("Heuristic decision graph for narrowing the choice of an MPC-based PPML framework"), using the same questions, the same edge labels, and the same representative (non-exhaustive) frameworks per leaf.

```mermaid
flowchart TD
    ROOT{"Which deployment model best<br/>matches the application?"}
    THROUGHPUT{"Which performance objective<br/>dominates?"}
    HM{"Can the computing parties<br/>assume an honest majority?"}
    HYBRID["Low-latency hybrid protocols<br/><i>HE for linear layers; GC/FSS/SS for non-linearities</i><br/>Panther [71], Jaguar [93], BumbleBee [122], PrivTI [125]"]
    SH{"Is semi-honest security<br/>sufficient?"}
    OFFLINE{"Can the application support<br/>function-dependent preprocessing?"}
    RESTRICTED{"Are the MPC parties<br/>computationally constrained?"}
    MAC["MAC-based protocols<br/><i>Dishonest majority, authenticated shares;<br/>distributed preprocessing;<br/>one-sided malicious security possible</i><br/>MD-ML [193], MD-SONIC [201], SMASH [126], FANNG-MPC [2], Shark [77], Muse [107], SIMC [37], Fusion [60], CRISP [70]"]
    LOWSEC["Online-only or f-independent preprocessing<br/><i>Security varies</i><br/>Falcon [179], Fantastic Four [50], Zhou et al. [206], AdamInPrivate [12], ABY3 [132]"]
    AFR["f-dependent preprocessing<br/><i>Security varies</i><br/>ASTRA [38], BLAZE [139], SWIFT [102], Tetrad [104], Trident [39], FLASH [33], Trio/Quad [83]"]
    DEALER{"Can the protocol rely on a<br/>preprocessing dealer?"}
    FSS["FSS-based protocols<br/><i>Computational overhead, constant-round communication;<br/>dealer-based preprocessing possible</i><br/>Sigma [78], FssNN [186], Matchmaker [91]"]
    COMMODITY["Commodity-based protocols<br/><i>Dealer-based preprocessing</i><br/>Crypten [100], Chameleon [154], SHAFT [95], SecFormer [124]"]
    SS["SS-based protocols<br/><i>Lightweight computation, heavier communication</i><br/>ABY2.0 [138], SecureML [133], MPCFormer [108]"]

    ROOT -->|Client-Server| THROUGHPUT
    ROOT -->|Outsourcing| HM
    THROUGHPUT -->|Low-latency| HYBRID
    THROUGHPUT -->|"High-throughput/Mixed"| SH
    HM -->|No| SH
    HM -->|Yes| OFFLINE
    SH -->|Yes| RESTRICTED
    SH -->|No| MAC
    OFFLINE -->|No| LOWSEC
    OFFLINE -->|Yes| AFR
    RESTRICTED -->|No| FSS
    RESTRICTED -->|Yes| DEALER
    DEALER -->|Yes| COMMODITY
    DEALER -->|No| SS

    classDef decision fill:#eef4ff,stroke:#4a6fa5,stroke-width:1px;
    classDef leaf fill:#eefaf0,stroke:#3f9142,stroke-width:1px;
    class ROOT,THROUGHPUT,HM,SH,OFFLINE,RESTRICTED,DEALER decision;
    class HYBRID,MAC,LOWSEC,AFR,FSS,COMMODITY,SS leaf;
```

*Leaf nodes show representative, non-exhaustive protocol families and frameworks. The final choice must additionally account for the party count, supported ML functionality, arithmetic domain, network and hardware characteristics, and implementation maturity — see below.*

---

#### 1. Which deployment model best matches the application?

- In a **Client-Server** deployment, the client supplies private input and the server provides a model or computational service → continue to [2. Which performance objective dominates?](#2-which-performance-objective-dominates)
- In an **Outsourcing** deployment, multiple computing parties instead jointly evaluate the function over secret-shared inputs → continue to [3. Can the computing parties assume an honest majority?](#3-can-the-computing-parties-assume-an-honest-majority)

---

#### 2. Which performance objective dominates?

- **Low-latency** → **Low-latency hybrid protocols**: HE for linear layers; GC/FSS/SS for non-linearities.
  Panther [71](../../Bibliography/references.md#Panther/DBLP:journals/tifs/FengWSZL25), Jaguar [93](../../Bibliography/references.md#jeong2026jaguar), BumbleBee [122](../../Bibliography/references.md#BumbleBee/DBLP:conf/ndss/LuHGL000WC25), PrivTI [125](../../Bibliography/references.md#luo2026privti)
- **High-throughput/Mixed** → continue to [4. Is semi-honest security sufficient?](#4-is-semi-honest-security-sufficient)

---

#### 3. Can the computing parties assume an honest majority?

- **No** → continue to [4. Is semi-honest security sufficient?](#4-is-semi-honest-security-sufficient)
- **Yes** → continue to [5. Can the application support function-dependent preprocessing?](#5-can-the-application-support-function-dependent-preprocessing)

---

#### 4. Is semi-honest security sufficient?

Reached either from a client–server deployment prioritizing throughput (step 2), or from an outsourcing deployment without an honest majority (step 3).

- **Yes** → continue to [6. Are the MPC parties computationally constrained?](#6-are-the-mpc-parties-computationally-constrained)
- **No** → **MAC-based protocols**: dishonest majority with authenticated shares; distributed preprocessing; one-sided malicious security possible.
  MD-ML [193](../../Bibliography/references.md#md-ml/DBLP:conf/uss/YuanYZ0G024), MD-SONIC [201](../../Bibliography/references.md#MD-SONIC/DBLP:journals/tifs/ZhangCDZHLC25), SMASH [126](../../Bibliography/references.md#lv2026smash), FANNG-MPC [2](../../Bibliography/references.md#Fanng-MPC/DBLP:journals/tches/AarajAGMMPSSSSS25), Shark [77](../../Bibliography/references.md#Shark/DBLP:conf/sp/GuptaC0K025), Muse [107](../../Bibliography/references.md#Muse/DBLP:conf/uss/LehmkuhlMSP21), SIMC [37](../../Bibliography/references.md#Simc/DBLP:conf/uss/Chandran0OS22), Fusion [60](../../Bibliography/references.md#Fusion/DBLP:conf/ndss/Dong0L0TYCH23), CRISP [70](../../Bibliography/references.md#CRISP/DBLP:conf/ndss/FangZG26)

---

#### 5. Can the application support function-dependent preprocessing?

Reached from an outsourcing deployment with an honest majority (step 3).

- **No** → **Online-only or f-independent preprocessing**: security varies.
  Falcon [179](../../Bibliography/references.md#Falcon/DBLP:journals/popets/WaghTBKMR21), Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21), Zhou et al. [206](../../Bibliography/references.md#zhou2026scalable), AdamInPrivate [12](../../Bibliography/references.md#AdamInPrivate/DBLP:journals/popets/AttrapadungHIKM22), ABY3 [132](../../Bibliography/references.md#ABY3/DBLP:conf/ccs/MohasselR18)
- **Yes** → **f-dependent preprocessing**: security varies.
  ASTRA [38](../../Bibliography/references.md#astra/DBLP:conf/ccs/ChaudhariCPS19), BLAZE [139](../../Bibliography/references.md#BLAZE/DBLP:conf/ndss/PatraS20), SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21), Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22), Trident [39](../../Bibliography/references.md#trident/DBLP:conf/ndss/ChaudhariRS20), FLASH [33](../../Bibliography/references.md#Flash/DBLP:journals/popets/ByaliCPS20), Trio/Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25)

---

#### 6. Are the MPC parties computationally constrained?

Reached from the semi-honest branch (step 4).

- **No** → **FSS-based protocols**: computational overhead, constant-round communication; dealer-based preprocessing possible.
  Sigma [78](../../Bibliography/references.md#Sigma/DBLP:journals/popets/GuptaJMCGPS24), FssNN [186](../../Bibliography/references.md#FSSNN/ProvSec24/10.1007/978-981-96-0957-4_8), Matchmaker [91](../../Bibliography/references.md#Matchmaker/cryptoeprint:2025/424)
- **Yes** → continue to [7. Can the protocol rely on a preprocessing dealer?](#7-can-the-protocol-rely-on-a-preprocessing-dealer)

---

#### 7. Can the protocol rely on a preprocessing dealer?

Reached from the computationally-constrained branch (step 6).

- **Yes** → **Commodity-based protocols**: dealer-based preprocessing.
  Crypten [100](../../Bibliography/references.md#Crypten/DBLP:conf/nips/KnottVHSIM21), Chameleon [154](../../Bibliography/references.md#Chameleon/DBLP:conf/ccs/RiaziWTS0K18), SHAFT [95](../../Bibliography/references.md#SHAFT/DBLP:conf/ndss/KeiC25), SecFormer [124](../../Bibliography/references.md#SecFormer/DBLP:conf/acl/LuoZZZMW0X24)
- **No** → **SS-based protocols**: lightweight computation, heavier communication.
  ABY2.0 [138](../../Bibliography/references.md#ABY2/DBLP:conf/uss/Patra0SY21), SecureML [133](../../Bibliography/references.md#SecureML/DBLP:conf/sp/MohasselZ17), MPCFormer [108](../../Bibliography/references.md#MPCFORMER/DBLP:conf/iclr/LiWSGXZ23)

---

### A note on scope

No single procedure can select the right framework for every application — this decision graph is a first-stage filter, and the leaves above show representative, non-exhaustive protocol families. The final choice must still account for the number of parties, the supported ML functionality, the arithmetic domain, network and hardware characteristics, and implementation maturity.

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
