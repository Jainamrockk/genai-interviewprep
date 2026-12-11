window.SYSDESIGN = window.SYSDESIGN || []; window.SYSDESIGN.push(...
[
{
"title": "Design a token-generation service handling ~100k requests per second (reported at Anthropic)",
"src": [
"R2_YALE_ANTH",
"R2_ACED_ANTH_CO"
],
"x": [
"sr"
],
"reqs": [
"Streaming text generation for many customers and several model sizes",
"~100k requests/s at peak; p99 time-to-first-token and inter-token latency SLOs",
"Per-customer rate limits and priorities",
"High GPU utilisation to control cost"
],
"arch": [
"Edge gateway: auth, quotas, validation, SSE/gRPC streaming",
"Router: picks a replica by queue depth, free KV-cache memory and prefix affinity (same system prompt → same replica)",
"Model servers: continuous batching, paged KV cache, chunked prefill, speculative decoding, tensor parallelism within a node",
"Optional prefill/decode disaggregation into separate GPU pools",
"Autoscaler on token throughput and queue latency with warm, pre-loaded replicas"
],
"deep": [
"Back-of-envelope: requests × output tokens ÷ tokens/s per replica → number of replicas and GPUs",
"Prefix-affinity routing vs hotspots: consistent hashing with load caps",
"Load shedding and priority lanes under overload (429 + Retry-After for low priority)",
"Retrying only requests that failed before streaming started"
],
"metrics": [
"TTFT and inter-token latency p50/p99",
"Tokens/s per GPU, MFU, KV-cache occupancy",
"Queue wait, error and shed rates per customer",
"Cost per million tokens"
],
"pitfalls": [
"Cold starts of minutes when scaling from zero",
"Mixing long prefills with decode causing latency spikes",
"Prefix-cache affinity creating hot replicas",
"No per-tenant isolation, so one customer's burst hurts everyone"
]
},
{
"title": "Design a GPU scheduling and routing layer for large and small models on a shared pool (reported at Anthropic)",
"src": [
"R2_PH_ANTH_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"One pool (e.g. 8 GPUs per node, several nodes) serving a large model needing tensor parallelism and several small models",
"Different latency SLOs per model; mixed interactive and batch traffic",
"Heterogeneous hardware (GPU and CPU workers) for some models"
],
"arch": [
"Placement: reserve tensor-parallel groups for the large model inside NVLink domains; bin-pack small models with KV headroom",
"Per-model request queues and a router aware of replica load and hardware type",
"Scheduler with priorities: interactive first, batch fills idle capacity and is preemptible",
"Model registry + weight cache on local NVMe for fast loading; warm pool"
],
"deep": [
"Fragmentation: keep whole 4/8-GPU groups free for the large model",
"Rebalancing on traffic shifts: load extra small-model replicas temporarily, scale large model in whole groups",
"Routing cheap or CPU-friendly models (embeddings, small classifiers) to CPU workers",
"Failure handling: drain and reschedule when a GPU fails"
],
"metrics": [
"Per-model p99 latency vs SLO",
"GPU utilisation and idle fragmentation",
"Queue wait time and preemption counts",
"Model load time"
],
"pitfalls": [
"Small models scattered so no TP group can be formed",
"Thrashing from loading/unloading models too often",
"Batch jobs starving interactive traffic"
]
},
{
"title": "Design an agentic system that processes a continuous stream of items and takes actions (reported at Apple)",
"src": [
"R2_PH_APPLE_STREAM",
"R2_PH_APPLE_MLE"
],
"x": [
"sr"
],
"reqs": [
"Continuous stream of items (messages, tickets, events) that may need analysis and actions",
"Per-user ordering and per-user recent-history state",
"Handle 10× bursts and LLM provider rate limits",
"Risky actions need human approval; item text is untrusted"
],
"arch": [
"Partitioned log (Kafka/Kinesis) keyed by user; consumer groups with backpressure",
"Tiered processing: rules and dedup → small classifier/LLM router → full agent only when needed",
"Agent with typed tools, bounded steps, idempotency keys per (item, action)",
"Per-user state store (Redis with TTL) for last-hour context",
"Dead-letter queue; human approval queue for risky actions"
],
"deep": [
"At-least-once delivery means redelivery: idempotent actions and processed-ID tracking",
"Rate-limit aware scheduling with token buckets per provider and priority lanes",
"Prompt injection inside items must never change permissions",
"Testing a new prompt/model: shadow on mirrored traffic, compare decisions, then canary"
],
"metrics": [
"End-to-end latency per tier",
"Fraction of items reaching the agent tier",
"Action error rate from audits; DLQ volume",
"Cost per 1,000 items"
],
"pitfalls": [
"Sending every item to the expensive agent",
"Unbounded agent loops",
"Duplicate side effects on redelivery",
"Losing per-user ordering when scaling consumers"
]
},
{
"title": "Design an agentic product search assistant (reported at Walmart)",
"src": [
"R2_PH_WALMART_AGSEARCH",
"R2_PH_WALMART_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Conversational shopping queries with multiple constraints (budget, size, dietary, delivery date)",
"Answers must only include real, in-stock catalog items",
"Latency acceptable for chat; fall back to normal search on failure",
"Show measurable improvement over conventional search"
],
"arch": [
"Intent parser → structured state: hard constraints vs soft preferences",
"Bounded tool loop with typed tools: search(query, filters), get_item, check_availability, compare",
"Hard constraints enforced in code against catalog fields, not trusted to the LLM",
"Ranker for preferences, then grounded answer generation citing returned items",
"Fallbacks: suggest which constraint to relax; standard search results on timeout"
],
"deep": [
"Clarifying questions only when ambiguity materially changes results",
"Constraint relaxation updates state rather than restarting",
"Catalog text treated as untrusted data (injection in product descriptions)",
"Caching common intents; small model for parsing, larger for answers"
],
"metrics": [
"Task success on realistic multi-constraint queries",
"Constraint-violation rate (should be ~0)",
"Online A/B: conversion, time to purchase, latency",
"Fallback rate"
],
"pitfalls": [
"Letting the LLM decide whether a price limit is met",
"Hallucinated products or attributes",
"Over-asking clarifying questions",
"Measuring only click-through, not task success"
]
},
{
"title": "Design a real-time QA chatbot improved with RL from rewards (reported at Meta)",
"src": [
"R2_PH_META_MLE"
],
"x": [
"sr"
],
"reqs": [
"Answer user questions in real time with low latency",
"Improve quality continuously from feedback",
"Avoid reward hacking and over-refusal"
],
"arch": [
"Serving: retrieval-grounded chatbot (RAG) with a fine-tuned LLM",
"Data: logged questions (PII-scrubbed) + synthetic questions; SFT on curated answers",
"Rewards: correctness vs references, groundedness checks, preference reward model, rule penalties (safety, format, length), implicit feedback",
"RL (PPO/GRPO-style) with KL penalty to the SFT policy; offline eval gate before deployment"
],
"deep": [
"Reward weaknesses: length bias, confident tone, sycophancy, judge position bias",
"Using implicit feedback safely: sparse, biased toward pleasant answers",
"Rewarding calibrated abstention without causing over-refusal",
"Held-out human evaluation to detect divergence between reward and quality"
],
"metrics": [
"Answer correctness and faithfulness on held-out sets",
"Human preference win rate vs previous version",
"Refusal and over-refusal rates",
"Latency p95"
],
"pitfalls": [
"Optimising a single reward model until it is exploited",
"Training on unvetted user feedback",
"Skipping KL regularisation"
]
},
{
"title": "Design retrieval over tables and notebooks for a data-aware coding agent (reported at Databricks)",
"src": [
"R2_PH_DBX_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Agent writes SQL/Python against a large data catalog",
"Find the right tables, columns and example notebooks for a request",
"Respect access controls; avoid stale or deprecated assets"
],
"arch": [
"Indexer: table metadata (names, column types, descriptions, sample values, owners, lineage, usage counts, freshness) and notebooks (code, markdown, tables read/written, last run status)",
"Hybrid retrieval: BM25 for identifiers + dense embeddings for intent + metadata filters",
"Graph signals from lineage and co-usage",
"Context-aware reranker (cross-encoder/LLM + popularity, recency, certification)",
"Query-time ACL filtering and re-check at read"
],
"deep": [
"Cryptic column names: enrich with generated descriptions and sample values",
"Event-driven incremental indexing on catalog changes; down-rank deprecated tables",
"Reranker training data from which tables users actually queried after a search",
"Context budget: show only relevant columns to the agent"
],
"metrics": [
"Recall@k of tables eventually used",
"Agent task success (query runs and is correct)",
"Suggestion acceptance rate",
"Index freshness lag"
],
"pitfalls": [
"Leaking schemas or samples the user cannot access",
"Recommending stale tables",
"Embedding-only retrieval missing exact identifiers"
]
},
{
"title": "Design a hybrid fraud detection system combining LLMs and supervised models (reported at PayPal)",
"src": [
"R2_PH_PAYPAL_LLMFRAUD",
"R2_PH_PAYPAL_MLE"
],
"x": [
"sr"
],
"reqs": [
"Score every payment in real time (p95 < 100 ms)",
"Use unstructured signals (dispute text, merchant sites, messages)",
"Explainable decisions; privacy constraints",
"Adapt to adversaries"
],
"arch": [
"Real-time path: feature store + gradient-boosted/deep tabular model scoring each transaction",
"Async LLM services: merchant/website risk, dispute and message analysis → features or embeddings written to the feature store",
"Case management: LLM summarises flagged cases for investigators",
"Offline: LLM-assisted labelling and pattern discovery feeding rules and retraining"
],
"deep": [
"Latency budget: no LLM call in the authorisation path",
"Label delay and imbalance; reject inference",
"Adversarial text and prompt injection in merchant content",
"Privacy: what payment data may reach which model"
],
"metrics": [
"Recall at fixed false-positive rate, PR-AUC",
"Dollar-weighted fraud loss",
"False declines and customer friction",
"Investigator time per case"
],
"pitfalls": [
"Putting a slow LLM call in the real-time path",
"Uncalibrated scores used as probabilities",
"Ignoring feedback loops from declines"
]
},
{
"title": "Design a visual search system for an e-commerce catalog (reported at Meesho)",
"src": [
"R2_LC_MEESHO_DS1"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Users upload a photo and see visually similar products",
"Catalog of tens of millions of images, frequent new listings",
"Latency under a few hundred ms"
],
"arch": [
"Query pipeline: object detection/crop → embedding model → ANN search with category/stock filters → rerank with business signals",
"Embedding model: pretrained ViT/CLIP fine-tuned with metric learning on user-photo ↔ catalog pairs and hard negatives",
"Offline batch embedding of catalog; incremental indexing for new listings; versioned indexes"
],
"deep": [
"Street-to-shop domain gap: augmentations and real user-photo pairs",
"Multiple products in one photo: let the user choose a crop",
"Dedup of seller variants of the same product",
"Re-embedding the catalog when the model changes"
],
"metrics": [
"Recall@K and mAP per category",
"Latency p95",
"Online CTR, add-to-cart, conversion from visual search"
],
"pitfalls": [
"Training only on studio images",
"Ignoring availability/price in ranking",
"Index drift when model and catalog embeddings are mismatched"
]
},
{
"title": "Design a training system for customer-care agents built from 10,000 unlabeled call transcripts (reported at Sprinklr)",
"src": [
"R2_GH_SPRINKLR_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Turn raw transcripts into training scenarios",
"Simulate customers for new human agents to practise with",
"Score trainees' responses and give feedback"
],
"arch": [
"PII scrubbing → embeddings → clustering by intent → LLM labels clusters and writes scenario cards (goal, persona, hidden facts, policies, good resolution)",
"SME review of scenario catalogue",
"LLM customer simulator driven by scenario cards with escalation rules",
"Rubric-based evaluation: deterministic checks + LLM judge with evidence, calibrated against QA leads",
"Adaptive curriculum based on per-skill scores"
],
"deep": [
"Keeping the simulator consistent and realistic",
"Judge calibration and agreement with human QA",
"Weighting scenarios by frequency and business risk",
"Validating that training improves real CSAT and resolution"
],
"metrics": [
"Judge–human agreement",
"Trainee skill progression",
"Real-world CSAT and first-contact resolution after training"
],
"pitfalls": [
"PII leakage from transcripts",
"Trainees optimising for the judge rather than customers",
"Unrealistic simulated customers"
]
},
{
"title": "Design a review summarization system that extracts key concepts and sentiment (reported at Amazon)",
"src": [
"R2_GD_AMZN_AS_LUX"
],
"x": [
"mid"
],
"reqs": [
"Summarise thousands of reviews per product into key aspects with sentiment",
"Grounded, with representative quotes",
"Update as new reviews arrive; cost-efficient at catalog scale"
],
"arch": [
"Ingestion with spam/fake-review filtering and dedup",
"Aspect extraction (aspect, sentiment, evidence span) by LLM, distilled into a small model for scale",
"Aspect normalisation to a category taxonomy via embeddings + clustering",
"Aggregation per aspect (counts, sentiment ratio, trends)",
"Summary generation grounded only in aggregates and sampled quotes"
],
"deep": [
"Distillation of the extractor to cut cost",
"Incremental updates with thresholds for re-summarisation",
"Surfacing rare but serious issues (safety) that averages hide"
],
"metrics": [
"Extraction precision/recall on labelled samples",
"Summary faithfulness audits",
"Helpfulness votes; conversion and return rates"
],
"pitfalls": [
"Hallucinated claims in summaries",
"Fake reviews skewing aspects",
"Re-running the LLM on every review each time"
]
},
{
"title": "Design a pipeline that distills reusable skills from agent trajectories (reported at Snowflake)",
"src": [
"R2_PH_SNOW_MLE"
],
"x": [
"sr"
],
"reqs": [
"Learn reusable procedures from successful agent runs",
"Improve future agent success and cost",
"Multi-tenant isolation; versioned and reversible"
],
"arch": [
"Trajectory logging with tenant IDs and PII scrubbing",
"Outcome labelling: verifiable checks, user feedback, rubric judge",
"Clustering successes by task type → LLM writes structured skills (when to use, steps/script, tools, pitfalls)",
"Offline evaluation vs baseline agent before promotion",
"Skill registry with versions, provenance and scores; retrieval at runtime"
],
"deep": [
"Tenant-specific vs global skills and scrubbing before globalising",
"Detecting stale skills when tools or APIs change",
"Preventing low-quality or poisoned skills from entering the registry"
],
"metrics": [
"Success rate with vs without skills",
"Steps and cost per task",
"Per-skill success over time"
],
"pitfalls": [
"Promoting skills without a baseline comparison",
"Leaking one tenant's data via a global skill"
]
},
{
"title": "Design distribution of large model weights to thousands of machines over constrained bandwidth (reported at Anthropic)",
"src": [
"R2_ACED_ANTH_CO",
"R2_YALE_ANTH",
"R2_PH_ANTH_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Push a 10 GB+ file from one source to thousands of hosts",
"Source and cross-datacentre bandwidth are limited",
"Tolerate slow or failing hosts; verify integrity"
],
"arch": [
"Chunk the file with per-chunk checksums",
"Peer-to-peer (BitTorrent-style) exchange or tree/pipeline broadcast so receivers also send",
"Topology-aware peer selection (rack, datacentre); regional seeds",
"Coordinator/tracker tracks which hosts have which chunks"
],
"deep": [
"Time estimate: naive N × size / bandwidth vs P2P ≈ size / per-host bandwidth + log N",
"Straggler handling and re-sourcing chunks from other peers",
"Pre-staging weights before a rollout; fast-loading formats (safetensors, mmap)"
],
"metrics": [
"Time until 99% / 100% of hosts have the file",
"Source egress used",
"Integrity failures and retries"
],
"pitfalls": [
"Every host downloading from the origin",
"No checksums, so corrupted chunks spread",
"Waiting on the slowest host before starting the rollout"
]
},
{
"title": "Design near-duplicate video detection for a video platform (reported at Google)",
"src": [
"R2_PH_GOOGLE_MLE2"
],
"x": [
"sr"
],
"reqs": [
"Detect re-uploads and edited copies (crops, re-encoding, overlays, speed changes)",
"Localise matching segments",
"Check new uploads quickly at very large scale"
],
"arch": [
"Frame sampling + copy-detection embeddings + perceptual hashes; audio fingerprints",
"Coarse ANN retrieval of candidate videos/segments",
"Fine temporal alignment on frame-similarity matrices",
"Score fusion of video and audio matches; thresholds per use case",
"Human review for disputes"
],
"deep": [
"Robustness training with synthetic edits",
"Compressed (PQ) sharded indexes for billions of frames",
"Precision-first thresholds for automatic blocking vs recall for review queues"
],
"metrics": [
"Precision/recall on labelled pairs with transformations",
"Segment localisation accuracy",
"Upload-time latency"
],
"pitfalls": [
"Whole-video embeddings missing short copied segments",
"Ignoring audio",
"Single global threshold for all actions"
]
},
{
"title": "Design detection of policy-violating ads and multimedia content (reported at Google)",
"src": [
"R2_IGO_GOOGLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Review new and changed ads (text, image, video, landing page) against many policies",
"Block clear violations before serving; minimise false positives for legitimate advertisers",
"Adapt to evasion"
],
"arch": [
"Policy taxonomy with severities and actions",
"Per-modality models (text classifiers, vision, OCR, ASR) + LLM with written policy for nuanced cases",
"Advertiser and landing-page risk signals; cloaking detection",
"Fusion model → auto-approve / block / human review",
"Post-serving re-review when landing pages change; appeals"
],
"deep": [
"Near-duplicate detection to catch resubmissions",
"Red-teaming and continual retraining",
"Measuring prevalence of violating impressions"
],
"metrics": [
"Precision/recall per policy and severity",
"Appeal overturn rate",
"Violating impressions served",
"Time to decision"
],
"pitfalls": [
"Single model for all policies",
"Not re-checking landing pages",
"Ignoring advertiser history"
]
},
{
"title": "Design a demand-forecasting system for a dark store (reported at Amazon)",
"src": [
"R2_GH_AMZN_AS2"
],
"x": [
"mid"
],
"reqs": [
"Forecast demand per SKU per store per time slot",
"Drive replenishment for perishables and fast movers",
"Handle new SKUs and stores"
],
"arch": [
"Data: sales corrected for stock-outs, price/promotions, calendar, weather, events",
"Global gradient-boosted model with lag/rolling features; deep sequence models for many related series",
"Quantile forecasts feeding an order-up-to inventory policy",
"Hierarchical reconciliation SKU → category → store → city"
],
"deep": [
"Censored demand during stock-outs",
"Cold start via similar SKUs/stores",
"Promotions and substitution effects"
],
"metrics": [
"WAPE/MASE and pinball loss on time-based backtests",
"Fill rate, stock-out rate, wastage"
],
"pitfalls": [
"Treating zero sales during stock-outs as zero demand",
"Random train/test splits for time series"
]
},
{
"title": "Design delivery-time (ETA) prediction for food or quick commerce (reported at Swiggy)",
"src": [
"R2_SWIGGY_DS1_BLOG",
"R2_LC_SWIGGY_DS1"
],
"x": [
"mid"
],
"reqs": [
"Show an accurate ETA at checkout and update it during the order",
"Asymmetric cost: late hurts more than early",
"Low-latency predictions at high QPS"
],
"arch": [
"Decompose: prep/picking + rider assignment and arrival + travel + last-mile handover",
"Features: store load, item count, rider supply, road speed by time, weather, address history",
"Gradient-boosted or quantile models per stage; combine into P50/P90",
"Re-prediction at each order event"
],
"deep": [
"Choosing the promised quantile to balance conversion and lateness",
"Feedback loops between shown ETA and behaviour",
"Handling rain and festival spikes"
],
"metrics": [
"MAE, % within ±X minutes, lateness bias",
"Online: cancellations, CSAT, conversion"
],
"pitfalls": [
"Single end-to-end model with no stage visibility",
"Optimistic ETAs that increase cancellations"
]
},
{
"title": "Design ML/LLM support for a dispute flow from customer request to driver-uploaded evidence (reported at Uber)",
"src": [
"R2_PH_UBER_MLE"
],
"x": [
"mid",
"sr"
],
"reqs": [
"Resolve disputes (refunds, missing items, damage) quickly and fairly",
"Collect and verify evidence from drivers/couriers",
"Escalate safety issues immediately"
],
"arch": [
"Intent/urgency classification and entity extraction from the customer message",
"Automatic retrieval of trip/order context and anomaly checks",
"Evidence request generation; image and OCR verification of uploads, manipulation detection",
"Risk model + policy rules recommend a resolution; LLM drafts explanations",
"Human review for low-confidence, high-value or safety cases"
],
"deep": [
"Fairness between both sides and an appeals path",
"Detecting manipulated or reused evidence photos",
"What must never be fully automated"
],
"metrics": [
"Resolution time and automation rate",
"Accuracy vs human audits",
"Repeat contacts, fraud loss, CSAT for both sides"
],
"pitfalls": [
"Auto-resolving safety issues",
"Trusting uploaded images without verification"
]
}
]
);
