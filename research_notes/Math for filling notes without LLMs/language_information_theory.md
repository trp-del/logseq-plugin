# Language, linguistics and information-theory methods (no language models) for filling missing property values of short tagged notes

Setting recap (from the brief, not a source): 139 tagged bullets; test set 118 bullets, 10 tags (~12 per tag), 19 properties, 141 filled values and 204 empty ones (so "leave empty" is right ~60% of the time). Only 23% of filled values appear in the bullet's own words. Existing first-guess accuracy: nearest earlier bullet 29%, words-as-pointers 28%, online learner 18%, most common value 12%, position in sentence 5%, co-occurring values 1%. Target: fill automatically only where right 9 times in 10.

A general point for every method below. A text method can only *copy* a value that is written, so on its own it can reach at most ~23% of the filled values. Beyond that, words can only work as *indirect cues* ("rent" points to the landlord's page even though the landlord is never named). Most of the methods below are useful as (a) exact extractors for numbers and dates, (b) linkers for the 23%, (c) cue-weighting for the indirect case, and (d) a way to measure in advance which properties can be predicted at all, so that the plugin can abstain.

---

## 1. Formal grammars, controlled languages and rule-based date/number parsers (chrono, Duckling, quick-add conventions, Attempto)

### Takeaway
For numbers, money, dates and durations that *are written* in the bullet, a hand-written rule parser (chrono for dates in JavaScript, Duckling-style rules for money and amounts) is the one method here that can plausibly reach 9-in-10 precision with zero training examples, because it does not learn; it can also say when a value was stated or only implied, which is a natural abstain signal. It does nothing for links to pages, choices or free text, and nothing when the value is not written.

### Cited Findings
- What it does (plain): chrono reads a line of text and finds phrases that mean a date or time ("Friday at 4pm", "2 weeks from now", "Sep 12-13") and turns them into a real calendar date, relative to a reference day. — [chrono README](https://github.com/wanasit/chrono)
- chrono is plain JavaScript, MIT-licensed; default parser handles English, with other locales (fr, ja, nl, ru, de partial, etc.). — [chrono README](https://github.com/wanasit/chrono)
- chrono accepts a reference date (and timezone) and a `forwardDate` option so "Friday" resolves to the next Friday; this maps directly to "the journal day the bullet sits on" as the reference. — [chrono README](https://github.com/wanasit/chrono)
- chrono reports, per component, whether it was explicitly stated or implied (`isCertain(component)`): e.g. "tomorrow" yields an implied day. This is a built-in confidence flag usable for abstaining. — [chrono README](https://github.com/wanasit/chrono)
- Duckling (Facebook, Haskell, BSD) is a rule-based parser of "dimensions": amount of money, durations, time, numerals, ordinals, email, volume, etc.; ports exist in Rust and Python. — [Duckling README](https://github.com/facebook/duckling/blob/main/README.md); [Rust port docs](https://docs.rs/duckling); [puckling (Python)](https://pypi.org/project/puckling/)
- The puckling port describes the engine as applying rules repeatedly until no new tokens appear (a saturating rule parser, not a learned model). — [puckling on PyPI](https://pypi.org/project/puckling/)
- I found no published few-example accuracy figure for chrono or Duckling on personal notes; they are engineering tools, not benchmarked research systems.

### Inferences
- Connections used: words only, plus the **day** (journal page date as reference date). Optionally the **tag**: a "Bill payment" tag says that a number with a currency sign is the amount, a bare date is the due date.
- Data needed: none to work; ~12 bullets per tag is enough to learn *which* parsed number/date goes to *which* property (e.g. "first money amount -> amount", "date after 'due' -> due date"), which is a tiny lookup, not a model.
- Abstaining: fill automatically only when exactly one candidate of the right type is found and (for dates) it is `isCertain`; offer as a press when several candidates or only implied components. This is the most likely place in the whole plugin to reach 9-in-10 on a subset, but that has to be measured: the subset is "properties of type number/date whose value is written", which is part of the 23%.
- Default-date rule: for a date property that is empty in text, "the journal day itself" is a strong non-text prior worth testing separately (uses the day connection, not words).
- Cost: chrono parses a short line in well under a millisecond-class budget; a regex for money (`[€$£]?\d+([.,]\d+)?`) is trivial. Library size matters more than speed for a Logseq plugin; a few regexes may be enough for amounts.
- Controlled languages (Attempto Controlled English) and todo.txt-style conventions (`due:2026-12-20`, `+project`, `@context`) only help if the owner writes that way; the owner's median bullet is under 9 free words, so imposing a grammar is a product decision, not a learning method. A light convention ("€42" or "42 EUR") would make the amount fully extractable.
- Fair test: run the parser on every test bullet; for each number/date property score (a) coverage = share of filled values the parser finds, (b) precision when it fills. Compare against "most common value" (12%) on the same properties. No folds needed since it does not learn; if the slot-assignment lookup is learned, use replay in date order.

### Gaps
- No published accuracy of chrono/Duckling on short personal notes; the owner's own measurement is the only evidence that will matter.
- Did not verify Attempto or Todoist/Things quick-add internals (proprietary for Todoist/Things).

---

## 2. Distributional semantics from counts: PMI/PPMI, co-occurrence matrices, LSA/SVD, collocations (Church & Hanks 1990; Dunning 1993)

### Takeaway
Counting how often a word (or a linked page) and a property value occur together in the same bullet, and scoring that with a statistic that does not overreact to rare counts (Dunning's log-likelihood G², or PPMI with smoothing), is the cleanest way to turn "words as indirect cues" into a ranked suggestion. At ~12 bullets per tag almost every count is 0, 1 or 2, where plain PMI is known to be unreliable; LSA/SVD has nothing to compress at this size.

### Cited Findings
- Church & Hanks (1990) introduced the association ratio (pointwise mutual information) for word association from corpus counts and warned that it becomes unstable for small counts (they discuss low-frequency pairs, roughly counts under 5, as unreliable). — [Church & Hanks 1990, ACL Anthology J90-1003](https://aclanthology.org/J90-1003/)
- Dunning (1993) showed that tests assuming normal distributions (e.g. z-score, chi-square) badly overstate the importance of rare events in text, and proposed the likelihood-ratio statistic (G²), which stays accurate on small counts; it became the standard collocation test. — [Dunning 1993, ACL Anthology J93-1003](https://aclanthology.org/J93-1003/)
- I found no published accuracy figure for PMI/G²-based value prediction at ~12 examples per class.

### Inferences
- What it does (plain): keep a table "how often did word *w* (or linked page *p*) appear in a bullet whose property *P* had value *v*". When a new bullet arrives, each of its words votes for the values it usually came with, weighted by how surprising the pairing is compared with chance.
- Connections used: words, linked pages (treat each link as a "word"), parent bullet's words/links, tag (counts are kept per tag or per property), and optionally the parent tag (pool counts from sibling tags under the same parent tag to get more data).
- This is essentially what the existing "words-as-pointers" (28%) already does; the useful upgrades are (1) replacing raw ratios with G² or with PMI plus add-k smoothing / a minimum count, (2) counting links and parent-bullet words, not only own words, and (3) pooling across a parent tag.
- Small data: with ~12 bullets per tag and 19 properties, most word–value pairs are seen once. A count of 1 vs 0 cannot separate cue from coincidence; G² will rarely be significant, which is actually useful: it tells the plugin to abstain.
- Abstaining: require G² above a threshold (e.g. the 3.84 chi-square-equivalent for p<0.05) and a margin over the second value; expect a small covered subset.
- LSA/SVD: with a vocabulary of maybe a few hundred words and ~139 bullets, a truncated SVD is cheap (milliseconds in JS) but has too few co-occurrences to find stable "topics"; likely no gain over direct counts. Worth only a quick check if the owner's whole graph (all bullets, not only tagged ones) is used to learn word similarities, which gives far more data than the tagged set.
- Cost: hash maps of counts; updating on each accept/change press is O(words). Trivially fast.
- Fair test: replay in date order (each bullet predicted from earlier ones only), because counts grow over time and the plugin will live that way; report top-1 accuracy on filled values vs 12% and 29%, and precision/coverage curve as the G² threshold rises.

### Gaps
- No few-shot benchmark exists for this exact use (PMI-based slot filling with ~12 examples).
- Could not check the exact low-count threshold wording in Church & Hanks' paper text.

---

## 3. Zipf's law, Good-Turing and smoothing for the long tail of values seen once

### Takeaway
Good-Turing gives a principled answer to the question the plugin keeps facing: "what is the chance the right value is one I have never seen for this property?" It is estimated simply as (number of values seen exactly once) / (number of filled examples). If that is high for a property, the plugin should not auto-fill it from the past at all.

### Cited Findings
- Gale & Sampson (1995) "Good–Turing frequency estimation without tears" introduced the Simple Good-Turing estimator, reporting it performs well on natural-language data both absolutely and against more sophisticated techniques; code exists in C and Python. — [Sampson's page for the paper](https://grsampson.net/AGtf1.html); [PDF](https://grsampson.net/AGTf.pdf); [Sampson author page](https://grsampson.net/RGoodTur.html)
- Good-Turing estimation comes from work by I. J. Good and Alan Turing at Bletchley Park; its core result is that the total probability of unseen items is estimated by the share of items seen exactly once. — [Wikipedia: Good–Turing frequency estimation](https://en.wikipedia.org/wiki/Good%E2%80%93Turing_frequency_estimation)

### Inferences
- What it does (plain): look at how many different values of a property have been seen only once; the more "one-offs" there are, the more likely the next value is a brand-new one that no history-based method can guess. Use that to lower confidence for properties like free-text notes and to keep confidence for properties like "payment method" with three repeating values.
- Connections used: past values of the same property (per tag), time (recompute as notes grow).
- Data: works from very few examples, but with ~12 per tag the estimate itself is noisy; still good enough to sort properties into "repeating" vs "mostly new".
- Use in the plugin: (1) as a gate: if the estimated unseen-mass > ~0.3, never auto-fill from history (only extract from text); (2) as smoothing: add-k or Good-Turing discounts so a value seen once does not get the same weight as one seen five times.
- Zipf's law: values of personal properties (companies, people) likely follow a long-tailed distribution where a few values dominate and many appear once; this explains why "most common value" gets 12% and why nearest-neighbour gets 29%: history helps only for the head of the distribution. This is an inference, not measured.
- Cost: counting; negligible.
- Fair test: compute per property the singleton share N1/N on training folds, then check if it predicts the observed accuracy of the best method on that property (rank correlation over the 19 properties).

### Gaps
- No source specific to property-value prediction; the application is inferred.

---

## 4. Character n-grams and fuzzy matching (trigram similarity, Jaro-Winkler, edit distance) for linking words to existing pages

### Takeaway
This is the method for the 23% of values that are written in the bullet (in some form): match spans of the bullet against the names (and aliases) of pages that are allowed values for the property. Exact and near-exact matches of a page name restricted to the right candidate set (e.g. only pages already used as "company") can be very precise; fuzzy matching adds recall for typos, plurals and abbreviations at a cost of false matches on short names.

### Cited Findings
- I did not retrieve primary sources with accuracy numbers for trigram/Jaro-Winkler entity linking in this session; I found no published benchmark for linking short personal notes to a personal page list.

### Inferences
- What it does (plain): compare the letters of the bullet's words with the letters of each known page name, scoring near-misses ("Vodaphone" vs "Vodafone") as almost equal. If a bullet contains something very close to a known company name, suggest that company.
- Connections used: words, existing pages, page aliases, the property's past values (to restrict candidates), and the links already in the bullet (a bullet that already links a page that has been a value of this property is the strongest case: this is linking, not guessing).
- Candidate restriction is the key to precision: compare only against pages already used as values of this property (or pages tagged with the property's target class), not the whole graph.
- Abstaining: auto-fill only for an exact (case-folded) match of a full page name or alias of length >= 4 characters, and only if one candidate matches; offer fuzzy matches (trigram Jaccard high, or edit distance 1) as presses.
- Cost: with a few hundred candidate names and a 9-word bullet, all-pairs comparison of word spans (1-3 words) is a few thousand string comparisons: sub-millisecond to a few ms in JS.
- Ceiling: by construction limited to the 23% of written values (plus any linked pages); expect it to be precise but low-coverage.
- Fair test: for each filled value, record whether its page name/alias occurs (exactly / fuzzily) in the bullet or its parent; report precision and coverage at each matching strictness. No learning, so no folds needed; if candidate lists come from history, replay in order.

### Gaps
- No published accuracy numbers retrieved; this section is design reasoning only.

---

## 5. Template / wrapper induction and bootstrapped pattern learning (Hearst, DIPRE, Snowball, Kushmerick, TextRunner)

### Takeaway
These methods learn textual patterns like "paid <amount> to <company>" from a few seed examples. They were designed for large collections where each pattern fires many times and where the value is in the text; at ~12 bullets per tag and 23% of values written, they will cover little, and their main risk (patterns drifting to wrong values) is exactly what an auto-fill at 9/10 cannot afford.

### Cited Findings
- Snowball (Agichtein & Gravano 2000) extends Brin's DIPRE: starting from a handful of seed tuples (e.g. Microsoft–Redmond, Exxon–Irving, Intel–Santa Clara), it finds the contexts they occur in, turns them into patterns, finds new tuples, and repeats. — [Agichtein & Gravano 2000 (PDF)](https://www.cs.columbia.edu/~julia/papers/agichtein&gravano00.pdf); [bootstrapping lit survey (Delaware)](https://www.eecis.udel.edu/~vijay/fall13/snlp/lit-survey/Bootstrapping.pdf)
- The method relies on "pattern–tuple duality" over a large corpus: good patterns find good tuples and vice versa. — [bootstrapping lit survey](https://www.eecis.udel.edu/~vijay/fall13/snlp/lit-survey/Bootstrapping.pdf)
- Snowball's key advance over DIPRE was estimating the reliability of each pattern and tuple and discarding low-confidence ones each round, plus using named-entity tags in patterns. — [Agichtein & Gravano 2000](https://www.cs.columbia.edu/~julia/papers/agichtein&gravano00.pdf); [Relation Extraction: A Survey, arXiv 1712.05191](https://arxiv.org/pdf/1712.05191)
- I did not retrieve accuracy numbers for Hearst patterns, Kushmerick's wrapper induction, LAPIS or TextRunner in this session.

### Inferences
- What it does (plain): look at the few bullets where the value is written, note the words around it ("paid ___ to ___"), and reuse that pattern to pull the value out of new bullets that are worded the same way.
- Connections used: words and their order; tag (patterns per tag); links (the value is often an existing link inside the bullet, so a pattern can be "the link after 'to'").
- Data: with 12 bullets per tag, and only ~23% of values written, a pattern is learned from 2-3 examples at best; the reliability scoring in Snowball needs repeated occurrences to work. Not enough for automatic fill; may be fine for offers.
- Abstaining: natural, since a pattern either matches or not; precision per pattern can be tracked from accept/change presses (an online version of Snowball's reliability score).
- The existing "value position in sentence" (5%) is a crude version of this; its low score is evidence that position alone is weak in these notes.
- Cost: regex-like matching, negligible.
- Fair test: replay in order; learn patterns only from earlier bullets; score precision and coverage on the subset where the value is in the text, and on everything.

### Gaps
- No few-example accuracy found for wrapper induction or Hearst-style patterns on short notes.
- Semantic drift in bootstrapping not covered by the sources retrieved.

---

## 6. Program synthesis by example (Flash Fill, FlashExtract, PROSE)

### Takeaway
Programming-by-example learns an extraction or transformation program from 1-3 examples and is the strongest published evidence that very few examples can suffice, but only when the output is literally derived from the input text with consistent structure (logs, spreadsheets, web pages). It applies to the written 23% (and to formatting: "42,50" -> 42.50); it cannot invent a value that is not written.

### Cited Findings
- FlashExtract (Le & Gulwani, PLDI 2014) extracts structured data from text files, web pages and spreadsheets by example; on a benchmark of 75 documents it needed on average 2.36 examples per field and 0.84 seconds per field to extract the intended data. — [Microsoft Research publication page](https://www.microsoft.com/en-us/research/publication/flashextract-framework-data-extraction-examples/)
- Flash Fill (Gulwani, POPL 2011) synthesises string transformations from input-output examples and is interactive by design: since users cannot be expected to give representative examples first time, the system can propose a distinguishing input for the user to label; synthesis takes a fraction of a second on its benchmarks. — [MSR publication page](https://www.microsoft.com/en-us/research/publication/automating-string-processing-spreadsheets-using-input-output-examples/); [Gulwani, Harris & Singh CACM 2012](https://people.csail.mit.edu/rishabh/papers/cacm12.pdf)
- Singh & Gulwani (CAV 2015) learned ranking for Flash Fill-style synthesis cut the average examples needed from 4.17 to 1.48 and learned the intended program from a single example for 74% of benchmarks. — [Predicting a Correct Program in PBE (MSR)](https://www.microsoft.com/en-us/research/publication/predicting-a-correct-program-in-programming-by-example/)
- In a FlashFill split-position evaluation, a baseline needed 8.81 inputs inspected on average (Udupa/Gulwani-line interactive synthesis work, different measure, not comparable). — [Interactive Program Synthesis, arXiv 1703.03539](https://arxiv.org/pdf/1703.03539)
- I could not extract the exact per-benchmark example counts from the POPL 2011 PDF.

### Inferences
- What it does (plain): you show the system one or two notes and the value you wanted from each; it searches for a small program ("take the number after the € sign", "take the word after 'with'") that reproduces your answers, and runs that program on new notes.
- Connections used: words and character positions; tag (one program per tag/property). Accept/change presses are new examples.
- Data: 1-3 examples per field is enough *when the field is consistently formatted*; ~12 bullets per tag is plenty in that case, but free-written notes are not consistently formatted the way logs are.
- Abstaining: PBE systems can detect ambiguity (several programs fit the examples but disagree on a new input) and ask: that is a natural "offer, don't fill" signal. Fill automatically only if all top-ranked consistent programs agree.
- Cost: PROSE is a .NET/TypeScript-era Microsoft SDK; reimplementing a tiny DSL (token after keyword, nth number, text between markers) in JS is feasible and fast for 9-word strings.
- Fair test: replay in order; for each property, use earlier filled bullets where the value appears in the text as examples; measure precision/coverage. Report separately on the "value written" subset (the only place it can win).

### Gaps
- Exact Flash Fill 2011 example distribution not retrieved; no PBE evaluation exists on free-form personal notes.

---

## 7. Naive Bayes / multinomial classifiers over words (Ng & Jordan 2002)

### Takeaway
Naive Bayes is the classic answer for "very few examples per class" and should be the reference learner for choice properties and for repeating page links; theory and experiments in Ng & Jordan show it reaches its (higher) asymptotic error much faster than logistic regression. Its probabilities are badly calibrated, so thresholds for 9/10 must be set on the owner's data, not read off the probabilities.

### Cited Findings
- Ng & Jordan (NIPS 2001, proceedings 2002) compared naive Bayes with logistic regression: there are often two regimes as training size grows; logistic regression has lower asymptotic error, but naive Bayes approaches its asymptotic error much faster. — [NeurIPS abstract](https://papers.nips.cc/paper/2001/hash/7b7a53e239400a13bd6be6c91c4f6c4e-Abstract.html); [PDF](https://www.cs.cmu.edu/afs/cs.cmu.edu/usr/guestrin/www/Class/10701/readings/ng-jordan-2001.pdf)
- Sample complexity summary often quoted: naive Bayes needs O(log n) examples vs O(n) for logistic regression, where n is the number of features. — [Wisconsin CS760 lecture slides](https://pages.cs.wisc.edu/~yliang/cs760_fall18/slides/lecture21-discriminative-generative.pdf)
- A 2023 revisit extends the theory to multiclass and notes the original analysis assumed zero-one loss could be optimised directly for logistic regression. — [Revisiting Discriminative vs. Generative Classifiers, arXiv 2302.02334](https://arxiv.org/pdf/2302.02334)

### Inferences
- What it does (plain): for each possible value, it learns how likely each word (or link) is to appear in notes with that value; for a new note it multiplies those likelihoods with how common the value is, and picks the value with the best total.
- Connections used: words, links, parent words/links, day-of-week/month as extra "words", tag. Treat "empty" as a class of its own so the model can predict "leave empty" (right ~60% of the time).
- Data: ~12 bullets per tag with a few values each is within the regime where NB beats discriminative models; values seen once get near-prior probabilities (needs Laplace/add-k smoothing, cf. section 3).
- Abstaining: use the posterior margin (top vs second) as score; choose the threshold by cross-validation to hit 90% precision; report coverage at that threshold.
- Cost: counts and log-sums; sub-millisecond; online update on each press is trivial (accept = +1 count, change = +1 to the new value).
- Relation to existing methods: the "online learner on corrections" got 18%; NB with links and an explicit "empty" class is the natural stronger baseline to compare.
- Fair test: 5-fold CV stratified by tag and replay in order; report accuracy on filled values and on all (including empty), against 12% and 29%.

### Gaps
- No Ng & Jordan-style result specific to ~12 examples with many classes; their experiments used UCI datasets.

---

## 8. Normalized compression distance (Cilibrasi & Vitányi 2005; gzip + kNN, Jiang et al. 2023, and corrections)

### Takeaway
Compression distance treats two texts as similar if compressing them together saves space. After correction, gzip+kNN is not better than a plain bag-of-words distance, and in 5-shot settings both are weak; on strings under 9 words gzip's fixed header overhead dominates, so it is a poor fit here. Character-level similarity is better done directly (section 4).

### Cited Findings
- Jiang et al. (ACL 2023 Findings) proposed gzip compression + k-nearest-neighbours as a parameter-free text classifier and reported strong results, including in few-shot settings. — [arXiv 2212.09410](https://arxiv.org/pdf/2212.09410)
- Ken Schutte found the evaluation code counted a prediction correct if either of the two nearest neighbours had the right label when they disagreed (effectively top-2 accuracy). Corrected numbers: KinyarwandaNews 0.891 -> 0.835, KirundiNews 0.905 -> 0.858 (from best to worst method), SwahiliNews 0.927 -> 0.850; DengueFilipino ~unchanged (0.998 vs 0.999). — [Ken Schutte, "Bad numbers in the gzip-beats-BERT paper?"](https://kenschutte.com/gzip-knn-paper/)
- Lior Sinai estimated on AG News that if all ties were resolved correctly accuracy is 93.7%, but with half of ties resolved correctly it is about 86.3%, putting the method in the bottom half of the paper's table. — [Lior Sinai blog](https://liorsinai.github.io/coding/2023/08/13/gzip-knn.html) (blog, not peer reviewed)
- Opitz (2023): with realistic tie-breaking, both gzip and a bag-of-words distance (BowDist) lose about 9 accuracy points on average; full-data mean accuracy gzip 0.730 vs BowDist 0.744. In 5-shot: KirundiNews gzip 0.277 vs BowDist 0.383 (k=2); DBPedia 0.502 vs 0.638 (k=1); Twitter sentiment ~0.50 for both (chance). BowDist was also much faster (DBPedia 383 s vs 16 s). — [Opitz, "Gzip versus bag-of-words for text classification", arXiv 2307.15002](https://ar5iv.labs.arxiv.org/html/2307.15002)
- I did not retrieve the Cilibrasi & Vitányi 2005 paper text in this session (IEEE Trans. Information Theory 51(4), "Clustering by compression").

### Inferences
- What it does (plain): to compare two notes, zip each alone and both together; if the pair zips almost as small as the bigger one alone, they share a lot of text. Then copy the value from the most similar earlier note.
- Connections used: words only (as raw characters).
- Short strings: gzip/DEFLATE adds a fixed header and needs repetition to save space; for 9-word lines the compressed sizes are dominated by overhead, so distances are coarse. Twitter (short texts) at chance in Opitz's 5-shot result is consistent with this.
- It is a variant of "nearest earlier bullet" (29%) with a worse similarity measure; no reason to expect a gain. If tested, use k=1 and fair tie-breaking.
- Cost: JS has CompressionStream (async) or pako; computing NCD against ~140 bullets per query is fast but pointless versus token overlap.
- Fair test: same as nearest-earlier-bullet: replay in order, k=1, report vs 29%.

### Gaps
- Cilibrasi & Vitányi primary text not retrieved; no study of NCD on texts under ~10 words found.

---

## 9. Minimum description length for choosing rules/templates (Rissanen, Grünwald, KRIMP)

### Takeaway
MDL gives a principled way to decide which rules ("bills from Vodafone are always €29.99") are worth keeping: keep a rule only if it shortens the total description of the owner's notes. KRIMP does this for sets of co-occurring items; applied to {tag, links, words, property values} as items, it could find the owner's recurring bundles without any threshold tuning. No few-example accuracy evidence exists.

### Cited Findings
- KRIMP (Vreeken, van Leeuwen & Siebes, Data Mining and Knowledge Discovery 23(1):169–214, 2011) selects the set of itemsets that compresses the database best, using MDL, and includes using the resulting code tables for classification. — [Springer (open access)](https://link.springer.com/article/10.1007/s10618-010-0202-x)
- Classification with KRIMP code tables (split the data by class, one code table per class, assign to the class that compresses the new item best) was used to show the selected itemsets are representative. — [MDL for pattern mining survey, arXiv 2007.14009](https://arxiv.org/pdf/2007.14009)
- SLIM (Smets & Vreeken, SDM 2012), a faster successor, reports high classification accuracy in its experiments. — [SLIM paper](https://vreeken.groups.cispa.de/pubs/2012/slim-smets,vreeken.pdf)
- I did not retrieve KRIMP's exact classification accuracy figures.

### Inferences
- What it does (plain): look for groups of things that keep showing up together in the notes (this tag, this linked page, this amount) and keep a group only if writing "same as group 7" is shorter than writing everything out each time. When a new note shows part of a group, suggest the rest.
- Connections used: everything as items: tag, links, parent's links, words, day-of-week, filled values. This is the method here that most naturally uses non-word connections.
- Data: MDL is designed to avoid overfitting on small data (a rule must pay for itself); with 139 bullets, only bundles repeated ~3+ times will survive. That is also the right behaviour for auto-fill.
- Abstaining: suggest only when the new bullet's items match a kept bundle that includes the property value; fill automatically only if the bundle had no exceptions in the past.
- Relation to existing methods: "co-occurring values" got 1%, which suggests co-occurrence among values alone is weak; KRIMP adds links and tag as items, which is the bet.
- Cost: KRIMP on ~140 transactions with a few dozen items each runs quickly (seconds at most, likely much less) and can be recomputed nightly or on idle; prediction is a lookup.
- Fair test: 5-fold CV (mining is batch); report coverage and precision of suggested values vs 12%/29%.

### Gaps
- No evidence of KRIMP-style methods on personal notes or slot filling; accuracy numbers not retrieved.

---

## 10. Mutual information and conditional entropy to choose features and decide which properties are worth attempting

### Takeaway
This is the most immediately useful item for the plugin: for each property, compute how uncertain its value is (entropy H(V)), and how much each connection (tag's parent, links, words, parent bullet, day of week, previous bullet's value) reduces that uncertainty (mutual information I(V;X) or conditional entropy H(V|X)). Properties with low H(V|best X) are worth auto-filling; those with high remaining uncertainty should only be offered or left alone.

### Cited Findings
- No source retrieved in this session gives numbers for this application; the measures are standard information theory (Shannon). MI-based feature selection is standard in text classification, but I did not retrieve a primary citation.

### Inferences
- What it does (plain): entropy is "how many equally likely guesses you'd need" for a property; conditional entropy is the same after you know something else (e.g. which page is linked). If knowing the link brings it close to zero, that link nearly decides the value.
- Practical numbers: 2^H(V|X) = effective number of choices left. If that is near 1 for a property, a 9/10 fill is possible; if it is 5+, no method using only X will get there.
- Small-sample warning: plug-in entropy estimates from ~12 examples are biased downward (everything looks predictable when each value appears once). Use a correction (e.g. Miller–Madow: add (number of distinct values − 1)/(2N)), or compute on held-out folds: H measured as average log-loss of a smoothed predictor on held-out bullets is honest.
- Use: (1) rank the 19 properties by held-out conditional entropy; (2) choose for each property which connection to rely on; (3) set auto-fill only on properties/conditions where held-out accuracy ≥ 90%.
- Include "empty" as a value so the measure covers whether a property gets filled at all.
- Cost: counts; trivial.
- Fair test: compute on training folds, validate that low-H properties are the ones where methods actually reach high accuracy in the test fold.

### Gaps
- No primary-source citation retrieved for MI feature selection (e.g. Yang & Pedersen 1997) or Miller–Madow; flagged as gap.

---

## 11. Prediction by partial matching (PPM, Cleary & Witten 1984) for sequences of values

### Takeaway
PPM predicts the next symbol from the longest earlier context that has been seen, backing off to shorter ones, with an explicit "escape" probability for new symbols. Applied to the *sequence of values* a property takes over time (e.g. monthly bills, weekly meetings), it can catch routines ("after Electricity comes Water"), and its escape probability is a built-in abstain signal. No published evidence for this use.

### Cited Findings
- PPM was introduced by Cleary & Witten, "Data compression using adaptive coding and partial string matching", IEEE Transactions on Communications, 1984. I did not retrieve the paper or accuracy numbers in this session.

### Inferences
- What it does (plain): remember what values followed each short run of earlier values; when a new note arrives, look at the last one or two values for this property and predict what usually came next; if that pattern was never seen, fall back to "what usually comes at all", and say how likely something new is.
- Connections used: time order, previous values of the same property (and optionally of the same tag), day.
- Data: sequences of ~12 per tag are very short; only order-0/order-1 contexts will have counts. Useful mainly for strongly periodic tags (bills, recurring meetings). Note that "nearest earlier bullet" (29%) already captures the order-1 "same as last time" effect partly.
- Abstaining: escape probability high -> do not fill.
- Cost: tiny tables; trivial.
- Fair test: replay in order only (sequence method).

### Gaps
- No evidence on personal-note value sequences; primary paper not retrieved.

---

## 12. Overall: where text still helps, ceilings, and how to test fairly

### Takeaway
Text methods have a hard ceiling near the 23% of values that are written, so the realistic roles are: exact extraction of amounts and dates (rule parsers, PBE), exact linking of written page names (string match restricted to candidate pages), weighting words and links as indirect cues (G²/PPMI or naive Bayes with "empty" as a class), and information-theory measures to decide per property whether to auto-fill, offer, or stay silent.

### Cited Findings
- Published few-shot text classification with simple non-neural methods is weak: 5-shot kNN with gzip or bag-of-words scores 0.14–0.64 across news/topic datasets and chance on short tweets. — [Opitz 2023](https://ar5iv.labs.arxiv.org/html/2307.15002)
- PBE extraction needs ~1.5–2.4 examples per field when data are consistently structured. — [FlashExtract](https://www.microsoft.com/en-us/research/publication/flashextract-framework-data-extraction-examples/); [Singh & Gulwani 2015](https://www.microsoft.com/en-us/research/publication/predicting-a-correct-program-in-programming-by-example/)
- Naive Bayes is the expected winner at small n among simple learners. — [Ng & Jordan](https://papers.nips.cc/paper/2001/hash/7b7a53e239400a13bd6be6c91c4f6c4e-Abstract.html)

### Inferences
- Testing protocol suggested for all methods: (1) replay in date order (predict each bullet from earlier ones; matches real use and online learning from presses); (2) 5-fold CV stratified by tag for batch methods (KRIMP, NB) as a second view; (3) report three numbers per method and per property: top-1 accuracy on filled values (vs 12% and 29%), accuracy including "empty", and the precision–coverage curve with the coverage at 90% precision; (4) with 118 test bullets, a 90%-precision subset of e.g. 20 bullets has a wide uncertainty (18/20 correct is consistent with a true rate well below 90%; a Wilson 95% lower bound is about 70%), so require enough covered cases, or pool by property type, before turning auto-fill on.
- Likely ranking of usefulness (inference, untested): rule parsers for numbers/dates and exact page-name linking (high precision, low coverage) > naive Bayes / G² with links and "empty" class (main ranked suggestions) > entropy/MI gating (decides where to fill) > KRIMP bundles, PPM, templates, PBE (niche) > NCD/gzip (no expected gain).
- Words as indirect cues: G²/NB counts let a word like "rent" or "dentist" point to an unwritten page value; this only works for values that repeat (head of the Zipf distribution), which Good-Turing's singleton share measures.

### Gaps
- No published system or benchmark predicts property values of short personal notes; all application claims here are inferences to be checked on the owner's notes.
