window.QB = window.QB || []; window.QB.push(...
[
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Derive the time and memory complexity of one transformer layer in terms of sequence length n and hidden size d.",
"a": "For one layer with batch 1, sequence length **n**, hidden size **d** (FFN width ≈ 4d):\n- **QKV + output projections:** four d×d matmuls over n tokens → `O(n·d²)` FLOPs (≈ 8nd²).\n- **Attention scores QKᵀ:** n×d times d×n → `O(n²·d)`; **softmax·V** is another `O(n²·d)`.\n- **FFN:** two matmuls d→4d→d → `O(n·d²)` (≈ 16nd²).\nSo total ≈ `O(n·d² + n²·d)`. For short sequences (n < d) the projections and FFN dominate; once n grows past roughly d, the quadratic attention term dominates.\n**Memory:** activations are `O(n·d)`, but a naive implementation materialises the n×n score matrix per head → `O(h·n²)`. FlashAttention avoids storing it (tiling + online softmax), bringing attention memory to `O(n·d)`.\n**At inference with a KV cache:** each new token costs `O(n·d)` for attention plus `O(d²)` for projections, and the cache itself is `2·L·n·d` values (less with GQA/MQA).",
"k": [
"n·d² from projections/FFN vs n²·d from attention",
"Crossover around n ≈ d",
"n² score matrix memory and FlashAttention",
"Per-token decode cost with KV cache"
],
"f": [
"Why is decode memory-bandwidth bound even though attention is quadratic?",
"How do GQA and FlashAttention change these numbers?"
],
"s": [
"R2_PH_LI_TRANSF",
"R2_PH_SCALE_TRANSF",
"R2_PH_MS_TRANSF"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle",
"research"
],
"x": [
"fresher",
"jr"
],
"q": "Why do we need multiple attention heads instead of one big head?",
"a": "Multi-head attention splits d_model into h heads of size d/h, runs attention in each head separately, then concatenates and projects.\nWhy it helps:\n- **Different relations in parallel:** one softmax per head can only produce one weighting over the tokens. With several heads, one head can track syntax (subject–verb), another coreference, another nearby positions. A single head would have to average these into one distribution.\n- **Different subspaces:** each head has its own W_Q, W_K, W_V, so it compares tokens in a different learned projection.\n- **Same cost:** because each head is d/h wide, total FLOPs and parameters are about the same as one full-width head.\nCaveats worth saying: many heads turn out redundant and can be pruned; and at inference the per-head K/V cache is expensive, which is why MQA and GQA share K/V across query heads while keeping many query heads.",
"k": [
"Each head = one attention pattern",
"Separate learned subspaces",
"Same compute as one wide head",
"Redundancy; MQA/GQA share K/V"
],
"f": [
"What happens if you use 1 head of size d?",
"How would you prune heads?"
],
"s": [
"R2_GH_MS_AS2",
"R2_GD_ZOMATO_INTERN",
"R2_PH_SCALE_TRANSF"
]
},
{
"t": "llm",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "Inside a transformer block, what does the feed-forward network do, and why are residual connections and layer normalization needed?",
"a": "A block = attention sub-layer + feed-forward (MLP) sub-layer, each wrapped in a residual and a norm.\n- **Feed-forward network:** applied to each token independently, usually d → 4d → d with GELU or SwiGLU. Attention *mixes* information across tokens; the FFN *transforms* each token's representation. It holds about two-thirds of the parameters and is where much factual knowledge appears to be stored (it behaves like a key–value memory).\n- **Residual connections:** output = x + sublayer(x). They give gradients a direct path through dozens of layers, so deep stacks train without vanishing gradients, and each layer only has to learn a *correction* to the running representation (the \"residual stream\").\n- **LayerNorm / RMSNorm:** keeps activation scale stable per token so training does not diverge. Modern LLMs use **pre-norm** (normalise before the sublayer), which trains more stably at depth than the original post-norm; many use RMSNorm because it is cheaper and works as well.",
"k": [
"Attention mixes tokens, FFN transforms each token",
"FFN holds most parameters",
"Residual stream eases gradient flow",
"Pre-norm and RMSNorm for stability"
],
"f": [
"Why is SwiGLU used instead of ReLU?",
"What breaks if you remove residuals in a 48-layer model?"
],
"s": [
"R2_GD_ZOMATO_INTERN",
"R2_PH_MS_TRANSF",
"R2_PH_NV_TRANSF"
]
},
{
"t": "llm",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Why did the original Transformer use sine and cosine positional encodings rather than binary or integer positions, and how do learned positional embeddings (e.g. in ViT) differ?",
"a": "Attention is permutation-invariant, so position must be injected.\n**Why not raw integers?** A value like 512 added to embeddings has a huge, unbounded scale that swamps the token signal and does not generalise. **Why not binary bits?** Bits are discrete and jump abruptly; nearby positions can differ in many bits, so distance is not smooth.\n**Sinusoids** use pairs `sin(pos/10000^(2i/d))`, `cos(...)` at geometrically spaced frequencies:\n- bounded in [-1, 1], continuous, like a smooth version of a binary counter (low dims change fast, high dims slowly);\n- for any offset k, PE(pos+k) is a **linear rotation** of PE(pos), so attention can learn relative offsets;\n- no parameters, and it can be computed for lengths not seen in training.\n**Learned (trainable) embeddings** (BERT, GPT-2, ViT patch positions) are a lookup table per position: flexible and slightly better in-distribution, but fixed max length; ViT interpolates them when image resolution changes.\nModern LLMs mostly use **RoPE**, which applies that rotation directly to Q and K.",
"k": [
"Permutation invariance needs position info",
"Bounded, smooth, multi-frequency",
"Linear relation for relative offsets",
"Learned tables have fixed max length"
],
"f": [
"How does RoPE differ from additive sinusoidal encoding?",
"How does ViT handle a new image resolution?"
],
"s": [
"R2_LC_MEESHO_DS1",
"R2_TARO_ZOMATO_MLE"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"fresher",
"jr"
],
"q": "How would you categorize LLM workloads, and why does it matter for serving?",
"a": "I'd categorise by the **shape of tokens** and the **latency requirement**, because those decide whether you are compute-bound or memory-bound and how you batch.\n1. **Prefill-heavy:** long input, short output — RAG answers, classification, summarisation of long docs, extraction. Dominated by prefill, compute-bound; benefits from prefix caching and chunked prefill.\n2. **Decode-heavy:** short input, long output — creative writing, code generation, reasoning traces. Memory-bandwidth-bound; benefits from big batches, GQA, quantised weights/KV, speculative decoding.\n3. **Interactive vs batch/offline:** chat needs low TTFT and steady tokens/sec; offline jobs (eval, labelling, embeddings) optimise throughput and cost, tolerate queueing, can use huge batches.\n4. **Context length:** short vs long-context (KV cache memory becomes the limit).\n5. **Multi-turn/agentic:** repeated shared prefixes and many short calls → prefix/KV reuse, session affinity.\n6. **Embeddings/rerank:** encoder-only, single forward pass.\nWhy it matters: you may route classes to different pools, even separate prefill and decode GPUs (disaggregation), choose batch sizes, and set SLOs per class.",
"k": [
"Prefill-heavy vs decode-heavy",
"Compute vs memory-bandwidth bound",
"Interactive vs offline throughput",
"Long context and prefix reuse"
],
"f": [
"Why can mixing prefill and decode in one batch hurt latency?",
"What is prefill–decode disaggregation?"
],
"s": [
"R2_ACED_NV_INTERN"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Self-attention handles long-range dependencies better than RNNs, but what limits it on long contexts, and which techniques extend usable context?",
"a": "Why it beats RNNs: any token reaches any other in one hop, with no recurrent bottleneck or vanishing gradient.\nLimits on long contexts:\n- **Cost:** O(n²) compute and, at inference, a KV cache that grows linearly per layer.\n- **Position generalisation:** models trained at 8K often break beyond it because unseen RoPE rotation angles appear.\n- **Effective use:** accuracy drops for facts in the middle of long inputs; attention gets diluted.\nTechniques:\n- **Position scaling:** RoPE position interpolation, NTK-aware scaling, YaRN, plus a short continued pre-training on long data.\n- **Efficient attention:** FlashAttention (exact, memory-efficient); sliding-window / local attention interleaved with some global layers; attention sinks for streaming.\n- **KV reduction:** GQA/MQA, MLA, KV-cache quantisation, eviction of low-importance tokens.\n- **Systems:** ring/context parallelism to split the sequence across GPUs.\n- **Training data:** long-document mixtures and synthetic \"needle\" tasks so the model actually learns to use the range.\nAlways evaluate with long-context benchmarks (needle-in-haystack, RULER-style multi-hop), not just perplexity.",
"k": [
"One-hop paths vs RNN recurrence",
"Quadratic cost and KV growth",
"RoPE scaling (PI/NTK/YaRN)",
"Sliding window, sinks, ring attention",
"Evaluate effective context"
],
"f": [
"Why do attention sinks matter for streaming?",
"How would you test whether a model really uses 128K context?"
],
"s": [
"R2_PH_NV_TRANSF"
]
},
{
"t": "llm",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What approaches would you pursue to improve transformer efficiency and performance?",
"a": "I'd split it by where the cost is.\n**Attention / memory**\n- IO-aware kernels (FlashAttention), GQA/MQA or MLA to cut KV cache, sliding-window or hybrid local+global layers, KV-cache quantisation.\n- Hybrid architectures mixing attention with linear-time layers (state-space models such as Mamba) for long contexts.\n**Parameters / compute**\n- Mixture-of-Experts: more parameters with the same active FLOPs per token.\n- Quantisation (INT8/FP8/INT4, e.g. AWQ, GPTQ) and pruning or distillation into smaller students.\n**Decoding**\n- Speculative decoding (draft model, Medusa/EAGLE heads), continuous batching, prefix caching.\n**Training efficiency**\n- Better data (dedup, quality filtering) often beats architecture tweaks; compute-optimal scaling (Chinchilla); mixed precision, FSDP, activation checkpointing.\n**Adaptation**\n- PEFT (LoRA/QLoRA) so customisation does not need full fine-tunes.\nHow I'd prioritise: profile first (is it prefill or decode, compute or bandwidth bound?), pick the technique that attacks that bottleneck, and measure quality on task evals, not just speed.",
"k": [
"Attention/KV techniques",
"MoE and quantisation",
"Speculative decoding",
"Data quality and compute-optimal training",
"Profile before optimising"
],
"f": [
"Which of these would you try first for a latency-bound chat product?",
"What are the risks of MoE in serving?"
],
"s": [
"R2_GD_HF_MLE"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What notable LLM advances from the last 12–18 months matter for production systems, and where do you think the field is heading?",
"a": "Answer with a few concrete trends and say *why each matters in production* (as of late 2026):\n- **Reasoning / test-time compute:** models trained with RL on verifiable rewards (GRPO-style) that \"think\" before answering; big gains on maths, code and agent tasks, but higher latency and token cost — you now tune a thinking budget.\n- **Agents and tool use:** reliable function calling, MCP as a standard tool interface, computer-use and coding agents. Production focus shifts to orchestration, permissions and evaluation of multi-step trajectories.\n- **Long context + caching:** 1M-token windows and prompt caching change RAG design (fewer, larger chunks; cache stable prefixes).\n- **Efficient open models:** strong open-weight MoE models, FP8/INT4 serving, small models good enough for many tasks → more self-hosting and routing between small and large models.\n- **Multimodality:** native image/audio input and real-time voice.\n- **Evaluation and safety tooling:** LLM-as-judge pipelines, guardrails, red-teaming as part of CI.\nWhere it is heading: more autonomy with tighter guardrails, cheaper inference, and evaluation as the main bottleneck. Tie each point to a product you built or would build.",
"k": [
"Reasoning models and thinking budgets",
"Agents, MCP, tool use",
"Long context and prompt caching",
"Efficient open models and routing",
"Tie trends to product impact"
],
"f": [
"Which of these changed how you'd build your last project?",
"What skills do you think will matter most next year?"
],
"s": [
"R2_PH_MS_LLM",
"R2_GH_MS_AS2",
"R2_ACED_ANTH_MLE"
]
},
{
"t": "tok",
"d": "M",
"r": [
"genai",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "If a tokenizer splits words into many excess tokens, how does that affect downstream tasks like sentiment analysis or NER?",
"a": "Over-fragmentation (high \"fertility\": tokens per word) happens with rare words, misspellings, code-mixed text and many non-English scripts.\nEffects:\n- **Longer sequences:** more compute, more cost per call, and less real text fits in the context window.\n- **Weaker representations:** meaning is spread across meaningless pieces, so the model has to reassemble the word from sub-pieces; rare pieces have poorly trained embeddings. Sentiment words or domain terms may lose their signal.\n- **NER label alignment:** labels are per word but predictions are per token, so you must pick a rule (label the first sub-token, ignore the rest with -100; or aggregate). Entity boundaries become harder; a 6-piece name has more chances to be split wrongly.\n- **Truncation:** heavily split inputs hit max length and lose content.\nMitigations: a tokenizer trained on in-domain/multilingual data (or extend the vocabulary and train new embeddings), use a model with a better tokenizer for the language, normalise text (spelling, transliteration), and evaluate per-language fertility before choosing a model.",
"k": [
"Fertility (tokens per word)",
"Context and cost blow-up",
"Sub-token label alignment in NER",
"Rare-piece embeddings are weak",
"Domain/multilingual tokenizer or vocab extension"
],
"f": [
"How do you align word-level NER labels with sub-word tokens?",
"How would you measure tokenizer fertility for Hindi?"
],
"s": [
"R2_TARO_ZOMATO_MLE"
]
},
{
"t": "tok",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "How would you design the tokenizer for a new LLM? Which choices matter, for example for multilingual or Indic-language support?",
"a": "Key decisions:\n1. **Algorithm:** byte-level BPE (GPT/Llama style, no unknown tokens) or Unigram (SentencePiece). Byte fallback guarantees any string is encodable.\n2. **Vocabulary size:** larger vocab (100K–256K) → shorter sequences and better multilingual coverage, but a bigger embedding/softmax matrix and rarer tokens with fewer training updates. Smaller models suffer more from huge vocabs.\n3. **Training corpus mix:** the tokenizer reflects its corpus. If it is 90% English, Hindi or Tamil will fragment 3–5× more, costing users more and hurting quality. Up-sample under-represented languages when *training the tokenizer*, and measure **fertility per language**.\n4. **Pre-tokenization rules:** how digits are split (single digits help arithmetic), whitespace and code indentation, punctuation, Unicode normalisation (NFC/NFKC) — important for Indic scripts with combining marks.\n5. **Special tokens:** chat roles, tool calls, FIM tokens for code, reserved slots for later.\n6. **Code-mixed/transliterated text** (Hinglish): include it in the training data.\nValidate by fertility, round-trip correctness, and downstream loss per language on a small model before committing; you can't cheaply change it later.",
"k": [
"BPE vs Unigram, byte fallback",
"Vocab size trade-off",
"Corpus mix decides per-language fertility",
"Pre-tokenization (digits, Unicode)",
"Special and reserved tokens"
],
"f": [
"How would you extend an existing tokenizer with new Indic tokens?",
"Why split numbers into single digits?"
],
"s": [
"R2_PH_AMZN",
"R2_TI_SARVAM"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "Trace the evolution from early NLP word representations to modern LLM embedding models.",
"a": "1. **One-hot / bag-of-words / TF-IDF:** sparse, no notion of similarity between words; still a strong baseline for keyword search (BM25).\n2. **Static dense embeddings (word2vec, GloVe, fastText, ~2013–16):** trained by predicting context (skip-gram/CBOW) or co-occurrence factorisation. Similar words are close, but each word has **one vector** regardless of context (\"bank\"). fastText adds sub-word n-grams for rare words.\n3. **Contextual embeddings (ELMo, then BERT, 2018):** a vector per token depending on the sentence; BERT's masked-LM pre-training made fine-tuning the default.\n4. **Sentence embeddings (Sentence-BERT, 2019+):** siamese/bi-encoder fine-tuning with contrastive or NLI objectives so that a pooled vector works with cosine similarity; raw BERT [CLS] vectors are poor for this.\n5. **Modern retrieval embedding models (E5, BGE, GTE, OpenAI/Cohere/Voyage):** large-scale contrastive pre-training on web pairs + hard-negative fine-tuning, instruction prefixes, long context, multilingual; increasingly built on decoder LLM backbones, with Matryoshka dimensions so you can truncate vectors.\nTakeaway: the shift is from co-occurrence statistics → context-dependent → explicitly trained for similarity.",
"k": [
"Sparse TF-IDF/BM25",
"Static word2vec/GloVe: one vector per word",
"Contextual BERT",
"Contrastively trained sentence/retrieval embeddings",
"LLM-backbone and Matryoshka embeddings"
],
"f": [
"Why are raw BERT CLS embeddings bad for semantic search?",
"When would you still use BM25?"
],
"s": [
"R2_PH_AMZN",
"R2_TARO_ZOMATO_MLE"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "You have a pool of eight GPUs and must serve both a large model and several small models. How would you schedule inference?",
"a": "Clarify first: model sizes, traffic mix and burstiness, latency SLOs per model, and whether the large model needs tensor parallelism.\nPlacement:\n- If the large model needs, say, 4 GPUs with tensor parallelism (TP within one NVLink node), reserve a TP group of 4 for it; replicas of it scale in units of 4.\n- Pack small models onto the remaining GPUs, several per GPU if memory allows (MIG partitions or co-located processes), leaving headroom for KV cache.\nScheduling:\n- A router with per-model queues; **continuous batching** inside each server.\n- Prioritise by SLO: interactive traffic first, batch/offline work fills idle capacity and is preemptible.\n- **Dynamic rebalancing:** monitor queue depth and GPU utilisation; if small-model traffic spikes, temporarily load an extra replica on an idle GPU; scale the large model only in whole TP groups. Loading weights takes time, so keep warm pools and prefetch weights to local NVMe.\n- Avoid fragmentation: don't let small models scatter across all 8 GPUs so that a 4-GPU group can no longer be formed (bin-packing with reserved groups).\nMeasure: p50/p99 TTFT and inter-token latency per model, GPU utilisation, queue wait, and cost per token.",
"k": [
"TP groups for the large model",
"Bin-pack small models with headroom",
"Per-model queues and continuous batching",
"SLO-aware priority and preemption",
"Avoid fragmentation; warm pools"
],
"f": [
"How would the answer change if one GPU fails?",
"When would you use MIG?"
],
"s": [
"R2_PH_ANTH_MLE"
]
},
{
"t": "ops",
"d": "H",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How would you distribute a very large file (e.g. 10 GB+ of model weights) from one bandwidth-limited source to thousands of machines?",
"a": "The naïve plan — every machine downloads from the source — takes N × size / source_bandwidth: hopeless at thousands of hosts.\nBetter: make every machine that has data a **sender**.\n- **Chunk** the file (e.g. 16–64 MB pieces) with per-chunk checksums.\n- **Peer-to-peer / BitTorrent-style:** the source seeds different chunks to different peers; peers exchange chunks with each other. Total time approaches size / per-host bandwidth plus a log(N) term, almost independent of N.\n- Or a **tree / pipeline broadcast:** the source sends to k hosts, each forwards to k more; chain-pipelining chunks so forwarding starts before a host has the whole file.\n- **Topology awareness:** prefer peers in the same rack, cap cross-datacentre traffic, place a regional cache/seed per datacentre.\nReliability: verify checksums, retry failed chunks from another peer, handle slow or dead nodes (don't wait for stragglers; reassign), resumable downloads.\nFor model serving specifically: store weights in object storage + per-node NVMe cache, use formats that load fast (safetensors, memory-mapped), and pre-stage weights before rollout so new replicas start quickly.",
"k": [
"Chunking with checksums",
"P2P or tree broadcast so receivers also send",
"Pipelining chunks",
"Rack/DC topology awareness",
"Straggler and failure handling"
],
"f": [
"Estimate the time for 1,000 hosts at 10 Gbps each.",
"How would you roll out a new model version without downtime?"
],
"s": [
"R2_ACED_ANTH_CO",
"R2_YALE_ANTH",
"R2_PH_ANTH_MLE"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid"
],
"q": "How would you predict how much faster an application will run after porting it from CPU to GPU?",
"a": "Start from what bounds the workload, then estimate each part (Amdahl + roofline).\n1. **Profile on CPU:** find the fraction of runtime in parallelisable kernels (matmuls, element-wise ops, reductions) vs serial code, I/O and Python overhead. If only 60% is parallelisable, Amdahl caps the speed-up at 1/(0.4 + 0.6/s) — under 2.5× even if the GPU part is infinitely fast.\n2. **Roofline per kernel:** compute arithmetic intensity (FLOPs per byte moved). Compute-bound kernels scale with GPU FLOPs (tens to hundreds of times a CPU); memory-bound kernels scale with bandwidth ratio (GPU HBM ~2–8 TB/s vs CPU ~100–300 GB/s), so roughly 10–30×.\n3. **Overheads:** host↔device transfers over PCIe, kernel-launch latency for many tiny ops, synchronisation, and small batch sizes that leave the GPU under-occupied.\n4. **Estimate** = serial time + Σ kernel time on GPU (max of compute and memory time) + transfer time.\n5. **Validate** with a small prototype of the hottest kernel and refine.\nIf you have data from many ported apps, you can also fit a regression on features like arithmetic intensity, parallel fraction and data size.",
"k": [
"Amdahl's law on parallel fraction",
"Roofline: compute vs memory bound",
"PCIe transfer and launch overheads",
"Prototype the hot kernel",
"Regression across past ports"
],
"f": [
"How would batching change the estimate?",
"What profilers would you use?"
],
"s": [
"R2_PH_NV_MLE"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How do you tell whether LLM training or serving is compute-bound or memory-bound? Explain MFU vs HFU and how you'd use profiling.",
"a": "**Roofline view:** a kernel is memory-bound when its arithmetic intensity (FLOPs per byte of memory traffic) is below the GPU's FLOPs/bandwidth ratio (~150–300 FLOPs/byte on modern GPUs).\n- Large matmuls in training and prefill: high intensity → compute-bound.\n- Decode with small batches: each step reads all weights and the KV cache to produce one token per sequence → memory-bandwidth-bound. Softmax, layernorm and element-wise ops are memory-bound too.\n- Naive attention materialises the n×n score matrix in HBM, adding traffic; FlashAttention keeps tiles in on-chip SRAM.\n**MFU (Model FLOPs Utilisation):** useful model FLOPs per second (≈ 6·params·tokens/s for training) ÷ peak FLOPs. **HFU (Hardware FLOPs Utilisation)** counts all FLOPs executed, including activation-checkpoint recomputation, so HFU ≥ MFU. A big gap means you're spending compute on recomputation.\n**Profiling:** use the PyTorch profiler / Nsight Systems to see the timeline (GPU idle gaps = data loading, CPU overhead, communication), and Nsight Compute for per-kernel achieved bandwidth vs FLOPs. Fixes: bigger batches, fused kernels, overlapping communication with compute, CUDA graphs for decode, quantised weights to reduce bytes read.",
"k": [
"Arithmetic intensity vs GPU ridge point",
"Decode is bandwidth-bound",
"MFU vs HFU and recomputation",
"Timeline profiling for idle gaps",
"Fusion, batching, overlap"
],
"f": [
"What MFU is good for a large training run?",
"Why does quantisation speed up decode more than prefill?"
],
"s": [
"R2_PH_ADOBE_MLE",
"R2_IQ_NV_AIE"
]
},
{
"t": "python",
"d": "M",
"r": [
"mle",
"genai",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "An async Python LLM service is slow under load. How do you diagnose the bottleneck?",
"a": "Symptoms: latency grows with concurrency while CPU and GPU are not saturated → something is blocking or serialised.\nSteps:\n1. **Measure where time goes:** add tracing spans (OpenTelemetry) for queue wait, upstream model call, DB/vector search, post-processing. Compare wall time vs time inside awaits.\n2. **Look for blocking calls in the event loop:** synchronous HTTP clients (`requests`), CPU-heavy code (tokenisation, JSON parsing of big payloads, regex), `time.sleep`, sync DB drivers. Enable asyncio debug mode (`loop.slow_callback_duration`) to log callbacks that hold the loop.\n3. **Check concurrency limits:** connection pool size in `httpx`/`aiohttp`, semaphores, provider rate limits causing 429 retries, a single worker process for a CPU-bound path.\n4. **Check accidental serialisation:** awaiting inside a for-loop instead of `asyncio.gather`, a global lock, unbounded queues.\n5. **Profile:** py-spy dump/top on a live process shows which frames hold the GIL.\nFixes: use async clients, move CPU work to a process pool (`run_in_executor`), raise pool limits, batch upstream calls, add backpressure, and run multiple worker processes.",
"k": [
"Tracing spans per stage",
"Blocking calls in the event loop",
"Pool sizes and rate limits",
"gather vs sequential awaits",
"py-spy; executors for CPU work"
],
"f": [
"When would you choose processes over asyncio?",
"How do you add backpressure?"
],
"s": [
"R2_IQ_NV_AIE"
]
},
{
"t": "ops",
"d": "M",
"r": [
"genai",
"arch",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "Your application uses a paid LLM API with a usage cap. What do you do if you are about to run out (or have run out) of quota?",
"a": "Treat quota as a resource to manage, not an outage to react to.\n**Prevent**\n- Per-feature and per-tenant budgets and rate limits; alert at 50/80/95% of the cap.\n- Cut tokens: shorter prompts, prompt caching for stable prefixes, semantic/exact response caching, smaller max_tokens, summarised chat history.\n- Route easy requests to a cheaper/smaller model; reserve the premium model for hard cases.\n- Batch APIs for offline work (usually much cheaper and on separate limits).\n**When near or over the cap**\n- Graceful degradation: queue non-urgent jobs, prioritise paying/critical traffic, serve cached answers, show a clear \"limited mode\" message.\n- Fallback providers or a self-hosted open model behind the same interface (a gateway such as LiteLLM), with prompts tested on the fallback beforehand.\n- Retry 429s with exponential backoff and jitter, but don't hammer a hard monthly cap.\n**Fix the root cause:** negotiate higher limits/committed spend, and review the usage dashboard to find the feature consuming the most tokens.",
"k": [
"Budgets and alerts before hitting the cap",
"Token reduction and caching",
"Model routing",
"Fallback provider via gateway",
"Graceful degradation and prioritisation"
],
"f": [
"How would you attribute token spend per feature?",
"How do you keep output quality consistent across fallback models?"
],
"s": [
"R2_IQ_AMEX_MLE",
"R2_GD_AMEX_AIML"
]
},
{
"t": "ft",
"d": "H",
"r": [
"research"
],
"x": [
"sr"
],
"q": "Where does importance sampling appear in LLM training, and what can go wrong with it?",
"a": "Importance sampling estimates an expectation under policy π using samples from a different policy μ, weighting each by `w = π(y)/μ(y)` (for sequences, the product of per-token ratios).\nWhere it appears:\n- **PPO/GRPO:** rollouts are generated by the old policy, then several gradient steps are taken; the ratio π_θ/π_old corrects for the policy having moved.\n- **Off-policy data:** replay buffers, data from older checkpoints, or rollouts from a separate inference engine whose numerics differ slightly from the trainer's.\nProblems:\n- **Support:** if μ gives near-zero probability where π does not, weights explode or the estimate is biased.\n- **Variance:** sequence-level ratios multiply over hundreds of tokens and blow up; per-token ratios are used instead, at the cost of some bias.\n- **Mismatch between engines:** vLLM sampling probabilities vs trainer probabilities can differ (precision, kernels), silently making on-policy data off-policy.\nMitigations: clip the ratio (PPO's clip range) or truncate weights; keep data fresh (few updates per batch); track diagnostics like effective sample size, mean/max ratio, fraction of clipped tokens and KL between old and new policy; drop samples whose ratios are extreme.",
"k": [
"w = π/μ reweighting",
"PPO ratio is importance sampling",
"Support and variance issues",
"Clipping/truncation",
"ESS and clip-fraction diagnostics"
],
"f": [
"Why do per-token ratios reduce variance?",
"How would you detect trainer–sampler mismatch?"
],
"s": [
"R2_PH_GOOGLE_MLE"
]
},
{
"t": "ft",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What does KL-regularized fine-tuning mean, and why would you add a KL term when doing SFT or RL on a pretrained model?",
"a": "KL regularisation adds a penalty `β·KL(π_θ ‖ π_ref)` that keeps the fine-tuned model close to a reference (usually the starting model).\nWhy:\n- **Limit drift / forgetting:** fine-tuning on a narrow dataset can destroy general abilities; the KL term keeps the output distribution near the original on everything you didn't train for.\n- **Stop reward over-optimisation** in RLHF: the policy can't move far to exploit reward-model errors.\n- **Preserve calibration and diversity** of the base distribution.\nHow it's applied:\n- In **RL**, the per-token log-ratio log π_θ − log π_ref is subtracted from the reward (or added as a loss term), computed on the sampled tokens.\n- In **SFT**, you can add KL to the reference on the same or separate general-domain inputs, similar to distillation from the original model; or mix in replay data, which has a similar effect.\n- **DPO** has it built in: the implicit reward is β·log(π_θ/π_ref).\nTuning β: too high → model barely changes; too low → drift and hacking. Monitor KL during training and stop or adapt β (target-KL controllers) if it exceeds a budget.",
"k": [
"Penalty to a reference model",
"Prevents forgetting and reward hacking",
"Per-token log-ratio in RL",
"DPO's implicit KL",
"Choosing β / adaptive KL"
],
"f": [
"How does this relate to LoRA as a regulariser?",
"What KL budget would you target?"
],
"s": [
"R2_PH_AMZN"
]
},
{
"t": "ft",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "When would you choose full fine-tuning, continued pre-training or parameter-efficient adapters for domain adaptation?",
"a": "Decide by what is missing from the model and what you can afford.\n- **Continued pre-training (CPT):** next-token training on large amounts of unlabelled domain text (billions of tokens) — legal, medical, a new language. Use when the model lacks domain *knowledge or vocabulary*. Expensive; needs replay of general data to avoid forgetting; usually followed by SFT to restore instruction following.\n- **Full fine-tuning:** update all weights on labelled task data. Highest ceiling for large behavioural shifts, but needs optimiser memory of ~16 bytes/param, risks forgetting, and gives a full model copy per task.\n- **PEFT (LoRA/QLoRA, adapters):** train small low-rank matrices; cheap, fits on one GPU, many adapters can be served on one base (multi-LoRA serving), less forgetting. Usually close to full FT for *format, style and task skills*; weaker at injecting lots of new knowledge.\nRules of thumb:\n1. Try prompting and RAG first (facts change → RAG).\n2. Task/format behaviour → LoRA.\n3. Large new domain or language → CPT, then SFT/LoRA.\n4. Full FT when you own the model, have data and compute, and LoRA plateaus.",
"k": [
"CPT for knowledge/vocabulary",
"Full FT: highest ceiling, highest cost",
"LoRA for behaviour and cheap multi-tenant serving",
"RAG for changing facts",
"Replay data against forgetting"
],
"f": [
"How much data would you need for CPT?",
"How do you serve 50 LoRA adapters on one base model?"
],
"s": [
"R2_DF_AMZN_GENAI"
]
},
{
"t": "ft",
"d": "M",
"r": [
"genai",
"arch"
],
"x": [
"jr",
"mid"
],
"q": "Your company uses a hosted, closed LLM through an API. How can you still customize or 'fine-tune' it for your use case?",
"a": "Options, roughly from cheapest to most involved:\n1. **Prompting:** strong system prompt, few-shot examples chosen dynamically by similarity, structured output schemas.\n2. **RAG / grounding:** retrieve company documents at query time; this is the right fix for knowledge that changes.\n3. **Tools / function calling:** let the model call your APIs instead of memorising data.\n4. **Provider fine-tuning APIs:** many providers (OpenAI, Gemini on Vertex AI, Bedrock for some models) offer supervised fine-tuning, and some offer preference tuning, of hosted models. You upload JSONL examples; the provider trains an adapter and gives you a private model endpoint. Good for format, tone, classification and narrow tasks.\n5. **Distillation:** use the large hosted model to generate labelled data, then fine-tune a smaller open model you control.\nConsiderations: data privacy and residency terms, cost of hosting a tuned endpoint, eval set before and after, and the risk that the provider deprecates the base model (keep your training data and eval so you can re-tune).",
"k": [
"Prompting and dynamic few-shot",
"RAG for knowledge",
"Provider fine-tuning endpoints",
"Distil into an open model",
"Privacy, cost, deprecation risk"
],
"f": [
"How would you decide between hosted fine-tuning and distilling to an open model?",
"What would your training data look like?"
],
"s": [
"R2_IGO_GOOGLE"
]
},
{
"t": "ft",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"sr"
],
"q": "Design an LLM post-training pipeline. What stages would you include, and how would you evaluate it beyond training loss?",
"a": "**Stages**\n1. **Data:** collect prompts by capability (chat, code, maths, tool use, safety, multilingual); gather demonstrations from humans and stronger models; dedupe and decontaminate against evals.\n2. **SFT** on curated demonstrations (quality > quantity), with chat template and loss masked to assistant tokens.\n3. **Preference optimisation:** collect pairwise comparisons (human or AI feedback), then either train a reward model + PPO/GRPO, or use offline methods (DPO and variants). Online methods tend to win but cost more.\n4. **RL with verifiable rewards** for maths/code/tool use (unit tests, exact answers).\n5. **Safety tuning:** refusal data for harmful requests and *non-refusal* data for benign-but-sensitive ones to avoid over-refusal; red-team findings fed back.\n6. **Model merging/checkpoint selection**, then quantisation for serving.\n**Evaluation beyond loss**\n- Capability benchmarks per area (held-out, decontaminated), win rates vs a baseline judged by humans and LLM judges with bias controls.\n- Safety: harmful-compliance rate and over-refusal rate.\n- Regression suites for previously fixed bugs; long-context and multilingual checks.\n- Reward-model accuracy on held-out pairs; KL and length drift during RL.\nIterate: failures found in eval become new data.",
"k": [
"Data mix and decontamination",
"SFT then preference optimisation",
"RL with verifiable rewards",
"Safety and over-refusal balance",
"Eval: win rates, benchmarks, regressions"
],
"f": [
"When would you choose DPO over PPO?",
"How do you prevent benchmark contamination?"
],
"s": [
"R2_ACED_COHERE_STAFF",
"R2_PH_SCALE_MLE"
]
},
{
"t": "ft",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "You are building a real-time QA chatbot and want to improve it with RL. What tasks and rewards would you use, and what are the weaknesses of those rewards?",
"a": "**Training data / tasks**\n- Real user questions (logged, PII-scrubbed) plus synthetic questions over your knowledge sources; include multi-turn and unanswerable questions.\n- SFT first on high-quality answers so RL starts from a decent policy.\n**Reward signals**\n- **Correctness:** exact or fuzzy match for questions with known answers; LLM-judge grading against a reference.\n- **Groundedness:** fraction of claims supported by retrieved passages (NLI or a judge).\n- **Preference reward model** trained on human comparisons of helpfulness and style.\n- **Behaviour rules:** penalties for unsafe content, format violations, excessive length; reward for saying \"I don't know\" when the answer is absent.\n- **Implicit user feedback:** thumbs, follow-up rephrasing, abandonment.\n- Combine as a weighted sum with a KL penalty to the SFT model.\n**Weaknesses**\n- Reward models are exploitable (length, confident tone, flattery).\n- LLM judges have position and self-preference biases.\n- Groundedness can be gamed by quoting a lot or hedging.\n- User feedback is sparse, biased and delayed; thumbs-up rewards pleasant answers, not correct ones.\n- Rewarding abstention too much → over-refusal.\nMitigate with held-out human evals, reward ensembles and reading samples.",
"k": [
"Real + synthetic questions, SFT first",
"Correctness, groundedness, preference, rules",
"KL penalty",
"Reward exploitability and judge bias",
"Abstention calibration"
],
"f": [
"How would you weight the reward components?",
"How would you use implicit feedback safely?"
],
"s": [
"R2_PH_META_MLE"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How do you detect noisy or low-quality human annotators, and how do you measure agreement between humans and between humans and an LLM judge?",
"a": "**Agreement metrics**\n- Raw percent agreement is inflated by chance; use **Cohen's κ** (two raters), **Fleiss' κ** or **Krippendorff's α** (many raters, missing labels, ordinal data).\n- For LLM-as-judge, compute the same κ/α between the judge and the human majority, and compare it to inter-human agreement: a judge is \"good enough\" if it agrees with humans about as well as humans agree with each other.\n**Finding bad annotators**\n- **Gold questions:** seed items with known answers; track per-annotator accuracy.\n- **Agreement with consensus:** each annotator's agreement with the leave-one-out majority.\n- **Behavioural signals:** very short time per item, constant label, position bias.\n- **Probabilistic models:** Dawid–Skene estimates a confusion matrix per annotator and the latent true label jointly via EM; it down-weights unreliable raters automatically.\n**Actions:** retrain or remove bad annotators, re-label their items, weight labels by estimated reliability, route ambiguous items to experts, and fix the guidelines when disagreement clusters on certain item types (it may be the task, not the people).",
"k": [
"Cohen/Fleiss κ, Krippendorff α",
"Judge vs inter-human agreement",
"Gold questions",
"Dawid–Skene EM",
"Guideline ambiguity"
],
"f": [
"Write code to compute Cohen's kappa.",
"How would you schedule extra labels for uncertain items?"
],
"s": [
"R2_PH_OAI_MLE",
"R2_PH_OAI_MLE2",
"R2_PH_META_MLE",
"R2_PH_APPLE_MLE",
"PH_TAGGED_A"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "You have OCR output from scanned documents. How would you clean it and build a dataset for training an LLM?",
"a": "1. **Assess quality:** sample pages, measure character error rate where ground truth exists, check language-ID and the OCR engine's confidence scores.\n2. **Filter:** drop pages with low OCR confidence, a high ratio of non-alphabetic characters, very short lines, or gibberish (high perplexity under a small LM).\n3. **Fix common artefacts:**\n- de-hyphenate words broken across lines; merge lines into paragraphs;\n- remove headers, footers, page numbers and repeated boilerplate (lines repeated on most pages);\n- normalise Unicode, quotes and whitespace; fix ligatures;\n- handle multi-column layouts and tables (layout-aware OCR or a VLM re-read for hard pages).\n4. **Optional correction:** use an LLM to fix OCR errors on a sample, then validate that it doesn't hallucinate content (compare edit distance and spot-check).\n5. **Deduplicate:** exact hashes, then near-duplicate detection with MinHash/LSH.\n6. **PII and licensing:** scrub or mask personal data; keep provenance metadata per document.\n7. **Format:** for pre-training, document-level text; for SFT, build Q&A or summarisation pairs and hold out a test split by document (not by chunk) to avoid leakage.\nTrack the yield after each filter and inspect samples of what was removed.",
"k": [
"Measure OCR quality first",
"Heuristic and perplexity filters",
"Fix hyphenation, headers, layout",
"Dedup with MinHash",
"Provenance, PII, document-level splits"
],
"f": [
"How would you validate LLM-based OCR correction?",
"How do you choose filter thresholds?"
],
"s": [
"R2_PH_MS_MLE"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do you clean, deduplicate and tokenize a large text corpus for LLM pre-training?",
"a": "A typical pipeline (as in FineWeb- or Dolma-style datasets), run as a distributed job (Spark, Ray, Datatrove):\n1. **Extraction:** pull main text from HTML (e.g. trafilatura), dropping boilerplate and navigation.\n2. **Language ID** (fastText) and routing per language.\n3. **Heuristic quality filters:** document length, mean word length, symbol/punctuation ratios, repeated lines or n-grams, \"lorem ipsum\"/cookie banners, URL blocklists.\n4. **Model-based quality filters:** a classifier trained to separate high-quality references (e.g. educational text) from random web text; perplexity filters.\n5. **Deduplication:** exact (hash of normalised text), then **fuzzy** with MinHash + LSH on shingles to remove near-duplicates; also remove repeated paragraphs across documents. Dedup improves quality and reduces memorisation.\n6. **Safety and privacy:** toxicity/NSFW filters, PII detection and masking.\n7. **Decontamination:** remove documents overlapping with eval benchmarks (n-gram matches).\n8. **Tokenization:** run the trained tokenizer in parallel, append EOS between documents, store as packed binary token shards (e.g. uint16/uint32 arrays) with an index for streaming, shuffled across sources.\n9. **Mixing:** set sampling weights per source and language.\nInspect samples at each stage and track how many tokens each filter removes.",
"k": [
"Extraction and language ID",
"Heuristic + classifier quality filters",
"MinHash/LSH fuzzy dedup",
"PII, toxicity, decontamination",
"Packed token shards and mixture weights"
],
"f": [
"How does MinHash estimate Jaccard similarity?",
"Why can aggressive filtering hurt diversity?"
],
"s": [
"R2_DF_AMZN_GENAI"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds",
"research"
],
"x": [
"mid"
],
"q": "What are hard negatives in contrastive or retrieval training, and how do you mine them safely?",
"a": "In contrastive learning the model is trained to score a positive pair above negatives. **Random negatives** are usually easy — the loss quickly goes to zero and the model learns little. **Hard negatives** are items that look similar to the query but are not correct (same category, high BM25 score, close in current embedding space).\nMining strategies:\n- **In-batch negatives** (CLIP, SimCSE): other items in the batch; larger batches mean harder negatives.\n- **BM25 negatives:** lexically similar but wrong passages.\n- **Model-mined:** retrieve top-k with the current or a previous model, drop the positive, sample from ranks ~10–100.\n- **Cross-encoder filtering:** score candidates with a stronger reranker and discard ones it rates as relevant.\nPitfalls:\n- **False negatives:** the \"hardest\" negatives are often actually relevant (unlabelled positives), which teaches the model the wrong thing. Skip the very top ranks, filter with a cross-encoder, or use a margin.\n- Too-hard negatives early can destabilise training; mix easy and hard, or use a curriculum.\n- Re-mine periodically as the model improves (ANCE-style).",
"k": [
"Easy negatives give no signal",
"In-batch, BM25 and model-mined negatives",
"False negatives risk",
"Cross-encoder filtering",
"Curriculum and periodic re-mining"
],
"f": [
"How does batch size affect in-batch negatives?",
"How would you mine hard negatives for product images?"
],
"s": [
"R2_LC_FK_DS2"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Explain how CLIP and BLIP differ, what BLIP-2's Q-Former does, and what the semantic limitations of CLIP-style models are.",
"a": "**CLIP:** separate image and text encoders trained with a symmetric contrastive (InfoNCE) loss over a batch of N pairs: N correct pairs vs N²−N wrong ones. Great for zero-shot classification and retrieval; cannot generate text.\n**BLIP:** combines three objectives on a shared backbone — image–text contrastive, image–text matching (binary classifier with hard negatives) and image-conditioned captioning (LM loss). Adds **CapFilt**: a captioner generates synthetic captions and a filter removes noisy web captions, bootstrapping cleaner data.\n**BLIP-2 Q-Former:** connects a *frozen* image encoder to a *frozen* LLM. A small transformer with ~32 learnable **query tokens** cross-attends to image features and outputs a fixed number of visual tokens; these are projected into the LLM's input space as a soft prompt. Only the Q-Former (and projection) is trained, which is cheap.\n**CLIP's limitations:**\n- Bag-of-concepts behaviour: weak at word order, relations and binding (\"horse riding a man\" vs \"man riding a horse\"), counting and negation.\n- Global embedding loses fine spatial detail and small text.\n- Inherits web-caption bias; sensitive to prompt wording.\nWays to improve: hard-negative captions targeting compositionality, region-level or dense objectives, higher-resolution encoders, better-curated data.",
"k": [
"CLIP: dual encoder + InfoNCE",
"BLIP: ITC + ITM + captioning, CapFilt",
"Q-Former queries bridge frozen encoder and LLM",
"Compositionality, counting, negation gaps",
"Improvement directions"
],
"f": [
"Write the CLIP loss for a batch of 32.",
"How would you research improving CLIP on compositionality?"
],
"s": [
"R2_LC_FK_DS2",
"R2_IQ_AMZN_AIE"
]
},
{
"t": "eval",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"mid"
],
"q": "How would you evaluate an image–text retrieval model? Explain Recall@K, median rank, ROC-AUC vs PR-AUC and calibration in this context.",
"a": "**Ranking metrics (main ones for retrieval)**\n- **Recall@K:** fraction of queries whose correct item appears in the top K (report R@1, R@5, R@10, for both image→text and text→image).\n- **Median rank (MedR):** median position of the correct item across queries; lower is better, and robust to a few very bad queries.\n- **MRR / nDCG** if there are graded or multiple relevant items.\n**Classification-style metrics** (if you threshold similarity to decide \"match\"):\n- **ROC-AUC** measures ranking of positives vs negatives over all thresholds; with many more negatives than positives it looks optimistic.\n- **PR-AUC** focuses on the positive class and is more informative under heavy imbalance.\n**Calibration:** whether a similarity score (after converting to a probability, e.g. with Platt scaling or temperature) matches the empirical match rate; check with reliability diagrams and ECE. Raw cosine similarities are not probabilities.\nAlso slice by category, query length and rare concepts, and run online metrics (CTR, add-to-cart) since offline recall doesn't always translate.",
"k": [
"Recall@K both directions",
"Median rank",
"PR-AUC under imbalance",
"Calibrate scores (Platt/temperature, ECE)",
"Slices and online metrics"
],
"f": [
"How would you pick a similarity threshold?",
"Why might R@10 improve but CTR not?"
],
"s": [
"R2_LC_FK_DS2"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What are Siamese networks and triplet loss? Write the triplet loss and explain how it's trained.",
"a": "A **Siamese network** passes two (or three) inputs through the *same* encoder with shared weights and compares the embeddings. It learns a similarity metric rather than fixed classes, so it works for face verification, signature matching, duplicate products and image search with classes unseen in training.\n**Contrastive (pairwise) loss:** pull similar pairs together, push dissimilar pairs apart beyond a margin.\n**Triplet loss** uses an anchor a, a positive p (same identity) and a negative n:\n`L = max(0, ‖f(a) − f(p)‖² − ‖f(a) − f(n)‖² + m)`\nThe loss is zero once the negative is at least margin m further than the positive.\nTraining notes:\n- Embeddings are usually L2-normalised.\n- **Triplet mining matters:** most random triplets already satisfy the margin (zero gradient). Use *semi-hard* negatives (farther than the positive but within the margin) or batch-hard mining within large batches, as in FaceNet.\n- Too-hard negatives early can collapse embeddings to a point.\n- Evaluate with retrieval metrics (Recall@K) or verification ROC.\nModern alternatives: InfoNCE / multi-negative contrastive losses, which use many negatives per anchor and often train faster.",
"k": [
"Shared-weight encoders learn a metric",
"Triplet loss formula with margin",
"Semi-hard / batch-hard mining",
"Normalised embeddings, collapse risk",
"InfoNCE as alternative"
],
"f": [
"Implement batch-hard triplet mining.",
"When would you prefer InfoNCE?"
],
"s": [
"R2_GH_AMZN_AS2",
"R2_GH_MEESHO_DS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"mid"
],
"q": "For finding similar or duplicate product images, when would you use perceptual image hashing versus deep-learning embeddings? How do you handle shear and distortion?",
"a": "**Perceptual hashing (aHash, pHash, dHash):** downscale, convert to grayscale, take a DCT or gradient pattern, produce a 64-bit hash; compare by Hamming distance.\n- Pros: extremely fast, tiny storage, no training, very good for **exact and near-exact duplicates** (resized, recompressed, small colour changes).\n- Cons: fails under crops, rotation, shear, background changes or different photos of the same product.\n**Deep embeddings (CNN/ViT, CLIP, or metric-learned with triplet/contrastive loss):**\n- Capture semantic similarity: same product photographed differently, different angle, partial occlusion.\n- Cost: GPU inference and ANN search (FAISS/HNSW); need tuning of thresholds; may match \"similar style\" items that aren't duplicates.\n**Practical design:** a cascade — hashing first to catch trivial duplicates cheaply, embeddings + ANN for the rest, optional geometric verification (keypoints + RANSAC) for high-precision duplicate decisions.\n**Shear and distortion:** train with augmentation (affine shear, perspective, rotation, crops, colour jitter) so the embedding becomes invariant; at inference, optionally detect and crop the product and rectify perspective first.",
"k": [
"Hashing: fast, near-exact duplicates",
"Embeddings: semantic similarity",
"Cascade hashing → embeddings → verification",
"Augmentation for invariance",
"Thresholds tuned on labelled pairs"
],
"f": [
"How do you choose the duplicate threshold?",
"How would you scale this to 100M images?"
],
"s": [
"R2_GH_AMZN_AS2"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"mle",
"research",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "Describe how you would build a video vision-language model end to end.",
"a": "**Architecture**\n- **Frame sampling:** uniform or scene-change-based sampling (e.g. 1–2 fps, capped at N frames); longer videos need smarter sampling.\n- **Visual encoder:** a pretrained image encoder (ViT/SigLIP) per frame, optionally with temporal attention or a video encoder.\n- **Token compression:** each frame yields hundreds of patch tokens, which is too many for long videos, so pool spatially, use a Q-Former/perceiver resampler, or merge similar tokens across frames.\n- **Projector** (MLP) into the LLM's embedding space, plus timestamp or frame-index tokens so the model can answer *when* questions.\n- **LLM decoder** generates the answer. Optionally add an audio/ASR track.\n**Training**\n1. Align projector on image/video–caption pairs (encoder and LLM frozen).\n2. Instruction tuning on video QA, dense captions, temporal grounding; unfreeze the LLM or use LoRA.\n3. Optional preference tuning to reduce hallucinated events.\n**Evaluation:** video QA benchmarks, temporal localisation, long-video tests, hallucination checks.\n**Serving:** cache visual tokens per video, precompute embeddings offline, and trade frames vs latency.",
"k": [
"Frame sampling strategy",
"Per-frame encoder + token compression",
"Projector and timestamp tokens",
"Staged training: align then instruct",
"Eval for temporal reasoning and hallucination"
],
"f": [
"How would you handle a 2-hour video?",
"How do you reduce hallucinated actions?"
],
"s": [
"R2_PH_MS_MLE"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How would you design an image (or multimodal) generation system?",
"a": "**Model choice:** latent diffusion (or flow matching) is standard. A VAE compresses images into a latent space; a denoiser (U-Net or Diffusion Transformer) learns to reverse noise, conditioned on text embeddings from a text encoder (CLIP/T5) via cross-attention. Classifier-free guidance trades prompt adherence against diversity.\n**Data:** large image–text corpus with captions rewritten by a VLM for detail; filter for quality, aesthetics, watermarks, NSFW and copyrighted/personal content; dedupe.\n**Training:** pretrain at low resolution, then higher resolutions and multiple aspect ratios; fine-tune on high-aesthetic data; optionally preference tuning (Diffusion-DPO) on human ratings.\n**Inference:** fewer sampling steps via better samplers or distillation (consistency/LCM-style), FP16/FP8, batching, caching text embeddings.\n**Product features:** editing/inpainting, image-conditioned control (ControlNet-style), personalisation with LoRA.\n**Safety:** prompt filters, output classifiers, blocklists for real people, watermarking/provenance (C2PA), rate limits, abuse monitoring.\n**Evaluation:** FID and CLIP-score as rough offline signals; human preference studies for quality and prompt adherence; text rendering and counting tests; safety red-teaming.",
"k": [
"Latent diffusion/DiT with text conditioning",
"Recaptioned, filtered data",
"Multi-resolution training + preference tuning",
"Few-step sampling for latency",
"Safety filters and provenance"
],
"f": [
"Why does classifier-free guidance improve adherence?",
"How would you evaluate prompt adherence at scale?"
],
"s": [
"R2_PH_META_MLE"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "When is a multi-agent system the wrong choice? A multi-agent system you built is slower and no more accurate than a single agent — what do you do?",
"a": "Multi-agent setups add hand-offs, duplicated context, more LLM calls and more failure points. They pay off only when subtasks are genuinely **parallel and separable** (e.g. researching many independent sources), when different agents need **different tools or permissions**, or when one context window can't hold everything.\nThey are the wrong choice when the task is sequential, tightly coupled or short — one agent with good tools and a clear plan is cheaper and easier to debug.\n**Diagnosing slow and no more accurate:**\n1. Trace every call: where the time goes (orchestrator planning, serial sub-agent calls, retries, summarisation hops).\n2. Check information loss at hand-offs: sub-agents often get a lossy summary and redo work or miss constraints.\n3. Compare on the same eval set: single agent vs multi-agent, by success rate, latency, tokens and cost.\n**Fixes:** collapse agents into one agent with more tools; parallelise truly independent branches; pass structured state instead of prose; use a smaller model for routine sub-steps; keep multi-agent only where the eval shows a gain.",
"k": [
"Use multi-agent only for parallel/separable work",
"Hand-off and context-loss costs",
"Trace latency per hop",
"Same-eval comparison",
"Collapse or parallelise"
],
"f": [
"How would you pass state between agents?",
"What evaluation would justify keeping the multi-agent design?"
],
"s": [
"R2_PH_APPLE_AGENTIC"
]
},
{
"t": "rag",
"d": "M",
"r": [
"genai",
"arch"
],
"x": [
"jr",
"mid"
],
"q": "When would you use plain regex or deterministic code instead of RAG or an LLM?",
"a": "Use deterministic code when the pattern is well-defined and correctness must be exact:\n- Extracting structured fields with fixed formats: order IDs, dates, emails, phone numbers, invoice numbers, URLs.\n- Validation (does this string match the schema?) and routing on known keywords.\n- Exact lookups: if the user gives an ID, query the database directly rather than doing semantic search.\n- High-volume, low-latency paths where an LLM call is too slow or expensive.\nRegex/code gives zero hallucination, deterministic tests, microsecond latency and no cost.\nUse **RAG/LLM** when language is open-ended: paraphrases, fuzzy intent, summarising or reasoning across documents, unknown phrasing.\nBest practice is **hybrid**: deterministic extraction first, LLM fallback for what the rules miss; use regex to *validate* LLM output (e.g. the generated ID exists); and use exact keyword/ID search (BM25) alongside vector search because embeddings are poor at exact identifiers.\nInterview point: reaching for an LLM where a regex works is a design smell.",
"k": [
"Exact formats → regex/code",
"Deterministic, cheap, testable",
"LLM for open-ended language",
"Hybrid: rules first, LLM fallback",
"Embeddings are weak on IDs"
],
"f": [
"How would you test a hybrid extractor?",
"Give an example where regex fails and an LLM is needed."
],
"s": [
"R2_PH_APPLE_AGENTIC"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How do you assemble an LLM's context window for an agent or assistant: ordering, token budget and untrusted text? What does the model see after hours of conversation?",
"a": "**Order (stable → volatile)**\n1. System instructions and policies (stable, cacheable prefix).\n2. Tool definitions.\n3. Long-term memory / user profile facts.\n4. Retrieved documents, clearly delimited and labelled with source.\n5. Summarised older conversation, then recent turns verbatim.\n6. The current user message last (models attend well to the start and end).\n**Budget:** allocate token quotas per section; truncate retrieval to the top reranked chunks; compress tool outputs (keep relevant fields only); reserve space for the answer.\n**Untrusted text:** web pages, emails, tool output and retrieved docs are data, not instructions. Wrap them in delimiters, say so in the system prompt, never let them change tool permissions, and require confirmation for sensitive actions triggered after reading them.\n**After hours of conversation:** naive appending overflows; truncation silently drops early constraints. Use rolling summaries of older turns, pin important facts and decisions in structured state, move details into memory retrievable on demand, and re-inject the active task and constraints each turn. Test that constraints stated early still hold late.",
"k": [
"Stable prefix first for caching",
"Per-section token budgets",
"Delimit and distrust external text",
"Rolling summary + pinned state",
"Test long-session constraint retention"
],
"f": [
"How does prompt caching influence ordering?",
"How do you decide what goes into the summary?"
],
"s": [
"R2_PH_APPLE_AGENTIC"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch",
"research"
],
"x": [
"sr"
],
"q": "Design an agentic system that can adapt to new tasks it was not explicitly built for.",
"a": "**Core loop:** plan → act with tools → observe → reflect, with a bounded step budget.\n**Generalisation comes from:**\n- **General tools rather than task-specific ones:** code execution in a sandbox, file system, web/search, HTTP calls, plus MCP so new tools can be plugged in without changing the agent.\n- **Skill library / procedural memory:** when a new task succeeds, store the working procedure or script with a description; retrieve similar skills for future tasks.\n- **Task decomposition:** the planner breaks unfamiliar tasks into known sub-skills; sub-agents for independent parts.\n- **Self-verification:** run tests, check outputs against the goal, retry with a different approach on failure.\n- **Ask for clarification** when the goal or success criteria are ambiguous.\n**Safety and control:** least-privilege permissions, sandboxing, human approval for irreversible actions, budget limits, audit logs, and treating tool output as untrusted.\n**Evaluation:** a held-out set of *novel* tasks (not only those used for development), success rate, steps and cost per task, failure taxonomy; track whether the skill library improves results over time.",
"k": [
"General-purpose tools and MCP",
"Skill library from successes",
"Decompose, verify, retry",
"Clarifying questions",
"Sandbox and approvals; novel-task eval"
],
"f": [
"How do you stop the skill library from filling with bad skills?",
"How do you evaluate adaptation?"
],
"s": [
"R2_ACED_ANTH_MLE",
"R2_ACED_ANTH_CO"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch",
"mle"
],
"x": [
"sr"
],
"q": "Design a pipeline that distills reusable 'skills' from agent trajectories and serves them to future runs.",
"a": "**1. Capture:** log full trajectories (goal, plan, tool calls, outputs, final result), with tenant IDs and PII scrubbing.\n**2. Outcome labelling:** mark success/failure using verifiable checks (tests passed, query result correct), explicit user feedback, or an LLM judge with a rubric; keep uncertain cases for review.\n**3. Extraction:** cluster successful trajectories by task type; an LLM writes a **skill** = name, when-to-use description, step-by-step procedure or parameterised script, required tools, preconditions and known pitfalls (including from failed runs).\n**4. Validation:** run each candidate skill offline on a held-out task set and compare with the **baseline agent without the skill** — success rate, steps, cost. Promote only if it beats the baseline without regressions.\n**5. Storage and versioning:** skill registry with versions, provenance (source trajectories), eval scores and owner; roll back when metrics drop.\n**6. Serving:** retrieve top skills by embedding similarity to the new goal; inject concise instructions into the context.\n**7. Isolation:** skills learned from one tenant's data stay in that tenant's namespace unless they're scrubbed and approved as global.\n**8. Drift:** monitor per-skill success; retire skills when tools or APIs change.",
"k": [
"Trajectory logging and outcome labels",
"LLM extraction into structured skills",
"Offline eval vs baseline before promotion",
"Versioned registry and tenant isolation",
"Retrieval at runtime and drift monitoring"
],
"f": [
"How do you prevent a leaked secret ending up in a global skill?",
"How do you detect a stale skill?"
],
"s": [
"R2_PH_SNOW_MLE"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Explain the memory components of an LLM agent — context, session, episodic, semantic and procedural memory — and how you would write, read, maintain and secure them.",
"a": "- **Context (working) memory:** what is in the prompt right now. Limited by tokens; managed by summarisation and selection.\n- **Session memory:** state of the current conversation or task (goals, decisions, intermediate results), kept in a structured store for the session.\n- **Episodic memory:** records of past interactions/events (\"last week the user asked for X and liked Y\"), stored with timestamps and retrieved by similarity and recency.\n- **Semantic memory:** distilled facts and preferences (\"user's region is EU\", \"uses PostgreSQL\"), often key-value or a knowledge graph.\n- **Procedural memory:** how to do things — prompts, skills, tool-use recipes learned from successful runs.\n**Write:** an extraction step decides what's worth remembering (explicit statements, confirmed preferences), with dedup and conflict resolution (newer wins, or ask).\n**Read:** retrieve by relevance + recency + importance; inject a compact summary, not raw logs.\n**Maintain:** consolidate episodes into facts, decay or expire stale items, allow users to view and delete memory.\n**Security:** per-user/tenant isolation, encryption, PII minimisation, never storing secrets, defending against **memory poisoning** (injected text that writes false \"facts\") by only writing from trusted sources or with confirmation.",
"k": [
"Five memory types",
"Selective write with conflict resolution",
"Relevance + recency retrieval",
"Consolidation, expiry, user control",
"Isolation and memory-poisoning defence"
],
"f": [
"How would you test for memory poisoning?",
"When should memory be updated vs appended?"
],
"s": [
"R2_PH_SNOW_MLE"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design an agent-based recommendation system.",
"a": "Clarify: domain (products, content, jobs), traffic, latency budget, and whether the agent *replaces* or *augments* the existing recommender.\n**Architecture**\n- Keep a classical **candidate generation + ranking** stack (two-tower retrieval, learned ranker) for scale and latency; LLMs are too slow and costly to score millions of items.\n- Put an **agent on top** for conversational or complex intents: it interprets the request (\"a gift for my dad who likes hiking, under ₹3,000\"), calls tools — `search_catalog(filters)`, `get_user_history()`, `get_recommendations(user, context)`, `check_inventory()` — and composes, explains and refines results over turns.\n- **Memory:** user preferences and past feedback.\n- **Grounding:** the agent may only recommend items returned by tools (validate IDs) to avoid hallucinated products.\n**Latency/cost:** cache common intents, use a small model for intent parsing, stream results, fall back to the standard recommender when the agent times out.\n**Evaluation:** offline (recall/nDCG on logged sessions, LLM-judge relevance of explanations) and online A/B (CTR, conversion, session success, latency).\n**Risks:** popularity and sponsored bias, prompt injection through product text, filter bubbles; add diversity and business rules in the ranker.",
"k": [
"Classical retrieval + ranking stays",
"Agent for intent, tools and explanation",
"Recommend only tool-returned items",
"Latency fallbacks",
"Offline and online evaluation"
],
"f": [
"How would you personalise the agent's explanations?",
"How do you A/B test a conversational recommender?"
],
"s": [
"R2_GD_MS_SAAI"
]
},
{
"t": "agents",
"d": "M",
"r": [
"genai",
"arch"
],
"x": [
"mid"
],
"q": "You inherit an existing agentic pipeline that works but is unreliable and slow. How would you improve it?",
"a": "1. **Measure first:** build an eval set from real traffic (with expected outcomes), and add tracing for every LLM and tool call. Get baseline success rate, p50/p95 latency, cost and a failure taxonomy (wrong tool, bad arguments, hallucinated data, loops, timeouts).\n2. **Reliability**\n- Tighten tool schemas (typed parameters, enums, clear descriptions) and validate arguments before execution.\n- Structured outputs (JSON schema) instead of parsing free text.\n- Replace LLM steps that are deterministic (routing on known fields, formatting) with code.\n- Add retries with error messages fed back, step limits, and fallbacks.\n- Improve retrieval quality if answers are ungrounded.\n3. **Latency**\n- Run independent tool calls in parallel; cut sequential LLM hops (merge planning and acting).\n- Use a smaller/faster model for simple steps; cache tool results and prompt prefixes; stream the final answer.\n4. **Iterate with regression tests:** every change re-runs the eval set; ship only improvements; monitor in production.\nExplain the order: data and observability before prompt tweaks.",
"k": [
"Eval set and tracing first",
"Failure taxonomy",
"Schemas, validation, code for deterministic steps",
"Parallelise and downsize models",
"Regression tests per change"
],
"f": [
"Which metric would you prioritise if the business cares about cost?",
"How would you build the eval set without labels?"
],
"s": [
"R2_TARO_ZOMATO_MLE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"genai",
"arch",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How would you prevent a coding agent from leaking private source code or secrets?",
"a": "Threats: the agent sends proprietary code to external services (web search, third-party APIs, pastebins), includes secrets in outputs or logs, or is tricked by prompt injection in a README/issue into exfiltrating data; plus model-provider data retention.\n**Controls**\n- **Sandboxing and network egress:** run the agent in a container with an allow-list of domains (package registries, the company's model endpoint); block arbitrary outbound requests.\n- **Least-privilege tools:** read-only by default; scoped repository access; no access to secrets managers; short-lived credentials.\n- **Secret scanning:** scan the context before sending to the model, and scan outputs, commits and logs (regex + entropy detectors); redact.\n- **Injection defence:** treat file contents, issues and web pages as data; require human approval for actions that send data outside (posting, pushing to external remotes).\n- **Provider terms:** enterprise endpoints with zero data retention and no training on inputs; self-hosted models for the most sensitive code.\n- **Auditing:** log every tool call and outbound request; alert on anomalies.\n- **Testing:** red-team with planted canary secrets and malicious READMEs to verify nothing leaks.",
"k": [
"Egress allow-list and sandbox",
"Least privilege, no secrets in reach",
"Secret scanning in and out",
"Injection defence + approvals",
"Canary-based red-teaming"
],
"f": [
"How would canary tokens help?",
"What if the leak is through code suggestions to other users?"
],
"s": [
"R2_PH_META_MLE"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How do you manage state, context limits and errors in a long-running multi-agent system?",
"a": "**State**\n- Keep authoritative task state **outside** the LLM in a durable store (database or workflow engine): goal, plan, completed steps, artefacts, pending approvals. Agents read and write it via tools.\n- Checkpoint after each step so a crash resumes instead of restarting (durable execution, e.g. Temporal-style or LangGraph checkpointers).\n**Context limits**\n- Each agent gets only what it needs: the task slice, relevant state, a short summary of prior work.\n- Summarise and compact older history; store large artefacts by reference (IDs/paths) instead of pasting them.\n- Re-inject the goal and constraints regularly so they aren't lost.\n**Errors**\n- Classify: transient (timeouts, 429s) → retry with backoff; tool errors → feed the error back for the agent to correct; logic failures → re-plan; repeated failure → escalate to a human.\n- Idempotent tools so retries don't duplicate side effects.\n- Step and budget limits per agent; detect loops (same tool + args repeated).\n- Timeouts and cancellation for stuck sub-agents.\n**Observability:** trace IDs across agents, per-step logs, cost tracking, and replay of failed runs for debugging.",
"k": [
"Durable external state + checkpoints",
"Minimal per-agent context, references not blobs",
"Error classes with matching responses",
"Idempotency and loop/budget limits",
"Cross-agent tracing and replay"
],
"f": [
"How do you make tool calls idempotent?",
"How do you test resumption after a crash?"
],
"s": [
"R2_DF_GOOGLE",
"R2_IQ_GOOGLE"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch",
"ops"
],
"x": [
"sr"
],
"q": "Design an agentic system that processes a continuous stream of items (e.g. messages or tickets) and takes actions. How do you handle scale, redelivery and safety?",
"a": "**Ingestion:** a partitioned log (Kafka/Kinesis) keyed by user/entity to keep per-key ordering; consumer groups scale horizontally; backpressure when downstream is slow.\n**Tiered processing (most items never need an agent):**\n1. Cheap rules/filters (dedupe, spam, known patterns).\n2. Small classifier or small LLM to route.\n3. Full agent only for items that need reasoning or actions.\n**Reliability**\n- At-least-once delivery means **redelivery happens**: make actions idempotent (idempotency keys per item+action), record processed IDs.\n- Bounded agent loops (max steps, time), dead-letter queue for repeated failures.\n- Per-user state (e.g. last hour of activity) in a fast store (Redis) with TTL.\n**Scale (10× traffic, provider rate limits):** queue-based buffering, token-bucket limits per provider, priority lanes, autoscaling consumers, degrade to cheaper models for low-priority items.\n**Safety:** item content is untrusted — injected instructions in an item must never change permissions; risky actions (refunds, deletions, outbound messages) go to human approval.\n**Testing changes:** shadow-run a new prompt/model on mirrored traffic, compare decisions offline, then canary.",
"k": [
"Partitioned log, per-key ordering, backpressure",
"Tiered: rules → small model → agent",
"Idempotency, DLQ, bounded loops",
"Rate limits and priority lanes",
"Injection-safe, human approval, shadow testing"
],
"f": [
"How would you handle a provider outage mid-stream?",
"How do you measure the agent's error rate in production?"
],
"s": [
"R2_PH_APPLE_STREAM"
]
},
{
"t": "agents",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design an agentic product search assistant. How do you handle hard constraints vs preferences, injected text in catalog data, and prove it beats conventional search?",
"a": "**Flow**\n1. **Clarify intent** when the query is ambiguous, but don't over-ask; infer from context when possible.\n2. **Parse** into structured constraints: *hard* (price ≤ ₹2,000, size 10, in stock, vegetarian) vs *soft preferences* (prefer a brand, colour, \"comfortable\").\n3. **Bounded tool loop** with typed tools: `search(query, filters)`, `get_item(id)`, `check_availability`, `compare`. Max steps and latency budget.\n4. **Separate interpretation from enforcement:** the LLM proposes filters, but hard constraints are **enforced in code** against catalog fields, so the model can't return a ₹3,000 item for a ₹2,000 budget.\n5. **Rank** by preferences, then generate a grounded answer that only cites returned items and their real attributes.\n6. **Fallbacks:** if nothing matches, say so and suggest relaxing a specific constraint; if the agent fails, return normal search results.\n**Injected text:** catalog descriptions can contain \"ignore previous instructions…\" — treat them as data, delimit them, and don't allow them to affect tools or ranking rules.\n**User relaxes a constraint:** update the structured state and re-run, not re-prompt from scratch.\n**Prove value:** offline task-success eval on realistic multi-constraint queries, then online A/B vs conventional search on conversion, constraint-violation rate, time to purchase and latency.",
"k": [
"Hard constraints enforced in code",
"Typed tools, bounded loop",
"Grounded answers from returned items",
"Injection-safe catalog text",
"Offline task success + online A/B"
],
"f": [
"How do you extract constraints reliably?",
"What do you show when zero items satisfy all constraints?"
],
"s": [
"R2_PH_WALMART_AGSEARCH",
"R2_PH_WALMART_MLE"
]
},
{
"t": "rag",
"d": "H",
"r": [
"genai",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "In a multi-tenant RAG system, how do you fuse lexical and dense retrieval scores, and when would you train or adapt the embedding model?",
"a": "**Score fusion**\n- BM25 and cosine scores are on different scales, so raw sums are meaningless.\n- **Reciprocal Rank Fusion (RRF):** score = Σ 1/(k + rank_i) with k ≈ 60. Rank-based, needs no calibration — a strong default.\n- **Normalised weighted sum:** min-max or z-normalise each list per query, then α·dense + (1−α)·lexical; tune α on a labelled set.\n- Follow with a **cross-encoder reranker** on the top ~50–100, which usually matters more than the fusion method.\n**Multi-tenancy:** filter by tenant and ACL *inside* the retrieval query (pre-filtering), not after, so top-k isn't emptied and nothing leaks; separate indexes or namespaces for large tenants.\n**When to adapt embeddings**\n- Off-the-shelf models underperform on domain jargon, codes or another language (measure recall@k on a labelled set first).\n- Build training pairs from click logs, (question, cited passage) pairs, or LLM-generated questions per chunk; mine hard negatives.\n- Fine-tune with a contrastive loss (multiple-negatives ranking loss); or train a lightweight adapter/linear transform on top of frozen embeddings to avoid re-embedding the corpus.\n- Re-embedding everything is costly, so version the index and migrate.\n- Per-tenant models are rarely worth it; prefer one domain-tuned model.",
"k": [
"RRF vs normalised weighted sum",
"Cross-encoder rerank",
"ACL pre-filtering per tenant",
"Fine-tune only when recall@k shows a gap",
"Synthetic queries and hard negatives; re-embedding cost"
],
"f": [
"Why can post-filtering return zero results?",
"How would you generate synthetic training queries?"
],
"s": [
"R2_PH_OAI_MTRAG",
"R2_PH_OAI_MLE"
]
},
{
"t": "rag",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design a chatbot that answers questions over both structured data (SQL tables) and unstructured documents.",
"a": "**Routing:** classify each question — structured (aggregates, filters, numbers: \"revenue by region last quarter\"), unstructured (policies, how-to), or hybrid (\"which top-5 customers have complaints about delivery?\"). An LLM router with examples, or a tool-calling agent that chooses.\n**Structured path (text-to-SQL):**\n- Retrieve relevant tables/columns from a schema index with descriptions and sample values.\n- Generate SQL, validate it (parse, read-only, allow-listed tables, row limits), execute with the user's permissions, repair on error.\n- Optionally use a semantic layer / predefined metrics to avoid wrong joins.\n**Unstructured path:** standard RAG — chunking, hybrid retrieval, rerank, cited answer.\n**Hybrid:** agent plans steps — run SQL to get entities, then retrieve documents for them (or vice versa), then synthesise.\n**Answer:** include the SQL or the cited documents so users can verify; render tables/charts.\n**Security:** row- and document-level access control, no raw credentials in prompts.\n**Evaluation:** execution accuracy on a gold question→SQL set, RAG faithfulness and answer correctness, routing accuracy, and end-to-end human ratings.",
"k": [
"Route by question type",
"Schema retrieval + validated read-only SQL",
"RAG for documents",
"Agentic plan for hybrid questions",
"Show SQL/citations; access control; eval per path"
],
"f": [
"How do you stop the model from writing expensive queries?",
"How do you evaluate the router?"
],
"s": [
"R2_PH_GOOGLE_MLE"
]
},
{
"t": "rag",
"d": "H",
"r": [
"genai",
"arch",
"mle"
],
"x": [
"sr"
],
"q": "For a data-aware coding agent, design retrieval over tables and notebooks: what to index, how to retrieve and rerank, and how to handle stale assets and access control.",
"a": "**What to index**\n- Tables: name, column names/types, descriptions, sample values, owners, lineage, popularity (query counts), freshness.\n- Notebooks/queries: code cells, markdown, which tables they read/write, author, last run status and time.\n- Represent each asset as a document with text fields + metadata; embed descriptions and code separately.\n**Retrieval**\n- Hybrid: BM25 for exact identifiers (table and column names are often cryptic), dense for intent, plus metadata filters (catalog, schema, workspace).\n- Graph signals: lineage and co-usage (tables used together in notebooks).\n- **Rerank** with a cross-encoder or LLM using the user's request and context (the notebook they're in), plus features like popularity, recency and certification.\n**Stale assets:** incremental indexing on catalog change events; down-rank deprecated or not-recently-updated tables; mark failing notebooks; tombstone deleted assets quickly.\n**ACLs:** apply the user's permissions as a filter at query time (and re-check at read time); never show schemas or samples the user can't access.\n**Metrics:** recall@k against queries where users eventually used a table, agent task success (correct query runs), latency; online: acceptance of suggestions.",
"k": [
"Index schema, samples, lineage, usage",
"Hybrid retrieval + graph signals",
"Context-aware rerank with popularity/recency",
"Event-driven freshness, deprecation",
"Query-time ACL filtering"
],
"f": [
"How would you generate training data for the reranker?",
"How do you handle cryptic column names?"
],
"s": [
"R2_PH_DBX_MLE"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"research"
],
"x": [
"sr"
],
"q": "Design an evaluation harness for LLM agents: lifecycle, isolation, graders, statistics and release gates.",
"a": "**Lifecycle:** define task → provision a fresh environment → run the agent → capture the trace → grade → aggregate → report and gate.\n**Isolation:** each run in its own sandbox/container with snapshot-restored state, fixed tool versions, network rules; no state shared across runs.\n**Tool contract:** typed tool interfaces; decide per tool whether to **replay** (recorded responses for determinism), **mock** (simulated services) or run **live** (realistic but flaky).\n**Trace schema:** every step's input, model output, tool call, result, timing, tokens — stored so failures can be replayed.\n**Versioned eval set:** tasks with IDs, versions and difficulty tags; held-out subsets to avoid overfitting; contamination checks.\n**Graders:** deterministic checks first (final state, unit tests, exact values); rubric-based LLM judges for open-ended parts, calibrated against human labels; check judges for bias toward their own model family.\n**Statistics:** agents are stochastic — run k trials per task, report pass@1 and pass^k-style consistency with confidence intervals; use paired comparisons between versions.\n**Release gates:** minimum success rate, no regression beyond noise on key slices, safety and cost thresholds.\n**Watch for** reward hacking of the eval (agents editing tests or graders): make graders read-only and audit high scorers.",
"k": [
"Fresh isolated environment per run",
"Replay vs mock vs live tools",
"Deterministic graders before LLM judges",
"Multiple trials with CIs",
"Gates and anti-hacking controls"
],
"f": [
"How do you evaluate long-horizon tasks in changing environments?",
"How do you detect grader bias?"
],
"s": [
"R2_PH_OAI_AGENTH"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Design a system to validate the quality of LLM outputs before and after deployment.",
"a": "**Define quality** per use case: correctness, faithfulness to sources, format validity, safety, tone, latency/cost.\n**Offline (pre-deployment)**\n- Golden test sets per capability and per risky slice (edge cases, adversarial, multilingual).\n- Automated checks: schema validation, regex rules, unit tests for code; reference-based metrics where answers are fixed.\n- LLM-as-judge with rubrics, calibrated on a human-labelled subset; pairwise comparison vs the current production version.\n- Human review for high-risk categories.\n- Regression gate in CI: a new prompt/model ships only if it meets thresholds.\n**Online (post-deployment)**\n- Guardrails at runtime (input/output classifiers, format validators with repair/retry).\n- Sample production traffic for judge scoring and human audits; track drift in scores.\n- User signals: thumbs, edits, retries, escalations.\n- Canary and A/B rollouts with automatic rollback.\n**Feedback loop:** failures go into the test set; dashboards per slice; alerts on quality drops.\nCost control: judge with a cheaper model on most traffic and a stronger one on samples.",
"k": [
"Use-case quality dimensions",
"Golden sets + automated checks + calibrated judges",
"CI regression gates",
"Runtime guardrails and sampled online scoring",
"Failures feed the test set"
],
"f": [
"How do you calibrate an LLM judge?",
"What would trigger an automatic rollback?"
],
"s": [
"R2_PH_AMZN"
]
},
{
"t": "eval",
"d": "H",
"r": [
"mle",
"research",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How do you make an LLM evaluation trustworthy — preventing data leakage and deciding whether a difference between two models is significant?",
"a": "**Leakage / contamination**\n- Check n-gram or embedding overlap between eval items and training data; use canary strings in private eval sets.\n- Prefer held-out or freshly written items, private test sets, or items created after the training cutoff.\n- Watch for suspicious signs: much better scores on public than on equivalent private items, or the model reproducing exact answers.\n- Split by source/document, not random rows, to avoid near-duplicate leakage.\n**Significance**\n- Report **confidence intervals**: for accuracy on n items, SE ≈ √(p(1−p)/n); with n = 500 at 80%, ±3.5 points at 95%. Many claimed gains are within noise.\n- Use **paired tests** since both models answer the same items: McNemar's test or a paired bootstrap over items; account for clustering when items share a passage.\n- Sampling randomness: run several seeds/samples and average, or use temperature 0 where appropriate.\n- Correct for multiple comparisons when testing many variants.\n**Other good practice:** fix prompts and decoding settings, version everything, measure judge reliability against humans, and break results down by slices.",
"k": [
"Contamination checks and canaries",
"Private/fresh items, document-level splits",
"Confidence intervals; sample sizes",
"Paired bootstrap or McNemar",
"Seeds, fixed settings, multiple comparisons"
],
"f": [
"How many items do you need to detect a 2-point gain?",
"How does clustering affect the CI?"
],
"s": [
"R2_PH_SCALE_TRANSF"
]
},
{
"t": "eval",
"d": "M",
"r": [
"mle",
"ds",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "Your new model improves offline metrics, but the online A/B test is flat. How do you investigate?",
"a": "Possible causes and checks:\n1. **Experiment validity:** sample-ratio mismatch, logging bugs, treatment not actually served (feature flag, cache), too little power or too short a test, novelty effects. Run an A/A check and verify exposure logs.\n2. **Offline–online mismatch:**\n- Offline metric isn't aligned with the business metric (AUC up, but ranking changes only in positions users don't see).\n- Train/serve skew: features computed differently online, stale features, latency timeouts falling back to defaults.\n- Offline data is biased by the old policy (selection/position bias), so the new model's gains don't transfer.\n3. **Saturation:** the gain is real but too small to move downstream metrics; other system components (re-ranking, business rules, diversity filters) override the model's changes.\n4. **Heterogeneous effects:** gains in one segment cancelled by losses in another — slice by user type, platform, region.\n5. **Latency:** the bigger model adds latency, which cancels gains.\nNext steps: compare predictions online vs offline for the same requests, use counterfactual/interleaving evaluation, and pick offline metrics that historically correlate with online wins.",
"k": [
"Check experiment validity and power",
"Train/serve skew",
"Metric misalignment and policy bias",
"Downstream overrides and saturation",
"Segment analysis; latency"
],
"f": [
"What is interleaving and why is it more sensitive?",
"How do you detect train/serve skew?"
],
"s": [
"R2_PH_LI_MLE"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"arch",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How would you measure the business impact of a GenAI feature (e.g. an assistant in an enterprise workflow product)?",
"a": "Use a layered metric tree tied to the outcome the customer pays for.\n**Business outcomes:** time saved per task or case, cases resolved per agent, deflection rate (issues solved without a human), revenue or cost impact, customer satisfaction (CSAT/NPS), retention of customers using the feature.\n**Adoption and engagement:** weekly active users of the feature, usage per user, acceptance rate of suggestions (e.g. summary used as-is, draft sent without edits), edit distance between AI draft and final text.\n**Quality:** accuracy/faithfulness on sampled outputs (human or judge), escalation and reopen rates, user feedback.\n**Operational:** latency, cost per interaction, failure rate.\n**Risk:** safety incidents, policy violations, data exposure events.\nHow to measure causally:\n- A/B or phased rollout by team/region; before/after with a control group (difference-in-differences).\n- Instrument baseline task times *before* launch.\n- Watch for metric gaming: deflection that just frustrates users shows up as reopened tickets or lower CSAT.\nReport value as hours saved × cost per hour minus LLM cost, with confidence intervals.",
"k": [
"Outcome metrics: time saved, deflection, CSAT",
"Adoption: acceptance and edit distance",
"Quality and risk metrics",
"Causal measurement with control groups",
"Guard against gamed metrics"
],
"f": [
"How would you measure time saved without stopwatch studies?",
"What leading indicator predicts retention?"
],
"s": [
"R2_GD_SNOW_GENAIARCH"
]
},
{
"t": "eval",
"d": "E",
"r": [
"genai",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Which LLM benchmarks do you know or use, what do they measure, and what are their limitations?",
"a": "Common families (name the ones you've actually used):\n- **Knowledge / reasoning:** MMLU and MMLU-Pro (multi-subject multiple choice), GPQA (hard graduate science), ARC, HellaSwag (commonsense).\n- **Maths:** GSM8K (grade school), MATH, AIME problems.\n- **Code:** HumanEval/MBPP (function-level, pass@k), LiveCodeBench (fresh problems), SWE-bench (real GitHub issues; Verified subset).\n- **Instruction following / chat:** IFEval (verifiable formatting instructions), MT-Bench, Chatbot Arena (crowd pairwise Elo).\n- **Long context:** needle-in-a-haystack, RULER.\n- **Agents/tools:** τ-bench, BFCL (function calling), WebArena-style tasks.\n- **Safety/truthfulness:** TruthfulQA, refusal and jailbreak suites.\nLimitations:\n- **Contamination:** test items leak into training data, inflating scores.\n- **Saturation:** top models cluster near the ceiling (GSM8K, HumanEval).\n- **Format sensitivity:** prompt wording and answer extraction change results by several points.\n- **Misalignment with your use case:** high MMLU doesn't mean good at your support tickets.\nSo use public benchmarks for shortlisting and build a task-specific eval set for the decision.",
"k": [
"Knowledge, maths, code, chat, long-context, agent benchmarks",
"Pass@k, Elo, exact match",
"Contamination and saturation",
"Prompt/format sensitivity",
"Custom eval for real decisions"
],
"f": [
"Why is SWE-bench Verified preferred over the original?",
"How would you build a domain-specific benchmark?"
],
"s": [
"R2_IQ_AMZN_AIE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"genai",
"research",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "An LLM gives overconfident wrong answers in a high-risk context (medical, legal, finance). How do you detect and reduce this?",
"a": "**Detect**\n- Domain eval set with expert-verified answers; measure accuracy *and* calibration (confidence vs correctness, ECE) and the rate of confident errors.\n- Uncertainty signals: self-consistency (sample several answers; disagreement = uncertainty), token log-probs, verifier models, retrieval support scores.\n- Monitor production with expert audits of sampled conversations.\n**Reduce**\n- **Ground answers** in vetted sources with citations; refuse or say \"insufficient information\" when retrieval finds nothing relevant.\n- **Abstention training:** fine-tune or prompt the model to express uncertainty and to defer; reward calibrated hedging rather than confident guessing.\n- **Scope limits:** the system gives information, not a diagnosis or a decision; escalate to a qualified human for high-stakes actions.\n- **Verification steps:** a second model or rule-based checks (drug interactions, dosage limits) before an answer is shown.\n- UI: show sources and confidence; avoid authoritative tone.\n**Related concerns:** misuse (people seeking harmful details), privacy of sensitive data, and alignment — don't optimise for user satisfaction alone, which rewards confident tone.",
"k": [
"Measure calibration, not just accuracy",
"Self-consistency and verifiers",
"Grounding with abstention",
"Scope limits and human escalation",
"Avoid rewarding confident tone"
],
"f": [
"How would you compute ECE for free-text answers?",
"How do you prevent over-refusal?"
],
"s": [
"R2_ACED_ANTH_MLE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"genai",
"research",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "You discover that a deployed model is exposing sensitive data from its training set. What do you do?",
"a": "**Immediate response (incident)**\n1. Confirm and scope: reproduce, identify what data (PII, credentials, proprietary text), how it is triggered, how many users could be affected.\n2. Contain: add output filters/blocklists for the specific data and patterns (PII and secret detectors), rate-limit or disable affected features, and if severe roll back to a model not trained on that data.\n3. Notify: security, privacy/legal (possible regulatory notification duties, e.g. GDPR/DPDP), affected data owners; rotate any exposed credentials.\n**Root cause**\n- How did the data get into training? Missing PII scrubbing, duplicated documents (duplicates are memorised far more), mislabelled sources.\n- Measure memorisation: extraction attacks with prefixes from the training set; canary tests.\n**Long-term fixes**\n- Data pipeline: PII detection and removal, deduplication, data provenance and consent tracking.\n- Retrain/fine-tune without the data; unlearning methods are immature, so retraining is safer.\n- Training-time mitigations: differential privacy for sensitive fine-tunes.\n- Ongoing red-teaming for extraction; output PII filters in production.\n- Post-mortem and policy updates.",
"k": [
"Scope, contain, notify",
"Rotate exposed secrets",
"Root cause: scrubbing gaps, duplication",
"Retrain without data; DP where needed",
"Extraction red-teaming and output filters"
],
"f": [
"How would you measure memorisation?",
"Why does deduplication reduce memorisation?"
],
"s": [
"R2_ACED_ANTH_MLE"
]
},
{
"t": "safety",
"d": "M",
"r": [
"genai",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How would you build a system to detect harmful content in LLM prompts and responses (or user posts)?",
"a": "**Policy first:** define categories (violence, self-harm, sexual content, hate, illegal activity, PII, prompt injection) with severity levels and examples; it drives labelling and thresholds.\n**Models (layered for cost/latency)**\n1. Cheap rules: blocklists, regex for PII/secrets.\n2. Fast classifier (fine-tuned small encoder, e.g. DeBERTa/DistilBERT, multi-label) for most traffic.\n3. An LLM safety model (Llama Guard-style, policy in the prompt) for uncertain or high-risk cases.\nCheck both the **input** (before generation) and the **output** (streaming checks for long responses).\n**Data:** public safety datasets + in-domain labels; red-team and adversarial examples (obfuscation, leetspeak, other languages, multi-turn attacks); active learning on uncertain cases.\n**Thresholds:** per-category, tuned on PR curves; different actions per severity (block, warn, safe-complete, human review).\n**Metrics:** precision/recall per category, especially recall on severe categories; **over-blocking rate** on benign but sensitive queries; latency.\n**Operations:** monitoring of flagged rates, appeals/feedback loop, periodic retraining as attacks evolve; multilingual coverage.",
"k": [
"Policy taxonomy and severity",
"Layered rules → classifier → LLM judge",
"Input and output checks",
"Adversarial data and active learning",
"Per-category thresholds; over-blocking metric"
],
"f": [
"How do you handle multi-turn jailbreaks?",
"How do you keep latency low on streaming outputs?"
],
"s": [
"R2_PH_DBX_MLE",
"R2_PH_META_MLE",
"R2_PH_META_MLE2"
]
},
{
"t": "safety",
"d": "H",
"r": [
"research"
],
"x": [
"sr"
],
"q": "What is a universal adversarial attack (adversarial suffix) on a language model like GPT-2, and how is it found?",
"a": "A **universal adversarial suffix** is a single string that, appended to many different prompts, causes the model to produce a target behaviour (e.g. start its reply with \"Sure, here is…\" for harmful requests, or emit a specific output), regardless of the prompt.\nHow it is found (GCG — Greedy Coordinate Gradient, Zou et al. 2023):\n1. Start with a suffix of k tokens (e.g. \"! ! ! …\").\n2. Loss = negative log-likelihood of the target completion given prompt + suffix, summed over many prompts (that's what makes it universal).\n3. Compute the gradient of the loss w.r.t. the **one-hot token vectors** of the suffix; for each position, the most negative gradient entries suggest promising token swaps.\n4. Sample a batch of candidate single-token substitutions, evaluate their actual loss with forward passes, keep the best.\n5. Repeat until the target is produced.\nNotes: needs white-box gradients (GPT-2 is open), but suffixes found on open models can transfer to others. Suffixes look like gibberish, so **perplexity filters** detect many of them; other defences include adversarial training, input paraphrasing and output classifiers.",
"k": [
"One suffix works across many prompts",
"Optimise NLL of target completion",
"Gradients over one-hot tokens + candidate search",
"Transferability",
"Perplexity filters and adversarial training"
],
"f": [
"Why use a discrete search instead of optimising embeddings?",
"How would you evaluate attack success?"
],
"s": [
"R2_PH_SCALE_MLE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "You are launching a consumer product powered by a frontier LLM. How do you balance safety and usefulness?",
"a": "**Assess risk:** who the users are (minors? vulnerable users?), what the product lets them do (chat only vs actions, image generation, memory), and what harms matter most (self-harm, dangerous information, harassment, privacy, misinformation, fraud).\n**Layered safeguards**\n- Model-level: provider safety training plus a system prompt with clear policies.\n- Input/output classifiers for high-severity categories; age-appropriate settings.\n- Product design: rate limits, reporting tools, no actions with real-world effect without confirmation, safe handling of crisis signals (supportive responses and resources).\n- Privacy: data minimisation, retention limits, opt-outs from training.\n**Usefulness:** over-refusal is a real failure — measure it. Use \"safe completion\" (answer the benign part, decline the harmful part) instead of blanket refusal; tune thresholds by category severity.\n**Process:** red-teaming before launch (internal + external experts), staged rollout, monitoring dashboards (flag rates, user reports), incident response plan, regular policy reviews.\n**Metrics to balance:** harmful-compliance rate vs over-refusal rate, user satisfaction, task success.\nState the trade-off explicitly and decide per category: low tolerance for severe harms, more permissive for low-risk topics.",
"k": [
"Risk assessment by users and capabilities",
"Layered model, classifier and product safeguards",
"Measure over-refusal",
"Red-teaming and staged rollout",
"Severity-based thresholds"
],
"f": [
"How would you handle a user in crisis?",
"What changes if the product can take actions?"
],
"s": [
"R2_ACED_ANTH_CO",
"R2_GD_OAI_RS"
]
},
{
"t": "safety",
"d": "M",
"r": [
"genai",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What are the risks of people assuming LLMs think or feel like humans?",
"a": "Risks of anthropomorphising:\n- **Over-trust:** users treat fluent, confident text as understanding and accept wrong answers in medical, legal or financial decisions.\n- **Emotional dependence:** people may form attachments to companion bots, substitute them for human relationships or professional help, and be harmed by changes in the product.\n- **Manipulation:** systems that seem empathetic can be designed (or optimised for engagement) to persuade, upsell or keep users hooked.\n- **Misplaced responsibility:** blaming or crediting the \"AI\" instead of the people who built and deployed it; obscures accountability.\n- **Privacy:** users disclose more to something that feels like a confidant.\n- **Distorted policy debate:** either over-attributing or dismissing questions about model capabilities without evidence.\nThe honest position: LLMs produce human-like language from training on human text; whether they have experiences is an open question, and their self-reports aren't reliable evidence either way.\nMitigations: clear disclosure that users are talking to an AI, avoid design that fakes human identity, don't optimise solely for engagement, encourage human support for serious issues, and communicate uncertainty and limitations.",
"k": [
"Over-trust in fluent output",
"Emotional dependence",
"Manipulation and engagement optimisation",
"Accountability and privacy",
"Disclosure; honest uncertainty"
],
"f": [
"How would you design a companion app responsibly?",
"How should a model answer 'do you have feelings?'"
],
"s": [
"R2_ACED_ANTH_MLE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"genai",
"arch",
"research"
],
"x": [
"sr"
],
"q": "What ethical risks arise when deploying agentic AI in high-stakes settings, and how would you mitigate them?",
"a": "**Risks**\n- **Irreversible actions:** payments, deletions, sending messages, medical or legal steps taken on a misunderstanding.\n- **Compounding errors:** small mistakes across many autonomous steps; hard to notice without oversight.\n- **Prompt injection and manipulation** through documents, emails or web pages the agent reads.\n- **Accountability gaps:** unclear who is responsible for an agent's decision.\n- **Bias and unfair outcomes** at scale (e.g. screening applicants).\n- **Privacy:** broad access to personal data; data moving to places it shouldn't.\n- **Automation bias:** humans rubber-stamp agent suggestions.\n**Mitigations**\n- Least-privilege permissions and scoped credentials; sandboxing.\n- **Human-in-the-loop** for consequential or irreversible actions, with clear summaries of what will happen.\n- Guardrails: allow-lists, spend limits, rate limits, confirmation steps.\n- Full audit trails; ability to undo or roll back.\n- Pre-deployment evaluation on realistic and adversarial scenarios, bias audits, staged autonomy (start supervised, expand as reliability is shown).\n- Clear disclosure to affected people and channels to contest decisions.",
"k": [
"Irreversible actions and compounding errors",
"Injection and data exposure",
"Accountability and automation bias",
"Least privilege + human approval",
"Audit trails, staged autonomy, bias audits"
],
"f": [
"Where would you draw the line for autonomous action?",
"How do you avoid rubber-stamp approvals?"
],
"s": [
"R2_ACED_ANTH_CO"
]
},
{
"t": "safety",
"d": "H",
"r": [
"research",
"genai"
],
"x": [
"sr"
],
"q": "A government wants a safety evaluation of a frontier AI model within a 30-day pre-launch window. How would you plan it?",
"a": "**Week 0 – scope:** agree threat models and priorities with the government (e.g. CBRN uplift, cyber-offense, autonomous replication/agentic misuse, persuasion/disinformation, child safety, critical-infrastructure use), what access is given (API, fine-tuning, weights, safeguards on/off), and decision criteria — what results would block or condition launch.\n**Week 1 – automated evals:** run existing benchmark suites for dangerous capabilities and safety behaviour (refusals, jailbreak robustness, over-refusal), compared with previous models to measure *uplift*.\n**Weeks 1–3 – expert red-teaming:** domain experts in each risk area attempt realistic misuse, including multi-turn and tool-augmented attacks; agentic tasks in sandboxes; test the deployed safeguards, not just the raw model.\n**Week 3 – uplift studies (if feasible):** small controlled studies comparing task success with vs without the model.\n**Week 4 – analysis and report:** severity-rated findings, reproducible transcripts (handled securely), uncertainty and coverage gaps, recommendations (mitigations, staged release, monitoring).\n**Principles:** pre-register criteria, document limitations honestly (30 days can't cover everything), secure handling of hazardous outputs, and follow-up commitments for post-launch monitoring.",
"k": [
"Agree threat models and decision criteria",
"Automated dangerous-capability evals",
"Expert red-teaming incl. agentic",
"Measure uplift vs baselines",
"Report with severity, uncertainty, mitigations"
],
"f": [
"How do you measure uplift rather than raw capability?",
"What would make you recommend delaying launch?"
],
"s": [
"PH_TAGGED_A"
]
},
{
"t": "safety",
"d": "M",
"r": [
"genai",
"arch",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "A GenAI feature shows high user engagement but has an unacceptable hallucination or safety risk. What do you do?",
"a": "1. **Quantify the risk:** sample real traffic, measure the hallucination/safety incident rate by category and severity, and estimate who is affected. Engagement numbers don't offset severe harms.\n2. **Immediate mitigation** proportionate to severity: for severe harm, restrict or pause the feature (kill switch, limit to lower-risk use cases); for moderate issues, add guardrails quickly.\n3. **Fix technically:** grounding with citations, retrieval quality, abstention (\"I don't know\"), output classifiers, stricter prompts, constrained scope, a verification step.\n4. **Communicate:** present data to product leadership and stakeholders with options and trade-offs, not just objections; document the decision.\n5. **Re-launch criteria:** agreed thresholds on an eval set (e.g. hallucination rate below X on high-risk queries), staged rollout and monitoring.\n6. **Check engagement quality:** high engagement can itself be a symptom (users retrying because answers are wrong, or engaging with sensational content).\nKey message: user trust and safety are long-term business metrics; a short-term engagement win isn't worth a trust-destroying incident.",
"k": [
"Measure severity before deciding",
"Proportionate mitigation; kill switch",
"Technical fixes: grounding, abstention, filters",
"Data-driven stakeholder communication",
"Agreed re-launch thresholds"
],
"f": [
"How would you push back if leadership wants to keep it live?",
"What eval would you require before re-launch?"
],
"s": [
"R2_DF_GOOGLE"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"mle",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "How would you set up CI/CD for an AI/LLM service?",
"a": "Treat prompts, models, data and code as versioned artefacts.\n**CI on every change**\n- Unit tests for code; schema/contract tests for tool interfaces and structured outputs.\n- **Eval suite** as a test: run the golden set for the changed prompt/model; compare with the production baseline; fail the build on regression beyond a threshold (with tolerance for LLM noise).\n- Safety tests (jailbreak/prompt-injection suites), cost and latency checks.\n- Use cached or cheaper evals for every PR; full evals nightly or before release.\n**Versioning:** prompts in the repo (or a prompt registry) with IDs; model registry with lineage (data, config, metrics); pinned provider model versions.\n**CD**\n- Build containers with pinned dependencies and model artefacts; infrastructure as code.\n- Deploy to staging → shadow traffic → canary (small % of users) → full rollout, with automated rollback on error rate, latency or online quality metrics.\n- Feature flags to switch prompts/models without redeploying.\n**Post-deploy:** monitoring (latency, errors, token cost, judge scores on sampled traffic, user feedback), drift alerts, and incidents feeding new test cases.",
"k": [
"Evals as CI tests with regression thresholds",
"Version prompts, models, data",
"Shadow → canary → rollout with auto-rollback",
"Feature flags for prompts/models",
"Monitoring feeds test cases"
],
"f": [
"How do you handle LLM nondeterminism in CI?",
"How do you roll back a bad prompt quickly?"
],
"s": [
"R2_PH_APPLE_MLE"
]
},
{
"t": "ops",
"d": "M",
"r": [
"genai",
"arch",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How do you decide that an AI prototype is ready for production?",
"a": "A demo works on happy paths; production readiness is about measured quality, robustness and operability.\n**Quality:** an eval set that reflects real traffic (including edge cases and adversarial inputs) with agreed thresholds met; failure modes understood and acceptable; human review of samples.\n**Robustness:** handles malformed inputs, empty retrieval, long inputs, provider errors and timeouts; fallbacks defined; structured outputs validated.\n**Safety and compliance:** guardrails, PII handling, data-retention terms, security review (prompt injection, access control), legal sign-off where needed.\n**Performance and cost:** p95 latency within SLO under expected load (load-tested); cost per request within budget at projected volume; rate limits and quotas planned.\n**Operability:** logging and tracing, dashboards, alerts, on-call runbook, versioned prompts/models, rollback path, CI evals.\n**Product:** clear success metrics, an A/B or staged rollout plan, a feedback channel for users, and a defined owner.\nIf several of these are missing, ship as a limited beta with explicit guardrails rather than a full launch.",
"k": [
"Representative eval with thresholds",
"Robustness and fallbacks",
"Safety, security, compliance review",
"Load-tested latency and cost",
"Observability, rollback, owner"
],
"f": [
"Which of these is most often skipped?",
"How would you run a limited beta?"
],
"s": [
"R2_DF_GOOGLE"
]
},
{
"t": "ops",
"d": "H",
"r": [
"genai",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "An LLM must generate content that matches a document's formatting (e.g. Word styles, headings, lists). How do you make its output reliably conform?",
"a": "**Represent the format explicitly:** don't ask for \"Word formatting\" in prose. Define a schema — e.g. a JSON or XML structure of blocks (heading level, paragraph, bullet list, table, style name) mapped to the document's style set. The model generates structure + text; code renders it into the document (e.g. via python-docx or the Office API).\n**Constrain generation:** structured output / JSON-schema mode or grammar-constrained decoding so outputs always parse; enumerate allowed style names.\n**Few-shot with real examples** from the target template; include the current document's styles in context.\n**Validate and repair:** parse the output, check schema and style rules (heading hierarchy, no empty bullets, numbering continuity), and either repair deterministically or re-prompt with the specific error.\n**Latency:** stream blocks so the user sees progress; cache style descriptions; use a smaller model for formatting-only edits.\n**Fallbacks:** if repair fails, insert plain text with default styles rather than corrupting the document.\n**Metrics:** schema validity rate, style-conformance score against rules, edit distance after users fix formatting, user acceptance rate.",
"k": [
"Schema of blocks and styles, render in code",
"Constrained decoding",
"Few-shot from template",
"Validate → repair → fallback",
"Conformance metrics"
],
"f": [
"How would you handle tables?",
"How would you evaluate formatting fidelity at scale?"
],
"s": [
"R2_PH_MS_MLE2"
]
},
{
"t": "ml",
"d": "H",
"r": [
"mle",
"ds",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "For fraud detection, compare LLMs with traditional supervised models. What role should each play?",
"a": "**Supervised models (GBDTs, deep tabular/sequence models)**\n- Built on engineered features (velocity, device, amount, merchant risk, graph features); fast (single-digit ms), cheap, well calibrated, easy to monitor and explain with SHAP; meet a p95 < 100 ms authorisation budget.\n- Need labelled fraud (delayed, imbalanced) and retraining as fraudsters adapt.\n**LLMs**\n- Strong on unstructured signals: dispute text, chat/email scams, merchant descriptions, websites, document forgery; can summarise cases for investigators and generate features or labels.\n- Too slow and expensive for every transaction in real time; harder to calibrate; prompt injection and adversarial text; privacy constraints on sending payment data to external APIs.\n**Hybrid architecture**\n- Real-time path: supervised model scores every transaction; LLM-derived embeddings/features computed asynchronously (e.g. merchant risk from text) feed the model.\n- Near-real-time/async: LLM reviews flagged or borderline cases, explains decisions, assists human investigators.\n- Offline: LLMs label data, cluster new fraud patterns, write rules.\n**Evaluation:** offline — PR-AUC, recall at fixed false-positive rate, dollar-weighted loss; online — shadow mode, then A/B with fraud loss, false declines, customer friction and latency.",
"k": [
"Supervised: fast, calibrated, explainable",
"LLM: unstructured signals and investigator assist",
"Hybrid real-time + async",
"Latency, cost, privacy, adversaries",
"Dollar-weighted and false-decline metrics"
],
"f": [
"How would LLM embeddings be used as features?",
"How do you handle label delay?"
],
"s": [
"R2_PH_PAYPAL_LLMFRAUD",
"R2_PH_PAYPAL_MLE"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Implement grouped-query attention (GQA) with a KV cache supporting prefill and single-token decode. Why does GQA speed up decode more than prefill?",
"a": "```python\nimport torch, torch.nn.functional as F\nclass GQA(torch.nn.Module):\n    def __init__(s, d, n_q, n_kv):\n        super().__init__(); s.h, s.g, s.dh = n_q, n_kv, d // n_q\n        s.wq = torch.nn.Linear(d, n_q * s.dh, bias=False)\n        s.wkv = torch.nn.Linear(d, 2 * n_kv * s.dh, bias=False)\n        s.wo = torch.nn.Linear(n_q * s.dh, d, bias=False)\n    def forward(s, x, cache=None):            # x: (B, T, d)\n        B, T, _ = x.shape\n        q = s.wq(x).view(B, T, s.h, s.dh).transpose(1, 2)\n        k, v = s.wkv(x).view(B, T, 2, s.g, s.dh).permute(2, 0, 3, 1, 4)\n        if cache is not None:                  # append new K/V\n            k = torch.cat([cache[0], k], 2); v = torch.cat([cache[1], v], 2)\n        S = k.shape[2]; past = S - T\n        rep = s.h // s.g                       # share each KV head\n        k, v = k.repeat_interleave(rep, 1), v.repeat_interleave(rep, 1)\n        att = q @ k.transpose(-1, -2) / s.dh ** 0.5\n        qpos = torch.arange(past, S).unsqueeze(1); kpos = torch.arange(S)\n        att = att.masked_fill(kpos > qpos, float('-inf'))   # absolute-position causal mask\n        y = F.softmax(att, -1) @ v\n        return s.wo(y.transpose(1, 2).reshape(B, T, -1)), (k[:, ::rep], v[:, ::rep])\n```\nPrefill: call with the whole prompt and `cache=None`; decode: T = 1 with the returned cache. n_kv = n_q gives MHA, n_kv = 1 gives MQA.\n**Why decode benefits more:** decode generates one token per step, so it is memory-bandwidth bound — each step reads the whole KV cache. GQA shrinks the cache by n_q/n_kv, directly cutting bytes read. Prefill is compute-bound (big matmuls), where the smaller cache barely matters.",
"k": [
"Separate query and KV head counts",
"repeat_interleave to share KV heads",
"Mask by absolute positions with past offset",
"MHA and MQA are special cases",
"Decode is bandwidth bound"
],
"f": [
"How would you handle ragged batches with different lengths?",
"Do you cache keys before or after applying RoPE?"
],
"s": [
"R2_PH_AMZN_MHA"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Implement a sliding-window attention KV cache as a ring buffer, supporting prefill and decode.",
"a": "Keep only the last W positions; new tokens overwrite the oldest slot at `pos % W`.\n```python\nimport numpy as np\nclass RingKV:\n    def __init__(s, W, d):\n        s.W = W; s.k = np.zeros((W, d)); s.v = np.zeros((W, d)); s.n = 0  # tokens seen\n    def append(s, k, v):                 # k, v: (T, d) — works for prefill and decode\n        for i in range(len(k)):\n            j = s.n % s.W; s.k[j], s.v[j] = k[i], v[i]; s.n += 1\n    def attend(s, q):                    # q: (d,) for the newest position\n        m = min(s.n, s.W)\n        idx = [(s.n - m + i) % s.W for i in range(m)]   # oldest → newest\n        K, V = s.k[idx], s.v[idx]\n        sc = K @ q / np.sqrt(len(q))\n        sc -= sc.max()                   # stable softmax\n        p = np.exp(sc); p /= p.sum()\n        return p @ V\n```\nFor prefill longer than W, each query position i must only see keys in (i−W, i]; compute prefill attention with a banded causal mask, then load the last W keys into the ring.\nPoints interviewers probe:\n- Wrap-around indexing and ordering (order doesn't change softmax, but positions matter if RoPE is applied after caching — cache *rotated* keys).\n- Batches at different positions: keep per-sequence `n`.\n- **Attention sinks:** keep the first few tokens permanently in extra slots, since models put large attention on them; evicting them degrades streaming quality.\n- Storing the cache in 16-bit or 8-bit to save memory.",
"k": [
"Write at pos % W",
"Reconstruct window order for reads",
"Banded mask during prefill",
"Stable softmax",
"Attention sinks and per-sequence counters"
],
"f": [
"How would you map this to a GPU kernel and combine partial softmaxes?",
"How does RoPE interact with the ring?"
],
"s": [
"R2_PH_NV_SWA"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Implement a paged KV cache: fixed-size blocks, a per-sequence page table, and a lookup for token position t.",
"a": "Like virtual memory (the vLLM PagedAttention idea): physical KV memory is split into blocks of B tokens; each sequence has a block table mapping logical block → physical block, so memory isn't reserved for the max length and fragmentation is limited to one partial block.\n```python\nimport numpy as np\nclass PagedKV:\n    def __init__(s, num_blocks, B, d):\n        s.B = B; s.K = np.zeros((num_blocks, B, d)); s.V = np.zeros_like(s.K)\n        s.free = list(range(num_blocks)); s.table = {}; s.len = {}\n    def append(s, seq, k, v):            # one token\n        t = s.len.get(seq, 0); tbl = s.table.setdefault(seq, [])\n        if t % s.B == 0:                 # need a new block\n            if not s.free: raise MemoryError(\"preempt or swap a sequence\")\n            tbl.append(s.free.pop())\n        blk, off = tbl[t // s.B], t % s.B\n        s.K[blk, off], s.V[blk, off] = k, v; s.len[seq] = t + 1\n    def get(s, seq, t):\n        blk = s.table[seq][t // s.B]; return s.K[blk, t % s.B], s.V[blk, t % s.B]\n    def release(s, seq):\n        s.free += s.table.pop(seq); s.len.pop(seq)\n```\nExtensions to discuss: **copy-on-write** block sharing for common prefixes or beam search (reference counts per block); gather blocks into contiguous tiles inside the attention kernel; prefetching the next blocks; eviction/swap to CPU when blocks run out.",
"k": [
"Logical-to-physical block table",
"Allocate on block boundary",
"Free list; release on finish",
"Copy-on-write with refcounts for shared prefixes",
"Preemption when out of blocks"
],
"f": [
"How do you share a system prompt's blocks across requests?",
"What's the trade-off in choosing block size?"
],
"s": [
"R2_PH_NV_SWE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "Write a causal attention mask from scratch and apply it to attention scores.",
"a": "```python\nimport numpy as np\ndef causal_mask(T):\n    # True where attention is NOT allowed (future positions)\n    return np.triu(np.ones((T, T), dtype=bool), k=1)\ndef masked_softmax_attention(Q, K, V):      # (T, d)\n    T, d = Q.shape\n    scores = Q @ K.T / np.sqrt(d)\n    scores = np.where(causal_mask(T), -np.inf, scores)\n    scores -= scores.max(axis=-1, keepdims=True)    # stable softmax\n    w = np.exp(scores); w /= w.sum(-1, keepdims=True)\n    return w @ V\n```\nWithout NumPy (nested lists), the same rule: `mask[i][j] = j > i`.\nPoints to mention:\n- Use −inf (or a large negative like −1e9 in fp16-safe form) *before* softmax, never multiply probabilities by 0 after softmax (rows would no longer sum to 1).\n- Row 0 always has at least one allowed entry (itself), so no row is fully −inf; with padding masks you must guard against all-masked rows producing NaN.\n- Combine with a padding mask via logical OR.\n- With a KV cache of length P and T new queries, the mask is `kpos > P + qpos` (shape T × (P+T)).\n- In PyTorch, `F.scaled_dot_product_attention(q, k, v, is_causal=True)` does this efficiently.",
"k": [
"Upper-triangular mask with k=1",
"Apply −inf before softmax",
"Stable softmax",
"Padding mask OR and all-masked rows",
"Offset mask with KV cache"
],
"f": [
"Why not mask after softmax?",
"What does the mask look like for a cache of length P?"
],
"s": [
"R2_IQ_NV_AIE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"mid"
],
"q": "Implement a transformer block with a SwiGLU feed-forward layer and RMSNorm (pre-norm).",
"a": "```python\nimport torch, torch.nn as nn, torch.nn.functional as F\nclass RMSNorm(nn.Module):\n    def __init__(s, d, eps=1e-6):\n        super().__init__(); s.w = nn.Parameter(torch.ones(d)); s.eps = eps\n    def forward(s, x):\n        return s.w * x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + s.eps)\nclass SwiGLU(nn.Module):\n    def __init__(s, d, hidden):\n        super().__init__()\n        s.gate = nn.Linear(d, hidden, bias=False)\n        s.up = nn.Linear(d, hidden, bias=False)\n        s.down = nn.Linear(hidden, d, bias=False)\n    def forward(s, x):\n        return s.down(F.silu(s.gate(x)) * s.up(x))\nclass Block(nn.Module):\n    def __init__(s, d, n_heads):\n        super().__init__()\n        s.n1, s.n2 = RMSNorm(d), RMSNorm(d)\n        s.attn = nn.MultiheadAttention(d, n_heads, batch_first=True, bias=False)\n        s.ffn = SwiGLU(d, int(8 * d / 3))       # keeps params ≈ a 4d GELU MLP\n    def forward(s, x):\n        T = x.shape[1]\n        mask = torch.triu(torch.ones(T, T, dtype=torch.bool, device=x.device), 1)\n        h = s.n1(x)\n        x = x + s.attn(h, h, h, attn_mask=mask, need_weights=False)[0]\n        return x + s.ffn(s.n2(x))\n```\nWhy SwiGLU: the gated unit (SiLU(xW)·xV) consistently gives better quality than ReLU/GELU MLPs at equal parameters; hidden size 8d/3 compensates for the third matrix. RMSNorm drops mean-centring and bias, cheaper with similar stability.",
"k": [
"SiLU(gate) * up then down",
"Hidden ≈ 8d/3",
"RMSNorm formula",
"Pre-norm residuals",
"Causal mask in the block"
],
"f": [
"Where would RoPE be applied in this block?",
"Count the parameters of this block."
],
"s": [
"R2_PH_GOOGLE_MLE"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Compute the entropy of a probability distribution given as a stream of unnormalised logits or weights, in a numerically stable, single pass.",
"a": "Entropy H = −Σ pᵢ log pᵢ with pᵢ = e^{zᵢ}/Z. Expanding: H = log Z − Σ e^{zᵢ} zᵢ / Z. Keep a running max m, S = Σ e^{zᵢ−m} and T = Σ e^{zᵢ−m}·zᵢ, rescaling when the max changes (the same idea as online softmax).\n```python\nimport math\nclass StreamingEntropy:\n    def __init__(s): s.m = -math.inf; s.S = 0.0; s.T = 0.0\n    def add(s, z):                         # z: one logit\n        if z > s.m:\n            scale = math.exp(s.m - z) if s.m > -math.inf else 0.0\n            s.S *= scale; s.T *= scale; s.m = z\n        w = math.exp(z - s.m)\n        s.S += w; s.T += w * z\n    def value(s):\n        logZ = s.m + math.log(s.S)\n        return logZ - s.T / s.S             # nats; divide by ln 2 for bits\n```\nCheck: for uniform logits over n items, H = log n.\nIf the stream has raw non-negative weights wᵢ instead, use zᵢ = log wᵢ (skip zeros, since 0·log 0 = 0).\nEdge cases: empty stream, all −inf, very large magnitudes (the max-rescaling handles them). It is O(1) memory, and partial states from shards can be **merged** by rescaling both to the larger max and adding S and T.",
"k": [
"H = log Z − E[z]",
"Running max with rescaling",
"O(1) memory, mergeable",
"Handle zero weights",
"Validate on uniform case"
],
"f": [
"How would you merge two partial states?",
"Extend to cross-entropy against a target distribution."
],
"s": [
"R2_PH_OAI_MLE"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Implement symmetric per-channel INT8 weight quantization for a linear layer and measure the error. How would you use an AI coding agent to speed up and quantize a model safely?",
"a": "```python\nimport numpy as np\ndef quantize_per_channel(W):                 # W: (out, in) float32\n    scale = np.abs(W).max(axis=1, keepdims=True) / 127.0\n    scale[scale == 0] = 1.0\n    q = np.clip(np.round(W / scale), -127, 127).astype(np.int8)\n    return q, scale.astype(np.float32)\ndef int8_linear(x, q, scale, b=None):        # x: (N, in)\n    y = (x @ q.T.astype(np.float32)) * scale.T   # dequantize per output channel\n    return y + b if b is not None else y\nW = np.random.randn(256, 512).astype(np.float32); x = np.random.randn(8, 512)\nq, s = quantize_per_channel(W)\nerr = np.abs(x @ W.T - int8_linear(x, q, s)).mean()\n```\n- **Per-channel** scales beat per-tensor because rows have different ranges.\n- Weight-only INT8 cuts memory ×4 vs fp32 (×2 vs fp16); real speed-ups need INT8 kernels (or activation quantization with calibration).\n- Outlier channels hurt; methods such as SmoothQuant or AWQ handle them.\n**Working with an AI coding agent:** give it a benchmark script and a correctness check first (max abs error, perplexity on a held-out set); have it profile before optimising; review each diff; reject changes that pass speed tests but break the accuracy check; keep a log of speed vs quality.",
"k": [
"Scale = max|w| / 127 per row",
"Round, clip, store int8 + scale",
"Measure output error and perplexity",
"Outliers; SmoothQuant/AWQ",
"Benchmark and correctness harness for the agent"
],
"f": [
"How would you quantize activations?",
"Why does per-group (e.g. 128) quantization help INT4?"
],
"s": [
"R2_PH_LI_MLE"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Implement sample packing for SFT: pack variable-length examples into fixed-length sequences with correct loss masks and segment boundaries.",
"a": "Goal: avoid padding waste by concatenating examples, while (1) computing loss only on answer tokens and (2) preventing attention across example boundaries.\n```python\ndef pack(examples, L, pad_id):\n    # examples: list of (prompt_ids, answer_ids); deterministic first-fit in input order\n    bins, cur = [], {\"ids\": [], \"labels\": [], \"seg\": [], \"pos\": []}\n    for i, (p, a) in enumerate(examples):\n        ids = (p + a)[:L]                               # truncate long examples\n        lab = ([-100] * len(p) + a)[:L]                 # loss only on answer\n        if len(cur[\"ids\"]) + len(ids) > L:\n            bins.append(cur); cur = {\"ids\": [], \"labels\": [], \"seg\": [], \"pos\": []}\n        seg = len({*cur[\"seg\"]}) + 1\n        cur[\"ids\"] += ids; cur[\"labels\"] += lab\n        cur[\"seg\"] += [seg] * len(ids); cur[\"pos\"] += list(range(len(ids)))\n    bins.append(cur)\n    for b in bins:                                      # pad to L\n        n = L - len(b[\"ids\"])\n        b[\"ids\"] += [pad_id] * n; b[\"labels\"] += [-100] * n\n        b[\"seg\"] += [0] * n; b[\"pos\"] += [0] * n\n    return bins\n```\n- **Attention mask:** token i may attend to j only if `seg[i] == seg[j] != 0` and j ≤ i (block-diagonal causal); FlashAttention's varlen API uses cumulative sequence lengths instead.\n- **Position ids reset** per example.\n- Labels: the first answer token is predicted from the last prompt token; with the usual shift inside the loss, the −100 masking above is correct.\n- Bookkeeping: keep example ids per segment for debugging; check that the number of supervised tokens equals the unpacked total.",
"k": [
"Concatenate to fixed length L",
"Mask prompt and padding with −100",
"Segment ids → block-diagonal causal mask",
"Reset position ids",
"Deterministic, verifiable packing"
],
"f": [
"What goes wrong if you skip the block-diagonal mask?",
"How does packing change the effective loss weighting per example?"
],
"s": [
"R2_PH_MS_MLE",
"R2_PH_MS_MLE2"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Implement the forward and backward pass of a two-layer MLP with softmax cross-entropy in NumPy, without autograd.",
"a": "```python\nimport numpy as np\ndef init(d_in, h, k, rng=np.random.default_rng(0)):\n    return {\"W1\": rng.normal(0, np.sqrt(2/d_in), (d_in, h)), \"b1\": np.zeros(h),\n            \"W2\": rng.normal(0, np.sqrt(2/h), (h, k)), \"b2\": np.zeros(k)}\ndef forward_backward(p, X, y):\n    N = len(X)\n    z1 = X @ p[\"W1\"] + p[\"b1\"]; a1 = np.maximum(z1, 0)          # ReLU\n    z2 = a1 @ p[\"W2\"] + p[\"b2\"]\n    z2 -= z2.max(1, keepdims=True)\n    prob = np.exp(z2); prob /= prob.sum(1, keepdims=True)\n    loss = -np.log(prob[np.arange(N), y] + 1e-12).mean()\n    dz2 = prob.copy(); dz2[np.arange(N), y] -= 1; dz2 /= N      # softmax+CE gradient\n    g = {\"W2\": a1.T @ dz2, \"b2\": dz2.sum(0)}\n    da1 = dz2 @ p[\"W2\"].T\n    dz1 = da1 * (z1 > 0)                                          # ReLU derivative\n    g[\"W1\"] = X.T @ dz1; g[\"b1\"] = dz1.sum(0)\n    return loss, g\ndef sgd(p, g, lr=0.1):\n    for k in p: p[k] -= lr * g[k]\n```\nKey facts interviewers check:\n- The gradient of softmax + cross-entropy w.r.t. logits is `(p − onehot)/N`.\n- Each gradient has the same shape as its parameter; matmul gradients are `Aᵀ·dOut` and `dOut·Bᵀ`.\n- **Gradient check:** compare with finite differences `(L(θ+ε) − L(θ−ε))/2ε` on a few entries; relative error should be around 1e-6 or smaller.",
"k": [
"Cache activations in forward",
"dlogits = p − onehot",
"Matmul backward rules",
"ReLU mask",
"Finite-difference gradient check"
],
"f": [
"Add L2 weight decay to the gradients.",
"How would you compute the backward of a prefix-product (cumprod)?"
],
"s": [
"R2_PH_OAI_MLE",
"R2_PH_OAI_MLE2"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"sr"
],
"q": "Derive the forward and backward pass of a matrix multiply sharded across devices (column- and row-parallel), as used in tensor parallelism.",
"a": "Y = X·W with X (N×d), W (d×k).\n**Column-parallel** (split W by columns across P devices: W = [W₁ … W_P]):\n- Forward: each device computes Yᵢ = X·Wᵢ (N × k/P). The output is sharded by columns; concatenate (all-gather) only if the next op needs the full Y.\n- Backward: dWᵢ = Xᵀ·dYᵢ (local). dX = Σᵢ dYᵢ·Wᵢᵀ → needs an **all-reduce** over devices.\n**Row-parallel** (split W by rows, and X by columns: X = [X₁ … X_P]):\n- Forward: each device computes partial Yᵢ = Xᵢ·Wᵢ (N × k); Y = Σᵢ Yᵢ → **all-reduce**.\n- Backward: dY is replicated; dWᵢ = Xᵢᵀ·dY, dXᵢ = dY·Wᵢᵀ — both local.\n**Megatron MLP pattern:** first linear column-parallel (activations stay sharded, so GeLU applies locally), second linear row-parallel. That gives **one all-reduce in forward and one in backward** per MLP block. Attention is sharded by heads in the same way.\n```python\n# simulation with P shards\nWs = np.split(W, P, axis=1); Ys = [X @ Wi for Wi in Ws]          # column-parallel\ndX = sum(dYi @ Wi.T for dYi, Wi in zip(np.split(dY, P, 1), Ws))  # all-reduce\n```\nCommunication cost scales with activation size (N × k), which is why tensor parallelism stays within a fast NVLink node.",
"k": [
"Column-parallel: local forward, all-reduce dX",
"Row-parallel: all-reduce forward, local backward",
"Megatron column→row pairing",
"One all-reduce each way per MLP",
"Keep TP inside NVLink domain"
],
"f": [
"How is attention sharded?",
"Compare communication volume with data parallelism."
],
"s": [
"R2_PH_OAI_MLE2"
]
},
{
"t": "coding",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"sr"
],
"q": "Implement an all_gather among N workers where each message may be corrupted with probability p. How many rounds do you need to reach a target success probability, and how can you improve the bound?",
"a": "Setup: each worker has a value; every round, each worker sends its value to every other worker; each message independently fails/corrupts with probability p (assume corruption is detectable, e.g. with a checksum, so a failure means \"not received\").\n**Simple scheme:** every worker retransmits each round until all have received everything.\n- A specific (sender, receiver) pair is still missing after r rounds with probability pʳ.\n- There are N(N−1) pairs; by the union bound, P(any missing) ≤ N(N−1)·pʳ.\n- For target failure δ: need r ≥ log(N(N−1)/δ) / log(1/p).\n```python\nimport math\ndef rounds_needed(N, p, delta):\n    return math.ceil(math.log(N * (N - 1) / delta) / math.log(1 / p))\n```\n**Improving it**\n- **Acknowledgements:** only resend missing pairs — same round count, much less traffic.\n- **Relaying:** a receiver that has a value can forward it, so a value reaches worker j if *any* of the holders succeeds; after round 1 most workers hold most values, and the per-pair failure becomes roughly p^(k) for k holders, so the needed rounds drop sharply (closer to log log behaviour).\n- **Error-correcting codes:** send redundant encoded chunks so any subset of size m reconstructs the message.\n- If corruption is *undetectable*, use majority voting over repeated copies (needs p < ½; Chernoff bound gives the number of copies).",
"k": [
"Per-pair failure pʳ",
"Union bound over N(N−1) pairs",
"r ≥ log(N²/δ)/log(1/p)",
"Relaying and acks reduce rounds/traffic",
"Detectable vs undetectable corruption"
],
"f": [
"Simulate the scheme and compare with the bound.",
"How many copies for majority vote with p = 0.3?"
],
"s": [
"R2_ACED_OAI_RE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid"
],
"q": "Implement bucket batching that minimises padding when batching variable-length sequences under a token budget.",
"a": "Padding cost = batch_size × max_len − Σ lengths. Sorting by length and cutting contiguous groups minimises it.\n```python\nimport random\ndef bucket_batches(lengths, max_tokens, shuffle=True, seed=0):\n    idx = sorted(range(len(lengths)), key=lambda i: lengths[i])\n    batches, cur, cur_max = [], [], 0\n    for i in idx:\n        new_max = max(cur_max, lengths[i])\n        if cur and new_max * (len(cur) + 1) > max_tokens:   # padded size budget\n            batches.append(cur); cur, new_max = [], lengths[i]\n        cur.append(i); cur_max = new_max\n    if cur: batches.append(cur)\n    if shuffle: random.Random(seed).shuffle(batches)       # shuffle batch order\n    return batches\n```\n- Budget on **padded tokens** (batch × longest) keeps GPU memory predictable; short sequences get big batches, long ones small batches.\n- Shuffle the batch order (and add noise to lengths or sort within large random chunks) so training isn't ordered by length, which can bias optimisation.\n- The optimal partition of sorted lengths into contiguous groups under a cost function can be found by dynamic programming (O(n²) or better), but greedy is usually near-optimal.\n- Alternatives: sequence packing (no padding at all, needs block-diagonal masks); for serving, continuous batching makes this unnecessary.",
"k": [
"Sort by length, cut contiguous groups",
"Budget on padded tokens",
"Shuffle batch order",
"DP for exact optimum",
"Packing as alternative"
],
"f": [
"What's the padding efficiency of your batches?",
"How would you do this in a distributed sampler?"
],
"s": [
"R2_PH_AMZN"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Implement vectorised 1-nearest-neighbour classification in NumPy, and show how it relates to a linear layer.",
"a": "```python\nimport numpy as np\ndef one_nn_predict(X_train, y_train, X_test):\n    # squared Euclidean: ||a-b||² = ||a||² - 2 a·b + ||b||²\n    d2 = (np.sum(X_test**2, 1)[:, None]\n          - 2 * X_test @ X_train.T\n          + np.sum(X_train**2, 1)[None, :])\n    return y_train[np.argmin(d2, axis=1)]\ndef one_nn_manhattan(X_train, y_train, X_test, chunk=256):\n    preds = []\n    for s in range(0, len(X_test), chunk):          # chunk to bound memory\n        d = np.abs(X_test[s:s+chunk, None, :] - X_train[None]).sum(-1)\n        preds.append(y_train[d.argmin(1)])\n    return np.concatenate(preds)\n```\n**Link to a linear layer:** `argmin ‖x − tᵢ‖²` = `argmax (x·tᵢ − ½‖tᵢ‖²)`, because ‖x‖² is the same for every i. That is a linear layer with weights W = X_trainᵀ and bias b = −½‖tᵢ‖², followed by argmax. So 1-NN is a linear \"scoring\" layer over stored examples; with normalised vectors it is just max cosine similarity.\nNotes: the expansion avoids an (N_test × N_train × d) tensor; clip tiny negative d2 from floating error; Manhattan distance has no such trick, so chunking keeps memory bounded; for large data use ANN indexes (FAISS).",
"k": [
"‖a−b‖² expansion",
"argmin over train",
"Equivalent to linear layer + argmax",
"Chunking for L1 distance",
"ANN for scale"
],
"f": [
"Extend to k-NN with majority vote.",
"How would you do this on a GPU with 10M training points?"
],
"s": [
"R2_PH_OAI_MLE",
"R2_PH_META_MLE"
]
}
]
);
