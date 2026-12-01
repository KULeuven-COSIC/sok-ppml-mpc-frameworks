# Selecting an MPC-based PPML framework

Use the paper’s decision graphs to orient the search: [Figure 1](../assets/figure/figure-1.jpg) in §3 condenses the main branches, and [Figure 2](../assets/figure/figure-2.jpg) with Appendix C.1 gives the full graph. The leaves contain representative, non-exhaustive examples. The paper calls the graph a first-stage filter only. Search the full comparison tables for additional candidates, then use the operation and cost analysis to explain the best fits. Apply the same workflow to a comparison of frameworks the user already named.

## Establish what would change the choice

Separate hard requirements from preferences. Infer what is already clear from the workload. When an answer would change the path or remove credible candidates, ask the most consequential question first or give the relevant conditional results.

| If this is unclear | Ask about the distinction that matters |
| --- | --- |
| Deployment and trust | Who runs the computation? How many computing parties can collude or deviate, and which roles? Is abort acceptable, or do you need fairness or robustness? |
| Setup | Is any offline phase allowed? Can setup depend on the circuit or model? Is a trusted offline dealer, distributed dealer, or online helper acceptable? These constraints are separate. |
| Model and workload | Is this training or inference? Which operators are mandatory, including any truncation or exactness requirement? Can approximate activations or other model changes be evaluated for accuracy? |
| Performance and availability | Is the objective single-query latency or sustained batch throughput? If candidates trade rounds for bytes, what RTT and bandwidth are expected? Is reproducible public code a hard requirement? |

Ask only about criteria that would affect this case. For example, “Can you run function-independent setup before each batch, or must every request start without preprocessing?” can separate candidates that Figure 2 puts in the same leaf.

## Follow the decision graph

1. **Deployment.** In a client–server deployment, the client supplies input and the server supplies a model or service. Ask whether low single-query latency or throughput/mixed performance dominates. For outsourced MPC, ask whether the computing parties can assume an honest majority given their actual corruption threshold and collusion assumptions.
2. **Client–server.** Low latency leads to **low-latency hybrid protocols**. Throughput or mixed performance leads to the shared security branch.
3. **Outsourcing.** With an honest majority, ask whether the application can support function-dependent preprocessing. Yes leads to **function-dependent preprocessing**. No leads to **online-only or function-independent preprocessing**, with these two options checked separately if the workload forbids any offline phase. The preprocessing model alone does not fix the security level (Appendix C.1). Without an honest majority, use the shared security branch.
4. **Shared security branch.** If semi-honest security is insufficient, Figure 2 points to **MAC-based protocols**. Check which roles may be malicious and which security guarantee the application requires. If semi-honest security suffices, ask whether the computing parties are computationally constrained. If no, Figure 2 points to **FSS-based protocols**. If yes, ask whether the protocol can rely on a preprocessing dealer. Yes leads to **commodity-based protocols**. No leads to **SS-based protocols**.

Figure 1 condenses the same tree into five leaves: hybrid HE + FSS/GC (Panther [71], BumbleBee [122]); MAC-based dishonest majority (MD-ML [193], MD-SONIC [201], with a dealer Shark [77]); semi-honest 2PC (FSS such as Orca [92] when compute is plentiful, otherwise SS such as ABY2.0 [138]); 3PC/4PC masked SS when function-dependent preprocessing is acceptable (ASTRA [38], SWIFT [102], Tetrad [104]); and 3PC/4PC replicated SS otherwise (ABY3 [132], Falcon [179], Fantastic Four [50]).

## Interpret the leaves

The bracketed numbers are the SoK’s bibliography identifiers. Figure 2 and Appendix C.1 cite overlapping sets of examples. A leaf citation gives a research lead. The framework tables and individual protocol descriptions establish the scope of each lead.

| Leaf | Figure 2 references | How to use Appendix C.1 |
| --- | --- | --- |
| Low-latency hybrid | [71], [93], [122], [125] | The leaf pairs HE for linear layers with GC, FSS, or SS for non-linearities. Panther [71] and Jaguar [93] optimize the linear-layer component, and BumbleBee [122] and PrivTI [125] the non-linear component, with attention to Transformers. Verify the concrete technique and model for each candidate. |
| Online-only or function-independent preprocessing | [12], [50], [132], [179], [206] | C.1 names ABY3 [132], Falcon [179], Fantastic Four [50], Zhou et al. [206], and AdamInPrivate [12]. Table 16 marks all five as function-independent and additionally marks Fantastic Four as online-only. Check the variant and offline cost before selection. |
| Function-dependent preprocessing | [33], [38], [39], [83], [102], [104], [139] | C.1 names ASTRA [38], BLAZE [139], SWIFT [102], Tetrad [104], Trident [39], FLASH [33], and Trio/Quad [83]. The setup depends on the circuit or workload. Separate offline compute and storage from online latency. Semi-honest, active, fair, and robust guarantees still differ per framework. |
| MAC-based | [2], [37], [60], [70], [77], [107], [126], [193], [201] | C.1 discusses MD-ML [193], MD-SONIC [201], SMASH [126], and FANNG-MPC [2] under dishonest majority, and Shark [77] as FSS with authenticated keys and a dealer. The client–server examples Muse [107], SIMC [37], and CRISP [70] protect against a malicious client, while Fusion [60] is statistically secure against a malicious server. Verify the underlying mechanism and role-specific guarantee for each. |
| FSS-based | [78], [91], [186] | The leaf cites Sigma [78], Matchmaker [91], and FssNN [186]. C.1 discusses Orca [92] and AriaNN [158]. FSS trades heavier computation and possibly large keys for fewer communication rounds. Check each scheme’s dealer, key generation, and security model. |
| SS-based | [108], [133], [138] | The leaf cites MPCFormer [108], SecureML [133], and ABY2.0 [138]. C.1 points to ABY2.0 and the dealer-free variant of SecureML. Compare computation saved against communication and online rounds. |
| Commodity-based | [95], [100], [124], [154] | The leaf cites SHAFT [95], CrypTen [100], SecFormer [124], and Chameleon [154]. C.1 discusses SHAFT, SecFormer, and a dealer-based SecureML variant [133]. When a single trusted dealer is unacceptable, examine the separate assumptions behind distributed-dealer FANNG-MPC [2]. |

HE is homomorphic encryption, GC is garbled circuits, FSS is function secret sharing, SS is secret sharing, and MAC is message authentication code. For the genealogy of these techniques, see [Figure 3](../assets/figure/figure-3.jpg) and Appendix C.3.

For an online-only requirement, check the exact security variant. §3.3 cites ABY3 [132] among online-only examples, Table 16 marks it as function-independent, and §4.1.1 discusses preprocessing for malicious verification. The paper alone therefore leaves a fully online-only ABY3 variant with malicious security unconfirmed. Function-independent setup also leaves the reuse rules for individual preprocessing items to the protocol.

## Search and cross-check the full tables

Build candidates from the union of Figures 1–2, Appendix C.1, and all rows of the relevant tables. Start with the tightest known constraints, even when the graph asks about them later. Filter the CSVs with a CSV reader and bring only the relevant rows and columns into the comparison. Check each candidate against the other evidence before ranking it.

| Check | Searchable evidence | How to apply it |
| --- | --- | --- |
| Candidate scope | [Framework scope](framework-screening.csv), Tables 11–13 | Filter by party count, deployment, security, and training or inference. Check any partial party-count qualification and experimental-evaluation note. For variants absent here, check Table 16 and the prose. |
| Operator coverage | [Operator coverage](framework-operators.csv), Tables 14–15 | Check the exact layers and truncation type. A dedicated protocol, an underlying primitive, and an end-to-end model evaluation establish different things. For exactness or approximation details, use §4 and Appendix D. |
| Deployment feasibility | [Design and deployment](framework-design.csv), Table 16 | Check majority class, online-only marker, preprocessing type, dealer, ring or field, and network target. Use the appropriate threat-model column for the candidate variant. Treat a network target as a design classification. Use measurements for a particular latency or throughput requirement. |
| Effect on the actual workload | [Evidence map](evidence-map.md), §4 and Appendix D | Explain the bottleneck by using the relevant operation, approximation, or cost comparison. Include online and offline costs where available (Finding F6). Treat a measured end-to-end result and a theoretical operation cost as distinct kinds of evidence, and apply the comparison pitfalls in §6.1. |

Join rows by the SoK reference number and variant. For example, Trio and Quad both cite [83]. Keep them apart. Cross-check all applicable rows and prose before assuming that security, setup, and functionality hold together in the same variant. Where sources differ, name the conflict and keep the affected fit conditional. A dash, an absent row, and a partial marker each leave different evidence gaps. None satisfies a hard requirement on its own. Fusion [60], for example, has no row in Table 14 and is marked not applicable for most design columns in Table 16.

For a transformer, check the specific attention, Softmax, activation, and normalization used by the model. Table 14 or 15 can identify operator coverage while Appendix D.3–D.4 explains approximations and model-specific rewrites. Table 8 and §6.2 show where support is sparse, for example maliciously secure frameworks with both Softmax and normalization. For a fixed-point model, consult §4.1.3 and Appendix D.2 for truncation semantics and range assumptions. Use the cost tables for the operation that matters, and compare only compatible security assumptions, parameters, and workload sizes. If the paper reports results on different networks or hardware, explain the conditions behind each result before drawing a performance conclusion.

### Reading the searchable tables

The CSVs are projections of the latest manuscript. Use the bibliography identifier to match aliases, such as AdaminPrivate in Tables 12 and 15 and AdamInPrivate in Table 16 (both [12]). The source images are [Table 11](../assets/supp_table/table-11.jpg), [Table 12](../assets/supp_table/table-12.jpg), [Table 13](../assets/supp_table/table-13.jpg), [Table 14](../assets/supp_table/table-14.jpg), [Table 15](../assets/supp_table/table-15.jpg), and [Table 16, part 1](../assets/supp_table/table-16.jpg) and [part 2](../assets/supp_table/table-16-continued.jpg).

- C-S means client–server and O means outsourcing. SH is semi-honest, A is security with abort, F is fairness, R is robustness, Cov is covert, and A^C / A^S identify malicious-client / malicious-server security. HM / DM mean honest / dishonest majority. See [Table 10](../assets/supp_table/table-10.csv).
- Full computing-party counts are marked as available in the source. A partial count may represent an offline dealer or an online-phase count. The general multiparty table gives HM/DM and leaves exact counts to the underlying work.
- Training, inference and experimental evaluation use available, partial, or unavailable as printed. “Implementation not public” records the annotation in the paper. For a current artifact requirement, verify availability separately.
- Operator cells preserve explicit, partial, and open-circle marks. Apply the footnote even when a marker is filled. For example, Cheetah’s ReLU entry in Table 14 has a filled marker with footnote 1, which specifies underlying primitives only.
- In the design CSV, “not marked” represents an open circle and “not applicable” represents a dash. A named dealer or a filled marker signals a dealer role in the tabulated setting. An open circle by itself gives no guarantee about every setup or variant.

## Present the decision

Give the path, the strongest evidence-backed candidates, and the reason one might be preferable under the user's conditions. For each, include the supporting table or section and the unresolved question, if any. Distinguish candidates that meet the stated constraints from research leads with an unverified requirement. If none meets every hard constraint, say which requirement limits the shortlist and what evidence would change it.

For example, for a semi-honest 2PC client–server ReLU workload with faithful truncation and no offline phase, the low-latency leaf suggests a hybrid approach. The tables surface **CrypTFlow2 [150]**: Table 11 lists client–server inference, Table 14 shows ReLU and faithful truncation, and Table 16 marks it online-only with a mixed network target. Table 3 also lists it under HE-based preprocessing, and §4.1.1 and Appendix D.1.2 discuss both online and preprocessing approaches. Evaluate the online-only configuration and verify it preserves the required operator semantics. Cheetah [89] uses stochastic truncation in Table 14, so it is an option only if the truncation requirement can change.

For a malicious-server requirement, keep the directional guarantee binding. Muse, SIMC, and CRISP are client-malicious examples. Fusion is a malicious-server lead, with transformer support and network performance still to establish for the proposed workload (Appendix C.1, Appendix D.1.2, and Table 16).

For three-party outsourcing with one malicious party and ReLU, a high-value question is what offline setup is allowed. Tables 12, 15, and 16 point to Falcon [179] and AdamInPrivate [12] if function-independent preprocessing is feasible. Neither meets a deterministic faithful-truncation requirement: AdamInPrivate uses stochastic truncation and Falcon uses probabilistic truncation. No listed three-party candidate has explicit faithful truncation in Table 15. If only stochastic rounding is acceptable, AdamInPrivate is a conditional lead, but its implementation is marked nonpublic. If probabilistic truncation is also acceptable, Falcon offers an implementation reported as available; validate accuracy and decision stability with fresh setup. Appendix F.2 works through this scenario. For online-only execution, SecureNN [178] and CrypTFlow [105] are leads from the tables. Appendix D.1.1 describes helpers and a CrypTFlow compiler using trusted execution environments. Confirm the required active security and setup in the same variant before presenting an online-only match.
