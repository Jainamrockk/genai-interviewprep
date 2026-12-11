// Teaching lessons (round 2, set 1): rag, vdb, ft
window.LESSONS = window.LESSONS || []; window.LESSONS.push(...[
 {
  "t": "rag",
  "title": "Retrieval-Augmented Generation, End to End",
  "minutes": 40,
  "intro": "**Retrieval-Augmented Generation (RAG)** answers a question by first retrieving relevant passages from your own data, then asking an LLM to answer using those passages. It is the most common production Gen AI pattern: internal knowledge assistants, support bots, document Q&A, code search and research tools are mostly RAG underneath.\n\nBecause it is so common, interviewers go deep: chunking choices, hybrid search, reranking, evaluation, access control, freshness, latency, and \"is RAG dead with 1M-token contexts?\". They want to see that you can build the pipeline, **diagnose** whether a bad answer came from retrieval or generation, and improve it systematically. This lesson walks the pipeline in the order data flows, then covers advanced patterns, evaluation and production concerns.",
  "sections": [
   {
    "h": "1. Why RAG exists, and when to use it",
    "md": "LLMs have three gaps that RAG closes:\n1. **Knowledge cutoff:** they do not know anything after training.\n2. **Private data:** they never saw your contracts, tickets or wiki.\n3. **Verifiability:** they answer from opaque weights; RAG answers can **cite sources**, and grounding in retrieved text reduces hallucination.\n\n**Core components:** an **indexing pipeline** (load → parse → chunk → embed → store), a **retriever** (search the index for a query), optionally a **reranker**, and a **generator** (LLM prompted with the question plus retrieved context).\n\n**RAG vs fine-tuning vs long context:**\n- **RAG** for **knowledge**: facts that change, large corpora, per-user permissions, need for citations. Updating = re-indexing a document, minutes not a training run.\n- **Fine-tuning** for **behaviour**: format, style, tone, domain-specific reasoning patterns, or teaching a small model a narrow task. Poor at reliably injecting new facts, and you cannot delete a fact once trained in.\n- **They combine well:** fine-tune the generator to use retrieved context better (for example RAFT, which trains with relevant and distractor documents), and use RAG for facts.\n- **Long context / Cache-Augmented Generation (CAG):** if the whole knowledge base is small and fairly static (say a few hundred pages), you can put it all in the prompt and rely on **prompt caching** to make repeated calls cheap. CAG removes retrieval errors but costs more per call, scales poorly to large corpora, cannot enforce per-document permissions easily, and models still use very long contexts unevenly. For millions of documents, RAG remains necessary.\n\n**Interview framing:** \"RAG gives the model an open-book exam. Retrieval quality sets the ceiling; generation quality decides how close you get to it.\" "
   },
   {
    "h": "2. The indexing pipeline: parsing is half the battle",
    "md": "Answer quality is capped by what you index, and most real failures start here.\n\n1. **Load** from sources: file shares, SharePoint, Confluence, Google Drive, databases, web pages, ticket systems. Keep **source ids, URLs, timestamps and access-control lists** with every document.\n2. **Parse** into clean text with structure:\n   - PDFs: layout-aware parsers or document-AI services; OCR for scans; keep headings, lists and page numbers.\n   - **Tables:** flatten row-wise with headers repeated (\"Region: EU | Q3 revenue: 4.2M\"), or convert to markdown, or store separately and generate a summary to embed; naive extraction scrambles columns.\n   - Images and charts: caption them with a vision model, or use multimodal embeddings.\n3. **Clean:** remove boilerplate (headers, footers, navigation), fix encoding, de-duplicate near-identical documents (MinHash or embedding similarity) so the top-k is not five copies of the same paragraph.\n4. **Chunk** (next section).\n5. **Enrich:** add metadata (title, section path, date, product, language, tenant, permissions). Optionally generate per-chunk summaries, keywords or hypothetical questions.\n6. **Embed** each chunk with the chosen embedding model (batching, retries, rate limits).\n7. **Store** vectors plus text plus metadata in a vector index, and the text in a keyword index for hybrid search.\n\n**Keep it fresh:** incremental ingestion keyed by document id and content hash; re-embed only changed chunks; delete chunks of deleted documents (otherwise you serve stale or revoked content); record the embedding model version so a model change triggers a full re-index.\n\n**Multimodal RAG:** convert everything to text where possible (OCR, captions, transcripts with timestamps for audio and video), or embed images directly with a multimodal model; store pointers back to the original page, frame or timestamp for citations."
   },
   {
    "h": "3. Chunking strategies",
    "md": "Why chunk at all: embedding models have input limits, one vector for a long document blurs many topics, and you want to send only the relevant part to the LLM.\n\n**Strategies:**\n1. **Fixed-size** (e.g. 512 tokens with 10–20% overlap): simple, predictable, but cuts mid-sentence and mid-table.\n2. **Recursive character/token splitting:** split on paragraphs, then sentences, then words until chunks fit. The usual default.\n3. **Structure-aware:** split on document structure (markdown headings, HTML sections, code functions, legal clauses), and prepend the heading path (\"Policy > Refunds > EU\") to each chunk.\n4. **Semantic chunking:** embed sentences and start a new chunk where similarity between neighbouring sentences drops. Pros: topic-coherent chunks. Cons: an embedding call per sentence at index time, variable chunk sizes, sensitive to the threshold, and benchmarks show it does not consistently beat a good recursive splitter.\n5. **Parent-child (small-to-big):** embed **small** chunks for precise matching, but return the **larger parent** section to the LLM for context.\n6. **Sentence-window:** retrieve a sentence, expand to neighbouring sentences.\n7. **Contextual retrieval / contextual chunk headers:** before embedding, prepend a short LLM-generated context to each chunk (\"This chunk is from Acme's 2024 annual report, section on EU revenue\"). Chunks like \"Revenue grew 3%\" become findable. Costs an LLM call per chunk at index time (cheap with prompt caching of the full document).\n\n**Choosing size:** small chunks (100–300 tokens) give precise matches but lose context; large (800–1,500) keep context but dilute the embedding and waste prompt tokens. A common start is **300–600 tokens with some overlap**, then tune on your evaluation set. Fact-lookup FAQs favour small chunks; narrative or legal reasoning favours larger or parent-child.\n\n**When long context matters** (contracts, long reports): structure-aware chunks with heading paths, parent-child retrieval, and contextual headers together usually beat any single trick."
   },
   {
    "h": "4. Retrieval: dense, sparse and hybrid",
    "md": "**Dense retrieval:** embed the query, find nearest chunk vectors (approximate nearest neighbour search). Strong on paraphrases and meaning (\"cancel subscription\" ↔ \"terminate plan\").\n\n**Sparse / lexical retrieval (BM25):** scores exact term overlap, weighting rare terms more (IDF) with term-frequency saturation and document-length normalisation. Strong on **exact identifiers**: error codes, SKUs, names, acronyms, version numbers, which dense models often blur.\n\n**Hybrid search** runs both and fuses the results. It usually beats either alone, especially for enterprise data full of codes and names.\n\n**Reciprocal Rank Fusion (RRF):**\n`RRF(d) = Σ over retrievers 1 / (k + rank_r(d))`, with k typically 60.\nIt uses ranks, not raw scores, so you do not need to normalise BM25 scores against cosine similarities.\n\nWorked example: doc A is rank 1 in BM25 and rank 3 in dense: 1/61 + 1/63 ≈ 0.0323. Doc B is rank 2 in both: 2/62 ≈ 0.0323. Close; a doc found by only one retriever at rank 1 gets just 1/61 ≈ 0.0164, so agreement between retrievers is rewarded.\n\n**Weighted score fusion** (α·dense + (1−α)·bm25 after min-max normalisation) can be tuned per domain but is sensitive to score distributions.\n\n**Learned sparse models (SPLADE)** expand queries and documents with related terms and give sparse vectors that live in an inverted index: lexical precision plus some semantic recall.\n\n**Metadata filters** restrict search to relevant subsets (tenant, product, date ≥ X, language) and enforce permissions; apply them **inside** the search, not after (see the vector DB lesson for why post-filtering loses results).\n\n**Top-k:** retrieve generously for recall (e.g. 20–100 candidates), then rerank down to the few (3–8) that go into the prompt. Report both numbers when asked \"what top-k did you use\", plus how many tokens of context that meant."
   },
   {
    "h": "5. Improving the query side",
    "md": "User queries are short, vague, conversational or misspelled. Fixing the query is often cheaper than fixing the index.\n\n1. **Conversational rewriting:** in chat, \"What about for Germany?\" means nothing alone. Use the LLM to rewrite it into a standalone query using the history (\"What is the refund policy for customers in Germany?\").\n2. **Query expansion / multi-query:** generate 3–5 paraphrases, retrieve for each, fuse with RRF. Improves recall; multiplies retrieval cost.\n3. **HyDE (Hypothetical Document Embeddings):** ask the LLM to write a **hypothetical answer**, embed that, and search with it. Answers look more like documents than questions do, which helps when queries are short. Cost: an extra LLM generation **at query time** (latency), and a hallucinated hypothesis can steer retrieval wrong.\n4. **HyPE (hypothetical prompt embeddings) / question generation at index time:** generate likely **questions** for each chunk during indexing and embed those. Query-to-question matching then happens with no extra LLM call at query time, so it is the better choice when latency matters.\n5. **Decomposition for multi-hop:** \"Which of our suppliers in Vietnam had quality incidents after the 2024 audit?\" → sub-queries answered in sequence, each feeding the next.\n6. **Routing:** classify the query and send it to the right index or tool (product docs vs HR policy vs SQL database vs web search), or answer directly if no retrieval is needed.\n7. **Step-back queries:** retrieve for a more general version too, to get background principles.\n\n**Interview tip:** name the latency cost of every query-time LLM step and say how you would cap it (small fast model, parallel calls, caching rewritten queries)."
   },
   {
    "h": "6. Reranking and choosing what goes into the prompt",
    "md": "First-stage retrievers (bi-encoders, BM25) optimise for speed. A **reranker** re-scores the top candidates with a more accurate model.\n\n**Cross-encoder rerankers** read the query and each candidate **together** and output a relevance score (open models such as the BGE reranker family, or hosted rerank APIs). Typical pattern: retrieve 50–100 with hybrid search → rerank → keep the top 3–8. It is often the single biggest quality gain in a RAG system, at a cost of tens to a few hundred milliseconds depending on model and candidate count. LLM-based reranking (asking an LLM to score or order candidates) is more flexible but slower and costlier.\n\n**Selecting the final context when 20 good chunks only fit 5:**\n- **Relevance first**, from the reranker.\n- **Diversity:** **Maximal Marginal Relevance (MMR)** picks each next chunk to maximise `λ·relevance − (1−λ)·max similarity to chunks already chosen`, avoiding five near-duplicates.\n- **De-duplicate** near-identical chunks (same paragraph from two versions of a document); prefer the newest version.\n- **Merge adjacent chunks** from the same document into one coherent passage.\n- **Compress:** extract only the relevant sentences (contextual compression) to save tokens.\n- **Order:** because of lost-in-the-middle effects, put the most relevant chunks **at the beginning and end**, weaker ones in the middle.\n- **Token budget:** cap context (e.g. 2–6K tokens) to control cost and latency; more context is not always better, as irrelevant chunks distract the model.\n\n**Thresholds:** if even the best reranker score is low, it is often better to say \"I couldn't find this\" than to answer from weak context."
   },
   {
    "h": "7. Generation: grounded answers with citations",
    "md": "The RAG prompt differs from a normal prompt in that it must make the model **use the context, cite it, and abstain when it is insufficient**.\n\n```text\nAnswer the question using only the sources below.\n- Cite sources inline as [S1], [S2] after each claim.\n- If the sources do not contain the answer, say you could not find it\n  and do not guess.\n- If sources conflict, prefer the most recent and mention the conflict.\n\n<sources>\n[S1] (Refund policy, updated 2025-03-01) ...\n[S2] (EU addendum, updated 2025-06-10) ...\n</sources>\n\nQuestion: {question}\n```\n\n**Reliable citations:**\n1. Give each chunk a short id plus title, date and URL in metadata.\n2. Ask for citations per sentence or claim, ideally in a structured output (`{\"answer\": ..., \"citations\": [{\"claim\": ..., \"source_id\": ...}]}`).\n3. **Verify after generation:** check that every cited id exists, and that the cited text actually supports the claim (string overlap, an NLI model or an LLM judge). Drop or flag unsupported claims.\n4. Render citations as links to the exact page, section or timestamp.\n\n**Weak retriever vs weak generator:**\n- Weak retriever, strong generator: the model may answer fluently from its own memory (hallucination risk) or refuse; quality is capped.\n- Strong retriever, weak generator: the right passage is there but the model ignores it, misreads tables, or merges facts wrongly.\nThat is why you measure them separately (section 9).\n\n**Fine-tuning for RAG:** if the generator often ignores context or is distracted by irrelevant chunks, fine-tune it on (question, mixed relevant + distractor documents, cited answer) examples, which is the idea behind RAFT."
   },
   {
    "h": "8. Advanced patterns: agentic, corrective, graph, multi-hop",
    "md": "**Naive RAG:** retrieve once → generate. **Advanced RAG:** adds query rewriting, hybrid search, reranking, compression. **Modular / agentic RAG:** the LLM decides **whether, where and how many times** to retrieve.\n\n- **Agentic RAG:** retrieval is a tool. The agent can reformulate, search several sources (vector index, SQL, web, APIs), read results and search again until it has enough. Better for complex and multi-hop questions; costs more latency and tokens and needs step limits.\n- **Self-RAG:** a model trained to emit special reflection tokens deciding whether to retrieve, whether each passage is relevant, and whether its output is supported.\n- **Corrective RAG (CRAG):** a lightweight evaluator grades retrieved documents; if they are judged irrelevant or ambiguous, the system rewrites the query or falls back to web search before generating.\n- **Multi-hop questions:** decompose into sub-questions, retrieve iteratively (each answer informs the next query), or use a knowledge graph.\n- **GraphRAG:** extract entities and relations from documents into a graph, cluster it into communities and summarise each. Helps **global** questions (\"What are the main themes across all incident reports?\") and relationship questions that chunk retrieval answers poorly. Costs: expensive LLM-based indexing, graph maintenance as data changes.\n- **Structured data:** for tables and databases, text-to-SQL (with schema retrieval, read-only credentials and query validation) often beats embedding rows.\n\n**Choosing:** start with a strong advanced pipeline (hybrid + rerank + good chunking + evaluation). Add agentic loops or graphs only when evaluation shows specific failure types (multi-hop, global questions) that justify the cost."
   },
   {
    "h": "9. Evaluating and debugging RAG",
    "md": "**First rule: evaluate retrieval and generation separately.**\n\n**Retrieval metrics** (needs a set of questions with known relevant chunks or documents):\n- **Recall@k / Hit@k:** fraction of questions where a relevant chunk appears in the top k. The most important retrieval number, because the generator cannot use what was not retrieved.\n- **Precision@k:** fraction of the top k that is relevant.\n- **MRR:** average of 1/rank of the first relevant result.\n- **nDCG@k:** rewards relevant results ranked higher, supports graded relevance.\n\n**Generation metrics:**\n- **Faithfulness / groundedness:** are the answer's claims supported by the retrieved context? (Decompose into claims, check each against context.)\n- **Answer relevance:** does it address the question?\n- **Correctness:** matches a reference answer (when you have one).\n- **Context precision / recall:** how much of the retrieved context was relevant / how much needed information was retrieved.\nFrameworks: **RAGAS**, DeepEval, TruLens, plus LLM-as-judge with your own rubric, validated against human labels.\n\n**Diagnosing a bad answer:**\n1. Was the needed information in the corpus at all? (If not: ingestion or coverage gap.)\n2. Was it retrieved in the top k? (If not: chunking, embedding model, hybrid search, query rewriting.)\n3. Did it survive reranking and make it into the prompt? (If not: reranker, token budget.)\n4. Was the answer faithful to it? (If not: prompt, generator model, context ordering, too much noise.)\n\n**Building the eval set:** sample real queries from logs; when there are none, generate synthetic question–answer pairs from your documents with an LLM, then have a human review a subset. Include unanswerable questions to test abstention. 100–300 good questions per major use case is a useful start.\n\n**Levers when retrieval is poor:** better parsing, chunk size and structure, contextual headers, hybrid search, a better or fine-tuned embedding model, a reranker, query rewriting, metadata filters."
   },
   {
    "h": "10. Production: permissions, freshness, latency and cost",
    "md": "**Access control (multi-tenant / per-user permissions):**\n- Store ACLs (tenant id, group ids, user ids) as metadata on every chunk, synced from the source system.\n- At query time, resolve the user's groups and apply them as a **filter inside the vector search**, never post-filter in the LLM or the UI.\n- For strict isolation (regulated tenants), use separate namespaces, collections or indexes per tenant.\n- Re-sync permissions when they change at the source; revoked access must apply quickly.\n- The LLM must never see chunks the user cannot see; it cannot be trusted to withhold them.\n\n**Freshness:** incremental, event-driven ingestion (webhooks, change feeds), content hashes to skip unchanged documents, soft deletes, and a \"last indexed\" timestamp you can show. Know your index's refresh delay (a document uploaded one second ago may not be searchable yet).\n\n**Latency budget** (example for a ~2 s answer): query rewrite with a small model 150 ms, hybrid retrieval 50–150 ms, rerank 100–200 ms, LLM time-to-first-token 300–800 ms, then streaming. Levers: parallelise retrievers, cache embeddings of frequent queries, cache final answers for common questions (semantic cache with care), reduce candidate counts, quantise or shard the index, smaller rerankers, stream the answer.\n\n**Cost:** dominated by LLM tokens: context size × requests. Trim context with reranking and compression, cache stable prefixes, route easy questions to cheaper models.\n\n**Monitoring in production:** retrieval scores and empty-result rates, citation coverage, abstention rate, user feedback (thumbs, follow-up rephrasing), latency per stage, cost per query, and periodic offline re-evaluation on the golden set. Log traces with retrieved chunk ids so any bad answer can be replayed and diagnosed."
   }
  ],
  "diagram": {
   "title": "Production RAG pipeline (indexing + query time)",
   "nodes": [
    {
     "id": "src",
     "label": "Docs, wikis, tickets",
     "lane": "user"
    },
    {
     "id": "ing",
     "label": "Parse, clean, chunk",
     "lane": "app"
    },
    {
     "id": "emb",
     "label": "Embedding model",
     "lane": "ai"
    },
    {
     "id": "vdb",
     "label": "Vector + BM25 index + ACLs",
     "lane": "data"
    },
    {
     "id": "u",
     "label": "User question",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "API gateway + auth",
     "lane": "edge"
    },
    {
     "id": "qr",
     "label": "Query rewrite / router",
     "lane": "app"
    },
    {
     "id": "ret",
     "label": "Hybrid retrieval + RRF",
     "lane": "app"
    },
    {
     "id": "rr",
     "label": "Cross-encoder reranker",
     "lane": "ai"
    },
    {
     "id": "llm",
     "label": "LLM answer + citations",
     "lane": "ai"
    },
    {
     "id": "chk",
     "label": "Citation / grounding check",
     "lane": "app"
    },
    {
     "id": "obs",
     "label": "Traces, RAG eval, feedback",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "src",
     "to": "ing",
     "label": "ingest"
    },
    {
     "from": "ing",
     "to": "emb",
     "label": "chunks"
    },
    {
     "from": "emb",
     "to": "vdb",
     "label": "vectors + metadata"
    },
    {
     "from": "u",
     "to": "gw",
     "label": "query"
    },
    {
     "from": "gw",
     "to": "qr",
     "label": "user + groups"
    },
    {
     "from": "qr",
     "to": "ret",
     "label": "standalone query"
    },
    {
     "from": "vdb",
     "to": "ret",
     "label": "filtered top-50"
    },
    {
     "from": "ret",
     "to": "rr",
     "label": "candidates"
    },
    {
     "from": "rr",
     "to": "llm",
     "label": "top-5 context"
    },
    {
     "from": "llm",
     "to": "chk",
     "label": "draft answer"
    },
    {
     "from": "chk",
     "to": "obs",
     "label": "trace + scores"
    }
   ]
  },
  "approach": [
   "Define RAG in one sentence and state the problem it solves (cutoff, private data, verifiability). Then immediately draw the two pipelines: offline indexing and online query. Interviewers expect the diagram.",
   "Walk the pipeline in data-flow order (ingest → parse → chunk → embed → store; query → rewrite → hybrid retrieve → rerank → generate → verify), naming one key decision at each stage.",
   "For any 'improve quality' question, first say you would separate retrieval from generation failures using an eval set, then list levers for each. Diagnosis before solutions is what seniors do.",
   "Quantify: chunk size and overlap, candidate count vs final top-k, context tokens, latency per stage, Recall@k before and after. Concrete numbers make answers credible.",
   "When asked 'RAG vs fine-tuning' or 'RAG vs long context', answer with a decision rule (knowledge vs behaviour; corpus size, freshness, permissions, cost) and say they can be combined.",
   "Bring up production concerns unprompted for mid/senior roles: access control filters inside search, freshness and deletes, citations verification, monitoring.",
   "Tie to your own project: corpus size, chunking choice, embedding model, reranker, what metric improved and by how much, and one failure you debugged.",
   "Mention advanced patterns (agentic RAG, CRAG, GraphRAG) only as targeted fixes for specific failure types found in evaluation, not as buzzwords."
  ],
  "mistakes": [
   "Jumping to vector database brands before explaining parsing, chunking and evaluation, which matter more for quality.",
   "Evaluating only final answers, so retrieval and generation failures cannot be told apart.",
   "Using pure vector search on data full of codes, IDs and names, where BM25 or hybrid search is needed.",
   "Enforcing permissions after retrieval or trusting the LLM to hide restricted content.",
   "Stuffing as many chunks as possible into the prompt; irrelevant context lowers accuracy and raises cost.",
   "Forgetting deletes and re-embedding when documents or the embedding model change, leading to stale or revoked content.",
   "Saying fine-tuning is the way to teach the model new company facts.",
   "Claiming 1M-token context makes RAG obsolete without addressing cost, latency, permissions and corpus size."
  ],
  "checklist": [
   "What RAG is, the problems it solves, and its core components",
   "Indexing pipeline steps, including parsing tables and PDFs and keeping metadata",
   "Chunking strategies (fixed, recursive, structure-aware, semantic, parent-child, contextual headers) and how to pick size and overlap",
   "Dense vs BM25 vs hybrid retrieval; RRF formula and why it uses ranks",
   "Query rewriting, multi-query, HyDE vs HyPE, decomposition and routing",
   "Cross-encoder reranking; MMR for diversity; context ordering and token budget",
   "A grounded RAG prompt with abstention and citations, and how to verify citations",
   "RAG vs fine-tuning vs long context / CAG decision rule",
   "Agentic RAG, Self-RAG, CRAG, GraphRAG, multi-hop: when each helps",
   "Retrieval metrics (Recall@k, Precision@k, MRR, nDCG) and generation metrics (faithfulness, answer relevance)",
   "How to tell retrieval failure from generation failure on a bad answer",
   "Building an eval set with no production traffic",
   "Per-user access control and multi-tenancy in retrieval",
   "Index freshness, incremental updates and deletes",
   "Latency budget per stage and the main cost levers"
  ]
 },
 {
  "t": "vdb",
  "title": "Vector Databases and Similarity Search",
  "minutes": 30,
  "intro": "A **vector database** stores embeddings and answers \"which stored vectors are closest to this query vector?\" fast, at scale, with filters, updates and persistence. It is the retrieval engine under semantic search, RAG, recommendations and deduplication.\n\nInterviewers use this topic to see whether you understand **approximate nearest neighbour (ANN)** search rather than treating the database as a black box: how HNSW and IVF work, what their parameters trade off, how quantization saves memory, why strict filters return too few results, how hybrid search fuses scores, and how to size a deployment. This lesson builds from brute-force search to the main index types, then covers filtering, hybrid search, choosing a product, capacity planning and operations.",
  "sections": [
   {
    "h": "1. Why a vector database at all",
    "md": "**The problem:** given a query vector q and N stored vectors, return the k most similar. Brute force computes N similarities: for 10 million 768-dimensional vectors that is about 7.7 billion multiply-adds per query. Fine for thousands of vectors, too slow for millions at hundreds of queries per second.\n\n**Why a normal database index does not help:** B-trees (and hash indexes) order data along **one dimension** for exact matches and ranges. \"Nearest in 768-dimensional space\" has no total order, and in high dimensions classical spatial structures (k-d trees, R-trees) degrade toward brute force (the curse of dimensionality).\n\n**ANN (approximate nearest neighbour)** indexes trade a little accuracy for large speed-ups: they return most of the true top-k (measured as **recall@k**, e.g. 0.95) in milliseconds by looking at only a small part of the data.\n\n**What a vector database adds on top of an ANN library:**\n- Persistence, replication, backups.\n- CRUD: inserts, updates, deletes without full rebuilds.\n- **Metadata storage and filtering** (tenant, date, permissions).\n- Hybrid search (keyword plus vector) in some products.\n- Horizontal scaling (sharding), multi-tenancy, access control, monitoring.\n\n**Library vs database:** **FAISS** (Meta) and hnswlib are **libraries**: very fast indexes in your process, but you build persistence, filtering and serving yourself. Vector databases (Pinecone, Qdrant, Weaviate, Milvus, Chroma) and vector features in general databases (pgvector in PostgreSQL, Elasticsearch/OpenSearch, MongoDB Atlas, Redis) wrap such indexes in a service.\n\n**Interview line:** \"A vector DB is an ANN index plus the database features (filtering, updates, durability, scaling) that make it usable in production.\" "
   },
   {
    "h": "2. Distance metrics and normalisation",
    "md": "- **Inner (dot) product:** larger is more similar; includes magnitude.\n- **Cosine similarity:** dot product of normalised vectors; direction only.\n- **Euclidean (L2):** smaller is more similar.\n\nFor **unit-length** vectors, `‖a − b‖² = 2 − 2·(a·b)`, so all three produce the same ranking. Practical rule: use the metric the embedding model was trained for; if it is cosine, **L2-normalise at write and query time** and use inner product (the fastest).\n\n**Semantic search vs keyword search:**\n- **Keyword (lexical):** matches terms via an inverted index (BM25). Precise for exact terms, IDs and rare words; misses synonyms and paraphrases.\n- **Semantic (vector):** matches meaning via embeddings. Handles paraphrase and cross-lingual queries; can miss exact identifiers and return \"topically similar but wrong\" results.\nProduction systems usually combine them (section 7).\n\n**Dimensionality:** search cost and memory scale linearly with dimension. 1,536 float32 dimensions = 6 KB per vector before index overhead. Bigger is not automatically better: a well-trained 768-dim model can beat a 3,072-dim one on your domain. Options to reduce cost: models with Matryoshka embeddings (truncate dimensions), PCA, or quantization.\n\n**High-similarity but irrelevant results** (especially for short queries): similarity scores are relative, short queries carry little signal, and embeddings capture topic more than intent. Fixes: hybrid search, query expansion or rewriting, a reranker, metadata filters, a better or fine-tuned embedding model, and relevance thresholds calibrated per model."
   },
   {
    "h": "3. Flat and IVF indexes",
    "md": "**Flat (brute force):** exact results, no build time, no extra memory. Ideal below roughly 100K vectors, for evaluation ground truth, and with GPU acceleration for batch jobs.\n\n**IVF (Inverted File index):** cluster first, then search only nearby clusters.\n1. **Train:** run k-means on a sample to get `nlist` centroids.\n2. **Index:** assign each vector to its nearest centroid's list (a \"posting list\").\n3. **Query:** find the `nprobe` closest centroids to q, then brute-force search only the vectors in those lists.\n\n**Parameters:**\n- `nlist`: number of clusters. More clusters → smaller lists → faster per probe, but more risk that true neighbours sit in an unprobed cluster. A common starting point is on the order of √N (FAISS guidance suggests roughly 4√N to 16√N), then tune.\n- `nprobe`: clusters searched per query. Higher → better recall, slower. This is the main query-time knob.\n\n**Worked intuition:** 1M vectors, nlist = 4,096 → about 244 vectors per list. With nprobe = 16 you compare against about 16 × 244 ≈ 3,900 vectors plus 4,096 centroids instead of 1M: roughly a 100× reduction in distance computations.\n\n**Pros:** memory-light (especially combined with product quantization: IVF-PQ), fast to build, works well on disk and on GPU. **Cons:** needs training data representative of the final distribution; if data drifts, clusters become unbalanced and recall drops, requiring retraining; recall at a given latency is usually below HNSW for in-memory workloads.\n\n```python\nimport faiss, numpy as np\nd, N = 768, 200_000\nxb = np.random.rand(N, d).astype(\"float32\"); faiss.normalize_L2(xb)\nquantizer = faiss.IndexFlatIP(d)\nindex = faiss.IndexIVFFlat(quantizer, d, 1024, faiss.METRIC_INNER_PRODUCT)\nindex.train(xb[:50_000]); index.add(xb)\nindex.nprobe = 16\nD, I = index.search(xb[:5], 10)   # top-10 for 5 queries\n```"
   },
   {
    "h": "4. HNSW: the default in-memory index",
    "md": "**HNSW (Hierarchical Navigable Small World)** is a multi-layer proximity graph.\n\n**Intuition:** like travelling with a road network: highways (top layers, few nodes, long links) get you near the destination quickly; local roads (bottom layer, every node, short links) get you exactly there.\n\n**Structure:**\n- Every vector is a node in layer 0. Each node is also placed in higher layers with exponentially decreasing probability, so upper layers are sparse.\n- Each node links to up to **M** neighbours per layer (often 2M in layer 0).\n\n**Search:** start at the entry point in the top layer, greedily move to the neighbour closest to q until no improvement, drop down a layer, repeat. In layer 0, run a best-first search keeping a candidate list of size **efSearch**, and return the best k.\n\n**Insert:** search for the new node's position the same way with candidate list **efConstruction**, then link it to its M best neighbours (with a heuristic that favours diverse directions).\n\n**Parameters and trade-offs:**\n- **M** (typically 16–64): more links → higher recall and robustness, more memory (about M × 2 × 4 bytes of links per vector in layer 0) and slower builds.\n- **efConstruction** (typically 100–400): better graph quality, slower indexing. Set at build time.\n- **efSearch** (≥ k, often 50–200): the main query-time recall/latency knob; can be changed per query.\n\n**Going from 0.90 to 0.97 recall without changing the embedding model:** raise efSearch first (cheap to try, costs latency), then rebuild with higher M and efConstruction (costs memory and build time); if vectors are quantized, add oversampling and rescoring with full-precision vectors; check that filters are not starving the graph search.\n\n**Weaknesses:** memory-hungry (vectors plus graph in RAM), slow to build at billions of vectors, and **deletes** are typically handled as tombstones: deleted nodes stay in the graph and are skipped, so heavy update/delete churn degrades recall and wastes memory until the index is compacted or rebuilt. Plan periodic optimisation or rebuilds for high-churn data."
   },
   {
    "h": "5. Quantization and disk-based indexes",
    "md": "Memory is usually the cost driver. 100M vectors × 768 dims × 4 bytes = **307 GB** for raw float32 vectors alone, before graph overhead.\n\n**Scalar quantization (SQ):** store each dimension as int8 (or float16) instead of float32: **4× smaller** (2× for fp16), small recall loss, faster distance computation.\n\n**Product quantization (PQ):** split the vector into m sub-vectors (e.g. 768 dims → 96 sub-vectors of 8 dims), run k-means with 256 centroids on each sub-space, and store each sub-vector as a 1-byte centroid id. 768 × 4 = 3,072 bytes → 96 bytes, a **32× compression**. Distances are approximated with precomputed lookup tables. Bigger recall loss; usually combined with IVF (IVF-PQ).\n\n**Binary quantization (BQ):** keep only the sign of each dimension: 1 bit per dimension (**32× smaller**), distances via Hamming distance using very fast bit operations. Works well only with embedding models whose dimensions are fairly balanced around zero and with high dimensionality; recall loss can be large on its own.\n\n**Rescoring and oversampling** (the standard fix for quantization loss): search the compressed index for, say, 4× more candidates than needed (oversampling), then re-rank those candidates with full-precision vectors (kept on disk or in cheaper memory). You get most of the memory savings with most of the recall back.\n\n**Disk-based ANN (DiskANN / Vamana graph):** keeps compressed vectors in RAM for navigation and full vectors plus the graph on **SSD**, reading a few pages per query. Lets a single machine serve hundreds of millions to billions of vectors at good recall with modest RAM.\n\n**Picking for 800M vectors with a 200 GB RAM budget:** raw float32 at 768 dims would be about 2.5 TB, so pure in-memory HNSW is out. Options: DiskANN-style index on SSD; IVF-PQ in memory with rescoring from disk; or HNSW over aggressively quantized vectors plus rescoring. Sharding across machines is the alternative if latency targets demand RAM-resident data."
   },
   {
    "h": "6. Metadata filtering and multi-tenancy",
    "md": "Almost every real query has a filter: tenant, user permissions, language, date range, product.\n\n**Three ways to combine filters with ANN:**\n1. **Post-filtering:** run ANN for top-k, then drop results that fail the filter. Simple, but with a selective filter you may end with 2 results when you wanted 10 (the true matches were not in the unfiltered top-k). Raising k helps only partially.\n2. **Pre-filtering:** compute the set of allowed ids first, then search only those (brute force if the set is small). Correct, but expensive if the allowed set is large and you cannot use the index efficiently.\n3. **Filtered (in-)search:** the index checks the filter **during** graph or list traversal, skipping disallowed nodes while still exploring. Most modern vector DBs do this, often switching strategy by filter selectivity (brute force for tiny allowed sets, filtered HNSW otherwise). A known issue: with very restrictive filters, the HNSW graph restricted to allowed nodes can become disconnected, hurting recall; some engines add extra links per filter value or partition by common filter fields.\n\n**\"Strict filter returns 2 results instead of 10\" diagnosis:** post-filtering after ANN, or filtered HNSW with a disconnected subgraph, or efSearch too low for the filter. Fixes: use the engine's filtered search, create a payload/metadata index on the filter field, partition by that field, increase ef, or fall back to brute force on the small allowed set.\n\n**Multi-tenancy patterns:**\n- **Shared collection + tenant_id filter:** efficient for many small tenants; relies on correct filtering.\n- **Namespace / partition / collection per tenant:** strong isolation, easy deletion of a tenant's data, per-tenant indexes; overhead if you have thousands of tiny tenants.\n- **Hybrid:** large tenants get their own partition, small ones share.\nAlways enforce the tenant filter server-side from the authenticated identity, never from client input."
   },
   {
    "h": "7. Hybrid search and score fusion",
    "md": "**BM25 in one paragraph:** for each query term, score = IDF(term) × a saturating function of term frequency in the document, normalised by document length. Rare terms (high IDF) matter more; repeating a term has diminishing returns; long documents are not unfairly favoured. Implemented with an inverted index.\n\n**Sparse vs dense vectors:**\n- **Sparse:** vocabulary-sized vectors with few non-zeros (BM25 weights, or learned weights from **SPLADE**, which also adds expansion terms). Precise, interpretable, served from inverted indexes.\n- **Dense:** a few hundred to a few thousand non-zero dimensions from neural embeddings. Semantic, served from ANN indexes.\n\n**Fusing the two result lists:**\n- **Reciprocal Rank Fusion:** `score(d) = Σ 1 / (k + rank_i(d))`, k ≈ 60. Rank-based, so no score normalisation needed, robust and parameter-light. The default choice.\n- **Weighted (convex) score fusion:** normalise each score (min-max or z-score) then `α·dense + (1−α)·sparse`. Can outperform RRF when tuned on labelled data, but depends on score distributions that shift with queries and models.\n- **Learning to rank / reranker:** feed candidates from both into a cross-encoder; the reranker decides.\n\n**When hybrid wins over pure vector:** queries with exact identifiers (error codes, part numbers, names), rare domain terms the embedding model did not learn, very short queries, and multilingual corpora with mixed-language terms. Pure vector is fine for natural-language questions over prose.\n\n**Where it lives:** some engines support hybrid natively (Weaviate, Qdrant, Elasticsearch/OpenSearch, Milvus, Vespa, Pinecone with sparse-dense vectors); with pgvector you can combine it with PostgreSQL full-text search and fuse in SQL or application code."
   },
   {
    "h": "8. Choosing a vector store and sizing it",
    "md": "**pgvector vs a dedicated vector DB:**\n- **pgvector** (PostgreSQL extension, HNSW and IVFFlat indexes): choose it when you already run Postgres, the corpus is up to tens of millions of vectors, you want transactions, joins and one source of truth, and your team knows SQL. Filters are just WHERE clauses (with the caveats in section 6).\n- **Dedicated (Qdrant, Weaviate, Milvus, Pinecone and others):** choose when you need very large scale, advanced quantization, native hybrid search, high write throughput with filtering, or a managed serverless option.\n- **Search engines (Elasticsearch, OpenSearch):** strong when you already rely on them for keyword search and want hybrid in one system.\n- **FAISS:** for offline/batch similarity, research, or as an embedded index when you handle persistence yourself.\n\n**Decision criteria to say out loud:** scale (vectors, dimensions), QPS and latency targets, filter complexity, update rate, hybrid needs, managed vs self-hosted, data residency and security, cost, and the operational skills of the team.\n\n**Sizing example: 100M vectors, 768 dims, 500 QPS, p99 < 100 ms**\n1. Raw vectors: 100M × 768 × 4 B ≈ **307 GB** (float32); int8 SQ ≈ 77 GB.\n2. HNSW links: with M = 16, about 100M × 32 links × 4 B ≈ 13 GB (plus upper layers).\n3. Metadata: depends on payload; estimate per record.\n4. Decide: full float32 in RAM across shards, or quantized in RAM with float32 on disk for rescoring.\n5. Shard to fit memory per node (e.g. 4 shards), replicate for QPS and availability (e.g. 2 replicas per shard), then **benchmark** recall@10 and p99 latency at the target QPS with realistic filters before committing.\n\n**Running out of RAM, options before buying bigger machines:** quantization (SQ/PQ/BQ) with rescoring, reduce dimensions (Matryoshka truncation, PCA), memory-mapped or on-disk indexes (DiskANN-style), tiered storage (hot tenants in RAM, cold on disk), remove duplicates and stale vectors, and shard across nodes."
   },
   {
    "h": "9. Operating a vector index",
    "md": "**Measuring recall without labels:** compute exact top-k with a flat (brute-force) search on a sample of real queries, compare with the ANN results: recall@k = |ANN ∩ exact| / k. Track it whenever you change index parameters, quantization or data volume. This measures the **index**; end-to-end retrieval quality still needs labelled relevance (see the evaluation lesson).\n\n**Freshness (\"I uploaded it a second ago and search can't find it\"):** possible causes: asynchronous ingestion queue not yet processed, the embedding job still running, the index's refresh interval (search engines such as Elasticsearch/OpenSearch make new documents searchable after a periodic refresh, about one second by default), eventual consistency across replicas, or segment/buffer flush in the engine. Fixes: read-your-writes options, explicit refresh for critical paths, show \"processing\" status in the UI.\n\n**Switching embedding models (embedding drift):** vectors from different models are **not comparable**. Plan a migration: create a new collection, re-embed everything (batch job, rate limits, cost), dual-write new documents to both, evaluate the new index offline, switch reads with a flag, then retire the old one. Store the model name and version with every vector. A related drift: the **data** distribution shifts over time (new topics), which can unbalance IVF clusters and lower recall, so monitor recall and retrain or rebuild periodically.\n\n**Updates and deletes:** prefer upserts keyed by a stable chunk id (document id + chunk index + content hash). Monitor tombstone ratio and compact or rebuild indexes with heavy churn.\n\n**pgvector pitfall: HNSW index exists but EXPLAIN shows a sequential scan.** Common causes: the query's operator does not match the index's operator class (e.g. index built with `vector_cosine_ops` but the query orders by `<->` L2 instead of `<=>` cosine); no `ORDER BY embedding <op> query LIMIT k` pattern; the planner estimates a small table is cheaper to scan; or a filter makes the planner prefer another plan. Fix the operator, use ORDER BY ... LIMIT, check with EXPLAIN ANALYZE, and tune `hnsw.ef_search` (newer pgvector versions also offer iterative index scans for filtered queries).\n\n**Monitor:** p50/p99 latency, QPS, recall on a canary query set, memory per node, index build/compaction times, empty-result rate, and filter selectivity."
   }
  ],
  "diagram": {
   "title": "Vector search: write path and query path",
   "nodes": [
    {
     "id": "doc",
     "label": "New / updated chunks",
     "lane": "user"
    },
    {
     "id": "emb",
     "label": "Embedding model",
     "lane": "ai"
    },
    {
     "id": "q",
     "label": "Ingestion queue (upsert)",
     "lane": "app"
    },
    {
     "id": "idx",
     "label": "ANN index (HNSW / IVF-PQ)",
     "lane": "data"
    },
    {
     "id": "meta",
     "label": "Metadata + inverted index",
     "lane": "data"
    },
    {
     "id": "user",
     "label": "Search query",
     "lane": "user"
    },
    {
     "id": "qe",
     "label": "Query embedding",
     "lane": "ai"
    },
    {
     "id": "srch",
     "label": "Filtered ANN + BM25 search",
     "lane": "app"
    },
    {
     "id": "fuse",
     "label": "RRF fusion + rescoring",
     "lane": "app"
    },
    {
     "id": "mon",
     "label": "Recall + latency monitor",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "doc",
     "to": "emb",
     "label": "text"
    },
    {
     "from": "emb",
     "to": "q",
     "label": "vectors"
    },
    {
     "from": "q",
     "to": "idx",
     "label": "insert / tombstone"
    },
    {
     "from": "q",
     "to": "meta",
     "label": "payload, terms"
    },
    {
     "from": "user",
     "to": "qe",
     "label": "query text"
    },
    {
     "from": "qe",
     "to": "srch",
     "label": "query vector"
    },
    {
     "from": "idx",
     "to": "srch",
     "label": "candidates"
    },
    {
     "from": "meta",
     "to": "srch",
     "label": "filter + BM25"
    },
    {
     "from": "srch",
     "to": "fuse",
     "label": "two lists"
    },
    {
     "from": "fuse",
     "to": "mon",
     "label": "top-k + stats"
    }
   ]
  },
  "approach": [
   "Start from the problem: brute-force k-NN is O(N·d) per query and B-trees cannot index 'nearness' in high dimensions, so we use approximate nearest neighbour indexes and measure recall.",
   "Explain one index fully rather than naming five: HNSW (layers, greedy search, M, efConstruction, efSearch) or IVF (k-means, nlist, nprobe). Draw it.",
   "Frame every index or parameter question as a triangle of recall, latency and memory (plus build time). Say which corner each knob moves.",
   "For scale questions, do the memory arithmetic out loud (N × d × bytes), then choose quantization, disk-based indexes or sharding based on the number.",
   "For filtering questions, explain post- vs pre- vs in-filtering and the 'too few results' failure; for multi-tenancy, compare shared-collection filters with per-tenant partitions.",
   "When asked which vector DB, give decision criteria first (scale, filters, hybrid, ops model, existing stack), then a recommendation such as 'pgvector until tens of millions, dedicated beyond'.",
   "Tie to experience: which store you used, index type and parameters, vector count, latency, and an operational issue you solved (freshness, recall drop, re-embedding migration).",
   "Close by noting the vector DB is rarely the quality bottleneck; chunking, embeddings and reranking usually matter more."
  ],
  "mistakes": [
   "Treating ANN results as exact, and never measuring recall against brute force.",
   "Naming HNSW without knowing what M, efConstruction and efSearch do or what they cost.",
   "Post-filtering ANN results with selective filters and wondering why results are missing.",
   "Mixing vectors from different embedding models in one index or forgetting to re-embed after a model change.",
   "Using the wrong distance metric for the model (or forgetting to normalise for cosine).",
   "Ignoring memory arithmetic and proposing in-memory float32 HNSW for hundreds of millions of vectors on one node.",
   "Choosing a dedicated vector DB by brand hype when pgvector or the existing search engine would do.",
   "Ignoring deletes and tombstones in high-churn indexes."
  ],
  "checklist": [
   "Why brute force and B-tree indexes do not scale for nearest-neighbour search",
   "ANN and recall@k; library (FAISS) vs vector database",
   "Cosine vs dot vs L2 and the normalisation identity",
   "Semantic vs keyword search and when each fails",
   "IVF: training, nlist, nprobe, trade-offs, drift",
   "HNSW: structure, search, insert, M, efConstruction, efSearch, deletes",
   "Scalar, product and binary quantization; oversampling and rescoring",
   "DiskANN and when a disk-based index is needed",
   "Pre- vs post- vs filtered search; the too-few-results problem",
   "Multi-tenancy patterns and server-side tenant enforcement",
   "BM25 intuition, SPLADE, RRF vs weighted fusion",
   "pgvector vs dedicated vector DB decision criteria",
   "Memory sizing calculation for a given N, d and precision",
   "Index freshness, re-embedding migrations, and the pgvector sequential-scan pitfall"
  ]
 },
 {
  "t": "ft",
  "title": "Fine-tuning, PEFT and Alignment",
  "minutes": 40,
  "intro": "**Fine-tuning** continues training a pre-trained model on your own data so it behaves the way you need: follows a format, adopts a style, masters a narrow task, or runs well at a smaller size. **Alignment** (RLHF, DPO, GRPO and relatives) tunes a model toward human or verifiable preferences.\n\nInterviewers ask about this to see whether you know **when** fine-tuning is the right tool (versus prompting or RAG), whether you understand LoRA and QLoRA well enough to pick hyperparameters and estimate GPU memory, and whether you can explain the alignment pipeline beyond buzzwords. This lesson covers the decision, the training stages, SFT mechanics, memory maths, LoRA/QLoRA, data, preference optimisation, and evaluation, distillation and merging.",
  "sections": [
   {
    "h": "1. When to fine-tune, and when not to",
    "md": "**Fine-tuning changes behaviour; it is a poor way to add facts.**\n\nUse fine-tuning when:\n- You need a **consistent output format or style** that prompting cannot hold reliably (strict JSON for a complex schema, brand voice, clinical note structure).\n- A **narrow, repeated task** (classification, extraction, routing) where a small fine-tuned model can match a large prompted one at a fraction of the cost and latency.\n- The prompt has grown huge with instructions and examples; fine-tuning \"bakes them in\".\n- **Domain language** the base model handles poorly (with continued pre-training first if the gap is large).\n- You need a model that can run **on-prem or on device**.\n\nPrefer **prompting** first: it is fast, cheap and reversible. Prefer **RAG** for knowledge that changes, must be cited, or is permission-controlled. A model fine-tuned on documents tends to learn their style more reliably than their facts, may hallucinate confidently about them, and cannot \"un-learn\" an outdated fact.\n\n**Types of fine-tuning you should be able to list:**\n1. **Continued (domain-adaptive) pre-training:** next-token training on unlabelled domain text.\n2. **Supervised fine-tuning (SFT) / instruction tuning:** prompt → response pairs.\n3. **Preference alignment:** RLHF, DPO, and variants on chosen-vs-rejected data.\n4. **RL on verifiable rewards:** e.g. GRPO with tests or exact answers (reasoning models).\n5. **Full fine-tuning vs parameter-efficient fine-tuning (PEFT)**, which is about *how many* parameters you update, orthogonal to the above.\n\n**Closed hosted models:** you can still customise via the provider's fine-tuning API (where offered), prompt engineering, RAG, tool use, or distillation: generate outputs from the large model and fine-tune a smaller open model on them (subject to the provider's terms).\n\n**Transfer learning** is the general idea behind all of this: reuse representations learned on a large task for a new one."
   },
   {
    "h": "2. The training stages of a modern LLM",
    "md": "1. **Pre-training:** next-token prediction on trillions of tokens. Produces a **base model**. Most expensive by far.\n2. **Continued pre-training (optional):** more next-token training on domain or language data (legal, medical, code, a new language). Use when the domain vocabulary and style are far from the base model's, and when you have a large unlabelled corpus (hundreds of millions of tokens or more). Mix in some general data to limit forgetting. Followed by SFT.\n3. **Supervised fine-tuning (SFT):** tens of thousands to millions of curated instruction–response examples, multi-turn chats, tool-use traces. Teaches the assistant format and instruction following. Producing an **instruct/chat model**.\n4. **Preference alignment:** optimise for responses humans (or AI judges) prefer: helpfulness, honesty, harmlessness, style. Methods: RLHF with PPO, DPO and variants.\n5. **Reasoning RL (for reasoning models):** reinforcement learning on tasks with checkable answers (maths, code with unit tests), commonly with GRPO-style algorithms, which teaches long chains of thought and self-correction.\n\n**Base vs instruct models for your fine-tune:**\n- Start from an **instruct** model for most application fine-tunes (you inherit instruction following and safety; you need less data).\n- Start from a **base** model when you will do substantial SFT yourself, need a format that conflicts with the instruct model's chat habits, or are doing continued pre-training.\n\n**A post-training pipeline you could propose in a design round:** data collection and filtering → SFT → evaluation gate → preference data collection (human or AI feedback on the SFT model's outputs) → DPO or RLHF → safety and capability evaluation (held-out tasks, regressions on general benchmarks, red-teaming) → quantise and deploy → collect production feedback to drive the next round. Evaluate beyond training loss at every stage: task metrics, win rates, and checks for forgetting."
   },
   {
    "h": "3. SFT mechanics: data format, loss masking, hyperparameters",
    "md": "**Data format:** conversations rendered with the **model's chat template** (role markers, end-of-turn tokens). A mismatch between training and inference templates is a classic cause of rambling or broken outputs.\n\n**Loss masking:** compute the loss **only on the assistant's response tokens**, not on the system and user tokens (set their labels to −100 in PyTorch/Hugging Face). Why: you want the model to learn to *answer*, not to imitate user questions; and long prompts would otherwise dominate the gradient. Include the end-of-turn token in the loss so the model learns to stop.\n\n**Packing:** concatenate several short examples into one sequence up to the max length to avoid wasting compute on padding; use attention masking or position resets so examples do not attend to each other.\n\n**Typical hyperparameters (starting points, then tune on a validation set):**\n- **Learning rate:** full fine-tuning around 1e-5 to 2e-5; LoRA typically 1e-4 to 3e-4 (adapters start from zero and need larger steps).\n- **Epochs:** 1–3 for instruction data; more epochs on small data quickly overfit.\n- **Schedule:** short warmup (e.g. 3–5% of steps), then cosine or linear decay.\n- **Effective batch size:** dozens to a few hundred sequences, achieved with **gradient accumulation** if GPU memory is short.\n- **Max sequence length:** cover your real inputs; longer costs memory quadratically in attention without FlashAttention, linearly with it.\n- **Weight decay** small (0–0.1); gradient clipping at 1.0.\n\n**Gradient accumulation:** run several micro-batches forward and backward, summing gradients, then do one optimiser step. Effective batch = micro-batch × accumulation steps × number of GPUs. It trades time for memory with mathematically (nearly) identical results.\n\n**Watch:** training and validation loss (validation rising = overfitting), task metrics on a held-out set, sample outputs every few hundred steps, and a general-capability check for forgetting."
   },
   {
    "h": "4. GPU memory maths",
    "md": "Interviewers love this because it shows whether you have actually trained models.\n\n**Inference (weights only):** parameters × bytes per parameter.\n- 7B in BF16: 7 × 2 = **14 GB**; INT8 ≈ 7 GB; INT4 ≈ 3.5–4 GB (plus some overhead).\n- Add the **KV cache** (grows with context length and concurrent requests) and activation workspace. A 7B BF16 model fits on a 24 GB GPU for modest contexts.\n\n**Full fine-tuning with AdamW in mixed precision**, per parameter:\n- BF16 weights: 2 bytes\n- BF16 gradients: 2 bytes\n- FP32 master copy of weights: 4 bytes\n- Adam first and second moments (FP32): 4 + 4 = 8 bytes\n- **Total ≈ 16 bytes per parameter**, before activations.\n\nSo a 7B model needs about **112 GB** for weights, gradients and optimiser states alone, plus activations (which grow with batch size and sequence length). That is why full fine-tuning of a 7B model needs multiple 80 GB GPUs with sharding (DeepSpeed ZeRO or PyTorch FSDP split optimiser states, gradients and weights across GPUs), or memory-saving optimisers (8-bit Adam).\n\n**Activation memory reducers:**\n- **Gradient (activation) checkpointing:** store only some activations in the forward pass and recompute the rest during backward: roughly 20–30% more compute for a large memory saving.\n- Smaller micro-batches plus gradient accumulation.\n- FlashAttention (avoids materialising the attention matrix).\n\n**LoRA:** base weights are frozen (2 bytes/param in BF16, no gradients or optimiser states for them); only adapter parameters (often well under 1% of the total) carry the 16-byte overhead. A 7B LoRA fine-tune fits on a single 24–48 GB GPU.\n\n**QLoRA:** base weights in 4-bit (~0.5 byte/param): a 7B base is about 4 GB, a 70B base about 35–40 GB, so a 70B model can be fine-tuned on a single 48–80 GB GPU."
   },
   {
    "h": "5. LoRA in depth",
    "md": "**Idea:** the change a fine-tune makes to a weight matrix has low intrinsic rank. So instead of updating W (d × k), freeze it and learn a low-rank update:\n\n`h = W₀x + ΔWx = W₀x + (α/r)·B·A·x`, with A: r × k, B: d × r, r ≪ min(d, k).\n\n- A is initialised randomly, **B to zero**, so training starts exactly from the pre-trained model.\n- **α (lora_alpha)** scales the update; the effective scale is α/r. Common choices: α = r or α = 2r. If you change r, keep α/r in mind (rsLoRA uses α/√r to stabilise higher ranks).\n\n**Parameter count example:** a 4,096 × 4,096 projection has 16.8M parameters. LoRA with r = 16 adds 16 × (4,096 + 4,096) = 131K parameters, about **0.8%** of that matrix.\n\n**Hyperparameters:**\n- **Rank r:** 8–64 typical. Higher rank = more capacity (helpful for harder or more different tasks, or more data), more memory, more overfitting risk on small data.\n- **Target modules:** attention projections (q, k, v, o) at minimum; adding the MLP projections (gate, up, down), i.e. \"all linear layers\", usually improves quality noticeably.\n- **Dropout:** 0–0.1 on the adapter input; useful on small datasets.\n- **Learning rate:** around 1e-4 to 3e-4.\n\n**Why LoRA is preferred over full fine-tuning:**\n1. Far less GPU memory (no optimiser states for the base).\n2. Tiny artifacts (tens of MB) instead of a full model copy per task.\n3. **Many adapters on one base:** serving engines (vLLM, LoRAX-style servers) load one base model and swap or batch requests across many LoRA adapters, e.g. one per customer.\n4. Less catastrophic forgetting, since base weights are untouched.\n5. **Mergeable:** W = W₀ + (α/r)BA can be merged into the base for zero inference overhead.\n\n**Limits:** for very large distribution shifts (new language, heavy continued pre-training), full fine-tuning can still win. Variants: **DoRA** (decomposes weights into magnitude and direction), **LoRA+** (different learning rates for A and B).\n\n```python\nfrom peft import LoraConfig, get_peft_model\ncfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,\n                 target_modules=[\"q_proj\",\"k_proj\",\"v_proj\",\"o_proj\",\n                                 \"gate_proj\",\"up_proj\",\"down_proj\"],\n                 task_type=\"CAUSAL_LM\")\nmodel = get_peft_model(base_model, cfg)\nmodel.print_trainable_parameters()\n```"
   },
   {
    "h": "6. QLoRA and training on limited hardware",
    "md": "**QLoRA (Dettmers et al., 2023)** = LoRA adapters trained on top of a **4-bit quantized, frozen** base model. Three ingredients:\n1. **4-bit NormalFloat (NF4):** a 4-bit data type whose levels are spaced for normally distributed weights, which is how pre-trained weights roughly look.\n2. **Double quantization:** the per-block quantization constants are themselves quantized, saving a bit more memory.\n3. **Paged optimizers:** optimiser states can spill to CPU memory during memory spikes (via unified memory) to avoid out-of-memory crashes.\nComputation happens in BF16: weights are dequantized on the fly for each matmul, gradients flow through them into the BF16 LoRA adapters. The paper reported quality close to 16-bit full fine-tuning on its benchmarks.\n\n**Trade-off:** slower per step than LoRA on a BF16 base (dequantization overhead), slight quality risk, but enables much larger models per GPU.\n\n**Fine-tuning on a consumer GPU (e.g. 24 GB), a checklist:**\n1. QLoRA (4-bit base) with LoRA on all linear layers.\n2. Gradient checkpointing on.\n3. Micro-batch 1–4 with gradient accumulation to reach the effective batch.\n4. FlashAttention / SDPA kernels; BF16 if the GPU supports it.\n5. Reasonable max sequence length; packing.\n6. 8-bit or paged optimizers.\n7. Tools: Hugging Face TRL + PEFT + bitsandbytes, or Unsloth for faster kernels, Axolotl or LLaMA-Factory for config-driven runs.\n\n**Speeding up fine-tuning:** fused/optimized kernels (FlashAttention, Liger-style fused ops), sequence packing, larger batch with multiple GPUs (DDP, FSDP, DeepSpeed ZeRO), mixed precision, fewer but better examples, shorter sequences, and choosing the smallest model that meets the bar.\n\n**One-bit / ternary quantization** (e.g. BitNet b1.58, weights in {−1, 0, +1}) requires training the model that way from the start (quantization-aware); you cannot get good 1-bit models by post-training quantization of a normal model."
   },
   {
    "h": "7. Data quality, overfitting and catastrophic forgetting",
    "md": "**Data quality beats quantity.** Studies such as LIMA (2023) showed that around a thousand very carefully curated examples can produce a strong instruction-following model from a capable base. For task fine-tunes, a few hundred to a few thousand high-quality examples often suffice.\n\n**Building an instruction or Q&A dataset:**\n1. Define the target behaviour and output format precisely; write a style guide.\n2. Source examples: real logs (with consent and PII removed), expert-written answers, converted existing data, and **synthetic data**.\n3. Clean: de-duplicate (exact and near-duplicate), remove contradictions, check labels, balance categories and difficulty, include refusals and \"I don't know\" cases.\n4. Split train / validation / test **by source or time** to avoid leakage (near-duplicates across splits inflate scores).\n5. Review a random sample by hand; it always finds problems.\n\n**Synthetic data:** generate examples with a stronger model (self-instruct, Evol-Instruct, persona-driven generation, generate-then-filter with a judge or verifier). Risks: copying the teacher's errors and biases, low diversity (mode collapse), benchmark contamination, and provider terms of service. Mitigate with filtering, verification (tests, exact answers), diversity sampling and human review.\n\n**Teaching \"answer only with sufficient context\":** include training examples where the context lacks the answer and the target response is a clear abstention, plus examples with distractor passages; then evaluate the abstention rate on held-out unanswerable questions.\n\n**Overfitting on small data:** symptoms are falling training loss with rising validation loss, and memorised phrasing. Remedies: fewer epochs, lower learning rate, lower LoRA rank, dropout, more diverse data or augmentation, early stopping on validation metrics.\n\n**Catastrophic forgetting:** fine-tuning on a narrow task degrades general abilities (and sometimes safety behaviour). Prevent it with PEFT (base frozen), lower learning rates and fewer steps, **mixing in general instruction data** (replay), KL regularisation toward the original model, and always evaluating on general benchmarks in addition to the target task."
   },
   {
    "h": "8. Preference alignment: RLHF, DPO, GRPO and friends",
    "md": "**Why SFT is not enough:** SFT imitates demonstrations, but many qualities (helpfulness, tone, safety, avoiding subtle errors) are easier to **judge** than to demonstrate. Preference data says \"A is better than B\".\n\n**RLHF with PPO (classic InstructGPT recipe):**\n1. Collect prompts; sample several responses from the SFT model; humans rank or pick the better one.\n2. **Train a reward model** (usually the SFT model with a scalar head) with the Bradley-Terry loss: `L = −log σ(r(x, y_chosen) − r(x, y_rejected))`.\n3. **Optimise the policy with PPO** to maximise reward minus a **KL penalty** to the SFT reference model: `max E[r(x, y)] − β·KL(π ‖ π_ref)`. The KL term keeps the policy close to fluent, sensible text and limits reward hacking.\nCosts: four models in play (policy, reference, reward, value/critic), unstable and expensive training.\n\n**Reward hacking:** the policy exploits reward-model flaws (overly long answers, flattery, confident tone, specific phrases) rather than truly improving. Mitigations: KL penalty, length normalisation or penalties, reward-model ensembles, refreshing the reward model with new data from the current policy, and human spot checks.\n\n**DPO (Direct Preference Optimization, 2023):** skips the explicit reward model and RL. It shows the RLHF objective can be optimised directly with a classification-style loss on preference pairs:\n`L = −log σ( β·[ log π(y_w|x)/π_ref(y_w|x) − log π(y_l|x)/π_ref(y_l|x) ] )`\nIt increases the likelihood of chosen responses relative to rejected ones, measured against a frozen reference. Simpler, more stable, cheaper; works offline on a fixed dataset. Weakness: offline data can go stale relative to the current policy; online or iterative DPO helps.\n\n**Variants to recognise:** **IPO** (regularised to avoid overfitting preferences), **KTO** (needs only thumbs-up/down labels, not pairs), **ORPO** (combines SFT and preference in one stage, no reference model), **SimPO** (length-normalised, reference-free).\n\n**GRPO (Group Relative Policy Optimization, DeepSeekMath / DeepSeek-R1):** for each prompt, sample a **group** of responses, score them (often with verifiable rewards: correct answer, passing tests), and use each response's reward relative to the group mean (normalised by the group's standard deviation) as its advantage. No value/critic model, so it is cheaper than PPO, and it suits reasoning tasks with checkable answers. Keeps a KL term to a reference.\n\n**When to choose preference alignment over more SFT:** when the model already produces mostly acceptable outputs but you need to rank between them (tone, safety, conciseness, avoiding specific failure modes), or when good demonstrations are hard to write but comparisons are easy."
   },
   {
    "h": "9. Evaluating fine-tunes; distillation, quantization and merging",
    "md": "**Evaluate beyond training loss:**\n1. **Task metrics** on a held-out test set: accuracy/F1 for classification, exact match and schema validity for extraction, pass@k for code, rubric-based LLM-as-judge for open-ended outputs.\n2. **Comparisons:** against the base model with your best prompt, and against a larger model. If prompting a base gets 95% of the way, the fine-tune may not be worth maintaining.\n3. **Regression checks:** general benchmarks (instruction following, reasoning), safety and refusal behaviour, to catch forgetting.\n4. **Human review** of a sample, and pairwise win rates.\n5. Online A/B tests after deployment.\n\n**Knowledge distillation:** train a smaller **student** to imitate a larger **teacher**. For LLMs: train on teacher-generated outputs (sequence-level distillation, the most common in practice), or on the teacher's full token probability distributions (logit distillation with a KL loss, which transfers more information but needs access to teacher logits and a shared tokenizer). Goal: most of the quality at a fraction of the serving cost.\n\n**Quantization after fine-tuning:** you can merge LoRA into the base and then quantize for serving (GPTQ, AWQ, GGUF), re-checking quality afterwards. Quantization usually barely hurts large models at 8 bits and moderately at 4 bits, because weights are redundant and outliers are handled specially; it hurts more for small models, for very low bit widths, and on tasks like maths, code and long context. Details are in the inference lesson.\n\n**Model merging:** combine fine-tuned models that share a base **without further training**:\n- **Linear / weighted averaging** of weights (\"model soups\").\n- **SLERP:** spherical interpolation between two models.\n- **Task arithmetic:** add task vectors (fine-tuned minus base).\n- **TIES:** trims small changes, resolves sign conflicts between task vectors, then merges.\n- **DARE:** randomly drops a large fraction of delta parameters and rescales the rest before merging.\nUseful to combine skills (e.g. a domain fine-tune with a chat fine-tune) or to recover general ability; results are empirical, so always evaluate.\n\n**Serving many fine-tunes:** keep one base model and many LoRA adapters; multi-LoRA serving batches requests for different adapters together, with adapters cached in GPU memory and loaded on demand."
   }
  ],
  "diagram": {
   "title": "A practical post-training pipeline",
   "nodes": [
    {
     "id": "raw",
     "label": "Logs, docs, expert data",
     "lane": "user"
    },
    {
     "id": "cur",
     "label": "Curate, dedupe, PII scrub",
     "lane": "app"
    },
    {
     "id": "syn",
     "label": "Synthetic data (teacher)",
     "lane": "ai"
    },
    {
     "id": "ds",
     "label": "SFT + preference datasets",
     "lane": "data"
    },
    {
     "id": "sft",
     "label": "SFT with LoRA / QLoRA",
     "lane": "ai"
    },
    {
     "id": "pref",
     "label": "DPO / RLHF / GRPO",
     "lane": "ai"
    },
    {
     "id": "ev",
     "label": "Task + regression eval",
     "lane": "ops"
    },
    {
     "id": "merge",
     "label": "Merge adapter, quantize",
     "lane": "app"
    },
    {
     "id": "reg",
     "label": "Model registry",
     "lane": "data"
    },
    {
     "id": "serve",
     "label": "Serving (multi-LoRA)",
     "lane": "app"
    }
   ],
   "edges": [
    {
     "from": "raw",
     "to": "cur",
     "label": "collect"
    },
    {
     "from": "syn",
     "to": "cur",
     "label": "generated pairs"
    },
    {
     "from": "cur",
     "to": "ds",
     "label": "clean splits"
    },
    {
     "from": "ds",
     "to": "sft",
     "label": "instruction data"
    },
    {
     "from": "sft",
     "to": "pref",
     "label": "SFT model"
    },
    {
     "from": "pref",
     "to": "ev",
     "label": "candidate"
    },
    {
     "from": "ev",
     "to": "merge",
     "label": "passes gate"
    },
    {
     "from": "merge",
     "to": "reg",
     "label": "versioned"
    },
    {
     "from": "reg",
     "to": "serve",
     "label": "deploy"
    }
   ]
  },
  "approach": [
   "Start every fine-tuning answer with the decision: what problem are we solving, and could prompting or RAG solve it more cheaply? Say 'fine-tuning is for behaviour, RAG is for knowledge'.",
   "Then outline the pipeline you would run: data → SFT (LoRA/QLoRA) → optional preference alignment → evaluation gate → deployment. A short sketch before details shows structure.",
   "For LoRA/QLoRA questions, write the formula h = W₀x + (α/r)BAx, explain initialisation and the main hyperparameters, and give your actual settings (rank, alpha, target modules, LR).",
   "Do the memory arithmetic when hardware comes up: 16 bytes/param for full AdamW mixed precision, 2 bytes/param frozen BF16, ~0.5 byte/param in 4-bit. Interviewers remember candidates who calculate.",
   "For alignment questions, contrast methods on one axis (models needed, stability, online vs offline, data type): PPO-RLHF → DPO → KTO/ORPO/SimPO → GRPO for verifiable rewards.",
   "Spend real time on data: how you built, cleaned, split and validated it. Most fine-tuning wins and failures come from data, and saying so signals experience.",
   "Tie to experience with numbers: dataset size, base model, GPU used, training time, metric before and after, and what you did about forgetting or overfitting.",
   "End with evaluation and serving: held-out task metrics, regression checks, merge/quantize decisions, and multi-LoRA serving if relevant."
  ],
  "mistakes": [
   "Proposing fine-tuning to teach a model frequently changing company facts instead of RAG.",
   "Forgetting loss masking on prompt tokens or using a different chat template at inference than in training.",
   "Saying LoRA reduces inference cost by itself; it reduces training memory and artifact size, and merged LoRA has the same inference cost as the base.",
   "Not knowing the memory breakdown for full fine-tuning (weights, gradients, master weights, Adam states, activations).",
   "Training many epochs on a few hundred examples and calling falling training loss success.",
   "Confusing DPO with RLHF-PPO (DPO needs no reward model or RL loop) or not knowing why the KL penalty exists.",
   "Evaluating only on the target task and missing catastrophic forgetting or safety regressions.",
   "Treating synthetic data as free quality without filtering, verification or diversity checks."
  ],
  "checklist": [
   "When to fine-tune vs prompt vs RAG, and why fine-tuning is poor at injecting facts",
   "Types of fine-tuning: continued pre-training, SFT, preference alignment, RL on verifiable rewards; full vs PEFT",
   "Base vs instruct model as a starting point",
   "SFT data format, chat templates, loss masking, packing",
   "Typical SFT hyperparameters for full fine-tuning vs LoRA",
   "Gradient accumulation and gradient checkpointing",
   "GPU memory for inference and for full fine-tuning (≈16 bytes/param + activations); ZeRO/FSDP",
   "LoRA formula, initialisation, rank, alpha, target modules, merging",
   "QLoRA: NF4, double quantization, paged optimizers",
   "Building and cleaning a fine-tuning dataset; synthetic data and its risks",
   "Overfitting and catastrophic forgetting: symptoms and mitigations",
   "RLHF pipeline: reward model (Bradley-Terry), PPO, KL penalty, reward hacking",
   "DPO loss and how it differs from PPO; KTO, ORPO, SimPO, IPO in one line each",
   "GRPO and why it suits reasoning models",
   "Evaluating a fine-tune; distillation; model merging (SLERP, TIES, DARE); multi-LoRA serving"
  ]
 }
]);
