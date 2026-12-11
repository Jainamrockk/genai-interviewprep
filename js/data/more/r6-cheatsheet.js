// r6 cheat sheet sections
window.CHEATSHEET = window.CHEATSHEET || [];
window.CHEATSHEET.push(...[
 {
  "h": "Model families & context windows (late 2026; check provider docs before quoting)",
  "rows": [
   [
    "GPT-5 (OpenAI)",
    "400K context · up to 128K output"
   ],
   [
    "GPT-5.4 (OpenAI)",
    "≈1.05M context · up to 128K output"
   ],
   [
    "GPT-4.1 (OpenAI)",
    "≈1M (1,047,576) context"
   ],
   [
    "Claude Opus 5.5 / Sonnet 5.5 / Haiku 5.5",
    "1M context · up to 128K output"
   ],
   [
    "Claude Haiku 4.5",
    "200K context"
   ],
   [
    "Gemini 3 / 3.1 Pro (Google)",
    "≈1M-token window"
   ],
   [
    "Gemini 2.5 Pro",
    "≈1M input (1,048,576) · ≈64K output"
   ],
   [
    "Llama 3.1 (8B/70B/405B), 3.3 (70B)",
    "128K context"
   ],
   [
    "Llama 4 Scout / Maverick",
    "MoE, 17B active · 10M / 1M context (Meta's figures)"
   ],
   [
    "DeepSeek-V3 / R1",
    "MoE 671B total, 37B active · 128K context"
   ],
   [
    "Qwen3 (dense + MoE, e.g. 235B-A22B)",
    "32K native · ≈128K with YaRN"
   ],
   [
    "Mistral Large 2",
    "123B dense · 128K context"
   ],
   [
    "Interview tip",
    "Context ≠ output limit; quality often drops before the max (lost in the middle)"
   ]
  ]
 },
 {
  "h": "Evaluation metric formulas",
  "rows": [
   [
    "BLEU",
    "BP · exp(Σ wₙ log pₙ), pₙ = clipped n-gram precision, BP = min(1, e^(1−r/c))"
   ],
   [
    "ROUGE-N",
    "overlapping n-grams / n-grams in reference (recall)"
   ],
   [
    "ROUGE-L",
    "F-measure on longest common subsequence"
   ],
   [
    "Perplexity",
    "exp(−(1/N) Σ log p(xᵢ | x<ᵢ)) · lower is better"
   ],
   [
    "Precision@k",
    "relevant in top k / k"
   ],
   [
    "Recall@k",
    "relevant in top k / all relevant"
   ],
   [
    "Hit rate@k",
    "share of queries with ≥1 relevant doc in top k"
   ],
   [
    "MRR",
    "(1/|Q|) Σ 1 / rank of first relevant result"
   ],
   [
    "DCG@k",
    "Σᵢ (2^relᵢ − 1) / log₂(i + 1)"
   ],
   [
    "nDCG@k",
    "DCG@k / ideal DCG@k (0–1)"
   ],
   [
    "Faithfulness (RAGAS)",
    "claims supported by context / total claims in answer"
   ],
   [
    "pass@k (unbiased)",
    "1 − C(n−c, k) / C(n, k), n samples, c correct"
   ],
   [
    "Cohen's kappa",
    "(pₒ − pₑ) / (1 − pₑ)"
   ]
  ]
 },
 {
  "h": "LoRA / QLoRA hyperparameters",
  "rows": [
   [
    "Rank r",
    "8–64 typical; higher for harder or larger-shift tasks"
   ],
   [
    "Alpha α",
    "≈ r or 2r; update scaled by α/r (rsLoRA: α/√r)"
   ],
   [
    "Dropout",
    "0.0–0.1 (0.05 common)"
   ],
   [
    "Target modules",
    "q,k,v,o + gate/up/down (all linear) usually best"
   ],
   [
    "Learning rate",
    "LoRA ~1e-4–2e-4 · full FT ~1e-5–2e-5"
   ],
   [
    "Epochs",
    "1–3; watch eval loss for overfitting on small sets"
   ],
   [
    "Schedule",
    "warmup ~3–5% of steps, cosine or linear decay"
   ],
   [
    "Effective batch",
    "per-device batch × grad accumulation × GPUs (e.g. 16–128)"
   ],
   [
    "QLoRA base",
    "4-bit NF4 + double quantization, compute in bf16"
   ],
   [
    "QLoRA optimizer",
    "paged AdamW (8-bit) to survive memory spikes"
   ],
   [
    "Seq length / packing",
    "match real input length; pack short examples"
   ],
   [
    "Trainable params",
    "per adapted matrix: r × (d_in + d_out)"
   ]
  ]
 },
 {
  "h": "Vector index types & when to use",
  "rows": [
   [
    "Flat (exact)",
    "< ~100K–1M vectors or exact recall needed; GPU brute force scales further"
   ],
   [
    "HNSW",
    "default in-memory ANN; high recall, fast; memory-heavy (M, ef_construction, ef_search)"
   ],
   [
    "IVF-Flat",
    "k-means lists, scan nprobe lists; cheaper build, good at large scale"
   ],
   [
    "IVF-PQ",
    "IVF + product quantization; billions of vectors in RAM, lower recall → rescore"
   ],
   [
    "ScaNN",
    "Google's ANN with anisotropic quantization; strong speed/recall"
   ],
   [
    "DiskANN",
    "SSD-resident graph for billion-scale with small RAM"
   ],
   [
    "Scalar quant (int8)",
    "4× smaller than float32, small recall loss"
   ],
   [
    "Binary quant",
    "32× smaller; oversample + rescore with full vectors"
   ],
   [
    "LSH",
    "simple hashing ANN; mostly superseded by HNSW/IVF"
   ],
   [
    "Sparse (inverted index)",
    "BM25 / SPLADE; exact terms, IDs, codes"
   ],
   [
    "Rule of thumb",
    "HNSW until memory hurts → IVF-PQ / DiskANN; always hybrid for keywords"
   ]
  ]
 },
 {
  "h": "Sampling parameters",
  "rows": [
   [
    "temperature",
    "logits / T · 0 ≈ greedy · 0–0.3 extraction · 0.7–1.0 creative"
   ],
   [
    "top-k",
    "keep k most likely tokens"
   ],
   [
    "top-p (nucleus)",
    "smallest set with cumulative prob ≥ p (0.9–0.95 common)"
   ],
   [
    "min-p",
    "keep tokens with prob ≥ min_p × top token prob"
   ],
   [
    "frequency penalty",
    "subtract ∝ count of token so far (OpenAI range −2 to 2)"
   ],
   [
    "presence penalty",
    "flat subtraction if token appeared at all"
   ],
   [
    "repetition penalty",
    "divide/multiply logits of seen tokens (HF/vLLM, ~1.1)"
   ],
   [
    "max_tokens",
    "hard cap on output; truncation ≠ finished answer"
   ],
   [
    "stop sequences",
    "end generation at given strings"
   ],
   [
    "seed",
    "best-effort reproducibility; not guaranteed across hardware/versions"
   ],
   [
    "logit bias",
    "add bias to specific token IDs (ban or force)"
   ],
   [
    "Note",
    "some newer reasoning models fix or reject sampling params; check docs"
   ]
  ]
 },
 {
  "h": "Chunking strategies",
  "rows": [
   [
    "Fixed-size + overlap",
    "simple baseline; 300–800 tokens, 10–20% overlap"
   ],
   [
    "Recursive character",
    "split on paragraphs → lines → spaces until size fits"
   ],
   [
    "Sentence / paragraph",
    "keeps natural units; variable sizes"
   ],
   [
    "Structure-aware",
    "headings, Markdown/HTML sections, numbered clauses"
   ],
   [
    "Semantic",
    "split where embedding similarity between sentences drops"
   ],
   [
    "Parent–child (small-to-big)",
    "match small chunks, return parent section"
   ],
   [
    "Contextual retrieval",
    "prepend LLM-written doc context to each chunk before indexing"
   ],
   [
    "Late chunking",
    "embed whole doc with long-context model, pool per chunk"
   ],
   [
    "Tables",
    "keep whole table or row-wise with headers repeated"
   ],
   [
    "Code",
    "AST-aware: functions/classes with signatures and docstrings"
   ],
   [
    "Tune with",
    "recall@k / nDCG on a labeled question set, not intuition"
   ]
  ]
 },
 {
  "h": "RAG failure modes & fixes",
  "rows": [
   [
    "Right doc not retrieved",
    "hybrid BM25+dense, query rewrite, multi-query, better chunking"
   ],
   [
    "Retrieved but ranked low",
    "cross-encoder reranker, metadata boosts"
   ],
   [
    "Follow-ups fail",
    "rewrite into standalone query using chat history"
   ],
   [
    "Exact IDs/codes missed",
    "lexical search, keyword fields, exact-match filters"
   ],
   [
    "Chunk lacks context",
    "contextual retrieval, parent-document retrieval"
   ],
   [
    "Answer ignores context",
    "grounding instructions, fewer but better chunks, citations"
   ],
   [
    "Lost in the middle",
    "rerank and put best chunks first/last; trim k"
   ],
   [
    "Stale answers",
    "incremental sync, tombstones, date filters, freshness boost"
   ],
   [
    "Permission leaks",
    "ACL pre-filter at retrieval; per-tenant namespaces"
   ],
   [
    "Tables/charts unreadable",
    "layout-aware parsing, table serialization, VLM captions"
   ],
   [
    "Global 'summarize all' questions",
    "map-reduce or GraphRAG community summaries"
   ],
   [
    "Hallucinated citations",
    "verify cited span exists; abstain when unsupported"
   ]
  ]
 },
 {
  "h": "Agent patterns",
  "rows": [
   [
    "Prompt chaining",
    "fixed sequence of LLM steps with checks between"
   ],
   [
    "Router",
    "classify input → send to specialized prompt/model/tool"
   ],
   [
    "Parallelization",
    "run independent subtasks or votes concurrently, then aggregate"
   ],
   [
    "ReAct",
    "Thought → Action → Observation loop until done"
   ],
   [
    "Plan-and-execute",
    "plan upfront, execute steps, re-plan on failure"
   ],
   [
    "Orchestrator–workers",
    "lead agent splits task, workers do parts, lead merges"
   ],
   [
    "Evaluator–optimizer",
    "generator drafts, critic scores, loop until pass"
   ],
   [
    "Reflection / Reflexion",
    "self-critique after failure, store lessons in memory"
   ],
   [
    "Supervisor multi-agent",
    "central agent routes to specialist agents"
   ],
   [
    "Human-in-the-loop",
    "pause for approval before risky or irreversible actions"
   ],
   [
    "Guards for all",
    "max steps, token budget, timeouts, loop detection, audit log"
   ]
  ]
 },
 {
  "h": "Prompt patterns",
  "rows": [
   [
    "Zero-shot",
    "clear instruction + output format"
   ],
   [
    "Few-shot",
    "3–5 diverse, balanced examples"
   ],
   [
    "Chain-of-thought",
    "reason step by step (or use a reasoning model)"
   ],
   [
    "Self-consistency",
    "sample N reasoning paths, majority vote"
   ],
   [
    "Tree of Thoughts",
    "branch, score and search over partial solutions"
   ],
   [
    "Step-back",
    "ask for the general principle first, then solve"
   ],
   [
    "Least-to-most",
    "decompose into subproblems, solve in order"
   ],
   [
    "Role / persona",
    "sets tone and focus, not knowledge"
   ],
   [
    "Delimiters",
    "wrap data in tags to separate it from instructions"
   ],
   [
    "Structured output",
    "JSON schema / constrained decoding + validation"
   ],
   [
    "Critique & revise",
    "draft → critique against rubric → rewrite"
   ],
   [
    "Grounding",
    "answer only from context; say 'not found' otherwise"
   ],
   [
    "Prompt caching",
    "static instructions first, variable content last"
   ]
  ]
 },
 {
  "h": "Quantization formats",
  "rows": [
   [
    "FP16 / BF16",
    "2 bytes/param; BF16 has FP32's range → stabler training"
   ],
   [
    "FP8 (E4M3 / E5M2)",
    "1 byte/param; Hopper/Blackwell tensor cores; E4M3 for inference"
   ],
   [
    "INT8 (W8A8, SmoothQuant)",
    "weights + activations in 8-bit; outliers shifted into weights"
   ],
   [
    "LLM.int8() (bitsandbytes)",
    "8-bit with outlier features kept in FP16"
   ],
   [
    "NF4 (bitsandbytes)",
    "4-bit NormalFloat for QLoRA training"
   ],
   [
    "GPTQ",
    "post-training 4/3-bit weight quant using second-order (Hessian) error correction"
   ],
   [
    "AWQ",
    "4-bit weights; protects salient channels found from activations"
   ],
   [
    "GGUF",
    "llama.cpp file format; k-quants e.g. Q4_K_M, Q5_K_M, Q8_0; CPU/Apple/GPU"
   ],
   [
    "EXL2",
    "ExLlamaV2 mixed bits-per-weight format"
   ],
   [
    "MXFP4",
    "microscaling 4-bit float (used by gpt-oss weights)"
   ],
   [
    "Memory rule",
    "bytes ≈ params × bits / 8 (+ ~10–20% overhead, + KV cache)"
   ],
   [
    "Quality",
    "8-bit ≈ lossless; 4-bit small loss; < 4-bit noticeable on reasoning"
   ]
  ]
 },
 {
  "h": "Serving engines",
  "rows": [
   [
    "vLLM",
    "PagedAttention, continuous batching, prefix caching, OpenAI-compatible server, many quant formats"
   ],
   [
    "SGLang",
    "RadixAttention prefix cache, fast structured outputs, strong for agents/multi-call"
   ],
   [
    "TensorRT-LLM",
    "NVIDIA compiled engines, FP8/INT4, in-flight batching; top perf on NVIDIA"
   ],
   [
    "TGI (Hugging Face)",
    "Rust/Python server, continuous batching, HF Hub integration"
   ],
   [
    "Triton / NVIDIA Dynamo",
    "Triton: multi-framework model server · Dynamo: distributed, disaggregated LLM serving"
   ],
   [
    "llama.cpp",
    "C/C++ inference on CPU, Apple Metal, CUDA; GGUF models"
   ],
   [
    "Ollama",
    "wraps llama.cpp; model pull/run + local REST API; dev laptops"
   ],
   [
    "LM Studio",
    "desktop GUI for local GGUF/MLX models"
   ],
   [
    "Choose",
    "prod GPU → vLLM/SGLang/TRT-LLM · laptop/edge → llama.cpp/Ollama"
   ],
   [
    "Key metrics",
    "TTFT, inter-token latency, tokens/s per GPU, max concurrency at SLO"
   ]
  ]
 },
 {
  "h": "Cloud AI services: Azure · AWS · GCP",
  "rows": [
   [
    "Foundation model API",
    "Azure OpenAI / Microsoft Foundry · Amazon Bedrock · Vertex AI (Gemini, Model Garden)"
   ],
   [
    "Train / host own models",
    "Azure Machine Learning · SageMaker · Vertex AI training + endpoints"
   ],
   [
    "Managed RAG / search",
    "Azure AI Search · Bedrock Knowledge Bases, Kendra · Vertex AI Search, RAG Engine"
   ],
   [
    "Vector storage",
    "AI Search, Cosmos DB vectors · OpenSearch, Aurora pgvector · Vertex AI Vector Search, AlloyDB"
   ],
   [
    "Agents",
    "Foundry Agent Service · Bedrock Agents / AgentCore · Vertex AI Agent Engine + ADK"
   ],
   [
    "Safety filters",
    "Azure AI Content Safety · Bedrock Guardrails · Vertex safety filters, Model Armor"
   ],
   [
    "Document OCR / parsing",
    "Document Intelligence · Textract · Document AI"
   ],
   [
    "Speech",
    "Azure AI Speech · Transcribe + Polly · Speech-to-Text + Text-to-Speech"
   ],
   [
    "Serverless containers",
    "Container Apps / Functions · Lambda / Fargate · Cloud Run / Functions"
   ],
   [
    "Secrets & identity",
    "Key Vault + Managed Identity · Secrets Manager + IAM roles · Secret Manager + service accounts"
   ],
   [
    "Private networking",
    "Private Link · VPC endpoints (PrivateLink) · Private Service Connect"
   ],
   [
    "Lakehouse option",
    "Databricks on all three: Mosaic AI Model Serving, Vector Search, Unity Catalog"
   ]
  ]
 },
 {
  "h": "Classical ML metrics",
  "rows": [
   [
    "Accuracy",
    "(TP + TN) / all · misleading when classes are imbalanced"
   ],
   [
    "Precision",
    "TP / (TP + FP) · of predicted positives, how many are right"
   ],
   [
    "Recall (sensitivity)",
    "TP / (TP + FN) · of actual positives, how many found"
   ],
   [
    "Specificity",
    "TN / (TN + FP)"
   ],
   [
    "F1",
    "2PR / (P + R)"
   ],
   [
    "Fβ",
    "(1+β²)PR / (β²P + R) · β > 1 favors recall"
   ],
   [
    "ROC-AUC",
    "P(random positive scored above random negative)"
   ],
   [
    "PR-AUC",
    "area under precision–recall; better for rare positives"
   ],
   [
    "Log loss",
    "−(1/N) Σ [y log p + (1−y) log(1−p)]"
   ],
   [
    "MAE / MSE / RMSE",
    "mean |e| · mean e² · √MSE (RMSE punishes big errors)"
   ],
   [
    "R²",
    "1 − SS_res / SS_tot"
   ],
   [
    "MCC",
    "(TP·TN − FP·FN) / √((TP+FP)(TP+FN)(TN+FP)(TN+FN))"
   ],
   [
    "Silhouette",
    "(b − a) / max(a, b) per point, −1 to 1 (clustering)"
   ]
  ]
 },
 {
  "h": "Python & async snippets",
  "rows": [
   [
    "Bounded concurrency",
    "sem = asyncio.Semaphore(10); async with sem: await call()"
   ],
   [
    "Run all, keep errors",
    "await asyncio.gather(*tasks, return_exceptions=True)"
   ],
   [
    "Structured tasks (3.11+)",
    "async with asyncio.TaskGroup() as tg: tg.create_task(f())"
   ],
   [
    "Timeout",
    "await asyncio.wait_for(coro, timeout=30)"
   ],
   [
    "Blocking call in async",
    "await asyncio.to_thread(sync_fn, arg)"
   ],
   [
    "Retry with backoff",
    "tenacity: @retry(wait=wait_random_exponential(1, 60), stop=stop_after_attempt(5))"
   ],
   [
    "Async HTTP",
    "async with httpx.AsyncClient(timeout=30) as c: r = await c.post(url, json=body)"
   ],
   [
    "Stream to client",
    "return StreamingResponse(gen(), media_type=\"text/event-stream\")"
   ],
   [
    "Validate LLM JSON",
    "Answer.model_validate_json(text)  # Pydantic v2"
   ],
   [
    "Memoize",
    "@functools.lru_cache(maxsize=1024)  # hashable args only"
   ],
   [
    "Batch a list",
    "[xs[i:i+n] for i in range(0, len(xs), n)]"
   ],
   [
    "Count tokens (OpenAI)",
    "len(tiktoken.get_encoding(\"o200k_base\").encode(s))"
   ]
  ]
 },
 {
  "h": "30-60-90 day study roadmap by experience level",
  "rows": [
   [
    "Fresher · days 1–30",
    "Python, NumPy/pandas, ML basics, linear algebra; transformer & attention from scratch"
   ],
   [
    "Fresher · days 31–60",
    "Prompting, embeddings, build a RAG app (LangChain/LlamaIndex + FAISS/Chroma)"
   ],
   [
    "Fresher · days 61–90",
    "Deploy with FastAPI + Docker, add RAGAS evals, 2 portfolio projects, 150 DSA problems"
   ],
   [
    "Junior (1–3 yrs) · 1–30",
    "Transformer internals, tokenization, sampling, hybrid search + reranking"
   ],
   [
    "Junior · 31–60",
    "Agents & tool calling (LangGraph, MCP), LoRA fine-tune a 7B model, eval harness"
   ],
   [
    "Junior · 61–90",
    "Production: caching, streaming, observability, guardrails; mock interviews weekly"
   ],
   [
    "Mid (3–6 yrs) · 1–30",
    "Serving: vLLM, quantization, KV cache math, batching; cost & latency modeling"
   ],
   [
    "Mid · 31–60",
    "System design: 8–10 GenAI cases (RAG, agents, gateway, eval platform) end to end"
   ],
   [
    "Mid · 61–90",
    "LLMOps: CI evals, canary/shadow, drift, security (OWASP LLM); STAR stories on impact"
   ],
   [
    "Senior (6+ yrs) · 1–30",
    "Architecture trade-offs: build vs buy, model portfolio, multi-cloud, governance"
   ],
   [
    "Senior · 31–60",
    "Deep dives: distributed training, alignment (DPO/GRPO), safety & red teaming"
   ],
   [
    "Senior · 61–90",
    "Lead-level stories: org adoption, ROI, incidents, mentoring; practice 45-min design rounds"
   ]
  ]
 }
]);
