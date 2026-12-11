window.QB = window.QB || [];
window.QB.push(...[
 {
  "t": "llm",
  "d": "E",
  "r": [
   "genai",
   "research"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "What is the difference between AGI and ASI? Where do today's LLMs stand?",
  "a": "- **Narrow AI (ANI)**: systems excellent at specific tasks — spam filters, image classifiers, chess engines. Most deployed AI is here.\n- **AGI (Artificial General Intelligence)**: a system that can learn and perform the broad range of intellectual tasks a capable human can, transferring knowledge across domains, reasoning in novel situations and learning continually. There's no agreed test; definitions vary (economic: \"can do most economically valuable work\").\n- **ASI (Artificial Superintelligence)**: hypothetical intelligence that greatly **exceeds** the best humans in virtually every domain, including scientific creativity and strategy.\n**Today's LLMs** are general-purpose and strong at language, coding and reasoning benchmarks, and agentic systems can complete multi-step tasks. But they still have limitations: hallucinations, unreliable long-horizon planning, limited continual learning (weights fixed after training), dependence on training data, and weak grounding in the physical world. Whether they are \"AGI\" is debated; they're best described as powerful general-purpose models that are not yet reliably autonomous across all domains.\nIn an interview, show balance: acknowledge progress, note limitations, and mention safety/alignment concerns as capability grows.",
  "k": [
   "ANI vs AGI vs ASI",
   "AGI = broad human-level capability",
   "ASI = far beyond humans",
   "LLMs general but with limits",
   "Mention alignment/safety"
  ],
  "f": [
   "What capabilities do current models still lack?",
   "Why does alignment matter more as capability grows?"
  ],
  "s": [
   "R1_IQ_INFY"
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
   "mid",
   "sr"
  ],
  "q": "Design an AI-powered incident root-cause analyzer for production systems.",
  "a": "**Goal**: when an alert fires, gather evidence and propose likely root causes with supporting data, so on-call engineers resolve faster.\n**Inputs**: alerts (PagerDuty/Prometheus), logs (ELK/Splunk), metrics, traces (OpenTelemetry), recent deployments and config changes (CI/CD, Git), service dependency graph, past incidents and runbooks.\n**Pipeline**\n1. **Trigger** on alert; define the time window and affected services.\n2. **Evidence collection tools**: query error-rate and latency metrics, top new log patterns (log clustering like Drain), slow trace spans, deployments/changes in the window, dependency health.\n3. **Correlation**: rank candidate causes with deterministic signals (change just before onset, upstream service anomaly, error-signature match) — anomaly detection on metrics.\n4. **LLM reasoning**: summarize evidence, compare with similar past incidents retrieved via RAG over postmortems, output ranked hypotheses with confidence and **links to evidence**, plus suggested runbook steps.\n5. **Human in the loop**: suggestions only; rollbacks or restarts require approval.\n6. **Learning**: engineers mark the true cause; store as labeled data to improve ranking.\n**Metrics**: top-3 root-cause accuracy, MTTR reduction, false-lead rate.\n**Concerns**: log volume (pre-aggregate before the LLM), secrets in logs (redact), cost.",
  "k": [
   "Gather logs, metrics, traces, changes",
   "Deterministic correlation first",
   "RAG over past postmortems",
   "Evidence-linked ranked hypotheses",
   "HITL; learn from confirmed causes"
  ],
  "f": [
   "How would you reduce millions of log lines before the LLM?",
   "How do you measure success?"
  ],
  "s": [
   "R1_GD_MPHASIS"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "genai",
   "ops",
   "arch"
  ],
  "x": [
   "mid"
  ],
  "q": "Your LLM application's cost suddenly spiked even though answers are still correct. How do you investigate and fix it?",
  "a": "**Investigate** (use per-request logs of tokens, model, route, user):\n1. **Which dimension grew?** requests per minute, input tokens per request, output tokens per request, or model mix.\n2. Common causes:\n- Prompt bloat: a new system prompt, more few-shot examples, larger top-k or bigger chunks in RAG, full chat history appended every turn.\n- Output verbosity after a prompt/model change.\n- Routing change sending traffic to an expensive model.\n- **Agent loops/retries**: tool failures causing repeated calls; retry storms.\n- Cache hit-rate drop (cache key changed, TTL expired, deployment flushed Redis).\n- Abuse: a bot or a single tenant hammering the API.\n- Provider pricing change or reasoning tokens on a reasoning model.\n**Fix**\n- Token budgets: trim history (summarize), cap top-k, `max_tokens`, concise-output instructions.\n- Route easy queries to smaller models; reserve big models.\n- Restore/expand caching (exact, semantic, provider prompt caching for static prefixes).\n- Step limits and circuit breakers on agents; dedupe retries.\n- Per-user/tenant quotas and rate limits.\n- **Prevent recurrence**: cost dashboards per feature, alerts on tokens/request and spend anomalies, cost checks in CI when prompts change.",
  "k": [
   "Break down by requests vs tokens vs model",
   "Prompt/history/top-k bloat",
   "Retry/agent loops, cache misses",
   "Routing, budgets, caching fixes",
   "Cost alerts and quotas"
  ],
  "f": [
   "How does provider prompt caching reduce cost?",
   "How would you attribute cost per customer?"
  ],
  "s": [
   "R1_GD_ACN_COST"
  ]
 },
 {
  "t": "infer",
  "d": "E",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "If you ask an LLM to solve a coding problem, will its code output always be the same and correct? Why or why not?",
  "a": "No — on both counts.\n**Not always the same**\n- Generation is sampling from a probability distribution; with temperature > 0 (and top-p) different runs pick different tokens.\n- Even at temperature 0, outputs can vary slightly because of floating-point non-determinism on GPUs, batching on the provider side, and model version updates.\n- Use a fixed seed (where supported), temperature 0, and pinned model versions for more reproducibility.\n**Not always correct**\n- The model predicts plausible code from patterns; it doesn't execute it. It may use non-existent APIs, miss edge cases, have off-by-one errors, or solve a slightly different problem than asked.\n- Correctness improves with clear specs, examples, test cases in the prompt, and reasoning models.\n**How to rely on it**\n- **Execute and test**: run generated code against unit tests in a sandbox; feed failures back for repair (generate → test → fix loop).\n- Sample multiple candidates and pick the one passing tests (pass@k idea).\n- Static analysis/linting and code review before production.",
  "k": [
   "Sampling causes variation",
   "Temperature 0 still not fully deterministic",
   "Model doesn't execute code",
   "Test in sandbox, repair loop",
   "pass@k, linting, review"
  ],
  "f": [
   "What is pass@k?",
   "Why is temperature 0 not fully deterministic?"
  ],
  "s": [
   "R1_GD_ACN_CODE"
  ]
 },
 {
  "t": "infer",
  "d": "M",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "How do you summarize documents that are longer than the model's context window?",
  "a": "Options, from simple to advanced:\n1. **Bigger context models** (128K–1M tokens) — simplest, but cost grows linearly, latency increases and quality drops for details in the middle.\n2. **Map-reduce**: split into chunks, summarize each (in parallel), then summarize the summaries; recurse if needed. Scales well; may lose cross-chunk links.\n3. **Refine (iterative)**: summarize chunk 1, then update the running summary with chunk 2, etc. Better coherence, but sequential (slow) and early content can fade.\n4. **Hierarchical / structure-aware**: summarize per section/chapter using document headings, then combine — preserves organization.\n5. **Extract-then-abstract**: select key sentences (TextRank, embeddings clustering, or query-focused retrieval) and summarize only those; good for focused summaries (\"risks mentioned\").\n6. **Clustering**: embed chunks, cluster by topic, summarize representative chunks per cluster — good for very large, repetitive corpora (reviews, tickets).\nPractical tips: chunk on semantic boundaries with small overlap; give each map step the same instructions and output schema; keep citations (chunk/page ids); evaluate faithfulness with an LLM judge or QA-based checks.",
  "k": [
   "Long-context models: cost and lost-in-middle",
   "Map-reduce (parallel)",
   "Refine (sequential)",
   "Hierarchical by sections",
   "Extractive pre-selection, clustering"
  ],
  "f": [
   "Map-reduce or refine for a legal contract?",
   "How do you check summary faithfulness?"
  ],
  "s": [
   "R1_DF_GENPACT"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "mle",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Build a FastAPI endpoint that streams LLM responses (SSE) and keeps conversation memory.",
  "a": "```python\nfrom fastapi import FastAPI\nfrom fastapi.responses import StreamingResponse\nfrom pydantic import BaseModel\nfrom collections import defaultdict, deque\nfrom openai import AsyncOpenAI\napp = FastAPI()\nclient = AsyncOpenAI()\nMEMORY = defaultdict(lambda: deque(maxlen=10))   # use Redis in production\nclass ChatIn(BaseModel):\n    session_id: str\n    message: str\n@app.post(\"/chat\")\nasync def chat(body: ChatIn):\n    history = MEMORY[body.session_id]\n    messages = [{\"role\": \"system\", \"content\": \"You are a helpful assistant.\"},\n                *history, {\"role\": \"user\", \"content\": body.message}]\n    async def event_stream():\n        full = []\n        stream = await client.chat.completions.create(\n            model=\"gpt-4o-mini\", messages=messages, stream=True)\n        async for chunk in stream:\n            delta = chunk.choices[0].delta.content or \"\"\n            if delta:\n                full.append(delta)\n                yield f\"data: {delta}\\n\\n\"\n        history.append({\"role\": \"user\", \"content\": body.message})\n        history.append({\"role\": \"assistant\", \"content\": \"\".join(full)})\n        yield \"data: [DONE]\\n\\n\"\n    return StreamingResponse(event_stream(), media_type=\"text/event-stream\")\n```\nProduction notes: store memory in Redis/DB keyed by user + session (in-process dicts break with multiple workers); summarize old turns to cap tokens; handle client disconnects; add auth, timeouts and rate limits; escape newlines in SSE data or send JSON payloads.",
  "k": [
   "StreamingResponse with text/event-stream",
   "Async client, yield data: lines",
   "Session-keyed memory with cap",
   "Redis for multi-worker",
   "Auth, timeouts, disconnects"
  ],
  "f": [
   "Why does an in-memory dict fail with multiple workers?",
   "SSE vs WebSockets?"
  ],
  "s": [
   "R1_DF_WIPRO"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "genai",
   "ops",
   "arch"
  ],
  "x": [
   "mid"
  ],
  "q": "How do you handle long-running LLM calls in a web application?",
  "a": "Don't block HTTP request threads for 30+ seconds.\n1. **Streaming** (SSE/WebSockets) when the user waits interactively — first tokens arrive quickly, perceived latency drops.\n2. **Async I/O**: `async` endpoints and async LLM clients so one worker serves many concurrent waits.\n3. **Background job queue** for very long tasks (document summarization, batch extraction, agent workflows):\n- API enqueues a job (Celery + Redis/RabbitMQ, RQ, Azure Service Bus, SQS) and returns `202 Accepted` with a job id.\n- Workers process with retries/backoff and write status/results to a DB.\n- Client polls `/jobs/{id}`, or gets a webhook/WebSocket notification.\n4. **Timeouts and cancellation**: per-call timeouts, overall deadlines, cancel when the user leaves.\n5. **Idempotency**: job keys so retries don't duplicate work or side effects.\n6. **Batch APIs** from providers for non-urgent bulk work (cheaper).\n7. **Checkpointing** long agent workflows so they resume after failure (LangGraph checkpointer).\n8. **Observability**: queue depth, job duration, failure rate; autoscale workers on queue length.",
  "k": [
   "Stream for interactive waits",
   "Async endpoints/clients",
   "Queue + workers + job status",
   "Timeouts, cancellation, idempotency",
   "Provider batch APIs, checkpointing"
  ],
  "f": [
   "How would you report progress to the user?",
   "What happens if a worker crashes mid-job?"
  ],
  "s": [
   "R1_DF_HEX"
  ]
 },
 {
  "t": "infer",
  "d": "M",
  "r": [
   "genai",
   "mle",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What is prompt caching and how does it reduce cost and latency?",
  "a": "**Prompt (prefix) caching** reuses the computation for a prompt prefix that repeats across requests. During prefill, the model computes key/value tensors (KV cache) for every input token; if the next request starts with the identical prefix, the provider or inference server reuses the stored KV cache instead of recomputing it.\n**Benefits**: lower time-to-first-token and lower price for cached input tokens (providers such as OpenAI, Anthropic and Gemini charge a fraction for cache hits; some require explicit cache markers, others cache automatically above a minimum length). Self-hosted engines like vLLM (automatic prefix caching) and SGLang (RadixAttention) do the same.\n**How to benefit**\n- Put **static content first**: system prompt, tool definitions, few-shot examples, long documents; put variable content (user question) **last**.\n- Keep the prefix byte-identical (no timestamps or random ids at the top).\n- Reuse within the cache lifetime (minutes) — works best with steady traffic.\n**Not to confuse with**: response caching (exact/semantic) which skips the LLM call entirely; prompt caching still runs generation, it only skips recomputing the shared prefix.",
  "k": [
   "Reuses KV cache of identical prefix",
   "Cuts TTFT and input cost",
   "Static content first, variable last",
   "Byte-identical prefix",
   "Different from response/semantic caching"
  ],
  "f": [
   "Why does a timestamp at the top break caching?",
   "How does RadixAttention work?"
  ],
  "s": [
   "R1_IQ_TIGER"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "genai",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "How do you monitor and handle failed Celery tasks in an AI pipeline?",
  "a": "**Make failures recoverable**\n```python\nfrom celery import Celery\napp = Celery(\"ai\", broker=\"redis://localhost:6379/0\", backend=\"redis://localhost:6379/1\")\n@app.task(bind=True, autoretry_for=(TimeoutError, ConnectionError),\n          retry_backoff=True, retry_jitter=True, max_retries=5,\n          acks_late=True, time_limit=300, soft_time_limit=270)\ndef embed_document(self, doc_id):\n    ...\n```\n- `autoretry_for` + exponential backoff for transient errors (rate limits, timeouts).\n- `acks_late=True` and `task_reject_on_worker_lost` so tasks re-queue if a worker dies.\n- Time limits so stuck LLM calls don't hang workers.\n- Idempotent tasks (upsert by doc id) so retries are safe.\n**Monitor**\n- **Flower** dashboard for live task states, failures, retries.\n- Celery events/signals (`task_failure`) → send to logging (ELK), Sentry and alerts (Slack/PagerDuty).\n- Metrics via Prometheus exporters: failure rate, queue length, task duration; alert on thresholds.\n- Store final failures in a **dead-letter queue**/table with the error and input for manual replay.\n- Result backend to query task status by id from the API.",
  "k": [
   "Autoretry with backoff + jitter",
   "acks_late, time limits",
   "Idempotent tasks",
   "Flower, Sentry, Prometheus alerts",
   "Dead-letter queue for replay"
  ],
  "f": [
   "What does acks_late change?",
   "How do you replay failed tasks safely?"
  ],
  "s": [
   "R1_GD_INFY_PY"
  ]
 },
 {
  "t": "ops",
  "d": "E",
  "r": [
   "ops",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "In Docker, what is the difference between CMD and ENTRYPOINT, and between COPY and ADD?",
  "a": "**CMD vs ENTRYPOINT**\n- `ENTRYPOINT` defines the executable that always runs; it's not replaced by arguments given to `docker run` (only by `--entrypoint`).\n- `CMD` provides default arguments (or a default command); anything passed to `docker run image ...` **replaces** CMD.\n- Combined: `ENTRYPOINT [\"uvicorn\"]` + `CMD [\"app:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]` → you can override just the arguments.\n- Use the **exec form** (JSON array) so the process is PID 1 and receives signals (graceful shutdown).\n**COPY vs ADD**\n- `COPY` copies local files/directories from the build context — predictable; preferred.\n- `ADD` also auto-extracts local tar archives and can fetch remote URLs. Because of that implicit behaviour, best practice is to use `COPY` unless you specifically need tar extraction; for remote files use `curl`/`wget` in a `RUN` step with checksum verification.\nExample for an LLM API image:\n```dockerfile\nFROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nENTRYPOINT [\"uvicorn\"]\nCMD [\"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]\n```",
  "k": [
   "ENTRYPOINT fixed executable",
   "CMD default, overridable args",
   "Exec form for signals",
   "COPY preferred; ADD extracts tars/URLs",
   "Layer ordering for caching"
  ],
  "f": [
   "Why copy requirements.txt before the rest of the code?",
   "How do you shrink a Python image?"
  ],
  "s": [
   "R1_GD_INFY_PY"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops",
   "mle"
  ],
  "x": [
   "mid"
  ],
  "q": "For an LLM service on Kubernetes, explain readiness vs liveness probes, how you optimize the container image, and how you scale pods.",
  "a": "**Probes**\n- **Liveness**: \"is the process healthy?\" Failing → kubelet restarts the container. Keep it cheap (e.g., `/healthz` returns 200 if the event loop responds); don't call the LLM provider here or an outage will restart every pod.\n- **Readiness**: \"can it serve traffic now?\" Failing → pod removed from the Service endpoints but not restarted. Check model loaded, DB/vector store reachable.\n- **Startup probe**: for model servers that take minutes to load weights, so liveness doesn't kill them during startup.\n**Image optimization**\n- Slim/distroless base, multi-stage builds, `--no-cache-dir`, pin versions, copy dependencies before code for layer caching.\n- Don't bake large model weights into the image; mount from a volume/object storage or a model cache (faster builds, smaller pulls).\n- Use the matching CUDA runtime image only for GPU workloads.\n**Scaling**\n- **HPA** on CPU/memory or custom metrics (requests in flight, queue depth, GPU utilization, tokens/s) — CPU is a poor signal for LLM-bound workloads.\n- **KEDA** for queue-driven workers.\n- Cluster autoscaler/node pools for GPUs; keep a minimum replica count to avoid cold starts; PodDisruptionBudgets; graceful shutdown to finish streaming requests.",
  "k": [
   "Liveness restarts; readiness gates traffic",
   "Startup probe for slow model loads",
   "Slim multi-stage images; weights outside image",
   "HPA on custom metrics / KEDA",
   "Min replicas, graceful shutdown"
  ],
  "f": [
   "Why shouldn't liveness check the LLM API?",
   "Which metric would you autoscale a vLLM server on?"
  ],
  "s": [
   "R1_GD_ACN_COST"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops",
   "mle"
  ],
  "x": [
   "mid"
  ],
  "q": "What deployment strategies do you know, and how do you roll back a bad model or prompt release?",
  "a": "**Strategies**\n- **Recreate**: stop old, start new — simple, has downtime.\n- **Rolling update**: replace pods gradually (Kubernetes default) — no downtime, but both versions serve simultaneously.\n- **Blue-green**: run the new version fully alongside the old, switch traffic at once; instant rollback by switching back; doubles resources temporarily.\n- **Canary**: send 1–10% of traffic to the new version, watch metrics, increase gradually.\n- **Shadow (dark launch)**: new version receives a copy of traffic but responses aren't shown — great for LLM/model comparisons without user risk.\n- **A/B testing**: split users to measure business impact.\n- **Feature flags**: toggle prompts/models at runtime without redeploying.\n**Rollback for models and prompts**\n- Version everything: model artifact in a registry (MLflow/SageMaker), prompt templates in Git/prompt registry, config referencing explicit versions.\n- Automated gates: error rate, latency, eval-score and guardrail metrics; auto-rollback if thresholds breach during canary.\n- Keep the previous version warm; rollback = repoint the alias/flag or `kubectl rollout undo`.\n- Make data/schema changes backward compatible so rollback doesn't break consumers.",
  "k": [
   "Recreate, rolling, blue-green, canary, shadow, A/B",
   "Feature flags for prompts/models",
   "Versioned registry and aliases",
   "Automated metric gates and auto-rollback",
   "Backward-compatible schemas"
  ],
  "f": [
   "Why is shadow deployment useful for LLMs?",
   "What metrics gate your canary?"
  ],
  "s": [
   "R1_GD_TIGER_AIE"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops"
  ],
  "x": [
   "mid"
  ],
  "q": "What is Helm, and why use it to deploy services on Kubernetes?",
  "a": "**Helm** is the package manager for Kubernetes. A **chart** is a templated bundle of Kubernetes manifests (Deployment, Service, Ingress, ConfigMap, HPA…) plus a `values.yaml` holding configurable parameters.\nWhy use it:\n- **Templating**: one chart, different `values-dev.yaml`, `values-prod.yaml` (replicas, image tag, GPU resources, model name) — no copy-pasted YAML.\n- **Releases and versioning**: `helm install`, `helm upgrade`, and `helm rollback <release> <revision>` to return to a previous release in one command.\n- **Dependencies**: pull in charts for Redis, Postgres, Qdrant, monitoring.\n- **Sharing/reuse**: publish charts to a repository (OCI registry).\n- **GitOps friendly**: Argo CD/Flux render Helm charts from Git.\nExample:\n```bash\nhelm upgrade --install rag-api ./charts/rag-api \\\n  -f values-prod.yaml --set image.tag=1.4.2 --namespace genai\nhelm history rag-api -n genai\nhelm rollback rag-api 3 -n genai\n```\nAlternatives: Kustomize (overlay-based, no templating language), plain manifests for small setups.",
  "k": [
   "Charts = templated manifests + values",
   "Per-environment values files",
   "Release history and rollback",
   "Dependencies and reuse",
   "Works with GitOps; Kustomize alternative"
  ],
  "f": [
   "Helm vs Kustomize?",
   "How do you manage secrets with Helm?"
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops",
   "mle",
   "arch"
  ],
  "x": [
   "mid"
  ],
  "q": "Compare REST and gRPC. When would you use gRPC for ML services?",
  "a": "**REST**: resource-oriented HTTP APIs, usually JSON over HTTP/1.1.\n- Human-readable, works everywhere (browsers, curl), easy caching, great for public APIs.\n- Larger payloads and slower serialization; no strict contract unless you add OpenAPI.\n**gRPC**: RPC framework using **Protocol Buffers** over **HTTP/2**.\n- Binary, compact, fast serialization; strongly typed contracts from `.proto` files with generated clients in many languages.\n- HTTP/2 multiplexing and **bidirectional streaming**.\n- Harder to debug manually; browsers need gRPC-Web or a gateway.\n**Use gRPC for ML when**: internal service-to-service calls with high throughput/low latency (feature store lookups, embedding services, model servers such as Triton/TF Serving which expose gRPC), large tensors/batches, or streaming tokens between internal services.\n**Use REST when**: public or partner APIs, frontend clients, simple integrations, or when teams value simplicity.\nCommon pattern: REST/JSON (or SSE) at the edge for clients, gRPC between internal microservices.",
  "k": [
   "REST: JSON, HTTP/1.1, universal",
   "gRPC: protobuf, HTTP/2, typed, streaming",
   "gRPC for internal low-latency/high-throughput",
   "REST for public/browser clients",
   "Edge REST, internal gRPC"
  ],
  "f": [
   "How does HTTP/2 multiplexing help?",
   "How would you version a protobuf contract?"
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops"
  ],
  "x": [
   "mid"
  ],
  "q": "What is the difference between TLS and mTLS, and how is a certificate verified?",
  "a": "**TLS**: the **client verifies the server**. The server presents a certificate; the connection is encrypted; the client knows it's talking to the real server. The server identifies the client by other means (passwords, tokens).\n**mTLS (mutual TLS)**: **both sides present certificates** and verify each other. Common for service-to-service traffic in zero-trust networks and service meshes (Istio, Linkerd), and for B2B APIs.\n**Certificate verification steps** (by the client, and by the server too in mTLS):\n1. **Chain of trust**: the certificate is signed by an intermediate CA, which is signed by a root CA present in the trust store; verify each signature up the chain.\n2. **Validity period**: current time between `notBefore` and `notAfter`.\n3. **Hostname/identity**: the requested hostname matches the certificate's Subject Alternative Name (or a SPIFFE ID in meshes).\n4. **Revocation**: check via OCSP (stapling) or CRLs.\n5. **Key usage/extended key usage** allow server/client authentication.\n6. **Proof of private key possession** during the handshake (the peer signs handshake data).\nIf any check fails, the handshake aborts. Short-lived certificates with automated rotation (cert-manager, mesh CA) reduce the risk of leaked keys.",
  "k": [
   "TLS: client verifies server",
   "mTLS: both verify each other",
   "Chain of trust to root CA",
   "Validity, hostname/SAN, revocation",
   "Private-key proof; rotation"
  ],
  "f": [
   "Why use mTLS inside a cluster?",
   "What is OCSP stapling?"
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ops"
  ],
  "x": [
   "mid"
  ],
  "q": "A file-watcher using inotify fires duplicate events for one file write. How do you handle it in an ingestion pipeline?",
  "a": "Why duplicates happen: a single save often produces several events — `IN_CREATE`, multiple `IN_MODIFY` (buffered writes), `IN_CLOSE_WRITE`, and editors that write to a temp file then rename (`IN_MOVED_TO`).\n**Fixes**\n1. **Listen to the right event**: trigger on `IN_CLOSE_WRITE` (file finished writing) and `IN_MOVED_TO` (atomic rename), not every `IN_MODIFY`.\n2. **Debounce**: collect events per path and process only after N ms of quiet.\n3. **Idempotency**: compute a content hash (or size + mtime) and skip if already processed; upsert by document id in the vector store.\n4. **Atomic writes upstream**: producers write to `file.tmp` and rename when complete; ignore temp patterns.\n5. **Queue with dedupe keys**: push path+hash into a queue/set (Redis) so workers don't process the same version twice.\n```python\nimport time, hashlib\npending, seen = {}, set()\ndef on_event(path):\n    pending[path] = time.time()\ndef flush(quiet=1.0):\n    now = time.time()\n    for path, t in list(pending.items()):\n        if now - t >= quiet:\n            h = hashlib.sha256(open(path, \"rb\").read()).hexdigest()\n            if (path, h) not in seen:\n                seen.add((path, h)); ingest(path)\n            del pending[path]\n```\nAlso handle overflow (`IN_Q_OVERFLOW`) by triggering a full rescan.",
  "k": [
   "Multiple events per save is normal",
   "Use IN_CLOSE_WRITE / IN_MOVED_TO",
   "Debounce",
   "Content-hash idempotency",
   "Atomic rename; rescan on overflow"
  ],
  "f": [
   "How would you scale this across machines?",
   "What does IN_Q_OVERFLOW mean?"
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "ds",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What is a Slowly Changing Dimension Type 2, and how do you handle late-arriving data?",
  "a": "**SCD Type 2** keeps full history of a dimension attribute by inserting a **new row** for each change instead of overwriting.\nColumns: surrogate key, natural key (customer_id), attributes, `effective_from`, `effective_to` (or NULL/9999-12-31), `is_current`.\nProcess on change: close the current row (`effective_to = change_date`, `is_current = false`) and insert a new current row. Facts join on the surrogate key valid at the transaction time, so historical reports reflect the attribute value at that time (e.g., a customer's city when the order was placed).\n(Type 1 overwrites — no history; Type 3 keeps a \"previous value\" column.)\n**Late-arriving data**\n- **Late-arriving facts** (a transaction from last week arrives today): look up the dimension version valid on the **event date**, not the load date — join with `event_date BETWEEN effective_from AND effective_to`.\n- **Late-arriving dimension changes** (a change effective last month arrives today): insert the version with its true effective date and **split** the existing intervals; re-point affected facts (or recompute aggregates) for that window.\n- **Early-arriving facts** (dimension not yet known): insert an \"inferred member\" placeholder row, update it when the real record arrives.\nTools: `MERGE` statements in Delta Lake/Snowflake/BigQuery, dbt snapshots; use watermarks and reprocessing windows in streaming pipelines.",
  "k": [
   "New row per change with validity dates",
   "Facts join on surrogate valid at event time",
   "Late facts: lookup by event date",
   "Late dimension changes: split intervals, restate",
   "Inferred members; MERGE/dbt snapshots"
  ],
  "f": [
   "Write a MERGE for SCD2.",
   "How far back do you allow reprocessing?"
  ],
  "s": [
   "R1_TARO_DEL",
   "R1_GD_ZS"
  ]
 },
 {
  "t": "ops",
  "d": "M",
  "r": [
   "genai",
   "mle",
   "ops"
  ],
  "x": [
   "mid"
  ],
  "q": "How would you refactor a monolithic data-science script into a maintainable production service?",
  "a": "1. **Understand and protect behaviour**: run the script on fixed inputs and save outputs as **golden tests** (characterization tests) before changing anything.\n2. **Separate concerns** into modules: config, data access (I/O), feature/preprocessing, model/LLM logic, post-processing, API layer. Pure functions where possible; side effects at the edges.\n3. **Configuration**: move hard-coded paths, keys and thresholds to environment variables/config files (Pydantic settings); secrets in a vault.\n4. **Interfaces**: define typed input/output schemas (Pydantic), clear function signatures, dependency injection for clients (LLM, DB) so they can be mocked.\n5. **Packaging**: `pyproject.toml`, pinned dependencies, logging instead of prints, proper error handling.\n6. **Service layer**: wrap in FastAPI (online) or a scheduled job (batch); add health endpoints.\n7. **Testing and CI**: unit tests per module, integration tests with mocked LLM, linting/type checks (ruff, mypy), container build in CI.\n8. **Observability**: structured logs, metrics, tracing.\n9. **Incremental migration**: refactor in small steps (strangler pattern), checking golden tests each time.\nPrinciples: SOLID, especially single responsibility and dependency inversion.",
  "k": [
   "Golden tests first",
   "Split by responsibility",
   "Externalize config/secrets",
   "Typed interfaces + DI",
   "Package, CI, observability, incremental"
  ],
  "f": [
   "How do you test code that calls an LLM?",
   "What is the strangler pattern?"
  ],
  "s": [
   "R1_DF_HEX"
  ]
 },
 {
  "t": "infer",
  "d": "M",
  "r": [
   "genai",
   "ops",
   "mle"
  ],
  "x": [
   "mid"
  ],
  "q": "What is p99 latency and why does it matter more than average latency for an LLM service?",
  "a": "**p99 latency** is the value below which 99% of requests complete — the slowest 1% are above it. p50 is the median.\nWhy it matters:\n- **Averages hide tails**: an average of 1.2 s may include 5% of requests taking 10 s. Users remember slow experiences.\n- **Fan-out amplifies tails**: if a request calls 5 services in sequence or waits for 10 parallel calls, the chance of hitting at least one slow call rises sharply.\n- **SLAs are usually written on percentiles** (e.g., p95 TTFT < 1.5 s).\nFor LLMs, track separately: **TTFT** (time to first token), **TPOT/inter-token latency**, **end-to-end latency**, and their p50/p95/p99, plus retrieval and tool-call latencies.\nCommon tail causes: long prompts/outputs, cold starts, queueing under load, retries, provider throttling, GC pauses, slow vector search on large filters.\nReducing tails: cap `max_tokens`, request timeouts with hedged/fallback requests, warm pools, autoscaling on queue depth, caching, streaming, separate queues for long vs short jobs.\nMeasure with histograms (Prometheus) rather than averages; percentiles can't be averaged across instances.",
  "k": [
   "Percentile vs mean",
   "Tails dominate user experience",
   "Fan-out amplifies tails",
   "Track TTFT, TPOT, E2E separately",
   "Timeouts, hedging, warm pools, histograms"
  ],
  "f": [
   "What is a hedged request?",
   "Why can't you average p99s across pods?"
  ],
  "s": [
   "R1_PH_QUANT"
  ]
 },
 {
  "t": "ops",
  "d": "H",
  "r": [
   "genai",
   "ops",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Your LLM-backed service works fine today. What breaks first at 10x the load, and how do you prepare?",
  "a": "Walk through the request path and find bottlenecks:\n1. **LLM provider rate limits** (requests/min and tokens/min) — usually first. Prepare: higher quota or provisioned throughput, multiple regions/deployments with load balancing, a fallback model, request queueing with backpressure.\n2. **Self-hosted GPU capacity**: queues grow, TTFT explodes. Prepare: continuous batching (vLLM), quantization, autoscaling GPU nodes (slow to provision — keep headroom), route simple requests to smaller models.\n3. **Vector DB**: query latency and memory with more QPS; add replicas, tune HNSW, cache frequent queries.\n4. **Application servers**: sync workers blocked on I/O → async, more workers, connection pooling to DB/HTTP.\n5. **Databases/Redis**: connection limits, hot keys.\n6. **Cost**: 10x load = 10x spend unless caching/routing improves.\n7. **Downstream tools/APIs** the agent calls may throttle you.\n8. **Observability/logging** volume and costs.\n**How to prepare**: load test with realistic prompt/response length distributions (Locust/k6), find the knee in latency curves, set SLOs, add rate limiting per tenant, graceful degradation (shorter answers, disable expensive features), and capacity plans with lead times.",
  "k": [
   "Provider TPM/RPM limits first",
   "GPU queueing and TTFT",
   "Vector DB and app server bottlenecks",
   "Cost scales linearly without caching",
   "Load test, backpressure, degradation"
  ],
  "f": [
   "How would you load-test an LLM API realistically?",
   "What is backpressure?"
  ],
  "s": [
   "R1_PH_QUANT"
  ]
 },
 {
  "t": "cloud",
  "d": "M",
  "r": [
   "genai",
   "arch"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Which Azure services would you use to build an enterprise GenAI solution?",
  "a": "- **Azure OpenAI Service** (in **Azure AI Foundry**): GPT-4o/4.1/o-series and embedding models with enterprise controls — private endpoints, data not used for training, content filters, regional deployment, provisioned throughput (PTU) for predictable latency.\n- **Azure AI Search**: the retrieval layer — vector + BM25 hybrid search, semantic ranker, integrated vectorization and indexers for Blob/SharePoint/SQL, security trimming with filters.\n- **Azure AI Document Intelligence**: OCR and layout/table extraction from PDFs, invoices, forms before indexing.\n- **Azure AI Foundry**: model catalog (open models too), prompt flow, evaluation, tracing, Agent Service.\n- **Copilot Studio**: low-code copilots/agents for business users, connected to Microsoft 365, Power Platform connectors and Teams.\n- **Azure AI Content Safety**: harmful content and prompt-injection (Prompt Shields) detection.\n- **App hosting**: Azure Container Apps/App Service/AKS with Azure Functions for ingestion; API Management as an AI gateway (token limits, load balancing across deployments).\n- **Data & security**: Blob Storage/ADLS, Cosmos DB for chat history, Key Vault, Entra ID (RBAC, managed identities), VNets, Azure Monitor/Application Insights.\nTypical RAG: Blob → Document Intelligence → AI Search index → Azure OpenAI via Container Apps, protected by Entra ID.",
  "k": [
   "Azure OpenAI with enterprise controls",
   "AI Search hybrid + semantic ranker",
   "Document Intelligence for parsing",
   "Foundry, Copilot Studio, Content Safety",
   "APIM gateway, Entra ID, Key Vault"
  ],
  "f": [
   "When would you choose Copilot Studio over a custom app?",
   "What is PTU and when is it worth it?"
  ],
  "s": [
   "R1_IQ_TCS",
   "R1_IQ_CTS"
  ]
 },
 {
  "t": "cloud",
  "d": "M",
  "r": [
   "genai",
   "mle",
   "arch"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "How would you build and deploy a GenAI application on AWS? Compare Bedrock and SageMaker.",
  "a": "**Amazon Bedrock**: fully managed, serverless access to foundation models (Anthropic Claude, Llama, Mistral, Amazon Nova, Titan embeddings, Cohere) via API.\n- Features: Knowledge Bases (managed RAG with OpenSearch Serverless/Aurora pgvector), Agents, Guardrails, model evaluation, fine-tuning for some models, provisioned throughput.\n- Choose it for fastest time to value, no infra management, pay per token.\n**Amazon SageMaker**: build/train/deploy your **own** models.\n- Training jobs, JumpStart (deploy open models), real-time/async/serverless endpoints, Large Model Inference containers (vLLM/TensorRT-LLM), pipelines, model registry, monitoring.\n- Choose it for custom fine-tuning, full control of the model and serving stack, special hardware (Inferentia/Trainium), or cost optimization at high steady volume.\n**Typical RAG architecture on AWS**\nS3 (documents) → Textract for OCR → Lambda/Glue for chunking → Bedrock Titan/Cohere embeddings → OpenSearch Serverless → API Gateway + Lambda or ECS/Fargate app calling Bedrock → DynamoDB for chat history; IAM roles, KMS, VPC endpoints (PrivateLink), CloudWatch for logs/metrics, Bedrock Guardrails for safety.",
  "k": [
   "Bedrock: managed FMs, KB, Agents, Guardrails",
   "SageMaker: custom train/deploy, full control",
   "Choose by control vs speed vs cost",
   "S3 → Textract → embeddings → OpenSearch",
   "IAM, KMS, PrivateLink, CloudWatch"
  ],
  "f": [
   "When is a SageMaker endpoint cheaper than Bedrock?",
   "How do Bedrock Knowledge Bases work?"
  ],
  "s": [
   "R1_GD_VIRTUSA",
   "R1_GD_TIGER_AIE",
   "R1_GD_GENPACT_DS"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Write a Python decorator that logs a function's name, arguments and execution time.",
  "a": "```python\nimport functools, logging, time\nlogging.basicConfig(level=logging.INFO)\nlog = logging.getLogger(__name__)\ndef timed(func):\n    @functools.wraps(func)                  # keep name/docstring\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        try:\n            return func(*args, **kwargs)\n        finally:\n            ms = (time.perf_counter() - start) * 1000\n            log.info(\"%s args=%s kwargs=%s took %.1f ms\", func.__name__, args, kwargs, ms)\n    return wrapper\n@timed\ndef embed(texts, model=\"small\"):\n    time.sleep(0.1)\n    return [len(t) for t in texts]\nembed([\"hello\", \"world\"], model=\"small\")\n```\nPoints interviewers look for:\n- `functools.wraps` preserves metadata (otherwise `embed.__name__` becomes `wrapper`).\n- `perf_counter` for timing; `finally` logs even on exceptions.\n- Accept `*args, **kwargs` to work with any signature.\n- Async version: define `async def wrapper` and `await func(...)`; check with `inspect.iscoroutinefunction`.\n- Parameterized decorator (e.g., `@timed(threshold_ms=500)`) needs one more nesting level.\n- Avoid logging sensitive arguments (prompts with PII, API keys).",
  "k": [
   "Wrapper with *args/**kwargs",
   "functools.wraps",
   "perf_counter + finally",
   "Async variant",
   "Don't log secrets/PII"
  ],
  "f": [
   "Write a decorator that takes arguments.",
   "How would you make it work for async functions?"
  ],
  "s": [
   "R1_DF_TCS",
   "R1_GD_TIGER_AIML"
  ]
 },
 {
  "t": "python",
  "d": "E",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "What is the difference between `_var` and `__var` in a Python class?",
  "a": "- **`_var` (single underscore)**: a **convention** meaning \"internal use\". Python doesn't enforce it; it's still accessible as `obj._var`. `from module import *` skips names starting with `_`.\n- **`__var` (double leading underscore, no trailing)**: triggers **name mangling**. Inside class `Model`, `self.__secret` is stored as `self._Model__secret`. Purpose: avoid accidental overriding/clashes in **subclasses**, not true privacy.\n- **`__var__` (dunder)**: special methods/attributes reserved for Python (`__init__`, `__len__`); not mangled.\n```python\nclass Base:\n    def __init__(self):\n        self._internal = 1\n        self.__token = \"abc\"\nclass Child(Base):\n    def __init__(self):\n        super().__init__()\n        self.__token = \"xyz\"         # becomes _Child__token, doesn't clobber Base's\nc = Child()\nprint(c._internal)                  # 1\nprint(c._Base__token, c._Child__token)   # abc xyz\nprint(hasattr(c, \"__token\"))        # False\n```\nPython has no truly private attributes; use properties for controlled access and don't rely on underscores for security (e.g., hiding API keys).",
  "k": [
   "_var: convention only",
   "__var: name mangling to _Class__var",
   "Purpose: avoid subclass clashes",
   "Dunder names not mangled",
   "No real privacy in Python"
  ],
  "f": [
   "How do properties control attribute access?",
   "What does __slots__ do?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Build a FastAPI endpoint with token-based authentication and request validation.",
  "a": "```python\nfrom fastapi import FastAPI, Depends, HTTPException, status\nfrom fastapi.security import HTTPBearer, HTTPAuthorizationCredentials\nfrom pydantic import BaseModel, Field\nimport jwt, os\napp = FastAPI()\nbearer = HTTPBearer()\nSECRET = os.environ[\"JWT_SECRET\"]\nclass Query(BaseModel):\n    question: str = Field(min_length=3, max_length=2000)\n    top_k: int = Field(default=5, ge=1, le=20)\ndef current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)):\n    try:\n        payload = jwt.decode(creds.credentials, SECRET, algorithms=[\"HS256\"])\n    except jwt.PyJWTError:\n        raise HTTPException(status.HTTP_401_UNAUTHORIZED, \"Invalid or expired token\")\n    return {\"id\": payload[\"sub\"], \"roles\": payload.get(\"roles\", [])}\n@app.post(\"/ask\")\ndef ask(q: Query, user=Depends(current_user)):\n    if \"reader\" not in user[\"roles\"]:\n        raise HTTPException(status.HTTP_403_FORBIDDEN, \"Not allowed\")\n    return {\"user\": user[\"id\"], \"answer\": f\"(answer to: {q.question})\", \"top_k\": q.top_k}\n```\n- **Pydantic** validates the body automatically (422 on bad input).\n- `Depends(current_user)` centralizes auth; reuse it on every route.\n- 401 for bad/missing tokens, 403 for insufficient permissions.\n- In production: tokens from an identity provider (OAuth2/OIDC, Entra ID), verify issuer/audience/expiry, HTTPS only, secrets from a vault, rate limiting.",
  "k": [
   "HTTPBearer + JWT decode",
   "Depends for reusable auth",
   "Pydantic Field constraints",
   "401 vs 403",
   "Use IdP, verify claims, HTTPS"
  ],
  "f": [
   "How would you implement API-key auth instead?",
   "How do you test endpoints with dependencies?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "r": [
   "genai",
   "mle",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "In FastAPI, what is the difference between concurrency and parallelism, and when should endpoints be `async def` vs `def`?",
  "a": "- **Concurrency**: making progress on many tasks by interleaving them — while one waits on I/O, another runs. Python's `asyncio` event loop gives concurrency on a single thread.\n- **Parallelism**: tasks literally running at the same time on multiple CPU cores — multiple processes (workers) in Python because of the GIL for CPU-bound code.\n**In FastAPI**\n- `async def` endpoints run on the event loop. Use them when you `await` async I/O: async LLM clients (`AsyncOpenAI`), `httpx.AsyncClient`, async DB drivers. Thousands of concurrent requests waiting on LLMs cost little.\n- **Never call blocking code** (`requests`, `time.sleep`, sync DB driver, heavy CPU) inside `async def` — it blocks the whole loop and every other request.\n- Plain `def` endpoints are run in a **threadpool** automatically, so blocking I/O libraries are fine there (limited by pool size).\n- **CPU-bound work** (embedding on CPU, PDF parsing, model inference): run in a process pool, a separate worker service, or a task queue; or scale with multiple Uvicorn/Gunicorn worker processes for parallelism.\n- For many LLM calls in one request, use `asyncio.gather` to run them concurrently.",
  "k": [
   "Concurrency = interleaving waits",
   "Parallelism = multiple cores/processes",
   "async def only with awaited I/O",
   "Blocking in async blocks everything",
   "def → threadpool; CPU → processes/queues"
  ],
  "f": [
   "What happens if you call requests.get inside async def?",
   "How do you run CPU-heavy work from an async endpoint?"
  ],
  "s": [
   "R1_GD_INFY_PY"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "ds",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Implement K-Nearest Neighbours classification from scratch in Python.",
  "a": "```python\nimport numpy as np\nfrom collections import Counter\nclass KNN:\n    def __init__(self, k=3):\n        self.k = k\n    def fit(self, X, y):\n        self.X = np.asarray(X, dtype=float)\n        self.y = np.asarray(y)\n        return self\n    def _predict_one(self, x):\n        d = np.sqrt(((self.X - x) ** 2).sum(axis=1))      # Euclidean distance\n        idx = np.argpartition(d, self.k)[:self.k]          # k smallest, O(n)\n        votes = Counter(self.y[idx])\n        top = votes.most_common()\n        # tie-break: nearest neighbour among tied classes\n        best = [c for c, n in top if n == top[0][1]]\n        if len(best) == 1:\n            return best[0]\n        tied = [i for i in idx if self.y[i] in best]\n        return self.y[min(tied, key=lambda i: d[i])]\n    def predict(self, X):\n        return np.array([self._predict_one(np.asarray(x, float)) for x in X])\nX = [[1, 2], [2, 3], [3, 3], [8, 8], [9, 9], [8, 9]]\ny = [\"a\", \"a\", \"a\", \"b\", \"b\", \"b\"]\nprint(KNN(k=3).fit(X, y).predict([[2, 2], [9, 8]]))   # ['a' 'b']\n```\nDiscussion points: **scale features** first (distance is scale-sensitive); choose k by cross-validation (odd k for binary); distance-weighted voting; complexity O(n·d) per query, so use KD-trees/ball trees or ANN indexes for large data; curse of dimensionality.",
  "k": [
   "Compute distances to all points",
   "argpartition for k nearest",
   "Majority vote with tie-break",
   "Scale features; choose k via CV",
   "KD-tree/ANN for speed"
  ],
  "f": [
   "How would you do KNN regression?",
   "Why does KNN suffer in high dimensions?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Validate a nested JSON payload (e.g., an LLM's output) in Python, with clear errors.",
  "a": "Use **Pydantic** models that mirror the structure:\n```python\nfrom typing import List, Literal, Optional\nfrom pydantic import BaseModel, Field, ValidationError, field_validator\nclass LineItem(BaseModel):\n    sku: str\n    qty: int = Field(gt=0)\n    price: float = Field(ge=0)\nclass Customer(BaseModel):\n    name: str\n    email: str\n    tier: Literal[\"gold\", \"silver\", \"basic\"] = \"basic\"\nclass Order(BaseModel):\n    order_id: str\n    customer: Customer\n    items: List[LineItem] = Field(min_length=1)\n    notes: Optional[str] = None\n    @field_validator(\"order_id\")\n    @classmethod\n    def check_id(cls, v):\n        if not v.startswith(\"ORD-\"):\n            raise ValueError(\"order_id must start with ORD-\")\n        return v\nraw = '{\"order_id\":\"ORD-1\",\"customer\":{\"name\":\"A\",\"email\":\"a@x.com\"},\"items\":[{\"sku\":\"P1\",\"qty\":0,\"price\":10}]}'\ntry:\n    order = Order.model_validate_json(raw)\nexcept ValidationError as e:\n    for err in e.errors():\n        print(\".\".join(map(str, err[\"loc\"])), \"->\", err[\"msg\"])\n    # items.0.qty -> Input should be greater than 0\n```\nFor LLM outputs: send `e.errors()` back to the model and ask it to fix the JSON (a repair loop, max 2–3 tries), or use the provider's structured-output mode with `Order.model_json_schema()`. Alternative without Pydantic: `jsonschema.validate(instance, schema)`.",
  "k": [
   "Nested Pydantic models",
   "Field constraints, Literal enums",
   "Custom field_validator",
   "Error locations for debugging",
   "Repair loop / structured outputs for LLMs"
  ],
  "f": [
   "How do you generate a JSON schema from the model?",
   "What is the difference between strict and lax validation?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Rotate a list by k positions, and return the sum of its minimum and maximum elements without using built-in min/max.",
  "a": "```python\ndef rotate_right(nums, k):\n    if not nums:\n        return nums\n    k %= len(nums)                       # handle k > len\n    return nums[-k:] + nums[:-k] if k else nums[:]\ndef rotate_in_place(nums, k):\n    # O(1) extra space: reverse whole, then reverse parts\n    n = len(nums); k %= n\n    def rev(i, j):\n        while i < j:\n            nums[i], nums[j] = nums[j], nums[i]; i += 1; j -= 1\n    rev(0, n - 1); rev(0, k - 1); rev(k, n - 1)\n    return nums\ndef min_plus_max(nums):\n    if not nums:\n        raise ValueError(\"empty list\")\n    lo = hi = nums[0]\n    for x in nums[1:]:\n        if x < lo: lo = x\n        elif x > hi: hi = x\n    return lo + hi\nprint(rotate_right([1, 2, 3, 4, 5], 2))     # [4, 5, 1, 2, 3]\nprint(rotate_in_place([1, 2, 3, 4, 5], 2))  # [4, 5, 1, 2, 3]\nprint(min_plus_max([4, -2, 9, 7]))          # 7\n```\nComplexities: slicing rotation O(n) time/space; reversal method O(n) time, O(1) space; single pass for min+max O(n). Mention edge cases: empty list, k = 0, k > n, negative k (rotate left).",
  "k": [
   "k %= n",
   "Slicing vs reversal trick",
   "Single pass min/max",
   "Edge cases: empty, k>n, negative"
  ],
  "f": [
   "Rotate left instead.",
   "Can you find min and max in fewer comparisons?"
  ],
  "s": [
   "R1_IQ_TCS"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Find the second largest number in a list without sorting.",
  "a": "```python\ndef second_largest(nums):\n    first = second = float(\"-inf\")\n    for x in nums:\n        if x > first:\n            first, second = x, first\n        elif first > x > second:       # skip duplicates of the max\n            second = x\n    if second == float(\"-inf\"):\n        return None                     # fewer than 2 distinct values\n    return second\nprint(second_largest([10, 5, 20, 20, 8]))   # 10\nprint(second_largest([7, 7]))               # None\n```\nOne pass, O(n) time, O(1) space. Clarify with the interviewer whether duplicates count (\"[20, 20]\" → 20 or None?). Alternatives: `heapq.nlargest(2, set(nums))` (O(n log 2)) or `sorted(set(nums))[-2]` (O(n log n), simpler but slower).",
  "k": [
   "Track first and second in one pass",
   "Handle duplicates",
   "Return None for <2 distinct",
   "O(n) time, O(1) space"
  ],
  "f": [
   "Generalize to the k-th largest.",
   "What if the list is a stream?"
  ],
  "s": [
   "R1_GD_WIPRO"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Flatten an arbitrarily nested list and find its maximum element.",
  "a": "```python\ndef flatten(items):\n    for x in items:\n        if isinstance(x, (list, tuple)):\n            yield from flatten(x)       # recursive generator\n        else:\n            yield x\ndef nested_max(items):\n    it = flatten(items)\n    try:\n        best = next(it)\n    except StopIteration:\n        raise ValueError(\"no elements\")\n    for x in it:\n        if x > best:\n            best = x\n    return best\ndata = [1, [4, [9, 2]], [], [[3], 7]]\nprint(list(flatten(data)))   # [1, 4, 9, 2, 3, 7]\nprint(nested_max(data))      # 9\n```\nIterative version (avoids recursion-depth limits for very deep nesting):\n```python\ndef flatten_iter(items):\n    stack = [iter(items)]\n    while stack:\n        for x in stack[-1]:\n            if isinstance(x, list):\n                stack.append(iter(x)); break\n            yield x\n        else:\n            stack.pop()\n```\nMention: don't treat strings as iterables to flatten; generators keep memory low.",
  "k": [
   "Recursive generator with yield from",
   "Single pass max",
   "Iterative stack for deep nesting",
   "Handle empty lists",
   "Exclude strings"
  ],
  "f": [
   "What is Python's default recursion limit?",
   "Flatten nested dictionaries into dotted keys."
  ],
  "s": [
   "R1_IQ_WIPRO"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher"
  ],
  "q": "Write a function to check whether a year is a leap year, covering all corner cases.",
  "a": "Rule (Gregorian calendar): divisible by 4, **except** centuries, **unless** divisible by 400.\n```python\ndef is_leap(year: int) -> bool:\n    if not isinstance(year, int) or isinstance(year, bool):\n        raise TypeError(\"year must be an int\")\n    if year <= 0:\n        raise ValueError(\"year must be positive\")\n    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\ntests = {2024: True, 2023: False, 1900: False, 2000: True, 2100: False, 1600: True}\nfor y, expected in tests.items():\n    assert is_leap(y) == expected, y\nprint(\"all passed\")\n```\nCorner cases to mention: centuries (1900 not leap, 2000 leap), invalid types (strings, floats, `True` which is an `int` subclass), zero/negative years, and that the Gregorian rule doesn't apply to dates before 1582 (historical calendars). In production you'd use `calendar.isleap(year)`.",
  "k": [
   "Divisible by 4",
   "Not centuries unless /400",
   "Type and range validation",
   "Test 1900, 2000, 2100",
   "calendar.isleap"
  ],
  "f": [
   "How many days between two dates?",
   "Why does bool pass isinstance(int)?"
  ],
  "s": [
   "R1_GD_TCS"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Find the first non-repeating character in a string.",
  "a": "```python\nfrom collections import Counter\ndef first_unique(s: str):\n    counts = Counter(s)                 # O(n)\n    for i, ch in enumerate(s):          # O(n)\n        if counts[ch] == 1:\n            return i, ch\n    return -1, None\nprint(first_unique(\"leetcode\"))        # (0, 'l')\nprint(first_unique(\"aabbcc\"))          # (-1, None)\n```\nTwo passes, O(n) time, O(k) space for k distinct characters.\nVariants:\n- **Case-insensitive**: count `s.lower()` but return the original character.\n- **Streaming** (characters arrive one at a time, answer after each): keep counts plus an ordered dict/queue of candidates; pop from the front while the front's count > 1.\n```python\nfrom collections import OrderedDict\ndef stream_first_unique(chars):\n    counts, order = {}, OrderedDict()\n    for c in chars:\n        counts[c] = counts.get(c, 0) + 1\n        if counts[c] == 1: order[c] = None\n        else: order.pop(c, None)\n        yield next(iter(order), None)\n```",
  "k": [
   "Counter then second pass",
   "O(n) time",
   "Case-insensitive variant",
   "Streaming with ordered dict"
  ],
  "f": [
   "Do it in one pass for a stream.",
   "What about Unicode grapheme clusters?"
  ],
  "s": [
   "R1_IQ_CTS"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Find the longest common subsequence of two strings, with space optimization.",
  "a": "Dynamic programming: `dp[i][j]` = LCS length of `a[:i]` and `b[:j]`.\n- If `a[i-1] == b[j-1]`: `dp[i][j] = dp[i-1][j-1] + 1`\n- Else: `max(dp[i-1][j], dp[i][j-1])`\n```python\ndef lcs_length(a: str, b: str) -> int:\n    if len(b) > len(a):\n        a, b = b, a                      # keep the row short\n    prev = [0] * (len(b) + 1)\n    for ch in a:\n        cur = [0] * (len(b) + 1)\n        for j, bj in enumerate(b, 1):\n            cur[j] = prev[j - 1] + 1 if ch == bj else max(prev[j], cur[j - 1])\n        prev = cur\n    return prev[-1]\ndef lcs_string(a, b):\n    n, m = len(a), len(b)\n    dp = [[0] * (m + 1) for _ in range(n + 1)]\n    for i in range(n):\n        for j in range(m):\n            dp[i+1][j+1] = dp[i][j] + 1 if a[i] == b[j] else max(dp[i][j+1], dp[i+1][j])\n    out, i, j = [], n, m\n    while i and j:                       # backtrack\n        if a[i-1] == b[j-1]: out.append(a[i-1]); i -= 1; j -= 1\n        elif dp[i-1][j] >= dp[i][j-1]: i -= 1\n        else: j -= 1\n    return \"\".join(reversed(out))\nprint(lcs_length(\"ABCBDAB\", \"BDCABA\"), lcs_string(\"ABCBDAB\", \"BDCABA\"))  # 4 BCBA\n```\nTime O(n·m). Space O(min(n, m)) for the length; reconstructing the string needs the full table (or Hirschberg's algorithm for linear space). Related: edit distance, diff tools, ROUGE-L uses LCS.",
  "k": [
   "DP recurrence",
   "Two-row space optimization",
   "Backtrack for the string",
   "O(nm) time",
   "ROUGE-L link"
  ],
  "f": [
   "How does Hirschberg's algorithm save space?",
   "Modify for edit distance."
  ],
  "s": [
   "R1_IQ_CTS"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What are closures in Python? Give a practical example.",
  "a": "A **closure** is an inner function that remembers variables from its enclosing scope even after the outer function has returned. The captured variables live in the function's `__closure__` cells.\n```python\ndef make_rate_limiter(max_calls):\n    calls = 0\n    def allow():\n        nonlocal calls                 # needed to rebind the outer variable\n        if calls < max_calls:\n            calls += 1\n            return True\n        return False\n    return allow\nlimiter = make_rate_limiter(2)\nprint(limiter(), limiter(), limiter())   # True True False\ndef make_prompt(template):\n    def fill(**kw):\n        return template.format(**kw)\n    return fill\nqa = make_prompt(\"Context: {ctx}\\nQuestion: {q}\")\nprint(qa(ctx=\"...\", q=\"What is RAG?\"))\n```\nUses: decorators (the wrapper closes over `func`), factories/configured functions, callbacks, simple state without a class.\n**Gotcha — late binding** in loops:\n```python\nfs = [lambda: i for i in range(3)]\nprint([f() for f in fs])          # [2, 2, 2]\nfs = [lambda i=i: i for i in range(3)]\nprint([f() for f in fs])          # [0, 1, 2]\n```",
  "k": [
   "Inner function captures enclosing vars",
   "nonlocal to modify",
   "Decorators are closures",
   "Function factories",
   "Late binding gotcha"
  ],
  "f": [
   "When would you prefer a class over a closure?",
   "Explain the late-binding issue."
  ],
  "s": [
   "R1_IQ_CTS"
  ]
 },
 {
  "t": "python",
  "d": "E",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Explain *args and **kwargs with an example.",
  "a": "- `*args` collects extra **positional** arguments into a **tuple**.\n- `**kwargs` collects extra **keyword** arguments into a **dict**.\n```python\ndef call_llm(prompt, *stop_words, **params):\n    print(prompt, stop_words, params)\ncall_llm(\"Hi\", \"###\", \"END\", temperature=0.2, max_tokens=100)\n# Hi ('###', 'END') {'temperature': 0.2, 'max_tokens': 100}\n```\n**Unpacking** at call sites:\n```python\nargs = (\"Hi\", \"###\")\nopts = {\"temperature\": 0.0}\ncall_llm(*args, **opts)\n```\nOrder in a signature: `def f(a, b=1, *args, c, d=2, **kwargs)` — positional, defaults, `*args`, keyword-only, `**kwargs`. Use `/` for positional-only and a bare `*` for keyword-only parameters.\nCommon uses: decorators/wrappers that forward any arguments (`func(*args, **kwargs)`), flexible APIs, passing config dicts to model constructors (`Model(**config)`).\nCaution: overusing them hides the real interface — prefer explicit parameters and type hints in public functions.",
  "k": [
   "*args → tuple",
   "**kwargs → dict",
   "Unpacking at call site",
   "Parameter order rules",
   "Forwarding in decorators"
  ],
  "f": [
   "What does a bare * in a signature do?",
   "Can you have keyword-only args without *args?"
  ],
  "s": [
   "R1_GD_INFY_GAE"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "3-Sum: find all unique triplets in an array that sum to zero.",
  "a": "Sort, fix one element, then use two pointers.\n```python\ndef three_sum(nums):\n    nums.sort()\n    res = []\n    n = len(nums)\n    for i in range(n - 2):\n        if nums[i] > 0:\n            break                               # rest are positive\n        if i > 0 and nums[i] == nums[i - 1]:\n            continue                            # skip duplicate anchors\n        lo, hi = i + 1, n - 1\n        while lo < hi:\n            s = nums[i] + nums[lo] + nums[hi]\n            if s < 0:\n                lo += 1\n            elif s > 0:\n                hi -= 1\n            else:\n                res.append([nums[i], nums[lo], nums[hi]])\n                lo += 1; hi -= 1\n                while lo < hi and nums[lo] == nums[lo - 1]: lo += 1\n                while lo < hi and nums[hi] == nums[hi + 1]: hi -= 1\n    return res\nprint(three_sum([-1, 0, 1, 2, -1, -4]))   # [[-1, -1, 2], [-1, 0, 1]]\n```\nTime O(n²) (sorting O(n log n) is dominated), space O(1) extra besides output. Explain duplicate skipping clearly — it's where most candidates slip. Brute force O(n³) is the baseline to mention first.",
  "k": [
   "Sort + anchor + two pointers",
   "Skip duplicate anchors and pairs",
   "Early break on positive",
   "O(n²) time"
  ],
  "f": [
   "Extend to 4-sum.",
   "3-sum closest to a target?"
  ],
  "s": [
   "R1_GD_TIGER_AIE"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher"
  ],
  "q": "Write programs to check an Armstrong number, a prime number, and a palindrome number, and compute a factorial.",
  "a": "```python\ndef is_armstrong(n: int) -> bool:\n    digits = str(n)\n    p = len(digits)\n    return n == sum(int(d) ** p for d in digits)      # 153 = 1^3+5^3+3^3\ndef is_prime(n: int) -> bool:\n    if n < 2: return False\n    if n < 4: return True\n    if n % 2 == 0 or n % 3 == 0: return False\n    i = 5\n    while i * i <= n:                                  # check up to sqrt(n)\n        if n % i == 0 or n % (i + 2) == 0:\n            return False\n        i += 6\n    return True\ndef is_palindrome_number(n: int) -> bool:\n    if n < 0: return False\n    original, rev = n, 0\n    while n:\n        rev = rev * 10 + n % 10\n        n //= 10\n    return original == rev\ndef factorial(n: int) -> int:\n    if n < 0: raise ValueError(\"negative\")\n    result = 1\n    for k in range(2, n + 1):\n        result *= k\n    return result\ndef is_even(n: int) -> bool:\n    return n % 2 == 0          # or (n & 1) == 0\nprint(is_armstrong(153), is_prime(97), is_palindrome_number(1221), factorial(5), is_even(7))\n```\nMention complexities (prime check O(√n)), iterative factorial to avoid recursion limits, and edge cases (0, 1, negatives).",
  "k": [
   "Armstrong: digits^len",
   "Prime up to √n, 6k±1",
   "Palindrome by reversing digits",
   "Iterative factorial",
   "Edge cases"
  ],
  "f": [
   "Sieve of Eratosthenes for primes up to N?",
   "Why is the 6k±1 trick valid?"
  ],
  "s": [
   "R1_GD_VIRTUSA",
   "R1_TARO_DEL",
   "R1_IQ_TREDENCE"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Return the top N most frequent words in a large text efficiently.",
  "a": "```python\nimport heapq, re\nfrom collections import Counter\ndef top_n_words(text, n=5, stop=frozenset({\"the\", \"a\", \"an\", \"and\", \"of\", \"to\", \"in\"})):\n    words = (w for w in re.findall(r\"[a-z']+\", text.lower()) if w not in stop)\n    counts = Counter(words)                              # O(W)\n    return heapq.nlargest(n, counts.items(), key=lambda kv: (kv[1], kv[0]))  # O(U log n)\nprint(top_n_words(\"the cat and the hat and the bat cat cat\", 2))\n# [('cat', 3), ('hat', 1)]  ('the' and 'and' are stop words)\n```\nExplain the choice: counting is O(W) for W words; a **min-heap of size n** gives O(U log n) for U unique words instead of O(U log U) for sorting everything. `Counter.most_common(n)` uses the same heap approach internally.\nTie-breaking: specify (alphabetical, first seen).\n**For huge data that doesn't fit in memory**: stream line by line; shard by hash of word into files and count each (map-reduce); or approximate with a **Count-Min Sketch + heap** for heavy hitters in a stream.",
  "k": [
   "Counter for frequencies",
   "Heap of size n: O(U log n)",
   "Tie-break rule",
   "Normalize and remove stop words",
   "Map-reduce or Count-Min Sketch at scale"
  ],
  "f": [
   "How would you do this on 100 GB of logs?",
   "What is a Count-Min Sketch?"
  ],
  "s": [
   "R1_IQ_BCG"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Find the K closest points to the origin.",
  "a": "Use a **max-heap of size k** (Python's heapq is a min-heap, so push negative distances).\n```python\nimport heapq\ndef k_closest(points, k):\n    heap = []                                   # (-dist2, x, y)\n    for x, y in points:\n        d = x * x + y * y                       # squared distance, no sqrt needed\n        if len(heap) < k:\n            heapq.heappush(heap, (-d, x, y))\n        elif -heap[0][0] > d:\n            heapq.heapreplace(heap, (-d, x, y))\n    return [[x, y] for _, x, y in heap]\nprint(k_closest([[1, 3], [-2, 2], [5, 8], [0, 1]], 2))   # [[-2, 2], [0, 1]] (any order)\n```\nComplexity: O(n log k) time, O(k) space — good when k ≪ n or points stream in.\nAlternatives:\n- `heapq.nsmallest(k, points, key=lambda p: p[0]**2 + p[1]**2)` — same idea, one line.\n- **Quickselect** — average O(n), worst O(n²), modifies the array.\n- Sorting — O(n log n), simplest.\nLink to GenAI: this is exactly the top-k nearest-neighbour step in vector search; ANN indexes (HNSW) avoid scanning all n points.",
  "k": [
   "Squared distance avoids sqrt",
   "Max-heap of size k",
   "O(n log k)",
   "Quickselect average O(n)",
   "Same idea as vector top-k"
  ],
  "f": [
   "Implement the quickselect version.",
   "How would you handle a stream of points?"
  ],
  "s": [
   "R1_DF_MCK"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "mid"
  ],
  "q": "Find the running median of a stream of numbers.",
  "a": "Two heaps: a **max-heap** for the lower half and a **min-heap** for the upper half, kept balanced.\n```python\nimport heapq\nclass RunningMedian:\n    def __init__(self):\n        self.low = []    # max-heap via negatives\n        self.high = []   # min-heap\n    def add(self, x):\n        if not self.low or x <= -self.low[0]:\n            heapq.heappush(self.low, -x)\n        else:\n            heapq.heappush(self.high, x)\n        # rebalance so len(low) == len(high) or len(low) == len(high) + 1\n        if len(self.low) > len(self.high) + 1:\n            heapq.heappush(self.high, -heapq.heappop(self.low))\n        elif len(self.high) > len(self.low):\n            heapq.heappush(self.low, -heapq.heappop(self.high))\n    def median(self):\n        if len(self.low) > len(self.high):\n            return float(-self.low[0])\n        return (-self.low[0] + self.high[0]) / 2\nrm = RunningMedian()\nfor v in [5, 15, 1, 3]:\n    rm.add(v); print(rm.median())     # 5.0, 10.0, 5.0, 4.0\n```\nInsert O(log n), median O(1). Variants: sliding-window median (needs deletions — use lazy deletion or a sorted container), approximate quantiles for huge streams (t-digest), which is how p50/p99 latency is tracked in monitoring systems.",
  "k": [
   "Max-heap low half, min-heap high half",
   "Rebalance after insert",
   "O(log n) insert, O(1) median",
   "Sliding window needs deletions",
   "t-digest for approximate quantiles"
  ],
  "f": [
   "How would you do a sliding-window median?",
   "How do monitoring systems estimate p99?"
  ],
  "s": [
   "R1_DF_MCK"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "genai",
   "ds",
   "ops"
  ],
  "x": [
   "mid"
  ],
  "q": "Given a stream of log lines, keep the top-k most frequent error patterns in real time.",
  "a": "Steps: **normalize** each line into a pattern (template), count, and maintain top-k.\n```python\nimport re, heapq\nfrom collections import Counter\nVAR = [(re.compile(r\"\\b\\d+\\b\"), \"<NUM>\"),\n       (re.compile(r\"\\b[0-9a-f]{8,}\\b\", re.I), \"<HEX>\"),\n       (re.compile(r\"\\b\\d{1,3}(\\.\\d{1,3}){3}\\b\"), \"<IP>\")]\ndef template(line):\n    msg = line.split(\" ERROR \", 1)[-1]\n    for rx, tok in VAR:\n        msg = rx.sub(tok, msg)\n    return msg.strip()\nclass TopKPatterns:\n    def __init__(self, k=5):\n        self.k, self.counts = k, Counter()\n    def add(self, line):\n        if \" ERROR \" in line:\n            self.counts[template(line)] += 1\n    def top(self):\n        return heapq.nlargest(self.k, self.counts.items(), key=lambda kv: kv[1])\nt = TopKPatterns(k=2)\nfor l in [\"t1 ERROR timeout after 30s on 10.0.0.1\", \"t2 ERROR timeout after 45s on 10.0.0.2\",\n          \"t3 ERROR user 42 not found\", \"t4 INFO ok\"]:\n    t.add(l)\nprint(t.top())   # [('timeout after <NUM>s on <IP>', 2), ('user <NUM> not found', 1)]\n```\nScaling: unbounded patterns → **Space-Saving / Misra-Gries** algorithm (fixed k counters) or Count-Min Sketch + heap; **time windows** (last 5 minutes) with bucketed counters; production log-template mining uses Drain. Distribute by hashing patterns across workers and merge top-k lists.",
  "k": [
   "Normalize variables into templates",
   "Counter + heap for top-k",
   "Space-Saving/Count-Min for bounded memory",
   "Sliding time windows",
   "Shard and merge"
  ],
  "f": [
   "How does the Space-Saving algorithm work?",
   "How would you compute top-k for the last 5 minutes only?"
  ],
  "s": [
   "R1_DF_GENPACT"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "genai",
   "mle",
   "research"
  ],
  "x": [
   "mid"
  ],
  "q": "How would you sample from a discrete probability distribution efficiently many times? Explain the alias method.",
  "a": "**Naive**: build the cumulative distribution and binary-search a uniform random number — O(n) setup, **O(log n)** per sample (`numpy.random.choice` / `bisect`).\n**Alias method (Walker/Vose)**: O(n) setup, **O(1)** per sample. Idea: split probability mass into n columns of height 1/n; each column holds at most two outcomes — its own and an \"alias\".\n```python\nimport random\ndef build_alias(probs):\n    n = len(probs)\n    scaled = [p * n for p in probs]\n    prob, alias = [0.0] * n, [0] * n\n    small = [i for i, p in enumerate(scaled) if p < 1]\n    large = [i for i, p in enumerate(scaled) if p >= 1]\n    while small and large:\n        s, l = small.pop(), large.pop()\n        prob[s], alias[s] = scaled[s], l\n        scaled[l] -= 1 - scaled[s]\n        (small if scaled[l] < 1 else large).append(l)\n    for i in small + large:\n        prob[i] = 1.0\n    return prob, alias\ndef sample(prob, alias, rng=random):\n    i = rng.randrange(len(prob))\n    return i if rng.random() < prob[i] else alias[i]\np, a = build_alias([0.5, 0.3, 0.2])\ncounts = [0, 0, 0]\nfor _ in range(100000): counts[sample(p, a)] += 1\nprint([c / 100000 for c in counts])   # ≈ [0.5, 0.3, 0.2]\n```\nUse when the distribution is fixed and you draw many samples (negative sampling in Word2Vec, simulations). LLM decoding changes the distribution every token, so there a cumulative-sum or Gumbel-max trick is used instead.",
  "k": [
   "CDF + binary search: O(log n)",
   "Alias: O(n) setup, O(1) sample",
   "Columns with own prob + alias",
   "Good for fixed distributions",
   "LLM decoding uses CDF/Gumbel"
  ],
  "f": [
   "What is the Gumbel-max trick?",
   "Why doesn't the alias method help for LLM sampling?"
  ],
  "s": [
   "R1_DF_PSL_LIST"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "ds",
   "ops"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "How would you sort a 100-million-row CSV file that doesn't fit in memory?",
  "a": "**External merge sort**:\n1. **Split**: read the file in chunks that fit in memory (e.g., 5M rows), sort each chunk by the key, and write it to a temporary sorted file (\"run\").\n2. **K-way merge**: open all runs, use a **min-heap** holding the current row from each run, repeatedly pop the smallest, write it out, and push the next row from that run.\n```python\nimport csv, heapq, tempfile\ndef sort_big_csv(src, dst, key_col, chunk_rows=1_000_000):\n    runs = []\n    with open(src, newline=\"\") as f:\n        reader = csv.reader(f); header = next(reader)\n        k = header.index(key_col)\n        while True:\n            chunk = [row for _, row in zip(range(chunk_rows), reader)]\n            if not chunk: break\n            chunk.sort(key=lambda r: r[k])\n            tmp = tempfile.NamedTemporaryFile(\"w+\", newline=\"\", delete=False, suffix=\".csv\")\n            csv.writer(tmp).writerows(chunk); tmp.seek(0); runs.append(tmp)\n    readers = [csv.reader(r) for r in runs]\n    with open(dst, \"w\", newline=\"\") as out:\n        w = csv.writer(out); w.writerow(header)\n        w.writerows(heapq.merge(*readers, key=lambda r: r[k]))   # streaming k-way merge\n```\nNotes: convert keys to the right type (numbers vs strings); tune chunk size to RAM; if there are thousands of runs, merge in multiple passes; I/O is the bottleneck, so use fast disks and compression.\n**Practical alternatives**: Unix `sort` (already external), DuckDB/Polars streaming (`COPY (SELECT * FROM 'big.csv' ORDER BY key) TO 'out.csv'`), or Spark for distributed sorting.",
  "k": [
   "Sort chunks into runs",
   "Heap-based k-way merge",
   "Stream I/O, typed keys",
   "Multi-pass merges",
   "Unix sort / DuckDB / Spark"
  ],
  "f": [
   "What's the I/O complexity?",
   "How would you deduplicate while sorting?"
  ],
  "s": [
   "R1_GD_MPHASIS"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Find the longest palindromic substring.",
  "a": "**Expand around center** — every palindrome has a center (a character or a gap between two characters).\n```python\ndef longest_palindrome(s: str) -> str:\n    if len(s) < 2:\n        return s\n    start, best = 0, 1\n    def expand(l, r):\n        while l >= 0 and r < len(s) and s[l] == s[r]:\n            l -= 1; r += 1\n        return l + 1, r - l - 1          # start, length\n    for i in range(len(s)):\n        for l, r in ((i, i), (i, i + 1)):   # odd and even centers\n            st, ln = expand(l, r)\n            if ln > best:\n                start, best = st, ln\n    return s[start:start + best]\nprint(longest_palindrome(\"babad\"))   # \"bab\" (or \"aba\")\nprint(longest_palindrome(\"cbbd\"))    # \"bb\"\n```\nTime O(n²), space O(1). Mention alternatives: DP table O(n²) time and space; **Manacher's algorithm** O(n) for the interview \"can you do better?\" follow-up.",
  "k": [
   "Expand around 2n−1 centers",
   "Odd and even lengths",
   "O(n²) time, O(1) space",
   "DP alternative",
   "Manacher O(n)"
  ],
  "f": [
   "Count all palindromic substrings.",
   "Explain Manacher's idea."
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Reverse a singly linked list, and merge two sorted linked lists.",
  "a": "```python\nclass Node:\n    def __init__(self, val, nxt=None):\n        self.val, self.next = val, nxt\ndef reverse(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev\ndef merge_sorted(a, b):\n    dummy = tail = Node(0)\n    while a and b:\n        if a.val <= b.val:\n            tail.next, a = a, a.next\n        else:\n            tail.next, b = b, b.next\n        tail = tail.next\n    tail.next = a or b\n    return dummy.next\ndef build(xs):\n    head = None\n    for x in reversed(xs): head = Node(x, head)\n    return head\ndef to_list(h):\n    out = []\n    while h: out.append(h.val); h = h.next\n    return out\nprint(to_list(reverse(build([1, 2, 3]))))               # [3, 2, 1]\nprint(to_list(merge_sorted(build([1, 4]), build([2, 3, 5]))))   # [1, 2, 3, 4, 5]\n```\nBoth are O(n) time and O(1) extra space. Explain the pointer updates step by step; the dummy head avoids special-casing the first node. Recursive reversal is elegant but uses O(n) stack.",
  "k": [
   "Iterative reversal with prev pointer",
   "Dummy head for merging",
   "O(n) time, O(1) space",
   "Recursive version uses stack"
  ],
  "f": [
   "Reverse in groups of k.",
   "Merge k sorted lists."
  ],
  "s": [
   "R1_LC_IBM"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "mid"
  ],
  "q": "Find the maximum path sum (maximum-weight path) in a binary tree.",
  "a": "A path can start and end at any nodes. For each node compute the best **downward** gain it can offer its parent, while updating a global best for paths that bend through it.\n```python\nclass TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\ndef max_path_sum(root):\n    best = float(\"-inf\")\n    def gain(node):\n        nonlocal best\n        if not node:\n            return 0\n        left = max(gain(node.left), 0)      # drop negative branches\n        right = max(gain(node.right), 0)\n        best = max(best, node.val + left + right)   # path bending here\n        return node.val + max(left, right)          # extend upward on one side\n    gain(root)\n    return best\nroot = TreeNode(-10, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))\nprint(max_path_sum(root))   # 42 = 15 + 20 + 7\n```\nO(n) time, O(h) recursion stack. Edge cases: all-negative trees (answer is the largest single node — initializing `best` to −∞ handles it), very deep trees (use an iterative post-order to avoid recursion limits). Variant: root-to-leaf maximum path only returns `node.val + max(left, right)` without the bend.",
  "k": [
   "Post-order DFS",
   "Clamp negative gains to 0",
   "Global best through bend",
   "Return one-sided gain",
   "All-negative edge case"
  ],
  "f": [
   "Return the path itself, not just the sum.",
   "Do it iteratively."
  ],
  "s": [
   "R1_DF_GENPACT"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Your Python code does heavy string manipulation and is slow. How do you optimize it?",
  "a": "1. **Profile first** (`cProfile`, `line_profiler`, `py-spy`) to find the real hotspot.\n2. **Avoid repeated concatenation in loops**: `s += x` can create new strings repeatedly → collect parts in a list and `\"\".join(parts)`, or use `io.StringIO`.\n3. **Use built-in methods** (implemented in C): `str.translate` with `str.maketrans` for character replacement/removal, `str.replace`, `split`, `startswith`, instead of per-character Python loops.\n4. **Precompile regexes** (`re.compile`) and avoid regex when simple methods suffice; avoid catastrophic backtracking patterns.\n5. **Vectorize** over many strings: pandas `.str` methods, Polars string expressions, or batch tokenizers (Hugging Face fast tokenizers in Rust).\n6. **Avoid unnecessary copies**: slicing creates new strings; iterate with indices or `memoryview`/`bytes` for binary data.\n7. **Use sets/dicts for lookups** (e.g., stop-word membership) instead of lists.\n8. **Generators/streaming** for large files instead of reading everything.\n9. **Parallelize** CPU-bound processing across processes (`multiprocessing`, `concurrent.futures.ProcessPoolExecutor`) — the GIL limits threads.\n10. Last resort: Cython/Rust extension.\n```python\nimport string\ntable = str.maketrans(\"\", \"\", string.punctuation)\nclean = [t.translate(table).lower() for t in texts]   # much faster than char loops\n```",
  "k": [
   "Profile first",
   "join instead of += in loops",
   "translate/maketrans, built-ins",
   "Precompiled regex, sets for lookups",
   "Vectorize or multiprocess"
  ],
  "f": [
   "Why is str immutable and how does that affect performance?",
   "When would you use bytes instead of str?"
  ],
  "s": [
   "R1_DF_GENPACT"
  ]
 },
 {
  "t": "python",
  "d": "E",
  "r": [
   "ds",
   "genai"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Do these common pandas/NumPy tasks: group-by aggregates, merges, handling nulls, and vectorized column operations.",
  "a": "```python\nimport numpy as np\nimport pandas as pd\ndf = pd.DataFrame({\n    \"region\": [\"N\", \"S\", \"N\", \"E\", None],\n    \"sales\": [100, 250, np.nan, 80, 60],\n    \"units\": [10, 20, 5, 8, 6],\n})\n# 1. nulls\nprint(df.isna().sum())\ndf[\"region\"] = df[\"region\"].fillna(\"Unknown\")\ndf[\"sales\"] = df[\"sales\"].fillna(df.groupby(\"region\")[\"sales\"].transform(\"median\"))\n# 2. vectorized ops (no loops)\ndf[\"price\"] = np.where(df[\"units\"] > 0, df[\"sales\"] / df[\"units\"], np.nan)\ndf[\"band\"] = pd.cut(df[\"sales\"], bins=[0, 100, 200, np.inf], labels=[\"low\", \"mid\", \"high\"])\n# 3. group-by with named aggregations\nsummary = df.groupby(\"region\").agg(total_sales=(\"sales\", \"sum\"),\n                                   avg_price=(\"price\", \"mean\"),\n                                   n=(\"units\", \"size\")).reset_index()\n# 4. merge\ntargets = pd.DataFrame({\"region\": [\"N\", \"S\", \"E\"], \"target\": [300, 200, 100]})\nout = summary.merge(targets, on=\"region\", how=\"left\", validate=\"one_to_one\")\nout[\"achieved\"] = out[\"total_sales\"] / out[\"target\"]\n# 5. top-N per group\ntop = df.sort_values(\"sales\", ascending=False).groupby(\"region\").head(1)\nprint(out, top, sep=\"\\n\")\n```\nTips interviewers value: avoid `iterrows`/`apply` when a vectorized version exists, use `transform` to broadcast group stats back to rows, `validate=` in merges to catch duplicate keys, and `pivot_table` for cross-tabs.",
  "k": [
   "fillna with group transform",
   "np.where / pd.cut vectorization",
   "Named aggregations",
   "merge with validate",
   "Avoid iterrows"
  ],
  "f": [
   "Difference between transform and agg?",
   "How would you do this in Polars or SQL?"
  ],
  "s": [
   "R1_GD_SIGMOID_SDS",
   "R1_GD_CAP_GAE",
   "R1_GD_FRAC_DS"
  ]
 },
 {
  "t": "python",
  "d": "E",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Explain OOP concepts in Python — especially polymorphism — with an example from an AI project.",
  "a": "Four pillars:\n- **Encapsulation**: bundle data and methods; hide internals behind methods/properties.\n- **Abstraction**: expose a simple interface (`generate()`), hide complexity.\n- **Inheritance**: reuse and extend behaviour from a base class.\n- **Polymorphism**: the same call works on different types, each with its own implementation.\n```python\nfrom abc import ABC, abstractmethod\nclass LLMClient(ABC):\n    @abstractmethod\n    def generate(self, prompt: str) -> str: ...\nclass OpenAIClient(LLMClient):\n    def generate(self, prompt):\n        return f\"[openai] {prompt}\"\nclass LocalLlamaClient(LLMClient):\n    def generate(self, prompt):\n        return f\"[llama] {prompt}\"\ndef answer(client: LLMClient, q: str) -> str:\n    return client.generate(q)          # works for any client: polymorphism\nfor c in (OpenAIClient(), LocalLlamaClient()):\n    print(answer(c, \"Hello\"))\n```\nPython polymorphism forms: **method overriding** (above), **duck typing** (any object with `.generate()` works, no inheritance needed; `typing.Protocol` formalizes this), and **operator overloading** (`__add__`, `__len__`). Python has no method overloading by signature; use default args or `functools.singledispatch`.\nBenefit in GenAI apps: swap providers, retrievers or vector stores without touching business logic.",
  "k": [
   "Encapsulation, abstraction, inheritance, polymorphism",
   "ABC with abstractmethod",
   "Overriding vs duck typing",
   "Operator overloading",
   "Swap providers via common interface"
  ],
  "f": [
   "What is typing.Protocol?",
   "Composition vs inheritance — which do you prefer?"
  ],
  "s": [
   "R1_GD_CAP_GAE"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "r": [
   "genai",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What is the Dependency Inversion Principle (the D in SOLID)? Show it in a Python GenAI codebase.",
  "a": "**Dependency Inversion**: high-level modules shouldn't depend on low-level modules; both should depend on **abstractions**. Details (OpenAI SDK, Pinecone) depend on the interface, not the other way round.\n**Without DIP** — business logic hard-wired to a vendor:\n```python\nclass QAService:\n    def __init__(self):\n        self.db = PineconeClient(api_key=\"...\")   # tight coupling\n```\n**With DIP**:\n```python\nfrom typing import Protocol, List\nclass Retriever(Protocol):\n    def search(self, query: str, k: int) -> List[str]: ...\nclass LLM(Protocol):\n    def complete(self, prompt: str) -> str: ...\nclass QAService:\n    def __init__(self, retriever: Retriever, llm: LLM):   # injected abstractions\n        self.retriever, self.llm = retriever, llm\n    def ask(self, q: str) -> str:\n        ctx = \"\\n\".join(self.retriever.search(q, k=4))\n        return self.llm.complete(f\"Context:\\n{ctx}\\nQ: {q}\")\nclass FakeRetriever:\n    def search(self, query, k): return [\"Leave policy: 24 days\"]\nclass FakeLLM:\n    def complete(self, prompt): return \"24 days\"\nassert QAService(FakeRetriever(), FakeLLM()).ask(\"leave?\") == \"24 days\"   # easy testing\n```\nBenefits: swap FAISS ↔ Azure AI Search or OpenAI ↔ local Llama by configuration, unit-test without network calls, cleaner layering. Other SOLID letters: Single responsibility, Open/closed, Liskov substitution, Interface segregation.",
  "k": [
   "Depend on abstractions, not concretions",
   "Protocols/ABCs as interfaces",
   "Constructor injection",
   "Easy mocking in tests",
   "Swap vendors via config"
  ],
  "f": [
   "How is DIP different from dependency injection?",
   "Explain Liskov substitution with an example."
  ],
  "s": [
   "R1_GD_HEX2",
   "R1_DF_HEX"
  ]
 },
 {
  "t": "coding",
  "d": "H",
  "r": [
   "ds",
   "research"
  ],
  "x": [
   "mid"
  ],
  "q": "Implement Dijkstra's shortest path, and explain how A* differs.",
  "a": "```python\nimport heapq\ndef dijkstra(graph, src):\n    # graph: {node: [(neighbor, weight), ...]}, weights >= 0\n    dist = {src: 0}\n    prev = {}\n    pq = [(0, src)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist.get(u, float(\"inf\")):\n            continue                       # stale entry\n        for v, w in graph.get(u, []):\n            nd = d + w\n            if nd < dist.get(v, float(\"inf\")):\n                dist[v], prev[v] = nd, u\n                heapq.heappush(pq, (nd, v))\n    return dist, prev\ndef path(prev, target):\n    out = [target]\n    while out[-1] in prev:\n        out.append(prev[out[-1]])\n    return out[::-1]\ng = {\"A\": [(\"B\", 4), (\"C\", 1)], \"C\": [(\"B\", 2), (\"D\", 5)], \"B\": [(\"D\", 1)]}\ndist, prev = dijkstra(g, \"A\")\nprint(dist[\"D\"], path(prev, \"D\"))   # 4 ['A', 'C', 'B', 'D']\n```\nComplexity O((V + E) log V) with a binary heap. Requires **non-negative** weights (use Bellman-Ford otherwise).\n**A\\*** orders the queue by `g(n) + h(n)`: cost so far plus a **heuristic** estimate to the goal (e.g., straight-line distance on maps). With an **admissible** heuristic (never overestimates) it still finds the optimal path but explores far fewer nodes; Dijkstra is A* with h = 0. A* targets one goal; Dijkstra computes distances to all nodes.",
  "k": [
   "Min-heap priority queue",
   "Skip stale entries",
   "Non-negative weights",
   "O((V+E) log V)",
   "A* = g + admissible h"
  ],
  "f": [
   "Why does Dijkstra fail with negative edges?",
   "What makes a heuristic consistent?"
  ],
  "s": [
   "R1_DF_MCK"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "ds",
   "genai"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Explain SQL window functions and solve: top 3 products by revenue in each category, plus a running total per day.",
  "a": "Window functions compute values across a set of rows related to the current row **without collapsing** them like GROUP BY.\nSyntax: `fn() OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN ...)`.\nRanking: `ROW_NUMBER()` (unique), `RANK()` (gaps on ties), `DENSE_RANK()` (no gaps). Offsets: `LAG`, `LEAD`. Aggregates: `SUM/AVG/COUNT ... OVER`.\n```sql\n-- Top 3 products by revenue per category\nWITH rev AS (\n  SELECT category, product_id, SUM(qty * price) AS revenue\n  FROM sales\n  GROUP BY category, product_id\n), ranked AS (\n  SELECT *, DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk\n  FROM rev\n)\nSELECT category, product_id, revenue\nFROM ranked\nWHERE rnk <= 3;\n-- Running total of daily revenue and day-over-day change\nSELECT sale_date,\n       SUM(daily_rev) OVER (ORDER BY sale_date\n                            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total,\n       daily_rev - LAG(daily_rev) OVER (ORDER BY sale_date) AS dod_change,\n       AVG(daily_rev) OVER (ORDER BY sale_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma7\nFROM (SELECT sale_date, SUM(qty * price) AS daily_rev FROM sales GROUP BY sale_date) d;\n```\nYou can't filter on a window function in `WHERE` directly — wrap it in a CTE/subquery (or use `QUALIFY` in Snowflake/BigQuery/Databricks). Choose the ranking function deliberately based on how ties should behave.",
  "k": [
   "OVER with PARTITION BY/ORDER BY",
   "ROW_NUMBER vs RANK vs DENSE_RANK",
   "LAG/LEAD, running sums, moving averages",
   "Filter via CTE or QUALIFY",
   "Frame clauses"
  ],
  "f": [
   "Find the second highest salary per department.",
   "Difference between ROWS and RANGE frames?"
  ],
  "s": [
   "R1_DF_MCK",
   "R1_GD_BCG"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "ds",
   "genai"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "How do you remove duplicate rows from a SQL table while keeping one copy?",
  "a": "Identify duplicates by the business key, keep one row (e.g., lowest id or latest timestamp), delete the rest.\n```sql\n-- Preview duplicates\nSELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1;\n-- Delete all but the most recent row per email (PostgreSQL / SQL Server style)\nWITH ranked AS (\n  SELECT id,\n         ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC) AS rn\n  FROM customers\n)\nDELETE FROM customers WHERE id IN (SELECT id FROM ranked WHERE rn > 1);\n-- MySQL alternative with a self-join\nDELETE c1 FROM customers c1\nJOIN customers c2 ON c1.email = c2.email AND c1.id < c2.id;\n-- Just reading distinct rows (no delete)\nSELECT DISTINCT email, name FROM customers;\n```\nGood practice: run the SELECT first, take a backup or do it in a transaction, then add a **UNIQUE constraint/index** on the key so duplicates can't come back; for very large tables, create a deduplicated copy (`CREATE TABLE new AS SELECT ... WHERE rn = 1`) and swap instead of a huge DELETE.",
  "k": [
   "ROW_NUMBER partitioned by key",
   "Keep rn = 1, delete rest",
   "Self-join alternative",
   "Preview, transaction, backup",
   "Add UNIQUE constraint afterwards"
  ],
  "f": [
   "How do you dedupe when there is no id column?",
   "Why might a huge DELETE be slow?"
  ],
  "s": [
   "R1_TARO_DEL"
  ]
 },
 {
  "t": "coding",
  "d": "E",
  "r": [
   "ds",
   "genai",
   "ops"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "What is the difference between DELETE, TRUNCATE and DROP in SQL?",
  "a": "- **DELETE**: DML. Removes rows matching an optional `WHERE`; logs each row; fires triggers; can be rolled back in a transaction; keeps table structure and identity counter (usually); slower for large tables.\n- **TRUNCATE**: DDL (in most databases). Removes **all** rows quickly by deallocating data pages; minimal logging; no `WHERE`; usually doesn't fire row triggers; resets identity/auto-increment; may fail if foreign keys reference the table; rollback support varies (possible in PostgreSQL and SQL Server inside a transaction, implicit commit in MySQL/Oracle).\n- **DROP**: DDL. Removes the table **structure** and data, plus its indexes, constraints and permissions.\n```sql\nDELETE FROM chat_logs WHERE created_at < '2024-01-01';  -- selective cleanup\nTRUNCATE TABLE staging_embeddings;                       -- reset a staging table fast\nDROP TABLE temp_results;                                 -- remove entirely\n```\nIn data pipelines: TRUNCATE + reload for full-refresh staging tables; DELETE for retention policies (in batches to avoid long locks); DROP for temporary tables.",
  "k": [
   "DELETE: row-wise, WHERE, triggers, rollback",
   "TRUNCATE: all rows, fast, resets identity",
   "DROP: removes structure",
   "Rollback behaviour varies by DB",
   "Batch large deletes"
  ],
  "f": [
   "How would you delete 500M old rows without locking the table?",
   "Does TRUNCATE fire triggers?"
  ],
  "s": [
   "R1_GD_INFY_PY"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "ds",
   "ops",
   "genai"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What are database indexes, how do they work, and when can they hurt?",
  "a": "An **index** is an auxiliary data structure that lets the database find rows without scanning the whole table.\n- **B-tree** (default): sorted, balanced tree — supports equality, range (`BETWEEN`, `<`), `ORDER BY` and prefix `LIKE 'abc%'`. Lookup O(log n).\n- **Hash**: equality only.\n- **Composite indexes** follow the **left-most prefix** rule: an index on `(customer_id, created_at)` helps `WHERE customer_id = ?` and `WHERE customer_id = ? AND created_at > ?`, not `WHERE created_at > ?` alone.\n- **Covering index**: contains all columns a query needs (index-only scan).\n- **Clustered vs non-clustered**: clustered determines physical row order (one per table in SQL Server/InnoDB primary key).\n- Specialized: GIN for full-text/JSONB, and **vector indexes** (HNSW/IVFFlat in pgvector) for similarity search.\n**When indexes hurt**\n- Slower `INSERT/UPDATE/DELETE` (each index must be updated) and extra storage.\n- Low-selectivity columns (e.g., gender) rarely help.\n- Functions on columns (`WHERE LOWER(email) = ...`) skip the index unless you create an expression index.\n- Too many unused indexes.\nCheck with `EXPLAIN ANALYZE` and index only for real query patterns.",
  "k": [
   "B-tree for equality and ranges",
   "Composite left-most prefix",
   "Covering and clustered indexes",
   "Write cost and storage",
   "EXPLAIN ANALYZE; vector indexes too"
  ],
  "f": [
   "Why doesn't LIKE '%abc' use a B-tree index?",
   "How does pgvector's HNSW index differ?"
  ],
  "s": [
   "R1_GD_INFY_PY"
  ]
 },
 {
  "t": "coding",
  "d": "M",
  "r": [
   "ds",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "How do you optimize a slow SQL query?",
  "a": "1. **Measure**: run `EXPLAIN` / `EXPLAIN ANALYZE` to see the plan — look for full table scans, huge row estimates vs actuals, expensive sorts, nested-loop joins over big tables.\n2. **Filter early and select less**: avoid `SELECT *`; push filters into subqueries/CTEs; filter before joins.\n3. **Indexes** on columns used in `WHERE`, `JOIN` and `ORDER BY`, respecting composite-key order; covering indexes for hot queries.\n4. **Sargable predicates**: avoid wrapping indexed columns in functions or casts (`WHERE DATE(created_at) = ...` → use a range), avoid leading-wildcard `LIKE`.\n5. **Joins**: join on indexed keys with matching types; replace correlated subqueries with joins or window functions; use `EXISTS` instead of `IN` for large subqueries.\n6. **Aggregations**: pre-aggregate in materialized views/summary tables; use approximate functions (`APPROX_COUNT_DISTINCT`) on huge data.\n7. **Partitioning/clustering** large tables by date or key (BigQuery/Snowflake/Delta) so queries prune partitions.\n8. **Statistics**: keep table stats updated (`ANALYZE`).\n9. **Avoid N+1 queries** from application code; batch.\n10. Re-measure after each change.",
  "k": [
   "EXPLAIN ANALYZE first",
   "Filter early, avoid SELECT *",
   "Right indexes, sargable predicates",
   "Rewrite correlated subqueries",
   "Partitioning, materialized views, stats"
  ],
  "f": [
   "What is a sargable predicate?",
   "EXISTS vs IN — which is faster and why?"
  ],
  "s": [
   "R1_GD_MUSIGMA"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds",
   "mle"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Why do you want to work in Generative AI?",
  "a": "Structure: **spark → proof → direction**, and tie it to the company.\nExample answer:\n\"I got into GenAI when I built a small RAG chatbot over my college's academic regulations — students kept asking the same questions, and seeing a model answer accurately with citations showed me how much repetitive knowledge work this technology can remove. Since then I've gone deeper: I built a document-extraction pipeline with an open-source model, learned to evaluate it properly, and found I enjoy the engineering problems — retrieval quality, evaluation, latency and cost — as much as the models themselves.\nWhat excites me about doing this at a services/analytics firm is the variety: banking, retail, healthcare clients each bring different data and constraints, and I want to learn how to take GenAI from proof-of-concept to production responsibly. Your [named practice/platform] is doing exactly that, which is why I applied.\"\nTips:\n- Show **evidence** (projects, courses, results), not just \"it's the future.\"\n- Mention responsible use (accuracy, privacy) — clients care.\n- Keep it to about 1 minute.",
  "k": [
   "Personal spark",
   "Concrete projects as proof",
   "Interest in engineering problems",
   "Link to the company's work",
   "Mention responsible AI"
  ],
  "f": [
   "Which GenAI trend are you following closely?",
   "What would you build first here?"
  ],
  "s": [
   "R1_GD_EXL"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "How do you see AI solving real-world problems, and where do you see your career in AI going?",
  "a": "Give **specific examples**, then a credible career path.\n**Real-world impact (pick 2–3 you can discuss in depth)**\n- **Healthcare**: AI-assisted screening (e.g., diabetic retinopathy from retinal images) where specialists are scarce; clinical-note summarization saving doctors' time.\n- **Agriculture**: crop-disease detection from phone photos, weather-aware advisories in local languages.\n- **Financial inclusion**: alternative credit scoring, fraud detection on UPI-scale payments.\n- **Public services and education**: multilingual voice assistants for government schemes, personalized tutoring.\n- **Enterprise**: support automation, document processing, code assistants.\nAdd nuance: impact depends on data quality, last-mile deployment, trust and regulation; AI augments people more often than it replaces them.\n**Career direction (example)**\n\"In the next 2–3 years I want to become strong at taking GenAI systems to production — RAG, agents, evaluation and MLOps on cloud — and own modules end to end. Longer term I see myself as a solution architect/tech lead who can translate client problems into reliable AI systems and mentor others.\"\nKeep ambitions aligned with the role on offer.",
  "k": [
   "Concrete domain examples",
   "Acknowledge limits: data, trust, regulation",
   "Augmentation framing",
   "2–3 year skill goals",
   "Long-term role aligned to job"
  ],
  "f": [
   "Which of these would you build first and why?",
   "What skills are you building right now?"
  ],
  "s": [
   "R1_IQ_WIPRO"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds",
   "mle"
  ],
  "x": [
   "fresher",
   "jr",
   "mid"
  ],
  "q": "How do you handle high-pressure situations and tight deadlines? Give an example.",
  "a": "Use **STAR** and show a method, not just \"I work hard.\"\nExample:\n- **Situation**: Two days before a client demo of a RAG assistant, the client added 300 new scanned PDFs and the answers on them were poor.\n- **Task**: I owned the ingestion pipeline and had to fix quality without slipping the demo.\n- **Action**: I triaged first — measured retrieval on 30 sample questions and found the scans had no text layer. I told my lead immediately with two options (OCR all documents vs OCR only the top-priority 80 used in the demo script). We chose the second, I parallelized OCR with Azure Document Intelligence, re-indexed, and re-ran the eval set. I kept a short status update going twice a day so nobody was surprised.\n- **Result**: Retrieval recall on the new docs went from ~40% to ~85%, the demo went smoothly, and the remaining documents were processed the following week. We also added a \"no text layer\" check to ingestion so it wouldn't recur.\nPrinciples to state: break the problem down, prioritize by impact, communicate early with options, protect quality with quick tests, and do a short retrospective afterwards.",
  "k": [
   "STAR structure",
   "Triage and prioritize",
   "Communicate early with options",
   "Quick measurable checks",
   "Prevent recurrence"
  ],
  "f": [
   "What would you have done if the demo couldn't be met?",
   "How do you avoid burnout in crunch periods?"
  ],
  "s": [
   "R1_IQ_TECHM",
   "R1_GD_TECHM"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds",
   "ops"
  ],
  "x": [
   "fresher",
   "jr",
   "mid"
  ],
  "q": "How do you use Generative AI in your day-to-day work?",
  "a": "Interviewers want **concrete, responsible** usage. Example:\n- **Coding**: an AI assistant (GitHub Copilot/Cursor/Claude Code) for boilerplate, tests and refactors; I review every suggestion, run tests, and never paste secrets or client code into tools not approved by the company.\n- **Learning**: asking an LLM to explain an unfamiliar library or paper, then verifying in official docs.\n- **Debugging**: pasting a stack trace with minimal context to get hypotheses, then confirming them myself.\n- **Documentation**: drafting README files, docstrings, design-doc outlines and meeting summaries, then editing for accuracy.\n- **Data work**: generating SQL/pandas snippets, synthetic test data, regex patterns.\n- **Productivity**: summarizing long threads, drafting emails.\n- **Building with it**: prototypes using APIs to test an idea quickly before committing to it.\nClose with guardrails: \"I treat outputs as drafts, verify facts and code, follow the client's data policy, and track where it actually saves time — for me it's mostly tests, docs and first drafts.\"",
  "k": [
   "Specific tools and tasks",
   "Verify outputs; tests",
   "Respect data/confidentiality policies",
   "Drafts, not final answers",
   "Measured productivity gains"
  ],
  "f": [
   "Where has AI given you a wrong answer?",
   "How would you roll out an AI coding assistant to a team?"
  ],
  "s": [
   "R1_GD_COFORGE"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "In an onsite–offshore delivery model, the client changes the scope mid-project. How do you handle it?",
  "a": "1. **Clarify the change**: understand the business reason, exact new requirements and urgency; write it down and confirm with the client.\n2. **Impact analysis** with the offshore team: effort, timeline, cost, risks (e.g., a new data source needs security approval; a new language needs a different embedding model), and what existing work is affected.\n3. **Present options**, not just \"no\": (a) add to the current release with a revised date, (b) swap out lower-priority items to keep the date, (c) deliver as a phase-2 change request.\n4. **Formal change control**: get written approval via the change-request process; update the SOW/backlog, estimates and acceptance criteria.\n5. **Communicate across time zones**: update the offshore team with a clear brief, overlap-hour handoffs, updated sprint plan; keep a decision log so nobody works on outdated requirements.\n6. **Protect quality**: update the eval/test plan for the new scope.\n7. **Track and report**: show progress and risk status in the regular steering meeting.\nFor GenAI projects specifically, expectation management matters — scope changes often come from early demos, so set clear success criteria per phase.",
  "k": [
   "Clarify and document",
   "Impact analysis with offshore team",
   "Offer options with trade-offs",
   "Formal change request",
   "Clear handoffs and decision log"
  ],
  "f": [
   "How do you say no to a client politely?",
   "How do you keep offshore and onsite teams aligned?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "behavioral",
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
  "q": "Tell me about a time an LLM application hallucinated in production. How did you detect and fix it?",
  "a": "STAR example:\n- **Situation**: Our HR-policy assistant told an employee they were eligible for a benefit that only applied to a different location.\n- **Task**: As the developer owning the RAG pipeline, I had to find the cause and stop it recurring.\n- **Action**:\n1. Reproduced it from the trace logs (query, retrieved chunks, prompt, response).\n2. Root cause: two near-identical policy documents for different locations; retrieval returned the wrong one, and the prompt didn't force the model to state which policy it used.\n3. Fixes: added location metadata and filtered retrieval by the employee's profile; made the prompt require citations and say \"I'm not sure\" when context is missing or conflicting; added a groundedness check (LLM judge comparing the answer to the context) that blocks low-scoring answers and routes them to HR.\n4. Added 40 location-specific questions to the regression eval set run on every change.\n5. Communicated transparently with HR and corrected the employee's answer.\n- **Result**: Location errors dropped to zero in the following eval cycles, groundedness score rose, and the escalation rate stayed below 5%.\nLesson: most \"hallucinations\" in RAG are retrieval or data problems — fix the pipeline, not just the prompt.",
  "k": [
   "Reproduce from traces",
   "Root cause often retrieval/data",
   "Metadata filters, citation prompts",
   "Groundedness check + escalation",
   "Add to regression evals"
  ],
  "f": [
   "How do you monitor hallucinations continuously?",
   "What would you tell the affected user?"
  ],
  "s": [
   "R1_DF_TCS"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "fresher",
   "jr"
  ],
  "q": "Are you willing to relocate and work in rotational shifts? How would you manage it?",
  "a": "Answer honestly, positively and with specifics — this is a screening question.\nIf yes: \"Yes, I'm open to relocating to any of your delivery centres. For shifts, I understand client time zones (US/UK) require overlap. I've managed it before during my internship/project when we had evening calls with a European client — I planned my day around it, kept a consistent sleep schedule, and made sure handovers were documented so the next shift could continue smoothly.\"\nIf you have constraints, state them clearly and offer flexibility: \"I prefer Bengaluru or Pune because of family commitments, but I can relocate for the first project if required, and I'm comfortable with shift work.\"\nGood points to mention:\n- Understanding why shifts exist (client overlap, production support).\n- Practical habits: routine, health, clear handover notes, using ticketing tools.\n- Asking reasonable questions: how often shifts rotate, allowances, transport.\nDon't say yes if you truly can't — a mismatch now becomes a problem later.",
  "k": [
   "Honest, specific answer",
   "Show understanding of client overlap",
   "Practical habits for shifts",
   "State constraints with flexibility",
   "Ask about rotation and support"
  ],
  "f": [
   "Which locations do you prefer and why?",
   "How would you hand over work across shifts?"
  ],
  "s": [
   "R1_IQ_CTS"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "ds",
   "mle"
  ],
  "x": [
   "fresher",
   "jr",
   "mid"
  ],
  "q": "Where do you see yourself in five years?",
  "a": "Show ambition that fits the company, plus a learning plan.\nExample (early career):\n\"In five years I want to be a senior AI engineer or tech lead who can own a GenAI solution end to end — from understanding the client's problem, to designing the architecture, to deploying and monitoring it. In the next two years I'll focus on strong fundamentals: production RAG and agents, evaluation, cloud (Azure/AWS) and MLOps, and earning a relevant certification. After that, I'd like to lead small teams and mentor juniors. I'm applying here because your projects across industries and your AI practice give me that path.\"\nFor experienced candidates: talk about moving into architecture, practice leadership or a domain specialization (e.g., GenAI in BFSI), and about influencing how the organization adopts AI responsibly.\nAvoid: \"in your chair,\" \"starting my own company next year,\" or vague answers. Keep it about 45–60 seconds.",
  "k": [
   "Role goal aligned to company",
   "Concrete skills plan",
   "Leadership/mentoring",
   "Why this company enables it",
   "Avoid red-flag answers"
  ],
  "f": [
   "What have you done in the last year toward this?",
   "Which certification are you targeting?"
  ],
  "s": [
   "R1_GD_IBM"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "ds",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Describe a challenge you faced while working with a client and how you handled it.",
  "a": "STAR example (analytics/GenAI context):\n- **Situation**: A retail client wanted a demand-forecasting model with 95% accuracy at SKU-store-day level in six weeks; their sales data had gaps and promotions weren't recorded.\n- **Task**: I was the data scientist responsible for the model and for managing expectations with the client's category managers.\n- **Action**: I ran a quick data audit and showed them, with charts, where data was missing and how that limited achievable accuracy. I proposed a phased plan: week-level forecasts at category-store level first (where data supported ~90% accuracy), while their team started logging promotions. I set up a weekly review where their planners compared our forecasts with their own, and I incorporated their feedback on festival seasonality as features.\n- **Result**: Phase 1 beat their manual forecasts by 18% WAPE improvement, which built trust; with promotion data from phase 2 we moved to SKU level. The client extended the engagement.\nLessons to state: diagnose with data, make constraints visible early, offer options instead of refusing, involve the client's experts, and win trust with a quick visible success.",
  "k": [
   "STAR with measurable result",
   "Data-backed expectation setting",
   "Phased options",
   "Involve client SMEs",
   "Build trust early"
  ],
  "f": [
   "How did you handle a stakeholder who disagreed?",
   "What would you do differently?"
  ],
  "s": [
   "R1_GD_MUSIGMA"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "ds",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Tell me about a time you pushed back on a stakeholder's request.",
  "a": "STAR example:\n- **Situation**: A business head wanted our GenAI assistant to auto-send responses to customer complaints, launching in two weeks.\n- **Task**: As tech lead, I believed fully automatic sending was too risky: our eval showed 8% of drafts had factual or tone issues.\n- **Action**: I didn't just say no. I shared the eval results with concrete examples of bad drafts and their potential cost (wrong refund promises, regulatory complaints). I proposed an alternative with the same goal — faster responses: launch as **agent-assist** (drafts reviewed by staff with one-click send), measure edit rates, and auto-send only categories where edit rate fell below 2% for a month. I wrote it up as a one-page decision memo with timeline and KPIs.\n- **Result**: The stakeholder agreed. Handle time dropped 35% in the first month, and two low-risk categories moved to auto-send in the second month with no incidents.\nKey behaviours to highlight: disagree with data, focus on shared goals, offer a path forward, document the decision, and stay committed once a decision is made (disagree and commit).",
  "k": [
   "Disagree with evidence",
   "Anchor on shared goal",
   "Offer an alternative path",
   "Document decisions",
   "Disagree and commit"
  ],
  "f": [
   "What if they had overruled you?",
   "How do you push back on a senior leader?"
  ],
  "s": [
   "R1_DF_MCK"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "ds"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Tell me about a time you had to pivot a project because of data limitations.",
  "a": "STAR example:\n- **Situation**: We planned to fine-tune a model to classify insurance claim documents into 40 categories, but after labeling started we found only ~2,000 labeled examples, heavily skewed — 12 categories had fewer than 20 examples each.\n- **Task**: I needed to deliver a working classifier on the original timeline.\n- **Action**: I evaluated alternatives quickly on a held-out set: (1) zero/few-shot LLM classification with category descriptions, (2) embeddings + logistic regression, (3) fine-tuning a small model on the frequent classes. I pivoted to a **hybrid**: embeddings classifier for the 28 frequent categories (fast and cheap), LLM few-shot with retrieved similar examples for rare categories, and a confidence threshold that sends uncertain cases to human reviewers — whose labels feed back into training.\n- **Result**: Macro-F1 of 0.86 versus 0.71 for the original fine-tuning plan on the same data; we shipped on time and the human-review share dropped from 25% to 10% over three months as labels accumulated.\nLesson: check data sufficiency early, compare options on a held-out set, and design for the data you actually have.",
  "k": [
   "Discover limitation early",
   "Quickly benchmark alternatives",
   "Hybrid design for rare classes",
   "Human-in-the-loop feedback",
   "Quantified outcome"
  ],
  "f": [
   "How did you communicate the pivot to stakeholders?",
   "How did you choose the confidence threshold?"
  ],
  "s": [
   "R1_DF_GENPACT"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "ds",
   "mle"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "Walk me through a project you've done that does not use Generative AI.",
  "a": "Interviewers ask this to test core ML/data fundamentals. Prepare one classical project and explain it end to end:\n1. **Problem and metric**: \"Predict customer churn for a telecom client; optimize recall at a fixed precision because retention offers were cheap relative to churn losses.\"\n2. **Data**: sources, size, time window, label definition (no activity for 60 days), leakage traps you avoided (features computed only from data before the prediction date).\n3. **Features**: usage trends, recharge patterns, complaint counts, tenure; how you handled missing values and categorical encoding.\n4. **Modeling**: baseline logistic regression, then LightGBM; handled imbalance with class weights; time-based validation split; tuned with Optuna.\n5. **Evaluation**: AUC, precision–recall curve, lift in the top decile; SHAP for drivers.\n6. **Deployment**: weekly batch scoring into the CRM; monitoring of drift.\n7. **Impact**: \"Campaign on the top 10% risk segment reduced churn by X%.\"\n8. **What you'd improve**.\nShow you can reason without an LLM and know when a classical model is the better tool.",
  "k": [
   "Problem and metric choice",
   "Label definition and leakage",
   "Feature engineering",
   "Baseline → GBM, time-based validation",
   "Deployment and impact"
  ],
  "f": [
   "Why LightGBM over a neural net here?",
   "How did you choose the decision threshold?"
  ],
  "s": [
   "R1_GD_SIGMOID_SDS"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "r": [
   "genai",
   "mle",
   "ops"
  ],
  "x": [
   "jr",
   "mid"
  ],
  "q": "What is your current tech stack, and why did you choose those tools?",
  "a": "Answer with a layered stack and a **reason** for each choice — interviewers probe the \"why\".\nExample:\n- **Language/APIs**: Python 3.11, FastAPI (async, Pydantic validation, auto OpenAPI docs).\n- **LLMs**: Azure OpenAI GPT-4o-mini for most calls (data stays in the client's Azure tenant, cheap), GPT-4o for complex reasoning; an open model (Llama/Qwen via vLLM) for an on-prem use case with strict data rules.\n- **Orchestration**: LangGraph for agent workflows (explicit state, retries, human-in-the-loop) and plain Python for simple RAG (less abstraction to debug).\n- **Retrieval**: Azure AI Search (hybrid + semantic ranker, security trimming) or pgvector when the client already runs Postgres.\n- **Embeddings**: text-embedding-3-small; bge-m3 for multilingual.\n- **Evaluation/observability**: RAGAS + custom LLM-judge evals in CI; Langfuse/LangSmith tracing.\n- **Data/ops**: Docker, GitHub Actions, AKS/Container Apps, Redis for caching and session memory, Terraform.\nClose with trade-offs you'd revisit (\"we'd consider a dedicated vector DB beyond 50M vectors\"). Never list tools you can't discuss in depth.",
  "k": [
   "Layered stack",
   "Reason per tool",
   "Trade-offs acknowledged",
   "Only tools you know deeply",
   "Link to client constraints"
  ],
  "f": [
   "Why LangGraph instead of plain LangChain chains?",
   "What would you change at 10x scale?"
  ],
  "s": [
   "R1_GD_CAP_GAE"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "What are the biggest problems businesses face when implementing Generative AI, and how would you address them?",
  "a": "1. **Unclear use cases and ROI** — PoCs without business owners. → Start from a measurable process pain, define KPIs and a baseline, prioritize by value × feasibility.\n2. **Data readiness** — documents scattered, outdated, unstructured, poorly permissioned. → Data inventory, cleanup, ownership, metadata and ACL-aware ingestion.\n3. **Accuracy and hallucinations** — trust collapses after a few wrong answers. → RAG with citations, evaluation sets, guardrails, human-in-the-loop for high-stakes outputs.\n4. **Security, privacy and compliance** — PII, confidential data, DPDP/GDPR, sector regulation. → Private deployments, data masking, access control, audit logs, vendor due diligence.\n5. **Cost and latency at scale** — PoC costs explode in production. → Model routing, caching, token budgets, monitoring spend per use case.\n6. **PoC-to-production gap** — no MLOps/LLMOps, no monitoring. → Platform approach: shared gateway, prompt/version management, eval pipelines, observability.\n7. **Skills and change management** — users don't adopt or fear replacement. → Training, co-design with users, communicate augmentation.\n8. **Governance and responsible AI** — no policy on acceptable use. → AI governance board, risk tiers, model cards.\n9. **Vendor lock-in and fast-changing models** → abstraction layers and portable evals.",
  "k": [
   "Use case/ROI clarity",
   "Data readiness",
   "Accuracy and trust",
   "Security/compliance and cost",
   "PoC-to-production, adoption, governance"
  ],
  "f": [
   "Which of these is hardest in your experience?",
   "How do you prioritize use cases?"
  ],
  "s": [
   "R1_GD_CTS"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "r": [
   "genai",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "What enterprise use cases would you suggest for GenAI chatbots and NLP, and how would you prioritize them?",
  "a": "**Common high-value use cases**\n- **Customer support**: self-service chatbots over FAQs/policies, agent-assist (suggested replies, summarization of calls), ticket triage and routing.\n- **Employee knowledge assistants**: HR/IT policy Q&A, onboarding, SOP search across SharePoint/Confluence.\n- **Document processing**: invoice/contract extraction, KYC document checks, claims summarization.\n- **Sales and marketing**: proposal/RFP drafting from past responses, personalized content with brand guardrails.\n- **Software engineering**: code assistants, test generation, legacy code explanation and migration.\n- **Analytics**: natural-language-to-SQL over data warehouses, report narratives.\n- **Compliance and risk**: policy-gap analysis, regulatory change summarization.\n- **Voice and multilingual** services for Indian-language customers.\n**Prioritization**: score each on business value (volume × time saved/revenue), feasibility (data availability, integration effort), risk (customer-facing? regulated?), and time to value. Start with **internal, low-risk, high-volume** use cases (employee assistant, agent-assist) to build trust and platform capabilities, then move to customer-facing ones with stronger guardrails.",
  "k": [
   "Support, knowledge, documents, sales, code, analytics",
   "Value × feasibility × risk scoring",
   "Start internal and low-risk",
   "Build reusable platform",
   "Then customer-facing with guardrails"
  ],
  "f": [
   "How would you measure success of an agent-assist tool?",
   "Which use case would you avoid and why?"
  ],
  "s": [
   "R1_GD_TECHM_ARCH"
  ]
 },
 {
  "t": "behavioral",
  "d": "H",
  "r": [
   "genai",
   "arch",
   "ds"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Case: a client has years of operational data but doesn't know how to benefit from it. How would you approach this and where could GenAI help?",
  "a": "Use a consulting structure: **understand → find value → prove → scale**.\n1. **Understand the business**: objectives, KPIs, pain points; interview functional heads (operations, sales, finance, customer service).\n2. **Data discovery**: catalogue sources (ERP, CRM, logs, documents), quality, granularity, history, ownership and access constraints.\n3. **Generate use-case hypotheses** tied to value levers:\n- Revenue: churn prediction, cross-sell recommendations, pricing.\n- Cost: demand forecasting/inventory, predictive maintenance, process mining for bottlenecks.\n- Risk: fraud/anomaly detection.\n- **GenAI-specific**: natural-language analytics (\"ask your data\" via text-to-SQL), knowledge assistants over SOPs and reports, summarizing customer feedback at scale, automating document-heavy workflows.\n4. **Prioritize** with a value-vs-feasibility matrix; size value with quick estimates (e.g., 2% inventory reduction × inventory value).\n5. **Pilot** 1–2 quick wins in 8–12 weeks with clear success metrics and a control group.\n6. **Build foundations** in parallel: data platform, governance, MLOps/LLMOps, skills.\n7. **Scale** what works, retire what doesn't; build a roadmap.\nIn the interview, state assumptions, quantify, and summarize the recommendation at the end.",
  "k": [
   "Business objectives first",
   "Data discovery",
   "Use-case hypotheses by value lever",
   "Value vs feasibility prioritization",
   "Pilot with metrics, then scale"
  ],
  "f": [
   "How would you size the value of one use case?",
   "What if data quality is too poor?"
  ],
  "s": [
   "R1_GD_BCG"
  ]
 },
 {
  "t": "behavioral",
  "d": "H",
  "r": [
   "genai",
   "arch"
  ],
  "x": [
   "mid",
   "sr"
  ],
  "q": "Case: build an AI application for a client using open-source LLM endpoints. Walk through your approach.",
  "a": "1. **Clarify requirements**: use case, users, volumes, latency/SLA, languages, data sensitivity (why open-source — cost, data residency, customization?), budget, success metrics.\n2. **Model selection**: shortlist open models (Llama, Qwen, Mistral, Gemma) by license (commercial use), size vs hardware, context length, language support; benchmark on a task-specific eval set.\n3. **Serving**: self-host with vLLM/TGI/SGLang (OpenAI-compatible endpoints) on GPUs in the client's cloud/on-prem, or managed endpoints (Bedrock, Azure AI Foundry, Hugging Face Inference Endpoints). Use quantization (AWQ/GPTQ/FP8) to fit hardware; continuous batching for throughput.\n4. **Application architecture**: API layer (FastAPI), RAG (embedding model + vector DB) if knowledge-grounded, LangGraph if multi-step, caching, auth.\n5. **Customization**: prompt engineering first; LoRA fine-tuning if format/domain behaviour falls short.\n6. **Safety**: guardrail models (Llama Guard), PII masking, prompt-injection defences, output validation.\n7. **Evaluation and observability**: offline eval set, LLM-judge, tracing, latency/cost dashboards.\n8. **Deployment**: containers on Kubernetes with GPU autoscaling, canary releases, model versioning.\n9. **Cost model**: GPU hours vs API pricing at expected volume; break-even analysis.\nPresent a phased plan: PoC → pilot → production.",
  "k": [
   "Clarify why open-source and constraints",
   "License-aware model shortlist + eval",
   "vLLM/TGI serving, quantization",
   "RAG/agents, LoRA if needed",
   "Guardrails, eval, cost break-even"
  ],
  "f": [
   "How do you size GPUs for expected traffic?",
   "When would you switch to a hosted API instead?"
  ],
  "s": [
   "R1_GD_PS"
  ]
 },
 {
  "t": "behavioral",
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
  "q": "How would you scope and estimate a GenAI proof-of-concept for a client?",
  "a": "1. **Define the problem and success criteria** with the client: one workflow, target users, measurable goal (e.g., \"answer 70% of HR queries correctly with citations; reduce response time from 2 days to minutes\").\n2. **Scope boundaries**: in-scope documents/data sources, languages, channels (web/Teams), integrations; explicitly list what's out of scope (SSO, production scale, multi-region).\n3. **Data assessment**: availability, volume, formats (scanned PDFs add OCR effort), access approvals — usually the biggest schedule risk.\n4. **Architecture sketch**: model/provider, retrieval approach, hosting, security constraints.\n5. **Work breakdown and estimate** (example 6–8 weeks, 3–4 people):\n- Week 1: discovery, eval-question set with SMEs, environment setup.\n- Weeks 2–4: ingestion pipeline, RAG baseline, UI.\n- Weeks 5–6: iterate on quality using the eval set, guardrails, demo.\n- Weeks 7–8: user pilot, findings, production roadmap and cost estimate.\nUse bottom-up estimates per task plus 20–30% contingency for data/access issues.\n6. **Costs**: team effort, cloud and LLM usage (tokens × queries), licenses.\n7. **Risks and assumptions** documented (client SME availability, data access dates).\n8. **Exit criteria and next steps**: go/no-go metrics for moving to production.",
  "k": [
   "Narrow use case with measurable criteria",
   "Explicit in/out of scope",
   "Data access as main risk",
   "Week-wise plan with contingency",
   "Costs, risks, go/no-go"
  ],
  "f": [
   "What if the client keeps adding scope during the PoC?",
   "How do you estimate LLM running costs?"
  ],
  "s": [
   "R1_GD_SIGMOID_DS"
  ]
 }
]);
