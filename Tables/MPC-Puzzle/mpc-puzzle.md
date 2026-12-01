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

#### Unified secret-sharing schemes

The schemes considered in the paper, in a unified notation (paper, Appendix E). For readability, some schemes are presented in a unified form without altering their semantics, and variants within a category are marked with numeric superscripts. We write $[\cdot]$ for 2PC, $[\![\cdot]\!]$ for 3PC, and $\langle\!\langle\cdot\rangle\!\rangle$ for 4PC sharings, with superscripts $\mathsf{a}$ (additive), $\mathsf{r}$ (replicated), and $\mathsf{m}$ (masked). In masked sharings, $m_x$ is the public masked value (written $\hat{x}$ above) and $\lambda_x^{i}$ are the mask components. Sec. (threat model): **SH** = semi-honest, **Mal.** = malicious.

| Setting | Notation | $P_1$ | $P_2$ | $P_3$ | $P_4$ | Semantics | Sec. | Works |
| --- | :-: | :-: | :-: | :-: | :-: | --- | :-: | --- |
| 2PC | $[x]^{\mathsf{a}}$ | $x_1$ | $x_2$ | – | – | $x = x_1 + x_2$ | SH | SecureML [133](../../Bibliography/references.md#SecureML/DBLP:conf/sp/MohasselZ17), ABY [56](../../Bibliography/references.md#ABY/DBLP:conf/ndss/Demmler0Z15), Chameleon [154](../../Bibliography/references.md#Chameleon/DBLP:conf/ccs/RiaziWTS0K18), MiniONN [115](../../Bibliography/references.md#MiniONN/DBLP:conf/ccs/LiuJLA17), XONN [153](../../Bibliography/references.md#xonn/DBLP:conf/uss/RiaziS0LLK19), SirNN [149](../../Bibliography/references.md#Sirnn/DBLP:conf/sp/RatheeRGGSCR21), Cheetah [89](../../Bibliography/references.md#Cheetah/DBLP:conf/uss/HuangLHD22) |
|  | $[x]^{\mathsf{a,1}}$ | $(x_1, \Delta_1)$ | $(x_2, \Delta_2)$ | – | – | $x = x_1 + x_2$, $\Delta = \alpha \cdot x$, $\Delta = \Delta_1 + \Delta_2$ | Mal. | MD-ML [193](../../Bibliography/references.md#md-ml/DBLP:conf/uss/YuanYZ0G024) <sup>1,2</sup> |
|  | $[x]^{\mathsf{m}}$ | $(m_x, \lambda_x^{1})$ | $(m_x, \lambda_x^{2})$ | – | – | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2}$ | SH | ABY2.0 [138](../../Bibliography/references.md#ABY2/DBLP:conf/uss/Patra0SY21) |
| 3PC | $[\![x]\!]^{\mathsf{a}}$ | $x_1$ | $x_2$ | $x_3$ | – | $x = x_1 + x_2 + x_3$ | SH | – |
|  | $[\![x]\!]^{\mathsf{r}}$ | $(x_1, x_2)$ | $(x_2, x_3)$ | $(x_3, x_1)$ | – | $x = x_1 + x_2 + x_3$ | SH, Mal. | ABY3 [132](../../Bibliography/references.md#ABY3/DBLP:conf/ccs/MohasselR18), Falcon [179](../../Bibliography/references.md#Falcon/DBLP:journals/popets/WaghTBKMR21) |
|  | $[\![x]\!]^{\mathsf{r,1}}$ | $(x_1, x_2, \Delta_1, \Delta_2)$ | $(x_2, x_3, \Delta_2, \Delta_3)$ | $(x_3, x_1, \Delta_3, \Delta_1)$ | – | $x = x_1 + x_2 + x_3$, $\Delta = \alpha \cdot x$, $\Delta = \Delta_1 + \Delta_2 + \Delta_3$ | Mal. | Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21) <sup>1,2</sup> |
|  | $[\![x]\!]^{\mathsf{m}}$ | $(m_x, \lambda_x^{1}, \lambda_x^{2})$ | $(m_x, \lambda_x^{2}, \lambda_x^{3})$ | $(m_x, \lambda_x^{3}, \lambda_x^{1})$ | – | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2} + \lambda_x^{3}$ | SH, Mal. | BLAZE [139](../../Bibliography/references.md#BLAZE/DBLP:conf/ndss/PatraS20), SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21), Meteor [61](../../Bibliography/references.md#meteor/DBLP:conf/www/DongCJLW23), Brüggemann et al. [31](../../Bibliography/references.md#Impostor/DBLP:conf/sp/BruggemannSSSY24) <sup>2</sup> |
|  | $[\![x]\!]^{\mathsf{m,1}}$ | $(m_x, \lambda_x^{1})$ | $(m_x, \lambda_x^{2})$ | $(\lambda_x^{1}, \lambda_x^{2})$ | – | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2}$ | SH | ASTRA [38](../../Bibliography/references.md#astra/DBLP:conf/ccs/ChaudhariCPS19), Brüggemann et al. [31](../../Bibliography/references.md#Impostor/DBLP:conf/sp/BruggemannSSSY24) |
|  | $[\![x]\!]^{\mathsf{m,2}}$ | $(m_{x,2}, \lambda_x^{1})$ | $(m_{x,1}, \lambda_x^{2})$ | $(\lambda_x^{1}, \lambda_x^{2})$ | – | $x = m_{x,1} - \lambda_x^{1}$; $x = m_{x,2} - \lambda_x^{2}$ | SH | Trio/Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25) |
| 4PC | $\langle\!\langle x\rangle\!\rangle^{\mathsf{a}}$ | $x_1$ | $x_2$ | $x_3$ | $x_4$ | $x = x_1 + x_2 + x_3 + x_4$ | SH | – |
|  | $\langle\!\langle x\rangle\!\rangle^{\mathsf{a,1}}$ | $x_1$ | $x_1$ or $x_2$ | $x_2$ or $x_1$ | $x_2$ | $x = x_1 + x_2$ | SH | Force [48](../../Bibliography/references.md#Force/DBLP:conf/nordsec/DaiDJLMS23) |
|  | $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ | $(x_1, x_2, x_3)$ | $(x_2, x_3, x_4)$ | $(x_3, x_4, x_1)$ | $(x_4, x_1, x_2)$ | $x = x_1 + x_2 + x_3 + x_4$ | Mal. | Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21) |
|  | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ | $(m_x, \lambda_x^{1}, \lambda_x^{2}, \lambda_x^{3})$ | $(m_x, \lambda_x^{2}, \lambda_x^{3}, \lambda_x^{4})$ | $(m_x, \lambda_x^{3}, \lambda_x^{4}, \lambda_x^{1})$ | $(m_x, \lambda_x^{4}, \lambda_x^{1}, \lambda_x^{2})$ | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2} + \lambda_x^{3} + \lambda_x^{4}$ | Mal. | – |
|  | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,1}}$ | $(m_x, \lambda_x^{1}, \lambda_x^{2})$ | $(m_x, \lambda_x^{2}, \lambda_x^{3})$ | $(m_x, \lambda_x^{3}, \lambda_x^{1})$ | $(\lambda_x^{1}, \lambda_x^{2}, \lambda_x^{3})$ | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2} + \lambda_x^{3}$ | Mal. | SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21), Trident [39](../../Bibliography/references.md#trident/DBLP:conf/ndss/ChaudhariRS20), Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22), Trio/Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25) <sup>3</sup> |
|  | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,2}}$ | $(m_{x,1}, m_{x,2}, \lambda_x^{1})$ | $(m_{x,1}, m_{x,2}, \lambda_x^{2})$ | $(m_{x,1}, \lambda_x^{1}, \lambda_x^{2})$ | $(m_{x,2}, \lambda_x^{1}, \lambda_x^{2})$ | $x = m_x - \lambda_x$; $\lambda_x = \lambda_x^{1} + \lambda_x^{2}$; $m_x = m_{x,1} + m_{x,2}$ | Mal. | FLASH [33](../../Bibliography/references.md#Flash/DBLP:journals/popets/ByaliCPS20) |

<sup>1</sup> $\alpha$: global MAC key.
<sup>2</sup> Requires operation over the larger ring $\mathbb{Z}_{2^{\ell+s}}$ with slack $s$ (see [Notation](../notation.md)).
<sup>3</sup> Uses the unified sharing semantics for BLAZE [139](../../Bibliography/references.md#BLAZE/DBLP:conf/ndss/PatraS20) and SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21) from MPCLeague [166](../../Bibliography/references.md#MPCLeague/DBLP:journals/corr/abs-2112-13338).

---

#### Mapping prior notations to the unified schemes

Correspondence between the notation used in prior works and the unified notation above (paper, Appendix E). Only schemes whose original notation diverges from the unified one are listed. Each row gives the mapping of parties, shares, and the original sharing semantics; $\equiv$ means the original shares and semantics already match.

| Notation | Work | Parties | Shares | Semantics |
| :-: | --- | --- | --- | --- |
| $[x]^{\mathsf{a,1}}$ | MD-ML [193](../../Bibliography/references.md#md-ml/DBLP:conf/uss/YuanYZ0G024) | $P_1 \rightarrow P_1$<br>$P_2 \rightarrow P_2$ | $x^1 \rightarrow x_1$, $x^2 \rightarrow x_2$<br>$m_x^{1} \rightarrow \Delta_1$, $m_x^{2} \rightarrow \Delta_2$ | $x = x^1 + x^2$<br>$m_x = x \cdot \alpha$, $m_x = m_x^1 + m_x^2$ |
| $[x]^{\mathsf{m}}$ | ABY2.0 [138](../../Bibliography/references.md#ABY2/DBLP:conf/uss/Patra0SY21) | $P_0 \rightarrow P_1$<br>$P_1 \rightarrow P_2$ | $\Delta_v \rightarrow m_x$<br>$\delta_{v_1} \rightarrow \lambda_x^{1}$, $\delta_{v_2} \rightarrow \lambda_x^{2}$ | $\Delta_v = v + \delta_v$<br>$\delta_v = \delta_{v_1} + \delta_{v_2}$ |
| $[\![x]\!]^{\mathsf{r,1}}$ | Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21) | $P_0 \rightarrow P_1$<br>$P_1 \rightarrow P_2$<br>$P_2 \rightarrow P_3$ | $r \rightarrow \alpha$, $[x\cdot r]_0 \rightarrow \Delta_1$<br>$[x\cdot r]_1 \rightarrow \Delta_2$, $[x\cdot r]_2 \rightarrow \Delta_3$ | $[x\cdot r] = \sum_{i=0}^{2} [x\cdot r]_i$ |
| $[\![x]\!]^{\mathsf{m}}$ | Meteor [61](../../Bibliography/references.md#meteor/DBLP:conf/www/DongCJLW23) | $P_0 \rightarrow P_1$<br>$P_1 \rightarrow P_2$<br>$P_2 \rightarrow P_3$ | $m_x \rightarrow m_x$, $\langle\psi\rangle_0 \rightarrow -\lambda_x^{1}$<br>$\langle\psi\rangle_1 \rightarrow -\lambda_x^{2}$, $\langle\psi\rangle_2 \rightarrow -\lambda_x^{3}$ | $m_x = x - \psi_x$<br>$\psi_x = \sum_{i=0}^{2} \langle\psi_x\rangle_i$ |
| $[\![x]\!]^{\mathsf{m}}$ | SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21) | $P_0 \rightarrow P_1$<br>$P_1 \rightarrow P_3$<br>$P_2 \rightarrow P_2$ | $[\alpha_v]_1 \rightarrow \lambda_x^{1}$, $[\alpha_v]_2 \rightarrow \lambda_x^{2}$<br>$\beta_v + \gamma_v \rightarrow m_x$, $\gamma_v \rightarrow \lambda_x^{3}$ | $v = \beta_v - \alpha_v$<br>$\alpha_v = [\alpha_v]_1 + [\alpha_v]_2$ |
| $[\![x]\!]^{\mathsf{m}}$ | BLAZE [139](../../Bibliography/references.md#BLAZE/DBLP:conf/ndss/PatraS20) | $P_0 \rightarrow P_3$<br>$P_1 \rightarrow P_1$<br>$P_2 \rightarrow P_2$ | $[\alpha_v]_1 \rightarrow \lambda_x^{1}$, $[\alpha_v]_2 \rightarrow \lambda_x^{3}$<br>$\beta_v + \gamma_v \rightarrow m_x$, $\gamma_v \rightarrow \lambda_x^{2}$ | $v = \beta_v - \alpha_v$<br>$\alpha_v = [\alpha_v]_1 + [\alpha_v]_2$ |
| $[\![x]\!]^{\mathsf{m,1}}$ | ASTRA [38](../../Bibliography/references.md#astra/DBLP:conf/ccs/ChaudhariCPS19) | $P_0 \rightarrow P_3$<br>$P_1 \rightarrow P_1$<br>$P_2 \rightarrow P_2$ | $m_v \rightarrow m_x$<br>$\lambda_{v,1} \rightarrow \lambda_x^{1}$, $\lambda_{v,2} \rightarrow \lambda_x^{2}$ | $v = m_v - \lambda_v$<br>$\lambda_v = \lambda_{v,1} + \lambda_{v,2}$ |
| $[\![x]\!]^{\mathsf{m,2}}$ | Trio/Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25) | $P_0 \rightarrow P_3$<br>$P_1 \rightarrow P_1$<br>$P_2 \rightarrow P_2$ | $\equiv$ | $\equiv$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{a,1}}$ | Force [48](../../Bibliography/references.md#Force/DBLP:conf/nordsec/DaiDJLMS23) | $P_A \rightarrow P_1$, $P_B \rightarrow P_2$<br>$P_C \rightarrow P_3$, $P_D \rightarrow P_4$ | $\equiv$ | $\equiv$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ | Fantastic Four [50](../../Bibliography/references.md#fantasticfour/DBLP:conf/uss/Dalskov0K21) | $P_0 \rightarrow P_1$, $P_1 \rightarrow P_2$<br>$P_2 \rightarrow P_3$, $P_3 \rightarrow P_4$ | $x_0 \rightarrow x_4$, $x_1 \rightarrow x_1$<br>$x_2 \rightarrow x_2$, $x_3 \rightarrow x_3$ | $x = \sum_{i=0}^{3} x_i$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,1}}$ | Trident [39](../../Bibliography/references.md#trident/DBLP:conf/ndss/ChaudhariRS20) | $P_0 \rightarrow P_4$, $P_1 \rightarrow P_2$<br>$P_2 \rightarrow P_3$, $P_3 \rightarrow P_1$ | $m_v \rightarrow m_x$, $\lambda_{v,1} \rightarrow \lambda_x^{1}$<br>$\lambda_{v,2} \rightarrow \lambda_x^{2}$, $\lambda_{v,3} \rightarrow \lambda_x^{3}$ | $v = m_v - \lambda_v$<br>$\lambda_v = \sum_{i=1}^{3} \lambda_{v,i}$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,1}}$ | Trio/Quad [83](../../Bibliography/references.md#hpmpc/DBLP:journals/popets/HarthKitzerowSWYCA25) | $P_0 \rightarrow P_1$, $P_1 \rightarrow P_2$<br>$P_2 \rightarrow P_3$, $P_3 \rightarrow P_4$ | $m_x^{\ast} + \lambda_x \rightarrow m_x$, $\lambda_x^{1} \rightarrow \lambda_x^{1}$<br>$\lambda_x^{2} \rightarrow \lambda_x^{2}$, $\lambda_x^{\ast} \rightarrow \lambda_x^{3}$ | $x = m_x^{\ast} - \lambda_x^{\ast}$, $x = m_x - \lambda_x$<br>$\lambda_x = \lambda_x^{1} + \lambda_x^{2}$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,1}}$ | SWIFT [102](../../Bibliography/references.md#swift/DBLP:conf/uss/KotiPPS21) | $P_0 \rightarrow P_1$, $P_1 \rightarrow P_3$<br>$P_2 \rightarrow P_2$, $P_3 \rightarrow P_4$ | $[\alpha_v]_1 \rightarrow \lambda_x^{1}$, $[\alpha_v]_2 \rightarrow \lambda_x^{2}$<br>$\beta_v + \gamma_v \rightarrow m_x$, $\gamma_v \rightarrow \lambda_x^{3}$ | $v = \beta_v - \alpha_v$<br>$\alpha_v = [\alpha_v]_1 + [\alpha_v]_2$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,1}}$ | Tetrad [104](../../Bibliography/references.md#tetrad/DBLP:conf/ndss/KotiPRS22) | $P_0 \rightarrow P_4$, $P_1 \rightarrow P_3$<br>$P_2 \rightarrow P_2$, $P_3 \rightarrow P_1$ | $m_v \rightarrow m_x$, $\lambda_{v,1} \rightarrow \lambda_x^{1}$<br>$\lambda_{v,2} \rightarrow \lambda_x^{2}$, $\lambda_{v,3} \rightarrow \lambda_x^{3}$ | $v = m_v - \lambda_v$<br>$\lambda_v = \sum_{i=1}^{3} \lambda_{v,i}$ |
| $\langle\!\langle x\rangle\!\rangle^{\mathsf{m,2}}$ | FLASH [33](../../Bibliography/references.md#Flash/DBLP:journals/popets/ByaliCPS20) | $E_1 \rightarrow P_1$, $E_2 \rightarrow P_2$<br>$V_1 \rightarrow P_3$, $V_2 \rightarrow P_4$ | $\mu_x^1 \rightarrow m_{x,1}$, $\mu_x^2 \rightarrow m_{x,2}$<br>$\sigma_x^1 \rightarrow \lambda_x^{1}$, $\sigma_x^2 \rightarrow \lambda_x^{2}$ | $\mu_x = \mu_x^1 + \mu_x^2$, $\sigma_x = \sigma_x^1 + \sigma_x^2$<br>$x = \mu_x - \sigma_x$ |

---

#### Same-Party-Set Conversion Costs

Costs assume a fixed set of parties (no party joins or leaves) and are given in bits of communication per shared element, where $\ell$ is the ring bit-length. The reported costs are upper bounds: tighter variants exist for some conversions, e.g., a one-round $4\ell$ variant of the 3PC-to-2PC additive-to-masked conversion.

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

##### Local conversion formulas

The standard local (non-interactive) conversions from a source of $N_S$ parties to a destination of $N_D$ parties within the same party set (paper, Appendix E), giving the target share each party computes from its own source shares. Notation as in [Unified secret-sharing schemes](#unified-secret-sharing-schemes).

| Setting | $N_S \rightarrow N_D$ | Conversion | $P_1$ | $P_2$ | $P_3$ | $P_4$ |
| --- | :-: | --- | :-: | :-: | :-: | :-: |
| 2PC | 2 → 2 | $[x]^{\mathsf{m}}$ → $[y]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | – | – |
| 3PC | 3 → 3 | $[\![x]\!]^{\mathsf{r}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = x_3$ | – |
|  | 3 → 3 | $[\![x]\!]^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = -\lambda_x^{3}$ | – |
|  | 3 → 3 | $[\![x]\!]^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{r}}$ | $y_1 = m_x - \lambda_x^{1}$<br>$y_2 = -\lambda_x^{2}$ | $y_2 = -\lambda_x^{2}$<br>$y_3 = -\lambda_x^{3}$ | $y_3 = -\lambda_x^{3}$<br>$y_1 = m_x - \lambda_x^{1}$ | – |
|  | 3 → 2 | $[\![x]\!]^{\mathsf{r}}$ → $[y]^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2 + x_3$ | – | – |
|  | 3 → 2 | $[\![x]\!]^{\mathsf{m}}$ → $[y]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2} - \lambda_x^{3}$ | – | – |
|  | 3 → 2 | $[\![x]\!]^{\mathsf{m}}$ → $[y]^{\mathsf{m}}$ | $m_y = m_x$<br>$\lambda_y^{1} = \lambda_x^{1}$ | $m_y = m_x$<br>$\lambda_y^{2} = \lambda_x^{2} + \lambda_x^{3}$ | – | – |
|  | 2 → 3 | $[x]^{\mathsf{a}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = 0$ | – |
|  | 2 → 3 | $[x]^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = 0$ | – |
| 4PC | 4 → 4 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = x_3$ | $y_4 = x_4$ |
|  | 4 → 4 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = -\lambda_x^{3}$ | $y_4 = -\lambda_x^{4}$ |
|  | 4 → 4 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{r}}$ | $y_1 = m_x - \lambda_x^{1}$<br>$y_2 = -\lambda_x^{2}$<br>$y_3 = -\lambda_x^{3}$ | $y_2 = -\lambda_x^{2}$<br>$y_3 = -\lambda_x^{3}$<br>$y_4 = -\lambda_x^{4}$ | $y_3 = -\lambda_x^{3}$<br>$y_4 = -\lambda_x^{4}$<br>$y_1 = m_x - \lambda_x^{1}$ | $y_4 = -\lambda_x^{4}$<br>$y_1 = m_x - \lambda_x^{1}$<br>$y_2 = -\lambda_x^{2}$ |
|  | 4 → 3 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = x_3 + x_4$ | – |
|  | 4 → 3 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ → $[\![y]\!]^{\mathsf{r}}$ | $y_1 = x_1$<br>$y_2 = x_2$ | $y_2 = x_2$<br>$y_3 = x_3 + x_4$ | $y_3 = x_3 + x_4$<br>$y_1 = x_1$ | – |
|  | 4 → 3 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = -\lambda_x^{3} - \lambda_x^{4}$ | – |
|  | 4 → 3 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{r}}$ | $y_1 = m_x - \lambda_x^{1}$<br>$y_2 = -\lambda_x^{2}$ | $y_2 = -\lambda_x^{2}$<br>$y_3 = -\lambda_x^{3} - \lambda_x^{4}$ | $y_3 = -\lambda_x^{3} - \lambda_x^{4}$<br>$y_1 = m_x - \lambda_x^{1}$ | – |
|  | 4 → 3 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $[\![y]\!]^{\mathsf{m}}$ | $m_y = m_x$<br>$\lambda_y^{1} = \lambda_x^{1}$<br>$\lambda_y^{2} = \lambda_x^{2}$ | $m_y = m_x$<br>$\lambda_y^{2} = \lambda_x^{2}$<br>$\lambda_y^{3} = \lambda_x^{3} + \lambda_x^{4}$ | $m_y = m_x$<br>$\lambda_y^{3} = \lambda_x^{3} + \lambda_x^{4}$<br>$\lambda_y^{1} = \lambda_x^{1}$ | – |
|  | 3 → 4 | $[\![x]\!]^{\mathsf{a}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = x_3$ | $y_4 = 0$ |
|  | 3 → 4 | $[\![x]\!]^{\mathsf{r}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = x_3$ | $y_4 = 0$ |
|  | 3 → 4 | $[\![x]\!]^{\mathsf{m}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = -\lambda_x^{3}$ | $y_4 = 0$ |
|  | 4 → 2 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{r}}$ → $[y]^{\mathsf{a}}$ | $y_1 = x_1 + x_3$ | $y_2 = x_2 + x_4$ | – | – |
|  | 4 → 2 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $[y]^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1} - \lambda_x^{3}$ | $y_2 = -\lambda_x^{2} - \lambda_x^{4}$ | – | – |
|  | 4 → 2 | $\langle\!\langle x\rangle\!\rangle^{\mathsf{m}}$ → $[y]^{\mathsf{m}}$ | $m_y = m_x$<br>$\lambda_y^{1} = \lambda_x^{1} + \lambda_x^{3}$ | $m_y = m_x$<br>$\lambda_y^{2} = \lambda_x^{2} + \lambda_x^{4}$ | – | – |
|  | 2 → 4 | $[x]^{\mathsf{a}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = x_1$ | $y_2 = x_2$ | $y_3 = 0$ | $y_4 = 0$ |
|  | 2 → 4 | $[x]^{\mathsf{m}}$ → $\langle\!\langle y\rangle\!\rangle^{\mathsf{a}}$ | $y_1 = m_x - \lambda_x^{1}$ | $y_2 = -\lambda_x^{2}$ | $y_3 = 0$ | $y_4 = 0$ |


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
| 📌 Findings & Gaps | [Findings & Research Gaps](../Findings/findings.md) |
| 📖 Bibliography | [Bibliography](../../Bibliography/references.md) |

[← Back to README](../../README.md)
