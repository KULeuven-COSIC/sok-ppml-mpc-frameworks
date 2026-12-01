# SoK: Connecting the Dots in Privacy-Preserving ML – Systematization of MPC Protocols and Conversions Between Secret Sharing Schemes

**_Abstract_ —Privacy-preserving machine learning (PPML) has become increasingly important due to the need to protect sensitive data during training and inference. Secure multiparty computation (MPC) and homomorphic encryption (HE) have emerged as foundational technologies, enabling secure computation over private data. We provide a systematic overview of 78 MPC frameworks for PPML that introduce new protocols rather than incremental improvements. We compare these frameworks in terms of communication and round complexity, security guarantees, and suitability for small-party settings. Our analysis leads to ten key findings. We observe that most frameworks, including most dealer-assisted frameworks, assume a dishonest majority, making preprocessing a major bottleneck. We also find that reporting only online costs can obscure a substantial part of the overall cost, while non-linear layers account for a large share of online communication. Beyond this comparative analysis, we examine the interoperability of different secret-sharing schemes and characterize when conversions between them can be performed locally. We present conversions among additive, replicated, and masked sharing, and identify a flaw in a previously published conversion. Finally, our gap analysis highlights the limited availability of maliciously secure protocols for Transformer building blocks and 2PC training. This Systematization of Knowledge guides researchers in identifying open problems and practitioners in selecting effective MPC-based frameworks for real-world PPML deployment.**

**_Index Terms_ —Privacy-preserving machine learning, multi-party computation, secret sharing**

## 1. Introduction

The deployment of machine learning (ML) on personal and sensitive data, in domains such as healthcare diagnostics [3], IoT [1], and financial modelling [18], calls for privacy-enhancing technologies (PETs) [113], and data protection regulations increasingly require such safeguards [20], [67]. Secure multiparty computation (MPC) [112], homomorphic encryption (HE) [4], and differential privacy (DP) [57] are the foundational techniques for privacy-preserving machine learning (PPML).

The increasing deployment of ML/AI in data-sensitive sectors has intensified interest in PPML, with MPC- and HE-based approaches receiving particular attention. This is evident from the substantial body of research in the area, with over 125 cryptography-based PPML works published in the last decade and continuing momentum [40]. While several surveys have systematized these works primarily from an ML perspective [9], [99], none examines how to _connect the dots_ between protocols: which low-level components can be reused across frameworks, and how secrets move between the secret-sharing schemes these frameworks use. We systematize 78 MPC frameworks for PPML by communication cost, round complexity, and security guarantees across the ML pipeline. For example, 49 of them assume a dishonest majority, where preprocessing is the main bottleneck (F1, F3), and a $2048\times$ reduction in online communication for a dot product reduces total communication by only $1.0\%$ (F6).

TABLE 1: High-level comparison of our SoK with prior works, covering supported techniques, deployment settings, ML tasks, and unique contributions. A more detailed comparison is provided in Table 9.

[Table 1](../assets/table/table-1.csv)

| Reference | Year | Techniques: MPC | Techniques: FSS | Techniques: FHE | Techniques: Hybrid | Setting: C/S | Setting: TTP | Setting: Outsourcing | ML: Inference | ML: Training | Added value |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Riazi et al. [152] | 2019 | ● | ○ | ○ | ● | ● | ● | ● | ● | ● | Overview of attacks on ML |
| Azraoui et al. [13] | 2019 | ● | ○ | ● | ● | ● | ○ | ● | ● | ● | Limited experimental evaluation |
| Cabrero-Holgueras et al. [34] | 2021 | ● | ○ | ● | ● | ● | ○ | ● | ● | ● | Bridge between research and industry |
| Ng and Chow [134] | 2023 | ● | ○ | ● | ● | ● | ○ | ● | ● | ● | Genealogy |
| Khan et al. [99] | 2024 | ● | ○ | ● | ○ | ○ | ○ | ● | ○ | ● | Experimental evaluation |
| Chen et al. [42] | 2026 | ● | ● | ● | ● | ● | ● | ● | ● | ○ | Transformer inference benchmarks |
| **This Work** | **2026** | ● | ● | ○ | ● | ● | ● | ● | ● | ● | **Low-level protocol analysis, Conversion protocols, Genealogy** |

Given the large volume of works in this domain, we analyze MPC-based approaches for PPML that propose new protocols, rather than those that primarily improve the performance of existing schemes or extend their scope. For in-depth discussion, we restrict our scope to the widely studied two-party (2PC), three-party (3PC), and four-party (4PC) settings with one corruption each. These settings are the standard models for dishonest-majority ($t<N$), honest-majority ($t < N/2$), and super-honest-majority ($t < N/3$) scenarios, representing up to $t$ corruptions among $N$ participating parties. HE-based approaches are discussed where relevant but not covered in depth. For each primitive, we analyze its role in the ML pipeline and its efficiency trade-offs. The frameworks use many different secret-sharing schemes, which limits interoperability, so we unify these schemes and give conversion protocols between them. This SoK addresses three audiences: protocol designers looking for reusable building blocks and open problems, implementers combining protocols across secret-sharing schemes, and practitioners selecting a framework for deployment (D, I, and P in Table 7).

### 1.1. Related Work

Table 1 provides a comparative overview of our work relative to prior SoKs, while a more detailed summary, including relevant surveys, is presented in Table 9 in Appendix A.

**Surveys.** Early surveys [23], [151], [169], [171], [187] outline the stages of PPML and briefly mention MPC, HE, DP, and Trusted Execution Environments (TEEs). Later ones detail cryptographic techniques [9], [144], attacks and defenses [119], or both system stages and security concerns [40], [129], [168]. Others focus on HE [140]–[142] or MPC [200], treat HE as a subclass of MPC [207], or reproduce benchmarks on standard ML models [106], [135], [200]. These surveys stay at a high level: they do not compare protocols by their building blocks or show how these blocks combine in ML workflows.

**SoKs.** SoKs specifically on PPML remain limited relative to the surveys above. Riazi et al. [152] presented one of the earliest, covering training and inference in client-server and outsourcing settings alongside model-level attacks. Azraoui et al. [13] examined the interplay between neural networks and cryptographic techniques with limited experimental evaluation. Cabrero-Holgueras and Pastrana [34] bridged research prototypes and industry deployment, highlighting efficiency, usability, and standardization gaps in open-source PPML libraries. Ng and Chow [134] mapped the genealogy of over 50 frameworks (2016–2022) and re-evaluated several under WAN conditions, but omitted low-level operational details and non-cryptographic approaches. Khan et al. [99] empirically benchmarked open-source HE- and MPC-based training frameworks by runtime, communication, and accuracy, though limited to training and a small set of schemes. Chen et al. [42] systematized 61 frameworks for private Transformer inference and re-benchmarked representative ones under standardized configurations, but cover only inference on Transformer models. Table 1 summarizes how our work differs from each of these along the dimensions introduced above.

### 1.2. Our Contributions

Prior SoKs on PPML focus on high-level frameworks, specific cryptographic primitives, or narrow use cases. We decompose frameworks for both training and inference across MPC and hybrid MPC–HE approaches under diverse trust models, covering linear and non-linear layers, including the Softmax, GELU, and normalization building blocks of Transformers, through 2026, with emphasis on low-level building blocks, interoperability, and deployment considerations.

**Methodology.** We collected candidate works in three steps. First, each author contributed works from their own knowledge base, identified through Google Scholar, ResearchGate, and ResearchRabbit searches as well as previously tracked works of interest. Second, after pooling these into a single list, we checked the references of the collected works and the works citing them to identify missing works. Third, we continuously monitored the IACR ePrint Archive for new works and added relevant ones throughout the study. We included works that propose new MPC protocols or frameworks for PPML, primarily in the 2PC, 3PC, or 4PC settings ($N$-party frameworks are included for comparison), and excluded works that only re-implement, benchmark, or incrementally optimize existing protocols, as well as approaches outside our scope (Section 2). The resulting works were distributed among the authors, who extracted each work's setting, techniques, security model, and protocol costs into the systematization tables. Every entry was subsequently discussed and cross-checked by at least one other author. In total, we systematize 78 frameworks (Table 16, see also Table 11, Table 12, and Table 13).

Our main contributions are summarized as follows:

- **Taxonomy, decision graph, and genealogy:** We systematize the MPC design dimensions (algebraic structure, threat model, execution phase, deployment mode, network) and their security and efficiency trade-offs (F1–F5). A decision graph guides the choice of framework by security, performance, and deployment requirements, and we extend existing genealogies [134] through 2026.

- **Low-level protocol analysis:** We map frameworks to neural-network layers and compare the theoretical communication costs of their operations, from dot products and truncation to ReLU, sigmoid, and the Softmax, GELU, and normalization blocks of Transformers. The comparison exposes the gap between online and total communication, the cost of non-linear layers, and the effect of approximations (F6–F9).

- **Unification and conversions:** Through the _MPC Puzzle_, we unify 2-, 3-, and 4-party secret-sharing schemes and compare conversions between additive, replicated, and masked sharings, within and across party sets, including their communication costs and which parts can move to the offline phase. Proposition 1 characterizes when a conversion is local (F10). Seemingly simple conversions are error-prone: the replicated-to-masked conversion of Rep3 Reloaded [96] makes the mask available only online, which forfeits the preprocessing benefit of masked sharing. We give a conversion that restores it.

- **Findings and research gaps:** We consolidate ten findings with their evidence (Table 7) and identify sparse regions, such as maliciously secure Transformer building blocks and 2PC training (Table 8).

**Organization.** The main body presents the central concepts, design dimensions, and findings. Each section is complemented by an appendix with detailed systematizations and comparisons.

Section 2 introduces preliminaries and background on PPML and MPC, with details on MPC primitives provided in Appendix B. Section 3 presents our systematization from the MPC perspective, focusing on design and deployment aspects such as algebraic structures, threat models, and execution phases, while a comprehensive analysis is presented in Appendix C. Section 4 systematizes existing works according to ML architectures, covering both linear and non-linear layers and their associated computations. A detailed theoretical analysis of the main approaches and their concrete costs for different ML functionalities is provided in Appendix D. Section 5, _The MPC Puzzle_, unifies secret-sharing schemes across 2-, 3-, and 4-party settings and analyzes conversion techniques between them, while the complete set of conversions is presented in Appendix E.1. Section 6 consolidates the findings, discusses pitfalls when comparing frameworks, and identifies research gaps and emerging trends.

## 2. Preliminaries and Background

This section introduces the foundations of privacy-preserving machine learning (PPML), including its goals, the role of secure multiparty computation (MPC), and methods for representing real numbers. We also summarize the notation used throughout the paper and outline our scope of coverage. Further details on MPC primitives are provided in Appendix B.

**Privacy-Preserving Machine Learning.** PPML encompasses two main tasks: private inference and private training. In inference, a user queries a model owner’s private model to obtain predictions, while ensuring confidentiality of both the user’s input and the provider’s model. Private inference typically follows one of two approaches: (i) the _client–server_ model, where the client and model provider interact directly with asymmetric roles, or (ii) _outsourcing_, where a cluster of servers performs computation on secret-shared inputs provided by both parties. In both cases, only the designated recipient learns the output. For training, the setting is analogous: computation may be outsourced to untrusted servers, or data owners may act as the computing parties themselves. Unlike inference, however, the setting is more symmetric, as the goal is for all participants to jointly obtain the trained model.

**Secure Multiparty Computation.** The concept of MPC originates from Yao’s seminal work [189], [190], which introduced the millionaires' problem and a two-party protocol based on garbled circuits that evaluates any Boolean circuit. In general, MPC enables mutually distrusting parties to jointly compute a public function without revealing their private inputs, beyond what can be inferred from the output. MPC provides two main guarantees: _privacy_, ensuring no information is leaked beyond what can be inferred from the output and a party’s own input, and _correctness_, ensuring that all honest parties obtain the correct function output [112]. Against malicious adversaries, protocols are further distinguished by their output guarantee: _security with abort_ allows the adversary to stop the protocol, possibly after learning the output, so honest parties may receive no output. _Fairness_ ensures that either all parties obtain the output or none does. _Robustness_ (guaranteed output delivery) ensures that honest parties always obtain the output. _Asymmetric corruption_ refers to settings in which a designated party (e.g., the client or the server) may be maliciously corrupted while the others are only semi-honest. Since ML is computationally intensive even in plaintext, MPC-based PPML research focuses on narrowing the gap between plaintext and secure computation, often via approximations for MPC-unfriendly operations that aim to minimize resulting accuracy loss.

**Handling Real Numbers.** A key challenge in applying MPC to PPML lies in the mismatch between the algebraic structures supported by MPC and the real numbers used in ML. MPC protocols natively operate over modular arithmetic, either in an $\ell$-bit ring $\mathbb{Z}_{2^{\ell}}$ or a prime field $\mathbb{F}_{p}$, whereas ML computations typically require real-valued operations.

The most widely used approach is _fixed-point arithmetic (FPA)_ [35], [36]. A real number $\tilde{x} \in \mathbb{R}$ is approximated by $x = \lfloor \tilde{x} \cdot 2^k \rfloor \in \mathbb{Z},$ where $k$ denotes the number of precision bits. Since this representation is approximate, the choice of $k$ is critical for accuracy and efficiency. For example, experimental results show that when using $64$-bit rings, at least $16$ precision bits are needed for stable training and inference with deep models such as ResNet-50 [84]. Less commonly, MPC supports _floating-point arithmetic_ [8], [30], [143], which offers higher accuracy than FPA at a significant performance cost.

**Notation.** For clarity and consistency, all notation and abbreviations used in the paper are summarized in Table 10 in Appendix B.

**Exclusions.** Our study focuses exclusively on MPC-based PPML protocols. Other privacy-preserving approaches such as Trusted Execution Environments (TEEs), pure homomorphic encryption (HE), and functional encryption are outside our scope. Note that MPC ensures privacy only from inputs to outputs of the computation, whereas in ML stronger threats exist, such as inference attacks that treat PPML services as black boxes. Addressing these requires complementary techniques like differential privacy (DP). Finally, while we cover PPML on deep neural networks, including Transformers, private ML based on Federated Learning (FL) represents a distinct line of work, which we leave to future systematization.

## 3. Systematization from an MPC Design and Deployment Perspective

We systematize MPC-based PPML works along key facets of MPC that shape the properties of the resulting protocols. Specifically, we consider the following dimensions: algebraic structure, threat model, execution phase, deployment mode, and network, each introducing distinct efficiency trade-offs. Table 2 summarizes these dimensions, with further details presented in Appendix C.

### 3.1. Threat Model

A central dimension in MPC is the threat model, which specifies the nature and extent of adversarial corruption. PPML protocols mainly target either semi-honest (passive) adversaries, where corrupted parties follow the protocol but try to infer extra information, or malicious (active) adversaries, where they may arbitrarily deviate. While semi-honest security yields far more efficient protocols [133], [138], [150], achieving malicious security incurs significant overhead [102], [132], [179], [193], [201], which becomes prohibitive for large networks such as deep NNs. Another line of work studies _asymmetric corruption_, motivated by practical deployments, where some parties may be corrupted maliciously while others only semi-honestly. In the 2PC client–server setting, works such as [37], [70], [107], [183] considered a malicious client, while [60] considered a malicious server. DEtI [31] extended this notion to 3PC, allowing one of the three parties to be maliciously corrupted.

With respect to the extent of corruption, early PPML works primarily focused on the 2PC setting under dishonest-majority assumptions ($t < N$, with at most $t$ corruptions among $N$ parties) and semi-honest security [133], [138], [150]. Even in this setting, protocols required expensive public-key primitives such as oblivious transfer [148]–[150] or homomorphic encryption [71], [87], [89], [111], [204] to support operations such as matrix multiplications. Malicious security in 2PC incurs even higher computational and communication costs [2], [193], [201]. Function Secret Sharing (FSS) [25] based protocols later emerged in this setting to reduce communication at the expense of heavier computation, often relying on a trusted dealer to prepare and distribute FSS keys [77]–[79], [92], [158].

To improve performance, subsequent works explored the 3PC setting under honest-majority assumptions ($t < N/2$) and the 4PC setting in super honest-majority ($t < N/3$). Semi-honest 3PC protocols [38], [132], [178] achieve high efficiency, but malicious security incurs significant overhead due to consistency checks, cut-and-choose, and distributed zero-knowledge proofs [102], [139], [179]. In contrast, 4PC protocols benefit from an additional honest party, which reduces these expensive computations and enables more efficient maliciously secure PPML [33], [39], [50], [84], [104].

#### Finding F1: Adversarial Trade-offs

Choosing the number of parties and security model directly impacts efficiency: honest-majority settings reduce cryptographic overhead, while stronger malicious guarantees increase computation and communication. Adding non-colluding parties (2PC to 3PC/4PC) can yield efficiency gains comparable to, or larger than, relaxing malicious to semi-honest security _within_ a fixed party count. A systematic quantification of this gap remains open. Yet, our observations showcase 63% of the frameworks (49 of the 78 in Table 16) are proposed in the dishonest-majority setting. This dominance suggests there remains substantial room for the community to adopt 3PC/4PC honest-majority settings, despite the added practical burden of assuming multiple non-colluding parties.

### 3.2. Algebraic Structure

Most PPML frameworks operate over rings, typically $\mathbb{Z}_{2^{\ell}}$, due to efficient hardware support and fast modular arithmetic, which matter for large deep learning circuits [51]. For MPC non-friendly operations, such as comparisons, protocols often switch to the Boolean domain $(\mathbb{Z}_{2})$ (see Section 4.2) and revert to $\mathbb{Z}_{2^{\ell}}$ for the rest [132], [138]. For malicious security, some works use extended rings [46], [50], while others adopt fields $(\mathbb{F}_{p})$ for stronger algebraic guarantees at a performance cost [12], [37], [107], [183]. Hybrid MPC–HE approaches combine fields for HE-based linear layers with rings for MPC-based non-linear layers [71], [89], [122].

#### Finding F2: Rings vs. Fields

Rings ($\mathbb{Z}_{2^{\ell}}$) map onto native CPU word sizes, avoiding the modular-reduction cost that prime fields ($\mathbb{F}_{p}$) pay on every operation, which is consistent with our finding that 74 of the 78 ($\approx95\%$) systematized frameworks in Table 16 use power-of-two rings. Fields remain attractive when a protocol needs a clean algebraic argument for statistical security. Extended rings (e.g., SPDZ$_{2^k}$ [46]) recover this guarantee for malicious security at the cost of larger shares ($k+s$ bits for statistical security $s$), whereas honest-majority protocols can often avoid them using replication-based checks.

### 3.3. Execution Phase

PPML protocols differ in how they split computation between offline (input-independent) and online (input-dependent) phases, introducing trade-offs in latency, communication, and deployment complexity. Online-only protocols [89], [122], [132], [137], [148], [149] require no setup and execute entirely at runtime, making them suitable for streaming inference, where inputs arrive sequentially and there is no opportunity for preprocessing, or client-server scenarios where preprocessing is infeasible. Their main drawback is higher communication and computation cost during online inference.

Preprocessing-based protocols offload costly cryptographic operations to an offline phase, enabling a lightweight and fast online phase. Preprocessing can be function-independent [50], [80], [94], [111], [115], [133], [150], [179], [193], [201], where generated randomness or masks can be reused across computations, or function-dependent [31], [33], [38], [83], [102], [138], [139], where the preprocessed material is tailored to a specific circuit or model. Function-independent preprocessing is flexible and reusable, while function-dependent preprocessing yields faster online execution albeit being circuit-specific. For larger circuits with partially unknown components, function-dependent preprocessing can be used by combining it with secret-sharing conversions (see Section 5). The offline phase is sometimes outsourced to a semi-trusted third party (a.k.a. dealer-based or commodity-based setup), e.g., [78], [79], [91], [92], [117], [118], [158] or to multiple independent parties for distributed execution [2].

#### Finding F3: Stream or Precompute?

PPML protocols trade off flexibility and setup: online-only maximizes adaptability, while preprocessing reduces online cost at the expense of setup. This trade-off is particularly pronounced in dishonest-majority settings, which account for 17 of the 19 dealer-assisted frameworks in our taxonomy. The exceptions, Pika [177] and Cavern [120], are honest-majority $(2{+}1)$-PC (Table 16). This indicates that the preprocessing overhead in dishonest-majority protocols remains a major bottleneck and should be treated as a primary design concern rather than a secondary implementation detail. More broadly, it motivates further research into secure outsourcing models for preprocessing.

### 3.4. Deployment Mode

Client-server protocols, typical in 2PC settings, are ideal for interactive inference where both parties (e.g., user and model provider) are online with their inputs in the clear [16], [77], [78], [80], [81], [117], [147], [150]. They are asymmetric: the server handles most computation while the client remains lightweight. This mode is easy to deploy but limits delegation and asynchronous execution. Extensions include 3PC client-server protocols [31] and hybrid MPC–HE variants (e.g., [89], [94], [111], [122], [131], full list in Table 16), where the client performs more computation. In contrast, outsourcing protocols enable delegation, allowing data and model owners to remain offline while distributing encrypted or secret-shared inputs to untrusted compute parties (e.g., cloud servers) [38], [39], [50], [61], [83], [95], [102], [104], [118], [132], [133], [178]. This mode supports asynchronous execution, multi-client batching, and suits large-scale, audit-driven environments.

#### Finding F4: Deployment Flexibility

The client-server setting keeps the data owner in the loop for every round, which bounds latency but makes their local network and availability the bottleneck. In contrast, outsourcing decouples the MPC execution from the data owner, enabling computation to be scheduled, batched, and amortized across server-side infrastructure. This explains why outsourcing is the dominant mode in the systematization, considered in 71% of all analyzed frameworks (55 of 78 in Table 16). 25 frameworks support client-server, and some support both modes.

### 3.5. Network

Bandwidth and latency strongly influence performance: high-throughput protocols maximize the number of inferences per unit time through batching, whereas low-latency protocols minimize the time of a single inference. High-throughput protocols [39], [50], [104], [138], [139] aim to process multiple inputs concurrently, making them suitable for batch inference or offline training, over high-bandwidth links. These protocols typically use secret sharing and rely on preprocessing and batching to amortize communication. In contrast, low-latency protocols are designed for real-time inference, where individual predictions must complete quickly. These are better suited for interactive or client-server settings, such as mobile deployments or WAN scenarios. They often rely on garbled circuits [16], [44], [115], [157], FSS [77]–[79], [92], [158], [177], [186], or HE [37], [94], [107], [131], [183]. Some protocols adopt a hybrid approach for performance, using high-throughput methods for majority of the computation and low-latency techniques for other components, often preprocessing [89], [91], [150], [204].

#### Finding F5: Network Matters

$72\%$ (40 of 55) of the outsourcing-model frameworks we systematize explicitly target high-throughput networks, versus $76\%$ (19 of 25) of client-server frameworks targeting low-latency or mixed networks (Table 16). This distribution indicates a close association between deployment model and network assumptions. Outsourcing-based designs typically rely on asynchronous, batch-oriented execution, so their setup costs pay off only when sufficiently large workloads can amortize them over high-bandwidth links. By contrast, interactive client–server protocols depend primarily on low per-round latency to maintain efficient online execution.

TABLE 2: Categorization of PPML frameworks by MPC design. Selected works are shown; a complete categorization is presented in Table 16. Notation in Table 10. #: count in Table 16. Categories may overlap.

[Table 2](../assets/table/table-2.csv)

| Dimension | Method | Variant | Frameworks | # |
| --- | --- | --- | --- | --- |
| Threat Model | DM | SH | [76], [87], [95], [111], [188], [191] | 38 |
|  |  | A | [77], [193], [201] | 6 |
|  |  | A$^C$ | [37], [70], [107], [183] | 4 |
|  |  | A$^S$ | [60] | 1 |
|  | HM | SH | [7], [15], [62], [83], [114], [175] | 13 |
|  |  | A/F/R | [12], [38], [132], [139], [177], [179], [202] | 15 |
|  |  | Cov | [64] | 1 |
|  | Super HM | SH | [48], [109] | 2 |
|  |  | A/F/R | [33], [39], [50], [83], [102], [104] | 7 |
| Algebraic Structure | $\mathbb{Z}_{2^{\ell}}$ |  | [43], [59], [78], [80], [92], [158] | 22 |
|  | $\mathbb{Z}_{2^{\ell}}$ and $\mathbb{Z}_{2}$ |  | [50], [102], [104], [132], [133], [138], [204] | 42 |
|  | $\mathbb{Z}_{2^{\ell}}$ and $\mathbb{F}_{p}$ |  | [61], [105], [178], [179] | 6 |
|  | $\mathbb{Z}_{2}$ and $\mathbb{F}_{p}$ |  | [37], [107], [183] | 3 |
|  | $\mathbb{F}_{p}$ |  | [12], [114], [192] | 3 |
|  | $\mathbb{Z}_{2}$ |  | [157] | 1 |
| Execution Phase | Online-only |  | [89], [122], [137], [148]–[150] | 17 |
|  | Pre-processing | $f$-dependent | [31], [33], [38], [70], [83], [102], [111], [138], [139] | 25 |
|  |  | $f$-independent | [48], [50], [94], [115], [131]–[133], [179], [201] | 20 |
|  | Dealer | TTP | [78], [92], [117], [118], [158], [177] | 18 |
|  |  | Distributed | [2] | 1 |
| Deployment Mode | Outsourcing |  | [38], [39], [50], [61], [83], [95], [102], [104], [118], [132], [133], [178] | 55 |
|  | Client-Server |  | [80], [81], [89], [107], [117], [131] | 25 |
| Network | High Throughput |  | [39], [50], [104], [138], [139] | 43 |
|  | Low Latency |  | [77]–[79], [92], [115], [157], [158], [177], [186] | 21 |
|  | Mixed |  | [89], [91], [150], [204] | 15 |

Based on our research, Appendix C.1 presents a heuristic guide, derived from Findings F3 and F5, for selecting a suitable framework for a given application, structured as the decision graph in Figure 2. Figure 1 condenses its main branches: the deployment mode first separates client–server from outsourcing. Latency-critical client–server inference (F5) favours hybrid HE + FSS/GC designs (Appendix C.1), honest-majority outsourcing reduces to a choice of preprocessing model (F3), and the remaining dishonest-majority cases split on the required security level, where preprocessing cost dominates (F3).

[Figure 1](../assets/figure/figure-1.jpg)

Figure 1: Condensed decision graph for selecting MPC-based PPML frameworks; a first-stage filter only. The full graph with all branches and candidates is given in Figure 2 (Appendix C.1).

## 4. Systematization by ML Architecture

The architecture of neural networks (NNs), including modern designs such as Transformers (see Appendix D.4), can be broadly divided into two categories: _linear layers_ and _non-linear layers_. In this section, we analyze how PPML frameworks handle these layers, with further details, together with concrete communication and round complexity costs, provided in Appendix D.

### 4.1. Linear Layers

A linear layer in ML computes an affine transformation of the form $\vec{y} = \mathbf{W} \cdot \vec{x} + \vec{b}$, where $\mathbf{W}$ is a learned weight matrix, $\vec{b}$ is a bias vector, and $\vec{x}$ is the input [133]. Convolutional layers can be expressed in the same form, with $\mathbf{W}$ representing local filters applied across spatial dimensions [165], [178].

Linear layers mainly involve multiplications, commonly dot products, matrix multiplications, or convolutions, and are typically followed by a truncation primitive under fixed-point arithmetic.

#### 4.1.1. Dot Product (Scalar Product)

For two $n$-length vectors $\vec{x}, \vec{y} \in \mathbb{Z}_{2^{\ell}}^n$, the dot product (or scalar product) is defined as

$$
z = \vec{x}^T \cdot \vec{y} = \sum_{i=1}^{n} {x}_{i} \cdot {y}_{i}.
$$

We group protocols into online-only, preprocessing-based, and dealer/helper-assisted approaches. Concrete costs of protocols for dot-product are presented in Table 17 and Table 18.

**Online-only.** In the 2PC client-server setting, most online-only dot-product protocols rely on homomorphic encryption (HE), where the client sends encrypted inputs and the server performs computations on ciphertexts [21], [80], [89], [94], [111], [115], [122], [137], [150]. Communication cost is dominated by the large size of HE ciphertexts, and for efficiency, the server often assumes access to the model in the clear. In contrast, 3PC and 4PC protocols exploit replicated secret sharing: each party locally computes all $n$ partial products ${x}_{i} \cdot {y}_{i}$, then aggregates results in a single communication step, making the communication cost independent of the vector length [12], [49], [50], [62], [83], [132], [179].

To achieve malicious security, Boyle et al. [28] augmented a semi-honest 3PC protocol with zero-knowledge proofs (ZK). While this adds computational overhead, the amortized communication remains the same as in the semi-honest setting, and later works used this idea for offline phases to further optimize online efficiency [102], [139].

**Preprocessing/Offline-based.** In this setting, parties first execute an input-independent preprocessing phase to generate correlated randomness, which is later consumed during the input-dependent online phase. In 2PC, the standard primitive is the Beaver triple (BT) [19] $(a, b, a \cdot b)$, typically produced via OT- or HE-based methods. It gives an online communication cost of $2n$ public reconstructions [90], [133]. Client–server frameworks similarly pre-compute dot product layers using HE [17], [71], [131], [170], [199], [204]. ABY2.0 [138] utilized function-dependent preprocessing, enabling online communication that is independent of vector length.

In 3PC, preprocessing is often used to strengthen malicious security by generating random multiplication triples for verifying online computations [132], [179]. Other works push parts of the computation to the offline phase through function-dependent preprocessing, improving online efficiency and in some cases reducing the number of active parties [38], [102], [139]. Similar strategies have also been explored in 4PC protocols [33], [39], [83], [104].

**Dealer/Helper-assisted.** In this model, sometimes referred to as _commodity-based MPC_, an external dealer provides correlated randomness, most commonly Beaver triples [117], [118]. In FSS-based protocols, the dealer is instead responsible for generating and distributing the FSS keys, e.g., [78], [79], [81], [92], [158]. The full list of 19 dealer-assisted frameworks is in Table 16. Some works retain the dealer as a semi-honest helper even during the online phase to further reduce communication [208], [209]. FANNG-MPC [2] distributes this role across a set of dealers that collaboratively perform the precomputation.

#### Finding F6: Online vs. Total Communication

Improvements in online communication do not necessarily translate into comparable reductions in total communication. For instance, for a dot product with $n=1024$, $\ell=64$, and $\Lambda=128$, ABY2.0-based vector-independent dot-product reduces online communication by $2048\times$ compared to BT-based approaches such as SecureML [133], while total communication decreases by only 1.0% when including preprocessing. Thus, online-only comparisons can significantly overstate the overall communication savings.

TABLE 3: Categorization of frameworks based on their approach to linear layers evaluation.

[Table 3](../assets/table/table-3.csv)

| Category | Technique | Works |
| --- | --- | --- |
| Online-only | SS | [48], [49], [61], [62], [109], [132], [179] |
|  | HE | [60], [80], [89], [94], [111], [115], [122], [137] |
| Preprocessing / Offline-based | BT-based | [133], [148], [149] |
|  | HE | [87], [131], [150], [170], [204] |
|  | SS | [33], [38], [39], [49], [50], [83], [102], [104], [132], [138], [139], [179] |
| Dealer/Helper assisted | Dealer | [78], [79], [92], [117], [118], [158], [177] |
|  | Helper | [105], [154], [175], [178], [208], [209] |

#### 4.1.2. Matrix Multiplication and Convolution

Matrix multiplication and convolutions can both be represented as structured collections of dot products. We distinguish purely MPC-based and hybrid MPC–HE solutions.

**MPC-based Solutions.** SecureML [133] introduced one of the first optimizations in this area by extending Beaver triples (BT) to matrices in 2PC setting, so that matrices are multiplied directly, which improves efficiency. This idea of matrix triples has since been widely adopted in SS-based protocols in 3PC and 4PC settings [50], [84], [104], [132].

In the FSS-based domain, Boyle et al. [27] proposed an efficient BT-style matrix multiplication protocol, later incorporated into works such as LLAMA [79], Orca [92], and SIGMA [78]. These protocols achieve low online communication at the cost of a heavy FSS key setup, often relying on a trusted dealer for key distribution.

For convolutions, the standard approach is to reduce them to instances of matrix multiplication [165]. This reduction is widely adopted in MPC-based PPML frameworks, as it simplifies the design and reuses existing secure matrix multiplication protocols. In the preprocessing model, some works further optimize this by extending matrix triples to convolution triples, which reduces online communication [2], [41], [156].

**Hybrid MPC–HE Solutions.** In this line of work, matrix multiplications and convolutions are performed using HE, either in the preprocessing phase to support MPC-based online computation or directly in the online phase as part of a mixed circuit. In the preprocessing setting, Chen et al. [41] extended SecureML’s matrix triple approach to the malicious setting, while Rivinius et al. [156] integrated convolutions into Overdrive [97], the first actively secure MPC protocol with direct convolution support.

Efficient HE usage requires encoding tensor operations into polynomial arithmetic, mainly through two approaches: _SIMD (slot-based)_ encoding, which packs multiple elements into ciphertext slots to enable parallel multiplications and slot-rotations [17], [21], [94], [115], [131], [199], [204], and _coefficient encoding_, which embeds inputs and weights directly into polynomial coefficients, often using row- or column-major layouts [80], [85], [89], [122]. Recent works such as Nimbus [111] and Sphinx [170] combine both strategies to balance rotation costs and layout efficiency.

Table 4 summarizes the methods for convolutions, with further details in Appendix D.1.3.

TABLE 4: Categorization of encoding strategies and techniques used for evaluating convolutions.

[Table 4](../assets/table/table-4.csv)

| Technique | Method | Frameworks |
| --- | --- | --- |
| MPC | Matrix multiplication | [50], [102], [132], [138], [178], [179] |
|  | Convolution triples | [2], [41], [156] |
| HE | SIMD encoding | [17], [21], [94], [115], [131], [199], [204] |
|  | Coefficient encoding | [80], [89], [122], [137] |
|  | Hybrid | [111], [170] |

In short, _SIMD encodings_ preserve layer-wise data layout but incur extra rotations and multiplications, while _coefficient encodings_ minimize rotations and per-layer cost, ideal for hybrid MPC–HE pipelines.

#### 4.1.3. Truncation

Most PPML frameworks use Fixed-Point Arithmetic (FPA) to represent real numbers. Since the precision effectively doubles after each multiplication, it is necessary to perform _truncation_ to restore the original precision for subsequent computations. Formally, over an arithmetic ring $\mathbb{Z}_{2^{\ell}}$, truncation for $k$-bit FPA precision corresponds to division by $2^k$, or equivalently, an arithmetic right shift by $k$ bits, as defined in Definition 1.

**Definition 1 (Truncation).** Let $x \in \mathbb{Z}$, and write $x$ as $x=x_1 2^k + x_2$, with $x_2 \in [0,2^k)$. The truncation of $x$ by $k$ bits is defined as $\lfloor x \rfloor = x_1$.

Since a comprehensive SoK on truncation in the context of PPML is already available in Harth-Kitzerow et al. [82], we include only a brief description for completeness and refer the reader to Appendix D.2 and [82] for more details.

Truncation protocols fall into three classes. _Faithful_ truncation [66], [78], [150] computes $\lfloor x \rfloor$ exactly but is expensive, and small errors rarely affect accuracy in large networks [89]. _Stochastic_ truncation outputs $x_1+c$ with $\Pr[c=1]=x_2/2^k$, a randomized rounding that is part of the intended functionality. It is realized via mixed circuits [49], [50], OT [76], [89], or FSS [92]. _Probabilistic_ truncation additionally incurs a large wrap-around error with probability at most $2^{{\ell_x}+1-\ell}$. It was introduced non-interactively in 2PC by SecureML [133] and extended to 3PC/4PC [39], [102], [104], [132], [195], it is the cheapest option. Its leakage was identified by Li et al. [110] and captured by custom functionalities [159], prompting explicit definitions in later works [195], [201], [209].

#### Finding F7: Efficiency vs. Accuracy in Truncation

Faithful truncation is exact but computationally expensive. Consequently, probabilistic truncation, including its stochastic variants, is often preferred in practice: it is adopted by 49 of the 59 frameworks that specify their truncation method ($83\%$, Table 14 and Table 15), balancing computational efficiency with acceptable model accuracy.

### 4.2. Non-Linear Layers

Most ML models, including neural networks, use non-linear layers, mainly activation functions, to introduce expressivity. Common activations include ReLU [5] and Sigmoid [47], while Transformers often use more complex components such as Softmax [29] (in attention mechanism) or GELU [86].

$$
\begin{aligned}
& \text{ReLU}(x) = \max(0,x), \quad \text{Sigmoid}(x) = \frac{1}{1 + e^{-x}}, \\
& \text{Softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}, \quad
  \text{GELU}(x) = \frac{x}{2}\Bigl(1 + \operatorname{erf}\bigl(x/\sqrt{2}\bigr)\Bigr)
\end{aligned}
$$

where $\operatorname{erf}$ is the Gaussian error function. Other non-linear components are normalization layers, which stabilize training and typically involve element-wise division:

$$
\text{LayerNorm}(\vec{x}) = \frac{\vec{x} - \mu}{\sigma},
$$

where $\mu$ and $\sigma$ are the mean and standard deviation computed over specific dimensions of $\vec{x}$. In MPC, these operations are generally implemented using square roots and divisions, both computationally expensive.

In the remainder of this section, we focus on activation functions, with particular emphasis on secure comparison, the core building block for most activations. Table 5 classifies selected works based on the approaches for evaluation of non-linear layers. A detailed analysis of approaches to a variety of activation functions is provided in Appendix D.3.

#### Finding F8: Nonlinear Operations Dominate the Cost

Our theoretical cost analysis reveals that, for a standard three-layer NN, ReLUs account for 76–84% of the combined online communication of dot products and activations in protocols with function-dependent preprocessing, increasing to 84–90% for sigmoid. This highlights how nonlinear operations can dominate online communication, even when linear operations are highly efficient.

**Mixed-circuit computation.** This approach combines Boolean and arithmetic computations to evaluate activation functions [56]. For example, ReLU can be computed via a Boolean comparison $u = (x > 0)$ followed by $\text{ReLU}(x) = u \cdot x$. In the 2PC setting, SecureML [133] adopted this method from ABY using constant-round garbled circuits, which was subsequently employed in several works [38], [154], [183]. Subsequent works in the three and four party setting, such as ABY3 [132] and Trident [39], replaced GCs with non-constant-round Boolean circuits such as Parallel Prefix Adders (PPAs) and their variants, achieving much higher throughput. This Boolean-circuit approach has since been widely adopted (e.g., [33], [109], [117], [139]). Further improvements use edaBits [48], [50], [66] or Rabbit-based conversions [128], [164]. While these methods reduce computation, they often incur higher communication and round complexity.

**Garbled Circuits.** Here, non-linear layers are evaluated entirely with GCs, yielding constant-round protocols. Early works include MiniONN [115], DeepSecure [157], and Gazelle [94] in the 2PC setting. Ball et al. [16] demonstrated the practicality of garbled NNs in the multiparty setting. To reduce GC usage, Delphi [131] adopted a hybrid approach that approximates some ReLUs with the square function. Subsequent works such as Muse [107], SIMC [37], and SIMC2.0 [183] extended this paradigm to client-malicious security in the 2PC client-server model. More recently, APINT [44] accelerated GC-based transformer models.

**Arithmetic Secret Sharing.** This line of work relies solely on arithmetic secret sharing for non-linear layers, avoiding conversions to Boolean circuits [61], [105], [178], [179]. While this reduces communication, it typically incurs higher round complexity. In an orthogonal direction, some works exploit truncation as a comparison primitive to improve both communication and rounds, albeit requiring a semi-honest helper party [208], [209].

**Look-Up Tables (LUTs).** CryptFlow2 [150] introduced a 2PC secure comparison protocol based on Garay et al. [74], decomposing the comparison into a tree of smaller blocks and evaluating them via $1$-out-of-$2^m$ OTs in a LUT-style manner [58]. SirNN [149] extended this to more complex functions such as exponentiation, sigmoid, tanh, and inverse square root. Subsequent works adapted LUTs for floating-point computations [147], [148]. A key drawback is the communication cost, which grows linearly with both input and output sizes. Recent advances such as FLUTE [30] and ROTL [88] indicate that LUT-based approaches could soon be more practical.

**Function Secret Sharing.** AriaNN [158] introduced FSS-based comparison in the 2PC semi-honest setting with a trusted dealer. Later works [78], [79], [92] extended support to complex math functionalities for activations and improved efficiency. Pika [177] and Cavern [120] realized maliciously secure FSS in the honest-majority $(2{+}1)$-party setting, where a third party generates the keys that two parties evaluate, while Shark [77] proposed 2PC maliciously secure protocols with a semi-honest dealer. CRISP [70] instantiated FSS for non-linear layers in the client-server setting, with security against malicious clients. FSS incurs higher computation and large preprocessing keys but benefits from constant-round online phases. Recent enhancements include extension to 3PC [43], GPU acceleration [92], distributed key generation [182], [186] and verifiable key generation [120], thereby removing the need for a trusted dealer.

**Hybrid MPC–HE.** Fregata [188] employs a hybrid approach, preprocessing non-linear layers using HE and integrating them into the online phase with arithmetic secret sharing. In an orthogonal research, mainly in client-server setting, approximate non-linear activations with piecewise polynomials, evaluating each polynomial via HE while using MPC-based comparisons to determine the appropriate polynomial range [59], [111], [122], [137].

**Plaintext evaluation.** Recent works such as PermLLM [203] and Fission [174] evaluate non-linear functions non-cryptographically by applying random permutations and computing activations on clear data. This approach weakens the ideal functionality: the evaluating party learns the permuted activation values (i.e., their multiset), and the resulting leakage is argued statistically rather than captured by a standard simulation-based guarantee, demanding further investigation. Sphinx [170] on the other hand, enables the client to evaluate activation functions locally by revealing output of each layer.

#### Finding F9: Efficiency vs. Functional Fidelity

Our analysis reveals that only 2 of 29 Softmax implementations and 3 of 16 normalization implementations are classified as exact. This highlights two complementary optimization directions: improving the cryptographic evaluation of a function and replacing it with a more MPC-friendly alternative. Achieving the best performance requires considering both directions jointly, while accounting for the impact of functional approximations on numerical accuracy.

TABLE 5: Classification of frameworks according to their approaches for non-linear layer evaluation. Notation and abbreviations are defined in Table 10.

[Table 5](../assets/table/table-5.csv)

| Approach | Method | Frameworks |
| --- | --- | --- |
| Mixed | A-G | [38], [133], [154], [183] |
|  | A-B | [31], [33], [39], [102], [104], [109], [117], [118], [132], [139] |
| GCs | Exact | [16], [37], [44], [94], [107], [115], [131], [157] |
| ASS | Quotient Transfer | [61], [105], [178], [179] |
|  | Truncation-based | [208], [209] |
| LUTs | OTs | [89], [147]–[150] |
| FSS |  | [70], [77], [78], [92], [177], [186] |
| MPC-HE | HE offline | [188] |
|  | Piecewise Pol. | [59], [111], [122], [137] |
| Plaintext | Permutation | [174], [203] |
|  | Client-side | [170] |

## 5. The MPC Puzzle: Unifying Secret-Sharing and Conversions

Our systematization shows that many MPC-based PPML frameworks use equivalent secret-sharing semantics, obscured by differing notation and terminology. This hinders comparison across works and hides optimizations that could be transferred between systems. A unified representation of these semantics offers two key benefits: it clarifies the conceptual relationships among various MPC approaches and it simplifies the design of secret-sharing conversions, thereby enabling more flexible and hybrid architectures, as discussed in Section 5.1.

The unified semantics proposed in this work are summarized in Table 25. We consider settings with up to four parties, denoted by $P_1, P_2, P_3$, and $P_4$, and describe how a secret value $x$ is shared among them. Our discussion includes three widely used secret-sharing approaches: additive ($\mathsf{a}$), replicated ($\mathsf{r}$), and masked ($\mathsf{m}$) sharing, applied across two, three, and four-party protocols. We begin with a brief overview of each approach below. For simplicity, we assume all operations are performed over an $\ell$-bit ring $\mathbb{Z}_{2^{\ell}}$ and we use $\langle \cdot\rangle$ to denote a generic secret sharing.

- [–] _Additive sharing_ (${\langle \cdot\rangle}^{\mathsf{a}}$): A value $x \in \mathbb{Z}_{2^{\ell}}$ is said to be _additively shared_ among $n$ parties $P_1, \ldots, P_n$ if each party $P_i$ holds a share $x_i \in \mathbb{Z}_{2^{\ell}}$ such that $x = \sum_{i=1}^{n} x_i$.

- [–] _Replicated sharing_ (${\langle \cdot\rangle}^{\mathsf{r}}$): A value $x \in \mathbb{Z}_{2^{\ell}}$ is said to be in _replicated sharing_ among $n$ parties with a threshold $t$ such that $n \geq 2t +1$, if $x$ is split into $q = {n \choose t}$ additive shares $x_1, \ldots, x_q$ such that $x = \sum_{i=1}^{q} x_i$ and $x_i$ is given to all the parties in the complementary set corresponding to $x_i$. This results in each share being held by multiple parties, enabling reconstruction of $x$ among subsets of size $t+1$ or more.

- [–] _Masked sharing_ (${\langle \cdot\rangle}^{\mathsf{m}}$): A value $x \in \mathbb{Z}_{2^{\ell}}$ is said to be in _masked sharing_ among $n$ parties if there exist values $m_{x}, \lambda_{x} \in \mathbb{Z}_{2^{\ell}}$ such that $m_{x} = x + \lambda_{x}$, where $m_{x}$ is a masked value known to all parties, and $\lambda_{x}$ is a random mask that is secret-shared among the parties using either additive (${\langle \lambda_{x}\rangle}^{\mathsf{a}}$) or replicated (${\langle \lambda_{x}\rangle}^{\mathsf{r}}$) sharing.

Although the secret-sharing schemes listed in Table 25 broadly fall under the three categories discussed above, several works introduce semantic variations within each category that contribute to improved protocol efficiency. We annotate such variants using numeric superscripts. In some cases, the share distributions have been slightly modified during unification for presentation clarity. However, these adjustments do not affect the underlying semantics. Further details on these modifications are provided in Appendix E.1.

### 5.1. The Need for Share Conversion

While unifying the various secret-sharing schemes, we found no general mechanism for converting between different sharing semantics. Several works analyzed in our study introduce efficient protocols for cryptographic building blocks that are of independent interest. In addition, many works focus on optimizing specific sub-protocols, which can replace corresponding components within existing frameworks. However, most of these protocols adopt a fixed sharing scheme, producing outputs under the same semantic, which inherently limits interoperability and reuse across systems. We note that the idea of converting between different representations to enable protocol composition is not new [32], [101]. Yet no prior work presents these conversions together for small-party settings in PPML. Mixed-protocol frameworks such as ABY [56] and ABY3 [132] convert between arithmetic, Boolean, and garbled _domains_, and MPClan [103] generalizes masked sharing to $n$ parties. In contrast, we study conversions between _sharing semantics_ (additive, replicated, masked) of the same ring element, including across different party sets, and track which parts of the target sharing can be prepared offline. In this section, we elaborate on several representative cases identified in the MPC-based PPML literature where systematic share conversions are needed.

#### 5.1.1. Hybrid Architectures

Efficient share conversions can improve PPML protocols that employ hybrid architectures, where different components of a model are evaluated under distinct MPC paradigms. For instance, Matchmaker [91] integrates Linear Secret Sharing and FSS to enable fast inference across heterogeneous CPU–GPU deployments. Its FSS component, based on additive secret sharing, supports constant-round evaluation of non-linear functions. In contrast, ABY2.0 [138] adopts masked secret sharing to achieve vector-size-independent, efficient dot-product computation. Although both frameworks target the two-party semi-honest setting, their differing sharing semantics, additive in Matchmaker versus masked in ABY2.0, make it non-trivial to combine their respective advantages. To quantify the potential benefit, consider a fully connected layer followed by ReLU in the 2PC semi-honest setting, using the costs in Table 17 and Table 20. With ABY2.0 alone, each output neuron costs $2\ell$ bits online for the dot product and $230+3\ell$ bits for ReLU, i.e., $550$ bits and $1+(2+\log_4\ell)=6$ rounds for $\ell=64$. In a hybrid that keeps the ABY2.0 dot product but evaluates ReLU via FSS (as in Orca [92]), the masked output $m_{z}=z+\lambda_{z}$ of the dot product can directly serve as the public masked input of the FSS gate if the FSS key offset is set to $\lambda_{z}$. The additive FSS output is then converted back to masked sharing for the next layer (${\langle \cdot\rangle}^{\mathsf{a}}\rightarrow{\langle \cdot\rangle}^{\mathsf{m}}$, $2\ell$ bits). This yields roughly $4\ell+2=258$ bits online (the $2\ell$ dot product, no separate opening of the FSS input, about $2$ bits of FSS output, and the $2\ell$ conversion back, ignoring truncation) and about $3$ rounds per neuron, a ${\approx}53\%$ reduction in online communication and half the rounds. The price is paid offline and in the trust model: the FSS keys ($\ell(\Lambda+7)+\Lambda+1$ bits per ReLU, i.e., $8{,}769$ bits for $\Lambda=128$) must be generated consistently with the ABY2.0 masks, either by a dealer or via distributed key generation [182]. Since the dot-product preprocessing is the same in both designs and dominates the total (F6), the saving in total communication is much smaller. This analytic estimate illustrates that conversions, rather than new primitives, can unlock such combinations. Similarly, Cheetah [89] and its follow-up works [71] use HE for linear layers and MPC for non-linear layers. In Cheetah, the masked sharing of ABY2.0 could replace additive sharing in the non-linear layers. This would enable multi-input Boolean gates and improve online performance.

#### 5.1.2. Protocol Optimizations

A common approach to multiplication consists of a local computation performed by all parties, followed by an interactive phase in which they exchange values to obtain the output in the desired secret-sharing scheme. After the local computation, the parties already hold a secret sharing of the output, but in a scheme different from the required one. Examples of such protocols are typically based on replicated secret sharing [11], [132], [179] or masked secret sharing [38], [102], [138]. This interactive phase, often referred to as “resharing,” converts the sharing from one linear secret-sharing scheme to another. Recently, Brüggemann et al. [32] formalized this approach to multiplication in the general setting and proposed optimizations that exploit the intermediate phase. Our study of conversion protocols complements this line of research.

#### 5.1.3. MPC-as-a-Service

In the _MPC-as-a-Service_ paradigm, a designated set of dealers precompute correlated randomness that can later be consumed by the online MPC parties to accelerate computation. For example, TaaS [163] generates the Beaver triples that make secure multiplications efficient. This model suits PPML, where computations tend to be heavy. The multi-party PPML framework FANNG-MPC [2], for instance, employs a separate group of dealers to perform preprocessing using FHE, with the resulting materials consumed during the online MPC phase. Since the preprocessing and online phases may rely on different sharing semantics, efficient share conversion mechanisms are essential to ensure compatibility between these components.

#### 5.1.4. Changing Party Sets

Share conversions are also needed whenever secrets move between party sets. Committee-based designs run stages on sampled subsets or clusters of clients, e.g., WW-FL [130] combines MPC clusters with different sharing schemes for federated training. Dynamic-participant protocols such as Fluid MPC [45] let parties leave and rejoin, and player elimination, as in Fantastic Four [50], falls back from 4PC to 3PC upon detecting misbehaviour.

#### Overlooking Conversions

Another strong motivation for a systematic analysis of share conversions is that, while such conversions may appear straightforward, they are often error-prone in the absence of a formal understanding. As an example, we revisit the conversion from replicated to masked secret sharing in the 3PC setting from Rep3 Reloaded [96].

Replicated secret sharing<sup>1</sup> assigns party $P_i$ the share $(x_{i-1}, x_{i+1})$. For the parties $P_0, P_1, P_2$, this translates to

<sup>1</sup> We follow the notation of Rep3 Reloaded [96] and correct a typographical error in their preprint: $P_1$ holds $(x_0, x_2)$ rather than $(x_0, x_1)$.

$$
P_0: (x_2, x_1), \quad P_1: (x_0, x_2), \quad P_2: (x_1, x_0).
$$

The authors then present a mapping to the masked secret sharing used in ASTRA [38], where for $m_{x} = x + \lambda_{x}^{1} + \lambda_{x}^{2}$, the mapping is defined as

$$
m_{x} = x_0, \quad \lambda_{x}^{1} = - x_2, \quad \lambda_{x}^{2} = - x_1.
$$

While the conversion is semantically correct, the proposed method overlooks key advantages of masked sharing. In particular, masked sharing uses the input-independent $\lambda_{x}$ shares in the offline phase to prepare preprocessed data. With the proposed conversion, however, the $\lambda_{x}$ shares are only available online, since all $x_i$ shares are defined during the online phase. We provide an effective conversion between these schemes discussed later in Section 5.2.

These use cases highlight the need for mechanisms to convert between secret-sharing schemes. Towards this, we propose _MPC Puzzle_, a set of conversion protocols supporting efficient transformations across secret-sharings. We begin by analyzing a simple, broadly applicable approach to share conversion.

#### Naive Approach

To convert secret shares from a source $\mathsf{s}$, denoted by ${\langle \cdot\rangle}^{\mathsf{s}}$, to a destination $\mathsf{d}$, denoted by ${\langle \cdot\rangle}^{\mathsf{d}}$, a straightforward approach is to _re-share the secret-shares_ [2], [130]. Specifically, each share under ${\langle \cdot\rangle}^{\mathsf{s}}$ is treated as a new input to the input-sharing protocol corresponding to ${\langle \cdot\rangle}^{\mathsf{d}}$. Once the re-sharing is complete, the resulting shares of the original secret can be obtained by applying a linear combination consistent with the semantics of ${\langle \cdot\rangle}^{\mathsf{s}}$.

For instance, a 3PC additive sharing becomes a replicated one by having each party replicated-share its additive share and summing the results. Note that this approach applies to most secret-sharing schemes due to their linearity, though it may incur non-optimal costs in practice.

We next present conversions among the standard variants of the three secret-sharing schemes in the three-party setting (see Section 5.2), assuming a fixed set of parties. The analysis naturally extends to two- and four-party settings. This is followed by conversions involving different sets of parties (specifically, two and three) in Section 5.3. Throughout, we consider a static semi-honest adversary. For conversions across party sets, the corruption threshold of each set is determined by its sharing scheme (Appendix E.2). Malicious security needs the integrity mechanism of each scheme. Local conversions send no messages, so they only have to carry the integrity data, such as linear MACs, along with the shares. Interactive conversions from replicated or masked sharings can use redundancy: as in SWIFT [102] and Tetrad [104], one party sends a value and a second party holding the same value sends its hash. Conversions from additive sharings lack this redundancy and need authenticated shares, as in SPDZ$_{2^k}$ [46], or a consistency check at reconstruction. Additionally, we assume a PRF-based shared key-setup among the parties, so that they can sample random values non-interactively [11], [166]. For simplicity, we use the notations $P_{i+1}$ and $P_{i-1}$ to denote the parties in a circular sequence, where $P_1$ comes after $P_n$. For completeness, remaining conversion protocols in different party settings for standard secret schemes listed in Table 25 are provided in Appendix E.2.

### 5.2. Standard 3PC Secret-Share Conversions

We focus on conversions among additive, replicated, and masked shares of a secret $x \in \mathbb{Z}_{2^{\ell}}$ in a 3PC setting with a fixed set of parties, denoted as ${[\![\cdot]\!]}^{\mathsf{a}}$, ${[\![\cdot]\!]}^{\mathsf{r}}$, and ${[\![\cdot]\!]}^{\mathsf{m}}$ respectively (Appendix E.1). This section provides baseline intuitions for the conversions. Exact protocols depend on additional factors such as sharing semantics and security, and are detailed in Appendix E.2. Table 6 summarizes which conversions require interaction (see Proposition 1 and Finding F10 for why), before we work through two representative cases in detail. The rest, and the two- and four-party analogues, are in Appendix E.2.

TABLE 6: Interaction cost for same-party-set 3PC share conversions (fixed set of parties, with costs for 2-, 4-party and cross-party-set cases in Appendix E.2). $^\dagger$With preprocessed masks (Proposition 1).

[Table 6](../assets/table/table-6.csv)

| From \ To | ${[\![\cdot]\!]}^{\mathsf{a}}$ | ${[\![\cdot]\!]}^{\mathsf{r}}$ | ${[\![\cdot]\!]}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${[\![\cdot]\!]}^{\mathsf{a}}$ | — | interactive, $3\ell$ | interactive, $4\ell$–$6\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{r}}$ | local, $0$ | — | interactive$^\dagger$, $3\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{m}}$ | local, $0$ | local, $0$ | — |

For ease of presentation, we use $y$ to denote the converted secret, which has the same value as $x$. Parties utilize the non-interactive $\Pi_{\mathsf{zero}}$ protocol from the literature [11], [38], which enables additive sharing of zero using a shared-key setup.

**${[\![x]\!]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{r}}$.** To convert ${[\![x]\!]}^{\mathsf{a}}$, where $P_i$ holds $x_i$ such that $x = x_1 + x_2 + x_3$, into ${[\![y]\!]}^{\mathsf{r}}$, each $P_i$ receives $x_{i+1} + \zeta_{i+1}$ from $P_{i+1}$, where $\zeta_i$ denotes an additive share of zero generated via the $\Pi_{\mathsf{zero}}$ protocol. This requires $3\ell$ bits of communication over $\mathbb{Z}_{2^{\ell}}$. Each $P_i$ then locally sets $y_i = x_i + \zeta_i$ and $y_{i+1} = x_{i+1} + \zeta_{i+1}$.

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$.** This is a local conversion, as an $(n,t)$ replicated sharing inherently contains an additive sharing among any subset of size $t+1$ or more. In the 3PC honest-majority setting, any two parties together hold complete information about the secret $x$. Here, each $P_i$ can locally set $y_i = x_i$ to complete the conversion.

**${[\![x]\!]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{m}}$.** This is interactive, as computing the input-dependent term $m_{y}$ requires knowledge of $y = x$, while $x$ is additively shared among $P_1$, $P_2$, and $P_3$.

During preprocessing, parties non-interactively generate their $\lambda_{y}$ shares using the shared-key setup as follows:

$$
P_1, P_3: \lambda_{y}^{1}, \quad
P_1, P_2: \lambda_{y}^{2}, \quad
P_2, P_3: \lambda_{y}^{3}
$$

In the online phase, parties reconstruct $m_{y} = y + \lambda_{y}$ by having each $P_i$ send $x_i + \lambda_{y}^{i} + \zeta_i$ to the other two parties, where $\zeta_i$ denotes the additive share of zero obtained by $P_i$ from the $\Pi_{\mathsf{zero}}$ protocol, as discussed above.

This requires $6\ell$ bits of communication in total. The communication can be reduced to $4\ell$ bits at the cost of one additional round, by using the standard approach of sending shares to a designated party and receiving the reconstructed value from that party [54], [103]. The remaining 3PC conversions are presented in Appendix E.2.4.

### 5.3. 2PC-3PC Secret-Share Conversions

We now focus on standard conversions between 2PC and 3PC settings. Conversions from 3PC to 2PC arise in robust protocols that utilize player elimination approach upon corruption detection [50], while 2PC to 3PC conversions are common in committee-based protocols such as FANNG-MPC [2] and WW-FL [130], where secrets move across party groups. These conversions also help bridge techniques between 2PC and 3PC. For example, they extend 2PC probabilistic truncation from SecureML [133] to other settings [38], [39], [132], [195].

In the remainder of this section, we consider the conversion of a secret $x$ held by parties $\mathcal{P} = \{P_i\}$ to a new sharing of the same secret $y$ among a disjoint party set $\mathcal{P}' = \{P'_j\}$. For $\mathcal{P}' \subset \mathcal{P}$ (player elimination), Proposition 1 applies to the remaining parties. Here $[\cdot]$ denotes a 2PC sharing and $[\![\cdot]\!]$ a 3PC sharing.

**$\mathcal{P}: {[x]}^{\mathsf{a}} \rightarrow \mathcal{P}': {[\![y]\!]}^{\mathsf{a}}$.** This conversion is performed via a standard re-sharing approach. Each $P_i \in \{P_1, P_2\}$ splits its share $x_i$ into three additive shares: $x_i = x_{i,1} + x_{i,2} + x_{i,3}$, and sends $x_{i,j}$ to party $P'_j \in \{P'_1, P'_2, P'_3\}$. Then, each $P'_j$ locally computes $y_j = x_{1,j} + x_{2,j}$.

**Remaining 2PC–3PC conversions.** The remaining four conversions across party sets ($\mathcal{P}: {[x]}^{\mathsf{a}} \to \mathcal{P}': {[\![y]\!]}^{\mathsf{r}}/{[\![y]\!]}^{\mathsf{m}}$, $\mathcal{P}: {[x]}^{\mathsf{m}} \to \mathcal{P}': {[\![y]\!]}^{\mathsf{a}}/{[\![y]\!]}^{\mathsf{r}}/{[\![y]\!]}^{\mathsf{m}}$, $\mathcal{P}: {[\![x]\!]}^{\mathsf{a}} \to \mathcal{P}': {[y]}^{\mathsf{a}}/{[y]}^{\mathsf{m}}$, and $\mathcal{P}: {[\![x]\!]}^{\mathsf{r}}/{[\![x]\!]}^{\mathsf{m}} \to \mathcal{P}': {[y]}^{\mathsf{a}}/{[y]}^{\mathsf{m}}$) all follow the same resharing pattern illustrated above: parties in $\mathcal{P}$ first locally reduce their share to ${[\cdot]}^{\mathsf{a}}$ or ${[\![\cdot]\!]}^{\mathsf{a}}$ when not already in that form, then reshare to $\mathcal{P}'$. Appendix E.2.5 gives them in full.

The local/interactive split in Table 6 follows a simple rule (Proposition 1)

**Proposition 1 (Local conversions).** Let $\mathsf{s}$ and $\mathsf{d}$ be linear secret sharings of $x \in \mathbb{Z}_{2^{\ell}}$ over the same party set, where the randomness of $\mathsf{d}$ (e.g., the masks $\lambda_{x}$) is fixed independently of $x$, in preprocessing or from the shared-key setup. A conversion ${\langle x\rangle}^{\mathsf{s}} \rightarrow {\langle x\rangle}^{\mathsf{d}}$ is non-interactive if every value that $P_i$ holds under $\mathsf{d}$ is a linear combination of components of its $\mathsf{s}$-share and of its key material. Conversely, if such a value equals $c+u$, where $P_i$ can compute $c$ and $u$ is uniform given the view of $P_i$, the conversion requires interaction.

_Proof sketch._ The first direction follows from linearity. For the converse, a party that receives no message must output $c+u$ from its view alone, and since $u$ is uniform given that view, it succeeds with probability at most $2^{-\ell}$. For example, with preprocessed masks, ${[\![\cdot]\!]}^{\mathsf{r}}\rightarrow{[\![\cdot]\!]}^{\mathsf{m}}$ is interactive: $P_1$ holds $(x_0,x_2)$ and $\lambda_{x}^{1}$, but $m_{x}=x+\lambda_{x}^{1}+\lambda_{x}^{2}$ contains $x_1+\lambda_{x}^{2}$, which is uniform given its view. Masks derived from the source shares, as in Rep3 Reloaded (Section 5.1), make it local but available only online. ∎

Hence, with preprocessed target randomness, discarding components (to additive, or masked to replicated with replicated-shared masks) is local, and giving a party a component it lacked (additive to replicated or masked, replicated to masked) is interactive.

#### Finding F10: Share Conversions

Within a fixed party set and with preprocessed target randomness, whether a conversion is local or interactive is fully determined by whether it _discards_ or _constructs_ redundancy. Reducing to ${[\![\cdot]\!]}^{\mathsf{a}}$ is always local, and ${[\![\cdot]\!]}^{\mathsf{m}}\to{[\![\cdot]\!]}^{\mathsf{r}}$ is local too when the mask is replicated-shared. Every other direction requires at least one round, with cost depending on how much redundancy the source scheme already carries. Once the conversion moves to a disjoint party set, this locality disappears entirely: every conversion in this subsection requires a full reshare, regardless of scheme.

## 6. Summary and Insights

Our findings show that deployment model, adversarial setting, and performance objectives pull protocol design in different directions (F1, F5). Techniques that excel in one dimension, such as high-throughput inference, often incur prohibitive costs in another, such as low-latency execution or robustness against stronger adversaries. Similarly, linear and non-linear layers demand distinct algebraic domains and primitives, and efficient frameworks must combine multiple protocols, switching between arithmetic, Boolean, and field-based sharing as needed. Such designs depend on fast and secure conversions between representations, so that each layer runs in its most efficient domain.

Table 7 consolidates the findings of Section 3–Section 5 together with their evidence and the community they primarily concern. Non-linear layers, built on comparisons, dominate online communication (F8), and support for Transformer building blocks (Softmax, GELU, normalization) is growing but still limited. The choice of security model and functionality definition strongly affects both guarantees and efficiency [159].

TABLE 7: Summary of findings, their supporting evidence, and implications. D: protocol designers, I: implementers, P: practitioners deploying PPML.

[Table 7](../assets/table/table-7.csv)

| # | Finding | Evidence | Implication | For |
| --- | --- | --- | --- | --- |
| F1 | 49 of 78 frameworks target the dishonest-majority setting | Table 16 | Honest-majority 3PC/4PC designs remain under-explored relative to their efficiency headroom | D |
| F2 | 74 of 78 (${\approx}95\%$) frameworks use power-of-two rings | Table 16 | Fields are justified mainly by malicious-security arguments. Ring-based checks are preferred otherwise | D, I |
| F3 | 17 of 19 dealer-assisted frameworks are dishonest-majority | Table 16 | Preprocessing is the bottleneck of dishonest-majority PPML. Secure outsourcing of preprocessing is a first-class problem | D, P |
| F4 | Outsourcing is the dominant deployment mode (55 of 78) | Table 16 | Batching and amortization favour server-side MPC. Client-server remains bound by client availability | P |
| F5 | 40 of 55 outsourcing frameworks target high-throughput networks, 19 of 25 client-server ones target low-latency or mixed networks | Table 16 | Deployment mode and network assumptions are coupled. Protocol choice should follow the expected network | P |
| F6 | Online gains overstate total gains (e.g., $2048\times$ online vs. $1.0\%$ total for a dot product) | Table 17 | Report and compare total (offline + online) cost, not online cost alone | D, P |
| F7 | 49 of 59 frameworks (83%) use probabilistic (incl. stochastic) truncation | Tables 14, 15 | Its leakage and failure probability require explicit functionalities | D, I |
| F8 | ReLU accounts for 76–84% (sigmoid 84–90%) of online communication in a standard three-layer NN | Tables 20, 21 | Further linear-layer optimizations have limited impact on online communication. Non-linear layers are the main target | D |
| F9 | Only 2 of 29 Softmax and 3 of 16 normalization implementations are exact | Tables 22, 24 | Efficiency claims must be read together with the accuracy impact of approximations | D, P |
| F10 | A conversion is local when each target share is derivable from the party's own source shares, and interactive when it needs a share component the party lacks, with preprocessed target randomness (Proposition 1). Moving to a disjoint party set always requires resharing | §§5.2, 5.3 | Conversions enable hybrid designs, e.g., ${\approx}53\%$ less online communication for ABY2.0 + FSS ReLU, at the cost of a dealer | D, I |

### 6.1. Comparing Frameworks: Pitfalls and Reporting

While normalizing costs across works, we found that published results are often not directly comparable. Four factors recur. _(i) Online-only reporting:_ online gains can hide most of the total cost (F6), and dealer-assisted protocols move work to a party whose cost is rarely reported (F3). _(ii) Functionality changes:_ approximated non-linear functions (F9), probabilistic truncation with wrap-around errors (F7), and protocols that reveal intermediate values [170] or evaluate activations on permuted plaintexts [174], [203] compute a different functionality from exact, leakage-free evaluation. _(iii) Numeric parameters:_ ring size and fixed-point precision affect both accuracy and cost, e.g., deep models may need at least 16 precision bits over $\mathbb{Z}_{2^{64}}$ [84]. _(iv) Execution setting:_ batch size, network bandwidth and latency, and hardware determine whether throughput- or latency-oriented designs win (F5). We therefore recommend that PPML works report: (i) total and online communication and rounds, including any dealer or preprocessing cost, (ii) the exact functionality realized, its leakage, and approximation error, (iii) ring size and precision, and (iv) batch size, network parameters, and hardware.

### 6.2. Research Gaps and Emerging Trends

**Research Gaps.** Table 8 cross-tabulates the frameworks in our overview tables by party setting, security model, and supported workloads. Three regions are sparse. First, maliciously secure frameworks that support both Softmax and normalization layers, the building blocks of Transformers, remain rare. Only Pika [177] (honest-majority $(2{+}1)$-PC) in 2PC and AdamInPrivate [12] and Mosformer [43] in 3PC support both, and no 4PC or $N$-party framework does. LightShark [196], Trident [39], Tetrad [104], FANNG-MPC [2], and SMASH [126] provide only the underlying primitives. Second, maliciously secure 2PC training is supported by a single framework, Pika [177], although 2PC is the most studied setting. 2PC is the natural starting point for secure computation and fits the client–server setting, where a client holds the query and a server holds the model. Pika assumes an honest majority among three parties, so no dishonest-majority 2PC framework supports maliciously secure training. Third, honest-majority 3PC has only one semi-honest framework with Softmax and normalization support, despite its efficiency advantage (Finding F1). These cells, rather than further optimizations of well-covered 2PC semi-honest inference, mark the most open directions.

TABLE 8: Gap matrix: number of frameworks per party setting and security model, and how many support inference, training, and both Softmax and normalization layers (Transformer building blocks). Counts from Table 11–Table 15. A framework may appear in several rows. Mal.: malicious, including abort, fairness, robustness, covert, and malicious-client security. Training and Softmax + Norm. count only frameworks with a dedicated protocol for the layer (● in Table 14 and Table 15), not those that provide only the underlying primitives (◐).

[Table 8](../assets/table/table-8.csv)

| Setting | Sec. | Total | Inference | Training | Softmax + Norm. |
| --- | --- | --- | --- | --- | --- |
| 2PC | SH | 37 | 36 | 9 | 5 |
|  | Mal. | 9 | 9 | 1 | 1 |
| 3PC | SH | 11 | 10 | 5 | 1 |
|  | Mal. | 12 | 12 | 7 | 2 |
| 4PC | SH | 2 | 2 | 2 | 0 |
|  | Mal. | 6 | 6 | 3 | 0 |
| $N$PC | SH | 4 | 4 | 1 | 0 |
|  | Mal. | 6 | 6 | 1 | 0 |

**Emerging Trends.** These gaps and our findings point to the following directions.

_Dealer-free FSS and its integration with linear secret sharing._ 17 of the 19 dealer-assisted frameworks target dishonest majority (F3), and FSS-based protocols in particular rely on a trusted dealer for key generation, unless the key generator is counted in an honest majority, as in Pika and Cavern. Distributed [182], [186] and verifiable [120] key generation remove this assumption, while hybrid designs such as Matchmaker [91] combine FSS with linear secret sharing. Share conversions (Section 5) provide the missing link: our worked example shows that pairing masked-sharing linear layers with FSS non-linear layers can roughly halve online communication, at the cost of a dealer.

_Malicious security for Transformers._ Only three maliciously secure frameworks fully support both Softmax and normalization (Table 8). Recent works [43], [70], [120], [196], [201] begin to close this gap. The open challenge is verifying approximated non-linear functions without losing the efficiency that made them attractive (F9).

_Honest-majority Transformers._ Although adding non-colluding parties offers efficiency headroom (F1), only one semi-honest 3PC framework supports Softmax and normalization. Extending FSS to honest-majority settings [43], [120] and porting optimized 2PC non-linear protocols to replicated or masked sharing via conversions are natural next steps.

_Private training beyond inference._ Training is supported by 9 of 37 semi-honest 2PC frameworks and by a single maliciously secure one, Pika, an honest-majority $(2{+}1)$-PC (Table 8). Training stresses exactly the components where approximations and probabilistic truncation are least forgiving (F7, F9), calling for protocols with explicit functionalities and bounded error.

_Latency and heterogeneous networks._ Deployment mode and network assumptions are tightly coupled (F5), yet most outsourcing designs target high-throughput links. Single-query, low-latency protocols [31], [95] and optimizations for heterogeneous networks [69], [83] remain comparatively unexplored, as does scaling to large models [7], [77].

_Composability._ Across the genealogy, core ideas recur in different settings. Proposition 1 and the conversions in Section 5 make this reuse explicit, suggesting that future frameworks will be assembled from reusable low-level components rather than designed monolithically.

#### Artifacts

Detailed comparisons, such as concrete costs of PPML primitives, are in an open-source repository at https://github.com/KULeuven-COSIC/sok-ppml-mpc-frameworks, which we will keep up to date. A webpage generated from the repository presents the systematization interactively at https://kuleuven-cosic.github.io/sok-ppml-mpc-frameworks/, and an AI agent skill answers questions using only the repository data (examples in Appendix F).

### 6.3. Limitations

Our cost comparison is analytical: it counts communication and rounds, not runtimes, which also depend on computation, implementation, and hardware (Section 6.1). The 78 frameworks reflect the literature up to the time of writing. Some frameworks do not fit a single class, e.g., pMPL [164] tolerates collusion of only one specific pair of its three parties. Finally, our conversions are semi-honest, and their malicious variants are only sketched.

## References

- [1] Najwa Aaraj, Abdelrahaman Aly, Alvaro Garcia-Banda, Chiara Marcolla, Victor Sucasas, and Ajith Suresh. Privacy-Preserving Machine Learning for Massive IoT Deployments. _Security and Privacy for 6G Massive IoT_, 2025.

- [2] Najwa Aaraj, Abdelrahaman Aly, Tim Güneysu, Chiara Marcolla, Johannes Mono, Rogerio Paludo, Iván Santos-González, Mireia Scholz, Eduardo Soria-Vazquez, Victor Sucasas, and Ajith Suresh. FANNG-MPC: Framework for Artificial Neural Networks and Generic MPC. _CHES_, 2025.

- [3] Aysajan Abidin, Enzo Marquet, Jerico Moeyersons, Xhulio Limani, Erik Pohle, Michiel Van Kenhove, Johann M. Márquez-Barja, Nina Slamnik-Krijestorac, and Bruno Volckaert. MOZAIK: An End-to-End Secure Data Sharing Platform. In _DEC_, 2023.

- [4] Abbas Acar, Hidayet Aksu, A Selcuk Uluagac, and Mauro Conti. A Survey on Homomorphic Encryption Schemes: Theory and Implementation. _ACM Computing Surveys_, 2018.

- [5] Abien Fred Agarap. Deep Learning using Rectified Linear Units (ReLU). _arXiv_, abs/1803.08375, 2018.

- [6] Nitin Agrawal, Ali Shahin Shamsabadi, Matt J. Kusner, and Adrià Gascón. QUOTIENT: Two-Party Secure Neural Network Training and Prediction. In _CCS_, 2019.

- [7] Yoshimasa Akimoto, Kazuto Fukuchi, Youhei Akimoto, and Jun Sakuma. Privformer: Privacy-preserving Transformer with MPC. In _EuroS&P_, 2023.

- [8] Mehrdad Aliasgari, Marina Blanton, Yihua Zhang, and Aaron Steele. Secure Computation on Floating Point Numbers. In _NDSS_, 2013.

- [9] Corinne G. Allaart, Saba Amiri, Henri E. Bal, Adam Belloum, Leon Gommans, Aart van Halteren, and Sander Klous. Private and Secure Distributed Deep Learning: A Survey. _ACM Comput. Surv._, 57(4), 2025.

- [10] Toshinori Araki, Assi Barak, Jun Furukawa, Tamar Lichter, Yehuda Lindell, Ariel Nof, Kazuma Ohara, Adi Watzman, and Or Weinstein. Optimized Honest-Majority MPC for Malicious Adversaries - Breaking the 1 Billion-Gate Per Second Barrier. In _S&P_, 2017.

- [11] Toshinori Araki, Jun Furukawa, Yehuda Lindell, Ariel Nof, and Kazuma Ohara. High-Throughput Semi-Honest Secure Three-Party Computation with an Honest Majority. In _CCS_, 2016.

- [12] Nuttapong Attrapadung, Koki Hamada, Dai Ikarashi, Ryo Kikuchi, Takahiro Matsuda, Ibuki Mishina, Hiraku Morita, and Jacob C. N. Schuldt. Adam in Private: Secure and Fast Training of Deep Neural Networks with Adaptive Moment Estimation. _PoPETS_, 2022.

- [13] Monir Azraoui, Muhammad Barham, Beyza Bozdemir, Sébastien Canard, Eleonora Ciceri, Orhan Ermis, Ramy Masalha, Marco Mosconi, Melek Önen, Marie Paindavoine, Boris Rozenberg, Bastien Vialla, and Sauro Vicini. SoK: Cryptography for Neural Networks. In _Privacy and Identity Management. Data for Better Living: AI and Privacy - IFIP WG_, 2019.

- [14] Jimmy Lei Ba, Jamie Ryan Kiros, and Geoffrey E Hinton. Layer normalization. _arXiv_, abs/1607.06450, 2016.

- [15] Alessandro N. Baccarini, Marina Blanton, and Chen Yuan. Multi-Party Replicated Secret Sharing over a Ring with Applications to Privacy-Preserving Machine Learning. _PoPETS_, 2023.

- [16] Marshall Ball, Brent Carmer, Tal Malkin, Mike Rosulek, and Nichole Schimanski. Garbled Neural Networks are Practical. _IACR Cryptol. ePrint Arch._, 338, 2019.

- [17] Shashank Balla and Farinaz Koushanfar. HELiKs: HE Linear Algebra Kernels for Secure Inference. In _CCS_, 2023.

- [18] Carsten Baum, James Hsin-yu Chiang, Bernardo David, and Tore Kasper Frederiksen. SoK: Privacy-Enhancing Technologies in Finance. In _AFT_, 2023.

- [19] Donald Beaver. Efficient multiparty protocols using circuit randomization. In Joan Feigenbaum, editor, _CRYPTO_, 1991.

- [20] Sebastian Becker, Christoph Bösch, Benjamin Hettwer, Thomas Hoeren, Merlin Rombach, Sven Trieflinger, and Hossein Yalame. Multi-Party Computation in Corporate Data Processing: Legal and Technical Insights. _IACR Cryptol. ePrint Arch._, 463, 2025.

- [21] Fabian Boemer, Rosario Cammarota, Daniel Demmler, Thomas Schneider, and Hossein Yalame. MP2ML: A mixed-protocol machine learning framework for private inference. In _ARES_, 2020.

- [22] Dan Boneh, Elette Boyle, Henry Corrigan-Gibbs, Niv Gilboa, and Yuval Ishai. Zero-Knowledge Proofs on Secret-Shared Data via Fully Linear PCPs. In _CRYPTO_, 2019.

- [23] Amine Boulemtafes, Abdelouahid Derhab, and Yacine Challal. A review of privacy-preserving techniques for deep learning. _Neurocomputing_, 384, 2020.

- [24] Elette Boyle, Nishanth Chandran, Niv Gilboa, Divya Gupta, Yuval Ishai, Nishant Kumar, and Mayank Rathee. Function Secret Sharing for Mixed-Mode and Fixed-Point Secure Computation. In _EUROCRYPT_, 2021.

- [25] Elette Boyle, Niv Gilboa, and Yuval Ishai. Function Secret Sharing. In _EUROCRYPT_, 2015.

- [26] Elette Boyle, Niv Gilboa, and Yuval Ishai. Function Secret Sharing: Improvements and Extensions. In _CCS_, 2016.

- [27] Elette Boyle, Niv Gilboa, and Yuval Ishai. Secure Computation with Preprocessing via Function Secret Sharing. In _TCC_, 2019.

- [28] Elette Boyle, Niv Gilboa, Yuval Ishai, and Ariel Nof. Practical Fully Secure Three-Party Computation via Sublinear Distributed Zero-Knowledge Proofs. In _CCS_, 2019.

- [29] John S. Bridle. Training Stochastic Model Recognition Algorithms as Networks can Lead to Maximum Mutual Information Estimation of Parameters. In _NeurIPS_, 1989.

- [30] Andreas Brüggemann, Robin Hundt, Thomas Schneider, Ajith Suresh, and Hossein Yalame. FLUTE: Fast and Secure Lookup Table Evaluations. In _S&P_, 2023.

- [31] Andreas Brüggemann, Oliver Schick, Thomas Schneider, Ajith Suresh, and Hossein Yalame. Don't Eject the Impostor: Fast Three-Party Computation With a Known Cheater. In _S&P_, 2024.

- [32] Andreas Brüggemann, Thomas Schneider, and Maximilian Stillger. Additions, multiplications, and the interaction in-between: Optimizing mpc protocols via leveled linear secret sharing. _IACR Cryptol. ePrint Arch._, 2026.

- [33] Megha Byali, Harsh Chaudhari, Arpita Patra, and Ajith Suresh. FLASH: Fast and Robust Framework for Privacy-preserving Machine Learning. _PoPETS_, 2020.

- [34] José Cabrero-Holgueras and Sergio Pastrana. SoK: Privacy-Preserving Computation Techniques for Deep Learning. _PoPETS_, 2021.

- [35] Octavian Catrina and Sebastiaan de Hoogh. Improved Primitives for Secure Multiparty Integer Computation. In _SCN_, 2010.

- [36] Octavian Catrina and Amitabh Saxena. Secure Computation with Fixed-Point Numbers. In _FC_, 2010.

- [37] Nishanth Chandran, Divya Gupta, Sai Lakshmi Bhavana Obbattu, and Akash Shah. SIMC: ML Inference Secure Against Malicious Clients at Semi-Honest Cost. In _USENIX Security_, 2022.

- [38] Harsh Chaudhari, Ashish Choudhury, Arpita Patra, and Ajith Suresh. ASTRA: High Throughput 3PC over Rings with Application to Secure Prediction. In _CCSW@CCS_, 2019.

- [39] Harsh Chaudhari, Rahul Rachuri, and Ajith Suresh. Trident: Efficient 4PC Framework for Privacy Preserving Machine Learning. In _NDSS_, 2020.

- [40] Congcong Chen, Lifei Wei, Jintao Xie, and Yang Shi. Privacy-Preserving Machine Learning Based on Cryptography: A Survey. _ACM Trans. Knowl. Discov. Data_, 2025.

- [41] Hao Chen, Miran Kim, Ilya Razenshteyn, Dragos Rotaru, Yongsoo Song, and Sameer Wagh. Maliciously Secure Matrix Multiplication with Applications to Private Deep Learning. In _ASIACRYPT_, 2020.

- [42] Yuntian Chen, Tianpei Lu, Zhanyong Tang, Bingsheng Zhang, Zhiying Shi, Yuxiang Luan, and Zhuzhu Wang. SoK: Private Transformer-Based Model Inference. In _USENIX Security_, pages 1127–1146, 2026.

- [43] Ke Cheng, Yuheng Xia, Anxiao Song, Jiaxuan Fu, Wenjie Qu, Yulong Shen, and Jiaheng Zhang. Mosformer: Maliciously Secure Three-Party Inference Framework for Large Transformers. In _ACM CCS_, 2025.

- [44] Hyunjun Cho, Jaeho Jeon, Jaehoon Heo, and Joo-Young Kim. APINT: A Full-Stack Framework for Acceleration of Privacy-Preserving Inference of Transformers based on Garbled Circuits. In _ICCAD_, 2024.

- [45] Arka Rai Choudhuri, Aarushi Goel, Matthew Green, Abhishek Jain, and Gabriel Kaptchuk. Fluid MPC: Secure Multiparty Computation with Dynamic Participants. In _CRYPTO_, 2021.

- [46] Ronald Cramer, Ivan Damgård, Daniel Escudero, Peter Scholl, and Chaoping Xing. SPDZ$_{2^k}$: Efficient MPC mod $2^k$ for Dishonest Majority. In _CRYPTO_, 2018.

- [47] George Cybenko. Approximation by superpositions of a sigmoidal function. _Mathematics of control, signals and systems_, 1989.

- [48] Tianxiang Dai, Li Duan, Yufan Jiang, Yong Li, Fei Mei, and Yulian Sun. Force: Highly Efficient Four-Party Privacy-Preserving Machine Learning on GPU. In _NordSec_, 2023.

- [49] Anders P. K. Dalskov, Daniel Escudero, and Marcel Keller. Secure Evaluation of Quantized Neural Networks. _PoPETS_, 2020.

- [50] Anders P. K. Dalskov, Daniel Escudero, and Marcel Keller. Fantastic Four: Honest-Majority Four-Party Secure Computation With Malicious Security. In _USENIX Security_, 2021.

- [51] Ivan Damgård, Daniel Escudero, Tore Kasper Frederiksen, Marcel Keller, Peter Scholl, and Nikolaj Volgushev. New Primitives for Actively-Secure MPC over Rings with Applications to Private Machine Learning. In _S&P_, 2019.

- [52] Ivan Damgård, Matthias Fitzi, Eike Kiltz, Jesper Buus Nielsen, and Tomas Toft. Unconditionally secure constant-rounds multi-party computation for equality, comparison, bits and exponentiation. In _Theory of Cryptography Conference_, 2006.

- [53] Ivan Damgård, Martin Geisler, and Mikkel Krøigaard. Homomorphic encryption and secure comparison. _Int. J. Appl. Cryptogr._, 1(1), 2008.

- [54] Ivan Damgård and Jesper Buus Nielsen. Scalable and Unconditionally Secure Multiparty Computation. In _CRYPTO_, 2007.

- [55] Ivan Damgård, Valerio Pastro, Nigel P. Smart, and Sarah Zakarias. Multiparty Computation from Somewhat Homomorphic Encryption. In _CRYPTO_, 2012.

- [56] Daniel Demmler, Thomas Schneider, and Michael Zohner. ABY - A framework for efficient mixed-protocol secure two-party computation. In _NDSS_, 2015.

- [57] Damien Desfontaines and Balázs Pejó. SoK: Differential Privacies. _PoPETS_, 2020.

- [58] Ghada Dessouky, Farinaz Koushanfar, Ahmad-Reza Sadeghi, Thomas Schneider, Shaza Zeitouni, and Michael Zohner. Pushing the Communication Barrier in Secure Computation using Lookup Tables. In _NDSS_, 2017.

- [59] Yuanchao Ding, Hua Guo, Yewei Guan, Weixin Liu, Jiarong Huo, Zhenyu Guan, and Xiyong Zhang. East: Efficient and Accurate Secure Inference Framework for Transformer. _IEEE Trans. Serv. Comput._, 2025.

- [60] Caiqin Dong, Jian Weng, Jia-Nan Liu, Yue Zhang, Yao Tong, Anjia Yang, Yudan Cheng, and Shun Hu. Fusion: Efficient and Secure Inference Resilient to Malicious Servers. In _NDSS_, 2023.

- [61] Ye Dong, Xiaojun Chen, Weizhan Jing, Kaiyun Li, and Weiping Wang. Meteor: Improved Secure 3-Party Neural Network Inference with Reducing Online Communication Costs. In _WWW_, 2023.

- [62] Ye Dong, Wen-jie Lu, Yancheng Zheng, Haoqi Wu, Derun Zhao, Jin Tan, Zhicong Huang, Cheng Hong, Tao Wei, and Wenguang Chen. PUMA: Secure Inference of LLaMA-7B in Five Minutes. _Security & Safety_, 2025.

- [63] Wenliang Du and Mikhail J. Atallah. Protocols for Secure Remote Database Access with Approximate Matching. In _E-Commerce Security and Privacy_. 2001.

- [64] Yufei Duan, Yun Li, Zhicong Huang, Cheng Hong, Tao Wei, and Chao Zhang. ECHO: Efficient Covertly-Secure Three-party Computation with Applications to Private Machine Learning. _IEEE TIFS_, 2026.

- [65] Hendrik Eerikson, Marcel Keller, Claudio Orlandi, Pille Pullonen, Joonas Puura, and Mark Simkin. Use Your Brain! Arithmetic 3PC for Any Modulus with Active Security. In _ITC_, 2020.

- [66] Daniel Escudero, Satrajit Ghosh, Marcel Keller, Rahul Rachuri, and Peter Scholl. Improved Primitives for MPC over Mixed Arithmetic-Binary Circuits. In _CRYPTO_, 2020.

- [67] European Commission, AI Office. The General‑Purpose AI Code of Practice. European Commission / Digital Strategy, 2025.

- [68] Junfeng Fan and Frederik Vercauteren. Somewhat Practical Fully Homomorphic Encryption. _IACR Cryptol. ePrint Arch._, 144, 2012.

- [69] Xiaoyu Fan, Kun Chen, Jiping Yu, Xin Liu, Yunyi Chen, and Wei Xu. RoundRole: Unlocking the Efficiency of Multi-party Computation with Bandwidth-aware Execution. In _NDSS_, 2026.

- [70] Xiaoyu Fang, Shihui Zheng, and Lize Gu. CRISP: An Efficient Cryptographic Framework for ML Inference Against Malicious Clients. In _NDSS_, 2026.

- [71] Jun Feng, Yefan Wu, Hong Sun, Shunli Zhang, and Debin Liu. Panther: Practical Secure Two-Party Neural Network Inference. _IEEE TIFS_, 20, 2025.

- [72] Jun Furukawa, Yehuda Lindell, Ariel Nof, and Or Weinstein. High-Throughput Secure Three-Party Computation for Malicious Adversaries and an Honest Majority. In _EUROCRYPT_, 2017.

- [73] Taher El Gamal. A Public Key Cryptosystem and a Signature Scheme Based on Discrete Logarithms. In _CRYPTO_, 1984.

- [74] Juan Garay, Berry Schoenmakers, and José Villegas. Practical and Secure Solutions for Integer Comparison. In _PKC_, 2007.

- [75] S. Dov Gordon, Samuel Ranellucci, and Xiao Wang. Secure Computation with Low Communication from Cross-Checking. In _ASIACRYPT_, 2018.

- [76] Hao Guo, Liqiang Peng, Haiyang Xue, Li Peng, Weiran Liu, Zhe Liu, and Lei Hu. Improved Secure Two-party Computation from a Geometric Perspective. In _USENIX Security_, 2025.

- [77] Kanav Gupta, Nishanth Chandran, Divya Gupta, Jonathan Katz, and Rahul Sharma. SHARK: Actively Secure Inference Using Function Secret Sharing. In _S&P_, 2025.

- [78] Kanav Gupta, Neha Jawalkar, Ananta Mukherjee, Nishanth Chandran, Divya Gupta, Ashish Panwar, and Rahul Sharma. SIGMA: Secure GPT Inference with Function Secret Sharing. _PoPETS_, 2024.

- [79] Kanav Gupta, Deepak Kumaraswamy, Nishanth Chandran, and Divya Gupta. LLAMA: A Low Latency Math Library for Secure Inference. _PoPETS_, 2022.

- [80] Meng Hao, Hongwei Li, Hanxiao Chen, Pengzhi Xing, Guowen Xu, and Tianwei Zhang. Iron: Private Inference on Transformers. In _NeurIPS_, 2022.

- [81] Meng Hao, Hongwei Li, Hanxiao Chen, Pengzhi Xing, and Tianwei Zhang. FastSecNet: An Efficient Cryptographic Framework for Private Neural Network Inference. _IEEE TIFS_, 18, 2023.

- [82] Christopher Harth-Kitzerow, Ajith Suresh, and Georg Carle. SoK: Truncation Untangled: Scaling Fixed-Point Arithmetic for Privacy-Preserving Machine Learning to Large Models and Datasets. _PoPETS_, 2025.

- [83] Christopher Harth-Kitzerow, Ajith Suresh, Yongqin Wang, Hossein Yalame, Georg Carle, and Murali Annavaram. High-Throughput Secure Multiparty Computation with an Honest Majority in Various Network Settings. _PoPETS_, 2025.

- [84] Christopher Harth-Kitzerow, Yongqin Wang, Rachit Rajat, Georg Carle, and Murali Annavaram. PIGEON: A High Throughput Framework for Private Inference of Neural Networks using Secure Multiparty Computation. _PoPETS_, 2025.

- [85] Jiaxing He, Kang Yang, Guofeng Tang, Zhangjie Huang, Li Lin, Changzheng Wei, Ying Yan, and Wei Wang. Rhombus: Fast Homomorphic Matrix-Vector Multiplication for Secure Two-Party Inference. In _CCS_, 2024.

- [86] Dan Hendrycks and Kevin Gimpel. Bridging Nonlinearities and Stochastic Regularizers with Gaussian Error Linear Units. _arXiv_, abs/1606.08415, 2016.

- [87] Xiaoyang Hou, Jian Liu, Jingyu Li, Yuhan Li, Wen-jie Lu, Cheng Hong, and Kui Ren. CipherGPT: Secure Two-Party GPT Inference. _IEEE Trans. Dependable Secur. Comput._, 23(3), 2026.

- [88] Xiaoyang Hou, Jian Liu, Jingyu Li, Jiawen Zhang, Kui Ren, and Chun Chen. ROTL: Faster Lookup Table Evaluation. _PoPETS_, 2026.

- [89] Zhicong Huang, Wen-jie Lu, Cheng Hong, and Jiansheng Ding. Cheetah: Lean and fast secure two-party deep neural network inference. In Kevin R. B. Butler and Kurt Thomas, editors, _USENIX Security_, 2022.

- [90] Siam Umar Hussain, Mojan Javaheripi, Mohammad Samragh, and Farinaz Koushanfar. COINN: Crypto/ML Codesign for Oblivious Inference via Neural Networks. In _CCS_, 2021.

- [91] Neha Jawalkar, Nishanth Chandran, Divya Gupta, Rahul Sharma, and Arkaprava Basu. Matchmaker: Fast Secure Inference across Deployment Scenarios. _IACR Cryptol. ePrint Arch._, page 424, 2025.

- [92] Neha Jawalkar, Kanav Gupta, Arkaprava Basu, Nishanth Chandran, Divya Gupta, and Rahul Sharma. Orca: FSS-based Secure Training and Inference with GPUs. In _S&P_, 2024.

- [93] Yewon Jeong, Nayoung Jung, Hyeri Roh, and Woo-Seok Choi. Jaguar: Fast Private CNN Inference with Power-of-Two Homomorphic Arithmetic. _arXiv_, abs/2606.11827, 2026.

- [94] Chiraag Juvekar, Vinod Vaikuntanathan, and Anantha P. Chandrakasan. GAZELLE: A Low Latency Framework for Secure Neural Network Inference. In _USENIX Security_, 2018.

- [95] Andes Y. L. Kei and Sherman S. M. Chow. SHAFT: Secure, Handy, Accurate and Fast Transformer Inference. In _NDSS_, 2025.

- [96] Marcel Keller. Rep3 Reloaded: On the Cost of Function-Dependent Preprocessing in Semi-Honest 3PC with Honest Majority. _IACR Cryptol. ePrint Arch._, 2025.

- [97] Marcel Keller, Valerio Pastro, and Dragos Rotaru. Overdrive: Making SPDZ Great Again. In _EUROCRYPT_, 2018.

- [98] Marcel Keller and Ke Sun. Secure quantized training for deep learning. In _ICML_, 2022.

- [99] Tanveer Khan, Mindaugas Budzys, Khoa Nguyen, and Antonis Michalas. SoK: Wildest Dreams: Reproducible Research in Privacy-preserving Neural Network Training. _PoPETS_, 2024.

- [100] Brian Knott, Shobha Venkataraman, Awni Y. Hannun, Shubho Sengupta, Mark Ibrahim, and Laurens van der Maaten. CrypTen: Secure Multi-Party Computation Meets Machine Learning. In _NeurIPS_, 2021.

- [101] Vladimir Kolesnikov, Ahmad-Reza Sadeghi, and Thomas Schneider. From dust to dawn: Practically efficient two-party secure function evaluation protocols and their modular design. _IACR Cryptol. ePrint Arch._, 2010.

- [102] Nishat Koti, Mahak Pancholi, Arpita Patra, and Ajith Suresh. SWIFT: Super-fast and Robust Privacy-Preserving Machine Learning. In _USENIX Security_, 2021.

- [103] Nishat Koti, Shravani Mahesh Patil, Arpita Patra, and Ajith Suresh. MPClan: Protocol Suite for Privacy-Conscious Computations. _J. Cryptol._, 36(3), 2023.

- [104] Nishat Koti, Arpita Patra, Rahul Rachuri, and Ajith Suresh. Tetrad: Actively Secure 4PC for Secure Training and Inference. In _NDSS_, 2022.

- [105] Nishant Kumar, Mayank Rathee, Nishanth Chandran, Divya Gupta, Aseem Rastogi, and Rahul Sharma. CrypTFlow: Secure TensorFlow Inference. In _S&P_, 2020.

- [106] Konrad Kuźniewski, Krystian Matusiewicz, and Piotr Sapiecha. The High-Level Practical Overview of Open-Source Privacy-Preserving Machine Learning Solutions. _International Journal of Electronics and Telecommunications_, 2022.

- [107] Ryan Lehmkuhl, Pratyush Mishra, Akshayaram Srinivasan, and Raluca Ada Popa. Muse: Secure Inference Resilient to Malicious Clients. In _USENIX Security_, 2021.

- [108] Dacheng Li, Hongyi Wang, Rulin Shao, Han Guo, Eric P. Xing, and Hao Zhang. MPCFORMER: Fast, Performant and Private Transformer Inference with MPC. In _ICLR_, 2023.

- [109] Yi Li and Wei Xu. PrivPy: General and Scalable Privacy-Preserving Data Mining. In _KDD_, 2019.

- [110] Yun Li, Yufei Duan, Zhicong Huang, Cheng Hong, Chao Zhang, and Yifan Song. Efficient 3PC for Binary Circuits with Application to Maliciously-Secure DNN Inference. In _USENIX Security_, 2023.

- [111] Zhengyi Li, Kang Yang, Jin Tan, Wen-jie Lu, Haoqi Wu, Xiao Wang, Yu Yu, Derun Zhao, Yancheng Zheng, Minyi Guo, and Jingwen Leng. Nimbus: Secure and Efficient Two-Party Inference for Transformers. In _NeurIPS_, 2024.

- [112] Yehuda Lindell. Secure Multiparty Computation. _Communications of the ACM_, 2021.

- [113] Bo Liu, Ming Ding, Sina Shaham, Wenny Rahayu, Farhad Farokhi, and Zihuai Lin. When Machine Learning Meets Privacy: A Survey and Outlook. _ACM Comput. Surv._, 54(2), 2022.

- [114] Fengrun Liu, Xiang Xie, and Yu Yu. Scalable Multi-Party Computation Protocols for Machine Learning in the Honest-Majority Setting. In _USENIX Security_, 2024.

- [115] Jian Liu, Mika Juuti, Yao Lu, and N. Asokan. Oblivious Neural Network Predictions via MiniONN Transformations. In _CCS_, 2017.

- [116] Siqi Liu, Zhusen Liu, Donglong Chen, Wangchen Dai, Lu Zhou, Zhe Liu, Ray C. C. Cheung, and Çetin Kaya Koç. MLFormer: a high performance MPC linear inference framework for transformers. _J. Cryptogr. Eng._, 15(1), 2025.

- [117] Xiaoning Liu, Yifeng Zheng, Xingliang Yuan, and Xun Yi. MediSC: Towards Secure and Lightweight Deep Learning as a Medical Diagnostic Service. In _ESORICS_, 2021.

- [118] Xiaoning Liu, Yifeng Zheng, Xingliang Yuan, and Xun Yi. Securely Outsourcing Neural Network Inference to the Cloud With Lightweight Techniques. _IEEE Trans. Dependable Secur. Comput._, 20(1), 2023.

- [119] Ximeng Liu, Lehui Xie, Yaopeng Wang, Jian Zou, Jinbo Xiong, Zuobin Ying, and Athanasios V. Vasilakos. Privacy and Security Issues in Deep Learning: A Survey. _IEEE Access_, 9, 2021.

- [120] Yang Liu and Liang Feng Zhang. Cavern: Efficient Honest-Majority Maliciously Secure $(2+1)$-PC for $\mathbb{Z}_{2^n}$ via DPFs. In _(S&P)_, 2026.

- [121] Tianpei Lu, Bingsheng Zhang, Lichun Li, Yuzhou Zhao, and Kui Ren. Lightning Fast Secure Comparison for 3PC PPML. _IACR Cryptol. ePrint Arch._, 1890, 2023.

- [122] Wen-jie Lu, Zhicong Huang, Zhen Gu, Jingyu Li, Jian Liu, Cheng Hong, Kui Ren, Tao Wei, and Wenguang Chen. BumbleBee: Secure Two-party Inference Framework for Large Transformers. In _NDSS_, 2025.

- [123] Wen-jie Lu, Zhicong Huang, Qizhi Zhang, Yuchen Wang, and Cheng Hong. Squirrel: A Scalable Secure Two-Party Computation Framework for Training Gradient Boosting Decision Tree. In _USENIX Security_, 2023.

- [124] Jinglong Luo, Yehong Zhang, Zhuo Zhang, Jiaqi Zhang, Xin Mu, Hui Wang, Yue Yu, and Zenglin Xu. SecFormer: Fast and Accurate Privacy-Preserving Inference for Transformer Models via SMPC. In _ACL_, 2024.

- [125] Mingshun Luo, Haolei He, Wenti Yang, Meng Li, Longfei Wu, Zijian Zhang, and Zhitao Guan. PrivTI: Efficient End-to-End Privacy-Preserving Inference for Transformer-based Models in MLaaS. _IEEE Transactions on Services Computing_, 2026.

- [126] Yunlv Lv, Rui Zhang, Zhiyuan Zhang, Ziyi Wan, Lanxue Zhang, Minhui Xue, Jiangtao Li, and Yanan Cao. SMASH: Scalable Maliciously Secure Hybrid Multi-party Computation Framework for Privacy-Preserving Large Language Models. In _USENIX Security_, 2026.

- [127] Haotong Ma, Zhi Fang, Wenchao Wang, Zhi Ge, Shousong Huang, Jiahao Chang, Hong Qiao, and Zhongguo Zhang. Privacy-Preserving Inference for Large Language Models: A Survey on Cross-Layer Co-Design. In _CTADS_, pages 104–114, 2026.

- [128] Eleftheria Makri, Dragos Rotaru, Frederik Vercauteren, and Sameer Wagh. Rabbit: Efficient Comparison for Secure Multi-Party Computation. In _FC_, 2021.

- [129] Zoltán Ádám Mann, Christian Weinert, Daphnee Chabal, and Joppe W. Bos. Towards Practical Secure Neural Network Inference: The Journey So Far and the Road Ahead. _ACM Comput. Surv._, 56, 2024.

- [130] Felix Marx, Thomas Schneider, Ajith Suresh, Tobias Wehrle, Christian Weinert, and Hossein Yalame. WW-FL: Secure and Private Large-Scale Federated Learning. _CHES_, 2026.

- [131] Pratyush Mishra, Ryan Lehmkuhl, Akshayaram Srinivasan, Wenting Zheng, and Raluca Ada Popa. Delphi: A Cryptographic Inference Service for Neural Networks. In _USENIX Security_, 2020.

- [132] Payman Mohassel and Peter Rindal. ABY$^{3}$: A Mixed Protocol Framework for Machine Learning. In _CCS_, 2018.

- [133] Payman Mohassel and Yupeng Zhang. SecureML: A System for Scalable Privacy-Preserving Machine Learning. In _S&P_, 2017.

- [134] Lucien K. L. Ng and Sherman S. M. Chow. SoK: Cryptographic Neural-Network Computation. In _S&P_, 2023.

- [135] Nges Brian Njungle, Eric Jahns, Zhenqi Wu, Luigi Mastromauro, Milan Stojkov, and Michel Kinsy. GuardianML: Anatomy of Privacy-Preserving Machine Learning Techniques and Frameworks. _IEEE Access_, 2025.

- [136] Pascal Paillier. Public-Key Cryptosystems Based on Composite Degree Residuosity Classes. In _EUROCRYPT_, 1999.

- [137] Qi Pang, Jinhao Zhu, Helen Möllering, Wenting Zheng, and Thomas Schneider. BOLT: Privacy-Preserving, Accurate and Efficient Inference for Transformers. In _S&P_, 2024.

- [138] Arpita Patra, Thomas Schneider, Ajith Suresh, and Hossein Yalame. ABY2.0: Improved Mixed-Protocol Secure Two-Party Computation. In _USENIX Security_, 2021.

- [139] Arpita Patra and Ajith Suresh. BLAZE: Blazing Fast Privacy-Preserving Machine Learning. In _NDSS_, 2020.

- [140] Robert Podschwadt, Daniel Takabi, Peizhao Hu, Mohammad Hossein Rafiei, and Zhipeng Cai. A Survey of Deep Learning Architectures for Privacy-Preserving Machine Learning With Fully Homomorphic Encryption. _IEEE Access_, 10, 2022.

- [141] Luis Bernardo Pulido-Gaytan, Andrei Tchernykh, Jorge M. Cortés-Mendoza, Mikhail G. Babenko, and Gleb I. Radchenko. A Survey on Privacy-Preserving Machine Learning with Fully Homomorphic Encryption. In _CARLA_, 2020.

- [142] Luis Bernardo Pulido-Gaytan, Andrei Tchernykh, Jorge M. Cortés-Mendoza, Mikhail G. Babenko, Gleb I. Radchenko, Arutyun Avetisyan, and Alexander Yu. Drozdov. Privacy-preserving neural networks with Homomorphic encryption: Challenges and opportunities. _Peer-to-Peer Netw. Appl._, 14(3), 2021.

- [143] Pille Pullonen and Sander Siim. Combining Secret Sharing and Garbled Circuits for Efficient Private IEEE 754 Floating-Point Computations. In _FC_, 2015.

- [144] Hong Qin, Debiao He, Qi Feng, Muhammad Khurram Khan, Min Luo, and Kim-Kwang Raymond Choo. Cryptographic Primitives in Privacy-Preserving Machine Learning: A Survey. _IEEE Trans. Knowl. Data Eng._, 36(5), 2024.

- [145] Michael O. Rabin. How to exchange secrets with oblivious transfer. Technical Report TR-81, Aiken Computation Lab, Harvard University, 1981.

- [146] Alec Radford, Jeffrey Wu, Rewon Child, David Luan, Dario Amodei, Ilya Sutskever, et al. Language models are unsupervised multitask learners. _OpenAI blog_, 2019.

- [147] Deevashwer Rathee, Anwesh Bhattacharya, Divya Gupta, Rahul Sharma, and Dawn Song. Secure Floating-Point Training. In _USENIX Security_, 2023.

- [148] Deevashwer Rathee, Anwesh Bhattacharya, Rahul Sharma, Divya Gupta, Nishanth Chandran, and Aseem Rastogi. SecFloat: Accurate Floating-Point meets Secure 2-Party Computation. In _S&P_, 2022.

- [149] Deevashwer Rathee, Mayank Rathee, Rahul Kranti Kiran Goli, Divya Gupta, Rahul Sharma, Nishanth Chandran, and Aseem Rastogi. SiRnn: A Math Library for Secure RNN Inference. In _S&P_, 2021.

- [150] Deevashwer Rathee, Mayank Rathee, Nishant Kumar, Nishanth Chandran, Divya Gupta, Aseem Rastogi, and Rahul Sharma. CrypTFlow2: Practical 2-Party Secure Inference. In _CCS_, 2020.

- [151] Christian Rechberger and Roman Walch. Privacy-Preserving Machine Learning Using Cryptography. In _Security and Artificial Intelligence_. 2022.

- [152] M. Sadegh Riazi, Bita Darvish Rouhani, and Farinaz Koushanfar. Deep Learning on Private Data. _IEEE Secur. Priv._, 17(6), 2019.

- [153] M. Sadegh Riazi, Mohammad Samragh, Hao Chen, Kim Laine, Kristin E. Lauter, and Farinaz Koushanfar. XONN: XNOR-based Oblivious Deep Neural Network Inference. In _USENIX Security_, 2019.

- [154] M. Sadegh Riazi, Christian Weinert, Oleksandr Tkachenko, Ebrahim M. Songhori, Thomas Schneider, and Farinaz Koushanfar. Chameleon: A Hybrid Secure Computation Framework for Machine Learning Applications. In _AsiaCCS_, 2018.

- [155] Ronald L. Rivest, Adi Shamir, and Leonard M. Adleman. A Method for Obtaining Digital Signatures and Public-Key Cryptosystems. _Commun. ACM_, 1978.

- [156] Marc Rivinius, Pascal Reisert, Sebastian Hasler, and Ralf Küsters. Convolutions in Overdrive: Maliciously Secure Convolutions for MPC. _PoPETS_, 2023.

- [157] Bita Darvish Rouhani, M. Sadegh Riazi, and Farinaz Koushanfar. Deepsecure: scalable provably-secure deep learning. In _DAC_, 2018.

- [158] Théo Ryffel, Pierre Tholoniat, David Pointcheval, and Francis R. Bach. AriaNN: Low-Interaction Privacy-Preserving Deep Learning via Function Secret Sharing. _PoPETS_, 2022.

- [159] Manuel B. Santos, Dimitris Mouris, Mehmet Ugurbil, Stanislaw Jarecki, José Reis, Shubho Sengupta, and Miguel de Vega. Curl: Private LLMs through Wavelet-Encoded Look-Up Tables. In _CAMLIS_, CEUR Workshop Proceedings, 2024.

- [160] Adi Shamir. How to share a secret. _Communications of the ACM_, 1979.

- [161] Noam Shazeer. Glu variants improve transformer. _arXiv_, abs/2002.05202, 2020.

- [162] Liyan Shen, Xiaojun Chen, Jinqiao Shi, Ye Dong, and Binxing Fang. An Efficient 3-Party Framework for Privacy-Preserving Neural Network Inference. In _ESORICS_, 2020.

- [163] Nigel P. Smart and Titouan Tanguy. TaaS: Commodity MPC via Triples-as-a-Service. In _ACM CCSW@CCS_, 2019.

- [164] Lushan Song, Jiaxuan Wang, Zhexuan Wang, Xinyu Tu, Guopeng Lin, Wenqiang Ruan, Haoqi Wu, and Weili Han. pMPL: A Robust Multi-Party Learning Framework with a Privileged Party. In _CCS_, 2022.

- [165] Stanford. CS231n: Convolutional Neural Networks for Visual Recognition. http://cs231n.github.io/convolutional-networks/.

- [166] Ajith Suresh. MPCLeague: Robust MPC Platform for Privacy-Preserving Machine Learning. _arXiv_, abs/2112.13338, 2021.

- [167] Sijun Tan, Brian Knott, Yuan Tian, and David J. Wu. CryptGPU: Fast Privacy-Preserving Machine Learning on the GPU. In _S&P_, 2021.

- [168] Harry Chandra Tanuwidjaja, Rakyong Choi, Seunggeun Baek, and Kwangjo Kim. Privacy-Preserving Deep Learning on Machine Learning as a Service - a Comprehensive Survey. _IEEE Access_, 8, 2020.

- [169] Harry Chandra Tanuwidjaja, Rakyong Choi, and Kwangjo Kim. A Survey on Deep Learning Techniques for Privacy-Preserving. In _ML4CS_, 2019.

- [170] Han Tian, Chaoliang Zeng, Zhenghang Ren, Di Chai, Junxue Zhang, Kai Chen, and Qiang Yang. Sphinx: Enabling Privacy-Preserving Online Learning over the Cloud. In _S&P_, 2022.

- [171] Kapil Tiwari, Samiksha Shukla, and Jossy P. George. A Systematic Review of Challenges and Techniques of Privacy-Preserving Machine Learning. In _Data Science and Security_, 2021.

- [172] Yiwen Tong, Qi Feng, Min Luo, and Debiao He. Multi-party privacy-preserving decision tree training with a privileged party. _Sci. China Inf. Sci._, 2024.

- [173] Hugo Touvron, Louis Martin, Kevin Stone, Peter Albert, Amjad Almahairi, Yasmine Babaei, Nikolay Bashlykov, Soumya Batra, Prajjwal Bhargava, Shruti Bhosale, et al. Llama 2: Open foundation and fine-tuned chat models. _arXiv_, abs/2307.09288, 2023.

- [174] Mehmet Ugurbil, Dimitris Mouris, Manuel B. Santos, José Cabrero-Holgueras, Miguel de Vega, and Shubho Sengupta. Fission: Distributed Privacy-Preserving Large Language Model Inference. In _IEEE CNS_, 2025.

- [175] Ali Burak Ünal, Mete Akgün, and Nico Pfeifer. CECILIA: Comprehensive Secure Machine Learning Framework. _arXiv_, abs/2202.03023, 2022.

- [176] Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, and Illia Polosukhin. Attention is All you Need. In _NeurIPS_, 2017.

- [177] Sameer Wagh. Pika: Secure Computation using Function Secret Sharing over Rings. _PoPETS_, 2022.

- [178] Sameer Wagh, Divya Gupta, and Nishanth Chandran. SecureNN: 3-Party Secure Computation for Neural Network Training. _PoPETS_, 2019.

- [179] Sameer Wagh, Shruti Tople, Fabrice Benhamouda, Eyal Kushilevitz, Prateek Mittal, and Tal Rabin. Falcon: Honest-Majority Maliciously Secure Framework for Private Deep Learning. _PoPETS_, 2021.

- [180] Fengwei Wang, Xiangyu Bai, Hui Zhu, Jiaqi Zhao, Wei Xu, Songnian Zhang, and Yandong Zheng. CoPriNet: Communication-Efficient and Private Convolutional Neural Network Inference with Two-Party MPC. _IEEE Transactions on Dependable and Secure Computing_, 2026.

- [181] Jean-Luc Watson, Sameer Wagh, and Raluca Ada Popa. Piranha: A GPU Platform for Secure Computation. In _USENIX Security_, 2022.

- [182] Pengzhi Xing, Hongwei Li, Meng Hao, Hanxiao Chen, Jia Hu, and Dongxiao Liu. Distributed Function Secret Sharing and Applications. In _NDSS_, 2025.

- [183] Guowen Xu, Xingshuo Han, Tianwei Zhang, Shengmin Xu, Jianting Ning, Xinyi Huang, Hongwei Li, and Robert H. Deng. SIMC 2.0: Improved Secure ML Inference Against Malicious Clients. _IEEE Trans. Dependable Secur. Comput._, 21(4), 2024.

- [184] Tianshi Xu, Wen-jie Lu, Jiangrui Yu, Yi Chen, Chenqi Lin, Runsheng Wang, and Meng Li. Breaking the Layer Barrier: Remodeling Private Transformer Inference with Hybrid CKKS and MPC. _USENIX Security_, 2025.

- [185] Xiangrui Xu, Qiao Zhang, Rui Ning, Chunsheng Xin, and Hongyi Wu. Comet: A Communication-efficient and Performant Approximation for Private Transformer Inference. _arXiv_, abs/2405.17485, 2024.

- [186] Peng Yang, Zoe Lin Jiang, Shiqi Gao, Hongxiao Wang, Jun Zhou, Yangyiye Jin, Siu-Ming Yiu, and Junbin Fang. Communication-Efficient Secure Neural Network via Key-Reduced Distributed Comparison Function. In _ProvSec_, 2025.

- [187] Ruidi Yang. Survey on Privacy-Preserving Machine Learning Protocols. In _ML4CS_, 2020.

- [188] Xuanang Yang, Jing Chen, Yuqing Li, Kun He, Xiaojie Huang, Zikuan Jiang, Hao Bai, and Ruiying Du. Fregata: Fast Private Inference With Unified Secure Two-Party Protocols. _IEEE TIFS_, 19, 2024.

- [189] Andrew Chi-Chih Yao. Protocols for Secure Computations (Extended Abstract). In _FOCS_, 1982.

- [190] Andrew Chi-Chih Yao. How to Generate and Exchange Secrets. In _FOCS_, 1986.

- [191] Zhichao You, Xuewen Dong, Ke Cheng, Xutong Mu, Jiaxuan Fu, Shiyang Ma, Qiang Qu, and Yulong Shen. PriFFT: Privacy-preserving Federated Fine-tuning of Large Language Models via Function Secret Sharing. _IEEE Trans. Dependable Secur. Comput._, 23(3), 2026.

- [192] Boshi Yuan, Ning Ding, Tianyi Ma, Shi-Feng Sun, and Dawu Gu. Maliciously Secure and Scalable Privacy-Preserving Machine Learning with an Honest Majority. _IEEE Transactions on Dependable and Secure Computing_, 2026.

- [193] Boshi Yuan, Shixuan Yang, Yongxiang Zhang, Ning Ding, Dawu Gu, and Shi-Feng Sun. MD-ML: Super Fast Privacy-Preserving Machine Learning for Malicious Security with a Dishonest Majority. In _USENIX Security_, 2024.

- [194] Martin Zbudila, Aysajan Abidin, and Bart Preneel. Exploring Adversarial Attacks on the MaSTer Truncation Protocol. In _IH&MMSEC_, 2025.

- [195] Martin Zbudila, Erik Pohle, Aysajan Abidin, and Bart Preneel. MaSTer: Maliciously Secure Truncation for Replicated Secret Sharing Without Pre-processing. In _CANS_, 2024.

- [196] Chenkai Zeng, Qi Feng, Debiao He, and Min Luo. LightShark: Actively Secure Machine-Learning Inference Based on Lightweight Authenticated Distributed Comparison Function. _IACR Cryptol. ePrint Arch._, 2026.

- [197] Wenxuan Zeng, Meng Li, Wenjie Xiong, Tong Tong, Wen-Jie Lu, Jin Tan, Runsheng Wang, and Ru Huang. MPCViT: Searching for Accurate and Efficient MPC-Friendly Vision Transformer with Heterogeneous Attention. In _ICCV_, 2023.

- [198] Wenxuan Zeng, Tianshi Xu, Yi Chen, Yifan Zhou, Mingzhe Zhang, Jin Tan, Cheng Hong, and Meng Li. Towards Efficient Privacy-Preserving Machine Learning: A Systematic Review from Protocol, Model, and System Perspectives. _arXiv_, abs/2507.14519, 2025.

- [199] Qiao Zhang, Chunsheng Xin, and Hongyi Wu. GALA: Greedy ComputAtion for Linear Algebra in Privacy-Preserved Neural Networks. In _NDSS_, 2021.

- [200] Qiao Zhang, Chunsheng Xin, and Hongyi Wu. Privacy-Preserving Deep Learning Based on Multiparty Secure Computation: A Survey. _IEEE IoT_, 8(13), 2021.

- [201] Yansong Zhang, Xiaojun Chen, Ye Dong, Qinghui Zhang, Rui Hou, Qiang Liu, and Xudong Chen. MD-SONIC: Maliciously-Secure Outsourcing Neural Network Inference With Reduced Online Communication. _IEEE TIFS_, 20, 2025.

- [202] Yansong Zhang, Xiaojun Chen, Qinghui Zhang, Ye Dong, and Xudong Chen. Helix: Scalable Multi-Party Machine Learning Inference against Malicious Adversaries. _IACR Cryptol. ePrint Arch._, 347, 2025.

- [203] Fei Zheng, Chaochao Chen, Zhongxuan Han, and Xiaolin Zheng. PermLLM: Private Inference of Large Language Models within 3 Seconds under WAN. _arXiv_, abs/2405.18744, 2024.

- [204] Mengxin Zheng, Qian Lou, and Lei Jiang. Primer: Fast Private Transformer Inference on Encrypted Data. In _DAC_, 2023.

- [205] Yu Zheng, Qizhi Zhang, Sherman S. M. Chow, Yuxiang Peng, Sijun Tan, Lichun Li, and Shan Yin. Secure Softmax/Sigmoid for Machine-learning Computation. In _ACSAC_, 2023.

- [206] Hengcheng Zhou. Scalable Privacy-Preserving Neural Network Training over Z2k via RMFE-Based Packing and Mixed-Circuit Computation. In _AAAI_, 2026.

- [207] Ian Zhou, Farzad Tofigh, Massimo Piccardi, Mehran Abolhasan, Daniel Robert Franklin, and Justin Lipman. Secure Multi-Party Computation for Machine Learning: A Survey. _IEEE Access_, 12, 2024.

- [208] Lijing Zhou, Ziyu Wang, Hongrui Cui, Qingrui Song, and Yu Yu. Bicoptor: Two-round Secure Three-party Non-linear Computation without Preprocessing for Privacy-preserving Machine Learning. In _S&P_, 2023.

- [209] Lijing Zhou, Bingsheng Zhang, Ziyu Wang, Tianpei Lu, Qingrui Song, Su Zhang, Hongrui Cui, and Yu Yu. On Probabilistic Truncation in Privacy-preserving Machine Learning. In _AAAI_, 2025.

- [210] Huan Zou, Yuting Xiao, and Rui Zhang. Semi-Honest 2-Party Faithful Truncation from Two-Bit Extraction. In _ICICS_, 2023.

## Appendix A. Related Work (Additional)

This section extends Section 1.1, which compares SoKs, to the surveys on privacy-preserving machine learning (PPML) published between 2019 and 2026. These works vary in scope and emphasis: some offer broad introductory overviews, others analyze specific cryptographic techniques such as MPC or HE, while more recent surveys consolidate the field by integrating threat models, deployment scenarios, and practical challenges.

The earliest surveys, such as those by Tanuwidjaja et al. [169], Boulemtafes et al. [23], and Yang [187], provided high-level introductions to PPML. They categorized cryptographic methods like MPC and HE and mapped them to ML stages such as training and inference. Their main value was a taxonomy of methods rather than in-depth performance insights.

Later surveys placed stronger emphasis on adversarial models and security risks. Liu et al. [119] and Tiwari et al. [171] reviewed attacks such as membership inference, inversion, and poisoning, and linked these threats with privacy-preserving defenses. Their added value lies in mapping specific attack vectors to countermeasures, making them security-centric references for PPML.

Several surveys concentrated on single cryptographic tools. Pulido-Gaytan et al. [141], [142] and Podschwadt et al. [140] examined homomorphic encryption for ML and discussed challenges such as handling non-linear operations and quantization. Zhang et al. [200] reviewed MPC-based frameworks, including performance evaluations. These works offered deeper insights into individual techniques and clarified their trade-offs and applicability in PPML.

Other contributions aimed at broader integration. Tanuwidjaja et al. [168], Rechberger et al. [151], and Mann et al. [129] surveyed PPML across the ML lifecycle, combining system stages with privacy mechanisms. Kuzniewski et al. [106] went further by benchmarking open-source frameworks and found reproducibility issues and gaps between theory and practice. These works emphasized system-level perspectives and practical usability challenges.

More recent surveys consolidate the field. Qin et al. [144] mapped cryptographic primitives directly to PPML workflows, while Zhou et al. [207] reframed HE within an MPC-centric taxonomy. Allaart et al. [9] analyzed privacy-preserving distributed deep learning, identifying open challenges such as secure aggregation and scalability. Njungle et al. [135] introduced GuardianML, a recommendation system to match frameworks to use cases. C. Chen et al. [40] provided a holistic synthesis, covering deployment scenarios, threat models, optimization techniques, and future research directions. In 2026, two works focus on Transformers. Y. Chen et al. [42] systematized 61 frameworks for private Transformer inference across HE, MPC, and FSS and re-benchmarked representative ones under standardized configurations. Ma et al. [127] surveyed 2024–2025 work on private LLM inference as a co-design of model architecture, cryptographic protocols, and hardware acceleration.

Table 9 compares these surveys and SoKs in detail.

TABLE 9: Comparison of our SoK to related surveys and SoKs in the domain of PPML.

[Table 9](../assets/supp_table/table-9.csv)

| Reference | Year | SoK/Survey | Techniques: MPC | Techniques: FSS | Techniques: FHE | Techniques: TEE | Setting: Hybrid | Setting: C/S | Setting: TTP | ML: Outsourcing | ML: Inference | ML: Training | Added value |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Riazi et al. [152] | 2019 | SoK | ● | ○ | ○ | ○ | ● | ● | ● | ● | ● | ● | Overview of attacks on ML |
| Tanuwidjaja et al. [169] | 2019 | Survey | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Intro to PPML methods |
| Azraoui et al. [13] | 2019 | SoK | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Limited evaluation |
| Boulemtafes et al. [23] | 2020 | Survey | ● | ○ | ● | ○ | ○ | ● | ● | ● | ● | ● | Broad taxonomy overview |
| Tanuwidjaja et al. [168] | 2020 | Survey | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | Review for MLaaS settings |
| Yang [187] | 2020 | Survey | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | PPML architecture overview |
| Pulido-Gaytan et al. [141] | 2020 | Survey | ○ | ○ | ● | ○ | ○ | ○ | ○ | ● | ● | ● | Challenges in HE-based PPML |
| Liu et al. [119] | 2021 | Survey | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | Attack and defense analysis |
| Tiwari et al. [171] | 2021 | Survey | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Threat–defense mapping |
| Zhang et al. [200] | 2021 | Survey | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | MPC benchmarks |
| Pulido-Gaytan et al. [142] | 2021 | Survey | ○ | ○ | ● | ○ | ○ | ○ | ○ | ● | ● | ● | Extended HE survey |
| Cabrero-Holgueras et al. [34] | 2021 | SoK | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Bridging research and industry |
| Podschwadt et al. [140] | 2022 | Survey | ○ | ○ | ● | ○ | ○ | ○ | ○ | ● | ● | ● | HE taxonomy |
| Rechberger et al. [151] | 2022 | Survey | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | End-to-end ML view |
| Kuzniewski et al. [106] | 2022 | Survey | ● | ○ | ● | ● | ○ | ○ | ● | ● | ● | ○ | Limited benchmarks |
| Ng and Chow [134] | 2023 | SoK | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Genealogy |
| Mann et al. [129] | 2024 | Survey | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | Integrated view |
| Khan et al. [99] | 2024 | SoK | ● | ○ | ● | ○ | ○ | ○ | ○ | ● | ○ | ● | Experimental evaluation |
| Qin et al. [144] | 2024 | Survey | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | Crypto primitives mapping |
| Zhou et al. [207] | 2024 | Survey | ● | ○ | ○ | ○ | ○ | ● | ○ | ● | ● | ● | MPC-centric taxonomy |
| Allaart et al. [9] | 2025 | Survey | ● | ○ | ● | ○ | ● | ● | ● | ● | ● | ● | Distributed DL challenges |
| Njungle et al. [135] | 2025 | Survey | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | Recommendation system |
| Chen et al. [40] | 2025 | Survey | ● | ● | ○ | ○ | ● | ● | ● | ● | ● | ● | Holistic synthesis |
| Chen et al. [42] | 2026 | SoK | ● | ● | ● | ○ | ● | ● | ● | ● | ● | ○ | Transformer inference benchmarks |
| Ma et al. [127] | 2026 | Survey | ● | ● | ● | ○ | ● | ● | ○ | ● | ● | ○ | LLM inference, hardware co-design |
| **This Work** | **2026** | **SoK** | ● | ● | ○ | ○ | ● | ● | ● | ● | ● | ● | **Low-level protocol analysis, Conversion protocols, Genealogy** |

## Appendix B. Preliminaries: MPC Primitives

TABLE 10: List of notation and abbreviations.

[Table 10](../assets/supp_table/table-10.csv)

| Group | Symbol | Meaning |
| --- | --- | --- |
| Notation | $N$ | Number of parties |
| Notation | $t$ | Corruption threshold |
| Notation | $\ell$ | Size of the ring $\mathbb{Z}_{2^{\ell}}$ in bits |
| Notation | $p$ | Prime modulus of the field $\mathbb{F}_{p}$ |
| Notation | ${\ell_x}$ | Input magnitude in fixed-point arithmetic |
| Notation | $n$ | Vector size, unless mentioned explicitly |
| Notation | $\mu / \nu$ | Input/Output bitwidth in mixed computation |
| Notation | $f(\cdot)$ | Function |
| Notation | $\Lambda$ | Computational security parameter |
| Notation | $\kappa$ | Statistical security parameter |
| Notation | $s$ | Slack in SPDZ2k [46], chosen such that $s - \log(s+1) \geq \kappa$ |
| Notation | $k$, $\sigma$ | Protocol-specific extra bits, as defined in the cited work (Appendix D) |
| Notation | $\mathsf{CT}$ | Size of an HE ciphertext |
| Notation | $\mathsf{a / r / m}$ | additive / replicated / masked secret sharing |
| Notation | $\xleftarrow{\$_{i,j}} M$ | Uniform random sampling from a set M from a shared PRNG seed between parties $P_i$ and $P_j$. |
| Abbreviations | Sec. | Security |
| Abbreviations | Tech. | Technique |
| Abbreviations | Comm. | Communication |
| Abbreviations | SH | Semi-honest security |
| Abbreviations | HM / DM | Honest / Dishonest Majority |
| Abbreviations | A$^C$ / A$^S$ | Malicious client / server |
| Abbreviations | A / F / R | Security with Abort / Fairness / Robustness |
| Abbreviations | Cov | Covert Security |
| Abbreviations | TTP | Trusted Third Party |
| Abbreviations | BT | Beaver Triples |
| Abbreviations | A-B-G | Arithmetic-Boolean-Garbled |
| Abbreviations | PRNG | Pseudo-random number generator |
| Abbreviations | O | Outsourcing Model |
| Abbreviations | C-S | Client-Server Model |

**Oblivious Transfer.** Oblivious transfer (OT), first introduced by Rabin [145], is a two-party protocol in which a sender transmits information to a receiver in a manner that preserves mutual privacy. Specifically, the receiver learns exactly one of the sender's messages without gaining any information about the others, while the sender remains oblivious to the receiver's choice. This primitive was later generalized to the _1-out-of-$N$ OT_, denoted by $OT_1^N$. In this setting, the sender's input is a tuple $(x_0, \ldots, x_{N-1})$, and the receiver's input is an index $i \in [0,N-1]$. At the end of the protocol, the receiver obtains $x_i$ but learns nothing about $\{x_j\}_{j\neq i}$, while the sender learns no information about the index $i$.

**Garbled Circuits.** In his work on MPC [190], Yao introduced a two-party protocol that enables secure computation of any function expressed as a Boolean circuit under the semi-honest security model. Central to this construction is the notion of _garbled circuits_ (GC), which, at a high level, conceals the actual values carried on the wires of the Boolean circuit during its evaluation.

A GC is an encrypted representation of a Boolean circuit $C_f$ implementing a public function $f$. Consider a Boolean circuit where every gate has two input wires and one output wire. For each wire in the circuit, the _garbler_ assigns a pair of cryptographic keys (or labels), one corresponding to each semantic value, $0$ and $1$. The truth table of every gate is then _garbled_ by encrypting the label of the output wire under the labels of the input wires. After garbling all gates, the garbler sends the resulting garbled circuit $\text{GC}_{C_f}$ to the other party, called the _evaluator_, along with the labels corresponding to the garbler's input. The evaluator acquires the labels for its own input by engaging in a $OT_1^2$ protocol with the garbler acting as the sender. Finally, the evaluator computes the function by iteratively decrypting the garbled truth tables using the obtained wire labels in topological order.

**Secret Sharing.** Secret sharing enables the distribution of a secret value among multiple parties such that only a qualified subset of parties can reconstruct the secret, while any subset of parties outside the qualified set learns nothing about it. For instance, in additive secret sharing among $n$ parties, a secret $x$ is divided into $n$ shares $x_i,\, i=1,\ldots,n$, with party $i$ holding $x_i$ and satisfying $x = \sum_{i=1}^n x_i$.

Different variants of secret sharing exist. _Threshold secret sharing_, such as Shamir's scheme [160], or Replicated Secret Sharing (RSS), allows reconstruction only if at least $t+1$ parties participate, where $t$ is the corruption threshold. In contrast, _full-threshold schemes_, such as additive secret sharing, require all parties' shares for reconstruction. For stronger security guarantees in adversarial models, _Verifiable Secret Sharing_ (VSS) and its variants have been proposed.

In secret-sharing-based protocols, the general paradigm is to begin by secret sharing the inputs. The parties then interactively compute the function in such a way that after every operation, the result remains secret-shared under the same semantics. This process continues until the complete function evaluation is obtained in secret-shared form. Finally, the secret-shared output is reconstructed and revealed to a designated party.

**Function Secret Sharing.** Function Secret Sharing (FSS) [25] extends the notion of secret sharing from values to functions, by distributing a function among multiple parties such that the function itself remains hidden. This contrasts with traditional secret-sharing schemes, where the focus is on keeping the input values secret. While FSS introduces additional computational overhead, it reduces communication and round complexity: to evaluate a gate on a masked input, each party transmits only a single group element in one round of interaction. This makes FSS attractive on slow networks, and hardware acceleration can offset the extra computation.

FSS is widely used in privacy-preserving machine learning (PPML), mostly in the two-party computation (2PC) setting [78], [79], [92], [158]. Owing to the computational overhead in preprocessing, most of these schemes rely on a helper or dealer to assist the computation. For a full treatment of constructing secure computation from FSS, we refer the reader to Boyle et al. [27].

**Homomorphic Encryption.** Homomorphic Encryption (HE) allows computations to be performed directly on encrypted data such that, upon decryption, the result corresponds to the outcome of the same computation on the original plaintext. Formally, a cryptosystem $E$ is said to be $\boxplus$-homomorphic if there exists a ciphertext operation $\boxtimes$ satisfying

$$
\mathrm{Dec}\big(E(m_1) \boxtimes E(m_2)\big) = m_1 \boxplus m_2.
$$

Classical examples include the RSA [155] and ElGamal [73] cryptosystems, which are _multiplicatively homomorphic_, and the Paillier cryptosystem [136], which is _additively homomorphic_. A Fully Homomorphic Encryption (FHE) scheme supports both additive and multiplicative homomorphisms, thereby enabling arbitrary computation over encrypted data.

In the context of MPC-based PPML frameworks, HE is often used in the preprocessing phase to generate correlated randomness such as Beaver triples and matrix triples, which are needed for secure multiplication of values and matrices. More recent MPC–HE hybrid approaches use HE to evaluate linear layers (e.g., convolutions), while relying on MPC protocols for the computation of non-linear layers.

While HE schemes are attractive due to their low communication overhead, they often incur substantial computational costs. Much ongoing research therefore accelerates HE through better algorithms, system-level optimizations, and specialized hardware.

## Appendix C. MPC Design-based Systematization

In this section, we first present a decision graph based on our taxonomy of frameworks across five design dimensions (Appendix C.1). We then review PPML frameworks from two complementary perspectives. First, we present a systematic classification that compares frameworks in terms of the number of parties, underlying cryptographic techniques, secret-sharing semantics, and security models (Appendix C.2). Second, we provide a genealogy of these frameworks in Figure 3, illustrating how protocol designs have evolved from generic secret-sharing approaches to function-dependent schemes, hybrid MPC–HE constructions, and Transformer-specific optimizations (Appendix C.3). Together, they show what current PPML frameworks support and how their designs evolved.

### C.1. Decision Graph

Our taxonomy distinguishes MPC-based PPML frameworks across five cryptographic-design dimensions: algebraic structure, threat model, execution phase, deployment mode, and network setting. These dimensions describe important protocol properties, but they do not directly provide a selection procedure for practitioners. Figure 2 therefore presents a heuristic decision graph that maps high-level application requirements to relevant regions of the taxonomy.

The first decision concerns the deployment mode. In a client–server deployment, the client typically supplies private input and the server provides a model or computational service. In an outsourcing deployment, multiple computing parties instead jointly evaluate the function over secret-shared inputs. Because the two settings imply different party roles and trust assumptions, the graph treats them as separate branches from the root.

Client–server frameworks commonly operate under a dishonest-majority assumption. The next question is which performance objective dominates: throughput over many queries or latency of a single query. Frameworks optimized for low latency are typically hybrid: they use HE for linear layers to keep the round count low, and use FSS or GCs rather than SS-based methods for non-linear layers, trading additional communication for fewer rounds. Panther [71] and Jaguar [93] focus on optimizing the linear-layer component of this hybrid design, while BumbleBee [122] and PrivTI [125] instead target the non-linear component, with particular attention to Transformer architectures.

For outsourcing deployments, the first question is instead whether the computing parties can assume an honest majority. Under that assumption, the relevant follow-up question is which preprocessing model the application can support: online-only protocols that avoid an explicit offline phase, function-independent preprocessing that is reusable across different functions or executions, and function-dependent preprocessing that is generated for one specific workload, trading extra offline computation and storage for a faster online phase.

Applications that cannot support function-dependent preprocessing may fall back on online-only protocols or reusable function-independent preprocessing, e.g., ABY3 [132], Falcon [179], Fantastic Four [50], Zhou et al. [206], and AdamInPrivate [12]. When function-dependent preprocessing is acceptable, candidates include ASTRA [38], BLAZE [139], SWIFT [102], Tetrad [104], Trident [39], FLASH [33], and Trio/Quad [83]. Note that the preprocessing model alone does not fix the security level: semi-honest, active, fair, and robust guarantees still need to be checked separately for each framework.

The same semi-honest-versus-malicious question also arises whenever an honest majority cannot be assumed, whether because the outsourcing parties lack that guarantee, or because a client–server deployment has instead prioritized throughput over the hybrid, low-latency design discussed above. Malicious dishonest-majority frameworks commonly authenticate secret shares with MACs or related integrity mechanisms, as in MD-ML [193], MD-SONIC [201], SMASH [126], and FANNG-MPC [2]. With a dealer, FSS-based protocols with authenticated keys achieve malicious security cost-effectively, as Shark [77] demonstrates. In the client–server setting specifically, some solutions instead provide one-sided malicious security: Muse [107], SIMC [37], and CRISP [70] protect against a malicious client, while Fusion [60] is statistically secure against a malicious server.

Semi-honest protocols for throughput-oriented 2PC settings span a wide range of techniques, and the next question along this branch is whether the computing parties are themselves computationally constrained. When compute is not the bottleneck, FSS-based protocols are attractive despite their high computational cost and large precomputed keys, as in Orca [92] and AriaNN [158].

When the computing parties are computationally constrained, FSS's online cost makes it unattractive regardless of dealer availability. A dealer only removes the preprocessing cost, not the cost of evaluating FSS keys online, so the relevant question instead becomes whether the protocol can rely on a preprocessing dealer at all. Without a dealer, SS-based protocols offer a lighter-weight alternative: they have a simpler preprocessing phase but require more communication and more rounds during the online phase, as in ABY2.0 [138] and the dealer-free variant of SecureML [133]. When a trusted dealer is permitted, correlated randomness can instead be precomputed to speed up execution: SHAFT [95] and SecFormer [124] follow this approach, and SecureML's two-party variant [133] can equally be instantiated with a dealer to generate Beaver triples. If a trusted dealer is not permitted and the preprocessing overhead is impractical, distributed-dealer approaches, such as FANNG-MPC [2], may be considered.

No single procedure can select the right framework for every application. The decision graph is therefore only a first-stage filter: the final choice must still account for the number of parties, the supported training or inference operations, the arithmetic domain, model architecture, network topology, hardware availability, implementation maturity, engineering effort, and operational cost.

[Figure 2](../assets/figure/figure-2.jpg)

Figure 2: Heuristic decision graph for narrowing the choice of an MPC-based PPML framework. Leaf nodes show representative, non-exhaustive protocol families and frameworks. The final choice must additionally account for the party count, supported ML functionality, arithmetic domain, network and hardware characteristics, and implementation maturity.

### C.2. Systematic Overview and Classification

TABLE 11: Systematic overview of 2PC frameworks. (●) denotes availability, (◐) partial availability and (○) unavailability. Abbreviations are defined in Table 10.

[Table 11](../assets/supp_table/table-11.jpg)

> <sup>1</sup> Training of LinReg and LogReg only. <sup>2</sup> Dealer in the offline phase. <sup>3</sup> Online phase. <sup>4</sup> Implementation not public. <sup>5</sup> Federated fine-tuning. <sup>6</sup> Only primitives (no ML functionalities). <sup>7</sup> No costs for offline phase.

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [framework scope](framework-screening.csv).

TABLE 12: Systematic overview of 3PC and 4PC frameworks. (●) denotes availability, (◐) partial availability and (○) unavailability. Abbreviations are defined in Table 10.

[Table 12](../assets/supp_table/table-12.jpg)

> <sup>1</sup> Training of LinReg and LogReg only. <sup>3</sup> Online phase. <sup>4</sup> Implementation not public. <sup>5</sup> Only primitives (no ML functionalities). <sup>6</sup> No costs for offline phase.

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [framework scope](framework-screening.csv).

TABLE 13: Systematic overview of $N$-party ML frameworks. (●) denotes availability, (◐) partial availability and (○) unavailability. Abbreviations are defined in Table 10.

[Table 13](../assets/supp_table/table-13.jpg)

> <sup>1</sup> Implementation not public. <sup>2</sup> No costs for offline phase.

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [framework scope](framework-screening.csv).

TABLE 14: Overview of supported ML functionalities in 2PC frameworks. (●) indicates explicit protocol support, (◐) denotes availability of underlying primitives, and ○indicates no support.

[Table 14](../assets/supp_table/table-14.jpg)

> <sup>1</sup> Proposes underlying primitives needed for evaluation, but no dedicated protocol for the functionality. <sup>2</sup> Garbled Circuits.

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [operator coverage](framework-operators.csv).

TABLE 15: Overview of supported ML functionalities in multi-party frameworks. (●) indicates explicit protocol support, (◐) denotes availability of underlying primitives, and ○indicates no support.

[Table 15](../assets/supp_table/table-15.jpg)

> <sup>1</sup> Proposes underlying primitives needed for evaluation, but no dedicated protocol for the functionality. <sup>2</sup> Garbled Circuits.

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [operator coverage](framework-operators.csv).

Table 11, Table 12, and Table 13 present a unified classification of secure computation frameworks for PPML in two-party, three- and four-party, and general $N$-party settings, respectively. Table 11 lists 2PC frameworks chronologically, detailing the number of parties (including dealer-assisted settings), cryptographic techniques such as Secret Sharing (SS), Homomorphic Encryption (HE), Oblivious Transfer (OT), Garbled Circuits (GC), and Zero-Knowledge Proofs (ZK), deployment setting, and security model, ranging from semi-honest to malicious, including dishonest-majority and asymmetric corruption. It further indicates whether the framework supports training, inference, or both, and distinguishes between theoretical and experimental evaluations, noting when implementations are unavailable.

Table 12 extends this classification to three- and four-party frameworks, while Table 13 covers general multi-party settings, contrasting dishonest-majority approaches with honest-majority designs. Finally, Table 14 summarizes neural network layer support in 2PC frameworks, including linear and convolutional layers, fixed-point truncation (probabilistic, stochastic, faithful), activations (ReLU, SoftMax, Sigmoid, GELU, SiLU), and normalization, whereas Table 15 provides the corresponding details for three-, four-, and general $N$-party settings.

### C.3. Genealogy

Figure 3 illustrates the genealogy of MPC protocols and frameworks for PPML, organized from top to bottom into four main categories.

At the top, we present protocols based on additive, function-independent secret sharing. These approaches employ generic preprocessed shares that are independent of the target function, offering broad applicability but often incurring higher online communication costs. The second category comprises masking-based, function-dependent secret sharing protocols, where preprocessing is tailored to the specific target function. This specialization enables the generation of correlated randomness, such as for dot products, in the offline phase. This reduces the cost of expensive operations and improves online efficiency. The third tier includes hybrid MPC–HE frameworks, which integrate MPC with HE to optimize different computational phases, typically employing HE (with packing techniques) for arithmetic/linear layers, and MPC for non-linear operations. Each primitive thus handles the layers it evaluates most efficiently. Finally, at the bottom, we list Transformer-specific frameworks that adapt MPC, often incorporating FSS, to the architectural characteristics and computational patterns of Transformer models. Many of them optimize attention, that is, Softmax and its surrounding matrix products, and scale to models with billions of parameters.

In Figure 3, arrows depict the evolution of protocols, showing which works influenced or directly extended others: an arrow from $A$ to $B$ means that $B$ builds upon or directly follows $A$. Numbers inside circles indicate the number of computing parties, while shield icons mark protocols designed for a malicious security model.

[Figure 3](../assets/figure/figure-3.jpg)

Figure 3: Genealogy of MPC protocols and frameworks for PPML. An arrow $A \rightarrow B$ indicates that $B$ builds upon or follows $A$. Shield icons indicate a malicious security model. Numbers in circles show the number of parties. Superscript $\dagger$ marks use of a helper in the offline phase. $D$ denotes a dishonest-majority setting. $C$ indicates a known corrupted party in an asymmetric setting. Protocols supporting both semi-honest and malicious models are shown as malicious.

TABLE 16: Categorization of PPML frameworks by MPC design. ‘-’ denotes not applicable.

[Table 16](../assets/supp_table/table-16.jpg)

TABLE 16: Categorization of PPML frameworks by MPC design (continued).

[Table 16 (continued)](../assets/supp_table/table-16-continued.jpg)

*Table retained as an image; cells were not reliably transcribed.* Searchable rows: [design and deployment](framework-design.csv).

## Appendix D. ML Architecture based Systematization

This section presents supplementary details on the ML-architecture-based systematization introduced in Section 4.

**Cost model.** All cost tables in this section report communication in total bits for a single evaluation of the functionality (batch size one), separated into offline (input-independent) and online (input-dependent) phases, together with the number of online rounds where the table has a rounds column. Values are expressed in the ring size $\ell$, vector length $n$, computational and statistical security parameters $\Lambda$ and $\kappa$, and, for mixed computation, the input/output bitwidths $\mu$ and $\nu$ (Table 10). $N$ is the number of parties, $t$ the corruption threshold, and $k$, $s$, and $\sigma$ the extra bits (slack or statistical security) of the respective protocol, as defined in the cited work. Unless stated otherwise, costs are for the semi-honest variant of each protocol. “-” denotes a phase that does not exist or is not reported, and asymptotic $\mathcal{O}(\cdot)$ entries are given where the original work provides no concrete constants. Costs are taken from the original works or derived from their protocol descriptions, and all entries were verified against the protocol descriptions. Where a work reports a different figure, we follow the protocol description and note the discrepancy.

### D.1. Multiplication and Convolution

We outline the main approaches to evaluating multiplications and convolutions, which form the computational core of linear layers. We distinguish between MPC-based methods (Appendix D.1.1) and MPC-HE-based methods (Appendix D.1.2), the latter being predominantly used in asymmetric client–server scenarios. Appendix D.1.3 provides a detailed discussion of HE-based encoding schemes for efficient matrix multiplication and convolution. We omit a dedicated analysis of MPC-based matrix and convolution evaluation, as their construction follows naturally from the techniques described in Appendix D.1.1, as discussed in Section 4.1.2. Table 17 summarizes the costs of various 2PC dot-product protocols, while Table 18 presents results for settings with more than two parties.

TABLE 17: Theoretical cost analysis in total bits for dot-product functionality with two parties. Superscript $\mathsf{Tr}$ denotes a cost for a protocol for dot-product with truncation. Notation and abbreviations are defined in Table 10.

[Table 17](../assets/supp_table/table-17.jpg)

*Table retained as an image; cells were not reliably transcribed.*

TABLE 18: Theoretical cost analysis in total bits for dot-product functionality in three, four and $N$ party settings. Superscript $\mathsf{Tr}$ denotes a cost for a protocol for dot-product with truncation. Notation and abbreviations are defined in Table 10.

[Table 18](../assets/supp_table/table-18.jpg)

*Table retained as an image; cells were not reliably transcribed.*

#### D.1.1. MPC-based Multiplication

We analyze multiplication methods based on MPC techniques, organized by the number of parties involved (two, three, four, and general $N$-party settings), since the available approaches vary with the assumed corruption thresholds.

**Two-party setting.** SecureML [133] was the first ML-focused framework for two-party computation, building on ABY [56]. ABY introduced mixed-protocol computation with efficient conversions across arithmetic, Boolean, and garbled circuit domains. Multiplication relies on Beaver triples [19], generated either via LHE-based pre-processing (using Paillier [136] or DGK [53]), which reduces communication but incurs costly public-key operations, or via OT-based methods, which are cheaper computationally but increase communication and rounds. SecureML further extended Beaver triples to matrix-matrix multiplication, greatly improving efficiency for large models.

Chameleon [154] proposed an alternative based on the Du–Atallah protocol [63], also used in Sharemind, which uses a semi-honest helper. Chameleon shifts this helper's role to the offline phase, an idea later generalized via function secret sharing (FSS) [27], where the helper provides FSS keys (essentially Beaver-like randomness). This approach underlies several recent frameworks [78], [81], [158], [177], [191].

Among secret-sharing-based protocols, ABY2.0 introduced a masked sharing scheme that uses function-dependent preprocessing and achieved constant online communication for dot products. Subsequent works optimized communication via mixed-precision protocols: SirNN [149] extended Beaver-triple-style multiplication to mixed bit-widths using OT-based preprocessing, further advanced by SecFloat [148] and Rathee et al. [147] for floating-point arithmetic. In the FSS paradigm, LLAMA [79] achieved vector-size-independent dot products for mixed-bitwidths, a strategy later adopted by Orca [92].

**Three-party setting.** In the semi-honest setting, ABY3 [132] extended 2PC protocols of SecureML to the 3-party setting using the RSS scheme of Araki et al. [11]. SecureNN introduced Beaver-triple-based multiplication with a helper, which CrypTFlow [105] optimized using pairwise PRNGs and further extended with a compiler that upgrades semi-honest protocols to malicious security via trusted execution environments (TEEs). Other frameworks, including Falcon [179], SecureQ8 [49], and PUMA [62], use RSS to enable efficient one-round multiplication and dot-product protocols. In an orthogonal line of research, works like ASTRA [38], Meteor [61], and Trio [83] reduce online cost further via masked RSS, enabling two-party online computation. This approach is also adopted by Lu et al. [121], while pMPL [164] and SecureCART [172] explore a privileged-party model for reconstruction using BT-based multiplication in a vector-space sharing setting.

For malicious security, RSS-based multiplication protocols largely build on the work of Araki et al. [11], employing verified Beaver triples or cut-and-choose techniques [10], [46], [65], [72]. Frameworks such as ABY3, Falcon, and ASTRA extend these ideas to PPML protocols over rings. More recent approaches, including Boneh et al. [22], Boyle et al. [28], BLAZE [139], and SWIFT [102], use distributed ZK proofs to achieve communication-efficient dot products, albeit with higher computational cost. Among these, protocols like ASTRA, BLAZE, and SWIFT rely on function-dependent preprocessing to reduce online communication in multiplication and dot products.

Finally, DEtI [31] adapts 2PC client–server protocols by adding a semi-honest client, thereby tolerating one malicious corruption in an honest-majority setting. Its design builds on ASTRA [38], combining the triple-sacrifice technique of Eerikson et al. [65] with distributed ZK proofs from [22], [28].

**Four-party setting.** In the 4PC setting, the presence of an additional honest party eliminates expensive pre-processing of a malicious 3PC protocols and enables constant communication for dot products. Consequently, most 4PC frameworks considered here achieve preprocessing and online communication costs independent of vector size. PrivPy [109] is an exception ($8n\ell$ online, Table 18). The common structure across protocols is that parties first compute locally, obtaining the output in a different sharing format, and then perform a re-sharing step.

In the semi-honest model, PrivPy [109] introduced a 4PC RSS-based protocol, mirroring the 3PC approach: local computation followed by re-sharing to RSS. Force [48] minimized communication by using a 2-party additive sharing scheme, where multiplication is local and re-sharing requires only one ring element per party. Gordon et al. [75] were the first to propose a 4PC framework with abort and GOD security, though relying on costly public-key cryptography. Trident [39] introduced the first concretely efficient malicious PPML framework by exploiting three honest parties, avoiding these expensive techniques.

Robustness in 4PC frameworks typically depends on identifying a trusted party. FLASH [33], SWIFT [102], and Tetrad [104] all follow this approach, adapting it to their respective sharing schemes. Quad [83] builds on Tetrad's scheme to support heterogeneous networks, with security against abort. Fantastic Four [50] considered a restricted form of _private robustness_, wherein player elimination is performed instead of relying on a trusted party in the event of a corruption detection.

**Multi-party setting.** In the $N$-party dishonest-majority setting, FANNG-MPC [2] was the first concretely efficient PPML framework. Its key contribution is accelerating pre-processing by relying on multiple untrusted dealers, while trusting only a subset. Linear layers are evaluated using standard Beaver multiplication, with pre-processing based on leveled homomorphic encryption (LHE) in an SPDZ$_{2^k}$-like manner [46]. Concurrently, MD-ML [193] also built on SPDZ$_{2^k}$ techniques but without additional dealers. More recently, MD-SONIC [201] reduced communication complexity further by integrating zero-knowledge proofs. Zhou [206] took a different approach by adopting Shamir secret sharing over Galois rings with packing for efficient dot-product, using standard Damgård-Nielsen [54] protocol.

#### D.1.2. Hybrid MPC-HE-based Multiplication

In the two-party client-server computation model, linear layers are evaluated using leveled homomorphic encryption (LHE) to accommodate computational asymmetry. We categorize the frameworks based on their high-level approaches to linear layers in general. In Appendix D.1.3 we expand on our analysis focusing on concrete instantiations for evaluating matrix multiplications and specialized protocols for convolutions.

The first framework in this domain, MiniONN [115], introduced oblivious inference, employing standard Paillier encryption. Gazelle [94] improved upon MiniONN by using a more efficient PAHE instantiated with the BFV scheme [68]. Delphi [131] further enhanced online efficiency by shifting the costly LHE operations to the offline phase.

CrypTFlow2 [150] offers two approaches for evaluating linear layers based on the specific setting: an OT-based Beaver triple multiplication method and an LHE-based pre-processing model inspired by Delphi. GALA [199] introduces a “plug-and-play” HE-based linear layer that plugs into existing frameworks such as Gazelle, Delphi, and CrypTFlow2 to accelerate dot products and convolutions. Similarly, HELiKs [17] designs new approaches for matrix multiplication and 3D convolutions building on RLWE-based LHE schemes.

Cheetah [89] builds upon CrypTFlow2 [150] to enhance LHE-based linear layer efficiency. Recent examples in the semi-honest 2PC client-server model are Panther [71], which proposes a custom HE scheme to make linear layers more efficient, and Jaguar [93], which speeds up private CNN inference with power-of-two homomorphic arithmetic.

All the above frameworks assume a semi-honest security model. However, Muse [107] demonstrated an attack by a malicious client, which calls for stronger security guarantees. To maintain efficient constructions while addressing malicious security, Muse assumes a semi-honest server. Subsequent works, such as SIMC [37], SIMC2.0 [183] and CRISP [70], introduce further optimizations. To ensure security against malicious clients, these frameworks rely on SPDZ [55]-style MACs for authenticated shares and zero-knowledge proofs (ZK-proofs) to validate ciphertext formation on the client side. The core structure of these schemes is derived from the Overdrive MPC framework [97], simplified by assuming a semi-honest server.

On the other hand, a malicious server might learn sensitive information from a client's input, or deliberately evaluate an inference with a lower accuracy model. Fusion [60] is the only work we found that targets a malicious server and a semi-honest client. They use _cut-and-choose_-like techniques, with the client shuffling its input among random publicly available samples. Upon query result, the client verifies correctness by verifying the results on the public samples. They evaluate linear layers using standard semi-honest protocols from previous works [56], [89], [131], [150].

#### D.1.3. HE-based Matrix Multiplication and Convolution

In the following we dive into encoding-specific approaches of hybrid MPC-HE frameworks and their techniques for evaluating large matrix multiplications and convolutions. We differentiate between two main approaches: _SIMD slot-based encoding_ and _coefficient encoding_.

**Conv/MatMul in SIMD Form.** Starting with Gazelle [94], many frameworks use SIMD slot packing for linear layers via the diagonal method: each generalized diagonal of the weight array is encoded in a separate plaintext polynomial. The linear transform is computed by repeatedly rotating the encrypted input to align slots, multiplying by the corresponding diagonal plaintext, and accumulating the partial sums. The result is packed into a single ciphertext [17], [21], [131], [199], [204]. This requires roughly one plaintext–ciphertext multiplication per diagonal and about the same number of rotations, with rotations being the dominant cost. Gazelle mitigates this with hoisted automorphisms (decompose once, reuse across many rotations) to amortize rotation overhead. BOLT [137] reduces expensive homomorphic rotations and communication by (1) introducing a compact column-packed encoding for ciphertext–plaintext multiplication that fully utilizes ciphertext slots, and (2) adapting the baby-step giant-step (BSGS) strategy to perform rotations later on partial sums at the column level. BLB [184] improves private Transformer inference by (1) fusing fine-grained adjacent linear operators to reduce MPC-HE conversions, (2) introducing a secure CKKS-MPC conversion protocol to support fused linear operations under CKKS, and (3) designing a rotation-efficient protocol for fused matrix multiplications that exploits attention structure (multi-head packing) and BSGS techniques to lower homomorphic rotations.

**Conv/MatMul in Coefficient Form.** Cheetah [89] demonstrated convolution using polynomial multiplication directly. It encodes input tensors as polynomial coefficients and encodes filters in reversed order so that the polynomial product corresponds to the convolution sum. This coefficient representation avoids costly HE rotations entirely. For matrix-vector multiplication (MVM), Cheetah used a row-major coefficient encoding. Rhombus [85] introduced a column-major variant that is more efficient for “tall” matrices. For larger matrix-matrix multiplication (MMM), frameworks extend these ideas: Iron [80] transforms convolutions into equivalent matrix multiplications, then packs matrix blocks into polynomial coefficients such that each HE multiplication yields a partial output block. This approach eliminates ciphertext rotations but requires duplicating certain input data across coefficients, introducing redundancy. BumbleBee [122] builds on Cheetah's $MVM_{\text{coeff}}$ by employing ciphertext interleaving through PackRLWEs to support general MMM. This enables dense packing of output coefficients and reduces communication overhead by minimizing wasted ciphertext slots and lowering the need for costly homomorphic automorphisms. Each coefficient-based method (Cheetah [89], Rhombus [85], Iron [80], BumbleBee [122]) thus navigates a balance between communication (ciphertext count and size) and computation (HE multiplications and automorphisms), depending on matrix dimensions. Jaguar [93] avoids expensive number-theoretic transforms in ciphertext-plaintext multiplications by using a power-of-two FHE ciphertext modulus matching the plaintext domain. They evaluate convolutions using scalar-polynomial products and coefficient shifts only, achieving low computation cost for the computing server.

### D.2. Truncation

TABLE 19: Theoretical cost analysis in total bits for truncation functionality. We depict the costs for truncation of $k$ bits in a ring $\mathbb{Z}_{2^{\ell}}$. Notation and abbreviations are defined in Table 10.

[Table 19](../assets/supp_table/table-19.jpg)

*Table retained as an image; cells were not reliably transcribed.*

Truncation is a non-linear operation in MPC and therefore computationally expensive. Unlike activation functions, which appear only occasionally, truncation must be applied after every multiplication to prevent overflow, making efficient protocols critical for ML performance in MPC. While traditionally truncation protocols were combined with multiplication protocols, latest works considered fusing the truncation layer with activation functions or delaying truncations in the context of PPML for efficiency [2], [82].

SecureML [133] proposed a 2-party probabilistic truncation protocol requiring only local operations. This efficient method was later adopted in 2PC frameworks such as Delphi [131], AriaNN [158], ABY2.0 [138], and Pika [177], as well as extended to 3- and 4-party settings [48], [83].

CrypTFlow2 [150] introduced the first concretely efficient protocol for faithful truncation beyond garbled circuits. Subsequent works, such as Cheetah [89] and Panther [71], improved performance by relaxing requirements and adopting stochastic truncation. SirNN [149] extended CrypTFlow2's approach to mixed-bitwidth arithmetic, while SecFloat [148] adapted it for floating-point computations. In the FSS domain, LLAMA [79] and Sigma [78] develop faithful truncation protocols based on DCFs and DPFs, respectively. Motivated by security concerns raised by Li et al. [110], Orca [92] developed a secure stochastic truncation protocol.

In the three-party setting, ABY3 [132] generalized SecureML's 2PC probabilistic truncation to replicated secret sharing, building on the work of Catrina and de Hoogh [35], later extended to active security over rings by Damgård et al. [51]. This approach was later adopted in several frameworks [61], [62], [105], [109], [178], [179]. However, the heavy communication cost of its preprocessing phase remains a major bottleneck. To mitigate this, later works proposed improvements using masked secret sharing schemes [33], [39], [102], [139]. MaSTer [195] further eliminates preprocessing by introducing a lightweight post-processing check, allowing an adversary to alter the least significant bit (LSB) of the output. Follow-up work by Zbudila et al. [194] shows that this extended adversarial model remains secure in practical settings. Note, that evaluations of a technique for a given functionality are largely independent of the number of parties and the security level. For instance, SecureML's semi-honest two-party truncation [133] was later adapted to three-party protocols in ABY3 [132] and malicious security in MaSTer [195] as described above.

SecureQ8 [49] introduced a stochastic truncation scheme that avoids the need for a large gap between share magnitudes and the ring size, later adapted by Fantastic Four [50]. Faithful truncation over rings is also available in the multi-party setting, e.g., via edaBits [66], at a higher cost than probabilistic or stochastic truncation.

We summarize the theoretical costs of different truncation protocols in Table 19, including only those frameworks that propose novel truncation methods with sufficient detail for precise cost analysis.

### D.3. Non-linear Layers

We examine protocols for non-linear layers, including ReLU, Sigmoid, Softmax, GELU, and normalization. We first introduce the core primitive underlying these operations: the comparison protocol.

#### D.3.1. Comparison

SecureML [133], the first work in privacy-preserving machine learning, addresses the challenge of computing non-linear comparison function using mixed-protocol computation from ABY [56], where parties convert secret shares to the boolean domain to locally extract the most significant bit (MSB). This technique is later refined by ABY2.0 [138] and generalized to the 3-party and 4-party settings by ABY3 [132] and Tetrad [104], as well as Trident [39], respectively. These constructions typically rely on costly ripple carry adder (RCA) circuits or more efficient parallel prefix adders (PPA). While some works integrate such constructions into custom secret sharing schemes [33], [102], [139], others adopt more general-purpose primitives such as edaBits [66] or Rabbit [128], as seen in [48], [50], [164].

Another line of work focuses on evaluation of non-linear comparison using GCs [37], [44], [94], [107], [115], [117], [118], [131], [154], [157], [183].

AriaNN [158] employs a probabilistic comparison based on FSS construction of Boyle et al. [26]. Their failure probability of the comparison protocol depends on the input magnitude relative to the ring size. LLAMA [79] subsequently improves this by designing a deterministic variant based on the FSS construction of Boyle et al. [24]. FssNN [186] advances this line of work by reducing distributed comparison function (DCF) key sizes, and stands out as the only framework to propose dedicated protocols for FSS key generation, thereby eliminating the need for a trusted dealer. SecureCART [172] uses a setting with a privileged party in combination with FSS based on the construction of Boyle et al. [24].

The A2B- and GC-based techniques above suffer from high communication overhead. To address this, several frameworks design protocols in arithmetic secret sharing, aiming to reduce communication at the expense of increased round complexity. CrypTFlow2 [150] builds on the idea of Garay et al. [74], reducing comparison to several fractional comparisons on input segments evaluated via OTs. Cheetah [89] further optimizes this approach and improves communication efficiency.

In contrast, SecureNN [178] simplifies MSB computation by reducing it to the evaluation of the LSB of a doubled value within an odd modulus field, requiring a switch from standard ring-based secret sharing to an odd ring structure. This technique is also used in CrypTFlow [105], Falcon [179], Meteor [61], or AdamInPrivate [12].

Finally, the Bicoptor family of works [208], [209] evaluate comparison using multiple (local) truncations with the help of a “helper” party present in the online phase.

#### D.3.2. ReLU

TABLE 20: Theoretical cost analysis in total bits for ReLU functionality. Notation and abbreviations are defined in Table 10.

[Table 20](../assets/supp_table/table-20.jpg)

*Table retained as an image; cells were not reliably transcribed.*

The rectified linear unit (ReLU), defined as

$$
\mathrm{ReLU}(x) = \mathrm{max}(0,x) \,,
$$

is the predominant activation in contemporary deep learning, used extensively across neural network and transformer architectures.

In the following we outline the main approaches for evaluation of ReLU in MPC. We present the theoretical complexity costs of different frameworks for the ReLU functionality in Table 20. Only frameworks that thoroughly describe their ReLU protocol and allow for precise cost analysis are included.

**Comparison + Multiplication.** The ReLU function can be written as $\mathrm{ReLU}(x) = \mathbf{1}(x>0)\cdot x$, where $\mathbf{1}(X)$ is the indicator function that returns $1$ if the statement $X$ is true and $0$ otherwise. As a result, the most common approach for evaluating ReLU comprises evaluation of the comparison function followed by multiplication. This approach is widely adopted across multiple frameworks [79], [102], [132], [133], [138], [139], [158], [178], [179], [208], [209].

**Garbled Circuits.** Several works, mainly in the client-server setting, evaluate the ReLU function entirely in GCs [44], [94], [107], [115], [154], [157]

**Approximation.** Delphi [131] approximates ReLU with the square function $\mathrm{ReLU}(x) \approx x^2$ and combines it with precise GC evaluation to minimize communication overhead maximizing accuracy, thanks to their strategic planner choosing which activation can be cheaply approximated not to affect accuracy. MPCFormer [108] avoids comparisons entirely and approximates ReLU with a polynomial

$$
\mathrm{ReLU}(x) \approx 0.125  x^2 + 0.25x + 0.5 \,.
$$

#### D.3.3. Sigmoid

TABLE 21: Theoretical cost analysis in total bits for sigmoid functionality. Notation and abbreviations are defined in Table 10.

[Table 21](../assets/supp_table/table-21.jpg)

*Table retained as an image; cells were not reliably transcribed.*

The _sigmoid function_, also known as the _logistic function_, is widely used in logistic regression and as the activation function in the final layer of binary classification neural networks.

The logistic function is defined as:

$$
\sigma(x) = \frac{1}{1 + e^{-x}} \,.
$$

Below we describe the three main approaches to evaluating the _sigmoid_ function. In Table 21, we report the theoretical costs of Sigmoid across different frameworks, restricting attention to those that provide sufficient detail for precise cost analysis.

**Piecewise Polynomials.** The first attempt to evaluate the sigmoid function was taken by SecureML [133], who approximated sigmoid with a concrete piecewise polynomial:

$$
\begin{aligned}
\sigma(x) \approx
    \begin{cases}
        0 & x < -\frac{1}{2} \\
       x+\frac{1}{2} & -\frac{1}{2} \leq x < \frac{1}{2} \\
        1 & x \geq \frac{1}{2}
    \end{cases} \,.
\end{aligned}
$$

This crypto-friendly approximation requiring two comparison primitives and an evaluation of a linear function was later adopted by majority of PPML works [12], [33], [38], [39], [102], [104], [109], [132], [138], [162], [164], [178].

**Fourier Series Approximation.** Zheng et al. [205] follow the approach of Squirrel [123], approximating sigmoid with a degree-$M$ Fourier series expansion on a closed interval $[-a,a]$ around 0.

$$
\begin{aligned}
\sigma(x) & \approx \omega_0 + \sum_{i=1}^{M} \omega_i \sin{\frac{2\pi i x}{2^{\lceil \log_2{a} \rceil +1}}} \,.
\end{aligned}
$$

They find empirically $a=16$ and $M=5$ suffices for high accuracy. The coefficients $\omega$ are public constants computed using an integral over a closed domain $[-a,a]$, and the computation of $\sin$ can be reduced to local computations using trigonometric identities.

**LUT-based.** SirNN [149] and SecFloat [148] propose evaluating sigmoid precisely with a LUT-based approach based on the construction of Dessouky et al. [58]. While more precise, these are inherently more expensive than polynomial approximations.

#### D.3.4. Softmax

TABLE 22: High-level protocol approach analysis to the Softmax functionality. The Max+Exp+Rec method refers to a partitioned approach for each primitive (Maximum, Exponential, Reciprocal) separately. (●) indicates use of a particular method whereas (○) indicates the method is not employed. Additional abbreviations are defined in Table 10.

[Table 22](../assets/supp_table/table-22.csv)

| N | Sec. | Protocol | ReLU | Square | Iterative | LUT | Max+Exp+Rec | Piecewise Pol. | Exact | Tech. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | SH | SecureML [133] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS,GC |
|  |  | ABY2 [138] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS,GC |
|  |  | DeepSecure [157] | ○ | ○ | ○ | ○ | ○ | ○ | ● | GC |
|  |  | Pika [177] | ○ | ○ | ○ | ● | ○ | ○ | ○ | FSS |
|  |  | MPCFormer [108] | ○ | ● | ○ | ○ | ○ | ○ | ○ | SS,GC |
|  |  | East [59] | ○ | ○ | ● | ○ | ● | ○ | ○ | SS |
|  |  | Sigma [78] | ○ | ○ | ○ | ● | ● | ○ | ○ | FSS |
|  |  | Iron [80] | ○ | ○ | ○ | ● | ● | ○ | ○ | OT |
|  |  | CipherGPT [87] | ○ | ○ | ○ | ● | ● | ○ | ○ | OT |
|  |  | MPCViT [197] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS,GC |
|  |  | Primer [204] | ○ | ○ | ○ | ○ | ○ | ○ | ● | GC |
|  |  | PriFFT [191] | ○ | ○ | ● | ○ | ○ | ○ | ○ | SS |
|  |  | SecFormer [124] | ○ | ● | ● | ○ | ● | ○ | ○ | SS |
|  |  | SirNN [149] | ○ | ○ | ○ | ● | ● | ○ | ○ | OT |
|  |  | Nimbus [111] | ○ | ○ | ● | ○ | ● | ● | ○ | SS |
|  |  | Bolt [137] | ○ | ○ | ○ | ● | ● | ● | ○ | OT |
|  |  | BumbleBee [122] | ○ | ○ | ● | ○ | ● | ● | ○ | SS |
|  |  | Zheng et al. [205] | ○ | ○ | ● | ○ | ○ | ○ | ○ | SS |
|  |  | SHAFT [95] | ○ | ○ | ● | ○ | ○ | ○ | ○ | SS |
|  |  | Shark [77] | ● | ○ | ○ | ● | ○ | ○ | ○ | FSS |
|  |  | PrivTI [125] | ○ | ○ | ○ | ● | ○ | ● | ○ | SS |
| 3 | SH | PUMA [62] | ○ | ○ | ● | ○ | ● | ● | ○ | SS |
|  |  | CryptGPU [167] | ○ | ○ | ● | ○ | ● | ○ | ○ | SS |
|  | A | AdamInPrivate [12] | ○ | ○ | ● | ● | ● | ○ | ○ | SS,OT |
|  |  | Mosformer [43] | ○ | ○ | ○ | ● | ● | ○ | ○ | FSS |
| 4 | F | Trident [39] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS,GC |
|  |  | Tetrad [104] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS,GC |
| N | SH | Zhou [206] | ● | ○ | ○ | ○ | ○ | ○ | ○ | SS |
|  | A | SMASH [126] | ○ | ○ | ○ | ● | ○ | ○ | ○ | HE, SS |

Transformers introduce complex non-linearities such as Softmax, GELU, and Layer Normalization (LayerNorm), whose secure evaluation incurs significant cost [80], [108], [137] due to the necessity of computing complex math functions (exponentiation, square root or division).

In attention mechanisms, Softmax performs a normalized exponential transformation:

$$
\begin{aligned}
\mathrm{Softmax}(x_i) = \frac{\exp(x_i - \bar{x})}{\sum_{j=1}^d \exp(x_j - \bar{x})}, \quad \bar{x} = \max_j x_j.
\end{aligned}
$$

The two main challenges in secure Softmax are computing the exponential function and performing division.

**MPC-Friendly Approximations.** Several works replace the exponential function with low-degree, MPC-friendly functions:

$$
\begin{aligned}
\mathrm{Softmax}(x_i) & \approx \frac{F(x_i)}{\sum_{j=1}^d F(x_j)} \,, \\ \quad F(x) & =
    \begin{cases}
        (x + c)^2\text{ [108], [124]}\\
        \mathrm{ReLU}(x)\text{ [39], [133], [181], [206]} \,.
    \end{cases}
\end{aligned}
$$

These approximations reduce overhead but compromise accuracy. The division operation is often realised using a division circuit in GCs [39], [104], [133], [197], iterative methods [124] or LUTs [77]. Piranha [181] approximates the exponential with a similar non-linear function as ReLU, however, for efficiency, they compute the inverse in clear, compromising the privacy of the data.

**Polynomial Approximations.** Softmax exponentials can be approximated using Taylor, Maclaurin, or input-clipped exponentials:

- Keller and Sun [98] reduce exponentiation to base two using

$$
\begin{aligned}
\exp(x) = 2^{x\log_2e} \,.
\end{aligned}
$$

Given a fixed-point encoded secret $x$, they decompose the secret into the integer and the fractional part, using the identity $2^x = 2^{x_I}\cdot 2^{x_F}$, where $x=x_I + x_F$. The integer exponentiation can be reduced to a product evaluation following [52], whereas exponentiation of the fractional part can be approximated using a polynomial.

- BOLT [137] decomposes inputs into $x_i - \bar{x} = -\ln 2 \cdot z + p$ and approximates $\exp(p)$ with a 2-degree polynomial. The division is handled via reciprocal protocols.

- PUMA [62], East [59], CipherGPT [87], and BumbleBee [122] use clipped exponentials:

$$
\begin{aligned}
\exp(x) \approx
        \begin{cases}
            0 & x \leq T_{exp} \\
            (1 + x/2^r)^{2^r} & T_{exp} < x \leq 0
        \end{cases}
\end{aligned}
$$

with varying choices for $T_{exp}$ and $r$.

**Ordinary Differential Equation.** Zheng et al. [205], Shaft [95] and PriFFT [191] approximate Softmax directly using an ODE updated iteratively for $t$ iterations. However, to converge, this method requires

$$
\max_i x_i - \min_i x_i \leq t \,.
$$

As a result $t$ needs to be sufficiently large (in practice 128 or 256) to achieve reasonable accuracy [95]. Note that the computation and communication overhead grows linearly in $t$.

**Lookup Table (LUT) Techniques.** SirNN [149], Iron [80] and Sigma [78] precompute exponentials and reciprocals using LUTs. While fast, these incur higher communication. Sigma optimizes bit-widths to improve LUT performance. Shark [77] takes on a hybrid approach by approximating the exponential with ReLUs and computing division using optimised LUTs from LLAMA [79]. PrivTI [125] takes a hybrid approach of splitting the input into its fractional and integer part, approximating each individually. Integer part is approximated using a LUT-based approach, whereas the fractional part is approximated with a degree-4 polynomial.

**Garbled Circuits.** DeepSecure [157] and Primer [204] skip the optimization step of MPC-friendly approximations and use GCs to evaluate Softmax precisely.

Reporting exact theoretical costs for Softmax is inherently ambiguous: some works optimize a specific protocol for a fixed approximation method, whereas others propose approximation techniques that are protocol-agnostic. Accordingly, Table 22 summarizes the frameworks and their respective approaches, including only those that provide sufficient detail to enable meaningful comparison.

#### D.3.5. GELU

TABLE 23: Approximation of the GELU functionality expressed in terms of required MPC building block protocols. For LUTs, the number in brackets indicates the table size in the number of entries. Abbreviations are defined in Table 10.

[Table 23](../assets/supp_table/table-23.csv)

| N | Sec. | Protocol | LUT | Multiplication | Truncation | Comparison | Multiplexer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | SH | MPCFormer [108] | - | 1 | 1 | - | - |
|  |  | SirNN [149] | 6 ($2^8$) | 7 | 6 | 5 | 2 |
|  |  | Sigma [78] | 1 ($2^8$) | - | 1 | 2 | 3 |
|  |  | Iron [80] | 6 ($2^8$) | 6 | 5 | 5 | 2 |
|  |  | Bolt [137] | - | 3 | 4 | 2 | 2 |
|  |  | CipherGPT [87] | 1 ($2^6$) | 1 | 2 | 2 | 2 |
|  |  | Nimbus [111] | - | 1 | 1 | 2 | 1 |
|  |  | SecFormer [124] | - | 5 | 6 | 2 | 1 |
|  |  | BumbleBee [122] | - | 4 | 6 | 3 | 3 |
|  |  | SHAFT [95] | - | 2 | 2 | 2 | 2 |
|  |  | PrivTI [125] | - | 4 | 4 | 2 | 3 |
| 3 | SH | PUMA [62] | - | 4 | 4 | 3 | 3 |
|  | A | Mosformer [43] | 1 ($2^8$) | - | 1 | 3 | 3 |

Transformers favor the GELU (Gaussian Error Linear Unit) activation:

$$
\begin{aligned}
\mathrm{GELU}(x) = \frac{x}{2}\left(1 + \mathrm{erf}\left(\frac{x}{\sqrt{2}}\right)\right).
\end{aligned}
$$

This is approximated as [86]:

$$
\begin{aligned}
\mathrm{GELU}(x) \approx \frac{x}{2}\left(1 + \tanh\left(\sqrt{\frac{2}{\pi}}(x + 0.044715x^3)\right)\right).
\end{aligned}
$$

In the following we describe the different approximations of the GELU function, with concrete costs in terms of MPC primitives presented in Table 23. The table includes only frameworks whose protocol descriptions allow for precise cost analysis.

**Quadratic Approximation.** MPCFormer [108] uses the following quadratic approximation:

$$
\begin{aligned}
\mathrm{GELU}(x) \approx 0.125x^2 + 0.25x + 0.5,
\end{aligned}
$$

which is efficient but requires knowledge distillation to recover accuracy.

**Piecewise Polynomials.** BumbleBee [122] and PUMA [62] identify the linearity of GELU at input extremes and apply:

$$
\begin{aligned}
\mathrm{GELU}(x) \approx
    \begin{cases}
        0 & x < T_{exp} \\
        P^3(x) & T_{exp} \leq x < T^\prime_{exp} \\
        P^6(x) & T^\prime_{exp} \leq x < 3 \\
        x  & x \geq 3
    \end{cases} \,.
\end{aligned}
$$

BOLT [137] uses a symmetric polynomial over $|x|$ and adds $0.5x$. PrivTI [125] designed a custom three-piece approximation using a degree-8 polynomial:

$$
\begin{aligned}
\mathrm{GELU}(x) \approx
    \begin{cases}
        0 & x \leq -3.12 \\
        P^8(x) & -3.12 < x < 3.12 \\
        x  & x \geq 3.12
    \end{cases} \,.
\end{aligned}
$$

**LUT and Fourier-Based Methods.** SecFormer [124] approximates $\mathrm{erf}(x)$ via Fourier series over $[-1.7, 1.7]$. Iron [80], Mosformer [43] and Sigma [78] use LUTs to approximate $\tanh$. Sigma defines a correction term $\delta(x)$, calculated by LUT, for:

$$
\begin{aligned}
\mathrm{GELU}(x) \approx \mathrm{ReLU}(x) - \delta(x), \quad x \in [-4,4].
\end{aligned}
$$

#### D.3.6. Layer Normalization

LayerNorm [14] stabilizes model activations by normalizing feature-wise statistics:

$$
\begin{aligned}
\mathrm{LayerNorm}(x_i) = \frac{\gamma(x_i - \mu)}{\sigma} + \beta,
\end{aligned}
$$

where $\mu = \frac{1}{d}\sum_i x_i$, and $\sigma = \sqrt{\frac{1}{d}\sum_i (x_i - \mu)^2}$. While $\mu$ is easy to compute securely, $\sigma$ and especially its reciprocal require square root and division approximations.

**Iterative Methods.** Several works [7], [12], [125], [149], [158], [179] approximate the inverse square root with numerical methods such as Newton-Raphson or Goldschmidt's algorithm. These approximations require evaluation of linear operations based off an initial guess. SirNN [149] combines small LUTs with digit decomposition and iterative refinement, and SecFloat [148] also uses a LUT-based approach, while other alternatives involve expensive Taylor series expansion. Comet [185] proposed new plug-in method for approximating the initial guess without communication. SecureNN [178] takes iterative approach to division by a secret computing bit-by-bit long division algorithm. Falcon [179] relies on standard Newton-Raphson iterations, however, to achieve better performance their algorithm leaks $\alpha$, such that $2^\alpha \leq x < 2^{\alpha+1}$. PrivFormer [7] builds upon the idea of Falcon and preserves privacy by proposing a protocol for computing the $\alpha$ in the secret-shared form using repeated comparisons.

**LUT-Based.** CipherGPT [87], Mosformer [43] and Sigma [78] use LUTs for reciprocal square roots. Sigma optimizes representation via 13-bit floating-point encoding.

**Structural Rewrites.** Iron [80] simplifies LN to $x_i - \mu$ and fuses it with the next linear layer, though BOLT [137] notes this degrades accuracy.

Similar to the Softmax functionality, reporting exact theoretical complexities for the normalization operation is inherently ambiguous. As a result, in Table 24 we present an overview of the approaches adopted by different frameworks, focusing only on those described in sufficient detail and novelty to allow for meaningful analysis.

TABLE 24: High-level protocol approach analysis to the normalization functionality. (●) indicates use of a particular method whereas (○) indicates the method is not employed. Abbreviations are defined in Table 10.

[Table 24](../assets/supp_table/table-24.csv)

| N | Sec. | Protocol | Iterative | LUT | Piecewise Pol. | Exact | Tech. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | SH | DeepSecure [157] | ○ | ○ | ○ | ● | GC |
|  |  | SirNN [149] | ● | ● | ○ | ○ | SS |
|  |  | Llama [79] | ○ | ○ | ● | ○ | FSS |
|  |  | AriaNN [158] | ● | ○ | ○ | ○ | FSS |
|  |  | Sigma [78] | ○ | ● | ○ | ○ | FSS |
|  |  | SecFormer [124] | ● | ○ | ○ | ○ | SS |
|  |  | PrivTI [125] | ● | ○ | ○ | ○ | SS |
|  | A | Pika [177] | ○ | ● | ○ | ○ | FSS |
| 3 | SH | PrivFormer [7] | ● | ○ | ○ | ○ | SS |
|  |  | SecureNN [178] | ● | ○ | ○ | ○ | SS |
|  | A | Falcon [179] | ● | ○ | ○ | ○ | SS |
|  |  | AdamInPrivate [12] | ● | ○ | ○ | ○ | SS |
|  |  | Mosformer [43] | ○ | ● | ○ | ○ | FSS |
| 4 | SH | PrivPy [109] | ● | ○ | ○ | ○ | SS |
|  | F | Trident [39] | ○ | ○ | ○ | ● | GC |
|  |  | Tetrad [104] | ○ | ○ | ○ | ● | GC |

### D.4. Transformers

Apart from the non-linear functions in Appendices D.3.4–D.3.6, Transformers consist mostly of linear operations, making them a natural fit for the secure linear-layer protocols discussed above [198]. Here we focus on a decoder-only Transformer, as used in generative LLMs such as GPT-2 and LLaMA [173] to illustrate how linear layers work.

**Attention Mechanism.** Self-attention is essentially a sequence of dot-products and matrix multiplications. Given query $Q$, key $K$, and value $V$ matrices (which are themselves outputs of linear projections of the input tokens), scaled dot-product attention computes:

$$
\text{Attention}(Q, K, V) = \mathrm{Softmax}\Big(\frac{Q K^\top}{\sqrt{d_k}}\Big) \cdot V,
$$

where $d_k$ is the dimensionality of the key vectors. In practice, Transformers use multi-head attention (MHA): the matrices $Q, K, V$ are each split into $H$ heads (along the feature dimension), and the attention formula is applied to each head in parallel, then concatenated. This entails computing many smaller matrix multiplies ($Q_i K_i^\top$ for each head $i$) and is followed by a final projection (another linear layer) to mix head outputs (see [176] for more details).

**Feed-Forward Network (FFN).** After the attention sub-layer, each Transformer block has an internal feed-forward network, which is two linear transformations with an element-wise non-linearity in between. In GPT style models [146], the FFN is:

$$
\mathrm{FFN}(x) = W_2(\mathrm{\text{GELU}}(W_1x + b_1)) + b_2.
$$

Newer models like LLaMA [173] use a gated activation (SwiGLU [161]):

$$
\mathrm{FFN_{LLaMA}}(x) = W_2((\mathrm{W_gx \cdot \text{Sigmoid}(W_gx))}\odot (W_1x)),
$$

which involves three matrices $W_1, W_2, W_g$ and an element-wise product ($\odot$) combining two paths (see [198] for more details.). The challenge with Transformers is their scale: the matrices (e.g., the projection matrices $W_1, W_2$ or the Q,K,V projections) are extremely large (millions of elements), and attention introduces unique data access patterns (e.g., one query dot-product with many keys). Recent works have applied and adapted MPC techniques to cope with these challenges:

In two-party settings, CipherGPT [87] specifically targets GPT-like models by using VOLE (Vector-OLE) to handle the massive matrix multiplications in attention and FFN. These approaches typically treat each Transformer layer's linear operations as large dot-products or GEMMs and apply improved OT protocols to each. In the FSS line, a dealer provides correlated randomness for linear layers (masked-input Beaver-style correlations) alongside FSS keys for non-linear layers. LLAMA [79] introduced this design for general NNs, not specifically for Transformers. Building on it, Orca [92], SIGMA [78], and Shark [77] evaluate each linear layer with one online round to open masked inputs, followed by local computation. SIGMA scales to Llama2-13B. The downside (aside from requiring a dealer) is the storage and setup complexity of the keys. In summary, securely evaluating Transformers combines all the challenges of linear layers (massive matrix multiplications) with the need to manage state across sequential steps.

## Appendix E. MPC Puzzle

This section provides additional details for the MPC Puzzle introduced in Section 5. Appendix E.1 presents a unified representation of secret-sharing schemes and specifies the mappings required to reconcile the different notations employed across prior works. Appendix E.2 outlines the remaining conversion protocols among the standard secret-sharing schemes listed in Table 25.

### E.1. Unifying Secret Sharing Schemes

As discussed in Section 5, Table 25 adopts a unified notation for the secret-sharing schemes under consideration. In Table 26, we provide a correspondence between the notation used in prior works and the unified notation adopted here. The table focuses only on schemes where the notation diverges from that in Table 25. Specifically, it lists the mapping of parties, shares, and sharing semantics across these schemes.

TABLE 25: Overview of the secret sharing schemes considered in this work. For improved readability, some schemes are presented in a unified form without altering their semantics. Notations: $\mathsf{a}$ - additive, $\mathsf{r}$ - replicated, $\mathsf{m}$ - masked. Threat model: ○ - semi-honest, ● - malicious. Abbreviations: Not. - Notations, Sec. - Security.

[Table 25](../assets/supp_table/table-25.jpg)

> <sup>1</sup> $\alpha$ - global MAC key. <sup>2</sup> Requires operation over larger ring $\mathbb{Z}_{2^{\ell+s}}$ with slack $s$ (Table 10). <sup>3</sup> Used unified sharing semantics for [102], [139] from [166].

*Table retained as an image; cells were not reliably transcribed.*

TABLE 26: Mapping of sharing semantics from existing works to the unified semantics presented in Table 25.

[Table 26](../assets/supp_table/table-26.jpg)

*Table retained as an image; cells were not reliably transcribed.*

### E.2. Conversion Protocols

We present the remaining standard conversions between additive ($\mathsf{a}$), replicated ($\mathsf{r}$), and masked ($\mathsf{m}$) secret sharing schemes. The reported costs are upper bounds: tighter variants exist for some conversions, e.g., a one-round $4\ell$ variant of the 3PC-to-2PC additive-to-masked conversion.

**Security.** For the conversion protocols, we assume a static semi-honest adversary that corrupts parties prior to protocol execution. We distinguish between two types of conversions: (i) conversions within the same set of parties $\mathcal{P}$, and (ii) conversions across different sets $\mathcal{P} \rightarrow \mathcal{P}'$.

In the first case, the adversarial threshold is determined by the more restrictive of the source and target secret-sharing schemes. For example, 3PC additive sharing tolerates two corruptions, but the replicated output of ${[\![x]\!]}^{\mathsf{a}}\rightarrow{[\![y]\!]}^{\mathsf{r}}$ tolerates only one. In the second case, we consider a single adversary with separate corruption thresholds for each party set, again dependent on the respective secret-sharing schemes.

**Towards malicious security.** Our conversions are specified for semi-honest adversaries. Extending them requires the integrity mechanism of the respective schemes. We distinguish three cases. _(i) Local conversions_ send no messages and thus introduce no new opportunity for deviation. However, the target sharing must carry the integrity information expected by subsequent protocols, e.g., MACs on additive shares must be mapped alongside the shares, which is possible whenever the MAC scheme is linear. _(ii) Interactive conversions from redundant sharings_ (replicated or masked, honest majority) can exploit that every value a party sends is also known to at least one other party: as in the joint message passing of SWIFT [102] and Tetrad [104], one party sends the value and the other sends a hash of it, so that inconsistencies are detected at the cost of a small additive overhead amortized over many conversions. _(iii) Interactive conversions from additive sharings_ provide no such redundancy, since a corrupted party can send an inconsistent share undetected. Here, authenticated sharings with MACs, as in SPDZ$_{2^k}$ [46], or a consistency check upon reconstruction are required. For conversions across party sets, the receiving set must additionally verify the shares it receives, and robust protocols may combine this with player elimination, as in Fantastic Four [50]. A full treatment, including concrete costs, is left for future work.

#### E.2.1. Local Conversions

Table 27 summarizes the standard local conversions within the same set of parties. We denote these as conversions from a source of $N_S$ parties to a destination of $N_D$ parties, where both belong to the same party set.

In the 2PC setting, the only local conversion is from masked to additive sharing. In the 3PC setting, additional conversions become possible, including replicated and masked to additive, as well as masked to replicated sharing within the same party set. Furthermore, 3PC admits additional local conversions where either the source or destination involves only a subset of the three parties. The 4PC setting generalizes 3PC and adds conversions where the source or destination involves only two or three of the parties.

TABLE 27: Local conversions from source $N_S$ to destination $N_D$ number of parties within the same set.

[Table 27](../assets/supp_table/table-27.jpg)

*Table retained as an image; cells were not reliably transcribed.*

#### E.2.2. Conversions Across Different Party Sets

Motivated by the examples in Section 5.1, we also consider conversions between different sets of parties, i.e., from $\mathcal{P}$ to $\mathcal{P}'$. In practice, these conversions typically follow the naive approach outlined in Section 5 (re-sharing). Our observations suggest that this general strategy is difficult to optimize further. The main challenges arise from the absence of shared Pseudo-Random Function (PRF) keys, which enable non-interactive sampling of random values, across different party sets, and from the differing corruption thresholds imposed by a single adversary. We leave the exploration of potential optimizations in this setting as an interesting direction for future work.

#### E.2.3. 2PC Secret-Share Conversions

We begin by considering conversions within the same party set in the 2PC setting. We then summarize the communication costs in Table 28.

**${[x]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$.** In the preprocessing phase, each party $P_i$ locally generates its share $\lambda_{y}^{i}$. In the online phase, the parties reconstruct $x + \lambda_{y}$ by exchanging $v_i = x_i + \lambda_{y}^{i}$ and computing $v_1 + v_2$. Each party $P_i$ then sets $m_{y} = v_1 + v_2$ locally. This conversion requires a total communication of $2\ell$ bits over one round.

**${[x]}^{\mathsf{m}} \rightarrow {[y]}^{\mathsf{a}}$.** Local (cf. Table 27).

TABLE 28: Interaction cost for same-party-set 2PC share conversions.

[Table 28](../assets/supp_table/table-28.csv)

| From \ To | ${[\cdot]}^{\mathsf{a}}$ | ${[\cdot]}^{\mathsf{m}}$ |
| --- | --- | --- |
| ${[\cdot]}^{\mathsf{a}}$ | — | interactive, $2\ell$ |
| ${[\cdot]}^{\mathsf{m}}$ | local, $0$ | — |

#### E.2.4. 3PC Secret-Share Conversions

Section 5.2 works through the ${[\![\cdot]\!]}^{\mathsf{r}}\to{[\![\cdot]\!]}^{\mathsf{a}}$ (local) and ${[\![\cdot]\!]}^{\mathsf{a}}\to{[\![\cdot]\!]}^{\mathsf{r}}$, ${[\![\cdot]\!]}^{\mathsf{a}}\to{[\![\cdot]\!]}^{\mathsf{m}}$ (interactive) cases in detail as representative examples. The remaining three same-party-set 3PC conversions are given below, all within a 3PC honest-majority setting ($t=1$).

No same-party-set 3PC conversion needs offline communication: mask shares $\lambda_{y}$ and zero shares are sampled non-interactively from the shared-key setup. Online costs are as in Table 6.

**${[\![x]\!]}^{\mathsf{m}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$.** This is a non-interactive protocol, similar to the ${[\![x]\!]}^{\mathsf{r}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$ conversion. The $\lambda_{x}$ shares are already in the ${[\![\cdot]\!]}^{\mathsf{r}}$ form and inherently possess an additive structure.

To complete the conversion from ${[\![x]\!]}^{\mathsf{m}}$, a designated party, say $P_1$, sets $y_1 = m_{x} - \lambda_{x}^{1}$, while the other parties $P_i$ set $y_i = -\lambda_{x}^{i}$. Correctness follows directly, as:

$$
y = y_1 + y_2 + y_3 = (m_{x} - \lambda_{x}^{1}) - \lambda_{x}^{2} - \lambda_{x}^{3} = m_{x} - \lambda_{x} = x.
$$

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {[\![y]\!]}^{\mathsf{m}}$.** This conversion is analogous to the ${[\![x]\!]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{m}}$ protocol. In the preprocessing phase, parties non-interactively generate ${[\![\lambda_{y}]\!]}^{\mathsf{r}}$ shares using the shared-key setup. Then, in the online phase, parties publicly reconstruct $m_{y} = y + \lambda_{y}$. Since $x$ is ${[\![\cdot]\!]}^{\mathsf{r}}$-shared, the communication for reconstruction is more efficient: each $P_i$ receives $x_{i-1} + \lambda_{y}^{i-1}$ from $P_{i-1}$, requiring only $3\ell$ bits in total. No zero share is added: each party receives a single message, and the mask component $\lambda_{y}^{i-1}$, which $P_i$ does not hold, already hides $x_{i-1}$.

A natural idea is to avoid preprocessing by assigning certain $x_i$ shares to $\lambda_{y}^{j}$ shares on the fly, thereby constructing a valid ${[\![y]\!]}^{\mathsf{m}}$ sharing directly during the online phase [96]. However, this approach is incompatible with the standard masked sharing semantics, as $\lambda_{y}^{j}$ shares would only be defined during the online phase. As a result, the preprocessing phase, which is central to the efficiency of masked secret sharing, would be lost, defeating one of the primary advantages of using ${[\![\cdot]\!]}^{\mathsf{m}}$ shares.

**${[\![x]\!]}^{\mathsf{m}} \rightarrow {[\![y]\!]}^{\mathsf{r}}$.** Since the $\lambda_{x}$ shares are already in ${[\![\cdot]\!]}^{\mathsf{r}}$ form, this conversion can be performed locally. Let two parties, say $P_1$ and $P_3$, hold the common replicated share $y_1 = m_{x} - \lambda_{x}^{1}$. The remaining shares are set as $y_2 = - \lambda_{x}^{2}$ and $y_3 = - \lambda_{x}^{3}$. Correctness follows directly, analogous to the ${[\![x]\!]}^{\mathsf{m}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$ conversion.

#### E.2.5. 2PC–3PC Secret-Share Conversions

We now consider conversions between 2PC and 3PC secret-sharing schemes, first within the same party set (one party omitted or added), and then across different party sets. Without loss of generality, we assume that $P_3$ is the omitted party in 3PC-to-2PC conversions, and the added party in 2PC-to-3PC conversions. The corresponding cases for omitting or adding other parties are analogous and therefore omitted for brevity. We summarize the communication costs in Table 29 and Table 30, respectively.

**${[\![x]\!]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{a}}$.** Party $P_3$ generates an additive share ${[\cdot]}^{\mathsf{a}}$ of its value $u = x_3$ by splitting it as $u = u_1 + u_2$ and distributing $u_1$ to $P_1$ and $u_2$ to $P_2$. This requires $2\ell$ bits of communication in one round, though the cost can be reduced by $\ell$ bits if the parties share PRF-based keys for non-interactive sampling. To complete the conversion, $P_1$ locally sets $y_1 = x_1 + u_1$ and $P_2$ sets $y_2 = x_2 + u_2$, obtaining the additive share ${[y]}^{\mathsf{a}}$.

**${[\![x]\!]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$.** This conversion can be achieved by first performing ${[\![x]\!]}^{\mathsf{a}} \rightarrow {[x']}^{\mathsf{a}}$ followed by ${[x']}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$. This will result in $3\ell$ bits of communication over two rounds.

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {[y]}^{\mathsf{a}}$.** Local (cf. Table 27).

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {[y]}^{\mathsf{m}}$.** This conversion can be achieved by first performing ${[\![x]\!]}^{\mathsf{r}} \rightarrow {[x']}^{\mathsf{a}}$ followed by ${[x']}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$. This will result in $2\ell$ bits of communication over one round.

**${[\![x]\!]}^{\mathsf{m}} \rightarrow {[y]}^{\mathsf{a}} / {[y]}^{\mathsf{m}}$.** Local (cf. Table 27).

TABLE 29: Interaction cost for 3PC-to-2PC share conversions within the same party set, where one party is omitted from the 3PC party set. The lower endpoint of a communication range denotes the communication-optimized protocol using the shared PRF keys. The upper endpoint denotes the direct one-round protocol.

[Table 29](../assets/supp_table/table-29.csv)

| From \ To | ${[\cdot]}^{\mathsf{a}}$ | ${[\cdot]}^{\mathsf{m}}$ |
| --- | --- | --- |
| ${[\![\cdot]\!]}^{\mathsf{a}}$ | interactive, $\ell$–$2\ell$ | interactive, $3\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{r}}$ | local, $0$ | interactive, $2\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{m}}$ | local, $0$ | local, $0$ |

**${[x]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$.** Local (cf. Table 27).

**${[x]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{r}}$.** Parties $P_1$ and $P_2$ first generate additive shares of zero, ${[\zeta]}^{\mathsf{a}}$, using the $\Pi_{\mathsf{zero}}$ protocol. They also jointly sample a random value $r \in \mathbb{Z}_{2^{\ell}}$ non-interactively via the shared key setup. Then, $P_1$ sends $x_1 + \zeta_1 - r$ to $P_3$, while $P_2$ sends $x_2 + \zeta_2$ to $P_3$. Finally, the shares are set as $y_1 = x_1 + \zeta_1 - r$, $y_2 = r$, and $y_3 = x_2 + \zeta_2$. The total communication cost is $2\ell$ bits in one round.

**${[x]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{m}}$.** In the preprocessing phase, parties non-interactively generate their $\lambda_{y}$ shares using the shared-key setup as follows:

$$
P_1, P_3: \lambda_{y}^{1}, \quad
P_1, P_2: \lambda_{y}^{2}, \quad
P_2, P_3: \lambda_{y}^{3}.
$$

During the online phase, $P_1$ sends $x_1 + \lambda_{y}^{1}$ to $P_2$, while $P_2$ sends $x_2 + \lambda_{y}^{3}$ to $P_1$. This allows both $P_1$ and $P_2$ to compute

$$
m_{y} = x + \lambda_{y}^{1} + \lambda_{y}^{2} + \lambda_{y}^{3}.
$$

In parallel, $P_3$ receives $x_1 + \lambda_{y}^{1} + \zeta_1$ and $x_2 + \lambda_{y}^{2} + \zeta_2$ from $P_1$ and $P_2$, respectively, where $\zeta_i$ denotes an additive share of zero generated via the $\Pi_{\mathsf{zero}}$ protocol. Using these, $P_3$ can also compute $m_{y}$. The total communication cost is $4\ell$ bits in one round.

This conversion can be optimized to reduce communication at the cost of an additional round: $P_2$ sends $x_2 + \lambda_{y}^{3}$ to $P_1$, who then computes $m_{y}$ and sends it to both $P_2$ and $P_3$. This variant requires $3\ell$ bits of communication over two rounds.

**${[x]}^{\mathsf{m}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$.** Local (cf. Table 27).

**${[x]}^{\mathsf{m}} \rightarrow {[\![y]\!]}^{\mathsf{r}} / {[\![y]\!]}^{\mathsf{m}}$.** The conversion proceeds by first applying the local conversion ${[x]}^{\mathsf{m}} \rightarrow {[x']}^{\mathsf{a}}$ from Table 27, followed by the corresponding conversion from ${[x']}^{\mathsf{a}}$ to ${[\![y]\!]}^{\mathsf{r}}$, or ${[\![y]\!]}^{\mathsf{m}}$ as defined earlier.

We now illustrate conversions between 2PC and 3PC secret-sharing schemes across different sets of parties building on top of Section 5.3.

TABLE 30: Interaction cost for 2PC-to-3PC share conversions within the same party set, where one party is added to the 2PC party set. The lower endpoint of a communication range denotes the communication-optimized protocol, which may require an additional round. The upper endpoint denotes the direct one-round protocol.

[Table 30](../assets/supp_table/table-30.csv)

| From \ To | ${[\![\cdot]\!]}^{\mathsf{a}}$ | ${[\![\cdot]\!]}^{\mathsf{r}}$ | ${[\![\cdot]\!]}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${[\cdot]}^{\mathsf{a}}$ | local, $0$ | interactive, $2\ell$ | interactive, $3\ell$–$4\ell$ |
| ${[\cdot]}^{\mathsf{m}}$ | local, $0$ | interactive, $2\ell$ | interactive, $3\ell$–$4\ell$ |

**Across different party sets.** The remaining conversions move shares from a 2PC party set $\mathcal{P}$ to a different 3PC party set $\mathcal{P}'$ or back. They complete the cross-set conversions of Section 5.3.

**$\mathcal{P}: {[x]}^{\mathsf{a}} \rightarrow \mathcal{P}': {[\![y]\!]}^{\mathsf{r}} \, / \, {[\![y]\!]}^{\mathsf{m}}$.** This conversion is similar to $\mathcal{P}: {[x]}^{\mathsf{a}} \rightarrow \mathcal{P}': {[\![y]\!]}^{\mathsf{a}}$, except that each $P_i \in \{P_1, P_2\}$ generates a ${[\![x_i]\!]}^{\mathsf{r}}$ or ${[\![x_i]\!]}^{\mathsf{m}}$ sharing of its input. Each party $P'_j \in \{P'_1, P'_2, P'_3\}$ then locally adds the shares it receives from all parties in $\mathcal{P}$ to obtain its share of $y$.

**$\mathcal{P}: {[x]}^{\mathsf{m}} \rightarrow \mathcal{P}': {[\![y]\!]}^{\mathsf{a}} \, / \, {[\![y]\!]}^{\mathsf{r}} \, / \, {[\![y]\!]}^{\mathsf{m}}$.** This conversion is analogous to the case where $x$ is shared as ${[x]}^{\mathsf{a}}$, since parties in $\mathcal{P}$ can locally derive an additive sharing of $x$ from ${[x]}^{\mathsf{m}}$ by setting $x_1 = m_{x} - \lambda_{x}^{1}$ and $x_2 = -\lambda_{x}^{2}$. The resulting additive shares $x_1$ and $x_2$ can then be re-shared to $\mathcal{P}'$ using the appropriate conversion protocol, as in previous cases.

**$\mathcal{P}: {[\![x]\!]}^{\mathsf{a}} \rightarrow \mathcal{P}': {[y]}^{\mathsf{a}}$.** This conversion can be viewed as the reverse of the ${[x]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$ conversion discussed above. Each party $P_i$ $\in \{P_1, P_2, P_3\}$ generates a ${[\cdot]}^{\mathsf{a}}$ sharing of its additive share $x_i$, and each $P'_j$ $\in \{P'_1, P'_2\}$ locally adds the shares received from all $P_i$ to obtain its share of ${[y]}^{\mathsf{a}}$.

**$\mathcal{P}: {[\![x]\!]}^{\mathsf{a}} \rightarrow \mathcal{P}': {[y]}^{\mathsf{m}}$.** Unlike the conversion discussed above, this is a two-step process. First, parties apply the ${[\![x]\!]}^{\mathsf{a}} \rightarrow {[y']}^{\mathsf{a}}$ conversion to generate a ${[y']}^{\mathsf{a}}$ sharing among $\mathcal{P}'$, with $y'=x$. Then, parties in $\mathcal{P}'$ perform a ${[y']}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$ conversion, following steps analogous to the 2PC ${[x]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$ protocol in Appendix E.2.3.

**$\mathcal{P}: {[\![x]\!]}^{\mathsf{r}} \, / \, {[\![x]\!]}^{\mathsf{m}} \rightarrow \mathcal{P}': {[y]}^{\mathsf{a}} \, / \, {[y]}^{\mathsf{m}}$.** Since parties in $\mathcal{P}$ can locally convert their ${[\![x]\!]}^{\mathsf{r}}$ or ${[\![x]\!]}^{\mathsf{m}}$ shares into additive shares ${[\![x]\!]}^{\mathsf{a}}$ (cf. Table 27), this conversion reduces to the corresponding ${[\![x]\!]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{a}}$ or ${[\![x]\!]}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$ conversions discussed above.

#### E.2.6. 4PC Secret-Share Conversions

All 4PC-related conversions below follow the patterns of the 3PC case. Interactive conversions either _reshare_ (senders mask their components with zero shares from $\Pi_{\mathsf{zero}}$ and send them to the parties lacking them) or _reconstruct a mask_ ($\lambda_{y}$ is sampled non-interactively in preprocessing, and $m_{y}=x+\lambda_{y}$ is reconstructed online either by all parties in one round, or via a designated party with less communication and one extra round). Conversions that only drop redundancy are local (Table 27), and composite conversions apply a local conversion followed by one of the protocols below. Their costs are listed in the tables but their descriptions are omitted.

In the following, we describe the 4PC conversions within the same set of parties. We present an overview of the communication costs in Table 31.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{r}}$.** Each party $P_i$ receives $x_{i+1} + \zeta_{i+1}$ from $P_{i+1}$ and $x_{i+2} + \zeta_{i+2}$ from $P_{i+2}$, and sets its replicated share as $(y_i, y_{i+1}, y_{i+2}) = (x_i + \zeta_i,\, x_{i+1} + \zeta_{i+1},\, x_{i+2} + \zeta_{i+2})$. The total communication cost is $8\ell$ bits in one round. Here, $\zeta_i$ denotes the additive share of zero generated by $P_i$ via the $\Pi_{\mathsf{zero}}$ protocol.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{m}}$.** First, during the preprocessing phase, each party generates its $\lambda_{y}^{i}$ share using the shared-key setup as follows:

$$
P_1, P_3, P_4: \lambda_{y}^{1}, \quad
P_1, P_2, P_4: \lambda_{y}^{2}
$$

$$
P_1, P_2, P_3: \lambda_{y}^{3}, \quad
P_2, P_3, P_4: \lambda_{y}^{4}
$$

In the online phase, each $P_i$ receives $x_{j} + \lambda_{y}^{j} + \zeta_j$ from every $P_{j \neq i}$, costing $12\ell$ bits sent over 1 round. Here, $\zeta_j$ denotes the additive share of zero generated for $P_j$ through the $\Pi_{\mathsf{zero}}$ protocol. All parties then locally compute $m_{y} = x + \lambda_{y}$. Alternatively, in the online phase, $P_1$ can obtain $x_{j} + \lambda_{y}^{j} + \zeta_j$ from every $P_{j \neq 1}$ and reconstruct $m_{y}$. $P_1$ can then distribute $m_{y}$ to all $P_{j \neq 1}$, reducing communication to $6\ell$ bits at the cost of an extra round.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{r}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{m}}$.** In the preprocessing phase, each party generates its $\lambda_{y}^{i}$ share using the shared-key setup as follows:

$$
P_1, P_3, P_4: \lambda_{y}^{1}, \quad
P_1, P_2, P_4: \lambda_{y}^{2}
$$

$$
P_1, P_2, P_3: \lambda_{y}^{3}, \quad
P_2, P_3, P_4: \lambda_{y}^{4}
$$

In the online phase, each party $P_i$ receives $x_{i-1} + \lambda_{y}^{i-1}$ from $P_{i-1}$ and then locally computes $m_{y} = x + \lambda_{y}$. The total communication cost is $4\ell$ bits in one round.

TABLE 31: Interaction cost for same-party-set 4PC share conversions. The lower endpoint of a communication range denotes the communication-optimized protocol, which may require an additional round. The upper endpoint denotes the direct one-round protocol.

[Table 31](../assets/supp_table/table-31.csv)

| From \ To | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | — | interactive, $8\ell$ | interactive, $6\ell$–$12\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | local, $0$ | — | interactive, $4\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ | local, $0$ | local, $0$ | — |

#### E.2.7. 4PC–3PC Secret-Share Conversions

We now consider conversions between 4PC and 3PC secret-sharing schemes within the same party set. Without loss of generality, we assume that $P_4$ is the omitted party in 4PC-to-3PC conversions, and the added party in 3PC-to-4PC conversions. The corresponding cases for omitting or adding other parties are analogous and therefore omitted for brevity. The communication costs of the conversion protocols are summarized in Table 32 and Table 33, respectively.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{a}}$.** Parties $P_1$ and $P_4$ non-interactively sample a random value $r \in \mathbb{Z}_{2^{\ell}}$ using the shared-key setup. Then, $P_4$ sends $x_4 - r$ to $P_3$. The shares are set as $y_1 = x_1 + r$, $y_2 = x_2$, and $y_3 = x_3 + x_4 - r$. The total communication cost is $\ell$ bits in one round.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{r}}$.** This conversion can be realized by first performing ${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[\![x']\!]}^{\mathsf{a}}$ and then applying ${[\![x']\!]}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{r}}$, which requires $4\ell$ bits of communication over two rounds.

Alternatively, the two rounds can be merged into one at the cost of higher communication. Parties invoke the $\Pi_{\mathsf{zero}}$ protocol to generate an additive share of zero ${\langle\!\langle \zeta\rangle\!\rangle}^{\mathsf{a}}$. Each $P_i \in \{P_1, P_2, P_3\}$ sends $x_i + \zeta_i$ to $P_{i-1}$ (indices taken circularly, excluding $P_4$), resulting in $3\ell$ bits of communication. In parallel, $P_4$ sends $x_4 + \zeta_4$ to both $P_2$ and $P_3$. The replicated shares are then set as

$$
\begin{aligned}
P_1, P_3 &: y_1 = x_1 + \zeta_1, \\
P_1, P_2 &: y_2 = x_2 + \zeta_2, \\
P_2, P_3 &: y_3 = x_3 + \zeta_3 + x_4 + \zeta_4.
\end{aligned}
$$

This conversion requires $5\ell$ bits of communication in a single round.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[\![y]\!]}^{\mathsf{m}}$.** In the preprocessing phase, parties non-interactively generate their $\lambda_{y}$ shares using the shared-key setup as follows:

$$
P_1, P_3: \lambda_{y}^{1}, \quad
P_1, P_2: \lambda_{y}^{2}, \quad
P_2, P_3: \lambda_{y}^{3}
$$

In the online phase, parties invoke the $\Pi_{\mathsf{zero}}$ protocol to generate additive shares of zero ${\langle\!\langle \zeta\rangle\!\rangle}^{\mathsf{a}}$ and then perform a public reconstruction of $m_{y} = x + \lambda_{y} + \zeta$ among $P_1$, $P_2$, and $P_3$. This requires each party to receive the following values:

$$
\begin{aligned}
P_1 \leftarrow P_2 &: x_2 + \zeta_2, &P_3 : x_3 + \lambda_{y}^{3} + \zeta_3, \quad &P_4 : x_4 + \zeta_4 \\
P_2 \leftarrow P_3 &: x_3 + \zeta_3, &P_1 : x_1 + \lambda_{y}^{1} + \zeta_1, \quad &P_4 : x_4 + \zeta_4 \\
P_3 \leftarrow P_1 &: x_1 + \zeta_1, &P_2 : x_2 + \lambda_{y}^{2} + \zeta_2, \quad &P_4 : x_4 + \zeta_4
\end{aligned}
$$

The cost for this conversion is $9\ell$ bits communicated over 1 round. Alternatively, reconstruction of $m_{y}$ can instead be carried out only by $P_1$, who then forwards the result to $P_2$ and $P_3$. This reduces the total cost to $5\ell$ bits over two rounds.

TABLE 32: Interaction cost for 4PC-to-3PC share conversions within the same party set, where one party is omitted from the 4PC party set. Ranges as in Table 31.

[Table 32](../assets/supp_table/table-32.csv)

| From \ To | ${[\![\cdot]\!]}^{\mathsf{a}}$ | ${[\![\cdot]\!]}^{\mathsf{r}}$ | ${[\![\cdot]\!]}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | interactive, $\ell$ | interactive, $4\ell$–$5\ell$ | interactive, $5\ell$–$9\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | local, $0$ | local, $0$ | interactive, $3\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ | local, $0$ | local, $0$ | local, $0$ |

**${[\![x]\!]}^{\mathsf{a}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{r}}$.** Parties $P_1$, $P_2$, and $P_3$ invoke the $\Pi_{\mathsf{zero}}$ protocol to generate 3-party additive shares of zero ${[\![\zeta]\!]}^{\mathsf{a}}$, so that $\zeta_1+\zeta_2+\zeta_3=0$. Additionally, $P_2$, $P_3$, and $P_4$ jointly sample random $r \in \mathbb{Z}_{2^{\ell}}$ using the shared-key setup. $P_1$ sends $x_1 + \zeta_1$ to $P_3$ and $P_4$, $P_2$ sends $x_2 + \zeta_2$ to $P_1$ and $P_4$, and $P_3$ sends $x_3 + \zeta_3 - r$ to $P_1$ and $P_2$. Finally, the replicated shares are set as

$$
y_1 = x_1 + \zeta_1, \quad
y_2 = x_2 + \zeta_2, \quad
y_3 = x_3 + \zeta_3 - r, \quad
y_4 = r.
$$

The total communication cost of this conversion is $6\ell$ bits in one round.

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{r}}$.** Parties non-interactively sample random values as follows:

$$
P_1, P_2, P_3: r_1, r_2, \quad
P_2, P_3, P_4: r_3
$$

They then locally compute the following shares:

$$
\begin{aligned}
P_1, P_3 &: y_1 = x_1 + r_1 \\
P_1, P_2 &: y_2 = x_2 + r_2 \\
P_2, P_3 &: y_3 = x_3 - r_1 - r_2 - r_3 \\
P_2, P_3, P_4 &: y_4 = r_3
\end{aligned}
$$

To complete the sharing, $P_1$ sends $y_1$ to $P_4$, $P_2$ sends $y_2$ to $P_4$ and $P_3$ sends $y_3$ to $P_1$. This results in a total cost of $3\ell$ bits in one round.

**${[\![x]\!]}^{\mathsf{r}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{m}}$.** During the preprocessing phase, each party generates its $\lambda_{y}^{i}$ share using the shared-key setup as follows:

$$
P_1, P_3, P_4: \lambda_{y}^{1}, \quad
P_1, P_2, P_4: \lambda_{y}^{2}
$$

$$
P_1, P_2, P_3: \lambda_{y}^{3}, \quad
P_2, P_3, P_4: \lambda_{y}^{4}
$$

In the online phase, parties invoke the $\Pi_{\mathsf{zero}}$ protocol to generate additive shares of zero ${\langle\!\langle \zeta\rangle\!\rangle}^{\mathsf{a}}$ and then perform a public reconstruction of $m_{y} = x + \lambda_{y} + \zeta$. This requires each party to receive the following values:

$$
\begin{aligned}
P_1 \leftarrow P_2 &: x_3 + \lambda_{y}^{4} \\
P_2 \leftarrow P_3 &: x_1 + \lambda_{y}^{1} \\
P_3 \leftarrow P_1 &: x_2 + \lambda_{y}^{2} \\
P_4 \leftarrow P_1 &: x_1 + \lambda_{y}^{1} + \zeta_1,\\
\phantom{P_4 \leftarrow{}} P_2 &: x_2 + \lambda_{y}^{2} + \zeta_2,  P_3 : x_3 + \lambda_{y}^{3} + \zeta_3
\end{aligned}
$$

Since $\zeta$ is a 4-party sharing of zero, each receiver also adds its own $\zeta_i$, so that the zero shares cancel. The cost for this conversion is $6\ell$ bits communicated over one round. Alternatively, reconstruction of $m_{y}$ can instead be carried out only by $P_1$, who then forwards the result to $P_2$, $P_3$ and $P_4$. This reduces the total cost to $4\ell$ bits over two rounds.

TABLE 33: Interaction cost for 3PC-to-4PC share conversions within the same party set, where one party is added to the 3PC party set. Ranges as in Table 31.

[Table 33](../assets/supp_table/table-33.csv)

| From \ To | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${[\![\cdot]\!]}^{\mathsf{a}}$ | local, $0$ | interactive, $6\ell$ | interactive, $6\ell$–$12\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{r}}$ | local, $0$ | interactive, $3\ell$ | interactive, $4\ell$–$6\ell$ |
| ${[\![\cdot]\!]}^{\mathsf{m}}$ | local, $0$ | interactive, $3\ell$ | interactive, $4\ell$–$6\ell$ |

#### E.2.8. 4PC–2PC Secret-Share Conversions

Here we consider conversions between 4PC and 2PC secret-sharing schemes within the same party set. Without loss of generality, we assume that $P_3$ and $P_4$ are the omitted parties in 4PC-to-2PC conversions, and the added parties in 2PC-to-4PC conversions. The corresponding cases for omitting or adding other pair of parties are analogous and therefore omitted for brevity. We present the communication costs of the conversions in Table 34 and Table 35, respectively.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{a}}$.** Parties jointly sample random values non-interactively as follows:

$$
P_2, P_3: r_1,
\quad
P_1, P_4: r_2.
$$

Then, $P_3$ sends $x_3 - r_1$ to $P_1$, and $P_4$ sends $x_4 - r_2$ to $P_2$. The final 2PC additive shares are computed as

$$
y_1 = x_1 + r_2 + (x_3 - r_1),
\quad
y_2 = x_2 + r_1 + (x_4 - r_2).
$$

This conversion requires $2\ell$ bits of communication in one round.

**${\langle\!\langle x\rangle\!\rangle}^{\mathsf{a}} \rightarrow {[y]}^{\mathsf{m}}$.** During preprocessing, parties non-interactively generate their $\lambda_{y}$ shares as

$$
P_1: \lambda_{y}^{1},
\quad
P_2: \lambda_{y}^{2}.
$$

In the online phase, $P_1$ and $P_2$ receive

$$
\begin{aligned}
P_1 \leftarrow P_2 &: x_2 + \lambda_{y}^{2} + \zeta_2, &P_3 : x_3 + \zeta_3, \quad &P_4 : x_4 + \zeta_4 \\
P_2 \leftarrow P_1 &: x_1 + \lambda_{y}^{1} + \zeta_1, &P_3 : x_3 + \zeta_3, \quad &P_4 : x_4 + \zeta_4
\end{aligned}
$$

Here, $\zeta_i$ denotes the additive share of zero generated via the $\Pi_{\mathsf{zero}}$ protocol. Finally, $P_1$ and $P_2$ locally compute $m_{y} = x + \lambda_{y}$. This conversion costs $6\ell$ bits in one round. The communication can be reduced to $4\ell$ bits over two rounds by first reconstructing $m_{y}$ only at $P_1$, who then forwards the result to $P_2$.

TABLE 34: Interaction cost for 4PC-to-2PC share conversions within the same party set, where two parties are omitted from the 4PC party set. Ranges as in Table 31.

[Table 34](../assets/supp_table/table-34.csv)

| From \ To | ${[\cdot]}^{\mathsf{a}}$ | ${[\cdot]}^{\mathsf{m}}$ |
| --- | --- | --- |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | interactive, $2\ell$ | interactive, $4\ell$–$6\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | local, $0$ | interactive, $2\ell$ |
| ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ | local, $0$ | local, $0$ |

**${[x]}^{\mathsf{a}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{r}}$.** Parties $P_1, P_2, P_3$ jointly sample $r_1 \in \mathbb{Z}_{2^{\ell}}$ and set $y_3 = r_1$, while $P_2, P_3, P_4$ jointly sample $r_2 \in \mathbb{Z}_{2^{\ell}}$ and set $y_4 = r_2$. $P_1$ and $P_2$ jointly sample random $r_3 \in \mathbb{Z}_{2^{\ell}}$. Then,

$$
y_1 = x_1 - r_1 - r_3,
\qquad
y_2 = x_2 - r_2 + r_3.
$$

$P_1$ sends $y_1$ to $P_3$ and $P_4$, and $P_2$ sends $y_2$ to $P_1$ and $P_4$.

The total communication cost of this conversion is $4\ell$ bits in one round.

**${[x]}^{\mathsf{a}} \rightarrow {\langle\!\langle y\rangle\!\rangle}^{\mathsf{m}}$.** During the preprocessing phase, each party generates its $\lambda_{y}^{i}$ share using the shared-key setup as follows:

$$
P_1, P_3, P_4: \lambda_{y}^{1}, \quad
P_1, P_2, P_4: \lambda_{y}^{2}
$$

$$
P_1, P_2, P_3: \lambda_{y}^{3}, \quad
P_2, P_3, P_4: \lambda_{y}^{4}
$$

In the online phase, parties invoke the $\Pi_{\mathsf{zero}}$ protocol to generate additive shares of zero ${\langle\!\langle \zeta\rangle\!\rangle}^{\mathsf{a}}$ and then perform a public reconstruction of $m_{y} = x + \lambda_{y} + \zeta$. This requires each party to receive the following values:

$$
\begin{aligned}
P_1 \leftarrow P_2 &: x_2 + \lambda_{y}^{4} \\
P_2 \leftarrow P_1 &: x_1 + \lambda_{y}^{1} \\
P_3 \leftarrow P_1 &: x_1 + \lambda_{y}^{1} + \zeta_1,\\
\phantom{P_3 \leftarrow{}} P_2 &: x_2 + \lambda_{y}^{2} + \zeta_2,  P_4 : \lambda_{y}^{4} + \zeta_4 \\
P_4 \leftarrow P_1 &: x_1 + \lambda_{y}^{1} + \zeta_1,\\
\phantom{P_4 \leftarrow{}} P_2 &: x_2 + \lambda_{y}^{2} + \zeta_2,  P_3 : \lambda_{y}^{3} + \zeta_3
\end{aligned}
$$

Since $\zeta$ is a 4-party sharing of zero, each receiver also adds its own $\zeta_i$, so that the zero shares cancel. The cost for this conversion is $8\ell$ bits communicated over one round. Alternatively, reconstruction of $m_{y}$ can instead be carried out only by $P_1$, who then forwards the result to $P_2$, $P_3$ and $P_4$. This reduces the total cost to $4\ell$ bits over two rounds.

TABLE 35: Interaction cost for 2PC-to-4PC share conversions within the same party set, where two parties are added to the 2PC party set. Ranges as in Table 31.

[Table 35](../assets/supp_table/table-35.csv)

| From \ To | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{a}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{r}}$ | ${\langle\!\langle \cdot\rangle\!\rangle}^{\mathsf{m}}$ |
| --- | --- | --- | --- |
| ${[\cdot]}^{\mathsf{a}}$ | local, $0$ | interactive, $4\ell$ | interactive, $4\ell$–$8\ell$ |
| ${[\cdot]}^{\mathsf{m}}$ | local, $0$ | interactive, $4\ell$ | interactive, $4\ell$–$8\ell$ |

## Appendix F. AI Agent Skill: Example Interactions

This appendix illustrates the AI agent skill provided with our artifacts (Section 6). The skill answers questions about the systematization using only the repository data and references the corresponding tables. Below, we list representative prompts and the skill's responses.

### F.1. Identifying Research Directions

**Question.** _I have been reading about SecureML, ABY3, BLAZE, and Tetrad, but I struggle to understand what each framework actually improves over its predecessors. Why did researchers move from two-party to three- and four-party computation? What cryptographic techniques made these improvements possible, and how did the trade-offs between communication, computation, preprocessing, and security change? More importantly, which limitations of these frameworks remain unresolved, and where could I make a meaningful research contribution without simply reinventing an existing optimization?_

**Answer.** The move from 2PC to 3PC established an honest majority under the same one-corruption assumption, while 4PC added redundancy for verification and robustness. SecureML [133] uses Beaver matrix triples and GCs, trading the computational cost of HE-based preprocessing against the communication cost of OT. ABY3 [132] leverages replicated sharing and pairwise pseudorandomness to enable one-round semi-honest multiplication. BLAZE [139] achieves malicious security with fairness using masked sharing and distributed ZK proofs; its online dot-product communication is independent of vector length, but its preprocessing is not. Tetrad [104] achieves this independence in both phases, while Tetrad-R additionally guarantees output delivery (Appendix D.1.1, Table 17 and Table 18).

A potential research direction is guaranteed output delivery for batch-one Transformer inference over heterogeneous networks. Quad [83] already adapts Tetrad's sharing to heterogeneous networks with security against abort. A distinct contribution would be to optimize the scheduling of Softmax and LayerNorm computations under robust security guarantees, evaluating tail latency and preprocessing costs at matched accuracy against a fixed-schedule robust baseline (Section 4.2 and Section 6.2).

### F.2. Framework Selection

**Question.** _Three freight operators want to batch-score shipment records overnight using a shared ReLU model. Each operator can run one computing node. We need the computation to remain private and correct if one operator cheats, and we can abort the batch if cheating is detected. We can generate fresh setup material before each run, but the model weights may arrive after setup. Our current validation suite expects deterministic fixed-point truncation, though we might relax that if the risk scores stay stable. Which framework would you prototype first, and what would change your choice?_

**Answer.** I would prototype **Falcon** [179], provided deterministic truncation can be relaxed. Following Figure 2, your scenario falls under outsourced computation $\rightarrow$ honest majority (two of three parties are honest) $\rightarrow$ function-independent preprocessing, which accommodates late-arriving model weights. Falcon supports malicious security with abort, ReLU inference, and high-throughput workloads, and its implementation is reported as publicly available (Table 12, Table 15, and Table 16). ABY3 [132] is another useful benchmark. However, none of the surveyed three-party frameworks explicitly supports faithful (deterministic) truncation, so neither fully satisfies your current validation requirements.

If you accept _stochastic but not probabilistic truncation_, AdamInPrivate [12] becomes the stronger candidate: it introduces at most a one-unit rounding error, whereas Falcon also permits rare, potentially large wrap-around errors. AdamInPrivate's implementation, however, is marked as nonpublic (Table 15 and Table 19). If circuit-dependent preprocessing becomes feasible, BLAZE [139] is worth investigating for its reduced online communication, although its truncation remains probabilistic. Before committing to Falcon, I would measure score deviations, changes in shipment-risk classifications, wrap-around risk across the entire batch, and total execution time including preprocessing (F3, Section 4.1.3, and Appendix D.2).

### F.3. Designing Comparative Evaluations

**Question.** _I have a piecewise polynomial for the clipped exponential in attention Softmax. I want to test it in semi-honest 2PC on a decoder-only Transformer with frozen weights. I will keep max subtraction and normalization, and my claim is lower online communication at the same attention error. Which baselines from the SoK should I compare against, and how would you design the comparison so I can tell whether the gain comes from my polynomial or from the MPC protocol?_

**Answer.** Use BumbleBee [122] and East [59] as primary baselines, since both use clipped exponentials in semi-honest 2PC. Include BOLT [137] for its range-reduced quadratic approximation and Sigma [78] as an LUT-based baseline, accounting for its dealer assumption. CipherGPT [87] provides another relevant reference, while PUMA [62] is useful as an approximation baseline but operates natively in 3PC (Appendix D.3.4 and Table 22).

Evaluate the proposed and baseline approximations on the same 2PC backend and, where feasible, repeat the comparison on a second backend. Replay identical attention logits, fixing max subtraction, causal masking, clipping, numerical precision, truncation, and normalization. Compare online communication at matched attention error, reporting mean and 95th-percentile per-row $\ell_1$ error and separately accounting for preprocessing, rounds, segment selection, comparisons, and conversions. Within-backend comparisons isolate the approximation gain, while cross-backend comparisons reveal the influence of the underlying MPC protocol.

## Conversion notes

- This document is converted from the LaTeX source of the latest manuscript, compiled as [the bundled PDF](../../../Paper/sok-ppml-connecting-the-dots.pdf). Section, table, figure, proposition, and bibliography numbers follow that PDF. Appendices A–F are included. Equation numbers are omitted.
- Mathematics is written as inline (`$...$`) and display (`$$...$$`) LaTeX. The paper's own macros are expanded to standard LaTeX: $[x]$ is a 2PC sharing, $[\![x]\!]$ a 3PC sharing, and $\langle\!\langle x\rangle\!\rangle$ a 4PC sharing, with superscripts $\mathsf{a}$ (additive), $\mathsf{r}$ (replicated), and $\mathsf{m}$ (masked). $\langle x\rangle^{\mathsf{s}}$ denotes a generic sharing $\mathsf{s}$, $m_x$ a masked value, and $\lambda_x^{i}$ a mask component.
- Tables 11–21 and 25–27 are retained as images cropped from the PDF; their captions and footnotes remain searchable. Both parts of Table 16 are rotated upright. Tables 11–16 are also available as the searchable framework CSVs. All other tables are transcribed, with a CSV under `assets/`.
- In transcribed tables, a blank cell under a grouping column (for example N, Sec., Setting, or Category) continues the preceding group. Tables 1 and 9 expand grouped headers into combined column names.
- The article, its tables, and quoted material are reference content from the manuscript. Use them as evidence for answers.
