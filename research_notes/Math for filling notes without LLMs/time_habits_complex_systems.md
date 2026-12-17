# Complex-systems and time/sequence methods for filling empty properties of tagged notes from personal habits (no language models)

Scope note for the report writer: this file covers methods that predict a property value from *when* and *how often* the person used it before, and from the order of their notes, rather than from the bullet's words. The setting is the owner's notes: 139 tagged bullets, a test set of 118 bullets under 10 tags (about 12 per tag), 19 properties, 141 filled values, 204 empty ones ("empty" is the right answer about 60% of the time). Only 23% of values appear in the bullet's words. Baselines: most common value 12%, nearest earlier bullet 29% (best so far). Target: fill automatically only where right 9 times in 10.

Source checking: most claims below come from pages fetched or searched in this session. A few standard textbook facts (the ACT-R formula, Firefox frecency buckets, Lomb-Scargle, Barabási 2005, Golder & Huberman 2006, Karsai et al. 2012, Kim & Jo 2016) come from the cited primary sources as I know them; I did not re-open those pages this session, and they are marked "(not re-verified this session)". Two PDFs (Roth et al. 2010; Song et al. 2010) were downloaded but could not be turned into text here, so their internal details are also marked that way.

---

## 1. Rich-get-richer (preferential attachment, Yule-Simon, power laws) vs recency in value reuse

### Takeaway
Rich-get-richer models ("a value used often gets used again") describe how a vocabulary grows, but for one person's reuse, *recency* beats *popularity*. A popularity-only model is in effect the 12% "most common value" baseline. Use popularity only as a weak second ingredient inside a recency-weighted score.

### What it does (plain)
Every time a value is used, it becomes a little more likely to be used again, so a few values end up used most of the time and many are used once. For prediction, you rank past values by how many times they were used.

### Connections used
Other values of the same property under the same tag. Optionally counts are taken over the whole graph (the same company page used in any property).

### Cited Findings
- Collaborative tag frequencies follow a generalised Zipf law, explained by a Yule–Simon process *with memory*: new tags are copied from recent ones with a weight that fades with age, not from the whole history equally — [Cattuto, Loreto, Pietronero 2006/7, "Semiotic dynamics and collaborative tagging" (arXiv cs/0605015)](https://arxiv.org/abs/cs/0605015); [PNAS version (PMC1785269)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1785269).
- In repeat consumption (people re-choosing the same items over time), *recency* is the strongest single effect; item popularity is a positive but weaker predictor. Learned per-item quality scores combined with recency beat recency-with-popularity — [Anderson, Kumar, Tomkins, Vassilvitskii, "The Dynamics of Repeat Consumption", WWW 2014 (slides)](https://www.cs.toronto.edu/~ashton/slides/repeat-consumption-www2014-slides.pdf); [bibliographic record](https://researchr.org/publication/AndersonKTV14/bibtex).
- In Twitter hashtag reuse, plain popularity is weak. Unpersonalised most-popular (MP) gets F1@5 .006/.012 and MRR@10 .007/.023 on two datasets. Personal most-popular (MPI) gets MRR@10 .136/.261. Personal most-*recent* (MRI) gets .188/.300, better than personal popularity — [Kowald, Pujari, Lex, WWW 2017 (ar5iv full text)](https://ar5iv.arxiv.org/html/1701.01276).

### Inferences
- Popularity alone is the existing 12% baseline. The published evidence says swapping it for "most recent value of this property under this tag" should do clearly better, and the gap from MPI to MRI on Twitter is about +38% relative MRR. That is a direction, not a number to expect on 12 bullets per tag.
- Data needs: popularity needs many uses before the counts settle, so ~12 per tag is thin. Recency needs only one earlier use.
- Abstaining: the count share of the top value (e.g. the top value covers ≥80% of past uses and there are ≥5 uses) can gate filling automatically. Whether any subset reaches 90% can only be learned by replay.
- Cost: trivial (one counting pass, O(n)).

### Gaps
- I found no study of value reuse in *personal notes or personal knowledge bases* specifically. All evidence is from tagging, social media, music and web consumption, which have far more events per person.

---

## 2. Burstiness, inter-event times and periodicity

### Takeaway
Human activity comes in bursts (many events close together, then long gaps). The burstiness coefficient B is cheap and tells, per tag, whether "next value = the one used in the current burst" (bursty) or "next item due on a schedule" (regular, like bills) is the right model. With ~12 events per tag, B is noisy and must be corrected for small counts.

### What it does (plain)
Look at the gaps between successive uses of a tag or value. If the gaps are very uneven (bursty), whatever happened recently will probably happen again soon. If they are very even (regular), the next one is due after the usual gap.

### Connections used
Time (journal day), tag, value.

### Cited Findings
- Burstiness coefficient B = (σ − μ)/(σ + μ) over inter-event times. B = −1 for a perfectly regular series, 0 for random (Poisson), and approaches 1 for highly bursty ones. A companion "memory coefficient" (correlation of consecutive gaps) separates burstiness caused by the gap distribution from burstiness caused by memory. For human activity, memory is weak and burstiness comes mostly from the gap distribution — [Goh & Barabási 2008, EPL 81:48002 (arXiv physics/0610233)](https://arxiv.org/abs/physics/0610233).
- B reaches its limits only when the number of events is large. A finite-size corrected version exists — [Kim & Jo 2016 (arXiv 1604.01125)](https://arxiv.org/pdf/1604.01125v1). The correction is A_n = (√(n+1)·r − √(n−1)) / ((√(n+1) − 2)·r + √(n−1)), with r = σ/μ (formula as I know it from the paper; not re-verified this session).
- Origin of bursts: a priority-queue model (people do tasks by priority, not first-come-first-served) produces heavy-tailed waiting times, as in e-mail replies — [Barabási 2005, Nature 435:207 (arXiv cond-mat/0505371)](https://arxiv.org/abs/cond-mat/0505371) (not re-verified this session).
- Bursty trains of events are correlated, and the number of events per burst is itself heavy-tailed in mobile calls, SMS and e-mail — [Karsai, Kaski, Barabási, Kertész 2012, Sci. Rep. 2:397](https://www.nature.com/articles/srep00397) (not re-verified this session). Review: [Karsai, Jo, Kaski, "Bursty human dynamics" (arXiv 1803.02580)](https://arxiv.org/abs/1803.02580) (not re-verified this session); [Jo et al., "Bursty time series analysis for temporal networks"](https://ar5iv.labs.arxiv.org/html/1907.12558).

### Inferences
- Use B as a *router*, not as a predictor. B < −0.3 (regular) → hand the property to the recurrence/period method (§6). B > 0.3 (bursty) → weight the last few values heavily (recency, §9). Near 0 → fall back to frequency. These thresholds are my suggestion and should be tuned in replay.
- With n ≈ 12 the raw B is biased towards lower values; use Kim & Jo's A_n.
- Burstiness says *when* a tag recurs, not *which value*. It helps only together with a value predictor. Its main gain here is choosing how fast the decay should be per tag.
- Cost: O(n) per tag.

### Gaps
- I found no measurement of burstiness in personal note-taking or journaling.

---

## 3. Self-organising vocabularies, folksonomies and Heaps' law (rate of new values)

### Takeaway
Heaps' law (the number of distinct values grows more slowly than the number of uses) gives the single most useful *ceiling* for every habit method: a value never seen before cannot be predicted from history. Measuring the "new-value rate" per property in replay tells how much time and habit can recover at most.

### What it does (plain)
Count, in written order, how often a property gets a value never used before. If half of all values are new, no method based on habits can be right more than half the time on filled values.

### Connections used
Values over time.

### Cited Findings
- Heaps' law (distinct items grow sublinearly with total items) is observed in tag streams. Cattuto et al. argue it needs an explanation beyond Zipf's law and give one based on simple assumptions — [Cattuto, Barrat, Baldassarri, Schehr, Loreto 2009, PNAS (arXiv 0902.2866)](https://www.arxiv.org/pdf/0902.2866); [PMC2705610](https://pmc.ncbi.nlm.nih.gov/articles/PMC2705610).
- Tag proportions on a single resource stabilise after roughly the first 100 bookmarks — [Golder & Huberman 2006, J. Inf. Sci. (arXiv cs/0508082)](https://arxiv.org/abs/cs/0508082) (figure as I know it; not re-verified this session). That is far more than 12 per tag.
- In hashtags, 13–26% of uses are of hashtags *never used before* by the user or their network. Individual + social reuse explains 66% (CompSci) and 81% (Random) of assignments — [Kowald et al. 2017](https://ar5iv.arxiv.org/html/1701.01276).

### Inferences
- **Measurable ceiling for the owner's data:** in written-order replay, for each filled test value, ask "did this exact value occur before (a) in this property, (b) anywhere in the graph?" The share of yes answers is the upper bound for any recency/frequency/sequence method on filled values. Empty-is-right cases (~60%) are a separate, learnable decision.
- With one person and no "social" part, expect reuse to explain less than Kowald's 66–81%. Properties like amount and date will have low reuse, payee/company/person high reuse.
- Cost: one pass.

### Gaps
- No published Heaps' exponent for personal note properties.

---

## 4. Entropy of habits and predictability limits (Song et al. 2010; Lempel-Ziv estimators)

### Takeaway
The famous 93% ceiling is for long sequences (thousands of hourly location records per person). Lempel-Ziv entropy estimators are badly biased on short sequences. With ~12 values per tag a predictability ceiling cannot be measured reliably this way. A cheaper, honest ceiling is the replay "seen-before rate" (§3) plus the accuracy of an oracle that picks the best of a few simple rules.

### What it does (plain)
Measure how surprising a person's sequence of choices is; a less surprising sequence can be predicted better. From the surprise measure, a formula (Fano's inequality) gives the best accuracy any method could reach.

### Connections used
The order of values (time), per property or per tag.

### Cited Findings
- Song, Qu, Blumm, Barabási found 93% potential predictability of user mobility from per-person trajectory entropy, with remarkably little variation across users — [Science 327:1018 (PubMed 20167789)](https://pubmed.ncbi.nlm.nih.gov/20167789/); [PDF](https://barabasi.com/media/2010-Song_et_al-Limits_of_Predctiability-Science.pdf). Data: about 50,000 phone users over about 3 months. They used three entropies (random, time-uncorrelated, and "true" entropy estimated with a Lempel-Ziv-type estimator) and mapped entropy to Π_max with Fano's inequality (details as I know them; the PDF could not be text-extracted this session).
- Lempel-Ziv sliding-window estimators are optimal only for infinitely long sequences and *biased for short ones*. Pairing them with a model-based (Markov) estimator gives a clearer picture for individual behaviour — [Kontoyiannis-style analysis: "Estimating the Entropy Rate of Finite Markov Chains with Application to Behavior Studies" (arXiv 1711.03962)](https://arxiv.org/pdf/1711.03962).
- For very short symbolic sequences, block entropy dramatically *over*estimates low entropies, while Lempel-Ziv stays best for highly correlated sequences — [Lesne, Blanc, Pezard 2009, Phys. Rev. E 79:046208](https://www.lptmc.jussieu.fr/user/lesne/PRE-Short.pdf).
- Misreading the log base and LZ details leads to "remarkably overestimated predictability", and LZ deviates intrinsically on highly random series — [arXiv 1810.06405, "Ineffectiveness of Dictionary Coding to Infer Predictability Limits of Human Mobility"](https://arxiv.org/pdf/1810.06405). Other data gave a ceiling of about 88% rather than 93% — [search summary of follow-ups; see e.g. arXiv 1608.01939](https://arxiv.org/pdf/1608.01939).
- Predictability limits have also been studied for top-N recommendation — [arXiv 2303.13091](https://arxiv.org/pdf/2303.13091) — and for complex systems in general — [arXiv 2510.16312](https://arxiv.org/pdf/2510.16312).

### Inferences
- Running Song's machinery on ~12 values per tag would give numbers with no meaning. Do not present such a number to the owner as "your notes are X% predictable".
- Practical substitute ceilings that *can* be measured on 118 bullets: (1) the seen-before rate in replay (upper bound for reuse methods); (2) the time-uncorrelated entropy S_unc of each property's values, turned into Π_max through Fano. This is a bound for order-0 methods only, and it is also unreliable at n = 12, so report it with a bootstrap interval; (3) the empirical "oracle" accuracy if, for each bullet, the best of {most recent, most frequent, same-day, parent's value} were chosen.
- Pooling across tags (all values of the person's whole graph in written order) gives a longer sequence (hundreds) where an LZ estimate becomes borderline usable. But it then measures the predictability of the whole graph, not of one property.

### Gaps
- No study applies predictability bounds to personal notes or PKM data.

---

## 5. Criticality and information flow

### Takeaway
Not applicable in any useful way at this data size. Criticality, avalanches and transfer entropy need long time series. No method from this area yields a value predictor for a single bullet.

### Cited Findings
- Markov models are argued to fail to capture "criticality" in human mobility, a property of long trajectories — [arXiv 1807.11386](https://arxiv.org/pdf/1807.11386). That is evidence that the concept lives at scales far beyond 118 bullets.

### Inferences
- Skip it. Mention only as "considered, not applicable".

### Gaps
- None worth pursuing.

---

## 6. Recurrence and period detection (bills, meetings): intervals, autocorrelation, Lomb-Scargle; recurring-transaction detection

### Takeaway
For truly recurring items (rent, subscriptions, weekly meetings), simple interval rules (median gap, tolerance on amount, same payee) are what industry uses and are probably the only time method that can reach 9/10 on a subset: when the same payee recurs at a steady gap with a steady amount, predict the same payee and amount and the date one gap later. Periodograms are overkill for 3–12 events.

### What it does (plain)
Find items that come back at a regular gap (about every 30 days, every Monday). When a new one appears, copy the payee and amount from the last time and expect the date one usual gap after the last one.

### Connections used
Tag, time (journal day), other values (payee, amount), the linked page.

### Cited Findings
- Bank-side rule methods put manual bounds on the mean and standard deviation of gaps between consecutive transaction dates. Later systems train a classifier that outputs a 0–1 "recurring" likelihood and threshold it — [Capital One patent US 11,144,935, "Technique to aggregate merchant level information…"](https://patents.google.com/patent/US11144935); [US 12,361,415](https://patentsgazette.uspto.gov/week28/OG/html/1536-3/US12361415-20250715.html).
- Recurrence is "only loosely defined", so classifying it is "algorithmically indeterminate and requires user discretion". The labels themselves are uncertain — (same patent family, per search summary) [US 12,361,415](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12361415).
- An older patent covers automatic recognition of periods for financial transactions — [US 5,918,216](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5918216).
- Plaid groups transactions by description, amount and cadence, and offers early detection for streams with fewer than 3 occurrences — [Plaid blog, recurring transactions](https://plaid.com/blog/recurring-transactions/).
- Lomb-Scargle periodograms handle irregularly sampled series and need care with false peaks and aliasing — [VanderPlas 2018, "Understanding the Lomb-Scargle Periodogram", ApJS 236:16 (arXiv 1703.09824)](https://arxiv.org/abs/1703.09824) (not re-verified this session).

### Inferences
- Rule to try (JavaScript, O(n log n)): for each (tag, linked page) pair with ≥3 occurrences, compute the median gap g and the median absolute deviation of gaps. If MAD/g < 0.2 and g ∈ {≈7, ≈14, ≈30, ≈91, ≈365 days}, mark the stream recurring. On a new bullet in that stream, propose payee = stream payee, amount = last amount (or median if the amounts vary), and due date = last date + g. Fill automatically only for streams with ≥4 events and low amount spread. Thresholds are guesses to be checked in replay.
- Many bullets will not belong to a clean stream, so the coverage of this rule is probably small. Its precision on that small subset may be high, which matches the "fill only where 9/10" policy.
- Lomb-Scargle or autocorrelation adds nothing over the median-gap rule below ~20 events per stream.
- Fair test: replay in written order only. Cross-validation would let the method see future occurrences of the same stream.

### Gaps
- I found no published precision/recall for recurring-transaction detection (patents and the Plaid post give no numbers). A SISSA master's thesis on recurring banking behaviour exists, but its PDF link returned 404.

---

## 7. Markov chains and variable-order Markov models (PPM, CTW, PST)

### Takeaway
Variable-order Markov models predict the next symbol from the longest past context seen often enough. On 12 values per tag only order 0–1 contexts have any data. PPM's built-in "escape" probability is a natural abstention signal. Expect small gains over recency, mostly where values alternate in fixed sequences.

### What it does (plain)
Look at what came just before (the previous value, or the previous two) and predict what usually followed that in the past. If that exact situation was never seen, fall back to a shorter one, and finally to overall counts.

### Connections used
The sequence of values in written order, per property or across properties of the same bullet. Contexts could also include the previous bullet's tag, the parent's tag or the weekday.

### Cited Findings
- Begleiter, El-Yaniv and Yona compared six algorithms (including CTW, PPM, PST and LZ variants) on proteins, English text and music by average log-loss. A "decomposed" CTW and PPM were best for sequence prediction; a modified LZ did best for protein classification — [JAIR 22:385–421 (2004)](https://jair.org/index.php/jair/article/view/10394); [arXiv 1107.0051](https://arxiv.org/pdf/1107.0051).
- Their datasets are thousands of symbols long. I found no evaluation on sequences of ~12.

### Inferences
- Use PPM-C or PPM with "exclusion" over a small alphabet (the values of one property), with context = the previous value of the same property under the same tag, or the value of a *different* property on the same bullet (e.g. payee → amount). The second is really a conditional table, which is likely more useful than time order.
- Abstaining: if the prediction comes from order 0 (no context matched) or the top probability is < 0.8, offer the value without filling it.
- Cost: tiny (hash maps).
- Fair test: replay. Shuffled cross-validation destroys order.

### Gaps
- No accuracy figures for VOMMs on personal metadata.

---

## 8. Hawkes processes (self-exciting)

### Takeaway
Not viable as a value predictor here. Hawkes fitting on few events is biased, unstable and has many local optima. Its useful idea, "a recent event raises the chance of a similar one soon", is captured more cheaply by decaying counts (§9).

### What it does (plain)
Each event makes similar events more likely for a while, and that boost fades. You fit how big the boost is and how fast it fades.

### Connections used
Time, tag, value.

### Cited Findings
- Maximum-likelihood Hawkes estimation is fine in general, but on small samples it shows significant bias, many local optima and high sensitivity to the choice of excitation kernel — [Laub, Taimre, Pollett, "Hawkes Processes" (arXiv 1507.02822)](https://arxiv.org/pdf/1507.02822).
- MLE with few or short sequences lacks guarantees and can give unstable parameters — [arXiv 2103.05299](https://arxiv.org/abs/2103.05299). With short sequences, the lack of data amplifies overfitting, and a Bayesian treatment has been proposed — [NeurIPS 2019 (arXiv 1911.00292)](https://web3.arxiv.org/abs/1911.00292?context=cs).

### Inferences
- With ~12 events per tag and many candidate values, a per-value Hawkes model has 1–3 events each, which cannot be fitted. An exponential-decay count with a fixed half-life is a "Hawkes intensity with fixed parameters", and this is the recommended stand-in.

### Gaps
- No Hawkes study on personal notes.

---

## 9. Recency-and-frequency weighting: ACT-R base-level learning, decaying counts, e-mail recipient suggestion, frecency, BLL tag recommendation

### Takeaway
This is the strongest candidate from this whole area. Score each past value by the sum over its past uses of (time since use)^−d (ACT-R / BLL) or of an exponential decay. It is the published winner for personal tag and hashtag reuse, it needs no training, it works from one previous use, and it runs in microseconds. It should beat "most common value" (12%) clearly. Whether it beats "nearest earlier bullet" (29%) is open, since that baseline already contains some recency. The best bet is to combine it with the text method.

### What it does (plain)
Things you used often *and* recently are easiest to recall, and memory fades like a power law. So each past value gets points for every time it was used, with recent uses worth much more than old ones, and the top-scoring value is suggested.

### Connections used
Time, other values, tag. Presses can be added as extra "uses" (accept = use; change = use of the new value; dismiss = negative or no use).

### Cited Findings
- **BLL for hashtags (Kowald, Pujari, Lex, WWW 2017):** base-level activation B = ln(Σ_j t_j^−d). Fitted decays: d = 1.7 individual, 1.25 social, much steeper than the ACT-R default 0.5. Reuse decay fits a power law better than an exponential (likelihood-ratio tests, p < .001). Results without the current tweet's text, CompSci / Random: personal popularity MPI MRR@10 .136/.261; personal most-recent MRI .188/.300; BLL_I .193/.314; BLL_I,S (individual + social) .268/.361 (nDCG@10 .324/.434), beating FolkRank and CF. With text added (BLL_I,S,C) MRR@10 .395/.489 vs a text-only TCI at .334/.436. Only users with ≥2 tweets were evaluated, and the last tweet was held out — [ar5iv 1701.01276](https://ar5iv.arxiv.org/html/1701.01276); [PDF](https://domkowald.github.io/documents/2017www_twitter.pdf); code in TagRec (GitHub).
- A later paper by Lex & Kowald continues the line — [arXiv 1908.00977](https://arxiv.org/abs/1908.00977v1). Kowald's dissertation covers BLL tag recommenders on BibSonomy, CiteULike, Delicious etc. — [dissertation PDF](https://domkowald.github.io/documents/2017dissertation_book.pdf) (numbers not extracted this session).
- **ACT-R origin:** the odds that a memory item is needed fall off as a power function of time since last use and rise with frequency, in environmental data such as newspaper headlines, child-directed speech and e-mail sources — [Anderson & Schooler 1991, Psychological Science 2(6):396–408](https://journals.sagepub.com/doi/10.1111/j.1467-9280.1991.tb00174.x) (not re-verified this session).
- **E-mail recipients (Google, Roth et al. KDD 2010):** "Interactions Rank" scores each contact or group by a sum of exponentially decaying weights over past e-mails, with outgoing mail weighted more than incoming. The paper credits both implicit groups and this interaction-based affinity for suggestion quality, and two applications shipped as Gmail Labs features ("Suggest more recipients", "Don't forget Bob") — [Google Research page](https://research.google/pubs/suggesting-friends-using-the-implicit-social-graph/); [DBLP, KDD 2010 pp. 233–242](https://dblp.org/rec/conf/kdd/RothBDFHLLMM10). The formula details (half-life parameter, outgoing weight) are as I know them; the PDF could not be text-extracted here. Follow-up: [Roth et al. 2011, "Suggesting (More) Friends…"](https://research.google/pubs/suggesting-more-friends-using-the-implicit-social-graph/).
- **Carvalho & Cohen (ECIR 2008):** on Enron, ranking recipients with learned models beat frequency and recency orderings, reaching ~0.47 MAP and >0.5 MRR for predicting all recipients. The baseline values themselves are in the paper/thesis tables, which I could not read — [ECIR 2008 PDF](https://wwcohen.github.io/postscript/ecir2008.pdf); [Carvalho thesis](https://www.lti.cs.cmu.edu/people/alumni/alumni-thesis/carvalho-vitor-thesis.pdf).
- **Firefox frecency:** visits are weighted by type (typed, bookmarked, clicked) and by recency bucket (last 4 days, 14, 31, 90, older, with falling weights), summed over a sample of recent visits — [Mozilla source docs: Frecency](https://firefox-source-docs.mozilla.org/browser/places/frecency.html) (not re-verified this session).

### Inferences
- **Recommended form for the owner's notes:** score(v) = ln Σ_j (Δdays_j + 1)^−d over past uses of value v in this property under this tag, plus a smaller term over uses of v anywhere in the graph (the "social" part becomes "the rest of the person's graph"). Start at d ≈ 0.5–1.7 and pick d in replay. Using days rather than seconds suits journal notes.
- **Abstaining:** the softmax margin between the top two BLL scores, together with the count of past uses, is a natural confidence signal. Fill automatically only above a margin learned in replay to give ≥90% precision. Expect such a subset to exist mainly in properties with one dominant recent value (the same company every time for one tag).
- **Presses:** feed accept/change as new uses with the current time; that is exactly ACT-R's "practice" and needs no extra learner. This may also explain why the "online learner on corrections" scored only 18%: it learned weights, not recency.
- **Data:** works from the second bullet onward. ~12 per tag is enough to run, but too few to fit d per tag, so fit d globally.
- **Cost:** O(uses) per candidate, microseconds.
- **Fair test:** replay in written order (BLL is defined by time; cross-validation would let it use future uses). Report against most common value (12%) and nearest earlier bullet (29%) in the same replay, and also as a fallback layered under the text method.

### Gaps
- No published BLL result on single-person, small-n data (Kowald's users had up to 200 tweets each, and results are averages over thousands of users).
- Exact Roth et al. half-life and Carvalho & Cohen baseline numbers not extracted.

---

## 10. Session and context effects: same day, same parent

### Takeaway
The most promising "time" signal for notes is probably not long-range habit but local context: a value already used earlier the same day, or in the parent or a sibling bullet. Nothing published measures this for outliner notes, so it must be measured on the owner's data.

### What it does (plain)
If you already wrote about company X earlier today, or the parent bullet links to X, the empty "company" property of a new bullet under it is likely X.

### Connections used
Parent, siblings, journal day, links on those bullets.

### Cited Findings
- Repeat-consumption work finds recency the strongest effect, which is consistent with same-session reuse — [Anderson et al. 2014 slides](https://www.cs.toronto.edu/~ashton/slides/repeat-consumption-www2014-slides.pdf).
- In hashtag reuse, recency decays steeply (d ≈ 1.7), so the most recent uses dominate — [Kowald et al. 2017](https://ar5iv.arxiv.org/html/1701.01276).

### Inferences
- Candidate rules: (a) the parent bullet links to a page of the property's target class → propose it; (b) the same property under the same tag was filled earlier the same day → propose that value; (c) a sibling with the same tag has the value → propose it. Each rule's precision can be measured separately in replay. Rule (a) may reach 90% on its small subset.
- These rules use the graph, not words, so they can find values that are not in the bullet's own text (77% of values).

### Gaps
- No published measurement for outliners.

---

## 11. Cross-cutting: how much can time/habit recover when only 23% of values are in the words, and what the owner could change

### Takeaway
Habit methods can at most recover values that were used before. Published reuse shares (66–81% in hashtags with social reuse; lower for one person) suggest that in the owner's notes a reuse method's ceiling on *filled* values may be roughly half to two-thirds for link/choice properties and near zero for amounts and dates (except recurring streams). The true number is the replay seen-before rate, which takes minutes to compute and should be measured first.

### Cited Findings
- Individual + social reuse explains 66–81% of hashtag assignments; 13–26% are new to the whole network — [Kowald et al. 2017](https://ar5iv.arxiv.org/html/1701.01276).
- Recurring payments are recognised by payee + amount + cadence, and early detection is possible with fewer than 3 occurrences — [Plaid](https://plaid.com/blog/recurring-transactions/).

### Inferences
- **Testing protocol (all methods in this file):** replay the 139 tagged bullets in written (journal-date, then block) order. At each bullet, use only earlier bullets and earlier presses. Score three outcomes per property: right value, right "leave empty", wrong. Report a precision-coverage curve per method, and the subset where precision ≥ 0.9. Cross-validation (5-fold) is acceptable only for order-free methods (text, conditional tables) and will overstate time methods. Report a bootstrap interval: with ~141 filled values, a 95% interval on a 30% accuracy is about ±8 points.
- **Predicting "empty":** since empty is right ~60% of the time, a per-(tag, property) fill rate with recency decay ("was this property filled on the last k bullets of this tag?") is itself a habit method and decides most of the score.
- **What the owner could change to help time methods:** (1) put recurring things under a fixed parent per series (e.g. all rent payments under one "Rent" page or block), which turns them into clean streams for §6; (2) link the payee or person page in the bullet or its parent every time, which feeds §10's parent rule and BLL counts; (3) use a template for recurring tags, so the same properties are always present and amounts are written the same way; (4) write recurring items on their actual day, so the gaps are real; (5) accept or correct suggestions rather than ignore them, because each press is a fresh "use" for BLL.

### Gaps
- No primary source measures the effect of note-taking habits on automatic metadata filling; these suggestions are inferences.
