# Online learning, decision theory, combining weak predictors, and real non-LLM field-suggestion systems

Scope: how a property-suggestion feature can learn from accept / change / dismiss presses, when it may auto-fill, how to combine several weak predictors (graph, time, words) with ~100 examples, and what documented real systems did. Context numbers used throughout: 118 test bullets, 10 tags (~12 per tag), 19 properties, 141 filled values and 204 empty; "most common value" 12%, best existing method (nearest earlier bullet) 29%; target 9 in 10 right for auto-fill.

Reading note: items marked "(not re-checked in this session)" are standard results cited from the named primary paper whose page I did not open during this research; the report writer should treat their exact wording with a little care. Numbers I computed myself are marked "(computed here)".

---

## 1. Learning from implicit feedback (accept / change / dismiss)

### Takeaway
Presses are informative but biased: people over-trust whatever is shown first, so a press says "this was better than what I saw next to it", not "this is the absolute truth". For this feature, "change" is the cleanest signal (a negative plus the true value); "accept" is a positive but inflated by trust; "dismiss" is ambiguous (wrong value, or "this should stay empty", or "not now") and must be split by the interface.

### Cited Findings
- Joachims et al. (SIGIR 2005, reprinted as a 2016 Test-of-Time paper) used eye tracking and manipulated Google rankings (normal, top two swapped, reversed). Conclusion: clicks are informative but biased, and relative preferences derived from clicks are reasonably accurate on average, while reading clicks as absolute relevance is problematic — [Joachims et al., SIGIR Forum reprint](https://www.sigir.org/wp-content/uploads/2017/06/p003.pdf)
- "Trust bias": the first-ranked result gets far more clicks than the second even though both are viewed about equally; in the normal condition, users clicked the first link in 19 of 20 cases where it was more relevant, but clicked the second in only 2 of 7 cases where the second was more relevant; the bias persisted when the top two were swapped — [Joachims et al.](https://www.sigir.org/wp-content/uploads/2017/06/p003.pdf)
- Agreement of click-derived preferences with explicit human judgments: "Click > Skip Above" 80.8% (±3.6), "Last Click > Skip Above" 83.1% (±3.8), "Click > No-Click Next" 84.1% (±4.9), against 89.5% agreement between two human judges; "Click > Earlier Click" only 67.2% (±12.3) — [Joachims et al.](https://www.sigir.org/wp-content/uploads/2017/06/p003.pdf)
- Joachims' "Click > Skip Above" strategy only produces a preference when the user deliberately skips a higher-ranked item, which is why it is robust to trust bias — [Joachims et al.](https://www.sigir.org/wp-content/uploads/2017/06/p003.pdf)
- Hermens & Schlimmer's 1994 form apprentice always displayed its default and let the user override it with normal editing; every form completed was a labelled example (the final value is the truth regardless of what was shown) — [IEEE Expert abstract via Bohrium](https://www.bohrium.com/paper-details/a-machine-learning-apprentice-for-the-completion-of-repetitive-forms/812460177797152769-13730)

### Inferences
- Map presses to training signal:
  - **Accept**: +1 for the suggested value. Down-weight slightly (trust bias: Joachims' data says people accept the top item even when a lower one is better). If only one value was shown, an accept is close to a true label.
  - **Change to X**: −1 for the shown value, +1 for X, and X is the true label. This is the cleanest event; it also tells every predictor (graph, time, words) whether it would have been right, which is exactly what expert-weighting needs (section 3).
  - **Dismiss**: should be split by the UI into at least "wrong" vs "leave empty" (vs "not now"). Given ~60% of properties are correctly empty, "empty" must be a first-class predicted value, not just the absence of a suggestion; a dismiss that means "empty is right" is a positive label for EMPTY.
  - **Ignore (no press, bullet edited later)**: the final saved value when the person leaves the bullet is the truth label regardless of presses (Hermens & Schlimmer pattern). Use the final note, not the press, as the label; use presses only for UI-level statistics (acceptance rate).
- Because the true value is visible in the notes afterwards, this problem is "full information" for evaluation: every predictor can be scored on every bullet, not only the one shown. That removes most of the reason for bandit exploration (section 2) and makes Hedge-style expert weighting (section 3) the natural fit.
- Position bias applies if several candidates are shown: log the rank shown; prefer showing one value (or a short list with the top always in the same place) and record "chose item k of n".

### Gaps
- No published study found on the meaning of "dismiss" in field-suggestion UIs specifically (vs. search clicks).
- Joachims' numbers are from web search with ~30 students; transfer to a single note-taker is untested.

---

## 2. Multi-armed and contextual bandits, Thompson sampling, LinUCB

### Takeaway
Bandits solve the problem "I only learn about the option I showed". Here the true value appears in the note after the fact, so the system learns about every option whether shown or not; bandit exploration buys little and costs wrong suggestions. Thompson sampling is still useful in a narrow role: as a principled way to hold uncertainty about "is this predictor right 90% of the time for this property?" (Beta posteriors), i.e. sections 4 and 3, not to pick values.

### Cited Findings
- Russo, Van Roy, Kazerouni, Osband & Wen, "A Tutorial on Thompson Sampling" (Foundations and Trends in ML, 2018): Thompson sampling keeps a posterior over each option's payoff, samples from it, and plays the best sample; the Beta-Bernoulli bandit is the base example (not re-checked in this session) — [arXiv 1707.02038](https://arxiv.org/abs/1707.02038)
- Chapelle & Li (NeurIPS 2011), "An Empirical Evaluation of Thompson Sampling": on simulations and Yahoo! display-advertising / news data, Thompson sampling was competitive with or better than UCB-style methods (not re-checked in this session) — [NeurIPS 2011](https://papers.nips.cc/paper/2011/hash/e53a0a2978c28872a4505bdb51db06dc-Abstract.html)
- Li, Chu, Langford & Schapire (WWW 2010) LinUCB on Yahoo! Today news: a linear contextual bandit; reported ~12.5% click lift over a context-free bandit, with millions of events (not re-checked in this session) — [arXiv 1003.0146](https://arxiv.org/abs/1003.0146)

### Inferences
- What bandits would use: presses only (reward = accepted or not), plus context features (tag, property, time) for LinUCB.
- Data: published wins use thousands to millions of events; with ~12 bullets per tag and ~19 properties, each (tag, property) "arm set" sees maybe 5–15 events — far too few for exploration to pay back.
- Abstention: a bandit can include an "abstain / leave empty" arm, but there is no precision guarantee.
- Where bandit thinking still helps: (a) "which of the 3–6 predictors to trust for this property" is a bandit only if you cannot score unshown predictors — you can, so use Hedge instead; (b) Beta-Bernoulli posteriors from the Thompson sampling tutorial are the right tool for the auto-fill gate (section 4).
- Cost in plain JS: trivial (Beta sampling via two Gamma draws; LinUCB needs a d×d matrix inverse per arm, d≈10 is microseconds).
- Fair test: in replay you cannot show alternatives, so bandit evaluation needs off-policy "replay" (Li et al. 2011 style), which throws most events away — another reason to avoid it at this scale.

### Gaps
- No published evaluation of bandits for per-field value suggestion at n < 1,000.

---

## 3. Prediction with expert advice: Hedge, weighted majority, specialists / sleeping experts

### Takeaway
This is the best-fitting theory for the owner's setup. Treat each existing predictor (nearest earlier bullet, words-as-pointers, graph neighbour, most common, recency, "empty") as an "expert". After each bullet, every expert is scored against the true value; wrong experts lose weight multiplicatively. The specialists variant lets an expert say "no opinion" (abstain) without being punished, which matches predictors like "value appears in the words" that only fire 23% of the time.

### Cited Findings
- Freund & Schapire (1997, JCSS), Hedge(β): keep a weight per expert, multiply a wrong expert's weight by β (<1) after each round; the total loss is at most the best expert's loss plus a term growing like √(T·ln N) for T rounds and N experts (not re-checked in this session) — [Freund & Schapire 1997, DOI](https://doi.org/10.1006/jcss.1997.1504)
- Littlestone & Warmuth (1994, Information and Computation) weighted majority: with N experts and the best making m mistakes, deterministic weighted majority (β = ½) makes at most about 2.41·(m + log₂N) mistakes (not re-checked in this session) — [Littlestone & Warmuth 1994, DOI](https://doi.org/10.1006/inco.1994.1009)
- Freund, Schapire, Singer & Warmuth (STOC 1997), "Using and combining predictors that specialize": introduces specialists (sleeping experts), which predict only on some rounds; a large set of experts can be represented by a smaller set of specialists that take turns; Cohen & Singer later applied a specialist algorithm to text classification — [Princeton listing](https://collaborate.princeton.edu/en/publications/using-and-combining-predictors-that-specialize/); [PDF on Warmuth's site](https://mwarmuth.bitbucket.io/pubs/C43.pdf); [Kalnishkan notes on sleeping experts](https://cml.rhul.ac.uk/people/yura/sleeping.pdf)

### Inferences
- Plain-language regret: "after T bullets you will have made at most a few more mistakes than whichever single predictor turned out best, and the extra shrinks per bullet as T grows". With N = 6 experts, ln 6 ≈ 1.8; the bound's extra is roughly √(T·1.8/2): at T = 12 (one tag) that is ~3 mistakes, at T = 118 ~10 (computed here, using the √(T ln N /2) form). So at ~12 per tag, Hedge per tag cannot reliably beat simply picking the predictor that is best on average; pooled across tags (T = 118) it can.
- Practical design: share weights at the property-type level (all "link-to-company" properties, all "amount" properties) or globally, then optionally a per-tag layer initialised from the global weights. This is a hierarchical prior in spirit and avoids learning 190 separate weight sets from 12 events each.
- Specialists fit perfectly: "value appears in the words" abstains on 77% of bullets; "linked page is of the right tag" abstains on ~60%. In the sleeping-experts update only awake experts are compared; asleep experts keep their weight.
- Hedge also yields a confidence: the share of weight behind the winning value. This can feed the auto-fill gate, but the gate should use measured hit-rate (section 4), not Hedge weight, because Hedge weight is not calibrated.
- Data: needs only the true value after each bullet (known from the note) — no presses needed; presses only add timing.
- Cost in JS: O(N × candidates) per bullet; microseconds.
- Fair test: replay bullets in written order; before each bullet, ask all experts, combine with current weights, record top-1 and whether to abstain; then reveal the truth and update. Compare top-1 accuracy (and precision on the abstained subset) with "most common" (12%) and nearest earlier bullet (29%). β is the one knob: fix it in advance (e.g. β = 0.8) or choose it on a different tag set, never on the test replay.

### Gaps
- No published numbers for Hedge on tiny per-user field-suggestion data; the effect must be measured on the owner's notes.

---

## 4. Deciding when a property has "earned" auto-fill

### Takeaway
At ~12 bullets per tag, no honest statistical test can certify 90% accuracy for a single (tag, property): even 12 right out of 12 only gives a 95% lower bound of ~78%. Auto-fill must therefore be earned by pooling (property type across tags, or a predictor's record across properties), or by setting a looser bar that matches the real cost of a wrong fill. A wrong auto-fill should cost more than a missed one, and the 90% target implies the owner values a wrong fill at about 9 times the saving of a correct one.

### Cited Findings
- Horvitz (CHI 1999): with four utilities (act and goal desired, act and not desired, no action and desired, no action and not desired), the expected-utility lines cross at a threshold probability p*; act if p(goal | evidence) > p*, refrain below; p* moves with context-dependent utilities. He adds a middle zone where the system should engage in dialog (ask) rather than act or stay silent — [Horvitz 1999, Principles of Mixed-Initiative User Interfaces](https://erichorvitz.com/chi99horvitz.pdf)
- Howard, Ramdas, McAuliffe & Sekhon (Annals of Statistics 2021): confidence sequences are intervals valid at every time simultaneously, so one can check after every bullet without inflating error ("anytime-valid"); widths shrink at ~1/√t up to log factors; they generalise Wald's sequential probability ratio test — [Project Euclid](https://projecteuclid.org/journals/annals-of-statistics/volume-49/issue-2/Time-uniform-nonparametric-nonasymptotic-confidence-sequences/10.1214/20-AOS1991.full); [arXiv 1810.08240](https://arxiv.org/abs/1810.08240)
- Waudby-Smith & Ramdas, "Estimating means of bounded random variables by betting" (JRSSB 2024): tighter confidence sequences for 0/1 outcomes (not re-checked in this session) — [arXiv 2010.09686](https://arxiv.org/abs/2010.09686)

Concrete numbers (computed here; Beta(1,1) prior, exact binomial):
- All-correct streak of n, probability the true rate exceeds 90% (Beta posterior) / one-sided 95% Clopper-Pearson lower bound:
  - n = 5: 0.47 / 0.55
  - n = 10: 0.69 / 0.74
  - n = 12: 0.75 / 0.78
  - n = 15: 0.82 / 0.82
  - n = 20: 0.89 / 0.86
  - n = 29: 0.96 / 0.90 → 29 straight correct are needed to *prove* ≥90% at 95% confidence.
- With one miss: 11/12 → P(rate > 0.9) = 0.38; 19/20 → 0.64; 28/30 → 0.61; 45/48 → 0.74.
- Wald SPRT, error rates 5%/5%:
  - "75% vs 95%" → 13 straight successes promote; one failure undoes ~6.8 successes.
  - "80% vs 95%" → 18 successes; one failure undoes ~8.1.
  - "70% vs 90%" → 12 successes; one failure undoes ~4.4.
- Decision threshold (Horvitz-style, two actions): auto-fill if p·s > (1−p)·w, where s = presses saved when right and w = cost of a wrong fill (notice + fix, or worse, an unnoticed wrong value). That gives p* = w/(w+s). p* = 0.9 ⇔ w = 9s. If the person always sees and fixes fills (w ≈ 2s), p* ≈ 0.67; if wrong fills can go unnoticed (w ≫ s), p* rises towards 1.
- Three-way rule (fill / offer / leave empty): offering costs a glance g when wrong and saves less than auto-fill when right, so there are two thresholds; between them, offer the value (Horvitz's "dialog" zone).

### Inferences
- "Earned" rule proposal: a (property, predictor) pair earns auto-fill when its replayed record shows an SPRT crossing (e.g. 75% vs 95%), or a Beta posterior P(rate > 0.9) ≥ 0.9, pooled over all tags that share the property type; demote immediately on a single wrong auto-fill that the person changes (SPRT makes one failure cost ~7 successes, which is a natural demotion rule); after demotion, require the full streak again.
- Measure the record on the predictor's *own confident subset* (where it did not abstain), because the target is "90% on a subset", not overall.
- Count "empty is right" separately: a predictor that says "leave empty" for a property that is empty 90% of the time earns auto-empty quickly, but auto-empty is free (do nothing) — so it only matters for not showing a suggestion.
- Anytime-valid methods (confidence sequences) are the right choice because the plugin checks after every bullet; repeated checks with ordinary intervals would inflate false promotions.
- Speed at ~12 per tag: per (tag, property) — never within a year at the current rate unless the owner writes more; pooled per property type across 10 tags (~118 bullets) — possible if a predictor is genuinely ≥95% on a subset that fires ≥30 times.

### Gaps
- No published study gives the real cost ratio w/s for note properties; it should be asked of the owner (e.g. "a wrong filled amount is how many times worse than typing it yourself?").

---

## 5. Mixed-initiative interface principles (Horvitz 1999; Amershi et al. 2019)

### Takeaway
Both papers say the same thing in design terms: act automatically only when expected benefit beats expected cost, ask when unsure, make it cheap to correct or stop the automation, and learn from the person's behaviour over time.

### Cited Findings
- Horvitz's principles include: weigh automated services by expected value of acting under uncertainty; use dialog to resolve key uncertainties while considering the cost of bothering the user; allow efficient direct invocation and termination; minimise the cost of poor guesses, including timing out and natural gestures for rejecting service; plus scoping precision to match uncertainty and continued learning by observation — [Horvitz 1999](https://erichorvitz.com/chi99horvitz.pdf)
- Amershi et al. (CHI 2019): 18 guidelines grouped into initially, during interaction, when wrong, and over time; validated with 49 design practitioners against 20 AI products; G2 "Make clear how well the system can do what it can do"; G15 "Encourage granular feedback"; G18 notify users about changes; the authors say they are not a simple checklist — [Microsoft Research publication](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/); [PDF](https://research.microsoft.com/%7Ehorvitz/Guidelines_Human_AI_Interaction.pdf); [MSR blog](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction/)

### Inferences
- Translate to the loop: offered values show quietly with one press to accept; auto-filled values look visibly different until confirmed (so a wrong fill is noticed — lowers w); dismiss offers two meanings (wrong / leave empty); the person can turn auto-fill off per property; a promotion or demotion is shown ("Company now fills itself") per G18.

### Gaps
- Amershi's other guideline texts (e.g. "support efficient dismissal/correction") were not verified word for word in this session.

---

## 6. Combining weak predictors with little data

### Takeaway
With ~100 examples, simple combinations (equal weights, rank fusion, a fixed fallback order) usually match or beat learned weights, because estimating weights adds noise ("forecast combination puzzle"). The best structure for 90% precision is a cascade: ask the most precise abstaining predictor first, fall through to the next only when it abstains, and only auto-fill from layers that have earned it.

### Cited Findings
- Smith & Wallis (Oxford Bulletin of Economics and Statistics 2009): if the optimal weights are close to equal, a simple average can beat a combination with weights estimated from data, because of the finite-sample uncertainty in the estimated weights; this explains the "forecast combination puzzle" — [EconPapers](https://econpapers.repec.org/RePEc:bla:obuest:v:71:y:2009:i:3:p:331-355); [Warwick repository](https://wrap.warwick.ac.uk/id/eprint/28157)
- Follow-up theory: Claeskens, Magnus, Vasnev & Wang give a theoretical treatment of the same puzzle; a 2023 paper "Solving the Forecast Combination Puzzle" revisits it — [Claeskens et al. via KU Leuven](https://lirias.kuleuven.be/retrieve/373254); [arXiv 2308.05263](https://arxiv.org/pdf/2308.05263)
- Clemen (1989, International Journal of Forecasting), review of forecast combination: simple averages are hard to beat (not re-checked in this session) — [DOI](https://doi.org/10.1016/0169-2070(89)90012-5)
- Cormack, Clarke & Büttcher (SIGIR 2009), reciprocal rank fusion: score(d) = Σ 1/(k + rank), k = 60 fixed in a pilot and not tuned afterwards (choice "not critical"); pilot MAP 0.2145 vs 0.2074 Condorcet vs 0.2016 best single system — gains are modest and not uniform across collections — [paper PDF](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf); [Google Research listing](https://research.google/pubs/pub36196/)

### Inferences
- Candidate combiners, all with zero or one tuned number:
  1. **Cascade / fallback** (most precise abstainer first): e.g. "value literally in words" → "linked page has the right tag" → "nearest earlier bullet with same parent" → "most recent value for this property" → offer nothing. Each layer has its own replayed precision; auto-fill only from layers ≥ 90% on their firing subset.
  2. **Reciprocal rank fusion**: each predictor returns a ranked list; sum 1/(60 + rank). No training; robust; good for "offer the top 1–3".
  3. **Borda count**: similar, rank points; no training.
  4. **Product of experts / log-linear pooling**: multiply each predictor's probabilities (with a floor so abstainers do not veto). Rewards agreement — two weak predictors agreeing is strong evidence, which is the most useful source of high-precision subsets. Needs calibrated-ish probabilities (use add-one smoothing).
  5. **Hedge weights** (section 3): the only learned option; learns online with one knob β.
  6. **Stacking / logistic regression on predictor outputs**: needs hundreds of examples per decision; at 118 bullets it is the most likely to overfit.
- "Agreement" as an abstention rule: auto-fill only when ≥2 independent predictors (e.g. graph and time) give the same value; this often yields a small, high-precision subset. Measure it.
- Overfitting control at ~100 examples: fix every knob before looking (k = 60, β = 0.8, smoothing = 1); if a knob must be chosen, choose it on a different set (public dataset, or leave-one-tag-out: choose on 9 tags, score on the 10th, rotate); report nested results; never pick the winning combination on the same 118 bullets and then report its score as the result. With ~6 predictors × several combiners × thresholds, the best of ~50 variants on 118 bullets will look 5–10 points better than it really is (selection inflation — rough inference, not a sourced number).

### Gaps
- No published study of RRF / Borda / log-linear pooling specifically for field-value suggestion at n ≈ 100.

---

## 7. Real systems that suggest field values without language models

### Takeaway
Documented non-LLM systems reach high accuracy only in repetitive settings with strong context (previous fields, the same person, recency). The best-known personal one, Hermens & Schlimmer's form apprentice, reached ~90% of values correct on leave reports, but its learners lost to "most recent / most common" on a random form; Gmail's recipient suggestions rely on recency-weighted co-occurrence of contacts, which is the direct analogue of "pages that co-occur with this tag".

### Cited Findings
- **Hermens & Schlimmer (IEEE Expert, 1994)**, "A machine-learning apprentice for the completion of repetitive forms": fills blank fields with defaults; saved up to 87% of keystrokes and correctly predicted nearly 90% of form values; three office workers, 269 leave reports; learners Cobweb and ID4 compared with three reference methods; on a randomised form the learners did worse than simple most-recent or most-common baselines; fields depending on earlier forms (previous balance) were hard; checkbox semantics confused things — [abstract via Bohrium](https://www.bohrium.com/paper-details/a-machine-learning-apprentice-for-the-completion-of-repetitive-forms/812460177797152769-13730); [index entry](https://manuscript.isc.ac/Inventory/49/1112272.htm)
- **Ali & Meek (Microsoft Research), "Predictive Models of Form Filling"**: a Bayesian network over fields (earlier fields predict later), personal suggestions ranked before collaborative; 1,356 bug-tracking forms × 31 fields (963 train / 393 test); measured scrolling and typing cost instead of accuracy; their contextual model had lower cost than most-frequent / most-recent; no abstention results (source text partly garbled; numbers need checking against the original) — [tech report](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/AliMeekPredictiveModelsOfFormFillingTechReport.doc)
- **iForm (Toda, Cortez, Mesquita, da Silva, Moura, Neubert; WWW 2009 — not 2010 and not Kitagawa/Fujiwara)**: fills a form from a free-text description using value lexicons from previous submissions; user reviews before submitting; per-field F-measure e.g. State ~0.98 vs CRF 0.79, City ~0.93 vs 0.54, Platform 0.66 vs 0.5 — [WWW 2009 PDF](https://archives.iw3c2.org/www2009/proceedings/pdf/p1163.pdf)
- **Gmail "Don't forget Bob!" / "Got the wrong Bob?" (Roth et al., KDD 2010)**: an implicit social graph of groups of co-recipients; "Interactions Rank" sums emails with each group, weighted by recency with exponential decay (half-life λ) and a separate weight for outgoing vs incoming email; suggestions start once the user has entered at least two contacts, up to four suggestions; "Got the wrong Bob" looks for one recipient whose swap for another contact makes the group fit far better; evaluated by replaying 10,000 sampled emails with 3–25 recipients using only interactions *earlier* than each email, with precision-recall curves for seeds of 1–5 contacts; a single threshold across users cuts the suggestion list — [Roth et al. 2010 PDF](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/36371.pdf); [Google Research listing](https://research.google/pubs/pub36371)
- **FolkRank (Jäschke, Marinho, Hotho, Schmidt-Thieme & Stumme, PKDD 2007)**: PageRank-style spreading over the user–tag–resource graph, with personalisation; it beat user-based collaborative filtering and non-personalised baselines on large folksonomies; evaluated on p-cores (every user, tag and resource in ≥ k posts, typically k = 5 or 10), i.e. not on sparse personal histories — [PKDD 2007 PDF](https://amor.cms.hu-berlin.de/%7Ejaeschkr/pdf/jaeschke2007tag.pdf); [Jäschke 2016 slides on p-cores](https://amor.cms.hu-berlin.de/~jaeschkr/pdf/2016_ernst_schroeder_kolloquium_darmstadt.pdf)
- **Kowald, Lex et al. (base-level learning / ACT-R)**: a tag's activation = how often and how recently the person used it (the ACT-R base-level learning equation), plus associative activation from the current context; beat "most popular tags" and other time-aware methods on BibSonomy, CiteULike and Flickr; a later comparison reports F1 ≈ 0.438 CiteULike, 0.434 BibSonomy, 0.711 Flickr for the ACT-R approach (metric wording not confirmed) — [Kowald et al. 2014 "Long time no see"](https://ar5iv.arxiv.org/html/1312.5111); [2015 BLL+context](https://domkowald.github.io/documents/2015msm_bllac.pdf); [arXiv 1805.03067](https://arxiv.org/pdf/1805.03067.pdf); [Trattner et al., J. Web Science 2016](https://nowpublishers.com/article/Details/JWS-0004)
- **Flash Fill (Gulwani, POPL 2011)**: Excel learns a string-transformation program from one or a few examples and the user corrects outputs by giving another example — a press-driven loop where each correction is a new constraint (not re-checked in this session) — [DOI](https://doi.org/10.1145/1926385.1926423)

### Inferences
- Common pattern of what works: (1) strong use of the person's own recency and frequency (frecency, BLL, Gmail's half-life, Hermens' most-recent baseline being hard to beat), (2) conditioning on already-entered context (Ali & Meek: earlier fields; Gmail: first two recipients), (3) always showing a default the person can overwrite, so every completed record is a label.
- For Nodus: "values already filled on this bullet" and "pages already linked in the bullet" play the role of Gmail's seed contacts; the BLL equation (frequency × power-law recency) is a better "most common value" baseline than plain counts and costs one line of JS.
- Roth et al.'s evaluation (replay real history, using only earlier data for each prediction) is the same fair test proposed here.

### Gaps
- No primary documentation found (in this session) for: personal-finance merchant→category learning from corrections (e.g. YNAB, Monarch, Copilot), Apple Mail/Contacts suggestion internals, browser autofill heuristics, or Tana/Notion/Capacities/Obsidian property suggestions. These appear to be undocumented or documented only in marketing/help pages; treat any accuracy claims for them as unavailable.
- Jäschke 2007 and Kowald numbers are for p-cores or large datasets; no published numbers at ~12 posts per user per tag type were found.
- The Hermens & Schlimmer "nearly 90%" is over all fields of a highly repetitive form (many fields nearly constant), not comparable directly to 12% / 29% top-1 on a mixed set where 60% of values are empty.

---

## 8. Designing the loop, earning speed, and what the person can change

### Takeaway
Use the final note as the label, use presses mostly to measure trust and to separate "wrong" from "leave empty", replay to score every predictor on every bullet, and promote to auto-fill only on pooled evidence. At ~12 bullets per tag, auto-fill can be earned only for property types shared across tags or for very consistent predictors; the person can speed this up most by linking pages in the bullet text and by reusing the same pages and tags.

### Cited Findings
- The fair-replay method (predict each item using only earlier data) is the method Roth et al. used for Gmail — [Roth et al. 2010](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/36371.pdf)
- Showing a default that is overwritten by normal editing turns every completed form into training data — [Hermens & Schlimmer 1994 abstract](https://www.bohrium.com/paper-details/a-machine-learning-apprentice-for-the-completion-of-repetitive-forms/812460177797152769-13730)
- Relative preferences from clicks are more reliable than absolute ones — [Joachims et al.](https://www.sigir.org/wp-content/uploads/2017/06/p003.pdf)

### Inferences
- **Loop design for clean signal**:
  1. Show one value (or nothing), always in the same place; log what was shown, by which predictor, and its confidence.
  2. Presses: Accept / Change (pick or type) / "Leave empty" / "Not now". Never treat "not now" as a label.
  3. Label = value in the note when the bullet is next left or at day end; score *all* predictors against it (full information).
  4. Keep per (property type, predictor) counts of fired / right; use SPRT or Beta posterior for promotion; one changed auto-fill demotes.
  5. Make auto-filled values visually distinct until touched, to keep the cost of a wrong fill low and noticed.
- **Replay test protocol** (fair, matches all methods): sort the 139 tagged bullets by written time; for each bullet, run every method using only earlier bullets (and simulated presses derived from the true values of earlier bullets); record top-1 correct, "empty" correct, abstained or not; report (a) top-1 accuracy over all 345 property slots and over the 141 filled ones, against "most common" 12% and nearest-earlier-bullet 29%; (b) a precision-coverage curve (precision on the subset where the method chose to fill, versus the share of slots it filled) and the largest subset at ≥ 90%; (c) number of auto-fills a promotion rule would have made and how many were wrong. Freeze all knobs before the run; if any knob is tuned, tune on leave-one-tag-out.
- **How fast can auto-fill be earned at ~12 per tag** (from the computed numbers in section 4): 12/12 gives only a 75% chance the true rate is above 90%; a strict 95% proof needs 29 straight correct; an SPRT (75% vs 95%) needs 13 straight. So per tag it is borderline-at-best after a full year of current writing; pooled over property types across tags it can happen within the existing 118 bullets if a predictor fires ≥ 13–29 times on a subset with no misses.
- **What the person could change to help**:
  - Mention the company / person page in the bullet text (`[[Acme]]`): turns the 23% "value appears in words" into a much larger share and makes the graph predictors fire (only ~4 in 10 tagged bullets link a page now).
  - Put recurring items under a stable parent bullet or a repeat-named page (e.g. a "Bills" parent), so "nearest earlier bullet with same parent" becomes reliable.
  - Reuse one page name per thing (no near-duplicates like "Acme" / "Acme Inc").
  - Fill properties on the first few bullets of a new tag (each fill is a label) and use "Leave empty" explicitly when a property should stay empty.
  - Merge or split tags so that each tag's properties behave consistently (a tag whose bullets mix two kinds of thing will never reach 90%).

### Gaps
- None of the "habits" suggestions has a published effect size; they should be measured by replaying with and without links.
