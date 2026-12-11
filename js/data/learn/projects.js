// Portfolio projects by role and level, with how to present them in an interview.
window.PROJECTS = [
 {
  "title": "Production RAG over company documents, with an evaluation suite",
  "roles": [
   "genai",
   "arch",
   "prompt"
  ],
  "levels": [
   "fresher",
   "jr",
   "mid"
  ],
  "shows": [
   "You can build the most-requested Gen AI system end to end, not just call an API",
   "You measure quality with retrieval and answer metrics instead of eyeballing outputs",
   "You understand chunking, hybrid search, re-ranking and citations and their trade-offs",
   "You can ship a deployable service with tracing and a clear README"
  ],
  "scope": [
   "Pick a realistic public corpus (e.g. a product's documentation, public policy PDFs or a company's annual reports) of 200+ documents",
   "Ingestion: parse PDFs/HTML keeping headings and tables, chunk by structure, store metadata (source, page, date)",
   "Baseline retrieval with dense embeddings in a vector database; answer with a prompt that requires citations",
   "Build a golden set of 100–200 questions with expected sources, including unanswerable ones",
   "Measure recall@k, MRR, faithfulness and answer correctness; add an LLM judge checked against your own labels",
   "Improve: hybrid search (BM25 + vectors with reciprocal rank fusion), a cross-encoder re-ranker, query rewriting; record each change's effect",
   "Serve with FastAPI and streaming, add tracing, Docker, and a 'not found' path for weak retrieval",
   "Run the eval in CI so every prompt or config change is gated"
  ],
  "stack": [
   "Python",
   "FastAPI",
   "LlamaIndex or LangChain",
   "Qdrant, pgvector or Elasticsearch",
   "BM25",
   "bge or similar embedding model",
   "cross-encoder re-ranker",
   "Ragas or DeepEval",
   "Langfuse",
   "Docker",
   "GitHub Actions"
  ],
  "stretch": [
   "Document-level access control enforced as a filter inside the vector query",
   "Incremental re-indexing when documents change, with a freshness metric",
   "Ablation table comparing 3 chunking strategies and 3 top-k values",
   "Cost and latency dashboard per query"
  ],
  "talk": "**60-second pitch:** \"I built a question-answering system over [N] documents with citations. What makes it production-grade is the evaluation: a [N]-question golden set with unanswerable questions, retrieval and answer metrics, and a CI gate. Hybrid search plus re-ranking took recall@5 from [X]% to [Y]% and faithfulness to [Z]% at p95 latency of [N] s.\"\n**Numbers to quote:** corpus size, recall@k before and after each change, faithfulness, refusal accuracy on unanswerable questions, p50/p95 latency, cost per query.\n**Trade-offs to discuss:** chunk size vs context precision; re-ranker quality vs added latency; top-k vs tokens per query; LLM judge vs human labels (and how you validated the judge).\n**Questions to expect:** Why that chunk size? How did you build the golden set? How do you handle tables? What happens when a document is updated? How would you enforce permissions? How would this scale to 10 million chunks?",
  "resume": "Built a RAG assistant over [N] documents with hybrid search and re-ranking, raising recall@5 from [X]% to [Y]% and faithfulness to [Z]% on a [N]-question eval set gated in CI, at [N] s p95 latency."
 },
 {
  "title": "Agentic workflow with LangGraph and tool calling",
  "roles": [
   "genai",
   "arch"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You can design stateful, multi-step LLM workflows with tools, not just single prompts",
   "You know agent failure modes and put guardrails around them (step limits, validation, human approval)",
   "You can trace, test and evaluate an agent's trajectory",
   "You can judge when a fixed workflow beats an autonomous agent"
  ],
  "scope": [
   "Choose a concrete task, e.g. a travel-expense assistant that reads receipts, checks policy and drafts a report, or an IT helpdesk agent",
   "Model it as a LangGraph state graph: typed state, nodes, conditional edges, and a checkpointer for persistence",
   "Implement 3–5 tools with strict JSON schemas and argument validation (Pydantic)",
   "Add a human-in-the-loop interrupt before any action with side effects",
   "Add guardrails: max steps, timeouts, retries with backoff, tool error handling, and a fallback answer",
   "Build a test set of 30–50 tasks and measure task success rate, steps per task, tool-call accuracy and cost",
   "Trace every run and inspect failures; fix the top failure modes and re-measure"
  ],
  "stack": [
   "Python",
   "LangGraph",
   "an LLM API with tool calling",
   "Pydantic",
   "SQLite or Postgres checkpointer",
   "LangSmith or Langfuse",
   "FastAPI"
  ],
  "stretch": [
   "Compare the agent with a fixed workflow on the same tasks (success, cost, latency)",
   "Add long-term memory with summaries stored per user",
   "Parallel tool calls and a planner/executor split",
   "Prompt-injection tests through tool outputs"
  ],
  "talk": "**60-second pitch:** \"I built a [task] agent in LangGraph with [N] tools and a human approval step before any action. On a [N]-task test set it completes [X]% of tasks with an average of [N] steps and [cost] per task. Tracing showed most failures were [failure type], which I fixed by [change].\"\n**Numbers to quote:** task success rate, tool-call accuracy, steps and tokens per task, cost per task, latency, success before vs after fixes.\n**Trade-offs to discuss:** agent autonomy vs reliability; one agent with many tools vs smaller specialised nodes; where to put human approval; model size vs cost per step.\n**Questions to expect:** Why LangGraph rather than a simple loop? How do you stop infinite loops? How do you test non-deterministic behaviour? What happens when a tool fails mid-task? How would a malicious tool output be handled?",
  "resume": "Built a LangGraph agent with [N] validated tools and human-in-the-loop approval, reaching [X]% task success on a [N]-task benchmark while cutting average cost per task by [Y]% after trace-driven fixes."
 },
 {
  "title": "MCP server for an internal tool",
  "roles": [
   "genai",
   "arch"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You understand the Model Context Protocol: tools, resources, prompts and transports",
   "You can expose a real system safely to AI assistants with auth and least privilege",
   "You think about tool design: clear names, schemas, error messages and side effects"
  ],
  "scope": [
   "Pick a system with an API, e.g. a ticketing tool, a Postgres database, internal docs, or a calendar",
   "Build an MCP server with the official Python or TypeScript SDK exposing 4–6 well-described tools and a few resources",
   "Run it locally over stdio and test with MCP Inspector and an MCP-capable client",
   "Add input validation, read-only defaults, pagination and helpful error messages",
   "Add a remote transport (Streamable HTTP) with authentication and per-user permissions",
   "Log every tool call and write integration tests",
   "Document the tools and a security model in the README"
  ],
  "stack": [
   "Python or TypeScript",
   "official MCP SDK (e.g. FastMCP in the Python SDK)",
   "MCP Inspector",
   "Docker",
   "OAuth or token auth",
   "pytest"
  ],
  "stretch": [
   "Confirmation step for write operations",
   "Evaluate tool-selection accuracy across 2 LLMs with the same server",
   "Rate limiting and audit log export",
   "Publish it as an open-source package with examples"
  ],
  "talk": "**60-second pitch:** \"I built an MCP server that lets AI assistants work with [system] through [N] tools. It runs locally over stdio and remotely over HTTP with authentication, is read-only by default, and every call is logged. In tests, [model] picked the right tool [X]% of the time on [N] requests.\"\n**Numbers to quote:** number of tools, tool-selection accuracy, latency per call, test coverage.\n**Trade-offs to discuss:** few general tools vs many specific ones; how tool descriptions affect model behaviour; local vs remote transport; where to enforce permissions.\n**Questions to expect:** What is MCP and why not just function calling? How do you handle auth? What stops a prompt-injected model from deleting data? How do you version tools?",
  "resume": "Built an MCP server exposing [N] tools for [system] over stdio and authenticated HTTP, with read-only defaults and audit logging; [model] selected the correct tool in [X]% of [N] test requests."
 },
 {
  "title": "Fine-tune a small model with LoRA/QLoRA and compare it to prompting",
  "roles": [
   "mle",
   "research",
   "genai"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You know when fine-tuning beats prompting or RAG, backed by your own experiment",
   "You can prepare data, train with PEFT, and avoid common training mistakes",
   "You evaluate fairly on held-out data and report cost and latency, not just accuracy"
  ],
  "scope": [
   "Choose a narrow task with a public dataset: e.g. structured extraction, classification of support tickets, or SQL generation",
   "Build prompting baselines: zero-shot and few-shot with a larger API model and with the small base model",
   "Format the data into instruction/response pairs; split train/validation/test with no leakage",
   "Fine-tune a 1–8B open model with LoRA, then QLoRA (4-bit NF4); log loss curves",
   "Evaluate all variants on the same test set with task metrics (exact match, F1, JSON validity)",
   "Measure latency, throughput and cost per 1,000 requests for each option",
   "Write up results, failure analysis and a recommendation"
  ],
  "stack": [
   "PyTorch",
   "Hugging Face Transformers",
   "PEFT",
   "TRL",
   "bitsandbytes",
   "Unsloth (optional)",
   "Weights & Biases",
   "vLLM for serving"
  ],
  "stretch": [
   "Sweep LoRA rank and target modules and plot the results",
   "Check catastrophic forgetting on a general benchmark",
   "Serve multiple LoRA adapters on one base model",
   "Merge the adapter and quantize for deployment"
  ],
  "talk": "**60-second pitch:** \"I tested whether fine-tuning a [N]B model beats prompting for [task]. QLoRA on a single [GPU] took [N] hours. The fine-tuned model reached [X] F1 versus [Y] for few-shot prompting of a larger model, at about [Z]× lower cost per request — but only after I fixed [data issue].\"\n**Numbers to quote:** dataset size, trainable parameter share, GPU hours, task metric for every variant, latency and cost per 1,000 requests.\n**Trade-offs to discuss:** LoRA vs QLoRA vs full fine-tuning; rank choice; prompting vs fine-tuning vs RAG; data quality vs quantity; maintenance cost of a custom model.\n**Questions to expect:** Why this rank and which modules? How did you prevent leakage? What is NF4? How would you know if it forgot general skills? When would you not fine-tune?",
  "resume": "Fine-tuned a [N]B open model with QLoRA on [N] examples, reaching [X] F1 on [task] vs [Y] for few-shot prompting of a larger model, at [Z]× lower inference cost."
 },
 {
  "title": "LLM evaluation harness with LLM-as-judge validated against human labels",
  "roles": [
   "genai",
   "ds",
   "ops",
   "research",
   "prompt"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You treat evaluation as engineering: datasets, metrics, versioning and regression gates",
   "You know the biases of LLM judges and how to check a judge against humans",
   "You can turn vague 'quality' into measurable, reproducible numbers"
  ],
  "scope": [
   "Pick an application (your RAG app or a summariser) and define 3–5 quality criteria with written rubrics",
   "Collect 200+ test cases from real or realistic traffic, including edge cases and adversarial ones",
   "Have humans (you plus at least one other person) label a subset of 100+ outputs against the rubric",
   "Implement LLM-judge prompts per criterion; use pairwise or rubric scoring; randomise order to reduce position bias",
   "Measure agreement between judge and humans (Cohen's kappa, Spearman correlation) and between the humans themselves",
   "Iterate on the judge prompt until agreement is acceptable; document where the judge is unreliable",
   "Package it as a CLI and CI step that compares a candidate version against a baseline and fails on regressions"
  ],
  "stack": [
   "Python",
   "pandas",
   "an LLM API",
   "promptfoo, DeepEval or a custom harness",
   "Argilla or Label Studio for labelling",
   "GitHub Actions",
   "scipy / scikit-learn for agreement metrics"
  ],
  "stretch": [
   "Confidence intervals with bootstrapping so small differences aren't over-read",
   "Compare judges from two model families and a cheaper small judge",
   "Dashboard tracking quality across releases",
   "Detect judge self-preference bias by judging outputs from several models"
  ],
  "talk": "**60-second pitch:** \"I built an evaluation harness for [app]: [N] test cases, [N] criteria with rubrics, and LLM judges validated against [N] human labels. The judge agrees with humans at kappa [X], close to human–human agreement of [Y]. It now runs in CI and has caught [N] regressions.\"\n**Numbers to quote:** dataset size, judge–human and human–human agreement, cost and time per eval run, regressions caught.\n**Trade-offs to discuss:** pairwise vs absolute scoring; judge model cost vs reliability; position, verbosity and self-preference biases; when humans must stay in the loop.\n**Questions to expect:** How do you know the judge is right? How many test cases are enough? How do you stop the eval set from going stale? How do you handle non-determinism?",
  "resume": "Built an LLM evaluation harness with [N] test cases and rubric-based LLM judges validated against human labels (Cohen's kappa [X]), gating releases in CI and catching [N] regressions before production."
 },
 {
  "title": "Inference serving benchmark: vLLM vs another engine, with quantization",
  "roles": [
   "mle",
   "ops"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You understand LLM serving performance: prefill vs decode, batching, KV cache, quantization",
   "You can run a fair, reproducible benchmark and explain the results",
   "You can turn benchmark data into a deployment recommendation with cost"
  ],
  "scope": [
   "Pick an open 7–8B model and one GPU type; define workloads (short chat, long-context RAG, batch summarisation)",
   "Serve it with vLLM and with a second engine (e.g. SGLang, TGI or TensorRT-LLM)",
   "Write a load generator that measures TTFT, inter-token latency, end-to-end latency and throughput at several concurrency levels",
   "Compare precisions: FP16/BF16 vs FP8 or INT8 vs 4-bit (AWQ or GPTQ)",
   "Check quality impact of quantization on a small task benchmark",
   "Plot latency vs throughput curves and compute cost per million tokens",
   "Write a recommendation per workload, with caveats"
  ],
  "stack": [
   "vLLM",
   "SGLang, TGI or TensorRT-LLM",
   "AWQ / GPTQ / FP8 quantized checkpoints",
   "Python asyncio load generator",
   "Prometheus and Grafana",
   "nvidia-smi / DCGM",
   "matplotlib"
  ],
  "stretch": [
   "Measure the effect of prefix caching on RAG-style prompts with shared system prompts",
   "Try speculative decoding and report when it helps",
   "Test tensor parallelism across 2 GPUs",
   "Autoscaling experiment on Kubernetes"
  ],
  "talk": "**60-second pitch:** \"I benchmarked [model] on [GPU] across two serving engines and three precisions for three workloads. At [N] concurrent users, [engine] delivered [X] tokens/s with p95 TTFT of [N] ms. AWQ 4-bit cut memory by about [Y]% with a [Z]-point drop on my task benchmark, which made it the best cost per million tokens for the chat workload.\"\n**Numbers to quote:** TTFT p50/p95, inter-token latency, throughput at fixed latency targets, GPU memory, quality change after quantization, cost per million tokens.\n**Trade-offs to discuss:** throughput vs latency; quantization vs quality; why decode is memory-bandwidth bound; continuous batching and PagedAttention; when prefix caching helps.\n**Questions to expect:** Why does TTFT grow with prompt length? What limits batch size? Why is 4-bit sometimes slower? How would you size a fleet for [N] QPS?",
  "resume": "Benchmarked [model] serving across 2 engines and 3 precisions on [GPU]; 4-bit AWQ with [engine] cut cost per million tokens by [X]% at p95 TTFT under [N] ms with a [Y]-point quality drop."
 },
 {
  "title": "Guardrails and prompt-injection test suite",
  "roles": [
   "genai",
   "ops",
   "prompt"
  ],
  "levels": [
   "jr",
   "mid",
   "sr"
  ],
  "shows": [
   "You understand LLM security risks such as those in the OWASP Top 10 for LLM applications",
   "You can build layered defences and measure them, not just add a disclaimer",
   "You balance safety against false refusals"
  ],
  "scope": [
   "Take an existing app (RAG bot or agent with tools) as the target",
   "Write a threat model: direct injection, indirect injection via documents and tool outputs, data exfiltration, jailbreaks, PII leakage",
   "Build an attack suite of 100+ cases, plus a benign set to measure over-blocking",
   "Add layered defences: input classifier, separating instructions from untrusted content, tool permission limits, output filters, PII redaction",
   "Measure attack success rate and false-refusal rate before and after each defence",
   "Automate it as a red-team job in CI"
  ],
  "stack": [
   "Python",
   "NeMo Guardrails or Guardrails AI",
   "Llama Guard or a similar safety classifier",
   "Microsoft Presidio",
   "promptfoo or garak",
   "pytest"
  ],
  "stretch": [
   "Canary tokens to detect system-prompt or data leakage",
   "Attack generation with an LLM to grow the suite",
   "Latency budget analysis of each guardrail layer",
   "Write-up mapped to OWASP Top 10 for LLM applications categories"
  ],
  "talk": "**60-second pitch:** \"I red-teamed a [RAG bot/agent] with [N] attacks across [N] categories. The undefended app failed [X]% of them, mostly indirect injection through retrieved documents. With layered guardrails the attack success rate fell to [Y]% while false refusals on [N] benign queries stayed at [Z]%, adding [N] ms latency.\"\n**Numbers to quote:** attack success rate by category, false-refusal rate, latency added per layer.\n**Trade-offs to discuss:** safety vs helpfulness; classifier cost and latency; why prompt instructions alone are not a defence; least-privilege tools as the strongest control.\n**Questions to expect:** What is indirect prompt injection? Can it be fully solved? How would you protect an agent that reads emails? How do you keep the suite current?",
  "resume": "Built a [N]-case prompt-injection and jailbreak test suite in CI; layered guardrails cut attack success from [X]% to [Y]% with a [Z]% false-refusal rate and [N] ms added latency."
 },
 {
  "title": "Text-to-SQL assistant with safety checks",
  "roles": [
   "genai",
   "ds"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You can ground an LLM in structured data and schemas",
   "You know how to make generated code safe to execute",
   "You evaluate with execution accuracy, not string matching"
  ],
  "scope": [
   "Use a public database with a realistic schema (e.g. a sample retail or a public benchmark database)",
   "Provide schema context: table and column descriptions, sample values, and retrieval of relevant tables for large schemas",
   "Generate SQL with few-shot examples and structured output",
   "Safety: read-only database role, parse the SQL (e.g. with sqlglot) to allow only SELECT, enforce LIMIT and query timeouts",
   "Self-correction loop: on execution error, feed the error back once or twice",
   "Evaluate execution accuracy on 100+ question/SQL pairs, including ambiguous and unanswerable questions",
   "Return results with the SQL shown and a natural-language summary"
  ],
  "stack": [
   "Python",
   "Postgres or DuckDB",
   "sqlglot",
   "an LLM API",
   "LangChain or plain SDK",
   "Streamlit",
   "pytest"
  ],
  "stretch": [
   "Evaluate on a public benchmark subset such as Spider or BIRD",
   "Clarifying-question mode for ambiguous requests",
   "Semantic layer of business metrics definitions",
   "Chart generation from results"
  ],
  "talk": "**60-second pitch:** \"I built a text-to-SQL assistant over a [N]-table database. Every query is parsed and checked, runs with a read-only role, a timeout and a row limit. Execution accuracy on [N] questions is [X]%, up from [Y]% after adding table retrieval and an error-correction loop.\"\n**Numbers to quote:** execution accuracy, accuracy by difficulty, unsafe queries blocked, latency.\n**Trade-offs to discuss:** whole schema in the prompt vs table retrieval; self-correction cost; how strict the safety parser is; when to ask a clarifying question.\n**Questions to expect:** How do you prevent DROP TABLE? How do you handle a 500-table schema? How do you evaluate correctness? What about row-level security?",
  "resume": "Built a text-to-SQL assistant over a [N]-table database with parser-enforced read-only queries; schema retrieval and self-correction raised execution accuracy from [X]% to [Y]% on [N] test questions."
 },
 {
  "title": "Multimodal document extraction pipeline (invoices, forms, receipts)",
  "roles": [
   "genai",
   "mle"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You can combine OCR, layout analysis and vision-language models for real business documents",
   "You produce validated structured output, not free text",
   "You measure field-level accuracy and route low-confidence cases to humans"
  ],
  "scope": [
   "Collect a public dataset of invoices, receipts or forms (several public datasets exist for receipts and forms)",
   "Define a target schema with Pydantic: fields, types and validation rules",
   "Baseline: OCR plus an LLM with structured output",
   "Alternative: a vision-language model reading page images directly",
   "Add validation (totals add up, dates parse, required fields present) and a confidence score",
   "Evaluate field-level precision, recall and F1, plus cost and latency per page, for both approaches",
   "Route low-confidence documents to a simple human review UI"
  ],
  "stack": [
   "Python",
   "Pydantic",
   "Docling, Unstructured or PaddleOCR",
   "a vision-language model API or open VLM",
   "FastAPI",
   "Streamlit",
   "pandas"
  ],
  "stretch": [
   "Handle multi-page documents and tables",
   "Fine-tune a small VLM or layout model and compare",
   "Batch pipeline with a queue for thousands of documents",
   "Active learning: use reviewed documents to improve prompts or the model"
  ],
  "talk": "**60-second pitch:** \"I built a pipeline that turns scanned invoices into validated JSON. I compared OCR-plus-LLM with a vision-language model on [N] documents: the VLM reached [X] field-level F1 vs [Y], but cost [Z]× more per page, so I route only low-confidence pages to it.\"\n**Numbers to quote:** field-level F1 per approach, cost and latency per page, share of documents auto-approved vs sent to review.\n**Trade-offs to discuss:** OCR + text LLM vs VLM; validation rules vs model confidence; human review thresholds.\n**Questions to expect:** How do you handle tables and handwriting? How do you get a confidence score from an LLM? How would you scale to 100,000 pages a day?",
  "resume": "Built a document-extraction pipeline combining OCR, an LLM and a VLM fallback, reaching [X] field-level F1 on [N] documents and auto-approving [Y]% of pages at [cost] per page."
 },
 {
  "title": "Real-time voice agent",
  "roles": [
   "genai"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You can build low-latency, streaming, multi-component AI systems",
   "You understand the speech pipeline: VAD, speech-to-text, LLM, text-to-speech, barge-in",
   "You can measure and optimise end-to-end latency"
  ],
  "scope": [
   "Pick a use case: appointment booking, restaurant FAQ, or a support line",
   "Build the pipeline: voice activity detection → streaming speech-to-text → LLM with tools → streaming text-to-speech",
   "Use a framework such as LiveKit Agents or Pipecat for WebRTC transport and turn-taking",
   "Implement barge-in (user interrupts the agent) and short, spoken-style responses",
   "Add 2–3 tools (check availability, book slot) with confirmation before actions",
   "Measure time from end of user speech to first audio, per component",
   "Test with 20+ scripted conversations and record success rate"
  ],
  "stack": [
   "Python",
   "LiveKit Agents or Pipecat",
   "Silero VAD",
   "a streaming STT service or Whisper",
   "an LLM API",
   "a streaming TTS service",
   "WebRTC"
  ],
  "stretch": [
   "Compare a speech-to-speech model with the cascaded pipeline",
   "Telephony integration via SIP",
   "Multilingual support",
   "Latency dashboard and automatic conversation evaluation"
  ],
  "talk": "**60-second pitch:** \"I built a voice agent for [use case] with streaming STT, an LLM with tools, and streaming TTS. Median time from the user stopping to the first audio reply is [N] ms; the biggest gain came from [streaming TTS / smaller model / prompt shortening]. It completes [X]% of [N] scripted booking conversations.\"\n**Numbers to quote:** voice-to-voice latency broken down by component, task completion rate, interruption handling success.\n**Trade-offs to discuss:** cascaded vs speech-to-speech models; latency vs model quality; endpointing sensitivity; confirming actions by voice.\n**Questions to expect:** Where does the latency go? How do you handle interruptions? How do you test voice agents? How do you handle bad audio?",
  "resume": "Built a real-time voice agent for [use case] with streaming STT, tool-calling LLM and TTS, reaching [N] ms median voice-to-voice latency and [X]% task completion on [N] test calls."
 },
 {
  "title": "LLMOps pipeline: tracing, cost dashboards and CI evaluations",
  "roles": [
   "ops",
   "genai"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You can run LLM applications in production with observability and release discipline",
   "You understand prompt and model versioning, eval gates and rollbacks",
   "You make cost and latency visible and controllable"
  ],
  "scope": [
   "Take an existing LLM app and instrument every step with tracing (OpenTelemetry-compatible)",
   "Version prompts and model configs in the repo; tag each trace with versions",
   "Build dashboards: requests, latency percentiles, tokens, cost per request and per user, error and refusal rates",
   "Add a CI workflow that runs the eval suite on every pull request and blocks regressions",
   "Deploy with canary or shadow traffic for new prompt or model versions",
   "Set alerts for cost spikes, latency, error rates and quality drops from sampled online evals",
   "Write a runbook for incidents (provider outage, quality regression)"
  ],
  "stack": [
   "Langfuse, LangSmith or Arize Phoenix",
   "OpenTelemetry",
   "Prometheus and Grafana",
   "GitHub Actions",
   "Docker",
   "Kubernetes or a managed container service",
   "LiteLLM"
  ],
  "stretch": [
   "Online evaluation on sampled production traffic with an LLM judge",
   "Automatic fallback to a second provider on errors",
   "Per-tenant budgets and rate limits",
   "Drift detection on query topics using embeddings"
  ],
  "talk": "**60-second pitch:** \"I set up LLMOps for [app]: every request traced with prompt and model versions, dashboards for latency and cost per request, and an eval gate in CI. Canary releases and alerts caught [N] regressions before full rollout, and cost visibility led to changes that cut spend by [X]%.\"\n**Numbers to quote:** cost per request before/after, p95 latency, regressions caught, mean time to detect an issue.\n**Trade-offs to discuss:** what to log vs privacy; sampling rate for online evals; build vs buy for observability; strict vs soft CI gates.\n**Questions to expect:** How do you version prompts? How do you roll back? How do you detect quality drift without labels? What alerts matter most?",
  "resume": "Built an LLMOps pipeline with tracing, cost dashboards and CI eval gates for [app]; canary releases caught [N] regressions and cost-per-request fell [X]% after visibility-driven changes."
 },
 {
  "title": "GraphRAG: knowledge-graph-enhanced retrieval",
  "roles": [
   "genai",
   "research",
   "arch"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You understand where plain vector RAG fails (multi-hop and global questions)",
   "You can build a knowledge graph from text with LLMs and query it",
   "You compare approaches with evidence, including cost"
  ],
  "scope": [
   "Pick a corpus with many connected entities (e.g. a company's public filings, a set of research papers, or a wiki dump)",
   "Extract entities and relations with an LLM into a graph database; deduplicate entities",
   "Build community summaries (e.g. using a community detection algorithm such as Leiden), following the Microsoft GraphRAG approach, or use the open-source GraphRAG library",
   "Implement local (entity-centred) and global (community-summary) search",
   "Create an eval set of single-hop, multi-hop and global 'summarise themes' questions",
   "Compare against vector RAG on quality, indexing cost and query latency"
  ],
  "stack": [
   "Python",
   "Microsoft GraphRAG library or LlamaIndex property graphs",
   "Neo4j",
   "networkx",
   "an LLM API",
   "an embedding model"
  ],
  "stretch": [
   "Hybrid: vector retrieval plus graph expansion",
   "Incremental graph updates when documents change",
   "Visualisation of the graph and the evidence used per answer"
  ],
  "talk": "**60-second pitch:** \"Vector RAG struggled with multi-hop and 'what are the main themes' questions on [corpus], so I built a GraphRAG pipeline. On [N] questions, it improved multi-hop accuracy from [X]% to [Y]% and global questions substantially, but indexing cost was [Z]× higher, so I recommend it only for [type of corpus].\"\n**Numbers to quote:** accuracy by question type, indexing tokens and cost, query latency, graph size.\n**Trade-offs to discuss:** indexing cost vs query quality; entity resolution errors; when vector RAG is enough.\n**Questions to expect:** Why does vector RAG fail on global questions? How do you resolve duplicate entities? How do you keep the graph updated?",
  "resume": "Built a GraphRAG pipeline over [N] documents; improved multi-hop QA accuracy from [X]% to [Y]% vs vector RAG, with an indexing-cost analysis guiding when to use it."
 },
 {
  "title": "Recommendation system with LLM re-ranking",
  "roles": [
   "mle",
   "ds"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You know classic recommender architecture: candidate generation then ranking",
   "You can evaluate with ranking metrics and design offline experiments",
   "You can judge where an LLM adds value and what it costs"
  ],
  "scope": [
   "Use a public dataset such as MovieLens or an Amazon reviews dataset",
   "Baselines: popularity and matrix factorisation or item-to-item similarity",
   "Two-tower model or embedding-based candidate generation with an ANN index",
   "A learned ranker (gradient-boosted trees) on user, item and interaction features",
   "LLM re-ranking of the top 20 using user history and item text, with explanations",
   "Evaluate recall@k, nDCG@10 and coverage with a time-based split",
   "Measure latency and cost of the LLM step and decide where it fits"
  ],
  "stack": [
   "Python",
   "PyTorch",
   "LightGBM or XGBoost",
   "FAISS",
   "sentence-transformers",
   "an LLM API",
   "pandas"
  ],
  "stretch": [
   "Cold-start handling for new items using text embeddings",
   "Diversity-aware re-ranking",
   "Simulated A/B test analysis with confidence intervals"
  ],
  "talk": "**60-second pitch:** \"I built a two-stage recommender on [dataset]: embedding retrieval plus a gradient-boosted ranker, then tested LLM re-ranking of the top 20. The ranker improved nDCG@10 from [X] to [Y]; LLM re-ranking added [Z] but cost [N] ms and [cost] per request, so I'd use it for email digests, not live pages.\"\n**Numbers to quote:** recall@k, nDCG@10, coverage, latency and cost of each stage.\n**Trade-offs to discuss:** two-stage design; time-based vs random splits; LLM quality vs cost; cold start.\n**Questions to expect:** Why a time-based split? How do you handle position bias in logs? How would you run the online test?",
  "resume": "Built a two-stage recommender on [dataset] with embedding retrieval, a GBDT ranker and optional LLM re-ranking, improving nDCG@10 from [X] to [Y] with a latency/cost analysis of each stage."
 },
 {
  "title": "Meaningful open-source contribution to a Gen AI library",
  "roles": [
   "genai",
   "mle",
   "ops",
   "research",
   "arch",
   "ds",
   "prompt"
  ],
  "levels": [
   "fresher",
   "jr",
   "mid",
   "sr"
  ],
  "shows": [
   "You can read and work in a large, unfamiliar codebase",
   "You collaborate in public: issues, code review, tests, documentation",
   "Your work is verifiable by anyone through public links"
  ],
  "scope": [
   "Pick a library you actually use (e.g. LangChain, LlamaIndex, vLLM, Hugging Face Transformers, PEFT, DSPy, Ragas, an MCP SDK)",
   "Read the contributing guide; set up the dev environment and run the test suite",
   "Start with a 'good first issue', documentation fix or reproducible bug report",
   "Then take a real bug or small feature: discuss it in the issue first, then open a pull request with tests",
   "Respond to review feedback quickly and politely until merged",
   "Do 2–4 contributions over a few months rather than one tiny one"
  ],
  "stack": [
   "Git and GitHub",
   "the library's test framework (often pytest)",
   "Python",
   "pre-commit / linters"
  ],
  "stretch": [
   "Own a small integration or module end to end",
   "Write a blog post explaining the bug and fix",
   "Become a regular reviewer on issues in that area"
  ],
  "talk": "**60-second pitch:** \"I contributed [N] merged pull requests to [library], including [the most meaningful one: e.g. fixing a streaming bug in the X integration]. I reproduced the issue, wrote a failing test, fixed it and worked through review with the maintainers.\"\n**Numbers to quote:** merged PRs, the user impact if known (e.g. issue upvotes), tests added.\n**Trade-offs to discuss:** the design alternatives maintainers raised in review and why the final approach was chosen.\n**Questions to expect:** How did you find your way around the codebase? What feedback did you get in review? What would you change in the library's design?",
  "resume": "Contributed [N] merged pull requests to [library] ([stars]+ GitHub stars), including a fix for [bug/feature] with regression tests, reviewed and merged by core maintainers."
 },
 {
  "title": "Reproduce a research paper",
  "roles": [
   "research",
   "mle"
  ],
  "levels": [
   "fresher",
   "jr",
   "mid"
  ],
  "shows": [
   "You can read a paper closely and implement it from the description",
   "You run careful experiments and report honestly when results differ",
   "You understand the method deeply enough to discuss its limits"
  ],
  "scope": [
   "Pick a recent, well-scoped paper with a public dataset and modest compute (e.g. a LoRA variant, a decoding method, a retrieval technique, a small-scale alignment method)",
   "Write a one-page summary: claim, method, experiments, what you'll reproduce",
   "Implement the method (from scratch where feasible), and a baseline",
   "Reproduce one key table or figure at small scale with fixed seeds and multiple runs",
   "Report results with variance; explain differences from the paper",
   "Run one ablation or extension the paper didn't",
   "Publish the code and a write-up"
  ],
  "stack": [
   "PyTorch",
   "Hugging Face libraries",
   "Weights & Biases",
   "a single GPU or cloud credits",
   "matplotlib"
  ],
  "stretch": [
   "Share findings with the authors or in a public discussion",
   "Extend the method to a new dataset or model size",
   "Submit to a reproducibility challenge or workshop"
  ],
  "talk": "**60-second pitch:** \"I reproduced [paper]'s main result on [dataset] at smaller scale. My implementation got [X] vs the reported [Y]; the gap came from [reason I found]. I also ran an ablation showing [finding], which the paper didn't test.\"\n**Numbers to quote:** your result vs the paper's, variance across seeds, compute used.\n**Trade-offs to discuss:** what you changed to fit your compute, and how that might affect conclusions.\n**Questions to expect:** What is the paper's key idea? Where does it fail? What would you try next? How confident are you in the reproduction?",
  "resume": "Reproduced [paper] from scratch in PyTorch, matching the reported [metric] within [X] points at reduced scale, and ran an ablation showing [finding]; code and write-up public on GitHub."
 },
 {
  "title": "Semantic search engine from scratch: BM25, dense, hybrid and re-ranking",
  "roles": [
   "genai",
   "mle"
  ],
  "levels": [
   "fresher",
   "jr"
  ],
  "shows": [
   "You understand retrieval fundamentals that every RAG system depends on",
   "You can evaluate retrieval with standard IR metrics",
   "You can explain sparse vs dense retrieval trade-offs with your own data"
  ],
  "scope": [
   "Use a public retrieval dataset with relevance labels (e.g. a dataset from the BEIR collection)",
   "Implement BM25 yourself (then compare with a library)",
   "Add dense retrieval with a sentence-embedding model and an ANN index (HNSW)",
   "Combine them with reciprocal rank fusion",
   "Add a cross-encoder re-ranker on the top 50",
   "Evaluate recall@k, MRR and nDCG@10 for every setup; measure latency",
   "Build a small search UI and a write-up of results"
  ],
  "stack": [
   "Python",
   "NumPy",
   "rank_bm25 (for comparison)",
   "sentence-transformers",
   "FAISS or hnswlib",
   "a cross-encoder model",
   "Streamlit"
  ],
  "stretch": [
   "Fine-tune the embedding model on in-domain pairs",
   "Try a learned sparse model (e.g. SPLADE)",
   "Explore HNSW parameters vs recall and latency"
  ],
  "talk": "**60-second pitch:** \"I built a search engine from scratch on [dataset]: BM25, dense retrieval, hybrid fusion and re-ranking. Hybrid beat either alone, raising nDCG@10 from [X] to [Y], and the re-ranker added [Z] more at [N] ms extra latency.\"\n**Numbers to quote:** nDCG@10, recall@100, MRR, latency per stage.\n**Trade-offs to discuss:** sparse vs dense; fusion methods; re-ranker latency; HNSW recall vs speed.\n**Questions to expect:** How does BM25 work? Why does hybrid help? What does HNSW trade off? Why use a cross-encoder only for re-ranking?",
  "resume": "Implemented BM25, dense, hybrid and re-ranked retrieval on [dataset]; hybrid fusion plus cross-encoder re-ranking improved nDCG@10 from [X] to [Y] at [N] ms added latency."
 },
 {
  "title": "Prompt engineering lab: systematic prompt optimisation with DSPy and A/B evals",
  "roles": [
   "prompt",
   "genai"
  ],
  "levels": [
   "fresher",
   "jr"
  ],
  "shows": [
   "You treat prompts as code: versioned, tested and measured",
   "You know prompting techniques and when each helps",
   "You can use automatic prompt optimisation and judge its results"
  ],
  "scope": [
   "Pick 2–3 tasks (classification, extraction to JSON, summarisation) with labelled data",
   "Write baseline prompts; then try few-shot, chain-of-thought, role and format instructions, and structured output",
   "Build an evaluation script with task metrics and JSON validity",
   "Use DSPy to define the task as a module and run an optimiser to select instructions and few-shot examples",
   "Compare hand-written vs optimised prompts across 2 models on accuracy, tokens and cost",
   "Publish a prompt library with versioned prompts, tests and results"
  ],
  "stack": [
   "Python",
   "DSPy",
   "promptfoo",
   "an LLM API",
   "an open model via Ollama",
   "pandas"
  ],
  "stretch": [
   "Test prompt robustness to paraphrased inputs",
   "Measure how results transfer between models",
   "Add prompt-injection resistance tests"
  ],
  "talk": "**60-second pitch:** \"I built a prompt lab with evaluations for [N] tasks. Hand-tuning took accuracy on [task] from [X]% to [Y]%; DSPy optimisation reached [Z]% and used [N]% fewer tokens. I learned that output-format constraints and good examples mattered more than clever wording.\"\n**Numbers to quote:** accuracy per technique, token usage, cost, variance across runs and models.\n**Trade-offs to discuss:** few-shot vs instructions; chain-of-thought cost vs gain; optimisation overfitting to the dev set.\n**Questions to expect:** How do you know a prompt change is better? How do you version prompts? When does chain-of-thought hurt? What does DSPy optimise?",
  "resume": "Built a prompt-evaluation lab across [N] tasks and 2 models; DSPy-optimised prompts improved [task] accuracy from [X]% to [Y]% while cutting tokens by [Z]%."
 },
 {
  "title": "Data-analysis agent with sandboxed code execution",
  "roles": [
   "ds",
   "genai"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You can let an LLM write and run code safely",
   "You combine data skills with LLM tooling",
   "You can evaluate an agent's answers on numeric correctness"
  ],
  "scope": [
   "Accept CSV or Parquet uploads and describe the schema to the model",
   "Agent loop: plan, write pandas code, execute in an isolated sandbox, inspect output, answer",
   "Sandbox: container or managed sandbox with no network, CPU/memory/time limits, and no access to secrets",
   "Generate charts and return them with the code used",
   "Build a test set of 50 questions with known numeric answers across 3 datasets",
   "Measure answer accuracy, code-execution success and retries per question"
  ],
  "stack": [
   "Python",
   "pandas",
   "an LLM API with tool calling",
   "Docker or a managed code sandbox",
   "matplotlib or Plotly",
   "Streamlit"
  ],
  "stretch": [
   "Explain results in plain language with caveats on data quality",
   "Support SQL databases as well as files",
   "Cache intermediate dataframes across turns"
  ],
  "talk": "**60-second pitch:** \"I built an agent that answers questions about uploaded datasets by writing and running pandas code in a locked-down sandbox. On [N] questions with known answers it's correct [X]% of the time; most errors were [type], which I reduced by [change].\"\n**Numbers to quote:** accuracy, execution success rate, average retries, latency per question.\n**Trade-offs to discuss:** code execution vs text-only reasoning; sandbox isolation options; showing code for transparency.\n**Questions to expect:** How is the sandbox isolated? What if the code runs forever? How do you check numeric answers? How do you handle large files?",
  "resume": "Built a data-analysis agent that writes and executes pandas code in an isolated sandbox, answering [X]% of [N] benchmark questions correctly with [Y] average retries."
 },
 {
  "title": "Customer-support copilot with retrieval, actions and human handoff",
  "roles": [
   "genai",
   "arch",
   "prompt"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You can design a complete production assistant with business metrics",
   "You handle escalation, safety and multi-tenant concerns",
   "You connect LLM quality to outcomes like resolution rate"
  ],
  "scope": [
   "Use public help-centre content and a synthetic ticket dataset for a fictional company",
   "Intent classification and routing: FAQ via RAG, account actions via tools, sensitive topics to humans",
   "Tools for order lookup and refunds against a mock API, with confirmation and limits",
   "Handoff to a human with a conversation summary",
   "Agent-assist mode: suggested replies for human agents",
   "Evaluate resolution rate, correct escalation, policy compliance and tone on 200 simulated conversations",
   "Tenant isolation for two fictional companies sharing the platform"
  ],
  "stack": [
   "Python",
   "LangGraph",
   "a vector database",
   "an LLM API",
   "FastAPI",
   "Postgres",
   "Langfuse",
   "a simple chat UI"
  ],
  "stretch": [
   "Simulated users driven by an LLM for automated multi-turn testing",
   "Multilingual support",
   "Cost per resolved conversation dashboard"
  ],
  "talk": "**60-second pitch:** \"I built a support copilot that answers FAQs with RAG, performs account actions through confirmed tools, and hands off to humans with a summary. On [N] simulated conversations it resolved [X]%, escalated correctly [Y]% of the time, and never executed an action without confirmation.\"\n**Numbers to quote:** resolution rate, correct-escalation rate, policy-violation rate, cost per resolved conversation, latency.\n**Trade-offs to discuss:** automation rate vs customer satisfaction; when to escalate; agent-assist vs fully automated; multi-tenancy isolation.\n**Questions to expect:** How do you prevent unauthorised refunds? How do you test multi-turn conversations? How would you roll this out safely?",
  "resume": "Built a support copilot with RAG, confirmed tool actions and human handoff; resolved [X]% of [N] simulated conversations with [Y]% correct escalation and zero unconfirmed actions."
 },
 {
  "title": "LLM gateway: routing, caching, rate limits and fallbacks for a whole organisation",
  "roles": [
   "arch",
   "ops"
  ],
  "levels": [
   "sr"
  ],
  "shows": [
   "You can design shared platform infrastructure, not just one app",
   "You understand multi-provider reliability, governance and cost control",
   "You think about tenants, quotas, audit and security"
  ],
  "scope": [
   "Build an OpenAI-compatible API gateway in front of 2–3 providers and a self-hosted model",
   "Per-team API keys, quotas, budgets and rate limits",
   "Routing rules: by model alias, by cost tier, and fallback to another provider on errors or timeouts",
   "Prompt and response logging with PII redaction and configurable retention",
   "Exact and semantic caching with clear invalidation rules",
   "Dashboards for usage, cost by team and error rates; load test it",
   "Write an architecture doc with decisions and failure modes"
  ],
  "stack": [
   "LiteLLM or a custom FastAPI gateway",
   "Redis",
   "Postgres",
   "Microsoft Presidio",
   "Prometheus and Grafana",
   "Kubernetes",
   "k6 or Locust"
  ],
  "stretch": [
   "Guardrail plug-ins per team policy",
   "Streaming support with backpressure",
   "Policy-as-code for which data may go to which provider"
  ],
  "talk": "**60-second pitch:** \"I designed an LLM gateway that gives every team one API to [N] providers, with budgets, rate limits, fallbacks and audit logging. In load tests it added [N] ms overhead at [N] requests/s, and fallback kept success at [X]% during simulated provider outages.\"\n**Numbers to quote:** gateway overhead latency, throughput, availability during failover, cache hit rate, cost savings.\n**Trade-offs to discuss:** build vs buy; central vs per-team control; caching correctness; logging vs privacy.\n**Questions to expect:** How do you avoid the gateway becoming a bottleneck? How do you handle streaming through failover? How do you allocate costs?",
  "resume": "Designed an OpenAI-compatible LLM gateway across [N] providers with per-team budgets, fallbacks and audited logging; [N] ms overhead at [N] RPS and [X]% success during simulated provider outages."
 },
 {
  "title": "Semantic cache and model router to cut LLM cost",
  "roles": [
   "ops",
   "genai"
  ],
  "levels": [
   "mid"
  ],
  "shows": [
   "You can reduce cost and latency with measurable impact",
   "You understand the correctness risks of caching and routing",
   "You can build a small classifier to route requests"
  ],
  "scope": [
   "Collect or simulate a realistic query log with repeats and paraphrases",
   "Exact-match cache, then a semantic cache using embeddings and a similarity threshold",
   "Measure false hits (wrong cached answer) at different thresholds on a labelled sample",
   "Train or prompt a router that sends easy queries to a small model and hard ones to a large model",
   "Evaluate quality on a held-out set for each strategy",
   "Report cost, latency and quality trade-off curves"
  ],
  "stack": [
   "Python",
   "Redis or a vector database",
   "an embedding model",
   "scikit-learn or a small classifier",
   "two LLMs of different sizes",
   "pandas"
  ],
  "stretch": [
   "Per-user or per-tenant cache scoping for privacy",
   "Time-to-live and invalidation when source documents change",
   "Learn routing thresholds from judged outcomes"
  ],
  "talk": "**60-second pitch:** \"On a [N]-query log, a semantic cache with a threshold of [T] gave a [X]% hit rate with [Y]% false hits; routing [Z]% of queries to a small model kept quality within [N] points. Together they cut cost by about [X]% and median latency by [N] ms.\"\n**Numbers to quote:** hit rate, false-hit rate, routed share, quality delta, cost and latency savings.\n**Trade-offs to discuss:** threshold vs correctness; personalised answers and cache safety; router errors.\n**Questions to expect:** When is semantic caching dangerous? How do you pick the threshold? How does prompt caching differ from semantic caching?",
  "resume": "Built a semantic cache and small/large model router; cut LLM cost by [X]% and median latency by [N] ms with a [Y]% false-hit rate and quality within [Z] points of the large-model baseline."
 },
 {
  "title": "Synthetic data generation pipeline with quality filtering",
  "roles": [
   "ds",
   "mle",
   "research"
  ],
  "levels": [
   "mid"
  ],
  "shows": [
   "You can create training or eval data when labelled data is scarce",
   "You control quality with filtering, deduplication and diversity checks",
   "You prove usefulness by training on it and measuring downstream gains"
  ],
  "scope": [
   "Choose a target task with a small seed set (e.g. 50 examples)",
   "Generate candidates with an LLM using seed examples, varied personas and topics",
   "Filter: schema validity, LLM-judge quality scores, near-duplicate removal (e.g. MinHash), and decontamination against the test set",
   "Measure diversity (topic coverage, embedding spread)",
   "Fine-tune a small model on seed-only vs seed+synthetic data",
   "Report downstream accuracy and the effect of each filter"
  ],
  "stack": [
   "Python",
   "an LLM API",
   "datasketch (MinHash)",
   "sentence-transformers",
   "Hugging Face Transformers and PEFT",
   "pandas"
  ],
  "stretch": [
   "Compare synthetic data from two generator models",
   "Human review of a sample to calibrate the judge",
   "Check the licence terms of the generator model for training use"
  ],
  "talk": "**60-second pitch:** \"Starting from [N] seed examples, I generated [N] synthetic examples and filtered them down to [N]. A small model trained on seed+synthetic data reached [X] vs [Y] on seed only. Deduplication and judge filtering each added measurable gains; unfiltered data actually hurt.\"\n**Numbers to quote:** generated vs kept counts, downstream accuracy, impact of each filter, generation cost.\n**Trade-offs to discuss:** quantity vs quality; model collapse risks; test-set contamination; licence restrictions.\n**Questions to expect:** How do you avoid the model learning the generator's mistakes? How do you measure diversity? How do you check for contamination?",
  "resume": "Built a synthetic data pipeline (generation, judge filtering, MinHash dedup, decontamination) that raised a small model's [task] accuracy from [X]% to [Y]% using [N] filtered examples."
 },
 {
  "title": "Preference tuning with DPO on a small open model",
  "roles": [
   "research",
   "mle"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You understand post-training: SFT, preference data, and alignment objectives",
   "You can run and debug a preference-optimisation training run",
   "You evaluate alignment changes carefully, including side effects"
  ],
  "scope": [
   "Start from a small instruction-tuned model (1–8B)",
   "Use a public preference dataset or build pairs for a specific behaviour (e.g. concise answers, refusing out-of-scope requests)",
   "Train with DPO via TRL, using LoRA to fit a single GPU",
   "Track reward margins, loss, and KL from the reference model",
   "Evaluate with pairwise LLM-judge win rate vs the base model, plus a general benchmark to check regressions",
   "Analyse failure cases and tune beta and data mix"
  ],
  "stack": [
   "PyTorch",
   "TRL (DPOTrainer)",
   "PEFT",
   "Hugging Face datasets",
   "Weights & Biases",
   "vLLM for evaluation"
  ],
  "stretch": [
   "Compare DPO with another preference method such as ORPO or KTO",
   "Study length bias in the judged win rate",
   "Small human evaluation"
  ],
  "talk": "**60-second pitch:** \"I applied DPO to [model] to make it [behaviour]. Using [N] preference pairs and LoRA on one GPU, it won [X]% of pairwise comparisons against the base model, while a general benchmark moved by only [Y] points. I found the judge favoured longer answers, so I controlled for length.\"\n**Numbers to quote:** win rate, benchmark change, training time, beta values tried.\n**Trade-offs to discuss:** DPO vs RLHF with PPO; beta and over-optimisation; preference data quality.\n**Questions to expect:** What does DPO optimise and why no reward model? What does beta control? How do you detect reward hacking or length bias?",
  "resume": "Preference-tuned [model] with DPO and LoRA on [N] pairs, achieving a [X]% win rate over the base model with under [Y] points regression on a general benchmark."
 },
 {
  "title": "Fine-tune an embedding model for domain retrieval",
  "roles": [
   "mle",
   "genai"
  ],
  "levels": [
   "mid"
  ],
  "shows": [
   "You can improve RAG at its root: retrieval quality",
   "You know contrastive training, hard negatives and IR evaluation",
   "You weigh fine-tuning against cheaper fixes like re-ranking"
  ],
  "scope": [
   "Choose a domain corpus (legal, medical, finance, or technical docs)",
   "Create query–passage pairs: from real data or LLM-generated questions per passage, checked by hand on a sample",
   "Mine hard negatives with the base model",
   "Fine-tune with sentence-transformers using a contrastive loss (e.g. MultipleNegativesRankingLoss)",
   "Evaluate recall@k, MRR and nDCG on a held-out set; compare to the base model and to base + re-ranker",
   "Plug it into a RAG pipeline and measure end-to-end answer quality"
  ],
  "stack": [
   "Python",
   "sentence-transformers",
   "PyTorch",
   "FAISS",
   "an LLM for question generation",
   "Weights & Biases"
  ],
  "stretch": [
   "Matryoshka training to allow smaller embedding dimensions",
   "Quantised or binary embeddings and their recall cost",
   "Domain adaptation with few labelled pairs"
  ],
  "talk": "**60-second pitch:** \"Off-the-shelf embeddings missed domain terms in [domain]. I generated [N] query–passage pairs, mined hard negatives and fine-tuned [model]. recall@10 rose from [X] to [Y]; combined with a re-ranker, end-to-end answer correctness rose [Z] points.\"\n**Numbers to quote:** recall@k and nDCG before/after, training pairs, training time, end-to-end gain.\n**Trade-offs to discuss:** fine-tuning vs re-ranking; re-embedding the corpus when the model changes; synthetic query quality.\n**Questions to expect:** Why hard negatives? What loss did you use and why? What happens to the index when you change embedding models?",
  "resume": "Fine-tuned a domain embedding model on [N] query–passage pairs with hard negatives, raising recall@10 from [X] to [Y] and end-to-end RAG correctness by [Z] points."
 },
 {
  "title": "Build a tiny GPT and a BPE tokenizer from scratch",
  "roles": [
   "research",
   "mle"
  ],
  "levels": [
   "fresher",
   "jr"
  ],
  "shows": [
   "You understand transformers at the code level, not just the API level",
   "You can implement, train and debug a neural network yourself",
   "You can explain every component, which helps in concepts and ML coding rounds"
  ],
  "scope": [
   "Implement byte-pair encoding training and encode/decode; compare with an existing tokenizer",
   "Implement a decoder-only transformer: embeddings, causal self-attention, MLP, layer norm, residuals",
   "Train on a small text corpus on one GPU or a free notebook GPU",
   "Implement sampling with temperature, top-k and top-p",
   "Add a KV cache for generation and measure the speed-up",
   "Plot training/validation loss and write up what each component does"
  ],
  "stack": [
   "Python",
   "PyTorch",
   "NumPy",
   "matplotlib"
  ],
  "stretch": [
   "Add RoPE and grouped-query attention",
   "Compare your attention with PyTorch's scaled_dot_product_attention for speed",
   "Fine-tune the small model on a narrow style or task"
  ],
  "talk": "**60-second pitch:** \"I wrote a GPT-style model and a BPE tokenizer from scratch in PyTorch and trained it on [corpus]. It reaches validation loss [X]. Adding a KV cache sped up generation by [Y]× for [N]-token outputs. Writing it taught me exactly why decode is memory-bound.\"\n**Numbers to quote:** parameters, training time, loss, tokens/s with and without KV cache.\n**Trade-offs to discuss:** vocabulary size; context length vs memory; pre-norm vs post-norm.\n**Questions to expect:** Walk me through your attention code. Why scale by √d_k? How does the KV cache work? Why does BPE handle unknown words?",
  "resume": "Implemented a GPT-style transformer, BPE tokenizer and KV-cached sampling from scratch in PyTorch; trained a [N]M-parameter model to [X] validation loss with a [Y]× decode speed-up from caching."
 },
 {
  "title": "Hallucination detection and citation verification for RAG",
  "roles": [
   "genai",
   "research"
  ],
  "levels": [
   "mid"
  ],
  "shows": [
   "You can detect when an LLM's answer isn't supported by sources",
   "You know claim decomposition, NLI-based checking and judge-based checking",
   "You turn detection into product behaviour (warnings, abstention)"
  ],
  "scope": [
   "Collect RAG outputs with sources and label which sentences are supported (or use a public labelled dataset)",
   "Split answers into claims or sentences",
   "Check each claim against cited passages with an NLI model and with an LLM judge",
   "Evaluate detection precision and recall against labels",
   "Integrate: flag or remove unsupported claims, or abstain when support is low",
   "Measure the effect on faithfulness and user-facing answer quality"
  ],
  "stack": [
   "Python",
   "an NLI cross-encoder",
   "an LLM API",
   "spaCy or a sentence splitter",
   "pandas",
   "Streamlit"
  ],
  "stretch": [
   "Sentence-level citations enforced by the generator",
   "Calibrate an abstention threshold for a target error rate",
   "Latency-optimised version with a small model"
  ],
  "talk": "**60-second pitch:** \"I built a verifier that checks each claim in a RAG answer against its cited sources. On [N] labelled answers, it caught [X]% of unsupported claims at [Y]% precision. Adding it to the pipeline raised faithfulness from [A] to [B] at [N] ms extra latency.\"\n**Numbers to quote:** detection precision/recall, faithfulness before/after, latency added.\n**Trade-offs to discuss:** NLI model vs LLM judge cost and accuracy; abstaining too often vs too rarely.\n**Questions to expect:** What counts as a hallucination in RAG? How do you split claims? How would you use this in production without hurting latency?",
  "resume": "Built a claim-level citation verifier for RAG catching [X]% of unsupported claims at [Y]% precision; integrating it raised answer faithfulness from [A]% to [B]%."
 },
 {
  "title": "AI code-review assistant as a GitHub App",
  "roles": [
   "genai"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You can integrate LLMs into developer workflows with real APIs and webhooks",
   "You manage context limits for large diffs",
   "You measure usefulness, not just generate comments"
  ],
  "scope": [
   "Create a GitHub App that receives pull-request webhooks",
   "Fetch the diff and relevant file context; split large diffs into chunks",
   "Prompt for specific issue types (bugs, security, missing tests) with structured output and line references",
   "Post review comments; let users react to mark comments helpful or not",
   "Evaluate on historical pull requests with known bugs and on a sample rated by developers",
   "Control cost: skip generated files, cache unchanged files, cap tokens per PR"
  ],
  "stack": [
   "Python or TypeScript",
   "GitHub Apps API and webhooks",
   "FastAPI",
   "an LLM API",
   "a queue (Redis/Celery)",
   "Docker"
  ],
  "stretch": [
   "Retrieve repository conventions and past review comments as context",
   "Run static analysis and let the LLM explain the findings",
   "Track the share of comments that led to code changes"
  ],
  "talk": "**60-second pitch:** \"I built a GitHub App that reviews pull requests for bugs, security issues and missing tests. On [N] historical PRs with known bugs it flagged [X]%, and developers rated [Y]% of its comments helpful. Average cost is [cost] per PR.\"\n**Numbers to quote:** bug recall on historical PRs, helpful-comment rate, comments per PR, cost and latency per PR.\n**Trade-offs to discuss:** precision vs noise (developers ignore noisy bots); context size vs cost; security of sending code to an API.\n**Questions to expect:** How do you handle huge diffs? How do you stop noisy comments? What about private code and data privacy?",
  "resume": "Built a GitHub App for LLM code review that flagged [X]% of known bugs in [N] historical PRs with a [Y]% developer-rated helpfulness at [cost] per PR."
 },
 {
  "title": "Meeting summariser with structured action items",
  "roles": [
   "prompt",
   "genai"
  ],
  "levels": [
   "fresher",
   "jr"
  ],
  "shows": [
   "You can produce reliable structured output from messy input",
   "You can design prompts and evaluate them with clear criteria",
   "You can build a small, polished end-to-end product"
  ],
  "scope": [
   "Use public meeting transcripts or record mock meetings",
   "Transcribe audio with a speech-to-text model if starting from audio",
   "Generate a summary, decisions, and action items (owner, task, due date) as JSON validated by a schema",
   "Handle long transcripts with chunked summarisation (map-reduce)",
   "Create a rubric and evaluate 20+ meetings: action-item recall, hallucinated items, summary quality",
   "Ship a simple web app with export to Markdown"
  ],
  "stack": [
   "Python",
   "Whisper or a speech-to-text API",
   "an LLM API with structured output",
   "Pydantic",
   "Streamlit or Next.js"
  ],
  "stretch": [
   "Speaker diarisation to attribute action items",
   "Compare 2 models on quality and cost",
   "Calendar or task-tool export"
  ],
  "talk": "**60-second pitch:** \"I built a meeting summariser that extracts decisions and action items as validated JSON. On [N] meetings it found [X]% of the action items I'd labelled, with [Y] invented items in total; chunked summarisation handled transcripts up to [N] minutes.\"\n**Numbers to quote:** action-item recall and precision, schema-validity rate, cost per meeting.\n**Trade-offs to discuss:** one long-context call vs map-reduce; strict schema vs flexibility; when to leave a field empty rather than guess.\n**Questions to expect:** How do you stop invented owners or dates? How did you evaluate it? How would you handle a two-hour meeting?",
  "resume": "Built a meeting summariser producing schema-validated decisions and action items, reaching [X]% action-item recall with [Y]% precision across [N] labelled meetings."
 },
 {
  "title": "PII detection, redaction and document classification pipeline",
  "roles": [
   "ds",
   "ops",
   "genai"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You understand privacy requirements around LLM use in enterprises",
   "You combine rule-based and ML approaches and measure both",
   "You build pipelines that are auditable"
  ],
  "scope": [
   "Use public or synthetic documents containing names, emails, phone numbers, IDs and addresses",
   "Detect PII with rules plus an NER model (e.g. Presidio with spaCy or a transformer NER model)",
   "Redact or pseudonymise consistently, so the same name maps to the same placeholder",
   "Classify documents by type and sensitivity with a small model or an LLM",
   "Evaluate PII recall and precision per entity type, and classification accuracy",
   "Log every redaction decision for audit; run it as a pre-processing step before any LLM call"
  ],
  "stack": [
   "Python",
   "Microsoft Presidio",
   "spaCy or a transformer NER model",
   "scikit-learn",
   "an LLM API for classification",
   "FastAPI"
  ],
  "stretch": [
   "Reversible pseudonymisation with a secured mapping store",
   "Multilingual PII detection",
   "Evaluate how redaction affects downstream LLM task quality"
  ],
  "talk": "**60-second pitch:** \"I built a privacy pre-processing service that detects and pseudonymises PII before documents reach an LLM. It reaches [X]% recall on [N] annotated documents, highest for emails and phones and lowest for [entity], which I improved with [change]. Downstream summary quality dropped only [Y] points after redaction.\"\n**Numbers to quote:** recall/precision per entity type, throughput, downstream quality impact.\n**Trade-offs to discuss:** recall vs over-redaction; rules vs models; reversible vs irreversible redaction.\n**Questions to expect:** Why prioritise recall? How do you handle names that are also common words? Where should the mapping be stored?",
  "resume": "Built a PII redaction and classification service with [X]% PII recall across [N] annotated documents, run as an audited pre-processing step before LLM calls."
 },
 {
  "title": "On-device LLM: quantize and run a small model locally",
  "roles": [
   "mle"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You understand quantization formats and their quality/speed trade-offs",
   "You can deploy models under tight memory and compute limits",
   "You benchmark systematically on real hardware"
  ],
  "scope": [
   "Pick a small open model (1–4B) and a target device (laptop CPU, Apple silicon, or a phone)",
   "Convert to GGUF and quantize at several levels with llama.cpp",
   "Measure memory, load time, prompt-processing and generation tokens/s",
   "Evaluate quality at each quantization level on a small task set",
   "Build a simple offline app (e.g. private notes Q&A) using the best setting",
   "Write a recommendation table per device"
  ],
  "stack": [
   "llama.cpp",
   "GGUF",
   "Ollama or LM Studio",
   "Python",
   "a small open model"
  ],
  "stretch": [
   "Compare with MLX on Apple silicon or ONNX Runtime",
   "Local RAG with a small embedding model",
   "Battery and thermal impact measurement on a laptop"
  ],
  "talk": "**60-second pitch:** \"I benchmarked [model] on [device] at several GGUF quantization levels. [Quant level] gave [X] tokens/s using [N] GB of memory, with only [Y] points lower accuracy than 8-bit on my task set, so I used it for a fully offline notes assistant.\"\n**Numbers to quote:** tokens/s for prompt and generation, memory, quality per quantization level.\n**Trade-offs to discuss:** bits vs quality; prompt processing vs generation speed; model size vs device limits.\n**Questions to expect:** What does 4-bit quantization actually store? Why is generation memory-bandwidth bound? When would you run on-device instead of in the cloud?",
  "resume": "Benchmarked [model] across [N] GGUF quantization levels on [device]; selected a [quant] build delivering [X] tokens/s in [N] GB with under [Y] points accuracy loss for an offline assistant."
 },
 {
  "title": "Multi-agent research assistant with planner, workers and critic",
  "roles": [
   "genai",
   "research"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You can design multi-agent systems and justify them over a single agent",
   "You control cost, quality and reliability in long-running agent tasks",
   "You evaluate complex outputs such as reports with citations"
  ],
  "scope": [
   "Planner agent breaks a research question into sub-questions",
   "Worker agents search the web or a document set and summarise sources with citations",
   "Critic agent checks coverage, contradictions and unsupported claims; triggers another round if needed",
   "Budgets: max rounds, tokens and tool calls per task; parallel workers",
   "Compare against a single-agent baseline on 20 research questions",
   "Evaluate report quality with a rubric (coverage, accuracy, citation support) using judges checked against your own ratings"
  ],
  "stack": [
   "Python",
   "LangGraph, CrewAI or AutoGen",
   "a search API",
   "an LLM API",
   "Langfuse",
   "Pydantic"
  ],
  "stretch": [
   "Source credibility scoring",
   "Human checkpoint to approve the plan",
   "Cost/quality curve as the budget changes"
  ],
  "talk": "**60-second pitch:** \"I built a planner–worker–critic research assistant. On [N] research questions it scored [X] on my rubric vs [Y] for a single agent, at [Z]× the cost. The critic loop fixed most unsupported claims; budgets kept the worst-case cost under [cost].\"\n**Numbers to quote:** rubric scores vs baseline, cost and latency per report, citation support rate.\n**Trade-offs to discuss:** multi-agent complexity vs single agent; parallelism vs cost; critic loops and diminishing returns.\n**Questions to expect:** Why multiple agents? How do agents share state? How do you stop endless critique loops? How did you evaluate reports?",
  "resume": "Built a planner–worker–critic research agent that scored [X] vs [Y] for a single-agent baseline on [N] questions, with per-task budgets capping cost at [cost]."
 },
 {
  "title": "Distil a large LLM into a small, fast classifier",
  "roles": [
   "mle",
   "ds"
  ],
  "levels": [
   "mid",
   "sr"
  ],
  "shows": [
   "You can cut inference cost dramatically while keeping quality",
   "You know how to use LLMs as labellers and validate the labels",
   "You make decisions with a cost/quality analysis"
  ],
  "scope": [
   "Choose a high-volume task such as intent detection, ticket routing or moderation",
   "Label a large unlabelled set with a strong LLM; validate a sample against human labels",
   "Train a small encoder model (e.g. a BERT-family model) on the LLM labels",
   "Compare the small model, the LLM, and a few-shot small LLM on a human-labelled test set",
   "Measure latency, throughput and cost per million predictions",
   "Add a fallback: send low-confidence predictions to the LLM"
  ],
  "stack": [
   "Python",
   "Hugging Face Transformers",
   "PyTorch",
   "an LLM API",
   "scikit-learn",
   "ONNX Runtime"
  ],
  "stretch": [
   "Calibrate confidence and tune the fallback threshold",
   "Quantise the classifier for CPU serving",
   "Monitor drift and re-label periodically"
  ],
  "talk": "**60-second pitch:** \"Calling an LLM for [task] at [volume] a day was too expensive, so I distilled it. The LLM labelled [N] examples (agreeing with humans [X]% on a sample), and a small encoder trained on them reached [Y]% accuracy vs [Z]% for the LLM, at roughly [N]× lower cost and [N] ms latency on CPU. Low-confidence cases fall back to the LLM.\"\n**Numbers to quote:** accuracy of each model, LLM–human label agreement, latency, cost per million predictions, fallback rate.\n**Trade-offs to discuss:** label noise; fallback threshold; maintenance and retraining.\n**Questions to expect:** How do you trust LLM labels? What about new classes? How would you monitor the small model?",
  "resume": "Distilled LLM labels into a small encoder classifier reaching [Y]% accuracy vs [Z]% for the LLM, cutting cost per million predictions by [N]× with LLM fallback on low-confidence cases."
 },
 {
  "title": "Fine-tune an image-generation model with LoRA",
  "roles": [
   "research",
   "mle"
  ],
  "levels": [
   "jr",
   "mid"
  ],
  "shows": [
   "You understand diffusion models and multimodal generation",
   "You can fine-tune and evaluate generative image models",
   "You think about data rights and responsible use"
  ],
  "scope": [
   "Pick a style or object you have rights to (your own photos or an openly licensed dataset)",
   "Fine-tune an open diffusion model with LoRA (optionally with DreamBooth-style training) using diffusers",
   "Tune key settings: learning rate, steps, rank, number of images",
   "Evaluate with prompt-image alignment (e.g. CLIP score) and a small human preference test",
   "Compare with the base model and with prompting alone",
   "Build a small demo app with safety filtering"
  ],
  "stack": [
   "Python",
   "Hugging Face diffusers",
   "PEFT",
   "PyTorch",
   "a GPU",
   "Gradio"
  ],
  "stretch": [
   "ControlNet or image-to-image conditioning",
   "Measure overfitting: how well it handles new prompts",
   "Serve with an optimised pipeline and measure latency"
  ],
  "talk": "**60-second pitch:** \"I fine-tuned [model] with LoRA on [N] images of [subject/style]. In a blind test, people preferred it over prompting the base model [X]% of the time, with CLIP score [Y]. Too many steps caused overfitting, which I fixed by [change].\"\n**Numbers to quote:** training images and steps, preference rate, CLIP score, generation latency.\n**Trade-offs to discuss:** few images vs overfitting; LoRA rank; automatic metrics vs human judgment.\n**Questions to expect:** How does diffusion work? What does LoRA change in the model? How do you evaluate image quality? What about copyright and consent?",
  "resume": "Fine-tuned [model] with LoRA on [N] images; generations were preferred over base-model prompting in [X]% of blind comparisons with a CLIP score of [Y]."
 },
 {
  "title": "Enterprise Gen AI reference architecture with decision records",
  "roles": [
   "arch"
  ],
  "levels": [
   "sr"
  ],
  "shows": [
   "You can design for a whole organisation: security, governance, reuse and cost",
   "You communicate architecture clearly to engineers and executives",
   "You make and document trade-off decisions"
  ],
  "scope": [
   "Choose a cloud (Azure, AWS or Google Cloud) and a fictional enterprise with 3 use cases (RAG assistant, document processing, agent)",
   "Draw a reference architecture: identity, network isolation and private endpoints, model access, vector search, gateway, observability, guardrails, data governance",
   "Write 6–10 architecture decision records (e.g. hosted API vs self-hosted models, vector store choice, multi-tenancy model)",
   "Build one use case end to end as infrastructure-as-code as proof",
   "Add a cost model per use case and per 1,000 users",
   "Write a governance checklist: data classification, responsible AI review, evaluation before launch, incident response"
  ],
  "stack": [
   "Azure AI Foundry, AWS Bedrock or Google Vertex AI",
   "Terraform or Bicep",
   "the cloud's AI search or vector service",
   "an API gateway",
   "the cloud's key vault and identity service",
   "Mermaid or draw.io for diagrams"
  ],
  "stretch": [
   "Landing-zone policies enforced as code",
   "Cross-region disaster recovery plan",
   "Executive one-pager on value and risk"
  ],
  "talk": "**60-second pitch:** \"I designed a reference architecture for running Gen AI across an enterprise on [cloud]: private networking, a central gateway with budgets, shared vector search with access control, evaluation and guardrails as platform services. I documented [N] decisions as ADRs and built one use case in Terraform as proof. The cost model shows about [cost] per 1,000 users per month for the RAG assistant.\"\n**Numbers to quote:** cost per use case, deployment time with IaC, number of reusable components.\n**Trade-offs to discuss:** managed APIs vs self-hosted models; central platform vs team autonomy; single vs multiple vector stores; data residency.\n**Questions to expect:** How do teams onboard? How do you enforce data classification? What's your model-switching strategy? How do you handle a provider outage?",
  "resume": "Designed an enterprise Gen AI reference architecture on [cloud] with [N] ADRs and IaC, cutting new use-case setup from [X] weeks to [Y] days in a proof-of-concept deployment."
 },
 {
  "title": "GPU inference on Kubernetes with autoscaling and monitoring",
  "roles": [
   "ops",
   "mle"
  ],
  "levels": [
   "sr",
   "mid"
  ],
  "shows": [
   "You can operate self-hosted LLMs reliably and cost-effectively",
   "You understand GPU scheduling, autoscaling signals and cold starts",
   "You set up production-grade monitoring and SLOs"
  ],
  "scope": [
   "Deploy an open model with vLLM on a Kubernetes cluster with GPU nodes (NVIDIA GPU Operator or the cloud's GPU node pools)",
   "Expose metrics (queue length, running requests, tokens/s, GPU utilisation via DCGM exporter) to Prometheus",
   "Autoscale on a meaningful signal such as pending requests or queue depth (e.g. KEDA or HPA with custom metrics)",
   "Measure cold-start time and reduce it (cached model weights, pre-pulled images)",
   "Define SLOs (p95 TTFT, error rate) and alerts; load test bursts",
   "Report cost per million tokens at different utilisation levels"
  ],
  "stack": [
   "Kubernetes",
   "vLLM",
   "NVIDIA GPU Operator",
   "DCGM exporter",
   "Prometheus and Grafana",
   "KEDA",
   "Helm",
   "k6 or Locust"
  ],
  "stretch": [
   "Scale to zero for low-traffic models",
   "Multiple LoRA adapters served on one deployment",
   "Spot or preemptible GPU nodes with graceful draining"
  ],
  "talk": "**60-second pitch:** \"I deployed [model] on Kubernetes with vLLM and autoscaling on pending requests. During burst tests it kept p95 TTFT under [N] ms, scaled from [A] to [B] replicas, and cold start fell from [X] to [Y] minutes after caching weights. Cost per million tokens is [cost] at [Z]% utilisation.\"\n**Numbers to quote:** p95 TTFT under load, scale-up time, cold-start time, GPU utilisation, cost per million tokens.\n**Trade-offs to discuss:** CPU/GPU utilisation vs queue metrics for scaling; over-provisioning vs cold starts; spot instances.\n**Questions to expect:** Why not autoscale on GPU utilisation? How do you handle cold starts? How do you roll out a new model version safely?",
  "resume": "Deployed [model] on Kubernetes with vLLM and queue-based autoscaling, holding p95 TTFT under [N] ms during [X]× traffic bursts and cutting cold start from [A] to [B] minutes."
 },
 {
  "title": "Churn prediction with explanations and an LLM-written summary for business users",
  "roles": [
   "ds"
  ],
  "levels": [
   "fresher",
   "jr"
  ],
  "shows": [
   "You have solid classical ML and evaluation skills",
   "You can explain model decisions with SHAP and communicate them to non-technical users",
   "You know where an LLM adds value on top of a traditional model"
  ],
  "scope": [
   "Use a public customer-churn dataset",
   "EDA, feature engineering and a careful train/validation/test split",
   "Baseline logistic regression, then gradient-boosted trees; handle class imbalance",
   "Evaluate with ROC-AUC, PR-AUC, and precision/recall at a business-chosen threshold",
   "Explain predictions with SHAP (global and per customer)",
   "Use an LLM to turn a customer's top SHAP factors into a short, plain-language note for an account manager, constrained to the provided factors",
   "Dashboard with at-risk customers and explanations"
  ],
  "stack": [
   "Python",
   "pandas",
   "scikit-learn",
   "XGBoost or LightGBM",
   "SHAP",
   "an LLM API",
   "Streamlit"
  ],
  "stretch": [
   "Estimate the value of retention actions using a cost/benefit threshold",
   "Probability calibration",
   "Check that the LLM notes never add factors not in the SHAP output"
  ],
  "talk": "**60-second pitch:** \"I built a churn model on [dataset] with gradient-boosted trees reaching PR-AUC [X] vs [Y] for logistic regression. SHAP explains each prediction, and an LLM turns the top factors into a two-line note for account managers, constrained so it can't invent reasons.\"\n**Numbers to quote:** ROC-AUC, PR-AUC, precision/recall at the chosen threshold, faithfulness of LLM notes on a reviewed sample.\n**Trade-offs to discuss:** threshold choice vs business cost; imbalance handling; why the LLM explains but doesn't predict.\n**Questions to expect:** Why PR-AUC for imbalanced data? How do you choose the threshold? How do you stop the LLM from hallucinating reasons?",
  "resume": "Built a churn model (PR-AUC [X] vs [Y] baseline) with SHAP explanations and LLM-generated, factor-constrained notes for account managers in a Streamlit dashboard."
 }
];
