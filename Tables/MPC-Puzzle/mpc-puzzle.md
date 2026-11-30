[← Back to README](../../README.md)

---

### The MPC Puzzle — Unifying Secret-Sharing and Conversions

Many MPC-based PPML frameworks employ similar secret-sharing semantics, but differences in notation, terminology, and presentation style make this hard to see — which in turn hides optimizations that could be reused across frameworks employing an equivalent scheme, and makes composing hybrid architectures unnecessarily error-prone. This page unifies three widely used secret-sharing approaches across 2-, 3-, and 4-party settings, and gives the communication cost of converting between them.

This is a first-stage filter for share conversion, not a full protocol specification — see the paper's Appendix E for the derivations behind every cost below.

---

#### Secret-Sharing Schemes

We assume all operations are performed over an $\ell$-bit ring $\mathbb{Z}_{2^\ell}$.

- **Additive sharing (`a`)**: a value $x$ is additively shared among $n$ parties if each party $P_i$ holds a share $x_i$ such that $x = \sum_{i=1}^{n} x_i$.
- **Replicated sharing (`r`)**: a value $x$ is in replicated sharing among $n$ parties with threshold $t$ (where $n \geq 2t+1$) if $x$ is split into $q = \binom{n}{t}$ additive shares, each held by every party in the complementary set for that share — so any $t+1$ or more parties can reconstruct $x$.
- **Masked sharing (`m`)**: a value $x$ is in masked sharing among $n$ parties if there exist $\hat{x}, \lambda_x$ such that $\hat{x} = x + \lambda_x$, where $\hat{x}$ is a masked value known to all parties and $\lambda_x$ is a random mask secret-shared among the parties (additively or via replicated sharing).

**Naive conversion**: any scheme can be converted to any other by re-sharing — treat each share under the source scheme as a fresh input to the destination scheme's input-sharing protocol, then linearly recombine. This always works (thanks to linearity) but is rarely optimal; the tables below give the better, scheme-specific protocols.

---

#### Same-Party-Set Conversion Costs

Costs assume a fixed set of parties (no party joins or leaves) and are given in bits of communication per shared element, where $\ell$ is the ring bit-length.

##### 2-Party (2PC)

| From \ To | `a` | `m` |
| --- | :---: | :---: |
| `a` | --- | interactive, $2\ell$ |
| `m` | local, $0$ | --- |

##### 3-Party (3PC)

| From \ To | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | --- | interactive, $3\ell$ | interactive, $4$–$6\ell$ |
| `r` | local, $0$ | --- | interactive<sup>†</sup>, $3\ell$ |
| `m` | local, $0$ | local, $0$ | --- |

<sup>†</sup> With preprocessed masks (see [Local conversions](#local-conversions-proposition-1) below).

##### 4-Party (4PC)

| From \ To | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | --- | interactive, $8\ell$ | interactive, $6$–$12\ell$ |
| `r` | local, $0$ | --- | interactive, $4\ell$ |
| `m` | local, $0$ | local, $0$ | --- |

---

#### Adding or Omitting Parties

These conversions keep the remaining parties of the source set and omit or add one or two parties (e.g. a 4PC protocol falling back to 3PC after player elimination, or a 2PC pair onboarding a third party for a committee-based protocol). For a subset of the original parties, the local-conversion criterion below applies to the remaining parties. Moving a secret to a *disjoint* party set always requires a full reshare. A range like $4$–$5\ell$ gives the communication-optimized protocol at the low end (usually one extra round; for 3PC → 2PC `a`→`a` it uses shared PRF keys instead) and the direct one-round protocol at the high end.

##### 3PC → 2PC (one party omitted)

| From (3PC) \ To (2PC) | `a` | `m` |
| --- | :---: | :---: |
| `a` | interactive, $\ell$–$2\ell$ | interactive, $3\ell$ |
| `r` | local, $0$ | interactive, $2\ell$ |
| `m` | local, $0$ | local, $0$ |

##### 2PC → 3PC (one party added)

| From (2PC) \ To (3PC) | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | local, $0$ | interactive, $2\ell$ | interactive, $3$–$4\ell$ |
| `m` | local, $0$ | interactive, $2\ell$ | interactive, $3$–$4\ell$ |

##### 4PC → 3PC (one party omitted)

| From (4PC) \ To (3PC) | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | interactive, $\ell$ | interactive, $4$–$5\ell$ | interactive, $5$–$9\ell$ |
| `r` | local, $0$ | local, $0$ | interactive, $3\ell$ |
| `m` | local, $0$ | local, $0$ | local, $0$ |

##### 3PC → 4PC (one party added)

| From (3PC) \ To (4PC) | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | local, $0$ | interactive, $6\ell$ | interactive, $6$–$12\ell$ |
| `r` | local, $0$ | interactive, $3\ell$ | interactive, $4$–$6\ell$ |
| `m` | local, $0$ | interactive, $3\ell$ | interactive, $4$–$6\ell$ |

##### 4PC → 2PC (two parties omitted)

| From (4PC) \ To (2PC) | `a` | `m` |
| --- | :---: | :---: |
| `a` | interactive, $2\ell$ | interactive, $4$–$6\ell$ |
| `r` | local, $0$ | interactive, $2\ell$ |
| `m` | local, $0$ | local, $0$ |

##### 2PC → 4PC (two parties added)

| From (2PC) \ To (4PC) | `a` | `r` | `m` |
| --- | :---: | :---: | :---: |
| `a` | local, $0$ | interactive, $4\ell$ | interactive, $4$–$8\ell$ |
| `m` | local, $0$ | interactive, $4\ell$ | interactive, $4$–$8\ell$ |

---

#### Local conversions (Proposition 1)

Let `s` and `d` be linear secret sharings of $x \in \mathbb{Z}_{2^\ell}$ over the same party set, where the randomness of `d` (e.g. the masks $\lambda_x$) is fixed independently of $x$, in preprocessing or from the shared-key setup. A conversion from `s` to `d` is non-interactive if every value that $P_i$ holds under `d` is a linear combination of components of its `s`-share and of its key material. Conversely, if such a value equals $c+u$, where $P_i$ can compute $c$ and $u$ is uniform given the view of $P_i$, the conversion requires interaction.

For example, with preprocessed masks, `r`→`m` in 3PC is interactive: $P_1$ holds $(x_0, x_2)$ and $\lambda_1$, but $\hat{x} = x + \lambda_1 + \lambda_2$ contains $x_1 + \lambda_2$, which is uniform given its view. Masks derived from the source shares, as in the Rep3 Reloaded conversion, make it local but available only online, which forfeits the preprocessing benefit of masked sharing.

Hence, with preprocessed target randomness, discarding components (to additive, or masked to replicated with replicated-shared masks) is local, and giving a party a component it lacked (additive to replicated or masked, replicated to masked) is interactive.

---

#### Finding F10: Share Conversions

Within a fixed party set and with preprocessed target randomness, whether a conversion is local or interactive is fully determined by whether it *discards* or *constructs* redundancy. Reducing to additive sharing (`a`) is always local, and masked-to-replicated (`m`→`r`) is local too when the mask is replicated-shared. Every other direction requires at least one round, with cost depending on how much redundancy the source scheme already carries. Once the conversion moves to a disjoint party set, this locality disappears entirely: every such conversion requires a full reshare, regardless of scheme.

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
| 📖 Bibliography | [Bibliography](../../Bibliography/references.md) |

[← Back to README](../../README.md)
