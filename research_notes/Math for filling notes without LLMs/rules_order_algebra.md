# Algebra, order, topology and logic/rule learning for filling empty properties of tagged bullets

Scope reminder (from the brief): ~139 tagged bullets, test set 118 bullets under 10 tags (~12 per tag), 19 properties, 141 filled values and 204 empty (empty is right ~60% of the time). Baselines to beat: most common value 12%, nearest earlier bullet 29%. Auto-fill only where right 9 in 10. Plain JavaScript, under a second, no LLMs.

Notation used below: "features" of a bullet = linked pages, tag (and parent tags), parent bullet's links/tag, journal day (weekday, day of month), words, other already-filled values of the same bullet, and earlier presses (accept/change/dismiss).

---

## 1. Formal concept analysis (FCA): concept lattices, implications, Duquenne-Guigues basis, attribute completion

### Takeaway
FCA is usable and cheap at this size, but as a *rule generator* (exact implications "every bullet with these features has this value"), not as a predictor by itself; exact implications are the cleanest "certain" signal of all methods here, yet with ~12 bullets per tag most will rest on 1 to 3 bullets, so they need a minimum-support count before auto-filling.

### Plain description
Make a table: rows are bullets, columns are yes/no facts about them ("links to page Acme", "parent is tagged Meeting", "amount = 40", "written on a Monday"). FCA finds every group of bullets that share exactly the same set of facts, arranges those groups from general to specific, and reads off rules of the form "whenever a bullet has facts A and B, it also has fact C" with no exceptions.

### Cited Findings
- The Duquenne-Guigues (canonical/stem) basis is the set of implications P -> P'' over pseudo-closed sets P, and it is of minimal size among all implication sets defining the same closure — [LinCbO paper, arXiv 2011.04928](https://ar5iv.labs.arxiv.org/html/2011.04928)
- Ganter's NextClosure computes the canonical basis; computing it is equivalent to enumerating all pseudo-intents — [CEUR Vol-959](https://ceur-ws.org/Vol-959/paper3.pdf); [arXiv 2011.04928](https://ar5iv.labs.arxiv.org/html/2011.04928)
- Attribute exploration needs a search over the whole lattice, so run time depends at least on lattice size, "normally exponential in the number of attributes" — [CEUR Vol-972](https://ceur-ws.org/Vol-972/paper16.pdf)
- Closest published analogue to "attribute completion": Alam, Buzmakov, Codocedo & Napoli organise RDF data into a concept lattice and use the implications mined from it "to automatically detect missing information and then to complete RDF data" (IJCAI 2015; longer Semantic Web Journal version "Completing RDF Data in Linked Open Data Cloud using FCA") — [IJCAI 2015](https://ijcai.org/proceedings/2015/121); [SWJ 758](https://www.semantic-web-journal.net/node/758)
- FCA-based recommenders exist (concept lattice for personalised recommendation, Zou/Zhang/Wan; FCA-based Boolean matrix factorisation for collaborative filtering, Ignatov et al., described as the first study of FCA-based BMF for recommenders) — [Zou et al.](https://riunet.upv.es/bitstream/handle/10251/193225/ZouZhangWan%20-%20Using%20Concept%20Lattice%20for%20Personalized%20Recommendation%20System%20Design.pdf?sequence=3); [arXiv 1310.4366](https://ar5iv.labs.arxiv.org/html/1310.4366)
- A known practical problem for FCA recommenders is that "the size of the concept lattices generated can be very large" — [US patent 10893312](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10893312)

### Inferences
- **Lattice size here:** per tag there are ~12 to ~20 objects, so the lattice has at most 2^12 = 4096 concepts per tag in the absolute worst case and, with sparse link/tag features, in practice far fewer (every concept extent is an intersection of object rows; with ~12 rows and few shared features one expects tens to low hundreds). Over all 139 bullets with a few hundred sparse attributes, a full lattice is still small enough for plain JS in milliseconds. The "exponential" warning above is about dense, many-attribute data, not this.
- **Connections used:** any binary feature: links, tag and tag ancestors, parent's links/tag, day features, filled values of other properties ("value of property P = v" is just another attribute, so the lattice naturally captures co-occurring values). Words can be added as attributes but blow up width.
- **Prediction recipe:** for a new bullet with feature set X, compute X'' (closure over earlier bullets of the same tag). If X'' contains "company = Acme", every earlier bullet sharing all of X had Acme — an exception-free rule. This is the *same* as "all earlier bullets that share these features agree", i.e. a lower approximation in rough-set terms (section 8).
- **Abstention:** natural — no implication fires, or support |X'| below a threshold (e.g. 3), -> offer or stay empty. Precision of implications with support >=3 and zero exceptions is the subset to measure for the 90% bar. Expect coverage to be low (~4 in 10 bullets have a link at all).
- **Small data:** ~12 bullets per tag is enough to *compute*; not enough for many implications to have support >=3. Support-1 implications are trivially "true" and nearly useless (every bullet is its own closed set).
- **Cost in JS:** NextClosure / Close-by-One over ~20 objects x ~200 attributes: bitsets of 1 word per object column; well under 100 ms. No library needed.
- **Fair test:** replay in written order: for bullet t, build the context from bullets 1..t-1 of the same tag, predict, score; report precision and coverage of the "fires with support >= k" subset vs the 12% and 29% baselines (on all bullets, abstentions counted as "empty" guesses since empty is right 60% of the time — important: score "abstain -> empty" too).
- FCA's added value over plain association rules is mainly the *non-redundant, minimal* rule set (stem basis), which keeps the list a person reads short.

### Gaps
- No published accuracy number found for FCA-based attribute completion on small personal data; the RDF completion work reports qualitative/DBpedia results (full text not read). Treat FCA accuracy here as unknown until replayed.
- Did not find the average number of pseudo-intents for sparse contexts (arXiv 1802.04032 "Average Size of Implicational Bases" exists but its results weren't read).
- No Kuznetsov-authored paper specifically on attribute completion surfaced in this search.

---

## 2. Association rules (Apriori, FP-growth), class association rules (CBA, CMAR), confidence/lift

### Takeaway
Class association rules are the most directly usable family here: "if bullet has features X then property P = v (k of n times)". CBA-style ordering by confidence then support gives a readable decision list; the main problem is minimum support at ~12 bullets per tag, which should be stated in *counts* (e.g. >=3 bullets) not percentages.

### Plain description
Count how often groups of features appear together in past bullets and keep the combinations that predict a value often enough. To fill a new bullet, use the strongest rule whose conditions it meets ("bullets linking Acme had amount 40 in 5 of 5 cases").

### Cited Findings
- CBA (Liu, Hsu & Ma, KDD-98) mines class association rules — association rules whose right-hand side is restricted to the class attribute — then builds a classifier; it uses C4.5's pessimistic error pruning — [Liu, Hsu & Ma 1998 PDF](https://www.math.unipd.it/~dulli/corso04/liu98integrating.pdf); [summary](https://people.ece.ubc.ca/yingh/review/liu98.html)
- On 26 UCI datasets CBA beat C4.5 on 16 and had lower average error overall — [summary of Liu et al. 1998](https://people.ece.ubc.ca/yingh/review/liu98.html). A course slide deck gives average error 16.7% (C4.5rules) vs 15.6–15.8% (CBA); not confirmed against the paper — [UIC slides](https://www.cs.uic.edu/~hxiao/courses/cs594-slides.pdf)
- CMAR (Li, Han & Pei 2001) uses multiple rules and reports better average accuracy than CBA and C4.5 on UCI — [CMAR paper](https://www2.cs.sfu.ca/~jpei/publications/cmar.pdf)
- The single-minimum-support problem has its own literature (associative classifiers with multiple minimum supports) — [PMC4844591](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4844591/)
- R implementation of CBA and relatives: arulesCBA — [CRAN arulesCBA](https://search.r-project.org/CRAN/packages/arulesCBA/arulesCBA.pdf)

### Inferences
- **Connections used:** same binary features as FCA; each target is "property P of tag T = v" (including "P is empty", which matters because empty is right 60%).
- **Small data:** UCI benchmarks have hundreds to thousands of rows; no small-data (n≈12) evidence for CBA was found. With 12 bullets per tag, a 10% min-support = 1.2 bullets, so in practice the threshold is an absolute count. Rules with support 2–3 will dominate; confidence 100% at n=2 is weak evidence (see section 9 on Wilson bounds).
- **Lift** is unhelpful at tiny n (it explodes for rare values). Rank instead by a lower confidence bound (Wilson or Laplace) on k/n.
- **Abstention:** clean — default rule is "no fill"; auto-fill only when the best firing rule's lower bound >= 0.9 equivalent, else offer. Note: a 90% *Wilson lower bound* needs about 30+ agreeing cases with no exceptions, so to hit the 90% product target one must calibrate on replay ("rules with k>=4, 0 exceptions were right X% of the time") rather than require the per-rule bound.
- **Cost:** Apriori/FP-growth on ~139 transactions with few hundred items: milliseconds in JS, limit rule length to 2 conditions.
- **Fair test:** replay in written order; report precision/coverage curve by rule support count. Compare to 29% nearest-bullet: note that nearest-bullet is a degenerate "copy the last match" rule, so CARs should at least match it on bullets that link a page.

### Gaps
- Exact CBA per-dataset table not read; no published results of CBA/CMAR at ~10–20 rows per class.

---

## 3. Category theory and sheaves (Robinson; Spivak's ologs and functorial data migration; cellular sheaves, Hansen & Ghrist)

### Takeaway
Candidly: useful as a framing (and, at most, as a consistency score), not as a predictor. Nothing found shows sheaf or olog methods filling missing categorical values on small data better than simple rules.

### Plain description
A sheaf attaches data to each place in a network (a bullet, its parent, its page) and says how neighbouring data should agree; one can then measure how much the data disagree ("consistency radius"). Ologs are diagrams of types and arrows ("a bill payment has a company") that work like a database schema, and functors translate data from one schema to another.

### Cited Findings
- Robinson argues sheaves are "the canonical data structure for sensor integration" (Information Fusion 2017); his pipeline is sensor integration -> consistency radius -> fusion -> cohomology; the consistency radius quantifies self-consistency and lower-bounds distortion introduced by fusion — [arXiv 1603.01446](https://ar5iv.arxiv.org/html/1603.01446)
- Applications so far are from the same group (geolocation of bears with GPS/radio collars, compared against a Kalman filter) — [Sensors 2020, 20(12):3418](https://www.mdpi.com/1424-8220/20/12/3418); "canonical" is the author's own framing, no independent validation found — same source set
- Hansen & Ghrist define the sheaf Laplacian, generalising the graph Laplacian; the paper is mainly theory; applications (opinion dynamics, extracting network structure, distributed optimisation) are "outlined" in Hansen's thesis — [arXiv 1808.01513](https://arxiv.org/pdf/1808.01513); [Hansen thesis](https://core.ac.uk/download/479136918.pdf)
- Spivak & Kent's ologs (PLoS ONE 2012): types as objects, aspects as arrows, facts as commutative diagrams; an olog is similar to a relational database schema and can store instance data; functors between ologs give automatic translation — [arXiv 1102.1889](https://ar5iv.arxiv.org/html/1102.1889)
- Data migration functors induced by a schema mapping form an adjoint triple; queries are special cases (Lambert & Patterson 2024) — [arXiv 2403.19884](https://arxiv.org/pdf/2403.19884v1)

### Inferences
- **Where a sheaf framing could help:** expressing "the company of a payment bullet should agree with the company linked by its parent" as a restriction map, then a consistency check flags contradictory fills. For categorical values that check reduces to "do linked neighbours carry the same value?", which a simple rule (sections 6–7) computes directly. A sheaf Laplacian diffusion over the bullet graph is essentially label propagation with typed edges — another researcher's graph-angle territory.
- **Ologs:** the tag/property schema already *is* an olog-like schema; the formalism adds nothing to prediction.
- Cost/data: not applicable as predictors; no abstention mechanism beyond thresholding a disagreement score.
- **Verdict:** rule out as methods; keep, at most, the vocabulary ("restriction map" = "this property should match the parent's link").

### Gaps
- No paper found applying sheaves, sheaf Laplacians or ologs to missing-attribute prediction with reported accuracy, on any data size.

---

## 4. Tensor / matrix factorisation and matrix completion (CP/Tucker, RESCAL, collaborative filtering; Candès & Recht)

### Takeaway
Rule out at this size. The theory's sample requirement exceeds the number of observed cells, and the table is mostly structurally empty (each bullet only has its own tag's properties).

### Plain description
Arrange bullets x (property, value) as a big grid with holes and assume it is built from a few hidden "themes"; fill the holes from those themes. It works when the grid is large and each row and column has many known cells.

### Cited Findings
- Candès & Recht: an n x n rank-r matrix is recovered exactly with high probability by nuclear-norm minimisation if m >= C n^1.2 r log n entries are observed uniformly at random (exponent 1.25 for all ranks); the authors ask whether ~ n r polylog n suffices — [arXiv 0805.4471](https://arxiv.org/abs/0805.4471)
- Candès & Tao showed ~ C n r log n entries are necessary under uniform sampling; later work brings sufficiency to n r polylog(n) — [Recht, "A Simpler Approach to Matrix Completion"](https://arxiv.org/pdf/0910.0651)
- FCA-based Boolean matrix factorisation for collaborative filtering exists (Ignatov et al.) — [arXiv 1310.4366](https://ar5iv.labs.arxiv.org/html/1310.4366)

### Inferences
- With n ≈ 139 rows, n^1.2 ≈ 370 and log n ≈ 4.9, so even rank 1 and C = 1 asks for ~1,800 observed cells; the owner has 141 filled values (+204 known-empties). Sampling is also not uniform (bullets of one tag only touch that tag's columns), violating the theorem's model. Conclusion: no guarantee, and empirical CF at this density is known to collapse to "most popular" — i.e. the 12% baseline.
- RESCAL/CP tensor factorisation of (bullet, relation, page) has the same problem with even more parameters.
- No abstention mechanism beyond score thresholds; cost would be fine in JS but the method is not worth testing except as a sanity check against 12%.

### Gaps
- No small-data (hundreds of rows, very sparse) matrix-completion accuracy figures searched/found for categorical attributes.

---

## 5. Topological data analysis (persistent homology, Mapper)

### Takeaway
Nothing applies usefully at a few hundred points for predicting a categorical property value; candidly, rule out.

### Plain description
TDA looks at the "shape" of a cloud of points (clusters, loops, holes) across many scales; Mapper draws a small network summarising that shape. It describes structure; it does not by itself predict a missing field.

### Cited Findings
- Mapper (Singh, Mémoli, Carlsson 2007) reduces high-dimensional data to a simplicial complex at a chosen resolution; its own authors called it rather ad hoc and asked how its parameters should be chosen — [Singh et al. 2007](https://research.math.osu.edu/tgda/mapperPBG.pdf); [Belchí et al., JMLR 2020](https://jmlr2020.csail.mit.edu/papers/volume21/19-540/19-540.pdf)
- Mapper output is unstable to parameter choices and cover placement; instability measures via sub-sampling have been proposed — [Belchí et al. 2020](https://jmlr2020.csail.mit.edu/papers/volume21/19-540/19-540.pdf); [Carrière & Oudot](https://arxiv.org/pdf/1511.05823)
- Statistical guarantees for Mapper assume points sampled from an underlying manifold — [Carrière & Michel, arXiv 1912.10742](https://arxiv.org/pdf/1912.10742)

### Inferences
- Bullets are sparse binary/text items, not samples from a manifold; ~12 per tag gives no stable topology. At best, Mapper could be a visual exploration toy. Rule out.

### Gaps
- No paper found using TDA for attribute imputation on small categorical data.

---

## 6. Inductive logic programming (FOIL, Progol, Aleph, Popper, Metagol)

### Takeaway
ILP is the only family that natively learns the *relational* rules the owner's notes need ("company of X = page linked from X's parent", "date of X = X's journal day"), and it is famous for learning from very few examples; but full ILP systems (Prolog/ASP based) are heavy for plain JS. The practical route is a tiny, hand-enumerated ILP: a fixed menu of relational "templates" scored by replay.

### Plain description
ILP learns rules written in logic, like "the company of a payment is the page its parent links to", from a handful of examples and a description of how things are connected. Instead of memorising values, it learns *where to fetch* the value from, so a rule can fill a value it has never seen before.

### Cited Findings
- "Inductive logic programming at 30" (Cropper, Dumančić, Evans, Muggleton, Machine Learning 2022) reviews the decade's ILP research including learning recursive programs from few examples, predicate invention and answer-set-programming learners — [arXiv 2102.10556](https://arxiv.org/abs/2102.10556v1); companion tutorial: Cropper & Dumančić, JAIR 2022 "ILP at 30: a new introduction" — [arXiv 2008.07912](https://arxiv.org/pdf/2008.07912v2)
- Popper (Cropper & Morel, Machine Learning 2021) learns by generate–test–constrain: a hypothesis that misses a positive or covers a negative yields constraints pruning its generalisations/specialisations; constraints "drastically improve learning performance" and Popper can outperform other ILP systems in accuracy and learning time on toy games, robot strategies and list transformations — [arXiv 2005.02259](https://arxiv.org/pdf/2005.02259)
- The same paper notes ILP systems can generalise from small numbers of examples, often a single example — [arXiv 2005.02259](https://arxiv.org/pdf/2005.02259)
- Follow-ups: explaining failures at sub-program level (Hempel) reduces search; predicate invention from failures — [arXiv 2102.12551](https://arxiv.org/pdf/2102.12551v2.pdf); [arXiv 2104.14426](https://ar5iv.labs.arxiv.org/html/2104.14426)

### Inferences
- **Why it fits:** only 23% of values are in the bullet's words and ~4 in 10 bullets link a page; *value-copying* rules ("= page linked by parent", "= page linked by self that is tagged Company", "= journal day", "= same as sibling's value", "= value of the previous bullet with the same link") reach values never seen before, which value-memorising methods (CBA, OneR, most-common) cannot.
- **Connections used:** links, parent, siblings, journal day, tag hierarchy, page tags (is the linked page itself tagged Company/Person?), other values. Presses become positive/negative examples.
- **Data needed:** relational templates are evaluated by how often they would have been right; ~12 bullets per tag is enough to rank a menu of ~20–50 templates per property, but not to search open-ended programs safely (overfitting with many candidates; correct by requiring k>=3 correct and 0 wrong in replay).
- **Abstention:** clean per template — a template either produces a candidate (parent has a link that is a Company page) or not; plus its track record count.
- **Cost:** Popper/Aleph need Prolog/ASP (SWI-Prolog, clingo) — not plain JS. A hand-written "template ILP" (enumerate rule bodies up to 2 hops along typed graph edges, with a type check on the target page) is a few hundred lines of JS, milliseconds at this size. This is essentially what AMIE/AnyBURL do (section 10).
- **Fair test:** replay in written order; for each property report each template's correct/wrong/silent counts; baseline comparison as elsewhere.
- FOIL/Progol/Aleph/Metagol are covered by the survey above; no per-system small-data accuracies were gathered for this domain.

### Gaps
- No published ILP results on note-taking / personal-information data found.
- FOIL (Quinlan 1990) and Progol (Muggleton 1995) primary sources were not fetched this session.

---

## 7. Decision lists and rule learners: OneR, RIPPER, CN2, PART, Bayesian rule lists, CORELS, falling rule lists

### Takeaway
OneR is the right first experiment (it is what "words-as-pointers" and "nearest bullet" approximate, and Holte showed one-feature rules are nearly as good as trees on most benchmarks). RIPPER/CN2/PART add little at 12 rows per tag. Bayesian rule lists and CORELS give the most readable, short lists and a principled rule-ordering, but their benefits (posterior, optimality certificate) are about the training set and need more than a dozen rows to matter.

### Plain description
A decision list is an ordered checklist: "if it links Acme, amount is 40; else if its parent is Rent, amount is 900; else leave empty." OneR picks the single best feature and makes one rule per value of it; the others search for longer, still readable checklists.

### Cited Findings
- Holte (Machine Learning 1993) tested 1R on 16 commonly used datasets: its one-attribute rules were only a few percentage points less accurate than C4's pruned trees on most of them; an upper bound 1R* was close to C4, implying outperforming C4 needs more fundamental changes — [Holte 1993 (DOI)](https://www.doi.org/10.1023/A:1022631118932); [review](https://people.ece.ubc.ca/yingh/review/holte93.html); [papersdb](https://papersdb.cs.ualberta.ca/~papersdb/view_publication.php?pub_id=420)
- OneR is distributed as a baseline in Weka and the R "OneR" package — [Weka OneR](https://weka.sourceforge.io/doc.stable/weka/classifiers/rules/OneR.html); [OneR vignette](https://archive.linux.duke.edu/cran/web/packages/OneR/vignettes/OneR.html)
- RIPPER (Cohen, ICML 1995): error rates lower than or equal to C4.5rules on 22 of 37 benchmarks, scales nearly linearly, handles hundreds of thousands of noisy examples; IREP alone was efficient but often worse — [Cohen 1995 PDF](https://cs.fit.edu/~pkc/ml/related/cohen-icml95.pdf); [mlanthology](https://mlanthology.org/icml/1995/cohen1995icml-fast)
- SLIPPER (Cohen & Singer 1999) beat RIPPER 20 times on 32 benchmarks — [AAAI-99](https://cdn.aaai.org/AAAI/1999/AAAI99-049.pdf)
- Bayesian Rule Lists (Letham, Rudin, McCormick, Madigan, Annals of Applied Statistics 2015): a posterior over decision lists with a prior favouring few, short rules; stroke model from 12,586 patients, claimed as interpretable as CHADS2 but more accurate, and accuracy on par with top ML methods — [arXiv 1511.01644](https://arxiv.org/pdf/1511.01644); [Project Euclid](https://projecteuclid.org/euclid.aoas/1446488742)
- CORELS (Angelino et al., JMLR 2018): branch-and-bound producing rule lists with optimal regularised training risk and a certificate of optimality, "in seconds" on practical problems; sparse rule lists approximately as accurate as the proprietary COMPAS tool on Broward County data — [JMLR 18-17-716](https://www.jmlr.org/papers/v18/17-716.html); [arXiv 1704.01701](https://arxiv.org/abs/1704.01701)

### Inferences
- **OneR here:** per (tag, property), try each feature family as the single predictor — "linked page", "parent's link", "parent's tag", "weekday", "first word", "previous bullet's value" — and choose the family by replay accuracy; each produces a lookup table ("linked Acme -> 40, 5 of 5"). This is cheap, readable, and directly gives counts for abstention. Holte's result predicts most of the achievable accuracy at this data size comes from the single best feature.
- **RIPPER/CN2/PART:** designed for hundreds+ rows; their pruning uses held-out splits (RIPPER grows on 2/3, prunes on 1/3), which at 12 rows leaves ~4 rows for pruning — unreliable. Not recommended beyond a comparison run.
- **BRL/CORELS:** worthwhile only as a *global* list across tags (pooling 139 bullets), and only for binary targets (CORELS is binary classification; multi-value properties need one-vs-rest). Their value is the explicit penalty per extra rule, which keeps lists short; the optimality certificate is for training risk, not future accuracy. Falling rule lists (Wang & Rudin 2015) order rules by decreasing probability — conceptually perfect for "auto-fill top, offer middle, empty bottom", but no source was fetched here.
- **Abstention:** all decision lists end with a default; set default = "leave empty / offer only", and fill only from rules above a calibrated count threshold.
- **Cost in JS:** OneR trivial (<1 ms). BRL needs MCMC (seconds, fine offline). CORELS is C++; a JS port at <=50 candidate rules is feasible but unnecessary.
- **Fair test:** leave-one-out or replay within tag (5-fold CV with 12 rows = ~2 test rows per fold; replay is more honest and matches use). Report accuracy on all bullets and precision/coverage at the auto-fill threshold vs 12% and 29%.

### Gaps
- Holte's exact averages (and his result that 1R with minimum bucket size works on small data) could not be extracted: the PDF is a scanned image. Commonly quoted figures not verified here.
- Exact BRL/CORELS accuracy numbers not retrieved; no small-n (≈12) results for any of these learners found.
- Falling rule lists (Wang & Rudin, AISTATS 2015) not fetched.

---

## 8. Rough sets (Pawlak; variable precision rough sets)

### Takeaway
Rough sets give exactly the split the product needs: the lower approximation = bullets whose feature-twins all agree on a value ("certain" -> auto-fill candidate), the boundary = twins disagree ("possible" -> offer). Variable-precision rough sets add a tunable "at least 90% agree" threshold that matches the 9-in-10 rule literally.

### Plain description
Group bullets that look identical on the features you choose (same linked page, same parent tag). If every bullet in a group has the same value, a new member of that group *certainly* gets it; if they disagree, the value is only *possible*, so offer the choices instead of filling.

### Cited Findings
- Ziarko's variable precision rough set model (J. Computer and System Sciences 46:39–59, 1993) generalises Pawlak's model for classification with uncertain information: a β-lower approximation includes equivalence classes where the misclassification proportion is at most β (β in [0, 0.5)); β = 0 recovers Pawlak's classical model — [Springer s41066-016-0027-0](https://link.springer.com/content/pdf/10.1007/s41066-016-0027-0.pdf); [Handbook of Rough Set Extensions, arXiv 2604.19794](https://arxiv.org/pdf/2604.19794); [JCSS 1993 copy](https://www.slideshare.net/tawnyataylor528/journal-of-computer-and-system-sciences-46-3959-1993-vdocx)
- Rough-set rule learning separates "β-certain" and "β-possible" rules, also for incomplete data — [arXiv 1204.1467](https://arxiv.org/pdf/1204.1467)

### Inferences
- **Mapping:** lower approximation -> auto-fill (if group size >= k); boundary -> offer the group's values ranked by count; outside (no twin) -> empty/offer most common. β = 0.1 is the literal 90% line, but at group sizes 2–5 the "proportion" is too coarse (one exception in 5 = 80%), so in practice: β = 0 with minimum group size k, chosen by replay.
- **Feature choice = "reduct"** in rough-set terms: choose the smallest feature set that keeps groups consistent; at this size, enumerate single features and pairs.
- Rough sets, FCA implications and OneR tables with "n of n" counts are the same computation viewed three ways; build it once.
- **Cost:** grouping by key in a JS Map; microseconds.
- **Evidence:** no published accuracy for rough-set imputation on small personal data found — must be replayed.

### Gaps
- Pawlak 1982 primary paper not fetched; no small-data accuracy figures found.

---

## 9. Human-readable rules with counts; confidence from small counts; explainable suggestions in end-user tools

### Takeaway
Show "5 of 5 earlier bullets linking Acme had 40", and decide internally with a small-count-aware bound (Wilson lower bound or Laplace (k+1)/(n+2)), calibrated on replay. User studies show people readily give feedback on rule-based explanations, and that explain-and-correct loops improve understanding.

### Cited Findings
- For binomial proportions, the Wilson score interval keeps coverage close to nominal "even for very small sample sizes", while "exact" Clopper–Pearson intervals are too conservative (Agresti & Coull 1998) — [Agresti & Coull 1998](https://math.unm.edu/~james/Agresti1998.pdf)
- Brown, Cai & DasGupta (2001) recommend Wilson or Jeffreys for n <= 40 — [Statistical Science 2001](https://projecteuclid.org/download/pdf_1/euclid.ss/1009213286); NIST handbook agrees on Wilson's broad applicability — [NIST](https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
- The 95% Wilson interval is closely approximated by adding two successes and two failures (Agresti–Coull) — [Agresti & Coull 1998](https://math.unm.edu/~james/Agresti1998.pdf)
- Stumpf et al. (IUI 2007): email sorted into folders by learners that explained themselves in rule-based, keyword-based and similarity-based styles (122 messages from one Enron user); participants gave generous feedback without difficulty — [IUI07](https://web.engr.oregonstate.edu/~tgd/publications/IUI07-stumpf.pdf)
- Stumpf et al. 2008/2009: learners must absorb rich user feedback gracefully and explain predictions clearly — [IUI08](https://web.engr.oregonstate.edu/~burnett/Reprints/iui08_final.pdf); [IJHCS 2009](https://web.engr.oregonstate.edu/~tgd/publications/ijhcs2009-mldebug.pdf)
- Explanatory Debugging (Kulesza et al., IUI 2015, EluciDebug): system explains each prediction, user explains corrections back; participants' understanding rose by 52% — [Kulesza et al.](https://openaccess.city.ac.uk/id/eprint/13819/1/paper326.pdf); survey context — [Teso et al., Frontiers in AI 2023](https://www.frontiersin.org/articles/10.3389/frai.2023.1066049)

### Inferences
- Wilson lower bounds at 95% for k-of-k: 3/3 ≈ 0.44, 5/5 ≈ 0.57, 10/10 ≈ 0.72 (computed, standard formula). So *no* rule on one person's ~12 bullets per tag can *prove* 90%; the 90% product bar has to be met by pooling — "rules with >=4 agreeing and 0 exceptions were right X of Y times across all tags in replay" — and that pooled X/Y is what should clear 0.9 (and ideally its Wilson bound, with Y in the dozens).
- Presses are free labelled data: dismiss = negative for that rule, change = negative + positive for the new value; a rule's displayed count should include them ("accepted 4 times, changed once").
- Readable form favours rules of length 1–2 with a page name in them; Stumpf's participants gave the most feedback to rule/keyword explanations.

### Gaps
- No study found that measures acceptance rates of count-annotated suggestions in an outliner/notes app.

---

## 10. Knowledge-graph rule miners (AMIE, AnyBURL) — rule-learning angle

### Takeaway
AnyBURL is the closest off-the-shelf form of the "template ILP" recommended in section 6: it samples paths in the graph, turns them into rules like "company(X, Y) <- parent(X, Z), links(Z, Y)", scores them by confidence, and explains each prediction by the rules that fired.

### Cited Findings
- AnyBURL (Meilicke et al., IJCAI 2019) samples random paths, generalises them to Horn rules, and explains candidates by the rules that propose them; outperforms other rule-based approaches and is competitive with latent-embedding methods on KG completion — [IJCAI 2019](https://www.ijcai.org/Proceedings/2019/435); [PDF](https://web.informatik.uni-mannheim.de/AnyBURL/2019-05/meilicke19anyburl.pdf)
- Bottom rules are generalised by dropping body atoms until a quality criterion is met; low-confidence rules can still help ranking — [VLDB Journal 2024](https://link.springer.com/article/10.1007/s00778-023-00800-5)
- The 2024 version adds "object identity", which prevents many quasi-redundant rules with misleading confidence scores — [VLDB Journal 2024](https://link.springer.com/article/10.1007/s00778-023-00800-5); [arXiv 2004.04412](https://arxiv.org/pdf/2004.04412)

### Inferences
- AnyBURL is Java and tuned for millions of triples; at ~139 bullets, exhaustive enumeration of all paths up to length 2–3 is cheaper than sampling. The useful ideas to copy into JS: (i) rule body = typed path from the bullet, (ii) confidence = correct/(fires), (iii) object identity (don't let a rule use the bullet's own target value), (iv) aggregate by "max confidence of firing rules". AMIE's partial-completeness confidence (Galárraga et al. 2013; not fetched here) addresses the "empty might be right" problem — relevant because 60% of the time empty is right.

### Gaps
- No KG-rule-miner evaluation on a personal note graph found. AMIE primary paper not fetched.

---

## 11. Cross-cutting answers: which are usable at ~12 per tag, which abstain cleanly, what the person could change in their notes

### Takeaway
Usable now: OneR-style one-feature lookup tables, rough-set/FCA "all twins agree" groups, class association rules of length <=2, and a small fixed menu of relational copy-rules (ILP/AnyBURL-style), all scored by replay with counts. Clean abstention: rough sets (lower vs boundary), FCA implications, CARs with count thresholds, relational templates that simply don't fire. Rule out: matrix/tensor completion, TDA, sheaves/ologs as predictors. BRL/CORELS/RIPPER: optional comparisons, not core.

### Cited Findings
- One-feature rules are nearly as accurate as decision trees on most benchmark datasets — [Holte 1993](https://people.ece.ubc.ca/yingh/review/holte93.html)
- Matrix completion needs on the order of n r log n observations or more — [Candès & Recht](https://arxiv.org/abs/0805.4471)
- ILP can generalise from very few examples — [Cropper & Morel 2021](https://arxiv.org/pdf/2005.02259)
- Variable precision rough sets formalise "certain at a tolerance β" — [Handbook, arXiv 2604.19794](https://arxiv.org/pdf/2604.19794)

### Inferences
- **Summary table (inference, not measured):**

| Method | Usable at ~12/tag? | Clean abstention? | JS cost | Verdict |
|---|---|---|---|---|
| FCA implications / stem basis | yes (compute); few high-support rules | yes (no implication / low support) | ms | keep, merged with rough sets |
| Class association rules (CBA/CMAR) | yes with absolute count support | yes (count threshold) | ms | keep |
| Sheaves / ologs / sheaf Laplacian | no as predictor | no | n/a | framing only |
| Matrix/tensor completion | no (far below sample bound) | weak | ms–s | rule out |
| TDA / Mapper | no | no | n/a | rule out |
| ILP (full Popper/Aleph) | yes in principle | yes | needs Prolog/ASP | replace with JS template menu |
| Relational templates (ILP/AnyBURL-style) | yes; the only way to predict unseen values | yes (fires or not) | ms | keep — most promising |
| OneR | yes | yes (count per bucket) | <1 ms | keep — first experiment |
| RIPPER/CN2/PART | weak (pruning split too small) | via default rule | ms | comparison only |
| BRL / CORELS / falling rule lists | only pooled across tags; binary targets | via default rule | s (offline) | optional |
| Rough sets (Pawlak / VPRS) | yes | yes — it *is* certain vs possible | µs | keep |
| Count-annotated rules + Wilson/Laplace | yes | yes | trivial | presentation + decision layer |

- **Testing protocol for all:** replay in written order (each bullet predicted only from earlier bullets and earlier presses), per (tag, property); score abstentions as "leave empty" (correct 60% of the time by the brief's numbers) and separately report the auto-fill subset's precision and coverage. Compare with most-common (12%) and nearest-earlier-bullet (29%). 5-fold CV leaks the future and has ~2 test rows per fold per tag; use it only for pooled comparisons.
- **What the person could change in their notes so rules fire more often:**
  1. Link the counterpart page in the bullet (or its parent) — "paid [[Acme]]" — since link-based rules are the strongest and only ~4 in 10 bullets link a page.
  2. Put repeated items under a stable parent bullet ("Rent" parent with monthly children), so "parent's link/tag" rules can fire.
  3. Tag the pages themselves (Acme tagged Company, Anna tagged Person) so relational rules can check the type of the linked page and pick the right one.
  4. Use the same page name consistently (one page per company, aliases merged), which raises counts per rule.
  5. Fill a property once when it is known — every filled value becomes a training row; and press accept/change/dismiss, which count as evidence.
  6. Prefer choice lists over free text for values that repeat; free text rarely repeats exactly and cannot reach the count thresholds.

### Gaps
- None of these methods has published accuracy on personal note-taking data at ~12 examples per tag; all accuracy expectations here are inferences and must be replayed on the owner's 118-bullet test set.
- No numbers were found for how much of the 141 filled values are "copy from a linked/parent page" vs "repeat a past value" — that split decides whether relational templates or value-lookup rules matter more, and can be measured directly from the notes.
