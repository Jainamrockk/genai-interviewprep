// Teaching lessons (round 2, set 1): infer, ops
window.LESSONS = window.LESSONS || []; window.LESSONS.push(...[
 {
  "t": "infer",
  "title": "LLM Inference, Serving and Cost",
  "minutes": 40,
  "intro": "**Inference** is running a trained model to produce outputs, and for most companies it is where the money goes: GPU hours or API bills grow with every user. Serving LLMs well means understanding why generation is slow, what limits throughput, and which levers (batching, caching, quantization, speculative decoding, parallelism, routing) trade quality, latency and cost.\n\nInterviewers ask about this to separate people who call APIs from people who can run models efficiently and estimate costs: prefill vs decode, KV cache arithmetic, continuous batching and PagedAttention, TTFT vs throughput, quantization formats, vLLM vs alternatives, and \"how would you halve this bill?\". This lesson builds a mental model of one request on a GPU, then layers on the serving techniques and cost reasoning.",
  "sections": [
   {
    "h": "1. Anatomy of a request: prefill and decode",
    "md": "Every generation request has two phases with very different behaviour.\n\n**Prefill:** the model processes the **whole prompt in parallel**, computes keys and values for every prompt token, stores them in the KV cache, and produces the first output token.\n- Large matrix-matrix multiplications → **compute-bound** (the GPU's arithmetic units are busy).\n- Determines **time to first token (TTFT)**; grows with prompt length (roughly linearly at moderate lengths, faster at long lengths due to attention).\n\n**Decode:** generates output tokens **one at a time**. Each step processes just one new token per sequence, but must read **all model weights** and that sequence's KV cache from GPU memory.\n- Matrix-vector work, little computation per byte read → **memory-bandwidth-bound**.\n- Determines **time per output token (TPOT)**, also called inter-token latency (ITL).\n\n**Key metrics:**\n- **TTFT:** time until the first token appears (what users feel as responsiveness).\n- **TPOT / ITL:** time between subsequent tokens (reading speed).\n- **End-to-end latency ≈ TTFT + TPOT × (output tokens − 1).**\n- **Throughput:** total tokens per second across all requests on the deployment.\n- **Goodput:** throughput of requests that **meet their latency SLOs** (e.g. TTFT < 500 ms and TPOT < 50 ms). A system can have high throughput but poor goodput if it batches so aggressively that users wait.\n\n**The fundamental trade-off:** larger batches raise per-GPU throughput (weights are read once and reused for many sequences) but increase per-user latency. Serving design is about finding the batch size and scheduling that maximise goodput.\n\n**Workload categories matter:** interactive chat (latency-sensitive, short outputs), long-context RAG (prefill-heavy), code completion (very low TTFT), agents (many sequential calls, prefix reuse), and offline batch jobs (throughput only). Different workloads want different configurations, sometimes different clusters."
   },
   {
    "h": "2. Why decode is slow: roofline arithmetic",
    "md": "**FLOPs per token:** a forward pass costs about **2 × N** FLOPs per token (N = parameters): one multiply and one add per weight.\n\n**Bytes per token at batch size 1:** every weight must be read once: N × bytes per parameter.\n\n**Arithmetic intensity** = FLOPs / bytes. At batch 1 in FP16: 2N / 2N = **1 FLOP per byte**. An H100 SXM offers roughly 990 TFLOPS of dense BF16 compute and about 3.35 TB/s of HBM bandwidth, so it needs about 300 FLOPs per byte to be compute-bound. At 1 FLOP/byte, the arithmetic units are mostly idle; **memory bandwidth sets the speed**.\n\n**Worked upper bound: 70B model, batch 1, one H100**\n- FP16 weights = 140 GB, which does not even fit in 80 GB. With **FP8** weights (70 GB) it fits, barely, leaving little room for KV cache.\n- Each token must stream 70 GB: 3.35 TB/s ÷ 70 GB ≈ **48 tokens/s maximum**, before overheads. Real numbers are lower.\n- With FP16 on two GPUs using tensor parallelism, each GPU reads 70 GB per token: also ≈ 48 tokens/s, plus communication overhead.\nThis is why quantization (fewer bytes per weight) speeds up decode, and why batching is so powerful: with batch 32, the same weight read serves 32 tokens, so throughput rises almost 32× until compute or KV-cache reads become the limit.\n\n**Compute-bound vs memory-bound diagnosis:** prefill and large-batch training are usually compute-bound; small-batch decode is memory-bound. Profile with Nsight or the PyTorch profiler, compare achieved FLOPs against peak (**MFU, model FLOPs utilisation**: useful model FLOPs / peak FLOPs; **HFU** also counts recomputation such as activation checkpointing) and achieved bandwidth against peak. Low MFU with high bandwidth use = memory-bound; fix with larger batches, quantization or fusing kernels.\n\n**Predicting a CPU→GPU speed-up:** first find whether the workload is compute- or memory-bound, then compare the relevant hardware ratio (FLOPs or bandwidth), and subtract data transfer and kernel-launch overheads; small or sequential workloads gain far less than the peak ratios suggest (Amdahl's law)."
   },
   {
    "h": "3. The KV cache and capacity planning",
    "md": "Without a cache, each decode step would recompute keys and values for all previous tokens. The **KV cache** stores them per layer, so each step only computes K and V for the new token.\n\n**Size:** `bytes/token = 2 × layers × kv_heads × head_dim × bytes_per_value`\n\n**Worked example (Llama-3-8B: 32 layers, 8 KV heads, head_dim 128, FP16):**\n2 × 32 × 8 × 128 × 2 = 131,072 bytes = **128 KB per token**.\n- One 8K-token sequence: 8,192 × 128 KB = **1 GB**.\n\n**Max concurrent requests on one 80 GB GPU:**\n1. Weights: 8B × 2 bytes = 16 GB.\n2. Reserve activations/workspace and fragmentation headroom, say 4 GB → about 60 GB for KV cache.\n3. If the average request holds 4K tokens (prompt + output) → 0.5 GB each → about **120 concurrent sequences**.\n4. With FP8 KV cache → about 240. With a 70B model (320 KB/token) on the same budget, far fewer.\n\n**Why nvidia-smi is a poor capacity signal:** serving engines such as vLLM **pre-allocate** most GPU memory for the KV cache at start-up (controlled by a utilisation setting), so memory looks \"90% used\" at zero load. Monitor instead: KV-cache block utilisation, number of running and waiting (queued) requests, preemptions/evictions, TTFT and TPOT percentiles, batch size, and tokens per second.\n\n**Reducing KV-cache pressure:** GQA/MQA/MLA models, FP8 or INT8 KV cache, shorter contexts and output caps, prefix sharing, offloading cold cache to CPU memory, and eviction policies for very long contexts.\n\n**KV cache quantization trade-offs:** FP8 KV halves cache memory (more concurrent users, longer contexts, less bandwidth per step) usually with small quality impact; INT4 KV saves more but risks degradation on long-context retrieval and reasoning. Evaluate on long-context tasks specifically, since errors accumulate over many attended tokens."
   },
   {
    "h": "4. Batching, PagedAttention and the scheduler",
    "md": "**Static batching:** wait for a batch of requests, run them together until **all** finish. Short requests sit idle waiting for the longest one; GPU utilisation is poor and latency suffers.\n\n**Continuous (in-flight, iteration-level) batching:** the scheduler adds and removes sequences **at every decode step**. As soon as one sequence finishes, a waiting request takes its slot. Dramatically higher throughput with better latency; standard in vLLM, TensorRT-LLM, SGLang and Hugging Face TGI.\n\n**PagedAttention (vLLM, 2023):** treats the KV cache like virtual memory in an operating system. The cache is split into fixed-size **blocks** (pages) allocated on demand and tracked by a block table per sequence, so sequences need not occupy contiguous memory.\n- Removes most fragmentation and over-reservation (previously systems reserved space for the maximum length per request).\n- Enables **sharing** blocks between sequences with a common prefix (copy-on-write), e.g. parallel sampling or a shared system prompt.\n- Result: many more concurrent sequences per GPU.\n\n**Chunked prefill:** a long prompt's prefill can stall everyone's decode steps (head-of-line blocking: a 30K-token prefill makes all streaming users pause). Chunked prefill splits long prefills into pieces and interleaves them with decode steps in the same batch, smoothing TPOT at a slight cost to that request's TTFT.\n\n**Prefill–decode disaggregation:** run prefill and decode on **separate GPU pools** (transferring the KV cache between them), because they stress different resources. Each pool can be sized and configured independently, removing interference. It pays off at large scale with strict latency SLOs and long prompts; adds complexity and KV-transfer bandwidth needs.\n\n**Prefix caching (automatic prefix caching / RadixAttention in SGLang):** keep KV blocks for previously seen prefixes (system prompts, few-shot examples, documents, earlier conversation turns) and reuse them for new requests that share the prefix, skipping that part of prefill. Provider **prompt caching** is the same idea exposed in APIs, with discounted pricing for cached input tokens. Design prompts with stable content first to benefit.\n\n**Load balancing across replicas:** round-robin ignores request size; better routers consider queue depth and KV-cache load, and **prefix-aware routing** sends requests sharing a prefix to the replica that already caches it."
   },
   {
    "h": "5. Quantization for serving",
    "md": "**Why it helps:** fewer bytes per weight → less memory (fit bigger models, more KV cache) and **faster decode** (less data to stream per token).\n\n**Weight-only quantization (W8A16, W4A16):** weights stored in INT8/INT4, dequantized to FP16/BF16 inside the matmul kernel; activations stay 16-bit. Speeds up **memory-bound decode** (fewer bytes read), but does not speed up **compute-bound prefill** much, since the math still happens in 16-bit and dequantization adds work.\n\n**Weight-and-activation quantization (W8A8 INT8, FP8):** both operands in 8-bit, using faster low-precision tensor cores, so prefill and large batches speed up too. Activations have outliers, which makes INT8 activations tricky (SmoothQuant moves difficulty from activations into weights); **FP8** handles range better and is the common choice on Hopper and newer GPUs.\n\n**FP8 formats:** **E4M3** (4 exponent bits, 3 mantissa bits: more precision, less range, typically for weights and activations in inference) and **E5M2** (more range, less precision, often for gradients in training). INT8 has uniform steps and needs scale factors chosen carefully per tensor, channel or group.\n\n**Post-training quantization methods:**\n- **LLM.int8():** 8-bit matmuls with outlier feature dimensions kept in FP16 (mixed decomposition).\n- **GPTQ:** quantizes weights layer by layer using second-order (Hessian-based) information from calibration data, updating remaining weights to compensate for each rounding error.\n- **AWQ (activation-aware weight quantization):** identifies the small fraction of salient weight channels (those multiplied by large activations) and protects them via per-channel scaling before quantizing. No backpropagation, robust across tasks.\n- **GGUF / llama.cpp k-quants:** file format and quantization schemes for CPU, Apple Silicon and edge inference (Ollama uses it).\n\n**PTQ vs quantization-aware training (QAT):** PTQ is fast and needs only calibration data; QAT simulates quantization during training so the model adapts, recovering quality at very low bit-widths (2–4 bits) at the cost of a training run. Below about 4 bits, PTQ quality usually degrades noticeably: outliers dominate error, small models suffer most, and maths, code and long-context tasks break first.\n\n**Measuring degradation before deploying:** compare against the full-precision model on your task eval set (not only perplexity), on key benchmarks (reasoning, code, long context), and on output agreement with the original model; check latency and throughput gains to confirm the trade is worth it."
   },
   {
    "h": "6. Speculative decoding",
    "md": "**Idea:** decode is memory-bound, so verifying several tokens costs about the same as generating one. Let a cheap method **guess** the next few tokens, then have the large target model **check them all in one forward pass**.\n\n**Algorithm (draft-model version):**\n1. A small draft model proposes k tokens autoregressively (cheap).\n2. The target model runs one forward pass over the prompt plus the k draft tokens, producing its own distribution at every position in parallel (just like prefill).\n3. Accept draft tokens left to right while they agree, using a **rejection-sampling rule** that makes the final output distribution **exactly the target model's** (for greedy decoding: accept while the target's argmax matches).\n4. At the first rejection, take a token sampled from the corrected target distribution; every step yields at least one token.\n\n**Why the target can verify several tokens at once:** under a causal mask, one forward pass over a sequence gives next-token predictions for every position simultaneously; the cost is dominated by reading weights once.\n\n**When it helps:** high acceptance rates (predictable text: code, structured output, boilerplate, summaries that copy the input), memory-bound regimes (small batch, interactive latency). Typical speed-ups are around 2–3× in favourable cases.\n**When it hurts:** low acceptance (creative, high-temperature sampling), large batches where the GPU is already compute-bound (the extra verification FLOPs are no longer free), and the draft model's memory and latency overhead.\n\n**Variants:**\n- **Draft model:** a smaller model of the same family (must share the tokenizer).\n- **Medusa:** extra decoding heads on the target model predict several future tokens; candidates are verified with tree attention. No separate model.\n- **EAGLE (and successors):** a light head that predicts future **features** (hidden states) of the target, giving high acceptance rates.\n- **N-gram / prompt-lookup decoding:** propose continuations by copying matching n-grams from the prompt; free and very effective for editing, RAG answers and code refactoring that reuse input text.\n- **Multi-token prediction (MTP)** heads trained with the model (e.g. DeepSeek-V3) can also serve as drafters."
   },
   {
    "h": "7. Parallelism and serving engines",
    "md": "**When a model does not fit (or is too slow) on one GPU:**\n- **Tensor parallelism (TP):** split each weight matrix across GPUs; every layer needs all-reduce communication. Lowers latency, but needs very fast interconnect, so use it **within a node** (NVLink).\n- **Pipeline parallelism (PP):** split layers into stages on different GPUs or nodes; activations pass between stages. Less communication, works **across nodes**, but adds pipeline bubbles and per-token latency.\n- **Expert parallelism (EP):** for Mixture-of-Experts, place different experts on different GPUs; tokens are routed with all-to-all communication. MoE models have high total memory but low active compute, so serving them needs EP, load balancing across experts, and large batches to keep each expert busy.\n- **Data parallelism (replicas):** independent copies of the model behind a load balancer for throughput.\nTypical: TP within an 8-GPU node, PP or EP across nodes, replicas for scale.\n\n**Serving engines:**\n- **vLLM:** PagedAttention, continuous batching, prefix caching, broad model and hardware support, OpenAI-compatible server, multi-LoRA. The default open-source choice.\n- **SGLang:** RadixAttention prefix caching, fast structured output, strong for agentic and multi-call workloads with shared prefixes; also widely used for large MoE serving.\n- **TensorRT-LLM (NVIDIA):** compiled, highly optimised kernels and FP8/FP4 support on NVIDIA GPUs; best raw performance, more build complexity; often used behind NVIDIA Triton or NIM.\n- **Hugging Face TGI**, **llama.cpp** (CPU/edge, GGUF), **Ollama** (easy local running built on llama.cpp; great for development and on-device, not designed for high-concurrency production), **MLC LLM**, cloud accelerators (AWS Inferentia/Trainium via the Neuron SDK, Google TPUs).\n\n**Kernel-level speed-ups:** **CUDA Graphs** capture a sequence of GPU kernel launches once and replay it, removing per-step CPU launch overhead (significant in decode, where each step launches many small kernels); **operator fusion** combines several operations into one kernel to avoid writing intermediates to memory; **torch.compile** traces and fuses PyTorch code automatically.\n\n**Structured output cost:** grammar-constrained decoding must compute a token mask at each step; naive implementations add CPU latency. Engines use precompiled grammars and masks (XGrammar, Outlines) and overlap mask computation with the GPU forward pass."
   },
   {
    "h": "8. Cost: API vs self-hosting, estimating and cutting the bill",
    "md": "**API pricing:** per million input tokens and per million output tokens, output typically several times the input price; discounts for cached input tokens and for asynchronous batch APIs.\n\n**Estimating a feature's monthly cost (illustrative numbers, not real prices):**\n- 20,000 requests/day × 30 days = 600K requests/month.\n- Each RAG request: 3,000 input tokens (system prompt + context + question), 300 output tokens.\n- Input: 600K × 3,000 = 1.8B tokens; output: 600K × 300 = 180M tokens.\n- At a hypothetical $1 per million input and $4 per million output: 1,800 + 720 = **$2,520/month**, plus embeddings, reranking, vector DB and infrastructure. Add headroom for retries, agents (multiple calls per request) and growth.\n\n**API vs self-hosted open model:**\n- **API:** no infrastructure, frontier quality, elastic scale, fast start; costs scale linearly with usage, data leaves your boundary (check contracts and regions), rate limits, models change or retire on the provider's schedule.\n- **Self-hosted:** control, data residency, customisation (fine-tunes, multi-LoRA), predictable cost at high steady utilisation; but you pay for GPUs whether busy or idle, need serving and MLOps expertise, and open models may trail on the hardest tasks.\n- Break-even depends on **utilisation**: a GPU at 10% utilisation is far more expensive per token than an API; at sustained high utilisation self-hosting can be much cheaper.\n\n**Halving an LLM bill without losing quality (in rough order of effort):**\n1. **Measure first:** cost per feature, per tenant, per request type; find the top spenders.\n2. **Trim tokens:** shorter system prompts, fewer few-shot examples, smaller retrieved context (rerank and cut), output length limits, no unnecessary chain-of-thought.\n3. **Prompt/prefix caching:** stable prefix first.\n4. **Model routing / cascades:** small cheap model for easy requests, escalate to the large model only when needed (classifier, confidence or rules).\n5. **Response and semantic caching** for repeated questions.\n6. **Batch APIs** for non-urgent jobs.\n7. **Distil or fine-tune a small model** for high-volume narrow tasks.\n8. **Self-host** at high steady volume, with quantization and good batching.\nValidate each step against the eval set so quality does not slip.\n\n**Choosing a model for a use case:** requirements first (quality bar on your eval set, latency, context length, languages, tools/JSON support, data privacy, deployment target), then cost per successful task, not cost per token."
   },
   {
    "h": "9. Latency engineering and operating inference",
    "md": "**Reducing perceived and real latency:**\n1. **Stream tokens** (server-sent events): users see output after TTFT instead of after full generation.\n2. **Shorter prompts** (lower TTFT) and **shorter outputs** (fewer decode steps): the biggest lever is usually output length.\n3. **Smaller or quantized models**, speculative decoding, prefix caching.\n4. **Parallelise** independent steps (retrieval, tool calls, multiple LLM calls).\n5. **Co-locate** services in the same region; keep connections warm.\n6. Cache results; precompute where possible.\n\n**p99 vs average:** averages hide tail latency. With many sequential calls per user action (agents, RAG pipelines), the chance that at least one hits the tail grows quickly, so p95/p99 drive user experience. Tail causes: long prompts in the batch, queueing, preemption when the KV cache is full, cold starts, garbage collection, noisy neighbours, retries.\n\n**Diagnosing a p99 doubling after a deploy with no model change:** compare traces before and after; check input/output length distributions (did a prompt change add tokens?), batch size and queue depth, KV-cache preemptions, engine version or config changes (max batch, chunked prefill, CUDA graphs disabled), autoscaling and cold starts, retries hitting rate limits, and downstream dependencies (retrieval, guardrails). Roll back the config to confirm.\n\n**Cold starts and autoscaling:** a new replica must pull a large container, download tens to hundreds of GB of weights, load them into GPU memory, and warm up (CUDA graph capture, compilation). Mitigations: weights cached on local NVMe or a fast shared store, pre-pulled images, streaming model loaders, keeping warm spare capacity, scaling on **queue depth or KV utilisation** rather than CPU, and scheduled scaling for predictable peaks.\n\n**Stopping generation:** stop sequences, `max_tokens`, end-of-sequence tokens, grammar constraints, or server-side cancellation when the client disconnects (important to free GPU capacity).\n\n**Synchronous vs streaming vs async vs batch:** synchronous for short calls inside a request; streaming for chat UIs; asynchronous (job queue + callback/polling) for long tasks; batch APIs or offline batch inference for large non-urgent workloads at lower cost.\n\n**Benchmarking credibly:** fix the hardware, engine version and settings; use realistic prompt/output length distributions and arrival patterns (not one fixed prompt); report TTFT, TPOT and throughput percentiles at several concurrency levels, plus goodput under your SLOs; warm up first; and include quality checks if quantization or speculative decoding is involved."
   }
  ],
  "diagram": {
   "title": "Self-hosted LLM serving path",
   "nodes": [
    {
     "id": "c",
     "label": "Client app (streaming)",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "Gateway: auth, rate limit",
     "lane": "edge"
    },
    {
     "id": "rt",
     "label": "Prefix-aware load router",
     "lane": "edge"
    },
    {
     "id": "sch",
     "label": "Scheduler: continuous batch",
     "lane": "app"
    },
    {
     "id": "pre",
     "label": "Prefill (compute-bound)",
     "lane": "ai"
    },
    {
     "id": "dec",
     "label": "Decode (memory-bound)",
     "lane": "ai"
    },
    {
     "id": "kv",
     "label": "Paged KV cache + prefixes",
     "lane": "data"
    },
    {
     "id": "spec",
     "label": "Speculative drafter",
     "lane": "ai"
    },
    {
     "id": "met",
     "label": "TTFT, TPOT, KV-use metrics",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "c",
     "to": "gw",
     "label": "request"
    },
    {
     "from": "gw",
     "to": "rt",
     "label": "tokens budget ok"
    },
    {
     "from": "rt",
     "to": "sch",
     "label": "pick replica"
    },
    {
     "from": "sch",
     "to": "pre",
     "label": "new prompts"
    },
    {
     "from": "pre",
     "to": "kv",
     "label": "write K, V"
    },
    {
     "from": "kv",
     "to": "dec",
     "label": "read K, V"
    },
    {
     "from": "spec",
     "to": "dec",
     "label": "draft tokens"
    },
    {
     "from": "dec",
     "to": "c",
     "label": "stream tokens"
    },
    {
     "from": "dec",
     "to": "met",
     "label": "latency stats"
    }
   ]
  },
  "approach": [
   "Open every inference question with prefill vs decode: prefill is compute-bound and sets TTFT; decode is memory-bandwidth-bound and sets TPOT. Most answers follow from this.",
   "Do numbers out loud: weight memory (params × bytes), KV cache per token and per request, max concurrency, and the bandwidth-bound decode speed (bandwidth ÷ bytes of weights).",
   "For latency questions, separate TTFT, TPOT and queueing, then name levers for each; always mention streaming and output length.",
   "For throughput/cost questions, explain continuous batching and PagedAttention, then prefix caching, quantization and routing, with the trade-off each makes.",
   "When comparing options (vLLM vs SGLang vs TensorRT-LLM, API vs self-host, GPTQ vs AWQ), state the decision criteria first, then recommend for a concrete scenario.",
   "For 'cut the bill' questions, start with measurement and attribution, then order levers by effort and risk, and say you would protect quality with the eval set.",
   "Tie to experience: the model and engine you served, GPU type, the latency and throughput you achieved, and one optimisation with its measured effect.",
   "For debugging questions (p99 regression, cold starts), walk through a hypothesis list driven by metrics and traces, and mention rollback to confirm the cause."
  ],
  "mistakes": [
   "Not knowing the difference between prefill and decode, or saying decode is compute-bound.",
   "Assuming throughput and latency improve together; larger batches raise throughput but can hurt per-user latency.",
   "Reading GPU memory usage from nvidia-smi as load when the engine pre-allocates the KV cache.",
   "Claiming speculative decoding changes output quality; with correct rejection sampling it preserves the target distribution.",
   "Saying weight-only INT4 quantization speeds up prefill as much as decode.",
   "Comparing API and self-hosted costs without accounting for GPU utilisation, engineering effort and idle capacity.",
   "Reporting only average latency or benchmarking with a single fixed prompt.",
   "Forgetting KV-cache memory when sizing GPUs, and planning only for model weights."
  ],
  "checklist": [
   "Prefill vs decode; TTFT, TPOT/ITL, throughput, goodput",
   "Why decode is memory-bandwidth-bound; arithmetic intensity; MFU vs HFU",
   "Roofline estimate of decode speed for a given model and GPU",
   "KV cache formula, a worked example, and max concurrency calculation",
   "Static vs continuous batching; PagedAttention; chunked prefill",
   "Prefix caching / prompt caching and prompt design for it",
   "Prefill–decode disaggregation and when it pays off",
   "Weight-only vs weight-and-activation quantization; FP8 E4M3 vs E5M2 vs INT8",
   "LLM.int8(), GPTQ, AWQ, GGUF; PTQ vs QAT; KV-cache quantization",
   "Speculative decoding and its variants (draft, Medusa, EAGLE, n-gram), when it helps and hurts",
   "Tensor, pipeline, expert and data parallelism; MoE serving",
   "vLLM vs SGLang vs TensorRT-LLM vs llama.cpp/Ollama",
   "CUDA Graphs, kernel fusion, torch.compile",
   "Monthly cost estimate; API vs self-hosting; levers to cut cost",
   "Tail latency, cold starts and autoscaling signals; credible benchmarking"
  ]
 },
 {
  "t": "ops",
  "title": "LLMOps: Taking LLM Applications to Production",
  "minutes": 35,
  "intro": "**LLMOps** is the set of practices for running LLM applications reliably in production: deploying services, versioning prompts and models, routing between providers, observing quality and cost, releasing changes safely, and protecting data. It extends MLOps to systems where the \"model\" is often a third-party API, the main artifacts are prompts and indexes, and outputs are open-ended text.\n\nInterviewers ask about this to find candidates who can ship and operate, not just prototype. Typical questions: how you deploy an LLM app, handle rate limits and provider outages, trace and monitor it, roll out a prompt change, control cost, keep secrets and PII safe, and scale from 100 to 5,000 requests per second. This lesson walks through a reference architecture and each operational concern in turn.",
  "sections": [
   {
    "h": "1. LLMOps vs MLOps: what is different",
    "md": "**Classic MLOps:** you own the data and training pipeline, train a model, register it, deploy it, and monitor data drift and prediction quality against labels.\n\n**LLMOps differences:**\n1. **The model is often an external API.** You do not control its weights, updates or availability; you manage providers, quotas and versions.\n2. **New artifacts to version:** prompts and templates, tool definitions, retrieval indexes and embedding model versions, chunking configs, guardrail policies, evaluation datasets and judge prompts, plus fine-tuned adapters when you train.\n3. **Evaluation without labels:** open-ended outputs need LLM judges, human review and user feedback, not just accuracy against ground truth.\n4. **Cost per request is significant and variable:** tokens, not just compute time; cost must be monitored like latency.\n5. **New risks:** prompt injection, hallucination, data leakage through prompts and logs, unsafe outputs.\n6. **Non-determinism:** the same input can give different outputs; tests need tolerance and statistics.\n\n**What stays the same:** CI/CD, infrastructure as code, containerisation, monitoring and alerting, incident response, access control, reproducibility, and treating everything as versioned, reviewed code.\n\n**Inference engineering** is the related specialty focused on serving models efficiently: engines, batching, quantization, GPUs, latency and cost (see the inference lesson). LLMOps is the broader operating discipline around the whole application.\n\n**Production-readiness checklist (when is a prototype ready?):** an evaluation set with agreed thresholds met; guardrails and abuse handling; observability (traces, metrics, cost); error handling, timeouts and fallbacks; load testing at expected peak; security and privacy review (PII, secrets, data residency); rollout and rollback plan; documented ownership and on-call; and a feedback loop from users to the eval set."
   },
   {
    "h": "2. Reference architecture",
    "md": "A typical production LLM application has these layers (draw this in design rounds):\n\n1. **Clients:** web, mobile, Slack/Teams bots, other services.\n2. **Edge:** API gateway with authentication, per-user and per-tenant rate limits, request size limits, WAF.\n3. **Application / orchestration service:** business logic, prompt assembly, RAG or agent orchestration, session state. Usually stateless containers that scale horizontally.\n4. **Guardrails:** input checks (PII, injection, policy) and output checks (safety, groundedness, format) around the model call.\n5. **LLM gateway:** a single internal entry point to all model providers and self-hosted models: routing, retries, fallbacks, quotas, caching, cost tracking, key management.\n6. **Models:** hosted APIs (OpenAI, Anthropic, Google, Azure OpenAI, AWS Bedrock, Vertex AI) and/or self-hosted models on vLLM or similar.\n7. **Data:** vector index, keyword index, relational DB for app state, cache (Redis), object storage for documents, queues for async work.\n8. **Async workers:** ingestion and indexing pipelines, long-running jobs, batch evaluation.\n9. **Observability and evaluation:** traces, metrics, logs, cost dashboards, online evaluation, feedback capture, alerting.\n10. **CI/CD and registries:** code, prompts, configs, models and eval datasets, with release gates.\n\n**Integrating into an existing enterprise system:** expose the LLM capability as a service behind a stable API (REST or gRPC) or event-driven consumer, reuse existing identity (SSO, service accounts) and permission models, respect data classification and residency rules, start with an assistive (human-in-the-loop) mode, log for audit, and plan for fallback to the existing non-AI path.\n\n**Refactoring a monolithic data-science script into a service:** separate configuration from code, split into modules (data access, prompting, post-processing), add typed request/response schemas, tests and logging, wrap in an API (e.g. FastAPI), containerise, externalise secrets, add CI, and move heavy or long work to background workers."
   },
   {
    "h": "3. Building the service: async, streaming, timeouts, retries",
    "md": "**FastAPI is a common choice:** typed request validation with Pydantic, async I/O (LLM calls are network-bound, so async lets one process handle many concurrent requests), automatic OpenAPI docs.\n\n**Streaming:** send tokens as they arrive.\n- **Server-Sent Events (SSE):** one-way server → client over HTTP; simple, works through most proxies; the usual choice for chat UIs.\n- **WebSockets:** two-way; useful for voice or collaborative sessions where the client also streams.\n- **gRPC streaming:** for service-to-service calls.\nHandle client disconnects by cancelling the upstream generation (frees capacity and money).\n\n**Timeouts and retries:**\n- Set connect and read timeouts on every outbound call; set an overall deadline per request.\n- Retry only **transient** errors (429 rate limited, 5xx, timeouts), never 400-class validation errors.\n- Use **exponential backoff with jitter** and respect the provider's `Retry-After` header.\n- Cap attempts; make retried operations idempotent.\n\n```python\nimport asyncio, random\n\nasync def call_with_retry(fn, *, max_attempts=5, base=0.5, cap=20.0):\n    for attempt in range(max_attempts):\n        try:\n            return await asyncio.wait_for(fn(), timeout=60)\n        except (RateLimitError, ServerError, asyncio.TimeoutError) as e:\n            if attempt == max_attempts - 1:\n                raise\n            retry_after = getattr(e, \"retry_after\", None)\n            delay = retry_after or random.uniform(0, min(cap, base * 2 ** attempt))\n            await asyncio.sleep(delay)          # full jitter avoids retry storms\n```\n\n**Why jitter:** if thousands of clients fail at the same moment and all retry after exactly 1, 2, 4 seconds, they hit the provider in synchronised waves. Random delays spread the load.\n\n**Long-running LLM work** (document processing, report generation, agent tasks): do not hold an HTTP request open for minutes. Accept the job, put it on a **queue** (Celery, RQ, SQS, Pub/Sub, Kafka), return a job id, and let the client poll or receive a webhook/WebSocket update. Workers process with retries; failed jobs go to a **dead-letter queue** with alerting; track job state in a database; make tasks idempotent so a retried task does not double-process. For failed Celery tasks specifically: configure `autoretry_for` with backoff, `acks_late` with idempotent tasks, result backends for status, and monitoring (e.g. Flower, Prometheus exporters) plus alerts on failure rates."
   },
   {
    "h": "4. The LLM gateway: routing, rate limits, fallbacks",
    "md": "An **LLM gateway** centralises everything that should not be reimplemented in every service (examples: LiteLLM, Portkey, Kong/Envoy AI gateways, cloud provider gateways, or an in-house service).\n\n**Responsibilities:**\n- **Unified API** across providers and self-hosted models; teams call \"model aliases\" (e.g. `chat-default`) mapped centrally to concrete versions.\n- **Authentication and key management:** provider keys live only in the gateway.\n- **Quotas and rate limits** per team, tenant and user, in requests and **tokens** per minute (token buckets).\n- **Retries, timeouts, fallbacks and circuit breakers.**\n- **Caching:** exact-match response cache, semantic cache, and use of provider prompt caching.\n- **Routing:** by cost, latency, capability, region or data sensitivity.\n- **Logging, cost attribution and budgets.**\n- **Guardrail hooks** (PII redaction before sending to external providers).\n\n**Why rate limiting matters:** providers enforce requests-per-minute and tokens-per-minute limits; one runaway job or abusive user can exhaust the shared quota and take down every feature. Limit per tenant and per feature, queue or shed excess, and alert when approaching quotas.\n\n**Provider outage or quota exhaustion:**\n1. **Fallback chain:** primary model → same model in another region/provider (e.g. the same model via a different cloud) → alternative model with a compatible prompt → degraded mode.\n2. **Circuit breaker:** after repeated failures, stop calling the failing provider for a cool-down period instead of piling on retries.\n3. **Priority queues:** keep quota for critical traffic; defer batch jobs; use provider batch APIs.\n4. **Graceful degradation:** cached answers, smaller/self-hosted model, a simplified feature, or a clear \"temporarily unavailable\" message, rather than errors everywhere.\n5. Test fallbacks regularly: prompts tuned for one model may behave differently on another, so keep evals for each fallback target.\n\n**Model routing:** send easy requests to cheap, fast models and hard ones to strong models. Methods: rules (task type, input length), a classifier or small LLM router, semantic routing (embed the query and match to route descriptions or examples), or cascades (try the cheap model, escalate if confidence or validation fails). Measure the quality-cost curve on your eval set."
   },
   {
    "h": "5. Observability: traces, metrics, logs, cost",
    "md": "**Tracing** follows a single request through every step. A **trace** is made of **spans**, one per operation, nested in a tree: the request → retrieval → rerank → LLM call → tool call → guardrail check.\n\n**What each LLM span should record:** model and version, prompt template id and version, parameters (temperature, max tokens), input and output token counts, latency (TTFT and total), cost, finish reason (stop, length, tool call, content filter), errors and retries, cache hits, and (with privacy controls) the prompt and response text. Retrieval spans record query, retrieved document ids and scores. Tool spans record arguments, result size and duration.\n\nTools: LangSmith, Langfuse, Arize Phoenix, Helicone, Datadog / New Relic LLM observability, and **OpenTelemetry** with the GenAI semantic conventions for vendor-neutral instrumentation.\n\n**Metrics and alerts:**\n- **Reliability:** error rate by type, timeouts, provider 429s, fallback activations.\n- **Latency:** p50/p95/p99 end-to-end and per stage; TTFT.\n- **Cost:** tokens and spend per request, per feature, per tenant; daily budget burn.\n- **Quality:** sampled online judge scores (faithfulness, relevance), guardrail trigger rates, refusal rate, empty-retrieval rate, user feedback rate and sentiment, escalation rate.\n- **Usage:** requests, active users, input/output length distributions (shifts often explain cost and latency changes).\n\n**Investigating a cost spike when answers are still fine:** break spend down by feature, model, tenant and token type (input/output/cached); look for longer prompts (a new template, more retrieved chunks, growing chat history), longer outputs, more agent steps or retries (loops, rate-limit retries), lost prompt-cache hits (a changed prefix), a routing change to a pricier model, or abuse and bots. Fix with budgets and alerts per tenant, token caps, history truncation, cache-friendly prompts and anomaly detection on spend.\n\n**Detecting silent provider model changes:** pin dated model versions where offered; run a **daily canary eval** on a fixed set and alert on score shifts; monitor output length, refusal rate and format-error rate distributions; record the model version string returned by the API in traces."
   },
   {
    "h": "6. Releasing changes safely: CI/CD, canaries, rollback",
    "md": "**Everything that changes behaviour is a release:** code, prompt templates, model versions, retrieval settings, guardrail thresholds, index rebuilds. Treat them all as versioned artifacts with review.\n\n**CI pipeline for an LLM service:**\n1. Lint, type-check, unit tests (deterministic code, parsers, tool functions with mocked LLMs).\n2. **Evaluation stage:** run the regression eval suite against the changed prompt/model/config; compare with the current production baseline; fail the build if key metrics drop beyond a tolerance (with confidence intervals in mind).\n3. Security scans (dependencies, container image, secrets detection).\n4. Build and push the container image; deploy to staging; integration and smoke tests; load test for major changes.\n\n**Deployment strategies:**\n- **Blue-green:** run old and new side by side; switch traffic at once; instant rollback by switching back.\n- **Canary:** send a small percentage of traffic (1% → 10% → 50% → 100%) to the new version while comparing error rates, latency, cost and quality signals; auto-rollback on regression.\n- **Shadow (dark launch):** send copies of real requests to the new version without showing its outputs; compare offline (judge scores, latency, cost). Ideal for model swaps; costs double inference for the shadowed slice.\n- **Feature flags:** decouple deploy from release; switch prompts or models per tenant or cohort at runtime; instant kill switch.\n- **A/B tests** when you need to measure user impact, not just safety.\n\n**Rolling back a bad model or prompt:** keep previous versions deployable, reference prompts and models by version in configuration (not hard-coded), flip the flag or alias back, and invalidate caches that may hold bad outputs. Practise rollback before you need it.\n\n**Zero-downtime model upgrades:** pin the current version, evaluate the new version offline, re-tune prompts if needed, shadow, canary with automatic guardrails, then promote; keep the old version available until the new one is stable.\n\n**MLflow (or similar) in LLM projects:** track experiments (prompt versions, models, parameters), log evaluation results and artifacts, compare runs, register models and prompts, and link a production version to the run that produced it."
   },
   {
    "h": "7. Security, privacy and guardrails",
    "md": "**Data privacy and PII:**\n- **Classify data** and decide what may go to which provider; prefer enterprise agreements with no training on your data, defined retention, and the required **data residency** (regional endpoints, or self-hosting for the most sensitive data).\n- **Redact or pseudonymise PII** before sending to external models (NER-based detectors such as Microsoft Presidio, regexes for structured identifiers), and re-insert values afterwards if needed.\n- **Logs are a leak vector:** redact prompts and responses in traces, restrict access, set retention limits.\n- **Access control in retrieval:** users must only retrieve documents they are allowed to see (filter inside the search).\n- **Training data leakage:** do not fine-tune on data containing secrets or personal data without consent and scrubbing; models can memorise and regurgitate rare strings. Separate train/test properly to avoid evaluation leakage.\n\n**Secrets and API keys:** never in code, prompts or client apps. Store in a secrets manager (AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, HashiCorp Vault), inject at runtime, prefer workload identity / managed identities over long-lived keys, rotate regularly, scope keys per service and environment, and scan repositories for leaked secrets. Keep provider keys inside the gateway only.\n\n**Transport security:** TLS for all traffic; **mTLS** between internal services where both sides must prove identity with certificates (the client presents a certificate too, verified against a trusted CA chain, in addition to the server's).\n\n**Guardrails without much latency:**\n- Run **cheap checks first** (regex, allow/deny lists, schema validation), small classifier models next, and LLM-based checks only where needed.\n- Run input guardrails **in parallel** with retrieval or the main call, and cancel if they fail.\n- For streaming output, check in chunks (e.g. per sentence) or use asynchronous post-hoc moderation where the risk allows.\n- Use tools built for this (NVIDIA NeMo Guardrails, Guardrails AI, Llama Guard-style safety classifiers, provider moderation endpoints, cloud content-safety services), and tune thresholds on your data to balance false positives against risk.\n\n**Content-format compliance** (e.g. generate text matching a Word document's styles): have the model produce structured output (JSON or markdown with a restricted set of elements), then render it into the target format with a deterministic library (python-docx with the template's styles) instead of asking the model to emit the file format directly."
   },
   {
    "h": "8. Deployment infrastructure and scaling",
    "md": "**Docker essentials interviewers ask:**\n- **CMD vs ENTRYPOINT:** ENTRYPOINT defines the executable that always runs; CMD supplies default arguments (or the default command) that can be overridden at `docker run`. Common pattern: `ENTRYPOINT [\"python\", \"-m\", \"app\"]` with `CMD [\"--port\", \"8000\"]`.\n- **COPY vs ADD:** COPY copies local files; ADD also extracts local tar archives and can fetch URLs. Prefer COPY for clarity.\n- Small images: slim base images, multi-stage builds, no model weights baked into app images (mount or download them), pinned dependencies, non-root user.\n\n**Kubernetes for LLM services:**\n- **Readiness probe:** \"can this pod take traffic?\" Fails until the model or connections are loaded, so traffic is not routed too early. **Liveness probe:** \"is this pod stuck?\" Restarts it if failing. Do not make liveness depend on external providers (an outage would restart every pod). Use a **startup probe** for slow model loads.\n- **Scaling:** Horizontal Pod Autoscaler on meaningful signals: request concurrency, queue depth, or GPU/KV-cache utilisation via custom metrics (KEDA is common for queue-based scaling), not just CPU. GPU nodes need node pools, device plugins, and taints/tolerations.\n- **Helm** packages Kubernetes manifests as versioned, parameterised charts, so the same service deploys to dev, staging and prod with different values, and releases can be rolled back.\n\n**Serverless vs Kubernetes:**\n- **Serverless** (Lambda, Azure Functions, Cloud Run): no cluster management, scales to zero, pay per use; good for API-calling orchestration with spiky traffic. Limits on execution time, cold starts, limited or no GPU support (varies by platform), less control over networking.\n- **Kubernetes** (EKS, AKS, GKE): full control, GPUs, long-running and streaming workloads, self-hosted models, steady high traffic; needs platform expertise.\n\n**REST vs gRPC:** REST/JSON is universal and easy to debug; gRPC uses HTTP/2 and Protocol Buffers for compact, typed, low-latency calls and bidirectional streaming, so it suits internal service-to-service and model-serving calls (Triton, for example, supports gRPC).\n\n**From 100 to 5,000 requests per second:** find the bottleneck first (load test with realistic payloads). Usual order: provider rate limits and quotas (negotiate, spread across regions/providers, batch), stateless app replicas behind a load balancer, async I/O and connection pooling, caching (response, semantic, embedding, prefix), queues to absorb bursts with backpressure, database and vector index scaling (replicas, sharding), and self-hosted capacity planned with KV-cache arithmetic.\n\n**10× traffic spike, graceful degradation:** admission control and rate limiting by priority, queue with timeouts, shed or defer non-critical features, switch to cheaper/faster models, serve cached answers, shorten outputs, and show honest status to users. Alert on queue depth, error rate, latency SLO burn and spend rate."
   },
   {
    "h": "9. Cost management and the feedback loop",
    "md": "**Estimate before building:** requests per day × (input tokens × input price + output tokens × output price) × 30, plus embeddings, reranking, vector DB, infrastructure and an agent multiplier for multi-call flows. Add a margin for retries and growth, and compare with the value per request.\n\n**Attribute costs:** tag every LLM call with team, feature, tenant and environment in the gateway; build dashboards and per-tenant budgets; bill back internally or price customer plans accordingly. For a bill that tripled, slice by those tags and by token type to find the driver (section 5).\n\n**Ongoing cost levers:** token budgets per request, history summarisation, retrieval cut-offs, prompt caching, response caching, model routing, batch APIs for offline work, distilled small models for high-volume tasks, and self-hosting at steady high utilisation.\n\n**Usage caps on a paid API (about to run out of quota):** prioritise critical traffic, throttle or queue low-priority work, switch some traffic to an alternative provider or a self-hosted model, request a quota increase early (monitor the burn rate with alerts at e.g. 70% and 90%), and degrade gracefully rather than failing silently.\n\n**The feedback loop that makes the product better:**\n1. Capture explicit feedback (ratings, corrections) and implicit signals (edits, retries, escalations) linked to trace ids.\n2. Triage low-rated and flagged traces regularly; categorise failure modes.\n3. Add representative failures to the regression eval set.\n4. Fix (prompt, retrieval, tools, model, guardrails), evaluate offline, release via canary.\n5. Periodically mine good interactions as fine-tuning or few-shot data (with consent and PII handling).\n\n**Monitoring a RAG system specifically:** retrieval score distributions and empty-result rates, index freshness (age of the newest document, ingestion failures), citation coverage, groundedness scores on sampled traffic, abstention rate, per-stage latency, and cost per query; keep retrieved chunk ids in traces so any bad answer can be replayed.\n\n**Ownership:** an LLM feature needs an owner, an on-call rotation, runbooks (provider outage, cost spike, safety incident, bad release) and regular review of quality and cost dashboards, like any production service."
   }
  ],
  "diagram": {
   "title": "Production LLM application with LLMOps controls",
   "nodes": [
    {
     "id": "u",
     "label": "Web / chat / API clients",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "API gateway: auth, limits",
     "lane": "edge"
    },
    {
     "id": "app",
     "label": "Orchestrator (FastAPI)",
     "lane": "app"
    },
    {
     "id": "guard",
     "label": "Input/output guardrails",
     "lane": "ai"
    },
    {
     "id": "llmgw",
     "label": "LLM gateway: route, retry",
     "lane": "edge"
    },
    {
     "id": "prov",
     "label": "Hosted LLM providers",
     "lane": "ai"
    },
    {
     "id": "self",
     "label": "Self-hosted model (vLLM)",
     "lane": "ai"
    },
    {
     "id": "q",
     "label": "Queue + async workers",
     "lane": "app"
    },
    {
     "id": "data",
     "label": "Vector DB, cache, app DB",
     "lane": "data"
    },
    {
     "id": "obs",
     "label": "Traces, cost, online evals",
     "lane": "ops"
    },
    {
     "id": "ci",
     "label": "CI eval gate + canary",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "gw",
     "label": "HTTPS / SSE"
    },
    {
     "from": "gw",
     "to": "app",
     "label": "authed request"
    },
    {
     "from": "app",
     "to": "data",
     "label": "retrieve, cache"
    },
    {
     "from": "app",
     "to": "guard",
     "label": "check input"
    },
    {
     "from": "guard",
     "to": "llmgw",
     "label": "safe prompt"
    },
    {
     "from": "llmgw",
     "to": "prov",
     "label": "primary"
    },
    {
     "from": "llmgw",
     "to": "self",
     "label": "fallback"
    },
    {
     "from": "app",
     "to": "q",
     "label": "long jobs"
    },
    {
     "from": "llmgw",
     "to": "obs",
     "label": "spans, tokens, $"
    },
    {
     "from": "ci",
     "to": "app",
     "label": "versioned release"
    }
   ]
  },
  "approach": [
   "Start with the reference architecture: draw clients → gateway → orchestrator → guardrails → LLM gateway → models, with data stores, async workers and observability. Then go deep where the question points.",
   "Name what LLMOps versions beyond code: prompts, model versions, indexes and embedding versions, guardrail configs and eval sets. This shows you know what actually changes behaviour.",
   "For reliability questions, cover in order: timeouts, retries with exponential backoff and jitter, rate limits and quotas, fallbacks and circuit breakers, graceful degradation, and how you test them.",
   "For release questions, describe the pipeline: unit tests → eval regression gate → staging → shadow or canary → feature-flagged rollout → monitoring → rollback by flipping versions.",
   "For monitoring questions, list traces (with what each span records), metrics across reliability, latency, cost and quality, and the alerts you would set; mention OpenTelemetry or a named tool.",
   "Bring in security and privacy proactively: PII redaction, secrets management, data residency, access control in retrieval, log hygiene.",
   "Tie to experience: how you deployed (Docker, Kubernetes or serverless, which cloud), an incident you handled (rate limits, outage, cost spike), and the metric or dashboard that caught it.",
   "For scaling scenarios, find the bottleneck first with load tests, then scale the right layer; always include provider quotas and queues for bursts."
  ],
  "mistakes": [
   "Describing deployment as 'put it in Docker and deploy' with no mention of evaluation gates, monitoring, rollback or cost.",
   "Hard-coding prompts and model names in code, so changes cannot be versioned, flagged or rolled back independently.",
   "Retrying every error immediately without backoff, jitter or caps, causing retry storms and wasted spend.",
   "Making Kubernetes liveness probes depend on an external LLM provider, so an outage restarts every pod.",
   "Logging full prompts and responses containing PII with broad access and no retention policy.",
   "Having a single provider with no fallback, quota monitoring or degraded mode.",
   "Holding HTTP connections open for multi-minute LLM jobs instead of using queues and job status.",
   "Tracking only latency and errors, not token cost and online quality signals."
  ],
  "checklist": [
   "How LLMOps differs from MLOps and which artifacts must be versioned",
   "A production-readiness checklist for an AI prototype",
   "Reference architecture for an LLM application, layer by layer",
   "FastAPI async service with validation, timeouts and streaming (SSE vs WebSockets vs gRPC)",
   "Exponential backoff with jitter, Retry-After, idempotency; queues and dead-letter queues for long jobs",
   "LLM gateway responsibilities; rate limiting by tokens and requests",
   "Fallbacks, circuit breakers, graceful degradation, provider outage plan",
   "Model routing and cascades",
   "Tracing with spans and what each span records; key metrics and alerts",
   "Diagnosing a cost spike; detecting silent provider model changes",
   "CI/CD with eval gates; blue-green, canary, shadow, feature flags; rollback",
   "PII redaction, data residency, secrets management, TLS vs mTLS",
   "Low-latency guardrail design",
   "Docker CMD vs ENTRYPOINT, COPY vs ADD; Kubernetes readiness/liveness/startup probes, HPA, Helm",
   "Serverless vs Kubernetes; REST vs gRPC; scaling from 100 to 5,000 RPS and handling 10× spikes"
  ]
 }
]);
