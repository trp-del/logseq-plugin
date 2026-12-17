# Probability and statistics for predicting missing property values of small tagged notes, and for deciding when to fill automatically

Context recap (from the brief, not re-sourced): 139 tagged bullets; test set 118 bullets under 10 tags (~12 per tag), 19 properties, 141 filled values and 204 empty ("empty" is right ~60% of the time). Best existing first guess: nearest earlier bullet 29%; most common value 12%. No method reached 9/10 on any subset.

Numbers marked "computed here" were calculated in this session with exact binomial / Beta formulas in plain Python (scratch script, no external library); they are arithmetic, not literature claims.

---

## 1. Bayesian hierarchical / partial-pooling models (tag tree as hierarchy; Dirichlet-multinomial; hierarchical Pitman-Yor smoothing)

### Takeaway
Partial pooling is the most natural fit for ~12 bullets per tag: each tag's value counts are shrunk toward its parent tag's (and then the whole graph's) counts, by an amount learned from the data, so a tag with 3 examples borrows heavily and a tag with 40 mostly speaks for itself. There is no published accuracy number on anything like this task; the evidence is theoretical plus analogous wins in n-gram smoothing (Teh 2006), so it must be measured on the owner's notes.

### Cited Findings
- What it does (plain words): instead of trusting a tag's own few past values or ignoring them, the guess is a weighted mix of "what this tag usually gets" and "what its parent tag / all tags usually get", with the weight depending on how much evidence the tag has. Gelman's *Bayesian Data Analysis* (ch. 5, hierarchical models; the eight-schools example) is the standard reference for this "partial pooling" between no pooling and complete pooling — [Gelman et al., BDA3 book site](http://www.stat.columbia.edu/~gelman/book/)
- Teh (2006) builds a hierarchical Pitman-Yor model in which each context's word distribution is drawn around its parent (shorter) context's distribution; an approximation of it recovers exactly interpolated Kneser-Ney smoothing, and the full model gave cross-entropy "superior to interpolated Kneser-Ney and comparable to modified Kneser-Ney" — [Teh 2006, ACL Anthology P06-1124](https://aclanthology.org/P06-1124/)
- Teh's conference paper defers inference details to the tech report "A Bayesian Interpretation of Interpolated Kneser-Ney" (NUS TRA2/06) — [Teh 2006 PDF](https://www.cl.uni-heidelberg.de/courses/ws12/bayesmethods/Teh06.pdf)
- Extension with more levels of hierarchy (Wood & Teh, hierarchical-hierarchical PYP for domain adaptation) gave lower perplexity than single-hierarchy HPYP — i.e. sharing across related "domains" helps when one domain is small, which is the tag-tree situation — [Wood & Teh 2008/2009](https://www.cs.ubc.ca/~fwood/papers/Wood-ICMLNPBAYES-2008.pdf)

### Inferences
- Concrete formula (Dirichlet-multinomial with a hierarchical prior, i.e. additive smoothing toward the parent): P(value v | tag t, property p) = (count_t(v) + α_t · P(v | parent(t), p)) / (n_t + α_t). Chain: tag → parent tag → all bullets whose property links to a page of the same class → uniform over known pages. Hierarchical Pitman-Yor version subtracts a discount d per distinct value: (count_t(v) − d·[v seen]) / (n_t + θ) + (θ + d·K_t)/(n_t + θ) · P(v | parent), where K_t = number of distinct values seen in t.
- Connections used: tag (and tag-under-tag), the property, other values (counts), optionally time (count decay / recency weighting). It does not by itself use words, links, parent bullet, or day — but the same back-off can be applied to *contexts* other than tags: e.g. context = (tag, linked page) → (tag) → (parent tag). This is how it can absorb the "4 in 10 bullets link to a page" signal: P(company | tag=Bill payment, linked page=X) backs off to P(company | tag=Bill payment).
- Data: works at any n (that is the point), but at n≈12 per tag the prediction is close to "most common value with smoothing", so on its own it is unlikely to far exceed the 12% most-common baseline for high-cardinality properties (companies, people). Its real value is (a) a calibrated *probability* for each candidate (needed for the abstain rule below), and (b) combining contexts.
- α (and d, θ) can be set by empirical Bayes: maximise the leave-one-out likelihood of the owner's own past values over a small grid (e.g. α ∈ {0.5,1,2,4,8}); with ~140 tagged bullets this is a few thousand arithmetic operations.
- Cost in JS: count tables (Map of Maps); prediction O(depth × candidates); microseconds.
- Fair test: replay in written order (each bullet predicted only from earlier bullets), because counts are time-dependent; report top-1 accuracy on filled values and calibration of the predicted probability. Compare to most-common (12%) and nearest-earlier-bullet (29%).
- Can it abstain? Yes: its posterior probability for the top value is the natural confidence score for selective prediction (section 7), but must be calibrated/validated, not trusted raw.

### Gaps
- No published study found of hierarchical Dirichlet / Pitman-Yor smoothing for predicting property values of personal notes or any per-user tagging task at ~12 items per class; all evidence is from language modelling at millions of tokens.

---

## 2. Dirichlet process / Chinese restaurant process / Pitman-Yor: "same value again vs a new one"; Good-Turing missing mass

### Takeaway
These give a principled, cheap estimate of "probability that the next value is one I have never seen", which is exactly the probability that offering *any* existing value is wrong. On a tag with 12 bullets and many one-off values, that probability is large, which by itself rules out auto-fill there.

### Cited Findings
- Good-Turing estimate of the missing mass (probability the next observation is a never-seen value) = (number of values seen exactly once) / n; published by Good in 1953 — [Painsky/minimax missing-mass paper, arXiv 1705.05006](https://arxiv.org/pdf/1705.05006); [Good-Turing overview](https://en.wikipedia.com/wiki/Good%E2%80%93Turing_discounting)
- The Good-Turing missing-mass estimator has positive bias smaller than 1/n and worst-case squared-error risk between about 0.608/n and 0.618/n; minimax risk is lower-bounded by 0.25/n — [Minimax Risk for Missing Mass Estimation, arXiv 1705.05006](https://ar5iv.labs.arxiv.org/html/1705.05006)
- Good-Turing missing-mass estimation is not universally consistent (can fail for some heavy-tailed distributions) — [Ohannessian & Dahleh, cited in arXiv 1705.05006](https://ar5iv.labs.arxiv.org/html/1705.05006)
- Orlitsky & Suresh show a Good-Turing-based estimator is competitive with an oracle that knows the multiset of probabilities — [Competitive Distribution Estimation: Why is Good-Turing Good, NeurIPS 2015](https://proceedings.neurips.cc/paper_files/paper/2015/file/d759175de8ea5b1d9a2660e45554894f-Paper.pdf)
- Pitman-Yor / CRP predictive rule (as used by Teh 2006): after n observations with K distinct values, the next is new with probability (θ + d·K)/(θ + n), and is old value v with probability (n_v − d)/(θ + n); d = 0 gives the Dirichlet process / CRP — [Teh 2006](https://aclanthology.org/P06-1124/)

### Inferences
- Plain words: "Each new bullet either reuses a value already given before (more likely the more often it has been used) or brings a brand-new one; the model estimates how often brand-new values turn up."
- Practical decision rule: compute P(new) per (tag, property) by Good-Turing (singletons/n) or the PY formula with θ, d fitted by empirical Bayes. If P(new) > 0.1, no existing value can have ≥ 90% probability, so auto-fill from history is mathematically excluded for that (tag, property); offer "type new" first or offer chips only. If P(new) is small and one value dominates, history-based auto-fill becomes possible.
- Example (illustrative arithmetic, computed here): 12 past values with 5 seen once → Good-Turing P(new) ≈ 5/12 ≈ 0.42. Even with a perfect ranker, ≥42% of cases need a value not in history — consistent with the owner's measured 23% of values appearing in the bullet's words being the only other source.
- Connections used: tag, property, other values (counts), time (order). Combine with "words-as-pointers": a value found in the words or links of the bullet is a candidate *even if new*, so the new-value mass can be redistributed onto in-text candidates.
- Cost: trivial (counts).
- Test: replay in written order; check calibration of P(new) (does a value seen for the first time appear about as often as predicted?). Baselines irrelevant for P(new) itself; its value is in reducing false offers.

### Gaps
- No published accuracy for "should we offer an existing value at all" in note-taking or personal-information tasks.
- Good-Turing with n≈12 has standard error of order sqrt(0.6/12) ≈ 0.22 (from the risk bound above, computed here) — very noisy per tag; pooling P(new) across sibling tags (section 1) is advisable, not separately validated.

---

## 3. Hurdle / zero-inflated models: "empty vs filled" first, then "which value"

### Takeaway
Splitting into two stages is the right structure because "empty" is the correct answer ~60% of the time and is a different question (does this bullet need this property?) from "which value". Evidence that splitting helps comes from count-data statistics (hurdle/zero-inflated models), not from imputation of notes; on the owner's data, the first stage alone may be the first place where 90% can be reached.

### Cited Findings
- Hurdle model: a binary model decides zero vs non-zero, and a second model (truncated) models positive outcomes — Mullahy 1986, *J. Econometrics* — [Mullahy 1986, doi](https://doi.org/10.1016/0304-4076(86)90002-3)
- Zero-inflated Poisson: mixture of a point mass at zero ("structural zeros") and a Poisson; introduced for manufacturing-defect data where excess zeros broke a plain Poisson — Lambert 1992, *Technometrics* — [Lambert 1992, doi](https://doi.org/10.2307/1269547)

### Inferences
- Plain words: "First ask: does this kind of bullet usually have this property filled at all? Only if yes, ask which value."
- Combination: P(value = v) = P(filled | x) · P(v | filled, x); P(leave empty) = 1 − P(filled | x). Act on whichever of the three outcomes clears its own threshold: auto-fill v if P(filled)·P(v|filled) ≥ τ; actively "leave empty" (no chip) if 1 − P(filled) ≥ τ; else show chips. Because the product of two probabilities each ≤ 0.95 easily falls below 0.9, auto-fill requires both stages to be confident.
- Hurdle vs zero-inflated distinction matters here: in a hurdle model every empty is "not needed"; in zero-inflated, some empties are "needed but not yet filled" (the person forgot). Personal notes contain both; zero-inflated logic says an empty in the training data is weaker evidence than a filled value — e.g. weight empties lower or count only bullets older than N days as "really empty".
- Features for stage 1 (filled?): the tag, property, whether sibling properties were filled on this bullet, bullet length, whether the bullet links a page of the property's class (a company page present → company property likely filled), parent bullet's tag, day-of-week. A small logistic regression or Naive Bayes per property (section 5).
- Data: stage 1 has *all* 345 (property, bullet) cells as training data (141 filled + 204 empty), roughly double stage 2's data; it is the better-fed stage.
- Test fairly: report stage 1 alone (accuracy on filled/empty vs majority "always empty" = 60%), stage 2 alone (accuracy on filled cells vs 12%/29%), and combined on all cells. Note the overall baselines change: on all 345 cells "always empty" is already ~60% correct, so combined accuracy must be compared to 60%, not 12%.

### Gaps
- I found no published evidence that a two-stage split improves *categorical value imputation* accuracy specifically; the supporting literature is for count regression.

---

## 4. Gaussian copula imputation for mixed-type properties (Zhao & Udell 2020)

### Takeaway
The Gaussian copula imputes mixed real/ordinal/binary columns by learning their correlations; it does not natively handle high-cardinality nominal values (companies, people), which are most of the owner's properties, and its correlation matrix at ~12 rows per tag is essentially unidentifiable. Low priority.

### Cited Findings
- Zhao & Udell (KDD 2020) model mixed data (real, Boolean, ordinal) as a Gaussian copula, estimate parameters with an approximate EM from incomplete data, and report superiority over state-of-the-art mixed-data imputers on synthetic and real data; the method is described as tuning-free — [arXiv 1910.12845](https://arxiv.org/abs/1910.12845)
- Follow-ups: an online version with change-point detection ([arXiv 2009.12326](https://arxiv.org/pdf/2009.12326)) and the gcimpute package ([arXiv 2203.05089](https://ar5iv.arxiv.org/html/2203.05089))

### Inferences
- Plain words: "Pretend each property is a hidden bell-curve number bent into its real shape; learn how these hidden numbers move together, then fill a missing one from the others."
- Connections used: other values on the same bullet only (columns of one table per tag); no words, links, parent, day.
- Nominal properties (pages) are outside the model's stated data types (real, Boolean, ordinal); one-hot encoding a 30-company property into 30 Boolean columns at n≈12 leaves a correlation matrix with more parameters than rows.
- Where it might help: the number (amount) and date properties, e.g. amount predicted from the same company's previous amounts — but a per-company median/last-value is simpler and likely as good at this n.
- Cost: EM over a p×p matrix — fine in JS for p < 20, but needs a normal-CDF/quantile implementation and truncated-normal moments (~200 lines).
- Test: 5-fold CV within tag; but the more honest test is replay in order.

### Gaps
- Could not retrieve the paper's dataset sizes or the smallest n tested; no evidence found of Gaussian copula imputation working at ~100 rows or ~12 rows per group.

---

## 5. Imputation methods: missForest, k-NN, MICE, hot-deck — benchmarks

### Takeaway
In the largest neutral benchmark (Jäger, Allhorn & Bießmann 2021), random forest and k-NN imputation were best overall and deep learning did not beat them; but every dataset had ≥3,000 rows, so nothing is known at ~100 rows. The owner's "nearest earlier bullet" (29%) is already a hot-deck / 1-NN imputer; the open question is mostly better similarity features, not a different imputation family.

### Cited Findings
- Benchmark design: 69 OpenML datasets, 5–25 features, 3,000–100,000 rows; mean/mode, k-NN, random forest, discriminative DL (AutoKeras), VAE, GAIN; MCAR/MAR/MNAR at 1–50% missingness; 4,968 experiments ×3 — [Jäger, Allhorn & Bießmann 2021, Frontiers in Big Data](https://pmc.ncbi.nlm.nih.gov/articles/PMC8297389)
- "In most conditions, random forest, k-NN, and discriminative DL perform best"; "the best performing imputation approach is random forest"; random forest was the only method in the top three in 75% of cases (numeric columns) — [same](https://pmc.ncbi.nlm.nih.gov/articles/PMC8297389)
- For *categorical* columns with complete training data no single method was clearly best; with incomplete training data k-NN led under MCAR/MAR, and mean/mode beat others under MNAR at 30–50% missingness in ≥75% of cases — [same](https://pmc.ncbi.nlm.nih.gov/articles/PMC8297389)
- GAIN failed in ~33% of runs; mean training times: mean/mode 0.005 s, k-NN 41 s, random forest 226 s, discriminative DL 6,275 s (on 3k–100k rows) — [same](https://pmc.ncbi.nlm.nih.gov/articles/PMC8297389)
- The benchmark excluded datasets under 3,000 rows, so it makes no small-data claim — [same](https://pmc.ncbi.nlm.nih.gov/articles/PMC8297389)
- missForest: iterative random-forest imputation for mixed-type data; categorical error measured as proportion falsely classified (PFC); out-of-bag error estimates "prove to be adequate in all settings" — [Stekhoven & Bühlmann 2012, PubMed](https://pubmed.ncbi.nlm.nih.gov/22039212/); [arXiv 1105.0828](https://pdf.arxiv.org/pdf/1105.0828)
- missForest outperformed MICE and dummy-encoded k-NN especially with interactions and non-linearities, with imputation error decreases "up to 50%" in some cases — [arXiv 1105.0828](https://pdf.arxiv.org/pdf/1105.0828)

### Inferences
- Plain words (k-NN / hot-deck): "Find the earlier bullets most like this one and copy their value." (missForest): "Grow many small decision trees that predict each property from the others, fill in, repeat until stable."
- Connections: k-NN/hot-deck can use any similarity — words, links, parent bullet, same tag, same weekday, recency; missForest uses other columns (other properties on the same bullet, plus any engineered features).
- missForest's out-of-bag error gives a free internal accuracy estimate, attractive at small n, but its per-property forest needs several examples per class; with ~12 rows per tag and many classes it degenerates toward majority. Pooling across tags (rows = all bullets with that property, features include tag) is required.
- MICE assumes parametric conditional models (multinomial logistic for categories) — at 12 rows and 20 categories it will not converge sensibly; low priority.
- k-NN improvements worth testing: weight neighbours by similarity and recency, use k=3 with a vote margin as confidence (vote unanimity is a natural abstain signal).
- Cost in JS: k-NN over ~150 bullets is trivial; a random forest of 50 small trees on ~150 rows is milliseconds.
- Test: replay in written order for k-NN/hot-deck (nearest *earlier* bullet), 5-fold CV for missForest-style; compare to 12% and 29%.

### Gaps
- No primary benchmark found at n ≈ 100 rows, or with high-cardinality categorical targets; I did not retrieve "Jadhav et al." in this session, so its small-n numbers are unverified.

---

## 6. Small-n classification: Naive Bayes vs logistic regression; shrinkage; Laplace smoothing

### Takeaway
Ng & Jordan show generative Naive Bayes reaches its (worse) best performance with far fewer examples than logistic regression, so at ~12 examples per tag Naive Bayes with additive smoothing is the sensible first classifier, especially for the stage-1 "filled?" question and for scoring candidate values from word/link features.

### Cited Findings
- Logistic regression has lower asymptotic error, but Naive Bayes "may also approach its (higher) asymptotic error much faster", giving "two distinct regimes of performance as the training set size is increased" — [Ng & Jordan, NIPS 2001 (proc. 2002)](https://papers.nips.cc/paper/2001/hash/7b7a53e239400a13bd6be6c91c4f6c4e-Abstract.html)
- The paper's sample-complexity results (discriminative needs O(n) examples in the number of features n; generative O(log n)) are in the full text — [Ng & Jordan PDF](https://www.cs.cmu.edu/afs/cs.cmu.edu/usr/guestrin/www/Class/10701/readings/ng-jordan-2001.pdf) (the O(log n) figure was not re-read in this session; check the PDF)
- A 2023 revisit re-derives these results under different assumptions (H-consistency bounds) — [arXiv 2302.02334](https://arxiv.org/pdf/2302.02334)

### Inferences
- Plain words (NB): "Count how often each word, link or parent appears with each value, and multiply the clues together as if they were independent." (Logistic regression): "Learn a weight for each clue directly to separate the values; needs more examples to settle."
- Laplace / additive smoothing = the simplest form of section 1's Dirichlet prior; replace "+1" with "+α·P(parent)" to get hierarchical smoothing for free.
- Connections: any binary features — words, linked pages, parent's tag/page, day of week, tag, presence of other values.
- Naive Bayes probabilities are known to be over-confident (independence assumption double-counts correlated clues), so its raw probability must not be the auto-fill threshold; calibrate (section 7) or use only its ranking.
- Shrinkage for logistic regression: strong L2 (ridge) penalty, shared across tags with a tag offset — equivalent to a hierarchical prior on weights.
- Cost: both trivial in JS at this size (NB: counting; LR: a few hundred gradient steps).
- Test: replay; report top-1 and top-3 accuracy and a reliability plot.

### Gaps
- No published NB-vs-LR comparison on per-user note/tag data at ~12 examples per class.

---

## 7. The 9-in-10 rule: exact binomial confidence (Clopper-Pearson, Wilson, Jeffreys / Beta posterior)

### Takeaway
To show with 95% confidence that a fill rule is right at least 9 times in 10, you need about 29 correct guesses in a row with no error (Clopper-Pearson), 46 with one error, 61 with two. With ~12 bullets per tag, no single tag-property can ever be *certified* at 90% from its own data; at best one can pool, use a lower confidence level, or use a Bayesian prior.

### Cited Findings
- Brown, Cai & DasGupta recommend the Wilson or equal-tailed Jeffreys interval for small n (≤ 40), Agresti-Coull for larger n; Wald is erratic — [Brown, Cai & DasGupta 2001, Statistical Science](https://projecteuclid.org/euclid.ss/1009213286)
- Clopper-Pearson is described as very conservative (wider than necessary) — [secondary source PMC7531056](https://pmc.ncbi.nlm.nih.gov/articles/PMC7531056)

### Computed here (exact; one-sided lower bound ≥ 0.90)

| Method | 0 errors | 1 error | 2 errors | 3 errors |
|---|---|---|---|---|
| Clopper-Pearson, 95% one-sided | 29/29 | 45/46 | 59/61 | 73/76 |
| Clopper-Pearson, 97.5% one-sided (= two-sided 95%) | 36/36 | 53/54 | 68/70 | — |
| Wilson score, 95% one-sided | 25/25 | 41/42 | 56/58 | 69/72 |
| Jeffreys Beta(½,½), 95% one-sided | 18/18 (but see note) | 37/38 | 52/54 | 66/69 |
| Uniform prior Beta(1,1): P(p ≥ 0.9) ≥ 0.95 | 28/28 | 44/45 | 58/60 | — |
| Clopper-Pearson, 80% one-sided | 16/16 | 28/29 | 40/42 | — |

- Lower bounds at the owner's sample sizes (95% one-sided): 10/10 → CP 0.74, Wilson 0.79; 12/12 → CP 0.78, Wilson 0.82, Jeffreys 0.86 (modified Jeffreys at x=n uses CP's 0.05^(1/n) = 0.78); 11/12 → CP 0.66, Wilson 0.70, Jeffreys 0.72; 20/20 → CP 0.86; 27/30 (exactly 90% observed) → CP 0.76.
- Zero-error CP bound is simply 0.05^(1/n) (≈ "rule of three": upper error bound ≈ 3/n, so 30 clean in a row for 10%).
- Note on Jeffreys at 0 errors: the plain Jeffreys interval is known to be too optimistic at x = n; Brown, Cai & DasGupta use a modification at the boundary (lower bound set as for CP) — so 18/18 should not be relied on; use 29/29.

### Inferences
- Plain words: "Getting 12 out of 12 right could still be luck from a rule that is right only 78% of the time; to be fairly sure it is right 9 in 10, it has to go about 29 for 29."
- Practical rule for the plugin: keep, for each candidate auto-fill rule (e.g. "tag T, property P, confidence ≥ θ"), a running count of accepts vs changes from replay plus live presses; switch auto-fill on only when the Wilson 95% lower bound ≥ 0.9 (≈ 25 clean, 42 with one error), and off again if it drops below. Wilson is closed-form (5 lines of JS).
- Bayesian alternative that fits small n better: put a Beta prior on precision learned from *other* rules (empirical Bayes across properties — section 1 again), so a new rule starts from "rules like this are right ~70% of the time" rather than from nothing; this shortens warm-up only if sibling rules really are good.
- Presses as data: an accept is a correct; "change" is an error; "dismiss" is ambiguous (could be "should be empty") — decide its meaning up front, else the count is biased.

### Gaps
- None for the arithmetic; the choice of 95% vs 80% confidence is a product decision, not a statistical one.

---

## 8. Selective prediction / reject option; calibration at small n

### Takeaway
Selective prediction is exactly "fill only where confident": rank cases by a confidence score, pick the threshold where the risk-coverage curve meets 10% error, and (SGR) certify that threshold with a binomial bound. The certification needs the same ~25–60 accepted cases per threshold as section 7, and calibration methods (Platt, isotonic, Venn-Abers) need even more data; at this size, use ranking + binomial counts rather than calibrated probabilities.

### Cited Findings
- Chow's reject rule: abstain when the top posterior is below a threshold; optimal error-reject trade-off when posteriors are correct — [Chow 1970, IEEE Trans. Inf. Theory, doi](https://doi.org/10.1109/TIT.1970.1054406)
- El-Yaniv & Wiener formalise selective classification and the risk-coverage trade-off — [El-Yaniv & Wiener 2010, JMLR](https://jmlr.org/papers/v11/el-yaniv10a.html)
- SGR (Selection with Guaranteed Risk): given a classifier, confidence level δ and target risk r*, it binary-searches a threshold θ on a confidence score so the selective error is ≤ r* with probability ≥ 1 − δ, and returns the bound b*; reported 2% top-5 ImageNet error guaranteed with 99.9% probability at ~60% coverage — [Geifman & El-Yaniv 2017, NeurIPS](https://papers.NeurIPS.cc/paper_files/paper/2017/file/4a8423d5e91fda00bb7e46540e2b0cf1-Paper.pdf)
- SGR's guarantee splits δ over the binary-search steps (union bound, δ/k per step) — [Geifman PhD talk slides](https://geifmany.github.io/papers/Phd_talk.pdf) (slides-level, not checked against the paper's theorem)
- Venn-Abers predictors: isotonic-regression-based calibration with validity guarantees, outputting an interval of two probabilities (p0, p1) that is almost precise for large data and wide for small calibration sets; can be merged to one probability p1/(1 − p0 + p1) — [Vovk & Petej 2014, arXiv 1211.0025](https://arxiv.org/pdf/1211.0025); [Vovk, Petej & Fedorova 2015 (inductive/cross Venn-Abers)](https://proceedings.nips.cc/paper_files/paper/2015/file/a9a1d5317a33ae8cef33961c34144f84-Paper.pdf)

### Inferences
- Plain words: "Score how sure each guess is; fill only the surest ones; pick the cut-off by checking how often the surest ones were right in the past, with a margin for luck."
- At ~12 per tag, the score's ranking matters more than its calibration. Usable confidence scores: hierarchical posterior of top value (section 1); vote margin of k-NN; whether the value literally appears in the bullet's words/links (the 23% case — likely the most precise subset); 1 − P(new) (section 2); P(filled) (section 3); agreement between independent methods (nearest-bullet and words-as-pointers both name the same value).
- Calibration: Platt scaling fits 2 parameters (works at small n); isotonic and Venn-Abers are non-parametric and need more data; with ~141 filled values overall, calibrate globally (all tags pooled), not per tag. Venn-Abers' (p0, p1) width is itself a useful "too little data" signal: auto-fill only if p0 ≥ 0.9.
- SGR at this size: with, say, 60 replay predictions and a candidate threshold covering 30 of them, the binomial bound needs 29/29 correct (section 7) — so practical coverage will be tiny until more data accumulates.
- Cost: sorting + binomial bound; trivial.
- Test: build risk-coverage curve on replay; report the coverage at which observed error ≤10% *and* the certified coverage (SGR bound). Compare against the same curves for most-common and nearest-earlier-bullet.

### Gaps
- No calibration study found at ~100 calibration points for multi-class value prediction; Niculescu-Mizil & Caruana (ICML 2005) is commonly cited for "isotonic overfits on small calibration sets, Platt is better there" but I did not retrieve it in this session.

---

## 9. Conformal prediction for "one of these 3" sets

### Takeaway
Split/inductive conformal prediction can turn any score into a set of chips that contains the right value at least 90% of the time, with a finite-sample guarantee needing only exchangeability; it needs at least 9 calibration points for a 90% set, but with ~12 points the realised coverage is very noisy and sets will often be large. It fits the "offer a value to press" mode better than auto-fill.

### Cited Findings
- Conformal prediction gives distribution-free, finite-sample "uncertainty sets" around any pre-trained model's predictions at a user-chosen coverage such as 90%; the tutorial covers extensions including distribution shift, time series and abstaining models — [Angelopoulos & Bates, A Gentle Introduction to Conformal Prediction, arXiv 2107.07511](https://arxiv.org/abs/2107.07511)
- (From the same tutorial, standard result; not re-read verbatim this session) split-conformal marginal coverage satisfies 1 − α ≤ P(Y ∈ C(X)) ≤ 1 − α + 1/(n+1), and the coverage conditional on the calibration set is Beta-distributed, which is why the authors suggest on the order of 1,000 calibration points for stable coverage — [arXiv 2107.07511](https://arxiv.org/abs/2107.07511)

### Computed here
- Quantile index: ⌈(n+1)(1−α)⌉/n; for α = 0.1 a finite threshold exists only if n ≥ 9; with n = 12 the guaranteed marginal coverage lies between 0.90 and 0.977.
- Conditional on the calibration set, coverage ~ Beta(n+1−l, l) with l = ⌊(n+1)α⌋; for n = 12, l = 1 → Beta(12,1): mean 0.923, P(coverage < 0.85) = 0.85¹² ≈ 0.14, P(< 0.80) ≈ 0.07. So in ~1 tag in 7, a "90%" set would actually cover under 85%.

### Inferences
- Plain words: "From past cases, learn how badly-scored the right answer can be; then show every value scoring at least that well. Guaranteed to include the right one about 9 times in 10."
- Mondrian (class-/group-conditional) conformal calibrates separately per tag; with 12 per tag that hits the n ≥ 9 limit — so calibrate pooled across tags (marginal guarantee only) or per parent tag.
- Online conformal (Vovk's transductive/online setting; adaptive conformal inference, Gibbs & Candès 2021 — not retrieved this session) suits replay in written order and the stream of presses.
- Treat "empty" as one of the labels so the set can be {empty, Acme, Beta Ltd}; this makes the set include the 60%-likely "empty".
- The guarantee is about set coverage, not top-1 precision; a set of size 1 is an auto-fill candidate only if the singleton-subset's own precision is certified (section 7/10).
- Cost: sorting calibration scores; trivial.
- Test: replay; report empirical coverage and average set size; for the UI, "3-chip coverage" (does the right value appear among 3 chips) vs most-common-3 and nearest-3 baselines.

### Gaps
- No conformal results found on personal-notes or tagging data.

---

## 10. Choosing the subset where it is ≥90% on the same data: selection bias and how to guard (holdout, Learn-then-Test)

### Takeaway
Picking "the properties/tags/thresholds where we were ≥90% right" on the same 118 bullets will produce subsets that look 90% but are not; with 19 properties of true precision 80% and 12 cases each, there is about a 74% chance at least one shows a perfect 12/12. Guard by deciding the candidate subsets in advance, testing them on separate data, and using Learn-then-Test style multiple-testing correction.

### Cited Findings
- Learn then Test (Angelopoulos, Bates, Candès, Jordan, Lei): recast choosing a parameter λ (threshold, subset) as multiple hypothesis testing — each λ is a null "risk > target"; rejecting certifies risk control with finite-sample, distribution-free guarantees, for any model, including non-monotone risks — [arXiv 2110.01052](https://arxiv.org/abs/2110.01052v4)
- LTT's fixed-sequence testing: test hypotheses in a pre-set order (e.g. strictest threshold to loosest) and stop at the first failure; controls family-wise error at δ without splitting δ — [Learn then Test PDF](https://catherineycchen.github.io/data/Learn_then_Test.pdf)
- Follow-ups: Pareto Testing for several risks at once ([arXiv 2210.07913](https://arxiv.org/pdf/2210.07913)); Adaptive LTT with e-processes to test sequentially with fewer rounds ([arXiv 2409.15844](https://arxiv.org/html/2409.15844v2))

### Computed here
- P(at least one of 19 properties shows 12/12 by luck): if each is truly 80% right → 1 − (1 − 0.8¹²)¹⁹ ≈ 0.74; truly 70% → ≈ 0.23.
- Bonferroni over 19 properties at overall δ = 0.05 needs per-property δ = 0.0026 → zero-error run of 57 (0.9⁵⁷ ≤ 0.0026) instead of 29.

### Inferences
- Plain words: "If you look at enough small piles, some will look perfect by chance; so decide which piles to check before looking, and check them on notes you didn't use to choose."
- Practical protocol for the owner's data: (1) Use bullets in written order; choose method and confidence score on the first ~60%. (2) Fix in advance a short ordered list of candidate auto-fill rules (e.g. "value literally in the bullet's link and tag's history agrees", then looser ones). (3) On the remaining ~40% (and on future presses) apply fixed-sequence testing with the Wilson/CP bound, stopping at the first rule that fails. (4) Never re-tune after looking at the test part; if you do, the test part becomes training.
- Prefer pooled rules ("all properties whose value is a linked page present in the bullet") over per-property rules: one hypothesis with 50 cases can be certified; 19 hypotheses with 12 cases each cannot.
- Adaptive / e-process LTT fits the live setting: accumulate evidence press by press and switch auto-fill on as soon as the e-value crosses 1/δ — anytime-valid, so peeking each day is allowed (unlike repeated CP tests).

### Gaps
- No application of LTT to personal data or per-user auto-fill was found.

---

## 11. How to combine "is it filled at all" with value predictors; minimum counts before auto-fill; what the person could change

### Takeaway
Combine multiplicatively (P(filled) × P(value | filled)), with a separate "leave empty" outcome, and certify each auto-fill rule by counts; on current volumes, auto-fill can be justified only for pooled, pre-declared rules with ≥25–30 consecutive correct cases (≥42–46 if one error), so the realistic near-term product is ranked chips plus a "this looks empty" signal. The owner can help most by linking the value's page in the bullet's words and by keeping one value per thing.

### Cited Findings
- Hurdle structure (binary stage, then conditional stage) — [Mullahy 1986](https://doi.org/10.1016/0304-4076(86)90002-3)
- Exact sample sizes for a 90% lower bound — computed here, section 7; Wilson/Jeffreys recommended at small n — [Brown, Cai & DasGupta 2001](https://projecteuclid.org/euclid.ss/1009213286)
- Certifying a selected threshold requires a risk bound with confidence (SGR) or multiple testing (LTT) — [Geifman & El-Yaniv 2017](https://papers.NeurIPS.cc/paper_files/paper/2017/file/4a8423d5e91fda00bb7e46540e2b0cf1-Paper.pdf); [Learn then Test](https://arxiv.org/abs/2110.01052v4)

### Inferences
- Combination recipe:
  1. Stage 1 (filled?): Naive Bayes / small logistic model per property, pooled across tags with a tag feature; output P(filled).
  2. Stage 2 candidates: values in the bullet's links/words (pointer), nearest earlier bullets (hot-deck), hierarchical smoothed history (tag → parent tag → global), with P(new) from Good-Turing/PY.
  3. Score each candidate with a small combiner (Naive Bayes over "which source proposed it" + hierarchical prior), producing P(v | filled).
  4. Final: P(v) = P(filled)·P(v | filled); P(empty) = 1 − P(filled).
  5. Action: auto-fill only for a pre-declared rule class whose running Wilson 95% lower bound ≥ 0.9; otherwise show top-3 (or a conformal set) as chips including "empty".
- Minimum counts (computed here): per auto-fill rule, ≥25 (Wilson) to ≥29 (CP) consecutive correct with 0 errors; 42–46 with 1 error; 58–61 with 2. With ~12 bullets per tag and ~60% empties, a single (tag, property) yields ~5 filled values per test period — reaching 29 takes years for most tags; hence rules must be pooled across tags/properties.
- Owner-side changes that raise statistical power (inferred from the methods above):
  - Write the value as a link in the bullet ("Paid [[Acme]] 42 €") — turns the 23% "in the words" case into near-certain pointer matches, the most likely subset to clear 90%.
  - Use one canonical page per entity (no aliases/duplicates) — reduces apparent "new value" mass (section 2).
  - Put repeated bullets under a consistent parent (e.g. a "Bills" parent bullet) and nest tags (Bill payment under Finance) — gives the hierarchy and parent context something to pool.
  - Leave a property truly empty only when it doesn't apply (vs not-yet-filled) or mark "n/a" — separates hurdle zeros from forgotten values (section 3).
  - Fewer properties per tag, or properties with small fixed choice lists, where possible — fewer classes per count.
  - Press accept/change consistently — presses are the only fresh labelled data for certification.

### Gaps
- No published study found measuring how note-writing habits change automatic property-filling accuracy; the above are inferences from the methods' data requirements.
