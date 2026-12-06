# Small open-weight LLMs (0.1B–4B) for background use on a Mac: model candidates (as of 6 December 2026)

Scope: tiny/small open-weight models for short note tasks (tagging, classifying, short completions, JSON output) run locally from an open-source Logseq plugin. Research done 6 December 2026. Vendor numbers are vendor-reported unless noted; benchmark setups differ between vendors, so compare across tables with care. Items dated 2024–2025 are marked **[older]**.

## 1. Newest and strongest models at each size tier (late 2026)

### Takeaway
The current small-model generation is **Qwen3.5 Small (0.8B / 2B / 4B, Mar 2026, Apache 2.0)**, **Gemma 4 E2B / E4B (Apr 2026, Apache 2.0)** and **Liquid LFM2.5 (350M and 1.2B, Jan–Mar 2026, LFM Open License)**. IBM Granite 4.0 Nano (Oct 2025), Ministral 3 3B (Dec 2025), SmolLM3 3B (2025), Phi-4-mini (2025) and Gemma 3 270M (Aug 2025) are older but still relevant. I found no newer *instruction-tuned* sub-4B release from Qwen, Google, Meta or Microsoft between May and early December 2026. The one late-2026 small release found, Ai2's Olmicro (30 Nov 2026), is base-only and aimed at research.

### Cited Findings

**Tier <0.5B**
- **LFM2.5-350M** (Liquid AI): released 31 March 2026 (page metadata). IFEval 76.96, IFBench 40.69, BFCLv3 44.11, BFCLv4 21.86, CaseReportBench data extraction 32.45. Aimed at "large-scale data processing and function calling at the edge" and agentic/tool pipelines; **not recommended for math, code, creative writing**. A collaboration with Distil Labs fine-tuned it on traces. — [Liquid AI blog: LFM2.5-350M](https://www.liquid.ai/blog/lfm2-5-350m-no-size-left-behind.md)
- **Gemma 3 270M** **[older, 14 Aug 2025]**: 270M params (~170M embedding + ~100M transformer), 256k-token vocabulary. Google built it to be **fine-tuned** for text classification, entity extraction, query routing, sentiment and unstructured-to-structured text. INT4 used 0.75% of a Pixel 9 Pro battery for 25 conversations. — [Google Developers Blog](https://developers.googleblog.com/en/introducing-gemma-3-270m/)
- Gemma 3 270M IT: 32K context, **Gemma Terms of Use** license (not Apache), IFEval 51.2, HellaSwag 37.7, PIQA 66.2, BBH 26.7. — [HF model card google/gemma-3-270m-it](https://huggingface.co/google/gemma-3-270m-it)
- **Granite 4.0 Nano 350M** **[older, Oct 2025]**: comes as a hybrid-SSM version (H-350M) and a plain transformer version (for llama.cpp etc.), base + instruct, Apache 2.0. — [HF blog: Granite 4.0 Nano](https://huggingface.co/blog/ibm-granite/granite-4-nano); [SiliconANGLE, 29 Oct 2025](https://siliconangle.com/?p=718655)
- **Olmicro** (Ai2, 30 Nov 2026): five base models (275M, 450M, 810M, 1.4B, 2.7B), 64K context, **no instruct checkpoints**. The 2.7B scores OlmoBaseEval 56.5, against SmolLM3 3B at 56.7. — [Ai2 blog](https://allenai.org/blog/olmicro)

**Tier ~1B**
- **Qwen3.5-0.8B** (2 or 3 March 2026, Apache 2.0, 262K context, 201 languages). Non-thinking: IFEval 52.1, MMLU-Pro 29.7, MMMLU 34.1. Thinking: IFEval 44.0, IFBench 21.0, BFCL-V4 25.3. — [HF Qwen3.5-2B card (lists 0.8B column)](https://huggingface.co/Qwen/Qwen3.5-2B); [Artificial Analysis, 5 Mar 2026](https://artificialanalysis.ai/articles/qwen3-5-small-models)
- **LFM2.5-1.2B-Instruct** (released 20 Jan 2026 per OpenRouter's model id). Liquid's table:

| Benchmark | LFM2.5-1.2B | Qwen3-1.7B | Granite 4.0-1B | Llama 3.2 1B | Gemma 3 1B |
|---|---|---|---|---|---|
| IFEval | **86.23** | 73.68 | 79.61 | 52.37 | 63.25 |
| IFBench | **47.33** | 21.33 | 21.00 | 15.93 | 20.47 |
| Multi-IF | **60.98** | 56.48 | 43.65 | 30.16 | 44.31 |
| BFCLv3 | 49.12 | 46.30 | **52.43** | 21.44 | 16.64 |
| MMLU-Pro | 44.35 | 42.91 | 33.53 | 20.80 | 14.04 |

  32K context; 8 languages (EN, AR, ZH, FR, DE, JA, KO, ES); recommended for "agentic tasks, data extraction, and RAG", not for knowledge-heavy work or coding; an official GGUF exists. — [HF LiquidAI/LFM2.5-1.2B-Instruct](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct); [OpenRouter lfm-2.5-1.2b-instruct-20260120](https://openrouter.ai/liquid/lfm-2.5-1.2b-instruct-20260120)
- Liquid's docs mark LFM2-1.2B as deprecated and point to LFM2.5-1.2B-Instruct. A LFM2.5-1.2B-Thinking variant also exists. — [Liquid docs: models](https://docs.liquid.ai/lfm/key-concepts/models)
- **Granite 4.0 (H-)1B** **[older, Oct 2025]**: IBM reports IFEval 78.5 vs Qwen3-1.7B 73.1 and Gemma 3 1B 59.3. Apache 2.0. — [SiliconANGLE](https://siliconangle.com/?p=718655); [HF ibm-granite/granite-4.0-h-1b](https://huggingface.co/ibm-granite/granite-4.0-h-1b)
- **Llama 3.2 1B** **[older, 2024]**: IFEval 52.37 and BFCLv3 21.44 in Liquid's comparison above. Current roundups describe Llama 3.2 as a 2024 release that newer models have overtaken. — [promptquorum (updated 18 Oct 2026)](https://www.promptquorum.com/local-llms/small-local-llm-models)

**Tier ~2B**
- **Qwen3.5-2B** (Mar 2026, Apache 2.0, 262K context, 201 languages, thinking + non-thinking; **non-thinking is the default** for this size). Non-thinking: IFEval 61.2, MMLU-Pro 55.3, MMMLU 56.9. Thinking: IFEval 78.6, IFBench 41.3, MultiChallenge 33.7, BFCL-V4 43.6, TAU2 48.8. The card warns that **the 2B is "more prone to thinking loops"**. — [HF Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B)
- **Gemma 4 E2B** (launched 2 April 2026, Apache 2.0): 2.3B effective params (5.1B with per-layer embeddings), 128K context, text + image + audio input, "native function-calling support", native `system` role, 140+ pretraining languages (35+ out of the box). MMLU-Pro 60.0, MMMLU 67.4, GPQA-D 43.4, Tau2 24.5, BBEH 21.9. **No IFEval number published.** — [Gemma 4 model card](https://gemma.ai/models/gemma-4/model-card/); [Google blog: Gemma 4](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/)

**Tier ~3–4B**
- **Qwen3.5-4B** (Mar 2026, Apache 2.0, 262K native context, extendable to ~1M with YaRN). The card's single column gives IFEval 89.8, IFBench 59.2, MMLU-Pro 79.1, MMLU-Redux 88.8, BFCL-V4 50.3, TAU2 79.9, MMMLU 76.1, MultiChallenge 49.0. The card does not say which mode these come from; they are probably **thinking-mode** figures (my inference: the 2B's thinking scores are similarly far above its non-thinking ones). Thinking is **on by default** for the 4B and is switched off with `enable_thinking: False`; `/nothink` soft switches are not supported. Recommended non-thinking sampling: temp 0.7, top_p 0.8, top_k 20, presence_penalty 1.5. — [HF Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)
- Artificial Analysis Intelligence Index (reasoning variants): Qwen3.5 4B = 27, 2B = 16, 0.8B = 9. — [Artificial Analysis](https://artificialanalysis.ai/articles/qwen3-5-small-models)
- **Gemma 4 E4B** (Apr 2026, Apache 2.0): 4.5B effective (8B with embeddings), 128K context, multimodal + audio. MMLU-Pro 69.4, MMMLU 76.6, GPQA-D 58.6, Tau2 42.2, LiveCodeBench v6 52.0. — [Gemma 4 model card](https://gemma.ai/models/gemma-4/model-card/)
- **Ministral 3 3B Instruct 2512** **[older, 4 Dec 2025]**: Apache 2.0, 256K context. Instruct card reports roughly Arena Hard 0.305, WildBench 56.8, MATH 0.830, MT-Bench 7.83 (the column mapping is my reading of a snippet). — [Mistral docs](https://docs.mistral.ai/models/ministral-3-3b); [HF card](https://huggingface.co/mistralai/Ministral-3-3B-Instruct-2512-BF16); [llm-stats](https://llm-stats.com/models/ministral-3-3b-instruct-2512)
- **SmolLM3-3B** **[older, 2025]**: Apache 2.0, 11T training tokens, 64K native context (128K with YaRN), 6 native languages (EN, FR, ES, DE, IT, PT). IFEval 76.7 in non-reasoning mode and 71.2 in thinking mode. Fully open recipe. — [HF SmolLM3-3B](https://huggingface.co/HuggingFaceTB/SmolLM3-3B); [HF blog](https://www.huggingface.co/blog/smollm3)
- **Phi-4-mini-instruct (3.8B)** **[older, 2025]**: MIT, 128K context. Post-training targeted instruction following and function calling. MMLU 67.3, MMLU-Pro 52.8, GPQA-D 25.2 (as quoted by promptquorum). NVIDIA warns it "could sometimes hallucinate function names". — [HF Phi-4-mini-instruct README](https://huggingface.co/microsoft/Phi-4-mini-instruct/blob/main/README.md); [NVIDIA model card](https://build.nvidia.com/microsoft/phi-4-mini-instruct/modelcard); [promptquorum](https://www.promptquorum.com/local-llms/small-local-llm-models)
- 2026 roundups mostly rank Qwen3.5 4B first among sub-4B models, with Gemma 4 E4B, Phi-4-mini and Llama 3.2 3B as alternatives. — [Ertas AI](https://www.ertas.ai/best/best-small-llm-for-local-deployment); [promptquorum](https://www.promptquorum.com/local-llms/small-local-llm-models)

**Quantized download sizes (Ollama, roughly Q4; promptquorum, updated 18 Oct 2026)**
- Qwen3.5 0.8B 1.2–1.3 GB; Qwen3.5 2B 2.7–3.1 GB; Qwen3.5 4B 3.3–4.0 GB; Phi-4-mini 2.5 GB; Gemma 4 E2B 4.6–7.5 GB; Gemma 4 E4B 6.6–9.5 GB (12–16 GB RAM suggested for comfortable use). — [promptquorum](https://www.promptquorum.com/local-llms/small-local-llm-models)
- Alibaba/press: at 4-bit the 4B needs ~3 GB and the 2B and 0.8B under 2 GB. These figures conflict with the Ollama ranges above, probably because the Ollama builds bundle the vision encoder or use a different quantization. — [Artificial Analysis](https://artificialanalysis.ai/articles/qwen3-5-small-models); [promptquorum](https://www.promptquorum.com/local-llms/small-local-llm-models)

**Other late-2026 releases checked (none relevant)**
- November 2026 open releases under 5B were speech/audio models (Inworld 64M voice isolation, Haru-4B speech-to-speech) and Cloudflare's Clairic extraction models (parameter count not given). Inkling 2 Mini (Thinking Machines, 20 Nov) has 26.4B total / 5.4B active parameters and needs at least 32 GB. — [ThursdAI Nov 2026](https://thursdai.news/releases/2026-11)
- The Qwen3.6 releases (April 2026) are 27B dense and 35B-A3B MoE; Qwen 3.7 Max (May 2026) is a flagship model. No small Qwen3.6/3.7 model found. — [NYU RITS on Qwen3.6-27B](https://rits.shanghai.nyu.edu/ai/qwen3-6-27b-a-dense-27b-model-that-beats-a-397b-moe-on-coding); [Gigazine](https://gigazine.net/gsc_news/en/20260417-qwen36-35b-a3b)

### Inferences
- **Best picks per tier for note tagging/classification:** <0.5B → LFM2.5-350M (IFEval 77 is far above Gemma 3 270M's 51, but the license has conditions, see section 4). For a fine-tune-only path → Gemma 3 270M. ~1B → LFM2.5-1.2B-Instruct (strongest instruction following) or Granite 4.0 1B (Apache, best BFCL). ~2B → Qwen3.5-2B in non-thinking mode, or Gemma 4 E2B if its larger download is acceptable. ~3–4B → Qwen3.5-4B with thinking off; Gemma 4 E4B, Ministral 3 3B and SmolLM3 are Apache alternatives.
- For background use, thinking mode should be off. Qwen's 2B loop warning and the 4B's thinking-by-default make the plugin's explicit `enable_thinking: false` (or the Ollama equivalent) important.
- Gemma 4 "E" models are cheap to compute but not small on disk or in RAM (5.1B and 8B with embeddings, plus audio/vision). On a 8 GB Mac they are heavier background residents than Qwen3.5 2B/4B.

### Gaps
- No vendor IFEval for Gemma 4 E2B/E4B, Ministral 3 3B, or Granite 350M was found. Phi-4-mini's IFEval was not retrieved.
- Whether Qwen3.5-4B's 89.8 IFEval is thinking or non-thinking is not labelled on the card.
- No independent (non-vendor) head-to-head benchmark of these models on short tagging/classification tasks was found. The Open LLM Leaderboard was not consulted (it was retired in 2025 per my background knowledge; unverified here).
- The release date of the LFM2.5-1.2B family is taken from an OpenRouter model id, not a Liquid announcement.

## 2. Instruction-following and structured-output scores relevant to tagging/classification and short completions

### Takeaway
On instruction following, LFM2.5-1.2B (IFEval 86, IFBench 47) and Qwen3.5-4B (IFEval ~90, IFBench 59, mode unlabelled) lead their tiers. In non-thinking mode the Qwen3.5 0.8B/2B are much weaker (IFEval 52/61). Granite 4.0 1B and LFM2.5 lead the ~1B tier on function calling (BFCLv3 ~52/49). I found no published JSON-schema-adherence benchmarks for these models; structured output in practice relies on grammar-constrained decoding in the runtime.

### Cited Findings
- IFEval by tier (vendor numbers): Gemma 3 270M 51.2; LFM2.5-350M 76.96; Qwen3.5-0.8B 52.1 (non-thinking); Llama 3.2 1B 52.37; Gemma 3 1B 63.25; Qwen3-1.7B 73.68; Granite 4.0-1B 79.61; LFM2.5-1.2B 86.23; Qwen3.5-2B 61.2 non-thinking / 78.6 thinking; SmolLM3-3B 76.7 non-reasoning; Qwen3.5-4B 89.8 (mode unlabelled). — [Gemma 270M card](https://huggingface.co/google/gemma-3-270m-it); [Liquid 350M blog](https://www.liquid.ai/blog/lfm2-5-350m-no-size-left-behind.md); [LFM2.5-1.2B card](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct); [Qwen3.5-2B card](https://huggingface.co/Qwen/Qwen3.5-2B); [SmolLM3 card](https://huggingface.co/HuggingFaceTB/SmolLM3-3B); [Qwen3.5-4B card](https://huggingface.co/Qwen/Qwen3.5-4B)
- IFBench (harder, newer instruction set): LFM2.5-350M 40.69; LFM2.5-1.2B 47.33; Qwen3-1.7B 21.33; Granite 4.0-1B 21.00; Qwen3.5-0.8B 21.0 and Qwen3.5-2B 41.3 (thinking); Qwen3.5-4B 59.2. — same sources
- Function calling: BFCLv3 LFM2.5-350M 44.11, LFM2.5-1.2B 49.12, Granite 4.0-1B 52.43, Llama 3.2 1B 21.44, Gemma 3 1B 16.64. BFCL-V4: Qwen3.5-0.8B 25.3, 2B 43.6, 4B 50.3, LFM2.5-350M 21.86. — same sources
- IBM says the Granite 4.0 Nano models beat similarly sized rivals on IFEval and BFCLv3. — [HF blog: Granite 4.0 Nano](https://huggingface.co/blog/ibm-granite/granite-4-nano)
- Data extraction: LFM2.5-350M scores 32.45 on CaseReportBench. — [Liquid blog](https://www.liquid.ai/blog/lfm2-5-350m-no-size-left-behind.md)
- One hardware guide says sub-4B models handle routing and classification well but lag on reasoning-heavy tasks. — [SpecPicks](https://specpicks.com/reviews/best-hardware-small-language-models-under-4b-2026)

### Inferences
- For short tagging/classification with a fixed label list, ~77–86 IFEval-class models (LFM2.5 350M/1.2B, Granite 1B, Qwen3.5-4B) should be adequate when outputs are constrained by a grammar or JSON schema. The Qwen3.5 0.8B/2B in non-thinking mode (IFEval 52/61) are riskier without constraints.
- Vendor IFEval numbers are not directly comparable (Liquid ran its own evals for its competitors). A small in-house eval on real Logseq blocks would settle the choice better than leaderboard numbers.

### Gaps
- No JSON-mode or schema-adherence benchmark (e.g., JSONSchemaBench) results found for any of these 2026 models.
- No classification-specific benchmark (e.g., zero-shot topic tagging) found for these models.

## 3. Reliable JSON/tool-call output, and cheap fine-tuning

### Takeaway
Native function calling is documented for Qwen3.5 (all sizes), Gemma 4 E2B/E4B, LFM2.5, Granite 4.0 Nano, and Phi-4-mini. The models built expressly for cheap task-specific fine-tuning are Gemma 3 270M (classification/extraction) and LFM2.5-350M (trace fine-tuning with Distil Labs). Granite Nano ships transformer variants specifically so that llama.cpp/PEFT tooling works.

### Cited Findings
- Qwen3.5-2B "excels at tool calling". Tool use runs in SGLang/vLLM with the `qwen3_coder` parser, and Qwen-Agent is recommended. — [HF Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B)
- Gemma 4: "native function-calling support", "native support for structured tool use", native system role. — [Gemma 4 model card](https://gemma.ai/models/gemma-4/model-card/)
- LFM2.5-1.2B is recommended for agentic tasks and data extraction. LFM2.5-350M targets "function calling at the edge" and structured outputs, and was fine-tuned on traces for multi-turn smart-home, banking and terminal workflows. — [LFM2.5-1.2B card](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct); [Liquid blog](https://www.liquid.ai/blog/lfm2-5-350m-no-size-left-behind.md)
- Granite 4.0 Nano has transformer (non-hybrid) variants for runtimes without hybrid-SSM support, "e.g. llama.cpp, PEFT", and base checkpoints are released for fine-tuning. — [HF blog: Granite 4.0 Nano](https://huggingface.co/blog/ibm-granite/granite-4-nano)
- Gemma 3 270M is positioned for fine-tuning on classification, entity extraction, query routing and unstructured-to-structured tasks; its 256k vocabulary helps domain/language specialisation. — [Google Developers Blog](https://developers.googleblog.com/en/introducing-gemma-3-270m/)
- Phi-4-mini documents a tool-enabled function-calling format, but may hallucinate function names or URLs. — [HF README](https://huggingface.co/microsoft/Phi-4-mini-instruct/blob/main/README.md); [NVIDIA](https://build.nvidia.com/microsoft/phi-4-mini-instruct/modelcard)
- Qwen3.5 base checkpoints were released alongside the instruct models (useful for fine-tuning). — [Artificial Analysis](https://artificialanalysis.ai/articles/qwen3-5-small-models)

### Inferences
- For a plugin, JSON reliability is best secured at the runtime level (grammar/JSON-schema-constrained sampling, as Ollama and llama.cpp offer), rather than by trusting any sub-4B model's free-form JSON.
- A fine-tuned 270M–350M model per task (e.g., a "tag suggester") is a realistic option for a tiny always-on background model, at the cost of shipping or hosting a custom GGUF.

### Gaps
- No measured JSON-validity rates found for any of these models.
- Fine-tuning cost or time figures (e.g., minutes on a Mac with MLX/Unsloth) were not retrieved.

## 4. Licenses for use from an open-source plugin

### Takeaway
Apache 2.0 covers Qwen3.5 (0.8B/2B/4B), Gemma 4 (E2B/E4B; a change from Gemma 3's custom terms), Granite 4.0 Nano, Ministral 3 3B and SmolLM3. Phi-4-mini is MIT. Licenses with conditions: Gemma 3 270M (Gemma Terms of Use, gated on HF), LFM2.5 (LFM Open License v1.0) and Llama 3.2 (Llama Community License).

### Cited Findings
- Qwen3.5 small models: Apache 2.0. — [HF Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B); [HF Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B)
- Gemma 4: "commercially permissive Apache 2.0 license". — [Google blog](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/); [model card](https://gemma.ai/models/gemma-4/model-card/)
- Gemma 3 270M: license "gemma"; access requires accepting Google's usage license on HF. — [HF card](https://huggingface.co/google/gemma-3-270m-it)
- Granite 4.0 Nano: Apache 2.0. — [HF blog](https://huggingface.co/blog/ibm-granite/granite-4-nano)
- Ministral 3 3B: Apache 2.0. — [Mistral docs](https://docs.mistral.ai/models/ministral-3-3b)
- SmolLM3: Apache 2.0. — [HF](https://huggingface.co/HuggingFaceTB/SmolLM3-3B)
- Phi-4-mini: MIT on HF; NVIDIA's hosted copy falls under its own community license. — [NVIDIA](https://build.nvidia.com/microsoft/phi-4-mini-instruct/modelcard)
- LFM2.5-1.2B: "LFM Open License" (lfm1.0); the card does not spell out its terms. — [HF card](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct)

### Inferences
- A plugin that only *calls* a user-installed model (e.g., via Ollama) does not redistribute weights, so the license matters mostly for commercial users and for bundling or auto-downloading. Apache/MIT models (Qwen3.5, Gemma 4, Granite, Ministral, SmolLM3, Phi-4-mini) are the safe defaults to recommend or auto-pull.

### Gaps
- The LFM Open License v1.0 terms were not verified here. My background knowledge says it is free for commercial use below a ~US$10M annual revenue threshold, but this is unconfirmed; check liquid.ai before recommending.
- The Llama 3.2 license details and Llama 3.2 3B benchmark numbers were not re-fetched for this note.
- The Olmicro license was not stated on its announcement page.
