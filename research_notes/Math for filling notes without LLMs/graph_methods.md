# Graph theory and network-science methods for filling missing property values of small tagged notes (no language models)

Scope note for the report writer: the owner's problem is not classic "link prediction between two people". It is **typed slot filling**: for a bullet B with tag T and empty property P, rank the candidate values V (pages, choices, numbers, dates) that P has taken before, or say "I don't know". In graph terms that is predicting the missing edge (B, P, ?), which is exactly the "tail prediction" task of knowledge-graph completion (KGC) and the "tag recommendation for a post" task of folksonomies. Almost every published number below is on graphs that are **10x-10,000x larger** than the owner's (a few hundred nodes, ~12 bullets per tag, 139 tagged bullets). No published study I found measures any of these methods on a personal note graph of that size; every transfer to the owner's case is an inference and is labelled as such.

Sources marked "(not fetched this session)" are standard references whose URL I am confident of but whose text I did not re-read; treat the attached claim as background, not as a verified quote.

## 1. Random walk with restart / personalized PageRank (PPR), incl. Pixie, PinSage's walk part, FolkRank, Path Ranking

### Takeaway
PPR is the most natural graph method for this task and the closest published analogue (FolkRank on the user-tag-resource hypergraph) beat count-based baselines in tag recommendation, but only modestly: a simple "most popular by user/resource" count mix came "almost as good". It can abstain by the share of walk mass on the top value, and it costs milliseconds in JS on a few hundred nodes; whether it beats 29% on the owner's notes is unknown and must be measured.

### Cited Findings
- **What it does (plain):** start a "walker" at the new bullet, let it hop along links (to the pages it mentions, its parent, its journal day, its tag, other bullets under those, and their filled values), and every few hops jump back to the start. Values the walker visits most often are the best guesses; the restart keeps the walk near the bullet so "near" values win. — background; algorithm as used in [Pixie, Eksombatchai et al., arXiv 1711.07601 / WWW 2018](https://arxiv.org/pdf/1711.07601.pdf)
- Pixie runs a **biased random walk with restarts** from a weighted *set* of query nodes (a user's recent pins), with a "multi-hit booster" that favours candidates reached from several query nodes, and stops early once the top candidates are stable; walk cost is constant and independent of graph size. Pixie-recommended pins were >80% of Pinterest engagement on a 3B-node, 17B-edge graph; target p99 latency 60 ms. — [Pixie paper](https://arxiv.org/pdf/1711.07601.pdf); [Pinterest engineering blog](https://medium.com/pinterest-engineering/introducing-pixie-an-advanced-graph-based-recommendation-system-e7b4229b664b); [Morning Paper summary](https://blog.acolyer.org/2018/05/23/pixie-a-system-for-recommending-3-billion-items-to-200-million-users-in-real-time/)
- **FolkRank** (the closest published task: suggest tags for a (user, resource) post) is PageRank on the tripartite user-tag-resource hypergraph with a preference vector on the current user and resource. Jäschke et al. compared it with collaborative filtering, "most popular tags", "most popular by user", "most popular by resource" and a mix. Conclusion (verbatim gist): FolkRank was significantly better than tag-count approaches and better than CF, but "simple methods based on tag counts can provide recommendations nearly as good as the best results with only minimal computational costs". On Last.fm FolkRank recall was ~60% at 2 tags and 92% at 10 tags. Cost: O((|Y| + s)·t) for |Y| tag assignments, s nodes, t iterations. — [Jäschke, Marinho, Hotho, Schmidt-Thieme, Stumme, AI Communications 21(4) 2008, PDF](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)
- Important caveat from the same paper: they evaluated only on the **dense p-core** of each folksonomy because "many recommendation algorithms suffer from sparse data and will thus produce bad recommendations on the long tail" — i.e. the published win is on the dense part, not on sparse users like the owner. — [Jäschke et al. 2008](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)
- Later FolkRank extensions (adding content and more graph structure) exist and evaluate by recall@N for N<=10. — [Landia et al., "Deeper into the folksonomy graph", arXiv 1310.1498](https://arxiv.org/pdf/1310.1498)
- **Path Ranking Algorithm (PRA)** (Lao & Cohen 2010; Lao, Mitchell, Cohen EMNLP 2011): random walks constrained to typed *paths* (e.g. bullet -mentions-> page <-mentions- other bullet -company-> value) become features of a per-relation logistic regression; each path reads as a Horn rule. Applied to NELL (~500k beliefs). Limitation: no path, no prediction. A 2015 EMNLP follow-up found the expensive random-walk probabilities added "no discernible benefit" over simply knowing whether the path exists. — [Lao, Mitchell, Cohen EMNLP 2011](https://aclanthology.org/D11-1049/); [Gardner & Mitchell EMNLP 2015](https://aclanthology.org/D15-1173.pdf)
- PPR is used as a strong pairwise heuristic (and to pick "hard negatives") in the 2023 link-prediction benchmark HeaRT. — [Li et al., NeurIPS 2023 D&B, arXiv 2306.10453](https://arxiv.org/abs/2306.10453v1)
- PinSage (Ying et al. KDD 2018) uses short random walks to pick each node's "importance-based neighbourhood" before a graph convolution; only the walk part is relevant here (not fetched this session): [arXiv 1806.01973](https://arxiv.org/abs/1806.01973).
- TrustRank (Gyöngyi, Garcia-Molina, Pedersen VLDB 2004) is PPR whose restart vector is a hand-picked trusted seed set; covered in [Stanford CS246 slides](https://web.stanford.edu/class/cs246/slides/10-spam.pdf) (not fetched this session).

### Inferences
- **How to rank values for property P of tag T:** build a typed graph with nodes {bullets, pages, journal days, tags, values}; edges: bullet–page (mentions), bullet–parent bullet, bullet–day, bullet–tag, tag–parent tag, bullet–value (filled property, typed by P). Restart vector = the new bullet (or, Pixie-style, a weighted set: its linked pages weight 1, parent 1, tag 0.5, day 0.3, previous bullet 0.3). Run 2–4 hop walks (or power iteration with restart α≈0.3–0.5). Score each candidate value *of property P* (only values that P has held) by visit mass; apply Pixie's multi-hit boost (count how many distinct query nodes reached it). Normalise by the value's global popularity (divide by degree^β, β≈0.5) so the walk doesn't just rediscover "most common value" — FolkRank does this by subtracting a non-personalised PageRank run.
- **Connections used:** links, parent, day, tag (and tag hierarchy), other filled values, time (by down-weighting old bullets' edges), presses (accepted values add/strengthen bullet–value edges; dismissed ones can be negative weights or removed).
- **Abstention:** confidence = share of P-value mass on the top candidate, and/or margin top1 − top2, and/or multi-hit count ≥ 2. Calibrate the threshold on replay so that the "fill automatically" subset reaches 90% precision; the rest become "offer to press". Plausible that this gives a small high-precision subset (bullets whose linked page has always co-occurred with one value, e.g. "Electricity company page → company = X"), but nothing published proves this at this size.
- **Data need:** a walk needs a path. ~4 in 10 tagged bullets link a page; for the other 6 the only paths go through parent, day and tag, and the tag path just reproduces "most common value for this tag" (12%). So expected gain is concentrated on the linked 40% and on bullets nested under an informative parent.
- **Cost in JS:** a few hundred nodes, a few thousand edges: exact power iteration (20–50 iterations over an adjacency list) is well under 10 ms; Monte Carlo with ~1,000 walks of length ≤4 is similar. Build the graph once on load, update incrementally on each edit.
- **Fair test:** replay in written order (graph built only from bullets written *before* the test bullet, including their then-filled values), report top-1 accuracy on the 141 filled values, the correct-"empty" rate on the 204 empty ones, and precision/coverage curve at the abstention threshold; compare against most-common-value (12%) and nearest-earlier-bullet (29%). 5-fold CV leaks future links into the graph, so replay is the honest protocol here.

### Gaps
- No published evaluation of PPR/FolkRank on a graph of a few hundred nodes or on personal notes; the FolkRank results were deliberately restricted to dense cores.
- I could not extract Jäschke's per-dataset precision@1 numbers cleanly (PDF text was garbled); only the qualitative conclusions and the Last.fm recall figures above are verified.

## 2. Link-prediction heuristics: common neighbours, Jaccard, Adamic-Adar, resource allocation, Katz, preferential attachment

### Takeaway
On sparse, low-clustering networks every local heuristic collapses toward chance (AUC ~0.56–0.59 on power grid and router networks), while on clustered ones resource allocation (RA) ≈ common neighbours ≈ Adamic-Adar are best (AUC ~0.93–0.96). No single heuristic wins everywhere; stacking many is near-optimal. For the owner, these are best used as *scores over "bullets that share neighbours with this bullet"*, i.e. item-based kNN over link sets.

### Cited Findings
- **What they do (plain):** two things are probably linked if they share many neighbours. Common neighbours counts shared neighbours; Jaccard divides by all neighbours; Adamic-Adar and resource allocation count shared neighbours but give *less* credit to very popular ones (1/log degree and 1/degree respectively); Katz counts all paths of all lengths with longer paths discounted; preferential attachment just multiplies the two popularities. — definitions per [Zhou, Lü, Zhang, "Predicting missing links via local information", EPJ B 2009, arXiv 0901.0553](https://ar5iv.arxiv.org/html/0901.0553); Katz/Adamic-Adar as in [Liben-Nowell & Kleinberg, JASIST 2007](https://people.csail.mit.edu/dln/papers/link/paper.pdf)
- Zhou-Lü-Zhang AUC (10 random splits) on six networks: USAir (332 nodes, 2,126 links): RA 0.955, CN 0.937, AA 0.925, Jaccard 0.901, PA 0.886. NetScience (1,461 nodes, 2,742 links): RA/CN/Jaccard 0.933, AA 0.932, PA 0.623. Power grid (4,941 nodes, 6,594 links): all neighbourhood indices 0.585–0.590, PA 0.446. Router/INT (5,022 nodes, 6,258 links): 0.552–0.559, PA 0.464. — [arXiv 0901.0553 Table 2](https://ar5iv.arxiv.org/html/0901.0553)
- Their conclusions: CN best overall among the nine classic indices, AA second, the new RA beats all; indices differ only on networks with high clustering and degree heterogeneity; AA and RA are similar when average degree is small; PA is poor and gives zero/bad scores on networks with many disconnected components. — [arXiv 0901.0553](https://ar5iv.arxiv.org/html/0901.0553)
- Liben-Nowell & Kleinberg formalised the link-prediction problem on co-authorship networks and found proximity measures (Katz, Adamic-Adar, etc.) outperform random prediction, while absolute accuracy stays low. — [Liben-Nowell & Kleinberg 2007](https://people.csail.mit.edu/dln/papers/link/paper.pdf) (exact improvement factors not extracted this session)
- Ghasemian et al. (PNAS 2020): 203 link predictors on 548 networks; "no one predictor or family is best, or worst, across all realistic inputs"; stacking them (meta-learning) is nearly always best and nearly optimal; social networks easiest, biological/technological hardest. — [arXiv 1909.07578](https://arxiv.org/abs/1909.07578v1); [PMC version](https://pmc.ncbi.nlm.nih.gov/articles/PMC7519231)
- Li et al. (NeurIPS 2023): once baselines are tuned and evaluation is realistic (HeaRT, hard negatives), classic pairwise heuristics (CN, AA, RA, shortest path, Katz) are strong baselines and many claimed GNN gains shrink. — [arXiv 2306.10453](https://arxiv.org/abs/2306.10453v1)
- Survey for definitions/overview (not fetched this session): Lü & Zhou, "Link prediction in complex networks: a survey", Physica A 2011, [arXiv 1010.0725](https://arxiv.org/abs/1010.0725).

### Inferences
- Direct use (bullet → value edge) is weak: a new bullet has no value edges yet, so CN between bullet and value is always zero. The useful form is **two-step**: (1) score earlier bullets by RA/AA/Jaccard over their *link sets* (shared pages, same parent, same day, same tag), (2) let those bullets vote with their value for P (weighted by score). This is item-based kNN / "nearest earlier bullet" but with graph neighbours instead of words — and it is the direct graph counterpart of the owner's 29% best method.
- Prefer RA (1/degree) over CN: hubs like the journal day page or the tag page are shared by everyone and should count little; RA punishes them hardest.
- Katz/longer paths add little on a few-hundred-node graph beyond 2–3 hops and blur toward global popularity.
- PA is just "most common value" in disguise (12%): useful only as the fallback/prior.
- **Abstention:** abstain when the best neighbour score is below a threshold or when the top neighbours disagree on the value (vote share < e.g. 0.8). The sparse-network collapse above (AUC ~0.56) warns that bullets with no shared page will be near-chance → abstain on them.
- **Cost:** with adjacency sets, computing RA from one bullet to all earlier bullets is O(sum of neighbours' degrees) — microseconds to a few ms.
- **Test:** same replay as §1; also report results split by "bullet links ≥1 page" vs "no page link".

### Gaps
- No study on graphs of a few hundred nodes with typed relations measuring top-1 value accuracy; the AUC figures are for "is there an edge" on homogeneous graphs and are not comparable to the owner's top-1 %.
- Kumar, Singh, Singh & Biswas, "Link prediction techniques, applications, and performance: a survey" (Physica A 2020) was not retrieved this session; no numbers from it are used.

## 3. Label propagation, harmonic functions (Zhu, Ghahramani, Lafferty 2003), graph Laplacian, spectral methods

### Takeaway
Harmonic-function label propagation is the principled "spread known values to unlabelled bullets along edges" method; it is mathematically a random walk absorbed at labelled bullets, so on this problem it is nearly the same as §1 with values as labels. It is designed for few labels, but only works if the graph connects same-value bullets more than different-value ones.

### Cited Findings
- Zhu, Ghahramani & Lafferty (ICML 2003) place labelled and unlabelled points as vertices of a weighted graph; the prediction is the mean of a Gaussian random field, a **harmonic function** (each unlabelled node's score = weighted average of its neighbours'), with stated connections to random walks, electric networks and spectral graph theory; the paper also discusses incorporating class priors and supervised classifiers' predictions. — [ICML 2003 record](https://mlanthology.org/icml/2003/zhu2003icml-semi/); [paper PDF copy](https://www.cs.virginia.edu/yanjun/teach/2014s/L10.pdf); [Zhu 2005 PhD thesis](https://www.lti.cs.cmu.edu/people/alumni/alumni-thesis/zhu-xiaojin-thesis.pdf)
- The class-prior idea ("class mass normalization", scale scores so predicted class proportions match known proportions) is covered in the thesis section "Incorporating Class Proportion Knowledge". — [Zhu thesis](https://www.lti.cs.cmu.edu/people/alumni/alumni-thesis/zhu-xiaojin-thesis.pdf)

### Inferences
- **Plain description:** treat each past bullet's filled value as a fixed colour; every unfilled bullet takes the average colour of its graph neighbours, repeated until stable. A bullet strongly connected to "Company A" bullets turns "Company A".
- **Connections used:** whichever edges build the graph — shared pages, parent, day, tag, temporal adjacency (previous/next bullet), and presses (accepted values become new labelled nodes immediately).
- **Fit:** one propagation per (tag, property), labels = its observed values plus an explicit "empty" label (important: empty is right ~60% of the time). Class mass normalization prevents the dominant value/"empty" from swallowing everything.
- **Abstention:** the harmonic score per value is a probability-like number; abstain unless max ≥ τ. Nodes with no path to any labelled node get the prior — exactly where to abstain.
- **Data need:** works with ~12 labelled bullets per tag in principle; the limiting factor is graph homophily (do same-value bullets share pages/parents?), not label count. With 6 in 10 bullets linking no page, many bullets connect only via tag/day hubs → prediction = prior.
- **Spectral methods** (Laplacian eigenvectors, spectral clustering) add nothing over direct propagation at this size and are harder to update incrementally; skip.
- **Cost:** iterative propagation over a few hundred nodes is < 10 ms in JS; exact solve (invert the unlabelled Laplacian block) also feasible (≤ ~300×300).

### Gaps
- I did not retrieve Zhu et al.'s few-label accuracy numbers (their experiments are digit/text classification with dense similarity graphs, not typed sparse graphs); no evidence found on graphs of personal notes.

## 4. Community detection (Louvain/Leiden), motifs, hypergraphs and hypergraph link prediction

### Takeaway
Communities and motifs are descriptive tools, not predictors; at a few hundred nodes they add little beyond direct neighbour voting. The hypergraph view (a bullet = a hyperedge joining the pages it mentions, its tag and its values) is the correct data model, and FolkRank already exploits it; generic hyperedge predictors are mostly deep-learning and not suited here.

### Cited Findings
- Hyperlink-prediction survey: methods fall into similarity-based, probability-based, matrix-optimisation-based and deep-learning-based; deep methods led in their benchmark; naively extending pairwise link prediction to hypergraphs "usually performs poorly" because hyperedges vary in size. — [Chen & Liu, "A Survey on Hyperlink Prediction", arXiv 2207.02911](https://arxiv.org/abs/2207.02911v1)
- Benson et al. (PNAS 2018), "Simplicial closure and higher-order link prediction": whether a group closes (an open triangle becomes a 3-way group) is predicted well by the harmonic/geometric mean of the pairwise tie strengths; higher-order prediction is "more local" than pairwise prediction. — [arXiv 1802.06916](https://arxiv.org/pdf/1802.06916)
- FolkRank's authors credit "the exploitation of the hypergraph structure" for its advantage over tag counts. — [Jäschke et al. 2008](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)
- Louvain (Blondel et al. 2008, [arXiv 0803.0476](https://arxiv.org/abs/0803.0476)) and Leiden (Traag, Waltman, van Eck 2019, [arXiv 1810.08473](https://arxiv.org/abs/1810.08473)) partition graphs by modularity; Leiden guarantees connected communities (not fetched this session).

### Inferences
- **Hyperedge-completion framing:** a tagged bullet is a partial hyperedge {tag, page1, page2, …, ?value}. Benson's locality result supports scoring a candidate value by how strongly it co-occurred (pairwise) with each existing member — e.g. geometric mean of co-occurrence counts (value, page_i) and (value, tag). This is a cheap, explainable, abstainable scorer ("seen together 5 of 5 times").
- Community labels could serve as a feature ("this bullet's pages sit in the 'house bills' cluster") but with a few hundred nodes Leiden output will be unstable between runs; small benefit, extra complexity.
- Motifs: the useful one is the "sibling pattern" (bullets under the same parent tend to share values) and the "same page → same value" wedge; both are simply rules (see §6) and need no motif-counting machinery.

### Gaps
- No evidence on community detection improving value prediction on small graphs.

## 5. Multilayer and temporal networks; bipartite projections (bullet–page, bullet–value)

### Takeaway
Treat edge types as separate layers with their own weights learned from replay, and add time decay; project bullet–page and bullet–value bipartite graphs to get bullet–bullet similarity (= §2) and page–value association (= rules, §6). These are framing choices that make §1–2 and §6 work better, not separate predictors.

### Cited Findings
- Pixie weights query nodes by recency and importance (recent and long-ago interactions both enter, with different weights). — [Pixie](https://arxiv.org/pdf/1711.07601.pdf)
- Jäschke et al. used projections of the tripartite folksonomy into user–resource and user–tag spaces to build CF neighbourhoods; user-based CF beat item-based CF on all their datasets. — [Jäschke et al. 2008](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)

### Inferences
- **Layers:** mentions, parent/child, same-day, same-tag, tag hierarchy, filled values, accepted presses. Learn one weight per layer per tag by grid search on replay (5–7 numbers: no overfitting risk worth worrying about at 139 bullets if kept that small).
- **Time:** weight earlier bullets by exp(−Δdays/τ) — bills and meetings recur, and recent values (current electricity company) should beat old ones. Also the "previous bullet with the same tag" is a temporal edge; it is the graph version of nearest-earlier-bullet (29%).
- **Bipartite page→value projection** gives a table "page X → value V for property P, n times out of m" which is directly the 1-hop rule of §6 and the most interpretable signal.
- **Numbers/dates** are not graph values: graph methods can only propose a *previous* amount/date (e.g. "same amount as last month's bill for this company") — useful for recurring bills, useless otherwise.

### Gaps
- No published multilayer/temporal value-prediction study at personal-note scale.

## 6. Knowledge-graph rule mining: AMIE/AMIE 3, AnyBURL, RuleN, SAFRAN

### Takeaway
Rule learners are the best-evidenced, most interpretable, natively abstaining option: AnyBURL matches or beats most embedding models on standard benchmarks and each prediction carries a rule confidence that can be thresholded to reach 90% precision on a subset. At the owner's scale the rule space is tiny, so a hand-written JS version of AnyBURL's ideas (short path rules + constant rules + confidence with Laplace smoothing + max/noisy-or aggregation) is cheap and testable.

### Cited Findings
- **What it does (plain):** look through past bullets for patterns like "when a Bill-payment bullet mentions page *Enel*, its company is *Enel* (9 of 10 times)" or "when a bullet sits under a parent whose company is X, its company is X (7 of 8)". Then apply the patterns to the new bullet, and trust the pattern with the best track record.
- AnyBURL (Meilicke et al., IJCAI 2019) learns rules bottom-up from sampled paths within a time budget; IJCAI version after 1000 s on an old laptop: WN18RR Hits@1 44.6 / Hits@10 55.5; FB15k-237 Hits@1 23.0 / Hits@10 47.9; described as outperforming other rule learners and competitive with latent-representation (embedding) state of the art. — [AnyBURL page](https://web.informatik.uni-mannheim.de/AnyBURL/); [IJCAI 2019 paper](https://web.informatik.uni-mannheim.de/AnyBURL/2019-05/meilicke19anyburl.pdf)
- AnyBURL-23-1x (default settings): WN18 H@1 94.8 / MRR 95.3; WN18RR H@1 46.0 / H@10 57.9 / MRR 49.9; FB15k H@1 81.0 / MRR 84.0; FB15k-237 H@1 24.7 / H@10 50.5 / MRR 33.2; YAGO3-10 H@1 49.7 / MRR 56.4; CoDEx-L H@1 25.6 / MRR 31.4. Rule types: cyclic path rules, acyclic unary rules, "zero rules" (pure distribution, weight 0.01), grounded/constant rules. Confidence uses Laplace-style smoothing assuming 5 unseen negatives by default. Datasets up to YAGO3-10 size run in <16 GB on a laptop. Predictions can be **explained** by the rules and supporting triples (PyClause). — [AnyBURL page](https://web.informatik.uni-mannheim.de/AnyBURL/)
- Reinforced AnyBURL (2020) and the VLDB Journal 2024 version report higher quality with less compute. — [arXiv 2004.04412](https://arxiv.org/pdf/2004.04412); [VLDB J. 2024](https://link.springer.com/content/pdf/10.1007/s00778-023-00800-5.pdf) (numbers not extracted)
- RuleN is AnyBURL's predecessor with a more restrictive rule language; the ISWC 2018 fine-grained evaluation found TransE, RESCAL, HolE "struggle with certain completion tasks that a rule-based approach solves with high precision", and that the two families are complementary (ensemble helps). — [Meilicke et al. ISWC 2018 / RuleN page](https://web.informatik.uni-mannheim.de/RuleN/); [paper PDF](https://www.uni-mannheim.de/media/Einrichtungen/dws/DWS_News/Documents/meilicke18ruleemb.pdf)
- Wang et al. 2019 report embedding models perform especially poorly against a simple rule-based baseline under a more realistic evaluation. — [arXiv 1810.07180](https://arxiv.org/pdf/1810.07180)
- Rossi et al. (TKDD 2021) compared 16 embedding models with AnyBURL as a rule baseline and call AnyBURL "a very challenging baseline" that outperforms most latent-feature models. — [arXiv 2002.00819](https://arxiv.org/abs/2002.00819)
- SAFRAN (Ott, Meilicke, Samwald, AKBC 2021) applies AnyBURL rules with **Non-redundant Noisy-OR**: cluster redundant rules (Jaccard of the predictions they make) before combining, because plain noisy-or assumes independent rules and did worse than taking the max; reported to beat max and plain noisy-or aggregation and several embedding models on FB15k-237. — [arXiv 2109.08002](https://arxiv.org/abs/2109.08002v1); [preprint arXiv 2012.05750](https://arxiv.org/pdf/2012.05750)
- AMIE 3 (Lajus, Galárraga, Suchanek, ESWC 2020) exhaustively mines all Horn rules above support/confidence thresholds, >15x faster than prior state of the art on DBpedia, YAGO, Wikidata; uses **PCA confidence** (partial completeness assumption: if a fact for relation R of x is known, all are), which is more lenient than standard confidence when facts are missing. AMIE+ defaults: head coverage ≥ 0.01, PCA confidence ≥ 0.1. — [PMC full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250613); [AMIE project page](https://www.mpi-inf.mpg.de/de/departments/databases-and-information-systems/research/yago-naga/amie)

### Inferences
- **Rule templates worth enumerating for the owner (all cheap at this size):**
  1. Constant rule on a linked page: `bullet mentions page X ∧ tag T ⇒ P = V` (the bipartite page→value table).
  2. Parent rule: `parent(bullet) = Q ∧ Q.P = V ⇒ bullet.P = V`, and `parent mentions X ⇒ P = V`.
  3. Sibling rule: `sibling under same parent has P = V ⇒ P = V`.
  4. Page-property rule: `bullet mentions X ∧ X.someProp = V ⇒ P = V` (e.g. the company page's own category).
  5. Cross-property rule: `bullet.P1 = A ⇒ bullet.P2 = B` (e.g. company → category/choice).
  6. Previous-same-tag rule: `previous bullet with tag T has P = V ⇒ P = V` (temporal).
  7. Zero rule: most common value / "empty" for (T, P) — the 12% prior.
  8. Word-constant rule (bridges to text methods): `bullet contains word w ⇒ P = V`.
- **Confidence for abstention:** conf = correct / (fired + k), k≈5 (AnyBURL's Laplace smoothing) — a rule seen 3/3 gets 0.375, one seen 20/20 gets 0.8; this deliberately stops auto-fill on thin evidence. Auto-fill only when the top rule's smoothed confidence ≥ the replay-calibrated threshold for 90% precision; otherwise offer. Aggregate by max (AnyBURL default) or SAFRAN-style noisy-or over non-redundant rules.
- **Presses as data:** an accept increases a rule's correct count; change/dismiss increases fired-but-wrong. This gives an online learner whose state is human-readable ("because 'Enel' was linked, 8 of 9 times").
- **Small KGs:** support thresholds from AMIE (head coverage 0.01) are irrelevant at 139 bullets; use absolute counts (≥2 or ≥3 supporting bullets) instead. The KG benchmarks show Hits@1 of 25–50% even with huge data, so 90% precision will only come from a *subset* where one strong constant rule fires — likely recurring bills linked to a company page.
- **Cost in JS:** enumerating templates 1–8 over 139 bullets is a few thousand counts; rebuild from scratch in < 50 ms, or update incrementally on each edit.
- **Test:** replay in written order; per prediction log (rule, confidence, correct?); plot precision vs coverage; pick per-tag or global threshold by nested replay (threshold chosen on earlier bullets only).

### Gaps
- No published AnyBURL/AMIE/SAFRAN evaluation on a KG with ~hundreds of entities; all numbers are on 15k–3M-entity benchmarks.
- No published precision-at-confidence curves for AnyBURL rules were retrieved; the claim that confidence is usable for 90%-precision abstention is an inference.

## 7. Knowledge-graph embeddings (TransE etc.) and GNNs: rule out?

### Takeaway
Rule them out for this task and size: they need many triples per entity and relation, degrade sharply on sparse/long-tail entities, cannot embed a brand-new bullet without retraining (transductive), give poorly calibrated scores for abstention, and on standard benchmarks are matched by rules (AnyBURL) and tuned heuristics. Keep them out unless the graph grows by orders of magnitude.

### Cited Findings
- Embedding quality "is heavily reliant on the quantity and quality of the underlying triplets"; sparse graphs are hard to embed and negative sampling produces more false negatives on them. — [Walk-and-Relate, arXiv 2209.08769](https://arxiv.org/pdf/2209.08769)
- Pujara et al. (EMNLP 2017): embeddings were evaluated on dense, reliable subsets of KGs; on sparse and noisy data they "fall short". — [ACL Anthology D17-1184](https://preview.aclanthology.org/menus/D17-1184/)
- Rule baselines outperform most embedding models (Rossi et al. 2021) and embeddings struggle on tasks rules solve with high precision (Meilicke et al. 2018). — [arXiv 2002.00819](https://arxiv.org/abs/2002.00819); [RuleN page](https://web.informatik.uni-mannheim.de/RuleN/)
- GNN link-prediction gains are often overstated; tuned heuristics are strong under realistic evaluation (HeaRT). — [Li et al. 2023](https://arxiv.org/abs/2306.10453v1)
- Inductive KGC analysis comparing GNNs and rules: [arXiv 2308.07942](https://arxiv.org/pdf/2308.07942) (not fetched in detail).

### Inferences
- With 139 tagged bullets, each value entity typically has 1–10 edges; TransE-style training would have more parameters than facts. Each new bullet is a new entity, so a transductive embedding has no vector for it at prediction time.
- A tiny GNN in JS is technically feasible, but with no node features except words (the owner's text methods already top out at 29%) it would at best re-learn what §2 and §6 compute exactly.

### Gaps
- No published experiment on KGE/GNNs at a few hundred nodes; the "rule out" verdict is an inference from sparsity evidence and benchmark comparisons.

## 8. Other graph methods that fit: collaborative filtering on graphs, item-based kNN over link sets, SimRank, stacking

### Takeaway
The most promising combination is a small **stack**: rule confidences (§6) + RA-weighted neighbour vote over link sets (§2) + PPR value mass (§1) + the prior, combined per bullet with a tiny logistic model or simply "take the most confident source", calibrated on replay. Ghasemian et al. show stacking diverse predictors is near-optimal; FolkRank's authors show a cheap count mix gets close to the best.

### Cited Findings
- Stacking diverse link predictors is nearly always best across 548 networks. — [Ghasemian et al. PNAS 2020](https://arxiv.org/abs/1909.07578v1)
- In tag recommendation, user-based CF over projected neighbourhoods beat item-based CF; a "most popular tags ρ-mix" (blend of by-user and by-resource counts) was a good accuracy/cost trade-off. — [Jäschke et al. 2008](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)
- SimRank (Jeh & Widom, KDD 2002): "two objects are similar if they are referenced by similar objects" (not fetched this session).

### Inferences
- **Item-based kNN over link sets:** represent each bullet by the set {linked pages, parent, parent's pages, tag, ancestor tags, day-of-month bucket}; Jaccard/RA similarity to earlier same-tag bullets; vote. Directly comparable to the 29% nearest-earlier-bullet text method and combinable with it (union of word set and link set).
- SimRank helps only when bullets link *different but related* pages (two pages for the same company); at a few hundred nodes it is computable (O(n²·iterations)), but the owner's notes probably have too few page–page links for it to matter.
- **Ensemble with abstention:** a calibrated "fill" decision only when ≥2 independent sources agree on the same value (multi-hit idea from Pixie) is a simple, explainable rule that typically raises precision at the cost of coverage.

### Gaps
- No evidence found on SimRank or graph CF for slot filling in personal notes.

## 9. Which graph signals should help most when only 23% of values are in the words; and what the person could change in their notes

### Takeaway
The strongest signals are, in order of likely value: (1) the pages the bullet links (constant page→value rules), (2) the parent bullet and siblings (inherited values), (3) the previous bullet with the same tag (recurrence), (4) other already-filled properties of the same bullet (cross-property rules), (5) the tag prior incl. "empty". Day and tag hubs alone give little beyond the 12% prior. Small habits — linking the company/person page, nesting recurring items under a parent that carries the shared value, and keeping one page per entity — would turn many cases into high-confidence rules.

### Cited Findings
- Neighbourhood heuristics collapse to near chance (AUC ≈ 0.56–0.59) on sparse, poorly clustered networks and work well (≈0.93–0.96) on clustered ones. — [Zhou-Lü-Zhang 2009](https://ar5iv.arxiv.org/html/0901.0553)
- PRA/path rules can predict nothing when no path connects the bullet to the value. — [Gardner & Mitchell 2015 / Lao et al. 2011](https://aclanthology.org/D15-1173.pdf)
- Graph recommenders were evaluated only on dense cores because sparse long-tail items get bad recommendations. — [Jäschke et al. 2008](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/jaeschke2008tag.pdf)
- Embedding/graph performance depends on the number of triples per entity/relation. — [Walk-and-Relate](https://arxiv.org/pdf/2209.08769)

### Inferences
- **Why links/parents beat words here:** 77% of values are not in the words, so they must come from *structure*; the only structural carriers that are specific to the value are linked pages, the parent and same-tag history. With ~4 in 10 bullets linking a page, the ceiling for the page signal is around that 40% subset; the parent/recurrence signals must cover the rest.
- **Changes the person could make (each turns sparse paths into strong rules):**
  1. **Link the counterpart page** in the bullet (`[[Enel]]`, `[[Dr Rossi]]`): creates the page→value constant rule; often the value *is* that page.
  2. **Nest recurring items under a parent** that names the shared context (e.g. a "House bills" parent, or a project bullet): siblings and parent supply values by inheritance.
  3. **Give entity pages their own properties** (company page has a category/type): enables page-property rules (template 4).
  4. **One page per entity, no aliases/variants** (or declare aliases): avoids splitting counts between "Enel" and "ENEL Energia".
  5. **Use the same tag consistently** and sub-tags where values differ systematically (e.g. "Bill payment / Electricity"): the tag hierarchy then carries the value.
  6. **Press accept/change/dismiss** rather than editing silently: every press is a labelled edge that sharpens rule confidence.
  7. Fill properties on at least the first few bullets of a recurring series: the previous-same-tag rule then works from the third occurrence.
- **Fair test protocol for all methods (shared):** replay in written order with the graph and filled values as they existed before each test bullet; metrics: top-1 accuracy on filled values, correct-empty rate, and the precision-coverage curve; report separately for bullets with/without a page link and with/without a tagged parent; baselines most-common-value (12%) and nearest-earlier-bullet (29%); choose auto-fill thresholds only from earlier data (nested replay) so the 90% claim is honest. With ~141 filled values a 90%-precision subset of, say, 20 items has a wide confidence interval (roughly ±13 points at 95%), so report the count, not just the rate.

### Gaps
- No primary source measures how much note-taking habits (linking, nesting) change prediction accuracy in PKM tools; the suggestions are inferences from how the methods work.
- I found no published PKM/personal-information-management study applying graph methods to property filling in outliners (Logseq, Roam, Obsidian) as of December 2026.
