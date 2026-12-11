// r6 quiz MCQs: [topic, question, options, correctIndex, explanation, difficulty]
window.MCQ = window.MCQ || [];
window.MCQ.push(...[
 [
  "llm",
  "Decoder-only models such as GPT and Llama are pretrained with which objective?",
  [
   "Masked language modeling",
   "Next-sentence prediction",
   "Contrastive image–text matching",
   "Next-token prediction (causal language modeling)"
  ],
  3,
  "Each position predicts the following token given only the tokens before it.",
  "E"
 ],
 [
  "llm",
  "What does the causal mask in a decoder self-attention layer prevent?",
  [
   "Each position attending to earlier tokens",
   "Gradients reaching the embedding layer",
   "Each position attending to tokens that come after it",
   "Attention to the system prompt"
  ],
  2,
  "Future positions get −∞ logits so generation cannot peek ahead.",
  "E"
 ],
 [
  "llm",
  "What is the main benefit of Mixture-of-Experts (MoE) layers?",
  [
   "Lower memory to store the weights",
   "Many more total parameters while only a few experts run per token",
   "Attention becomes linear in sequence length",
   "No need for a router network"
  ],
  1,
  "A router picks top-k experts per token, so compute per token stays small, but all experts must still be held in memory.",
  "M"
 ],
 [
  "llm",
  "What do residual connections in a Transformer block mainly provide?",
  [
   "A direct path for gradients through very deep stacks",
   "Causality between positions",
   "A replacement for normalization",
   "A smaller vocabulary"
  ],
  0,
  "x + f(x) lets signals and gradients bypass each sub-layer, making deep networks trainable.",
  "E"
 ],
 [
  "llm",
  "Why do most modern LLMs use Pre-LayerNorm rather than Post-LayerNorm?",
  [
   "It trains more stably at depth with less sensitivity to warmup",
   "It uses fewer parameters",
   "It makes attention cost linear",
   "It removes the need for residual connections"
  ],
  0,
  "Normalizing before each sub-layer keeps the residual stream well-behaved in deep models.",
  "M"
 ],
 [
  "llm",
  "SwiGLU, used in Llama-family models, is a variant of what?",
  [
   "A tokenizer merge rule",
   "An attention normalization",
   "A gated activation in the feed-forward (MLP) block",
   "A positional encoding"
  ],
  2,
  "SwiGLU multiplies a Swish-activated projection by a linear gate inside the FFN.",
  "M"
 ],
 [
  "llm",
  "How does RMSNorm differ from LayerNorm?",
  [
   "It is applied only to attention logits",
   "It has no learnable parameters at all",
   "It normalizes across the batch",
   "It skips mean-centering and rescales by the root mean square only"
  ],
  3,
  "Dropping the mean subtraction makes it cheaper with similar quality; it keeps a learnable gain.",
  "M"
 ],
 [
  "llm",
  "With model dimension d and h attention heads, what is the usual per-head dimension?",
  [
   "d",
   "d / h",
   "d × h",
   "√d"
  ],
  1,
  "Heads split the model dimension so total attention cost is similar to one full-width head.",
  "E"
 ],
 [
  "llm",
  "How does FlashAttention speed up exact attention?",
  [
   "It drops attention heads at random",
   "It approximates attention with a low-rank matrix",
   "It tiles the computation so the full n×n score matrix is never written to GPU HBM",
   "It quantizes Q and K to INT4"
  ],
  2,
  "It is IO-aware: computing softmax blockwise in fast on-chip SRAM cuts memory traffic while staying exact.",
  "M"
 ],
 [
  "llm",
  "Sliding-window attention (as in Mistral 7B) lets each token attend to…",
  [
   "Only tokens in the same sentence",
   "A random subset of tokens",
   "Only the first token",
   "A fixed number of the most recent tokens in each layer"
  ],
  3,
  "Cost per token is bounded by the window; stacking layers still lets information travel further back.",
  "M"
 ],
 [
  "llm",
  "Why can RoPE models have their context extended after pretraining with methods like position interpolation or YaRN?",
  [
   "They rescale rotary positions/frequencies so long sequences map into ranges seen in training",
   "They retrain the tokenizer",
   "They remove positional information entirely",
   "They add new attention heads"
  ],
  0,
  "Rescaling plus a short fine-tune avoids extrapolating to unseen rotation angles.",
  "H"
 ],
 [
  "llm",
  "What is in-context learning?",
  [
   "Retrieving documents into the context",
   "Doing a task from instructions or examples in the prompt without updating weights",
   "Fine-tuning on a few labeled examples",
   "Learning from human preference data"
  ],
  1,
  "The model adapts its behavior purely from the prompt at inference time.",
  "E"
 ],
 [
  "llm",
  "Which decoding method is deterministic and keeps the k highest-scoring partial sequences at each step?",
  [
   "Nucleus sampling",
   "Temperature sampling",
   "Top-k sampling",
   "Beam search"
  ],
  3,
  "Beam search expands and prunes candidates by cumulative log-probability without randomness.",
  "E"
 ],
 [
  "llm",
  "How does a frequency or repetition penalty work?",
  [
   "It raises the temperature over time",
   "It truncates the context window",
   "It lowers the logits of tokens that have already appeared",
   "It removes the stop sequence"
  ],
  2,
  "Penalizing repeated tokens discourages loops and verbatim repetition.",
  "E"
 ],
 [
  "llm",
  "How do encoder-decoder models like T5 differ from decoder-only models?",
  [
   "The decoder cross-attends to the encoder's representation of the input",
   "They can only do classification",
   "They use no positional information",
   "They have no self-attention"
  ],
  0,
  "The encoder reads the input bidirectionally; the decoder generates while attending to it.",
  "M"
 ],
 [
  "llm",
  "ALiBi encodes position by…",
  [
   "Sinusoids added to the input embeddings",
   "Adding a bias to attention scores that grows linearly with token distance",
   "Rotating query and key vectors",
   "Learned absolute position embeddings"
  ],
  1,
  "Per-head linear distance penalties need no position embeddings and extrapolate to longer inputs.",
  "H"
 ],
 [
  "llm",
  "Multi-Query Attention (MQA) uses…",
  [
   "A single query head for all key/value heads",
   "No key/value projections at all",
   "A single shared key/value head for all query heads",
   "A separate key/value head per query head"
  ],
  2,
  "Sharing one K/V head shrinks the KV cache the most; GQA is the middle ground.",
  "M"
 ],
 [
  "tok",
  "In BERT's WordPiece tokenizer, how are subword continuations marked?",
  [
   "With a \"</w>\" suffix",
   "With a \"##\" prefix",
   "With a \"▁\" prefix",
   "With a \"Ġ\" prefix"
  ],
  1,
  "E.g. \"playing\" → \"play\", \"##ing\". GPT-2 marks leading spaces with Ġ; SentencePiece uses ▁.",
  "M"
 ],
 [
  "tok",
  "What is a defining feature of SentencePiece?",
  [
   "It lowercases and strips accents by design",
   "It splits text on spaces before tokenizing",
   "It operates on images",
   "It works on raw text and encodes whitespace as a symbol (▁), so no language-specific pre-tokenization is needed"
  ],
  3,
  "Treating spaces as ordinary symbols makes it language-agnostic and reversible.",
  "M"
 ],
 [
  "tok",
  "How does Unigram LM tokenization (an option in SentencePiece) build its vocabulary?",
  [
   "Starts from a large candidate set and prunes tokens whose removal least hurts corpus likelihood",
   "Uses a fixed character set only",
   "Repeatedly merges the most frequent pair",
   "Hashes words into buckets"
  ],
  0,
  "It is the opposite direction to BPE, which grows the vocabulary by merges.",
  "H"
 ],
 [
  "tok",
  "What does each step of BPE training do?",
  [
   "Merges the most frequent adjacent symbol pair into a new token",
   "Removes the rarest token",
   "Splits the longest word",
   "Clusters embeddings with k-means"
  ],
  0,
  "Merges repeat until the target vocabulary size is reached.",
  "E"
 ],
 [
  "tok",
  "Why do LLMs often miscount letters in a word like \"strawberry\"?",
  [
   "The vocabulary is too small",
   "They see subword tokens, not individual characters",
   "Temperature is too high",
   "RoPE distorts character order"
  ],
  1,
  "A word may be one or two tokens, so character-level facts are not directly visible.",
  "E"
 ],
 [
  "tok",
  "What do Matryoshka (MRL) embeddings allow?",
  [
   "Nesting documents inside each other",
   "Only binary vectors",
   "Truncating vectors to a shorter prefix with modest quality loss",
   "Variable-length tokenization"
  ],
  2,
  "Training packs the most information into early dimensions, so you can trade size for accuracy.",
  "M"
 ],
 [
  "tok",
  "In contrastive training of embedding models with in-batch negatives (InfoNCE), what happens?",
  [
   "The model predicts the next token",
   "The model reconstructs its input",
   "All vectors are forced to the same norm and nothing else",
   "Query–positive pairs are pulled together and other items in the batch pushed apart"
  ],
  3,
  "Other examples in the batch serve as cheap negatives; larger batches usually help.",
  "M"
 ],
 [
  "tok",
  "What is a key property of a bi-encoder retriever?",
  [
   "It is slower but more accurate than a cross-encoder",
   "Query and document attend to each other jointly",
   "It cannot use cosine similarity",
   "Query and documents are encoded separately, so document vectors can be precomputed"
  ],
  3,
  "Precomputed vectors make ANN search possible; cross-encoders must score each pair at query time.",
  "E"
 ],
 [
  "tok",
  "What are hard negatives in embedding fine-tuning?",
  [
   "Non-relevant passages that look similar to the query and score high",
   "Randomly sampled documents",
   "Exact duplicates of the positive",
   "Empty strings"
  ],
  0,
  "Training on confusable negatives teaches finer distinctions than random negatives.",
  "M"
 ],
 [
  "tok",
  "You switch to a new embedding model in production. What must you do?",
  [
   "Nothing; vector spaces are universal",
   "Only re-normalize existing vectors",
   "Re-embed the whole corpus, because vectors from different models are not comparable",
   "Only change HNSW parameters"
  ],
  2,
  "Each model defines its own space; mixing them breaks similarity.",
  "E"
 ],
 [
  "tok",
  "Why do chat templates and special tokens (e.g. end-of-turn tokens) matter?",
  [
   "They encrypt the prompt",
   "Instruction-tuned models expect the exact role formatting used in their training",
   "The model ignores them",
   "They reduce API cost"
  ],
  1,
  "A wrong template degrades quality and can break stop conditions.",
  "M"
 ],
 [
  "tok",
  "Why does text in many non-English languages cost more tokens?",
  [
   "Attention costs differ by language",
   "Unicode characters are always 4 bytes",
   "Tokenizer vocabularies trained mostly on English have fewer merges for other scripts",
   "APIs charge more per language"
  ],
  2,
  "Fewer learned merges means more, shorter tokens for the same content.",
  "E"
 ],
 [
  "tok",
  "How do learned sparse embeddings such as SPLADE represent text?",
  [
   "Vocabulary-sized vectors with learned term weights, mostly zeros",
   "Image patches",
   "Dense 768-dimensional vectors",
   "Knowledge-graph triples"
  ],
  0,
  "They work with inverted indexes like BM25 but learn term expansion and weighting.",
  "H"
 ],
 [
  "prompt",
  "What is few-shot prompting?",
  [
   "Calling several models",
   "Putting a handful of input→output examples in the prompt",
   "Limiting the answer to a few tokens",
   "Fine-tuning on a few examples"
  ],
  1,
  "Examples show format and task without any training.",
  "E"
 ],
 [
  "prompt",
  "How does self-consistency improve reasoning accuracy?",
  [
   "Uses greedy decoding once",
   "Sets temperature to exactly 0",
   "Asks the model whether it is sure",
   "Samples several reasoning paths and takes the majority final answer"
  ],
  3,
  "Diverse chains that agree are more likely correct; it costs multiple calls.",
  "M"
 ],
 [
  "prompt",
  "How does Tree of Thoughts differ from chain-of-thought?",
  [
   "It removes reasoning to save tokens",
   "It reasons over images",
   "It explores and evaluates multiple branching reasoning steps with search and backtracking",
   "It uses one linear chain"
  ],
  2,
  "Candidate thoughts are scored and expanded like a search tree.",
  "M"
 ],
 [
  "prompt",
  "Where should stable instructions go to maximize provider prompt-cache hits?",
  [
   "Randomly ordered each call",
   "At the start of the prompt, with variable content after them",
   "At the very end",
   "In the middle"
  ],
  1,
  "Prompt caches match on an exact prefix; any early change invalidates the rest.",
  "M"
 ],
 [
  "prompt",
  "What is the most robust way to get reliably parseable JSON from an LLM?",
  [
   "Structured outputs / constrained decoding against a JSON schema",
   "Raising the temperature",
   "Asking politely for JSON",
   "Regex cleanup after generation only"
  ],
  0,
  "Constrained decoding makes invalid tokens impossible; still validate with a schema library.",
  "E"
 ],
 [
  "prompt",
  "Wrapping untrusted input in delimiters such as XML tags mainly helps because…",
  [
   "It encrypts the input",
   "It reduces token count",
   "It guarantees no prompt injection",
   "It separates data from instructions so the model is less likely to follow embedded commands"
  ],
  3,
  "Useful hygiene, but not a complete injection defense.",
  "M"
 ],
 [
  "prompt",
  "What does least-to-most prompting do?",
  [
   "Samples the least likely tokens",
   "Breaks a problem into simpler subproblems and solves them in order, feeding earlier answers forward",
   "Ranks examples by length",
   "Asks for the shortest possible answer"
  ],
  1,
  "Decomposition helps on tasks harder than the examples shown.",
  "H"
 ],
 [
  "prompt",
  "A role prompt such as \"You are a senior tax accountant\" mainly changes…",
  [
   "The model's stored knowledge",
   "The model weights",
   "Tone, vocabulary and framing, not knowledge the model lacks",
   "Guaranteed factual accuracy"
  ],
  2,
  "Personas steer style and focus; they don't add facts.",
  "E"
 ],
 [
  "prompt",
  "When is prompt chaining better than one large prompt?",
  [
   "When the model has a small vocabulary",
   "When latency must be absolutely minimal",
   "When you want the fewest API calls",
   "When steps are distinct and you want to validate or inspect intermediate outputs"
  ],
  3,
  "Chains are easier to debug and test per step, at the cost of more calls.",
  "M"
 ],
 [
  "prompt",
  "Why can the order of few-shot examples bias a classifier prompt?",
  [
   "Models show recency and majority-label effects from the examples",
   "The tokenizer reorders them",
   "RoPE scaling changes",
   "The KV cache evicts early examples"
  ],
  0,
  "Balance and shuffle labels and test several orderings.",
  "H"
 ],
 [
  "prompt",
  "What do jailbreaks such as \"DAN\" role-play prompts target?",
  [
   "The vector database",
   "API rate limits",
   "The model's safety and alignment behavior",
   "The tokenizer"
  ],
  2,
  "They try to get the model to ignore its policies through role-play or instruction override.",
  "E"
 ],
 [
  "prompt",
  "Negative instructions (\"don't mention X\") often work worse than…",
  [
   "Adding emojis",
   "Repeating them in capitals",
   "Lowering top-k",
   "Saying what to do instead"
  ],
  3,
  "Positive, specific instructions give the model a target behavior.",
  "E"
 ],
 [
  "prompt",
  "In grounded Q&A, telling the model to answer \"I don't know\" when the context lacks the answer mainly reduces…",
  [
   "Hallucinated answers",
   "Token cost",
   "Latency",
   "Prompt injection"
  ],
  0,
  "An explicit abstain path gives the model an acceptable alternative to guessing.",
  "E"
 ],
 [
  "prompt",
  "What is step-back prompting?",
  [
   "Undoing the last tool call",
   "Asking first for the general principle or concept behind a question, then answering using it",
   "Lowering temperature step by step",
   "Removing the system prompt"
  ],
  1,
  "Abstracting first can improve reasoning on detail-heavy questions.",
  "M"
 ],
 [
  "rag",
  "What does parent-document (small-to-big) retrieval do?",
  [
   "Matches on small chunks for precision, then passes their larger parent section to the LLM",
   "Indexes only document titles",
   "Retrieves the entire corpus",
   "Retrieves only parent folders"
  ],
  0,
  "Small chunks embed precisely; parents give the model enough context.",
  "M"
 ],
 [
  "rag",
  "Contextual retrieval (prepending a short document-aware context to each chunk before indexing) mainly fixes…",
  [
   "Slow generation",
   "Chunks losing meaning once separated from their document",
   "Tokenizer errors",
   "High vector-DB cost"
  ],
  1,
  "A chunk like \"revenue grew 3%\" gains the company and period it refers to.",
  "M"
 ],
 [
  "rag",
  "What is late chunking?",
  [
   "Chunking with zero overlap",
   "Embedding only the last chunk",
   "Chunking documents after the LLM answers",
   "Embedding the whole document with a long-context model, then pooling token embeddings per chunk"
  ],
  3,
  "Each chunk vector then reflects the surrounding document context.",
  "H"
 ],
 [
  "rag",
  "In RAGAS, what does context precision measure?",
  [
   "Answer fluency",
   "Retrieval latency",
   "Whether relevant retrieved chunks are ranked above irrelevant ones",
   "Whether the answer has citations"
  ],
  2,
  "It is a rank-aware precision of the retrieved context.",
  "M"
 ],
 [
  "rag",
  "What does the RAGAS context recall metric require?",
  [
   "No labels at all",
   "A reranker",
   "A reference (ground-truth) answer to check that its claims are supported by retrieved context",
   "A temperature of 0"
  ],
  2,
  "It measures whether retrieval found everything needed for the reference answer.",
  "M"
 ],
 [
  "rag",
  "What do corrective RAG (CRAG) and Self-RAG add to a basic pipeline?",
  [
   "Removing retrieval entirely",
   "Fine-tuning the embedding model",
   "A semantic cache",
   "A step that judges retrieved results and re-retrieves, refines, or falls back when they are poor"
  ],
  3,
  "Self-assessment of retrieval quality reduces answers built on bad context.",
  "H"
 ],
 [
  "rag",
  "What is multi-query retrieval?",
  [
   "Querying several LLMs",
   "Generating several rewrites of the question, retrieving for each, and merging the results",
   "Querying several tenants",
   "Splitting each document in two"
  ],
  1,
  "Different phrasings hit different relevant chunks, improving recall.",
  "E"
 ],
 [
  "rag",
  "For global questions such as \"What are the main themes across all reports?\", plain top-k RAG struggles. A known approach is…",
  [
   "GraphRAG-style community summaries or map-reduce over clusters",
   "BM25 only",
   "top-k = 3 with lower temperature",
   "A bigger embedding dimension"
  ],
  0,
  "Global questions need information aggregated from the whole corpus, not a few chunks.",
  "H"
 ],
 [
  "rag",
  "Dense retrieval misses exact error codes and SKUs. The usual fix is…",
  [
   "Raising temperature",
   "Increasing embedding dimension",
   "Removing stop words from the output",
   "Adding lexical BM25 search in a hybrid retriever"
  ],
  3,
  "Keyword search excels at rare exact strings that embeddings blur.",
  "E"
 ],
 [
  "rag",
  "What does applying metadata filters (date, product, region) before vector search do?",
  [
   "Replaces reranking",
   "Restricts candidates to valid documents and improves precision",
   "Always makes search slower",
   "Breaks approximate search"
  ],
  1,
  "Filters remove stale or out-of-scope content before ranking.",
  "E"
 ],
 [
  "rag",
  "A RAG answer cites a document that does not contain the cited claim. What failed?",
  [
   "Latency",
   "Retrieval recall",
   "Groundedness / citation faithfulness",
   "Tokenization"
  ],
  2,
  "The context was retrieved but the generator attributed a claim it doesn't support.",
  "M"
 ],
 [
  "rag",
  "How does agentic RAG differ from a fixed retrieve-then-generate pipeline?",
  [
   "An LLM decides when and what to retrieve, can use several tools, and can iterate",
   "It uses no LLM",
   "It always retrieves exactly once",
   "It relies on fine-tuning instead of retrieval"
  ],
  0,
  "The model plans queries and checks results, at higher cost and latency.",
  "E"
 ],
 [
  "rag",
  "Why is a cross-encoder reranker applied only to the top 50–100 candidates?",
  [
   "The corpus can't be tokenized",
   "ANN always returns exactly 100",
   "Rerankers only accept 100 inputs by law",
   "It scores each query–document pair jointly, which is too slow for millions of documents"
  ],
  3,
  "Cheap retrieval narrows the set; the expensive model refines it.",
  "M"
 ],
 [
  "vdb",
  "In HNSW, what does the parameter M control?",
  [
   "The vector dimension",
   "The number of neighbor links per node (memory vs recall)",
   "The number of IVF clusters",
   "The query-time candidate list size"
  ],
  1,
  "Higher M gives a denser graph: better recall, more memory and slower builds.",
  "M"
 ],
 [
  "vdb",
  "What does HNSW's ef_construction mainly affect?",
  [
   "Index build quality and build time",
   "Only query latency",
   "The number of shards",
   "Disk compression ratio"
  ],
  0,
  "A larger candidate list during insertion builds a better graph more slowly.",
  "M"
 ],
 [
  "vdb",
  "When is a flat (brute-force) index the right choice?",
  [
   "Billions of vectors on one machine",
   "When memory is extremely tight",
   "Small collections or when exact recall is required",
   "When deletes must be impossible"
  ],
  2,
  "Exact search is simple and fast enough up to roughly hundreds of thousands of vectors, especially on GPU.",
  "E"
 ],
 [
  "vdb",
  "Recall@k for an ANN index is usually measured against…",
  [
   "Human relevance labels",
   "BM25 results",
   "An LLM judge",
   "Exact nearest neighbors from brute-force search"
  ],
  3,
  "ANN recall checks how many true nearest neighbors the approximate search returns.",
  "M"
 ],
 [
  "vdb",
  "What is DiskANN (Vamana graph) designed for?",
  [
   "Billion-scale search with most of the index on SSD",
   "Tiny in-memory collections",
   "GPU-only search",
   "Sparse vectors only"
  ],
  0,
  "It keeps compressed vectors in RAM and the full graph on SSD with few disk reads per query.",
  "H"
 ],
 [
  "vdb",
  "Why do teams often choose pgvector?",
  [
   "It needs no index at all",
   "Vectors live in Postgres next to relational data, with SQL filters, joins and transactions",
   "It is the fastest option at billions of vectors",
   "It only runs on GPUs"
  ],
  1,
  "One database simplifies ops and permission filtering at small-to-medium scale.",
  "E"
 ],
 [
  "vdb",
  "What does binary quantization of embeddings store?",
  [
   "One byte per dimension",
   "One bit per vector",
   "One bit per dimension, often followed by rescoring with full-precision vectors",
   "Product-quantization codebook IDs"
  ],
  2,
  "32× smaller than float32; oversample and rescore to recover accuracy.",
  "M"
 ],
 [
  "vdb",
  "What is a risk of post-filtering (filtering after ANN search)?",
  [
   "Higher recall",
   "Returning fewer than k results when the filter removes most candidates",
   "Slower ingestion",
   "Losing the vector index"
  ],
  1,
  "Selective filters need pre-filtering or filter-aware ANN search.",
  "M"
 ],
 [
  "vdb",
  "How do many HNSW implementations handle deletes?",
  [
   "Deletes are never possible",
   "Rehash every vector",
   "Mark tombstones and periodically compact or rebuild",
   "Repair the graph instantly with no cost"
  ],
  2,
  "Graph removal is expensive, so deletions are deferred.",
  "H"
 ],
 [
  "vdb",
  "With unnormalized vectors, dot-product similarity also rewards…",
  [
   "Vector magnitude",
   "Token count",
   "Sparsity",
   "Number of dimensions"
  ],
  0,
  "Cosine ignores length; dot product doesn't, which some models are trained to use.",
  "M"
 ],
 [
  "vdb",
  "What is the safest multi-tenancy approach in a vector DB?",
  [
   "One shared index without filters",
   "Random document IDs",
   "Telling the LLM which tenant to use",
   "Per-tenant namespaces/collections or tenant filters enforced server-side"
  ],
  3,
  "Isolation must be enforced by the data layer, never by the prompt.",
  "E"
 ],
 [
  "vdb",
  "What does FAISS IVF-PQ combine?",
  [
   "Trees with hashes",
   "Coarse clustering into inverted lists plus product-quantized vector codes",
   "A graph with bitmaps",
   "BM25 with dense vectors"
  ],
  1,
  "IVF limits which lists are scanned; PQ compresses vectors so more fit in memory.",
  "M"
 ],
 [
  "vdb",
  "How does locality-sensitive hashing (LSH) find similar vectors?",
  [
   "Graph traversal",
   "Sorting all vectors",
   "Hash functions make similar vectors land in the same buckets with high probability",
   "k-means centroids"
  ],
  2,
  "Random projections are a classic LSH family for cosine similarity.",
  "M"
 ],
 [
  "ft",
  "What does supervised fine-tuning (SFT) on instruction data mainly teach?",
  [
   "Only safety refusals",
   "A new tokenizer",
   "Reliable new factual knowledge",
   "Following instructions and the expected response format and style"
  ],
  3,
  "SFT shapes behavior; injecting facts this way is unreliable compared with RAG.",
  "E"
 ],
 [
  "ft",
  "Which helps reduce catastrophic forgetting during fine-tuning?",
  [
   "Mixing in general data, using PEFT such as LoRA, and a lower learning rate",
   "A higher learning rate",
   "Many more epochs",
   "Removing the eval set"
  ],
  0,
  "Smaller, constrained updates and replay data preserve general skills.",
  "M"
 ],
 [
  "ft",
  "Why is LoRA's B matrix initialized to zero?",
  [
   "To reduce memory",
   "To train faster on GPUs",
   "To prevent overfitting entirely",
   "So the adapted model starts exactly equal to the base model"
  ],
  3,
  "BA = 0 at step 0, so training begins from the base model's behavior.",
  "M"
 ],
 [
  "ft",
  "What does merging a LoRA adapter into the base weights achieve?",
  [
   "Removes the extra adapter computation at inference",
   "Always breaks quantization",
   "Requires retraining",
   "Increases parameter count"
  ],
  0,
  "W' = W + (α/r)BA becomes a single matrix, so latency matches the base model.",
  "M"
 ],
 [
  "ft",
  "Which modules are most commonly targeted by LoRA in LLMs?",
  [
   "The softmax function",
   "Attention projections (q, k, v, o) and often the MLP projections",
   "Only LayerNorm weights",
   "Only the tokenizer embeddings"
  ],
  1,
  "Targeting all linear layers usually gives the best quality per trainable parameter.",
  "E"
 ],
 [
  "ft",
  "What is sequence packing in SFT?",
  [
   "Bundling several adapters",
   "Splitting batches across GPUs",
   "Concatenating several short examples into one sequence to cut padding waste",
   "Compressing weights"
  ],
  2,
  "Use attention masking or position resets so examples don't attend to each other where that matters.",
  "M"
 ],
 [
  "ft",
  "In chat SFT, loss is usually computed on…",
  [
   "User tokens only",
   "Padding tokens",
   "System prompt tokens only",
   "Assistant response tokens only"
  ],
  3,
  "Masking prompt tokens trains the model to produce answers, not to imitate users.",
  "M"
 ],
 [
  "ft",
  "How does GRPO (used in DeepSeek-R1-style training) differ from PPO?",
  [
   "It estimates advantages from a group of sampled responses instead of a learned value model",
   "It uses no reward at all",
   "It needs no sampling",
   "It is purely supervised"
  ],
  0,
  "Dropping the critic saves memory; rewards are normalized within each group.",
  "H"
 ],
 [
  "ft",
  "Reinforcement learning with verifiable rewards (RLVR) fits best for…",
  [
   "Open-ended creative writing",
   "Training tokenizers",
   "Math and coding tasks whose answers can be checked automatically",
   "Tasks with no ground truth"
  ],
  2,
  "A checker (unit tests, exact answer) gives a reliable reward without a learned reward model.",
  "M"
 ],
 [
  "ft",
  "Knowledge distillation trains a student model to…",
  [
   "Copy the teacher's weights",
   "Match the teacher's outputs (soft probabilities or generated responses)",
   "Prune half its own layers",
   "Quantize itself to INT4"
  ],
  1,
  "Students learn from teacher distributions or synthetic data at a fraction of the size.",
  "E"
 ],
 [
  "ft",
  "What is ORPO's key idea?",
  [
   "It needs a separate reward model",
   "It works only for images",
   "One-stage training combining SFT with an odds-ratio preference term, with no reference model",
   "It is a PPO variant"
  ],
  2,
  "It folds preference alignment into the SFT loss.",
  "H"
 ],
 [
  "ft",
  "When is fine-tuning preferred over RAG?",
  [
   "To cite sources",
   "To change behavior, format or style consistently, or specialize on a narrow task",
   "To add facts that change weekly",
   "To enforce per-user document permissions"
  ],
  1,
  "Knowledge that changes or needs citations belongs in retrieval.",
  "E"
 ],
 [
  "ft",
  "What is reward hacking in RLHF?",
  [
   "The policy exploits flaws in the reward model to score high without real quality gains",
   "Training data leaks into the test set",
   "A GPU fails mid-run",
   "The reward model overfits its training labels"
  ],
  0,
  "KL penalties, reward-model ensembles and human checks limit it.",
  "M"
 ],
 [
  "ft",
  "What does DoRA add on top of LoRA?",
  [
   "Dropout on adapters",
   "A dynamic rank schedule",
   "2-bit quantization",
   "Splits weights into magnitude and direction and applies LoRA to the direction"
  ],
  3,
  "Weight-decomposed adaptation often closes some of the gap to full fine-tuning.",
  "H"
 ],
 [
  "agents",
  "How does a plan-and-execute agent work?",
  [
   "It only critiques its own output",
   "It interleaves one thought and one action with no plan",
   "It drafts a plan first, executes the steps (often with cheaper models), and re-plans when needed",
   "It uses no tools"
  ],
  2,
  "Planning upfront reduces expensive reasoning calls per step.",
  "E"
 ],
 [
  "agents",
  "What does the Reflexion / self-reflection pattern do?",
  [
   "The agent critiques a failed attempt and stores lessons to retry better",
   "It caches tool outputs",
   "It mirrors the user's prompt",
   "It retrains its weights"
  ],
  0,
  "Verbal feedback in memory improves subsequent attempts without gradient updates.",
  "M"
 ],
 [
  "agents",
  "Which transports does the MCP specification define?",
  [
   "gRPC only",
   "stdio for local servers and Streamable HTTP for remote servers",
   "FTP and SMTP",
   "WebRTC only"
  ],
  1,
  "Streamable HTTP replaced the older HTTP+SSE transport in 2025.",
  "M"
 ],
 [
  "agents",
  "What message format does MCP use?",
  [
   "SOAP",
   "GraphQL",
   "Protocol Buffers",
   "JSON-RPC 2.0"
  ],
  3,
  "Requests, responses and notifications follow JSON-RPC 2.0.",
  "M"
 ],
 [
  "agents",
  "What is the Agent2Agent (A2A) protocol mainly for?",
  [
   "Model-to-tool calls only",
   "Tokenization",
   "Vector storage",
   "Communication between independent agents, including discovery via agent cards and task exchange"
  ],
  3,
  "MCP connects agents to tools/data; A2A connects agents to other agents.",
  "M"
 ],
 [
  "agents",
  "How is long-term agent memory usually implemented?",
  [
   "Facts persisted in a store (vector DB, KV or SQL) and retrieved when relevant",
   "It is never retrieved",
   "Inside the model weights at runtime",
   "As the current context window"
  ],
  0,
  "Short-term memory is the context; long-term memory needs storage plus retrieval.",
  "E"
 ],
 [
  "agents",
  "Why do tool names, descriptions and schemas matter so much?",
  [
   "They are compiled into the model",
   "Only humans read them",
   "The model picks tools and fills arguments based on them",
   "They set rate limits"
  ],
  2,
  "Clear, distinct descriptions reduce wrong tool calls.",
  "E"
 ],
 [
  "agents",
  "What does parallel tool calling allow?",
  [
   "The model to call itself recursively",
   "The model to request several independent tool calls in one turn so the app can run them concurrently",
   "Tools to run on the GPU",
   "Skipping tool results"
  ],
  1,
  "Results are returned together, cutting round trips.",
  "E"
 ],
 [
  "agents",
  "In the supervisor (orchestrator–worker) multi-agent pattern…",
  [
   "Only one agent ever runs",
   "There is no coordination",
   "A central agent routes subtasks to specialist agents and combines their results",
   "All agents vote on every step"
  ],
  2,
  "The supervisor owns planning and synthesis; workers stay focused.",
  "E"
 ],
 [
  "agents",
  "Why are multi-agent systems often more expensive than a single agent?",
  [
   "Each agent adds LLM calls and repeated context, multiplying tokens",
   "They require fine-tuning",
   "Each agent needs its own vector DB",
   "GPUs sit idle between agents"
  ],
  0,
  "Use multiple agents only when specialization or parallelism pays for itself.",
  "M"
 ],
 [
  "agents",
  "Why must agent tool actions be idempotent where possible?",
  [
   "It speeds up caching",
   "Retries after timeouts could otherwise repeat side effects such as double payments",
   "It reduces tokens",
   "JSON requires it"
  ],
  1,
  "Idempotency keys make retries safe.",
  "M"
 ],
 [
  "agents",
  "Evaluating an agent's trajectory means checking…",
  [
   "Tokenizer output",
   "GPU kernel traces",
   "Only total latency",
   "The sequence of tool calls and decisions, not just the final answer"
  ],
  3,
  "A right answer reached via unsafe or wasteful steps is still a problem.",
  "M"
 ],
 [
  "agents",
  "The \"lethal trifecta\" for agent data exfiltration combines…",
  [
   "Three different models",
   "High temperature, long context, many tools",
   "Access to private data, exposure to untrusted content, and a way to send data out",
   "GPU, CPU and RAM limits"
  ],
  2,
  "Removing any one leg (e.g. no external send) breaks the attack chain.",
  "H"
 ],
 [
  "eval",
  "BLEU is based on…",
  [
   "Modified n-gram precision with a brevity penalty",
   "Edit distance",
   "Embedding similarity",
   "n-gram recall only"
  ],
  0,
  "Precision is clipped by reference counts; short outputs are penalized.",
  "M"
 ],
 [
  "eval",
  "How does BERTScore compare a candidate and a reference?",
  [
   "By human ratings",
   "By greedily matching contextual token embeddings and averaging their similarity",
   "By perplexity",
   "By counting exact n-grams"
  ],
  1,
  "It credits paraphrases that n-gram metrics miss.",
  "M"
 ],
 [
  "eval",
  "Perplexity is defined as…",
  [
   "Accuracy on the next token",
   "1 / BLEU",
   "log of the number of tokens",
   "exp of the average negative log-likelihood per token"
  ],
  3,
  "PPL = exp(−(1/N) Σ log p(xᵢ | x₍<ᵢ₎)); lower is better.",
  "M"
 ],
 [
  "eval",
  "Lower perplexity on a held-out set means…",
  [
   "The model assigns higher probability to that text, which does not guarantee better task answers",
   "It always chats better",
   "It generates faster",
   "It hallucinates more"
  ],
  0,
  "Perplexity is a language-modeling measure, not a task-quality measure.",
  "E"
 ],
 [
  "eval",
  "How do you reduce position bias in pairwise LLM-as-judge comparisons?",
  [
   "Raise the judge's temperature",
   "Judge both orderings (A/B and B/A) and aggregate or count only consistent verdicts",
   "Prefer the longer answer",
   "Always put the better answer first"
  ],
  1,
  "Swapping exposes and cancels order preference.",
  "M"
 ],
 [
  "eval",
  "What does pass@k measure for code generation?",
  [
   "The average fraction of tests passed",
   "Passing exactly k tests",
   "The probability that at least one of k sampled solutions passes the unit tests",
   "Success on the k-th attempt only"
  ],
  2,
  "Unbiased estimate: 1 − C(n−c, k)/C(n, k) from n samples with c correct.",
  "M"
 ],
 [
  "eval",
  "What is benchmark contamination?",
  [
   "Noisy labels in training",
   "A bad tokenizer",
   "GPU numerical errors",
   "Test items leaking into training data, inflating scores"
  ],
  3,
  "Use private or freshly created eval sets to avoid it.",
  "E"
 ],
 [
  "eval",
  "What does MMLU measure?",
  [
   "Multiple-choice knowledge and reasoning across 57 subjects",
   "Code generation",
   "Inference latency",
   "Image captioning"
  ],
  0,
  "It is a broad academic knowledge benchmark.",
  "E"
 ],
 [
  "eval",
  "SelfCheckGPT detects hallucinations by…",
  [
   "Fine-tuning the model",
   "Always checking Wikipedia",
   "Reading only token logits",
   "Sampling several responses and flagging claims that are inconsistent across them"
  ],
  3,
  "Facts the model knows tend to be stable across samples; invented ones vary.",
  "H"
 ],
 [
  "eval",
  "Which is an online evaluation method?",
  [
   "Public benchmarks",
   "A golden dataset run in CI",
   "A/B tests and live user signals on production traffic",
   "Unit tests on prompts"
  ],
  2,
  "Offline evals gate releases; online evals confirm real-world impact.",
  "E"
 ],
 [
  "eval",
  "What makes a good golden dataset for an LLM app?",
  [
   "Generated once and never updated",
   "Real user intents including edge and adversarial cases, versioned and refreshed over time",
   "Only easy examples",
   "Production secrets for realism"
  ],
  1,
  "Coverage of real traffic matters more than size.",
  "E"
 ],
 [
  "eval",
  "What does the Exact Match (EM) metric score?",
  [
   "Partial credit per token",
   "Semantic similarity",
   "1 only if the normalized prediction equals the reference, else 0",
   "Recall of key facts"
  ],
  2,
  "Common in extractive QA alongside token-level F1.",
  "E"
 ],
 [
  "eval",
  "What does Cohen's kappa measure?",
  [
   "Latency percentiles",
   "Agreement between two raters corrected for chance",
   "Perplexity",
   "Translation quality"
  ],
  1,
  "κ = (pₒ − pₑ)/(1 − pₑ); used to validate judges against humans.",
  "M"
 ],
 [
  "infer",
  "Time to first token (TTFT) is dominated by…",
  [
   "Queueing plus the prefill pass over the prompt",
   "Decode speed",
   "Detokenization",
   "Output length"
  ],
  0,
  "Long prompts mean longer prefill; prefix caching and shorter prompts help.",
  "E"
 ],
 [
  "infer",
  "Increasing the decode batch size on a GPU generally…",
  [
   "Has no effect",
   "Reduces KV-cache memory",
   "Lowers both throughput and latency",
   "Raises total throughput but can increase per-request latency"
  ],
  3,
  "Decode is memory-bound, so batching amortizes weight reads until compute or memory saturate.",
  "M"
 ],
 [
  "infer",
  "Tensor parallelism splits…",
  [
   "Requests across replicas",
   "Individual weight matrices across GPUs within each layer",
   "Consecutive layers across GPUs",
   "The tokenizer vocabulary"
  ],
  1,
  "Needs fast interconnect (NVLink) because GPUs exchange activations every layer.",
  "M"
 ],
 [
  "infer",
  "Pipeline parallelism splits…",
  [
   "Consecutive groups of layers across GPUs as stages",
   "Each weight matrix across GPUs",
   "Tokens across GPUs",
   "Attention heads only"
  ],
  0,
  "Stages pass activations forward; micro-batching reduces idle bubbles.",
  "M"
 ],
 [
  "infer",
  "What does prefix caching in vLLM reuse?",
  [
   "Final answers to identical prompts",
   "Model weights",
   "Embedding vectors",
   "KV-cache blocks for prompt prefixes shared across requests"
  ],
  3,
  "Shared system prompts or documents skip recomputation in prefill.",
  "M"
 ],
 [
  "infer",
  "What is chunked prefill?",
  [
   "Chunking documents for RAG",
   "Compressing the KV cache",
   "Splitting a long prompt's prefill into chunks interleaved with decode steps",
   "Splitting weights into chunks"
  ],
  2,
  "It prevents one long prompt from stalling token generation for others.",
  "H"
 ],
 [
  "infer",
  "Disaggregated LLM serving separates…",
  [
   "Training and inference",
   "Tokenizer and model",
   "Prefill and decode onto different GPU pools",
   "CPU and RAM"
  ],
  2,
  "Prefill is compute-bound and decode is memory-bound, so each pool can be sized and tuned separately.",
  "H"
 ],
 [
  "infer",
  "What does AWQ quantization protect?",
  [
   "A small fraction of salient weight channels, identified from activation magnitudes",
   "All embeddings in FP32",
   "The KV cache",
   "LayerNorm statistics"
  ],
  0,
  "Scaling salient channels before 4-bit quantization keeps accuracy close to FP16.",
  "H"
 ],
 [
  "infer",
  "What does FP8 inference on Hopper-class GPUs mainly give you?",
  [
   "4× compression with no loss",
   "About half the weight memory of FP16 and higher tensor-core throughput with small quality loss",
   "CPU-only execution",
   "Guaranteed lossless output"
  ],
  1,
  "FP8 (E4M3 for weights/activations) is a common production format on H100/H200.",
  "M"
 ],
 [
  "infer",
  "How does quantizing the KV cache (e.g. FP8) help serving?",
  [
   "It blocks prompt injection",
   "It shrinks the model weights",
   "It speeds up the tokenizer",
   "More concurrent sequences or longer contexts fit in GPU memory"
  ],
  3,
  "The KV cache often dominates memory at long context and high concurrency.",
  "M"
 ],
 [
  "infer",
  "How do Medusa and EAGLE speed up decoding?",
  [
   "Pruning half the layers",
   "Lightweight draft heads propose several tokens that the base model verifies in one pass",
   "Quantizing to 1 bit",
   "Skipping prefill"
  ],
  1,
  "Self-speculation avoids a separate draft model.",
  "H"
 ],
 [
  "infer",
  "Why does max output length drive cost so strongly?",
  [
   "Prompt caching applies to outputs",
   "Input always dominates cost",
   "Output tokens are priced higher than input tokens and generated one at a time",
   "Output tokens are free"
  ],
  2,
  "Constrain verbosity and set sensible max_tokens.",
  "E"
 ],
 [
  "infer",
  "A 7B model in FP16 needs about 14 GB for weights. On a 24 GB GPU, roughly how much is left for KV cache and activations?",
  [
   "Nothing",
   "About 24 GB",
   "About 50 GB",
   "About 8–10 GB"
  ],
  3,
  "24 − 14 = 10 GB, minus framework overhead.",
  "E"
 ],
 [
  "infer",
  "How does a model cascade or router cut cost?",
  [
   "Easy requests go to a small model; hard or low-confidence ones escalate to a larger model",
   "Weights are cached on the client",
   "Every request goes to the largest model",
   "Requests are routed randomly"
  ],
  0,
  "Most traffic is often simple enough for a cheaper model.",
  "E"
 ],
 [
  "ops",
  "Why version prompts like code?",
  [
   "It reduces token usage",
   "GPUs require it",
   "Prompt changes alter behavior, so outputs must be traceable to an exact prompt that can be rolled back",
   "Only for legal reasons"
  ],
  2,
  "Store prompts with IDs, evals and changelogs.",
  "E"
 ],
 [
  "ops",
  "What does LLM tracing (LangSmith, Langfuse, Arize Phoenix) record?",
  [
   "Only GPU kernels",
   "Only errors",
   "Model weights",
   "Nested spans of LLM, tool and retrieval calls with inputs, outputs, tokens and latency"
  ],
  3,
  "Traces make multi-step failures debuggable.",
  "E"
 ],
 [
  "ops",
  "What is a shadow deployment of a new model?",
  [
   "It runs only in staging",
   "It runs on live traffic in parallel but its outputs are not shown to users",
   "It serves 5% of users",
   "It disables logging"
  ],
  1,
  "Compare outputs and costs safely before any user exposure.",
  "M"
 ],
 [
  "ops",
  "What is a canary release?",
  [
   "A small share of traffic goes to the new version while metrics are watched before full rollout",
   "Offline evaluation only",
   "A permanent 50/50 test",
   "Switching all traffic at once"
  ],
  0,
  "Automatic rollback if error or quality metrics regress.",
  "E"
 ],
 [
  "ops",
  "What does a circuit breaker do for an LLM provider integration?",
  [
   "Stops calling a failing provider for a cooldown and routes to a fallback",
   "Raises the temperature",
   "Retries forever",
   "Caches error messages as answers"
  ],
  0,
  "It prevents piling load onto an unhealthy dependency.",
  "E"
 ],
 [
  "ops",
  "Why do token-per-minute (TPM) limits behave differently from request-per-minute (RPM) limits?",
  [
   "TPM applies only to embeddings",
   "Long prompts use up TPM quota even at the same request count",
   "TPM ignores input tokens",
   "They are identical"
  ],
  1,
  "Capacity planning must model token volume, not just request counts.",
  "M"
 ],
 [
  "ops",
  "How might data drift show up in an LLM application?",
  [
   "Model weights changing on their own",
   "GPU temperature rising",
   "Token prices dropping",
   "User query topics or embedding distribution shifting away from the eval set"
  ],
  3,
  "Monitor query clusters and refresh the golden set.",
  "M"
 ],
 [
  "ops",
  "When should PII be redacted from LLM logs?",
  [
   "Never",
   "Only inside prompts",
   "Before logs are stored, with access controls and retention limits",
   "After a breach"
  ],
  2,
  "Logs are a common leakage path; redact at write time.",
  "E"
 ],
 [
  "ops",
  "Why pin a dated model snapshot instead of a floating alias?",
  [
   "To avoid silent behavior changes when the provider updates the alias",
   "It is faster",
   "It is cheaper",
   "Streaming requires it"
  ],
  0,
  "Upgrade deliberately after running evals.",
  "M"
 ],
 [
  "ops",
  "Why is cost per successful task a better KPI than cost per request?",
  [
   "They are always equal",
   "It is easier to compute",
   "Providers bill per task",
   "Cheap requests that fail or need retries can cost more overall"
  ],
  3,
  "Measure the cost to actually complete the user's job.",
  "M"
 ],
 [
  "ops",
  "Streaming responses mainly improve…",
  [
   "Total token cost",
   "Answer accuracy",
   "Perceived latency, since users see tokens as they are generated",
   "GPU throughput"
  ],
  2,
  "Total generation time is similar; time to first visible output drops.",
  "E"
 ],
 [
  "ops",
  "What is a blue-green deployment?",
  [
   "Running in shadow mode",
   "Two full environments, with traffic switched at once and instant rollback by switching back",
   "Gradually shifting a percentage of traffic",
   "No rollback path"
  ],
  1,
  "Simple and safe, but needs double capacity during the switch.",
  "M"
 ],
 [
  "ops",
  "Collected thumbs-down conversations are most valuable when…",
  [
   "Deleted to save space",
   "Triaged, labeled, and added to the eval set or training data",
   "Ignored",
   "Shown to other users"
  ],
  1,
  "Production failures are the best source of regression tests.",
  "E"
 ],
 [
  "safety",
  "What is Llama Guard?",
  [
   "A network firewall",
   "A tokenizer",
   "A vector database",
   "An LLM fine-tuned to classify prompts and responses against a safety taxonomy"
  ],
  3,
  "It is used as an input/output safety classifier around another model.",
  "E"
 ],
 [
  "safety",
  "What is LLM red teaming?",
  [
   "Color-coding risk levels",
   "Labeling training data",
   "Adversarially probing a model to find harmful or unsafe behaviors before release",
   "Load testing"
  ],
  2,
  "Combines manual experts with automated attack generation.",
  "E"
 ],
 [
  "safety",
  "What is a data poisoning attack?",
  [
   "Inserting malicious examples into training, fine-tuning or retrieval data to change behavior",
   "Flooding the API with requests",
   "Ordinary overfitting",
   "Abusing prompt caching"
  ],
  0,
  "RAG corpora and scraped data are common poisoning surfaces.",
  "M"
 ],
 [
  "safety",
  "What does a membership inference attack try to determine?",
  [
   "The model's weights",
   "How to inject prompts",
   "How to change outputs",
   "Whether a specific record was in the model's training data"
  ],
  3,
  "Overfit models leak membership through confidence differences.",
  "H"
 ],
 [
  "safety",
  "How does DP-SGD provide differential privacy during training?",
  [
   "Clips per-example gradients and adds calibrated noise",
   "Deletes PII before training",
   "Uses federated learning only",
   "Encrypts the dataset"
  ],
  0,
  "Bounding each example's influence plus noise gives a formal privacy guarantee.",
  "H"
 ],
 [
  "safety",
  "In the OWASP Top 10 for LLM Applications (2025), what is LLM01?",
  [
   "Weak passwords",
   "Prompt injection",
   "SQL injection",
   "Denial of service"
  ],
  1,
  "Prompt injection has held the top spot in OWASP's LLM list.",
  "M"
 ],
 [
  "safety",
  "What does the \"excessive agency\" risk refer to?",
  [
   "Outputs that are too long",
   "Slow responses",
   "Giving an LLM too many permissions, tools or autonomy, so a bad output causes harmful actions",
   "Having too few tools"
  ],
  2,
  "Limit scope, require approvals and log actions.",
  "M"
 ],
 [
  "safety",
  "How do statistical text watermarks (e.g. green-list tokens) work?",
  [
   "Visible tags are added to text",
   "Sampling is nudged toward a secret pseudo-random token subset so the text can be detected statistically",
   "The text is encrypted",
   "Certain words are deleted"
  ],
  1,
  "Detection tests whether green tokens appear more than chance; paraphrasing weakens it.",
  "H"
 ],
 [
  "safety",
  "How is sensitive information disclosure best mitigated?",
  [
   "Tell the model not to reveal secrets",
   "Raise temperature",
   "Keep secrets out of prompts and training data, filter outputs, and enforce access control on retrieval",
   "Use longer prompts"
  ],
  2,
  "Assume anything in the context can be extracted.",
  "E"
 ],
 [
  "safety",
  "How does the EU AI Act classify AI systems?",
  [
   "By risk level: unacceptable, high, limited (transparency) and minimal",
   "By country of origin",
   "By model size only",
   "By price"
  ],
  0,
  "Obligations scale with risk; general-purpose AI models have separate duties.",
  "M"
 ],
 [
  "safety",
  "What does counterfactual bias testing do?",
  [
   "Translates prompts",
   "Swaps models",
   "Randomly replaces tokens",
   "Swaps demographic attributes in otherwise identical prompts and compares outputs"
  ],
  3,
  "Differences in outcomes reveal attribute-dependent behavior.",
  "M"
 ],
 [
  "safety",
  "Human-in-the-loop approval matters most for…",
  [
   "Spell checks",
   "Read-only searches",
   "Summaries",
   "Irreversible or high-impact actions such as payments, deletions and external emails"
  ],
  3,
  "Gate write actions; let low-risk reads run automatically.",
  "E"
 ],
 [
  "safety",
  "What is the right defense against system prompt leakage?",
  [
   "A \"never reveal this\" instruction",
   "Assume the system prompt can be extracted; keep secrets and authorization logic out of it",
   "A longer system prompt",
   "Base64-encoding the prompt"
  ],
  1,
  "Authorization belongs in code, not in text the model can repeat.",
  "M"
 ],
 [
  "ml",
  "A high-variance model typically…",
  [
   "Fits training data well but generalizes poorly (overfits)",
   "Must be linear",
   "Has high bias",
   "Underfits the training data"
  ],
  0,
  "Regularization, more data or simpler models reduce variance.",
  "E"
 ],
 [
  "ml",
  "What does L1 regularization tend to do?",
  [
   "Shrink all weights evenly but never to zero",
   "Increase variance",
   "Drive some weights exactly to zero, giving sparsity",
   "Normalize inputs"
  ],
  2,
  "The L1 penalty's corner at zero produces sparse solutions; L2 shrinks smoothly.",
  "E"
 ],
 [
  "ml",
  "What happens to (inverted) dropout at inference time?",
  [
   "Units are dropped at random as in training",
   "It is turned off; activations were already rescaled during training",
   "Activations are doubled",
   "Half the units are dropped"
  ],
  1,
  "model.eval() disables dropout in PyTorch.",
  "M"
 ],
 [
  "ml",
  "Batch normalization normalizes each feature over…",
  [
   "The features of a single example",
   "The tokens of a sequence only",
   "The attention heads",
   "The examples in the mini-batch"
  ],
  3,
  "LayerNorm normalizes across features of one example, which is why Transformers prefer it.",
  "M"
 ],
 [
  "ml",
  "Adam combines…",
  [
   "Momentum (first moment) with per-parameter adaptive step sizes (second moment), plus bias correction",
   "Plain SGD with a fixed step",
   "Newton's method",
   "L1 and L2 penalties"
  ],
  0,
  "Typical defaults: β₁ = 0.9, β₂ = 0.999.",
  "M"
 ],
 [
  "ml",
  "How does AdamW differ from Adam with an L2 penalty?",
  [
   "It uses an L1 penalty",
   "It has no bias correction",
   "It decouples weight decay from the adaptive gradient update",
   "It has no momentum"
  ],
  2,
  "In Adam, L2 gets rescaled by the adaptive denominator; AdamW applies decay directly to weights.",
  "H"
 ],
 [
  "ml",
  "Why use learning-rate warmup?",
  [
   "Early updates are noisy, so starting with a small LR stabilizes training",
   "The tokenizer requires it",
   "It prevents overfitting at the end",
   "It saves memory"
  ],
  0,
  "Especially important for Transformers with Adam.",
  "M"
 ],
 [
  "ml",
  "For softmax with cross-entropy loss, the gradient with respect to the logits is…",
  [
   "Always zero",
   "Predicted probabilities minus the one-hot target",
   "log of the probabilities",
   "Target minus logits squared"
  ],
  1,
  "∂L/∂z = p − y, a clean and stable gradient.",
  "H"
 ],
 [
  "ml",
  "ROC-AUC equals the probability that…",
  [
   "Precision times recall exceeds 0.5",
   "Accuracy is above 0.5",
   "A random positive example is scored higher than a random negative example",
   "F1 exceeds 0.5"
  ],
  2,
  "It is threshold-independent but can look optimistic under heavy imbalance.",
  "M"
 ],
 [
  "ml",
  "The F1 score is…",
  [
   "The arithmetic mean of precision and recall",
   "The geometric mean of precision and recall",
   "Precision times recall",
   "The harmonic mean of precision and recall"
  ],
  3,
  "F1 = 2PR/(P + R).",
  "E"
 ],
 [
  "ml",
  "What does k-fold cross-validation do?",
  [
   "Trains k models, each validated on a different held-out fold, and averages the scores",
   "Predicts k classes",
   "Selects k features",
   "Trains for k epochs"
  ],
  0,
  "Gives a more reliable estimate than one split.",
  "E"
 ],
 [
  "ml",
  "What is gradient clipping used for?",
  [
   "Speeding up tokenization",
   "Fixing vanishing gradients",
   "Creating sparsity",
   "Preventing exploding gradients by capping the gradient norm"
  ],
  3,
  "Common in RNN and LLM training, e.g. max norm 1.0.",
  "E"
 ],
 [
  "ml",
  "Which is an example of data leakage?",
  [
   "Using a validation set for early stopping",
   "Shuffling training data",
   "Fitting a scaler on the full dataset before the train/test split",
   "Stratified splitting"
  ],
  2,
  "Test-set statistics leak into training, inflating scores.",
  "M"
 ],
 [
  "ml",
  "How does gradient boosting (e.g. XGBoost) build its trees?",
  [
   "As one very deep tree",
   "Sequentially, each new tree fitting the gradients/residuals of the current ensemble",
   "Independently on bootstrap samples",
   "By k-means clustering"
  ],
  1,
  "Independent trees on bootstraps is random forest (bagging).",
  "M"
 ],
 [
  "python",
  "What does using `yield` inside a function create?",
  [
   "An async coroutine in every case",
   "A class",
   "A thread",
   "A generator that produces values lazily"
  ],
  3,
  "Values are produced on demand, saving memory.",
  "E"
 ],
 [
  "python",
  "What is the pitfall of `def f(x, acc=[]):`?",
  [
   "A new list is created each call",
   "The same list object is shared across all calls",
   "The list becomes a tuple",
   "It is a syntax error"
  ],
  1,
  "Defaults are evaluated once; use `acc=None` and create the list inside.",
  "E"
 ],
 [
  "python",
  "With `asyncio.gather(*tasks)` and the default `return_exceptions=False`, what happens if one task raises?",
  [
   "It returns None for that task",
   "All other tasks are cancelled and results returned",
   "The first exception propagates to the awaiter, and the other tasks keep running (not cancelled)",
   "The exception is silently ignored"
  ],
  2,
  "Use return_exceptions=True or asyncio.TaskGroup (3.11+) for structured handling.",
  "H"
 ],
 [
  "python",
  "What happens if you call a blocking function like `requests.get` inside `async def` code?",
  [
   "It blocks the event loop, stalling all other coroutines",
   "It runs concurrently automatically",
   "It raises an error",
   "asyncio moves it to a thread automatically"
  ],
  0,
  "Use an async client (httpx, aiohttp) or offload to a thread.",
  "M"
 ],
 [
  "python",
  "How do you run a blocking call from async code without blocking the event loop?",
  [
   "Call `asyncio.run()` inside the coroutine",
   "`await fn()` on the sync function",
   "`await asyncio.to_thread(fn, *args)`",
   "`await asyncio.sleep(fn)`"
  ],
  2,
  "to_thread (Python 3.9+) runs it in the default thread pool.",
  "M"
 ],
 [
  "python",
  "What is Pydantic commonly used for in LLM apps?",
  [
   "Serving models",
   "Validating and parsing structured outputs and tool arguments into typed models",
   "Vector search",
   "Tokenization"
  ],
  1,
  "`Model.model_validate_json(text)` raises clear errors on bad output.",
  "E"
 ],
 [
  "python",
  "`functools.lru_cache` requires the function's arguments to be…",
  [
   "Numbers",
   "Strings",
   "Mutable",
   "Hashable"
  ],
  3,
  "Arguments form the cache key, so lists and dicts must be converted (e.g. to tuples).",
  "M"
 ],
 [
  "python",
  "How do a list comprehension and a generator expression differ in memory?",
  [
   "The generator yields lazily with roughly constant memory; the list builds everything at once",
   "They are the same",
   "The generator copies the data twice",
   "The list is lazier"
  ],
  0,
  "Use generators to stream large files or results.",
  "E"
 ],
 [
  "python",
  "What does a `with` statement guarantee?",
  [
   "Thread safety",
   "Faster execution",
   "The context manager's `__exit__` cleanup runs even if an exception occurs",
   "Type checking"
  ],
  2,
  "Used for files, locks, DB sessions and HTTP clients.",
  "E"
 ],
 [
  "python",
  "When is `multiprocessing` preferred over threads in CPython?",
  [
   "For async coroutines",
   "For launching GPU kernels",
   "For I/O-bound API calls",
   "For CPU-bound Python code, since separate processes avoid GIL contention"
  ],
  3,
  "Threads suit I/O-bound work; processes suit pure-Python CPU work.",
  "E"
 ],
 [
  "python",
  "What is the average time complexity of `x in my_set`?",
  [
   "O(1)",
   "O(log n)",
   "O(n log n)",
   "O(n)"
  ],
  0,
  "Sets are hash tables; lists are O(n).",
  "E"
 ],
 [
  "python",
  "What does `@dataclass` generate automatically?",
  [
   "Database tables",
   "`__init__`, `__repr__` and `__eq__` from annotated fields",
   "Async methods",
   "Runtime type validation"
  ],
  1,
  "Dataclasses don't validate types; Pydantic does.",
  "E"
 ],
 [
  "python",
  "How does a FastAPI endpoint usually stream LLM tokens to the client?",
  [
   "Return a RedirectResponse",
   "Return a FileResponse",
   "Return a `StreamingResponse` (often SSE) wrapping an async generator",
   "Return a JSONResponse after the full answer"
  ],
  2,
  "Each yielded chunk is flushed to the client as it arrives.",
  "M"
 ],
 [
  "multimodal",
  "How is CLIP trained?",
  [
   "Contrastive learning on image–text pairs to align their embeddings",
   "A captioning loss only",
   "RLHF",
   "Pixel reconstruction"
  ],
  0,
  "Matching pairs are pulled together in a shared space, enabling zero-shot classification.",
  "E"
 ],
 [
  "multimodal",
  "Latent diffusion models (e.g. Stable Diffusion) run diffusion in…",
  [
   "The Fourier domain",
   "A compressed VAE latent space instead of pixel space",
   "CLIP text space",
   "Text-token space"
  ],
  1,
  "Working in latents makes high-resolution generation much cheaper.",
  "M"
 ],
 [
  "multimodal",
  "What is a diffusion model trained to predict?",
  [
   "Contrastive pair labels",
   "Whether an image is real or fake",
   "The next pixel",
   "The noise added (or the clean signal) at a random noise level"
  ],
  3,
  "At inference it iteratively denoises from pure noise.",
  "M"
 ],
 [
  "multimodal",
  "How does a Vision Transformer (ViT) turn an image into tokens?",
  [
   "Makes every pixel a token",
   "Splits it into fixed-size patches, flattens and linearly projects each one",
   "Uses a CNN only",
   "Runs OCR"
  ],
  1,
  "E.g. 224×224 with 16×16 patches gives 196 tokens.",
  "E"
 ],
 [
  "multimodal",
  "What is Whisper?",
  [
   "An encoder-decoder Transformer for speech recognition and translation trained on large weakly supervised audio",
   "An image diffusion model",
   "CLIP for audio retrieval",
   "A text-to-speech model"
  ],
  0,
  "It transcribes many languages and can translate into English.",
  "E"
 ],
 [
  "multimodal",
  "Why do images use up context in vision-language models?",
  [
   "Images are ignored",
   "Images are free",
   "Each image is exactly one token",
   "Each image is converted into many embedding tokens, often hundreds or more"
  ],
  3,
  "Resolution and tiling settings change the token count and cost.",
  "E"
 ],
 [
  "multimodal",
  "What does ControlNet add to a pretrained diffusion model?",
  [
   "An upscaler",
   "A safety filter",
   "Spatial conditioning such as edges, pose or depth via a trainable copy of the encoder",
   "A new text encoder"
  ],
  2,
  "Zero-initialized connections let it learn control without harming the base model.",
  "M"
 ],
 [
  "multimodal",
  "What does FID (Fréchet Inception Distance) measure?",
  [
   "Text–image alignment",
   "Generation speed",
   "Distance between Inception-feature distributions of generated and real images; lower is better",
   "Accuracy, where higher is better"
  ],
  2,
  "It reflects both realism and diversity.",
  "M"
 ],
 [
  "multimodal",
  "What does CLIPScore measure?",
  [
   "Resolution",
   "Photorealism",
   "The same thing as FID",
   "How well an image matches its text, via CLIP embedding similarity"
  ],
  3,
  "Used to check prompt adherence in text-to-image.",
  "M"
 ],
 [
  "multimodal",
  "The VAE training loss combines…",
  [
   "A reconstruction term and a KL divergence to a prior",
   "Cross-entropy only",
   "An adversarial loss only",
   "A contrastive loss"
  ],
  0,
  "The KL term regularizes the latent space so it can be sampled.",
  "M"
 ],
 [
  "multimodal",
  "How can diffusion sampling use far fewer steps?",
  [
   "A higher guidance scale",
   "Better ODE samplers (DDIM, DPM-Solver) or distillation (consistency / latent consistency models)",
   "More text tokens",
   "A bigger VAE"
  ],
  1,
  "Distilled models can generate in a handful of steps.",
  "H"
 ],
 [
  "multimodal",
  "Multimodal RAG over PDFs with charts often works by…",
  [
   "Relying on plain-text extraction alone",
   "Scoring with BLEU",
   "Ignoring images",
   "Embedding page images or figures with vision-language embeddings, or captioning them before indexing"
  ],
  3,
  "Charts and diagrams hold facts that text extraction misses.",
  "M"
 ],
 [
  "multimodal",
  "In a cascaded voice agent (ASR → LLM → TTS), end-to-end latency mainly comes from…",
  [
   "The sum of each stage plus end-of-speech detection; streaming each stage cuts it",
   "The tokenizer only",
   "The vector database",
   "GPU memory size"
  ],
  0,
  "Target sub-second responses by streaming partial results between stages.",
  "M"
 ],
 [
  "nlp",
  "TF-IDF gives a term a high weight when it is…",
  [
   "Rare in the document",
   "Frequent in every document",
   "Frequent in the document but rare across the corpus",
   "Long"
  ],
  2,
  "IDF = log(N/df) down-weights common words.",
  "E"
 ],
 [
  "nlp",
  "What does BM25 add on top of TF-IDF?",
  [
   "Stemming only",
   "Term-frequency saturation (k1) and document-length normalization (b)",
   "Word positions",
   "Dense embeddings"
  ],
  1,
  "Typical defaults: k1 ≈ 1.2–2.0, b ≈ 0.75.",
  "M"
 ],
 [
  "nlp",
  "What does the word2vec skip-gram model predict?",
  [
   "Surrounding context words from the center word",
   "The next sentence",
   "The center word from its context",
   "Masked tokens"
  ],
  0,
  "CBOW is the reverse: center word from context.",
  "M"
 ],
 [
  "nlp",
  "What does negative sampling in word2vec do?",
  [
   "Acts as dropout",
   "Performs sentiment analysis",
   "Removes negative-sentiment words",
   "Approximates the full softmax by contrasting true context words with a few sampled noise words"
  ],
  3,
  "It makes training on large vocabularies cheap.",
  "M"
 ],
 [
  "nlp",
  "GloVe learns word vectors from…",
  [
   "Characters only",
   "Next-sentence prediction",
   "Global word co-occurrence statistics",
   "Images"
  ],
  2,
  "It factorizes log co-occurrence counts with a weighted least-squares objective.",
  "M"
 ],
 [
  "nlp",
  "How does FastText handle out-of-vocabulary words?",
  [
   "Uses byte-level BPE",
   "Builds word vectors from character n-gram vectors",
   "Looks them up in a dictionary",
   "Maps them to an UNK token"
  ],
  1,
  "Subword n-grams also help with morphology and typos.",
  "M"
 ],
 [
  "nlp",
  "What were BERT's pretraining tasks?",
  [
   "Contrastive image–text learning",
   "RLHF",
   "Causal language modeling",
   "Masked language modeling and next-sentence prediction"
  ],
  3,
  "Later models such as RoBERTa dropped NSP.",
  "E"
 ],
 [
  "nlp",
  "Named entity recognition is usually framed as…",
  [
   "Clustering",
   "Regression",
   "Token classification with BIO tags",
   "Sequence-to-sequence translation"
  ],
  2,
  "B- marks the beginning, I- the inside, O outside an entity.",
  "E"
 ],
 [
  "nlp",
  "Why add a CRF layer on top of a BiLSTM for NER?",
  [
   "It produces embeddings",
   "It models dependencies between neighboring labels, enforcing valid tag transitions",
   "It makes inference faster",
   "It adds attention"
  ],
  1,
  "E.g. it prevents I-PER directly after O.",
  "H"
 ],
 [
  "nlp",
  "What problem did attention (Bahdanau) solve in seq2seq models?",
  [
   "The fixed-size context vector bottleneck for long inputs",
   "Out-of-vocabulary words",
   "Tokenization errors",
   "Vanishing gradients in CNNs"
  ],
  0,
  "The decoder can look back at all encoder states at every step.",
  "M"
 ],
 [
  "nlp",
  "How does lemmatization differ from stemming?",
  [
   "They are the same",
   "Stemming uses a dictionary",
   "Lemmatization only removes stop words",
   "Lemmatization maps words to dictionary base forms using vocabulary and morphology; stemming chops suffixes by rules"
  ],
  3,
  "\"better\" → \"good\" by lemmatization; a stemmer can't do that.",
  "E"
 ],
 [
  "nlp",
  "What is teacher forcing in seq2seq training?",
  [
   "Feeding the ground-truth previous token as decoder input instead of the model's own prediction",
   "Distilling from a teacher model",
   "Masking random tokens",
   "Using beam search during training"
  ],
  0,
  "It speeds training but causes exposure bias at inference.",
  "M"
 ],
 [
  "nlp",
  "Cosine similarity between TF-IDF vectors is a classic baseline for…",
  [
   "Speech recognition",
   "Part-of-speech tagging",
   "Document similarity and retrieval",
   "Image generation"
  ],
  2,
  "Still a strong, cheap baseline before dense retrieval.",
  "E"
 ],
 [
  "cloud",
  "When calling a model in Azure OpenAI, you reference it by…",
  [
   "The model name on openai.com",
   "Your deployment name on your Azure resource endpoint",
   "Your subscription ID",
   "Your OpenAI organization ID"
  ],
  1,
  "You create a deployment of a model version and call that deployment.",
  "M"
 ],
 [
  "cloud",
  "What do Provisioned Throughput Units (PTUs) give you in Azure OpenAI?",
  [
   "Blob storage",
   "Fine-tuning jobs",
   "Reserved model processing capacity for predictable throughput and latency",
   "Free tokens"
  ],
  2,
  "Pay-as-you-go is shared capacity; PTU is reserved.",
  "M"
 ],
 [
  "cloud",
  "What do Amazon Bedrock Knowledge Bases provide?",
  [
   "Billing reports",
   "DNS management",
   "GPU training clusters",
   "Managed RAG: ingestion, chunking, embedding into a vector store, and retrieval APIs"
  ],
  3,
  "They plug into Bedrock models and agents.",
  "E"
 ],
 [
  "cloud",
  "What can Amazon Bedrock Guardrails do?",
  [
   "Load-balance EC2",
   "Apply content filters, denied topics, PII redaction and grounding checks across models",
   "Host vector indexes",
   "Train foundation models"
  ],
  1,
  "The same guardrail can be applied to different models and to agents.",
  "M"
 ],
 [
  "cloud",
  "What is Amazon SageMaker mainly used for?",
  [
   "Training, tuning and hosting your own ML models on managed infrastructure",
   "Email delivery",
   "Only calling third-party model APIs",
   "DNS"
  ],
  0,
  "Bedrock is the managed foundation-model API; SageMaker is for your own models.",
  "E"
 ],
 [
  "cloud",
  "What is Vertex AI Model Garden?",
  [
   "A data-labeling tool only",
   "Gemini only",
   "A GPU marketplace",
   "A catalog of Google, partner and open models you can call or deploy"
  ],
  3,
  "It includes open models such as Llama and Gemma alongside Gemini.",
  "E"
 ],
 [
  "cloud",
  "Which retrieval capability does Azure AI Search offer for RAG?",
  [
   "Image generation",
   "Model training",
   "Hybrid keyword + vector search with a semantic ranker",
   "Keyword search only"
  ],
  2,
  "Hybrid plus semantic reranking is the common Azure RAG setup.",
  "M"
 ],
 [
  "cloud",
  "Data residency and privacy with managed LLM services mainly rely on…",
  [
   "Lower temperature",
   "Region choice, private networking (Private Link / VPC endpoints) and the provider's data-use terms",
   "Longer prompts",
   "Using only open-weight models"
  ],
  1,
  "Check where inference runs and what is logged or retained.",
  "M"
 ],
 [
  "cloud",
  "Databricks Mosaic AI Vector Search integrates with…",
  [
   "Delta tables, syncing embeddings from data governed in Unity Catalog",
   "Pinecone only",
   "Excel files",
   "Amazon S3 only"
  ],
  0,
  "Delta Sync indexes update as the source table changes.",
  "H"
 ],
 [
  "cloud",
  "Which AWS service is commonly used for combined vector and keyword search in RAG?",
  [
   "Amazon OpenSearch Service",
   "Route 53",
   "CloudFront",
   "DynamoDB Streams"
  ],
  0,
  "Bedrock Knowledge Bases can also use OpenSearch Serverless as the vector store.",
  "M"
 ],
 [
  "cloud",
  "Why use IAM roles or managed identities instead of API keys?",
  [
   "They are faster",
   "Tokens get cheaper",
   "They remove long-lived secrets from code and use short-lived credentials",
   "Answers get more accurate"
  ],
  2,
  "Least-privilege roles also limit damage if a service is compromised.",
  "E"
 ],
 [
  "cloud",
  "What is Google's managed enterprise search/RAG service on GCP?",
  [
   "Pub/Sub",
   "Vertex AI Search",
   "Cloud Run",
   "BigQuery ML"
  ],
  1,
  "Vertex AI also offers a RAG Engine and Vector Search for custom pipelines.",
  "M"
 ],
 [
  "cloud",
  "What is Microsoft Foundry (formerly Azure AI Foundry / Azure AI Studio)?",
  [
   "GPU hardware",
   "A CI server",
   "A data lake",
   "A platform to build, evaluate and deploy AI apps and agents with a model catalog"
  ],
  3,
  "It brings models, agent service, evaluation and safety tooling together.",
  "E"
 ],
 [
  "frameworks",
  "How do you compose runnables in LangChain Expression Language (LCEL)?",
  [
   "With the pipe `|` operator",
   "With `+`",
   "With `>>`",
   "With `&`"
  ],
  0,
  "E.g. `prompt | llm | parser`.",
  "E"
 ],
 [
  "frameworks",
  "How does LangGraph model an agent?",
  [
   "As a vector index",
   "As a DAG with no cycles",
   "As a stateful graph of nodes and edges that supports cycles and checkpointing",
   "As a linear chain only"
  ],
  2,
  "Cycles let agents loop between reasoning and tools.",
  "E"
 ],
 [
  "frameworks",
  "What do LangGraph checkpointers enable?",
  [
   "GPU checkpointing",
   "Persisting state per thread for memory, human-in-the-loop interrupts and resuming",
   "Saving model weights",
   "Training tokenizers"
  ],
  1,
  "Each step's state is saved and can be resumed or replayed.",
  "M"
 ],
 [
  "frameworks",
  "What is LlamaIndex's core retrieval abstraction?",
  [
   "Crews",
   "Kernels",
   "Chains",
   "Indexes (e.g. VectorStoreIndex) over Nodes, exposed through retrievers and query engines"
  ],
  3,
  "Documents are parsed into Nodes, indexed, then queried.",
  "E"
 ],
 [
  "frameworks",
  "How does CrewAI organize multi-agent work?",
  [
   "Agents with roles and goals are assigned Tasks inside a Crew run by a sequential or hierarchical process",
   "As one agent only",
   "As a graph only",
   "As SQL queries"
  ],
  0,
  "Role-based design is CrewAI's main abstraction.",
  "E"
 ],
 [
  "frameworks",
  "What was AutoGen's core idea?",
  [
   "Prompt templates only",
   "A vector database",
   "LoRA training",
   "Conversable agents that solve tasks by exchanging messages, e.g. an assistant plus a user proxy that executes code"
  ],
  3,
  "Multi-agent conversation is the unit of computation.",
  "M"
 ],
 [
  "frameworks",
  "How does Semantic Kernel expose capabilities to the model?",
  [
   "As crews",
   "As plugins containing functions the kernel or agent can call",
   "As graph nodes",
   "As chains"
  ],
  1,
  "Native code and prompt functions are grouped into plugins.",
  "M"
 ],
 [
  "frameworks",
  "What does a DSPy signature specify?",
  [
   "API keys",
   "GPU settings",
   "The input and output fields of a module declaratively, e.g. \"question -> answer\"",
   "Tokenizer rules"
  ],
  2,
  "Modules implement signatures; optimizers tune their prompts.",
  "M"
 ],
 [
  "frameworks",
  "What do DSPy optimizers such as BootstrapFewShot or MIPROv2 tune?",
  [
   "The tokenizer",
   "Instructions and few-shot demonstrations against your metric",
   "The vector database",
   "Model weights only"
  ],
  1,
  "You supply a program, a metric and examples; the optimizer searches prompts.",
  "M"
 ],
 [
  "frameworks",
  "How are Haystack applications built?",
  [
   "As crews",
   "As kernels",
   "As pipelines of connected components such as retrievers, rankers and generators",
   "As LoRA adapters"
  ],
  2,
  "Components have typed inputs and outputs wired together.",
  "M"
 ],
 [
  "frameworks",
  "What is LangSmith used for?",
  [
   "Storing vectors",
   "Training tokenizers",
   "Serving models on GPUs",
   "Tracing, evaluating and monitoring LLM application runs"
  ],
  3,
  "It works with and without LangChain.",
  "E"
 ],
 [
  "frameworks",
  "What does a conditional edge in LangGraph do?",
  [
   "Chooses the next node based on a function of the current state",
   "Ends the graph unconditionally",
   "Stores vectors",
   "Runs every node"
  ],
  0,
  "Typical use: route to a tool node or to END.",
  "M"
 ],
 [
  "frameworks",
  "What do handoffs in the OpenAI Agents SDK allow?",
  [
   "Batching requests",
   "Handing off only to humans",
   "One agent to transfer the conversation to another specialized agent",
   "Sending tokens to a GPU"
  ],
  2,
  "Handoffs are exposed to the model as tools.",
  "M"
 ],
 [
  "coding",
  "How is a causal mask applied in a hand-written attention function?",
  [
   "Set masked logits to −∞ before the softmax",
   "Multiply V by zero",
   "Mask the queries",
   "Zero the weights after softmax without renormalizing"
  ],
  0,
  "−∞ becomes 0 probability and the rest still sums to 1.",
  "M"
 ],
 [
  "coding",
  "Q and K both have shape (B, h, n, d). What is the shape of Q @ Kᵀ (K transposed on its last two dims)?",
  [
   "(B, h, d, d)",
   "(B, h, n, n)",
   "(B, n, d)",
   "(B, h, n, d)"
  ],
  1,
  "One score per query–key pair per head.",
  "E"
 ],
 [
  "coding",
  "How do you make softmax numerically stable?",
  [
   "Subtract the minimum",
   "Add epsilon to every logit",
   "Subtract the mean",
   "Subtract the maximum logit before exponentiating"
  ],
  3,
  "Shifting by a constant doesn't change softmax but prevents overflow.",
  "M"
 ],
 [
  "coding",
  "When implementing a KV cache, at each decode step you…",
  [
   "Cache Q instead of K and V",
   "Clear the cache",
   "Compute K and V only for the new token and append them to the cache",
   "Recompute K and V for the whole sequence"
  ],
  2,
  "Attention then uses the new query against all cached keys and values.",
  "E"
 ],
 [
  "coding",
  "How do you compute cosine similarity of query q against N vectors in matrix M (N×d) efficiently in NumPy?",
  [
   "`(M * q).sum(axis=0)`",
   "Normalize the rows of M and q, then compute `M_norm @ q_norm`",
   "Use `np.cross`",
   "Loop over rows in Python"
  ],
  1,
  "Vectorized matrix–vector product gives all N scores at once.",
  "E"
 ],
 [
  "coding",
  "What is the most efficient way to get the top-k of N scores when k ≪ N?",
  [
   "`np.unique`",
   "Fully sort all N with Python `sorted`",
   "Call `argmax` k times on copies",
   "`np.argpartition` (linear time), then sort only those k"
  ],
  3,
  "Partitioning avoids an O(N log N) sort.",
  "M"
 ],
 [
  "coding",
  "How does a recursive character text splitter work?",
  [
   "Tries separators in order (paragraphs, lines, spaces, characters) until chunks fit the size limit",
   "Picks random token positions",
   "Splits only on sentences with an NLP model",
   "Splits on fixed byte counts only"
  ],
  0,
  "It keeps natural boundaries when it can.",
  "E"
 ],
 [
  "coding",
  "Sliding-window chunking with chunk size 500 and overlap 100 has a stride of…",
  [
   "500",
   "100",
   "600",
   "400"
  ],
  3,
  "stride = size − overlap.",
  "E"
 ],
 [
  "coding",
  "Your LLM client retries on HTTP 400 Bad Request. What should it do instead?",
  [
   "Retry every error",
   "Not retry client errors; retry only 429 and 5xx with backoff",
   "Never retry anything",
   "Retry only 400s"
  ],
  1,
  "A 400 will fail again until the request is fixed.",
  "M"
 ],
 [
  "coding",
  "Training loss turns NaN after a few steps in FP16. What is a good first fix?",
  [
   "Lower the LR, switch to bf16 or use loss scaling, and clip gradients",
   "Train for more epochs",
   "Increase the LR",
   "Remove normalization layers"
  ],
  0,
  "FP16 has a narrow range; overflow is a common cause.",
  "M"
 ],
 [
  "coding",
  "When implementing BPE training, what do you count at each step?",
  [
   "Single characters only",
   "Whole sentences",
   "Adjacent symbol pairs across the corpus, weighted by word frequency",
   "Embedding norms"
  ],
  2,
  "Merge the top pair, update the words, repeat.",
  "M"
 ],
 [
  "coding",
  "What happens if you forget `optimizer.zero_grad()` in a PyTorch training loop?",
  [
   "Gradients accumulate across steps",
   "The model switches to eval mode",
   "No gradients are computed",
   "Loss is immediately NaN"
  ],
  0,
  "PyTorch adds into `.grad` by default; this is how gradient accumulation is done on purpose.",
  "E"
 ],
 [
  "coding",
  "What does `model.eval()` do in PyTorch?",
  [
   "Turns off gradient tracking",
   "Freezes the weights",
   "Switches dropout and batch-norm to inference behavior; it does not turn off gradient tracking",
   "Moves the model to the CPU"
  ],
  2,
  "Wrap inference in `torch.no_grad()` or `torch.inference_mode()` too.",
  "M"
 ],
 [
  "coding",
  "What is the time complexity of the dynamic-programming edit distance for strings of lengths m and n?",
  [
   "O(log(m·n))",
   "O(m·n)",
   "O(2ⁿ)",
   "O(m + n)"
  ],
  1,
  "Fill an (m+1)×(n+1) table; space can be cut to O(min(m, n)).",
  "E"
 ]
]);
