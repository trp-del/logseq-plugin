# How well small local models fit note-taking tasks (December 2026)

Scope: tag and page suggestion, inline autocomplete, titles, summaries, property extraction and link suggestions, running locally on a Mac. Researched 6 December 2026. Many sources date from 2025. They are marked where they are older or unverified. About 17 tool calls were used, so coverage is broad but not exhaustive.

## Q1. Is a small embedding model plus similarity against existing tags better or faster than a generative LLM for tag suggestion?

### Takeaway
For choosing from a fixed list of existing tags or pages, the evidence favours embeddings: a sub-100M to 600M embedding model is faster, cheaper and better calibrated. Its scores can also serve as a confidence threshold. A generative LLM adds value mainly when new tags must be invented, or as a reranker over a shortlist that embeddings retrieve. No head-to-head study on personal notes was found.

### Cited Findings
- Thumbtack study, "Beyond the Hype: Embeddings vs. Prompting for Multiclass Classification Tasks" (arXiv 2504.04277, v3 Nov 2025). Embedding-based softmax classifiers scored 49.5% higher accuracy than prompting state-of-the-art LLMs. They were about 81x faster on text and up to about 10x cheaper. Their probabilities were well calibrated and used as confidence signals in production, while the LLM prompting scores were "largely uninformative". A/B tests confirmed the offline results. Caveat: it is a trained classifier on embeddings, not zero-shot cosine similarity, and the LLMs are not named. — [arXiv 2504.04277](https://arxiv.org/abs/2504.04277)
- LLM4Tag (2025) notes that small embedding models such as BGE and GTE are used in tagging systems but can struggle with complex content. Its pipeline first narrows a large tag repository to a candidate set and then lets an LLM choose: retrieve, then generate. — [arXiv 2502.13481](https://arxiv.org/html/2502.13481v1)
- TagRouter maps LLM-generated free tags onto a fixed tag set by embedding cosine similarity. This is a practical way to normalise small-model output onto existing tags. — [arXiv 2506.12473](https://arxiv.org/pdf/2506.12473)
- EmbeddingGemma 300M (Google, 4 Sep 2025). 308M parameters (about 100M model plus 200M embedding parameters). Matryoshka output at 768, 512, 256 or 128 dimensions. Context of 2K tokens, more than 100 languages, under 200 MB RAM with QAT. Under 15 ms per embedding for 256 tokens on EdgeTPU. Google calls it the highest-ranking open multilingual embedding model under 500M on MTEB. — [Google Developers Blog](https://developers.googleblog.com/en/introducing-embeddinggemma/)
- EmbeddingGemma MTEB scores, mean over tasks: Multilingual v2 is 61.15 at 768d, 60.71 at 512d, 59.68 at 256d and 58.23 at 128d. English v2 is 69.67 at 768d and 68.37 at 256d. The Q4_0 QAT checkpoint keeps 60.62 multilingual and 69.31 English. It has a dedicated prompt prefix, `task: classification | query: {content}`, and a document format, `title: {title|"none"} | text: {content}`. It does not support float16 activations; use fp32 or bf16. — [HF model card](https://huggingface.co/google/embeddinggemma-300m)
- Qwen3-Embedding-0.6B (paper dated June 2025). 28 layers, 32K context, MRL output from 32 to 1024 dimensions, instruction-aware (an instruction on the query adds 1–5%). MTEB Multilingual 64.33 and English v2 70.70, against 63.22 and 65.53 for multilingual-e5-large-instruct. It is about twice the size of EmbeddingGemma. — [HF model card](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B)
- bge-micro-v2, a very small option: the ONNX file is 69 MB, or 17.4 MB quantised. It runs in transformers.js. — [HF SmartComponents/bge-micro-v2](https://huggingface.co/SmartComponents/bge-micro-v2/tree/main/onnx). Other transformers.js projects default to Xenova/bge-small-en-v1.5 or Xenova/all-MiniLM-L6-v2. — [Xenova/bge-small-en-v1.5](https://huggingface.co/Xenova/bge-small-en-v1.5)
- Obsidian Smart Connections, the most popular embedding-based plugin, ships "a local embedding model that just works". It is "private and offline by default", needs no API key and works on mobile. It suggests related notes, and you drag one in to create a link. The Pro tier adds inline connections while you write. The README does not name the default model; the community commonly says it is bge-micro-v2 or a similar tiny model, but this was not verified. — [GitHub README](https://github.com/brianpetro/obsidian-smart-connections)
- A 2024 survey reports diminishing returns from larger embedding models on similarity and classification tasks, and finds that small encoders remain the default for retrieval because of speed. — [arXiv 2409.06857](https://arxiv.org/pdf/2409.06857)

### Inferences
- A good default for suggesting tags or pages from an existing list in Logseq: embed each tag or page with its title plus a short description or sample blocks, cache the vectors, embed the block, rank by cosine similarity, and show the top 3–5 above a threshold. With EmbeddingGemma or a MiniLM- or bge-small-class model this should take tens of milliseconds per block on a Mac, judging from the EdgeTPU figure and model sizes (not measured on a Mac).
- Similarity scores give a natural "only suggest when sure" threshold, which suits quiet, low-interruption UX. LLM output gives no such signal (Thumbtack's calibration finding).
- A hybrid design can add an optional small LLM that reranks or picks among the top 10 embedding candidates, using constrained output (an enum or grammar), only when similarity is ambiguous.
- Tag names alone embed poorly. Representing each tag by the centroid of blocks already carrying it, which amounts to a nearest-centroid classifier, is likely better than embedding the bare tag string. This is my inference; it was not directly benchmarked in these sources.

### Gaps
- No measured EmbeddingGemma, MiniLM or Qwen3-Embedding latency on Apple Silicon or in transformers.js/WebGPU inside Electron was found.
- No head-to-head benchmark on personal-note tagging (embeddings against a 1–3B LLM) was found.
- The MTEB leaderboard was not checked directly for late-2026 entries; newer small embedders may exist.

## Q2. What is the minimum generative model size for acceptable inline autocomplete and constrained tagging?

### Takeaway
For prose autocomplete, a base (not instruct) model of about 0.5–1.5B is the practical floor. Users report Qwen3 0.6B Base works well, while instruct models "respond" to the text instead of continuing it. Model family matters more than size. Evidence on 1B–3B models for tagging is anecdotal. Plugins that use LLMs for tags mostly assume 7B–12B models via Ollama.

### Cited Findings
- A developer's prose autocomplete in note apps (January 2026) used Qwen 0.6B base served by LM Studio, which "works well". Instruct models "tended to 'respond' to the text rather than 'autocomplete'" despite prompting. Liquid AI's 1.2B base did "much worse" than Qwen 0.6B. It works well in note apps with enough context but is poor for short text. The author plans to fine-tune a 0.6–1.2B model on their own writing. No latency numbers were given. — [Systemwide Autocomplete, Substack](https://drgore.substack.com/p/systemwide-autocomplete)
- A Hacker News commenter suggested Qwen 0.6B Base for completion fine-tuning, because base models are what you want for text completion. — [Ask HN thread](https://hn.svelte.dev/item/45050732)
- A 350M typeahead model (a Granite base fine-tuned for roleplay ghost text) reports that base-model suggestions are fluent but off-topic, which is the argument for fine-tuning. — [HF orb-human-typeahead-350m](https://huggingface.co/chartreuse-verte/orb-human-typeahead-350m-v1)
- A Reddit-mirrored project runs hybrid autocomplete on Gemma 4 E2B at about 50 ms and asked for a smaller base model that beats it. This is a secondary mirror and was not verified. — [prismix mirror of r/LocalLLaMA](https://prismix.dev/news/7404bf73aa5a)
- In code FIM (SynConfRoute, Huawei Canada and Queen's, May 2026), the authors advise practitioners to "prioritize model family over parameter count". Qwen2.5-Coder-3B (Q4_K_M) beat models 2–3x its size. The 1.5B scored near zero on the harder SAFIM block tasks, though it is fine on easy infilling. — [arXiv 2605.04894](https://arxiv.org/pdf/2605.04894)
- Obsidian LLM tagging plugins (AI Tagger, AI Tagger Universe, LLM Auto Tagger, Smart Tagger AI) default to Ollama or OpenAI-compatible endpoints. They offer modes for "predefined tags" (choose from vault tags), "generate new" and "hybrid". AI Tagger Universe enforces kebab-case tags of 1–3 words, strips malformed output and suggests temperature 0 for repeatable output. None of the listings recommend a model size. — [AI Tagger Universe](https://community.obsidian.md/plugins/ai-tagger-universe); [Obsidian plugin search listings](https://community.obsidian.md/plugins/llm-auto-tagger)
- One Obsidian autocomplete plugin's documentation advises using an Ollama model bigger than 8B and recommends gemma3:12b. Setup guides for Obsidian Copilot suggest Qwen2.5 7B Q4 (8 GB VRAM) for chat and nomic-embed-text for embeddings. These are search-result summaries of guides; the pages were not fetched individually. — [Copilot Auto Completion Plus](https://community.obsidian.md/plugins/copilot-auto-completion-plus); [insiderllm guide](https://insiderllm.com/guides/obsidian-local-llm-guide/)
- Plugins with ghost-text autocomplete and Ollama support include Companion, Copilot Auto Completion (Plus), MarkPilot and Inscribe. MarkPilot still names llama2, which is outdated. — [Companion](https://github.com/rizerphe/obsidian-companion); [MarkPilot](https://github.com/taichimaeda/markpilot)
- Obsidian Copilot (logancyang) is now chat and agent focused. Its README mentions no inline autocomplete or auto-tagging. Local models go through BYOK or OpenAI-compatible providers. — [GitHub](https://github.com/logancyang/obsidian-copilot)
- Logseq's ollama-logseq offers block and page summarisation, flashcards, subtask division, "expand block", custom prompts and per-block model selection (`ollama-generate-model::`). It has no tagging and no default model recommendation; the README's example is deepseek-llm:7b-chat, which is old. — [GitHub omagdy7/ollama-logseq](https://github.com/omagdy7/ollama-logseq)

### Inferences
- Autocomplete: use a base model of 0.5–1.5B (Qwen3 0.6B or 1.7B Base, Gemma 3 1B pt) with raw completion, no chat template, and short output (one sentence; stop at newline or punctuation). A 3B model is the quality step up if latency allows.
- Tagging with a generative model: the community default is 7B or more. Constrained decoding (a JSON schema or grammar restricted to the tag list) plus a shortlist from embeddings would likely make 1–3B usable. That is an inference, with no direct benchmark found.
- Titles, one-line summaries and property extraction are generative, so embeddings cannot do them. These are tasks where a 1–4B instruct model or a fine-tuned 270M–1B model fits.

### Gaps
- No systematic user reports comparing 0.5B, 1B and 3B models on note tagging quality were found.
- logseq-plugin-gpt3-openai and Obsidian Text Generator were not examined in detail because of the research budget.
- No measured Mac latencies for Qwen3 0.6B/1.7B under Ollama, llama.cpp or MLX were collected.

## Q3. What latency budget makes autocomplete feel instant, and what techniques help?

### Takeaway
Production inline completion targets under 200 ms. About 100 ms reads as "instant" and about 400 ms starts to hurt. Small quantised models of 1.5–3B can meet 200 ms on a good accelerator. Short outputs, base or FIM models, Q4_K_M (q8_0 below 3B) and reuse of the prompt prefix or KV cache are the main levers.

### Cited Findings
- "Production code completion systems target sub-200 ms latency for synchronous inline suggestions." On one 80 GB workstation accelerator, median times were 0.15 s for Qwen2.5-Coder-3B (Q4_K_M), 0.16 s for 1.5B and 0.19 s for 7B. 11 of 23 small and mid models met 200 ms. The quantised 3B needs about 2 GB. Q4_K_M kept full fp16 quality for 3B (64.7% vs 64.4%), while Q2_K was catastrophic (0%). Models below 3B should use q8_0. Hardware is far stronger than a Mac laptop. — [arXiv 2605.04894](https://arxiv.org/pdf/2605.04894)
- Alibaba's Qoder team cites about 100 ms as the "instant" boundary and about 400 ms as where productivity drops. This is a vendor blog, seen as a search summary only. — [Alibaba Cloud blog](https://www.alibabacloud.com/blog/qoder-next-performance-optimization-achieving-millisecond-level-code-completion_602787)
- Local autocomplete guides call Qwen2.5-Coder 1.5B base the default, treat 0.5B as a last resort for weak laptops, and say to use `-base` tags for FIM because instruct builds degrade FIM. This is a secondary source with no measurements. — [localaimaster](https://localaimaster.com/blog/best-local-autocomplete-models)
- One developer runs a 1.5B model for tab completion and a 7B for chat, and finds the small model "feels instant enough to leave on". — [dev.to](https://dev.to/pavelespitia/run-qwen-coder-deepseek-locally-the-2026-free-ai-pair-programmer-setup-jo4)
- Few-shot examples helped weak models but hurt the best 3B model, which dropped from 64.7% to 56.8% because it copied the examples. Keep autocomplete prompts zero-shot and short. — [arXiv 2605.04894](https://arxiv.org/pdf/2605.04894)

### Inferences
- For Logseq ghost text: debounce about 150–300 ms after typing stops, cap output at about 16–24 tokens, stop at sentence end, and cancel in-flight requests on keystroke. Keep a stable prompt prefix (page title plus parent blocks) so llama.cpp or Ollama prompt caching reuses the KV cache. On Apple Silicon, time-to-first-token for a 0.6–1.5B model should be well under 200 ms, but this was not measured here.
- Embedding lookups (Q1) easily fit any budget, so tag suggestions can show live; generative tasks can run on demand.

### Gaps
- No Apple Silicon (M1–M4) time-to-first-token or tokens-per-second figures for 0.5–3B models in Ollama or MLX were collected.
- No human-factors study specific to prose ghost text was found; the thresholds come from code completion.

## Q4. What results are reported for fine-tuning tiny models (e.g. Gemma 3 270M) for classification or tagging?

### Takeaway
Fine-tuned tiny models do work for narrow tasks, but on plain classification a 270M generative model does not clearly beat a fine-tuned encoder (ModernBERT) or Gemma 3 1B. Its biggest reported gain is output-format reliability (valid JSON). Fine-tuned 1B-class models can match 70B models on narrow, data-rich classification.

### Cited Findings
- Gemma 3 270M (Google, 14 Aug 2025): about 170M embedding parameters plus 100M transformer parameters, and a 256k vocabulary. INT4 QAT checkpoints are available. On a Pixel 9 Pro, 25 conversations used 0.75% of the battery. It is positioned for fine-tuned classification, entity extraction, query routing and structured extraction. Google's own showcase fine-tune is Gemma 3 4B (SK Telecom content moderation), not 270M. No 270M accuracy numbers were given. — [Google Developers Blog](https://developers.googleblog.com/en/introducing-gemma-3-270m/)
- A financial sentiment fine-tune (Medium, Sep 2025) found Gemma 3 270M at F1 0.833 and accuracy 0.834, Gemma 3 1B at F1 0.85 and accuracy 0.853, and ModernBERT at F1 0.864 and accuracy 0.867. It ran on a MacBook Pro and an RTX 3090. This is a single blog post. — [Medium](https://medium.com/p/1fbeb3b41846)
- A Gemma 3 270M JSON-extractor fine-tune raised valid JSON from 23% (base) to 90% on a 100-example held-out set. This is self-reported with a small sample. — [HF tarif2108/gemma-3-270m-json-extractor](https://huggingface.co/tarif2108/gemma-3-270m-json-extractor)
- FoodExtract (a Gemma 3 270M fine-tune for food-item extraction) was evaluated only by human side-by-side review. — [HF mrdbourke/FoodExtract](https://huggingface.co/mrdbourke/FoodExtract-gemma-3-270m-fine-tune-v1)
- A LoRA-tuned LLaMA 1B reached mean accuracy 0.86 on emotional-safety classification, against 0.835 for 70B, in under 2 GB of VRAM. — [arXiv 2509.04512](https://arxiv.org/pdf/2509.04512)
- In orq.ai's study, DistilBERT (66M) reached 92.43% and fine-tuned Qwen3-14B 93.4%, with diminishing returns past 4B. A 2024 paper finds that fine-tuned small models still beat zero-shot generative LLMs at text classification. — [orq.ai](https://orq.ai/blog/can-a-14b-model-match-a-100b-model-we-fine-tuned-8-models-to-find-out); [arXiv 2406.08660](https://arxiv.org/pdf/2406.08660)

### Inferences
- For one user's own tags, collecting training data per user and fine-tuning is heavy for a plugin. A per-user classifier (logistic regression or nearest-centroid) on frozen embeddings, retrained in milliseconds from blocks the user already tagged, gets most of the fine-tuning benefit with no GPU. This matches Thumbtack's embeddings-plus-softmax result.
- A fine-tuned 270M model makes more sense for a fixed, generic generative task such as title or property extraction to JSON, shipped once with the plugin. Even then, Gemma 3 1B or a 1–4B instruct model with grammar-constrained output is the simpler start.

### Gaps
- No 2026 benchmark of fine-tuned Gemma 3 270M (or newer tiny models such as Gemma 4 small variants) on tagging was found.
- No public report was found of anyone fine-tuning a tiny model for Logseq or Obsidian tagging.
