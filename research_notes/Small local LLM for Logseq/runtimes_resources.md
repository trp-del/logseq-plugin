# Runtimes for small local LLMs on Apple Silicon and their resource cost (as of December 2026)

Scope: ways a Logseq plugin (JavaScript in an Electron webview, can call `http://localhost` or run WASM/WebGPU in-process) can use a 0.5B–4B model on an Apple Silicon Mac. Covers Ollama, LM Studio, llama.cpp `llama-server`, MLX / mlx-lm / oMLX, Apple Foundation Models (plus bridges such as apfel and apple-on-device-openai), WebLLM and transformers.js. Research done 6 Dec 2026 with about 20 searches and fetches. Many "benchmark" sites in search results are SEO content with no stated method; they are flagged where used.

## 1. Measured RAM, tokens/sec (prefill and decode) and TTFT for 0.5B–4B Q4 models on M1–M4

### Takeaway
Small models at 4-bit are cheap and fast on any Apple Silicon Mac. A 0.6B–1B model needs about 1–1.3 GB peak RAM. Decode runs at about 65–170 tok/s from a base M1 to a base M4, and prefill at about 800–2,000 tok/s. TTFT for a 1k-token prompt is about 0.5–1.3 s. On a Max chip a 3B model decodes at about 85–90 tok/s. For models under 7B, MLX and llama.cpp perform about the same. I found few rigorous small-model numbers. The best measured ones are oMLX community runs; the llama.cpp M-series thread uses 7B.

### Cited Findings
- **Qwen3-0.6B 4-bit, M4 (10-core GPU, 32 GB), oMLX v0.2.11, macOS 26.2, 14 Mar 2026.** Prefill 2,063 tok/s at 1k context and 1,890 tok/s at 4k. Decode 167.6 tok/s at 1k and 93.7 tok/s at 4k. TTFT 496 ms. Peak memory 1.0 GB at 1k and 1.3 GB at 4k. With batching, total decode reaches 254 tok/s at 2 requests and 312 tok/s at 4. — [oMLX community benchmark](https://omlx.ai/benchmarks/vgpenr7w)
- **Llama-3.2-1B-Instruct 4-bit, base M1 (8-core GPU, 16 GB), oMLX v0.2.11, macOS 26.4, 14 Mar 2026.** Prefill 800.4 tok/s and decode 67.8 tok/s at 1k context. TTFT 1,281 ms. Peak memory 1.3 GB. — [oMLX community benchmark](https://omlx.ai/benchmarks/wmr9xlia)
- An M1 Max (24-core GPU, 32 GB) run of Llama 3.2 1B is reported at 152.2 decode tok/s at 4k context. This figure is a search-result summary; I did not fetch the page. — [oMLX benchmarks (via search)](https://omlx.ai/benchmarks/ytgbsqrt)
- **Llama 3.2 3B, M4 Max 64 GB, batch 1, 2k context:** llama.cpp Q4_K_M 85 tok/s and MLX 4-bit 88 tok/s. The page says that "For 1B–7B models, llama.cpp and MLX are roughly tied", and that MLX uses about 5–10% less memory. Its method is not stated (no versions or run counts), and the article dates from Apr–Jun 2026. — [local-llm.net llama.cpp vs MLX](https://www.local-llm.net/compare/llama-cpp-vs-mlx/)
- A base M4 Mac mini (120 GB/s bandwidth) is reported at 41.31 tok/s with 30.1 W peak power on Llama 3.2 3B. This comes from a secondary summary of unclear origin. — [markaicode (via search)](https://markaicode.com/benchmarks/hugging-face-phi-3-m4-max-throughput-benchmark/)
- **WebLLM (in-browser WebGPU), M3 Max, 4-bit:** Phi-3.5-mini (3.8B) decodes at 71.1 tok/s, against 89.3 tok/s for native MLC-LLM (79.6% retained). Llama-3.1-8B decodes at 41.1 against 57.7 (71.2%). Measured with WebLLM v0.2.75 in Chrome Canary 133. — [WebLLM paper, arXiv 2412.15803](https://arxiv.org/html/2412.15803v2)
- A browser demo reports Llama 3.2 1B at 66.8 tok/s (76 tokens in 1.1 s) on an M3 Pro. The engine is not clearly identified. — [dev.to (via search)](https://dev.to/refactory/i-ran-three-llms-entirely-in-the-browser-to-power-an-ai-coaching-feature-heres-what-i-measured-9jm)
- **llama.cpp official M-series thread (#4167), Llama 2 7B, not small models.** Q8_0 decode is 61.19 tok/s on M1 Max, 65.95 on M2 Max, 66.31 on M3 Max and 69.95 on M4 Max. Decode speed follows memory bandwidth more than chip generation. — [llama.cpp discussion #4167 (mirror)](https://github.imc.re/ggerganov/llama.cpp/discussions/4167)
- **Ollama 0.19 MLX backend (preview, 30 Mar 2026), Qwen3.5-35B-A3B (not small).** Decode went from 58 to 112 tok/s and prefill from 1,154 to 1,810 tok/s compared with 0.18. On M5-family chips Ollama also uses the GPU Neural Accelerators to cut TTFT. The preview required more than 32 GB of unified memory. — [Ollama blog: MLX](https://ollama.com/blog/mlx)
- Community aggregate (Anubis, updated 22 Aug 2026, all model sizes mixed): GGUF runs average 95.5 tok/s and MLX runs 73.7 tok/s over 464 runs each. Median TTFT on M5 Pro is 690 ms. Results are not broken out by model size. — [Anubis OSS analysis](https://uncsoft.github.io/anubis-oss/analysis.html)
- The "willitrunai" estimates of about 14 tok/s for Llama 3.2 1B and about 21 tok/s with 9.2 s TTFT for Qwen2.5 1.5B on an M1 Air are labeled estimates. They conflict with the measured 67.8 tok/s above, so do not use them. — [willitrunai (via search)](https://willitrunai.com/can-run/qwen-2.5-1.5b-on-m1-16gb)

### Inferences
- A rough rule of thumb, interpolated from the data above: a 4-bit 1B model on a base M1 decodes at about 60–70 tok/s, and on a base M4 at about 100–170 tok/s. A 3B–4B model runs at about 30–45 tok/s on a base M-chip and about 70–90 tok/s on a Max. Prefill of a few hundred tokens of note text takes about 0.2–1 s on a base chip.
- Resident memory is about the weight file (about 0.4 GB for 0.6B, 0.7 GB for 1B, 2 GB for 3B, 2.3 GB for 4B at Q4) plus KV cache. That is about 1–3 GB in total at 4k context, small enough for 8 GB Macs.
- For small models the choice between MLX and llama.cpp backends matters little for speed. Convenience, idle behaviour and API features matter more.

### Gaps
- I found no rigorous side-by-side of Ollama, LM Studio, llama-server and mlx-lm on the same 0.5B–4B model on M1/M2/M3. The numbers above come from different tools and dates.
- I found no measured M2 or M3 base-chip numbers for 1B–4B models.
- The llama.cpp #4167 thread holds the best primary data but covers 7B only. I could not see current M4/M5 small-model entries.

## 2. Idle cost: unloading, energy and battery, cold start

### Takeaway
Every server runtime can free the model when idle. Ollama's default keeps a model in RAM 5 minutes after the last request. LM Studio keeps JIT-loaded models 60 minutes by default. llama-server keeps models loaded until it is told otherwise (idle sleep is off by default). Apple Foundation Models is managed by the OS, so the plugin carries no idle cost. I found no measured battery or idle-power data for any runtime, and no measured cold-load times for small models.

### Cited Findings
- **Ollama.** By default a model stays in memory for 5 minutes after use. `OLLAMA_KEEP_ALIVE` sets this globally. The per-request `keep_alive` field overrides it and accepts a duration such as "10m", a number of seconds, a negative value (keep loaded forever) or 0 (unload right after the response). `ollama stop <model>` unloads a model at once. `OLLAMA_MAX_LOADED_MODELS` defaults to 3 per GPU. If memory is short, requests queue until idle models unload. — [Ollama FAQ](https://docs.ollama.com/faq)
- **Ollama's MLX cache policy** (`OLLAMA_KV_CACHE_POLICY`) can be `balanced` (default), `lean` (frees memory sooner) or `warm`. There is also an on-disk KV cache (`OLLAMA_KV_CACHE_DIR`, `OLLAMA_KV_CACHE_SIZE`). The default context is 4096 tokens (`OLLAMA_CONTEXT_LENGTH`). `OLLAMA_KV_CACHE_TYPE=q8_0` roughly halves KV memory. — [Ollama FAQ](https://docs.ollama.com/faq)
- **Ollama's MLX engine** reuses the cache across conversations and stores snapshots at shared prompt prefixes, which cuts repeated prompt processing (useful for a fixed system prompt). — [Ollama blog: MLX](https://ollama.com/blog/mlx)
- **LM Studio.** JIT-loaded models have a default idle TTL of 60 minutes. A per-request `"ttl": <seconds>` works on both the OpenAI-compatible and REST APIs. Models loaded with `lms load` have no TTL unless `--ttl` is given. Auto-Evict is on by default and keeps at most one JIT-loaded model in memory. — [LM Studio docs: TTL and Auto-Evict](https://lmstudio.ai/docs/developer/core/ttl-and-auto-evict)
- **LM Studio headless.** The `llmster` daemon (`lms daemon up`) runs LM Studio's server without the GUI. — [LM Studio docs: headless llmster](https://lmstudio.ai/docs/developer/core/headless_llmster)
- **llama-server.** `--sleep-idle-seconds` defaults to -1 (disabled), and `/props` reports `is_sleeping`. Router mode (`--models-dir` / `--models-preset`) loads models on demand (`--models-autoload`, default on). It caps loaded models with `--models-max` (default 4) and can unload least-recently-used models to keep a memory margin (`--models-memory-margin`, default off). `--cache-ram` defaults to 8192 MiB of prompt cache. — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/tools/server/README.md)
- **Apple Foundation Models.** The model is part of the OS. Apple says the OS limits concurrent requests, and a busy model delays requests rather than returning an error. On iOS, background requests may be throttled or cancelled. — [Apple Developer Forums thread 833642 (Apple engineer answer)](https://developer.apple.com/forums/thread/833642)
- **Power.** The only power figures found: 30.1 W peak on a base M4 mini running Llama 3.2 3B ([markaicode, secondary](https://markaicode.com/benchmarks/hugging-face-phi-3-m4-max-throughput-benchmark/)), and an aggregate 0.22–0.63 W/tok "efficiency" metric for M5/M5 Pro across mixed models ([Anubis](https://uncsoft.github.io/anubis-oss/analysis.html)). Neither gives idle draw.

### Inferences
- With an unloaded model, idle cost should be only the server process itself (Ollama or llama-server). I found no measurement to confirm this.
- With a model loaded but unused, the cost is mainly wired RAM (about 1–3 GB for small models). The GPU is idle between requests.
- For a plugin used in bursts, one option is a short `keep_alive` (for example "2m") or LM Studio `ttl`, sent per request. Cold reload is then mostly reading a 0.4–2.5 GB file from SSD. My estimate is about 1–2 s for small models, but I found no measurement.
- Battery impact is set mostly by tokens generated. Bursty, short outputs from a 1B–3B model should cost little, but this needs measuring (for example with `powermetrics`).

### Gaps
- I found no measured cold-start load times for 0.5B–4B models in any runtime.
- I found no measured idle power or battery-drain figures for Ollama, LM Studio, llama-server or mlx-lm with a model resident versus unloaded.
- I found no energy-per-token comparison between Apple Foundation Models (which may use the Neural Engine) and GPU runtimes.

## 3. OpenAI-compatible API, schema-constrained output, CORS for Electron

### Takeaway
All server options offer OpenAI-style `/v1/chat/completions`. Schema-constrained JSON is available in Ollama (`format` set to a JSON schema), llama-server (`response_format` `json_schema`, or a GBNF `grammar`), WebLLM (XGrammar JSON schema and grammars), Apple FM (`@Generable`, which apfel exposes as `response_format: json_schema`), and, from my own knowledge, LM Studio. CORS is where they differ. llama-server allows any origin by default. Ollama allows only 127.0.0.1 and 0.0.0.0 origins by default, so an Electron or Logseq origin may need `OLLAMA_ORIGINS`. apfel needs `--cors`.

### Cited Findings
- **Ollama structured output.** Pass a JSON schema (or "json") in the `format` field. Temperature 0 is recommended. Ollama Cloud does not support it. — [Ollama docs: structured outputs](https://docs.ollama.com/capabilities/structured-outputs)
- **Ollama CORS.** Cross-origin requests from `127.0.0.1` and `0.0.0.0` are allowed by default. Other origins are added with `OLLAMA_ORIGINS`, and documented patterns include `chrome-extension://*`. On macOS the desktop app reads variables set with `launchctl setenv` and then needs a restart. The FAQ does not mention `app://` or `file://` origins. — [Ollama FAQ](https://docs.ollama.com/faq)
- **llama-server.** It provides `/v1/models`, `/v1/completions`, `/v1/chat/completions`, `/v1/embeddings` and `/v1/rerank`. `response_format` supports `json_object` and `json_schema`. `/completion` accepts `grammar` or `json_schema`. By default CORS reflects any Origin (`--cors-origins` defaults to `*`), but enabling `--tools`, `--agent` or the MCP options narrows it to localhost. `--api-key` is optional. The current README gives the default listen address as 127.0.0.1:**9931**. Docker examples map 8080, and older builds defaulted to 8080, so check the actual port. — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/tools/server/README.md)
- **LM Studio.** It serves an OpenAI-compatible API on port 1234. In JIT mode `/v1/models` lists all downloaded models. — [LM Studio TTL docs](https://lmstudio.ai/docs/developer/core/ttl-and-auto-evict); [headless docs](https://lmstudio.ai/docs/developer/core/headless)
- **WebLLM.** It offers an OpenAI-style API through a ServiceWorker or WebWorker engine, and supports JSON Schema and context-free grammars through XGrammar compiled to WASM. — [WebLLM paper](https://arxiv.org/html/2412.15803v2)
- **apfel (Apple FM bridge).** It serves `/v1/chat/completions` (streaming), `/v1/responses`, `/v1/models` and `/health`. `response_format: json_schema` gives schema-conforming output through Foundation Models. CORS is off by default and enabled with `--cors`, and `--token` is optional. — [apfel README](https://cdn.jsdelivr.net/gh/arthur-ficial/apfel@main/README.md)

### Inferences
- For a Logseq plugin, llama-server is the easiest server for CORS (no setup). Ollama is the most widely installed, but the user may have to run `launchctl setenv OLLAMA_ORIGINS ...` if Logseq's webview sends a non-localhost Origin (for example `file://` or a custom scheme). Test what Origin Logseq's plugin iframe actually sends.
- LM Studio CORS (from my own knowledge, not checked this session): it has an "Enable CORS" server setting, off by default. Its OpenAI endpoint accepts `response_format` `json_schema`. Confirm both before relying on them.
- Ollama's OpenAI-compatible `/v1/chat/completions` endpoint is well known but was not fetched in this session. Its native `/api/chat` is where `format` (schema) and `keep_alive` are documented.

### Gaps
- I did not verify LM Studio's CORS setting or its structured-output docs this session.
- I found no source on which Origin header Logseq's plugin iframe (lsp://, file://, null?) sends, or whether Ollama's default allowlist accepts it.

## 4. Reaching Apple's Foundation Models from a non-Swift app, and its quality and limits

### Takeaway
There is no official HTTP or JS API. Only Swift's FoundationModels framework is official. Community bridges expose it as an OpenAI-compatible localhost server: apfel (a Homebrew CLI and server), gety-ai/apple-on-device-openai (a GUI app, chosen to avoid rate limits), macafm (PyPI), and apple-to-openai. They require macOS 26+, Apple Silicon and Apple Intelligence switched on. The model is about 3B with a 4,096-token window shared by input and output. Per apfel, macOS 27 on an M3+ Mac with 12 GB+ RAM gets a larger 8,192-token model. Guided generation gives schema guarantees. There is no model pinning, and safety guardrails can block benign prompts.

### Cited Findings
- **Context limits.** The on-device context is 4,096 tokens per session, counting instructions, prompts, tool definitions and Generable schemas. Each `@Generable` type becomes a JSON schema in the prompt, and `@Guide` descriptions cost tokens too. Overflow throws `LanguageModelError.contextSizeExceeded` rather than truncating. A larger context is available by routing to Private Cloud Compute. — [Apple TN3193](https://developer.apple.com/tutorials/data/documentation/technotes/tn3193-managing-the-on-device-foundation-model-s-context-window.md); [Apple docs: managing the context window](https://developer.apple.com/documentation/foundationmodels/managing-the-context-window.md)
- **Apple's guidance.** An Apple engineer (WWDC26 era) confirms the 4K window. Schemas are fine if JSON-representable, and an unsatisfiable schema produces an error. There is no model pinning or version API, and the model changes with OS releases (use the Evaluations framework). The OS limits concurrency. Apple suggests compacting transcripts with apple/foundation-models-utilities. A community, non-Apple reply claims a 32K PCC window and no rate limit in the foreground on Mac, neither confirmed by Apple. — [Apple Developer Forums 833642](https://developer.apple.com/forums/thread/833642)
- **apfel.** Install with `brew install apfel`. It runs `apfel --serve` or `brew services start apfel` at `localhost:11434/v1`, the same port as Ollama's default, so the two can clash. Requirements are macOS 26+, M1+ and Apple Intelligence on. The window is 4,096 tokens, or 8,192 on macOS 27 with M3+ and 12 GB+. There are no embeddings or `/v1/completions`, and logprobs, n>1 and penalties are rejected. `--permissive` reduces guardrail false positives. Its speed is described only as "a few seconds"; it gives no benchmarks. — [apfel README](https://cdn.jsdelivr.net/gh/arthur-ficial/apfel@main/README.md)
- **gety-ai/apple-on-device-openai.** A SwiftUI GUI app serving `127.0.0.1:11535`, model id `apple-on-device`, with streaming chat completions. It is a GUI because an Apple DTS engineer said a foreground app with UI has no rate limit, unlike a CLI tool. You may still hit rate limits and need to restart. Structured output and CORS are not mentioned, and tool calling was in progress. The README was written against macOS 26 beta 2 (mid-2025). — [apple-on-device-openai README](https://raw.githubusercontent.com/gety-ai/apple-on-device-openai/main/README.md)
- **Other bridges.** macafm (PyPI, an OpenAI-compatible server on port 9999) and ZPVIP/apple-to-openai (`localhost:8000/v1`, model `apple-intelligence`). A dev.to post mentions an "fm serve" command on macOS 27 at 127.0.0.1:1976, which I could not verify as official. — [macafm on PyPI](https://pypi.org/project/macafm/0.9.8/); [apple-to-openai](https://github.com/ZPVIP/apple-to-openai); [dev.to macOS 27 post](https://dev.to/phimage/macos-27s-ai-dev-ecosystem-and-pointing-4d-aikit-at-a-local-model-1d92)

### Inferences
- Apple FM costs nothing to download, holds no RAM in the plugin's process and has the best idle profile. It suits short extraction or classification over a single block or page that fits in 4K. It is unsuitable for long-context summarisation, and its output can drift across OS updates.
- A rate limit for background or CLI callers is a real risk for a plugin that calls in the background. apfel's server runs as a CLI or launchd service, so check whether it gets throttled.

### Gaps
- I found no published tokens/sec, TTFT or energy numbers for the on-device Apple model on Mac.
- I found no independent quality benchmark against Qwen3 or Gemma small models in this session. Apple's own tech reports were not fetched.
- The exact rate-limit rules for non-foreground macOS processes are not officially documented.

## 5. Running fully in-process via WebGPU or WASM in Logseq's Electron

### Takeaway
It is feasible. WebLLM keeps about 70–80% of native decode speed on Apple GPUs (71 tok/s for a 3.8B model on M3 Max) and offers an OpenAI-style API with JSON-schema constraints in a Web Worker. transformers.js v4 rewrote its WebGPU runtime in C++/WASM and reports about 60 tok/s for a 20B MoE on an M4 Pro/Max. Costs are a model download (hundreds of MB to GB) cached in the webview, GPU memory in Logseq's process, and slow first loads and shader compilation. Electron must have WebGPU enabled, and Logseq's Chromium version must support it.

### Cited Findings
- **WebLLM.** On M3 Max it retains up to 80% of native MLC-LLM decode speed (Phi-3.5-mini at 71.1 tok/s against 89.3). The engine runs in a web worker so the UI does not block. It speaks OpenAI-style requests and supports JSON Schema and CFG through XGrammar (WASM). Models are compiled ahead of time and hosted online. — [WebLLM paper](https://arxiv.org/html/2412.15803v2)
- **WebLLM cold start.** One write-up reports WebLLM 0.2.84 decoding Llama-3.2-1B at 196 tok/s on an AMD RDNA4 GPU, but with a 76–77 s first token on that run, which includes loading and compilation. This is not a Mac measurement. — [search summary of arXiv 2604.02344 / related](https://arxiv.org/html/2604.02344v1)
- **transformers.js v4.** The WebGPU runtime is rewritten in C++ and compiled to WASM. GPT-OSS 20B (q4f16) runs at about 60 tok/s on an "M4 Pro Max" (as written by HF). — [Hugging Face blog: Transformers.js v4](https://huggingface.co/blog/transformersjs-v4)
- I found no published transformers.js tok/s figure for Qwen3-0.6B or another small LLM on a Mac. A Qwen3 WebGPU demo exists. — [Qwen3 WebGPU demo](https://nymbo-qwen3-webgpu.static.hf.space/index.html)

### Inferences
- In-process inference avoids any install, CORS or daemon, but every Logseq window pays the RAM/VRAM cost while the model is loaded. A small model (Qwen3-0.6B or Llama-3.2-1B q4f16) would use about 0.5–1.5 GB. The plugin can free it by disposing the engine.
- On a base M1/M2, expect roughly 70–80% of the native numbers in section 1, so about 45–55 tok/s for a 1B model. This is an extrapolation.
- First-run download plus WebGPU shader compilation can take tens of seconds. Later loads come from the browser cache (Cache API or IndexedDB) and are faster.

### Gaps
- I did not verify in this session whether Logseq's Electron version (and its plugin iframe sandbox) exposes `navigator.gpu`, or allows the large Cache Storage or IndexedDB quotas needed for models.
- I found no Mac measurements of WebLLM or transformers.js memory use, load time or energy for 0.5B–1B models.

## Newer options seen

- **Ollama on MLX.** 0.19 (Mar 2026) added a preview MLX backend. A dev.to post says v0.30 (13 May 2026) made MLX the default Apple Silicon path, which I did not verify. Requirements at launch were more than 32 GB of RAM and Qwen3.5 models only. — [Ollama blog](https://ollama.com/blog/mlx); [dev.to v0.30 post](https://dev.to/jovan_chan_9500711396d4e6/ollama-v030-on-apple-silicon-what-the-stable-mlx-release-actually-changed-from-the-preview-25h7)
- **oMLX.** An Apache-2.0 MLX-based server (v0.2.x in Mar 2026) with a public community benchmark database for Apple Silicon. — [oMLX benchmarks](https://omlx.ai/benchmarks/vgpenr7w)
- **LM Studio llmster.** A headless daemon (`lms daemon up`) that runs LM Studio's server without the GUI. — [LM Studio docs](https://lmstudio.ai/docs/developer/core/headless_llmster)
- **Apple FM on macOS 27.** A larger on-device model with an 8K window on M3+ Macs with 12 GB+ (per apfel; not confirmed in Apple docs this session). — [apfel README](https://cdn.jsdelivr.net/gh/arthur-ficial/apfel@main/README.md)
- **Not covered:** mlx-lm's own `mlx_lm.server` (OpenAI-compatible) was not fetched this session. Its CORS, schema support and idle behaviour are gaps.
