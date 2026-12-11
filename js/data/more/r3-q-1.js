window.QB = window.QB || [];
window.QB.push(...[
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "Why does scaled dot-product attention divide by the square root of d_k?",
"a": "The attention score is a dot product `q·k` summed over `d_k` dimensions. If the components of q and k are roughly independent with mean 0 and variance 1, the dot product has variance `d_k`, so its standard deviation grows like `sqrt(d_k)`.\n- With large d_k (e.g. 128), raw scores become large in magnitude.\n- Softmax of large logits saturates: one position gets almost all the weight and the gradient of softmax becomes tiny for the rest, so training slows or stalls.\n- Dividing by `sqrt(d_k)` brings the variance back to about 1, keeping softmax in a region with useful gradients.\nIt is a cheap normalisation, not a learned parameter. Some models use other tricks for the same goal, for example QK-norm (normalising q and k before the dot product) or a learned temperature, which also guards against attention-logit growth in very large models.",
"k": [
"Dot-product variance grows with d_k",
"Softmax saturation → vanishing gradients",
"Rescales variance to ~1",
"QK-norm as a modern alternative"
],
"f": [
"What happens if you forget the scaling?",
"Why not divide by d_k instead of its square root?"
],
"s": [
"R3_DI_LLM",
"R3_TI_TRANSF",
"R3_GH_AMIT_ML",
"R3_GH_KALYAN"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "Why does a Transformer use multiple attention heads, and how are the head outputs combined?",
"a": "A single head computes one weighted average per position, so it can only express one kind of relationship at a time. Multi-head attention splits `d_model` into `h` heads of size `d_k = d_model/h`, each with its own `W_Q, W_K, W_V` projections.\n- Different heads can specialise: syntax, coreference, nearby tokens, delimiters, copying patterns.\n- Cost stays about the same as one full-width head because each head is smaller.\n**Combining:** each head produces an `n × d_k` output; these are concatenated back to `n × d_model` and multiplied by an output projection `W_O` (`d_model × d_model`), which mixes information across heads before the residual add.\nResearch on head pruning shows many heads are redundant after training, which is one motivation for MQA/GQA (sharing K and V across heads) to save KV-cache memory.",
"k": [
"Each head = separate Q/K/V projection",
"Heads learn different relations",
"Concat then W_O projection",
"Same total compute as one wide head"
],
"f": [
"What would you lose with a single head of size d_model?",
"How does GQA change the K/V projections?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML",
"R3_DI_LLM",
"R3_PH_UIPATH"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is masked (causal) self-attention, and how is the mask applied?",
"a": "In a decoder, position *i* must not see tokens after it; otherwise training would leak the answer it is trying to predict.\n- After computing scores `QK^T/sqrt(d_k)` (an n × n matrix), add a mask where every entry above the diagonal is `-inf` (or a large negative number).\n- Softmax turns those entries into 0, so each token attends only to itself and earlier tokens.\n- This lets the model train on all positions of a sequence in parallel (teacher forcing) while matching what happens at generation time, when future tokens do not exist yet.\nEncoders (BERT) use no causal mask, only a padding mask so pad tokens get zero weight. Encoder-decoder models use causal masking in the decoder self-attention and an unmasked cross-attention over the encoder output.",
"k": [
"Upper-triangular -inf mask before softmax",
"Prevents future-token leakage",
"Enables parallel training",
"Padding mask is different"
],
"f": [
"Why can training be parallel but generation is sequential?",
"How does a padding mask differ?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML",
"R3_PH_UIPATH"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is cross-attention, and how does it differ from self-attention?",
"a": "In **self-attention**, queries, keys and values all come from the same sequence. In **cross-attention**, the queries come from one sequence and the keys/values from another.\n- In an encoder-decoder Transformer (T5, original translation model), each decoder layer has masked self-attention over the tokens generated so far, then cross-attention where decoder states are the queries and the encoder's final outputs are the keys and values. This is how the decoder \"looks at\" the source sentence.\n- In multimodal models, text tokens can cross-attend to image features (Flamingo-style), and in Stable Diffusion the U-Net's image features cross-attend to the text encoder's embeddings to follow the prompt.\nCost is `n_query × n_source` instead of `n²`, and the encoder K/V can be computed once and reused for every decoding step.",
"k": [
"Q from one sequence, K/V from another",
"Decoder attends to encoder output",
"Used for text conditioning in diffusion/VLMs",
"Encoder K/V reused across steps"
],
"f": [
"Why do decoder-only models not need cross-attention?",
"Where does cross-attention appear in Stable Diffusion?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "E",
"r": [
"mle",
"genai",
"research"
],
"x": [
"fresher",
"jr"
],
"q": "What is the purpose of residual (skip) connections in Transformer layers?",
"a": "Each sub-layer computes `x + Sublayer(x)` instead of replacing x.\n- **Gradient flow:** the identity path gives gradients a direct route back to early layers, so very deep stacks (dozens of layers) train without vanishing gradients.\n- **Easier optimisation:** a layer only needs to learn a correction (residual) to its input; at initialisation it can behave close to identity.\n- **Information preservation:** token identity and position information are carried forward; the \"residual stream\" view treats each layer as reading from and writing to a shared vector.\nRemoving residuals in a deep Transformer usually makes loss diverge or plateau early. They work together with normalisation (pre-LN) to keep activations in a stable range.",
"k": [
"x + F(x)",
"Direct gradient path, deep stacks train",
"Learn corrections not full mappings",
"Residual stream concept"
],
"f": [
"What happens if you remove them?",
"Where is LayerNorm placed relative to the residual?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML",
"R3_DI_LLM"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What does the position-wise feed-forward network in a Transformer block do, and why do modern LLMs use SwiGLU?",
"a": "After attention mixes information **across** positions, the FFN processes **each position independently** with the same weights: `FFN(x) = W2 · act(W1 · x)`, usually expanding to ~4× `d_model` then projecting back.\n- It holds roughly two-thirds of the parameters in a dense model and is thought to store much of the model's factual and pattern knowledge (key-value memory view).\n- It adds non-linearity; attention alone is mostly linear mixing plus softmax.\n**SwiGLU** (used in Llama, Mistral, Qwen and others) replaces the single activation with a gated unit: `W2 · (Swish(W1 x) ⊙ (W3 x))`. Gating lets the network scale features multiplicatively and empirically gives lower loss at equal compute. Because it has three matrices, the hidden size is usually reduced to about `8/3 × d_model` to keep the parameter count similar.\nIn MoE models, this FFN is the part replaced by multiple experts.",
"k": [
"Per-token MLP, shared weights",
"Most parameters live here",
"Adds non-linearity / stores knowledge",
"SwiGLU gating, ~8/3 hidden ratio"
],
"f": [
"Why is the FFN the part turned into experts in MoE?",
"How many parameters are in one FFN for d_model=4096?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML",
"R3_DI_LLM"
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
"q": "Pre-LayerNorm vs Post-LayerNorm: what is the difference and why did modern LLMs move to Pre-LN?",
"a": "- **Post-LN** (original Transformer): `x = LN(x + Sublayer(x))`. Normalisation sits on the residual path.\n- **Pre-LN** (GPT-2 onward, Llama): `x = x + Sublayer(LN(x))`. The residual path stays an un-normalised identity; a final LN is applied before the output head.\n**Why Pre-LN:** in Post-LN, gradients near the output are large and the identity path is repeatedly normalised, so deep models need careful learning-rate warmup and often diverge. Pre-LN keeps a clean gradient highway, trains stably at depth and tolerates higher learning rates.\n**Trade-off:** Pre-LN can let the residual stream's magnitude grow with depth, so later layers contribute relatively less (\"representation collapse\" concerns); Post-LN can reach slightly better final quality when it trains. Variants like DeepNorm, sandwich norm and adding QK-norm try to get both. Most current LLMs use Pre-LN with **RMSNorm**, which drops mean-centering for speed.",
"k": [
"Placement relative to residual",
"Pre-LN = stable gradients, less warmup sensitivity",
"Post-LN can be better but unstable",
"RMSNorm is the common choice now"
],
"f": [
"What is RMSNorm and why is it cheaper?",
"How would you debug a loss spike in a deep model?"
],
"s": [
"R3_DI_LLM",
"R3_GH_KALYAN"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What is the computational complexity of self-attention, and what approaches reduce it?",
"a": "For sequence length n and width d, computing `QK^T` and the weighted sum costs **O(n²·d)** time, and the attention matrix needs **O(n²)** memory per head. Doubling context quadruples attention cost.\nWays to reduce or hide it:\n1. **IO-aware exact attention:** FlashAttention keeps memory O(n) by tiling, but FLOPs stay O(n²).\n2. **Sparse/local attention:** sliding windows (Mistral), block-sparse or dilated patterns, global tokens (Longformer, BigBird).\n3. **Low-rank / kernel approximations:** Linformer, Performer, linear attention, at some quality cost.\n4. **Alternative architectures:** state-space models (Mamba) and hybrid SSM-attention models scale linearly.\n5. **KV-side savings at inference:** MQA/GQA/MLA shrink the KV cache; this addresses memory, not the n² compute of prefill.\n6. **System side:** retrieval or summarisation to keep the prompt short.\nIn practice most production LLMs keep full attention plus FlashAttention, GQA and sometimes interleaved local layers.",
"k": [
"O(n²d) time, O(n²) memory",
"FlashAttention fixes memory not FLOPs",
"Sparse/local and linear variants",
"SSMs/hybrids for linear scaling"
],
"f": [
"What is the cost split between attention and FFN at 4K vs 128K context?",
"Why haven't linear-attention models replaced Transformers?"
],
"s": [
"R3_GH_KALYAN",
"R3_TI_TRANSF",
"R3_GH_LLMGENAI",
"R3_DC_LLM"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How can you extend the context length of a pre-trained LLM?",
"a": "The main obstacles are positional encodings that were never seen beyond the training length, quadratic attention cost, and KV-cache memory.\n1. **RoPE scaling:** Position Interpolation squeezes new positions into the trained range; **NTK-aware scaling** and **YaRN** adjust the rotary frequencies unevenly (keeping high-frequency dimensions intact) and work with little or no fine-tuning.\n2. **Continued pre-training** on long documents (a few billion tokens) after changing the RoPE base, usually with progressive length increases.\n3. **Efficient attention:** FlashAttention, sliding-window or sparse layers, ring/sequence parallelism across GPUs for training.\n4. **Memory reduction:** GQA/MLA, KV-cache quantisation, paged KV cache.\n5. **Evaluate properly:** needle-in-a-haystack is necessary but not enough; check multi-hop and aggregation tasks (RULER-style), because effective context is often shorter than the advertised window.\nAlternatives at the system level are retrieval, summarisation and memory, which are often cheaper than paying for 1M-token prompts.",
"k": [
"RoPE interpolation, NTK, YaRN",
"Continued pre-training on long data",
"Memory: GQA, KV quantisation, FlashAttention",
"Effective vs advertised context"
],
"f": [
"Why does plain extrapolation of RoPE fail?",
"How would you test whether long context actually works?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_KALYAN"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is the difference between local (sliding-window) and global attention?",
"a": "- **Global attention:** every token can attend to every allowed token in the sequence. Cost O(n²), full information flow in one layer.\n- **Local / sliding-window attention:** each token attends only to the previous W tokens (e.g. W = 4096). Cost O(n·W) and the KV cache can be a fixed-size rolling buffer.\nInformation still travels further than W because layers stack: after L layers the receptive field is about L × W tokens, like a deep CNN.\nPractical designs mix them: Longformer adds a few global tokens (like [CLS]); Mistral 7B used sliding windows; several recent models (e.g. Gemma 2/3) interleave local and global layers to cut KV memory while keeping some full-context layers.\nTrade-off: local attention is cheaper and scales to long inputs but can miss precise long-range lookups (exact quotes far back), which global layers handle better.",
"k": [
"Global = all tokens, O(n²)",
"Local = window W, O(nW)",
"Receptive field grows with depth",
"Interleaved local/global designs"
],
"f": [
"How does a rolling KV cache work?",
"What tasks break with only local attention?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What are the common pre-training objectives for language models (causal LM, masked LM, span corruption)?",
"a": "1. **Causal language modelling (CLM / next-token prediction):** predict token t from tokens < t. Used by GPT, Llama, Mistral, Claude-style decoders. Every token gives a training signal and it matches generation directly.\n2. **Masked language modelling (MLM):** randomly mask ~15% of tokens and predict them using both left and right context. Used by BERT/RoBERTa. Produces strong bidirectional representations for classification and retrieval, but is not a natural generator and learns from only the masked fraction.\n3. **Span corruption / denoising:** replace spans with sentinel tokens and have a decoder regenerate them (T5, BART-style variants).\n4. **Others:** next-sentence prediction (BERT, later dropped), replaced-token detection (ELECTRA), fill-in-the-middle for code models.\nAll are **self-supervised**: labels come from the text itself, which is why they scale to trillions of tokens.",
"k": [
"CLM = next token, generative",
"MLM = bidirectional, understanding",
"Span corruption for seq2seq",
"Self-supervised labels"
],
"f": [
"Why did decoder-only CLM win for general LLMs?",
"What is fill-in-the-middle and why do code models use it?"
],
"s": [
"R3_DC_LLM",
"R3_GH_KALYAN",
"R3_DI_LLM",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What loss is used to train an LLM, and how does it relate to perplexity?",
"a": "LLMs are trained with **token-level cross-entropy**: at each position the model outputs logits over the vocabulary, softmax gives probabilities, and the loss is `-log p(correct next token)`, averaged over all tokens in the batch.\n- It is the negative log-likelihood of the data under the model, so minimising it is maximum-likelihood training.\n- **Perplexity = exp(average cross-entropy in nats)**. A perplexity of 10 means the model is, on average, as uncertain as choosing uniformly among 10 tokens.\n- Lower perplexity on held-out text means a better language model, but values are only comparable with the **same tokenizer and dataset**, because a larger vocabulary changes what \"per token\" means. Bits-per-byte is a tokenizer-independent alternative.\n- In SFT, the loss is usually computed only on response tokens, with prompt tokens masked out.\nPerplexity correlates with downstream quality but does not measure helpfulness, factuality or instruction following.",
"k": [
"Cross-entropy / NLL per token",
"PPL = exp(mean loss)",
"Tokenizer-dependent comparisons",
"Loss masking in SFT"
],
"f": [
"Why can't you compare perplexity across Llama and GPT tokenizers?",
"What is label smoothing and is it used in LLMs?"
],
"s": [
"R3_GH_KALYAN",
"R3_IB_LLM",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "Explain greedy search and beam search decoding. What does beam width control, and what are the drawbacks?",
"a": "- **Greedy search:** at each step pick the single highest-probability token. Fast and deterministic, but short-sighted: an early locally-best choice can lead to a worse overall sequence, and it tends to repeat itself.\n- **Beam search:** keep the top **B** partial sequences (beams) by cumulative log-probability. At each step expand every beam, score all continuations, keep the best B. B = 1 is greedy.\n- **Beam width** trades compute and memory (about B× cost) for a better search of high-likelihood sequences.\nDrawbacks: likelihood favours short, generic, repetitive text, so you need length normalisation and repetition controls; larger beams can even reduce quality (the \"beam search curse\"); outputs lack diversity.\nUse beam search for tasks with one correct-ish output (translation, ASR, short summaries). Open-ended chat uses sampling (temperature, top-p).",
"k": [
"Greedy = argmax per step",
"Beam keeps B best partial sequences",
"Length normalisation needed",
"Good for translation, poor for open chat"
],
"f": [
"Why does maximum likelihood decoding produce dull text?",
"How is beam search different from BFS?"
],
"s": [
"R3_GH_KALYAN",
"R3_PH_UIPATH",
"R3_GH_LLMGENAI"
]
},
{
"t": "llm",
"d": "M",
"r": [
"genai",
"mle",
"prompt"
],
"x": [
"jr",
"mid"
],
"q": "When would you prefer deterministic decoding over sampling? Give concrete use cases.",
"a": "**Deterministic (greedy, beam, temperature ≈ 0)** when there is one right answer and reproducibility matters:\n- Structured extraction to JSON, classification, SQL generation, code completion with tests.\n- Machine translation and ASR (beam search).\n- Evaluation runs and regression tests, so differences reflect model changes, not randomness.\n**Sampling (temperature 0.7–1.0, top-p 0.9)** when diversity is the goal:\n- Creative writing, brainstorming, dialogue that should not repeat.\n- Generating several candidates for **self-consistency** voting, best-of-N with a verifier, or synthetic data.\nNotes: temperature 0 on hosted APIs is still not bit-exact because of batching and floating-point effects; for reasoning models, providers often recommend non-zero temperature because greedy decoding can loop. Match the decoding setting to the task and pin it in configuration.",
"k": [
"Deterministic for single-answer tasks",
"Sampling for diversity / multiple candidates",
"Self-consistency needs sampling",
"Temp 0 still not bit-exact"
],
"f": [
"How does best-of-N sampling with a verifier work?",
"Which parameters do you set for a JSON extraction call?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_LLMGENAI"
]
},
{
"t": "llm",
"d": "M",
"r": [
"genai",
"prompt",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "Besides temperature and top-p, what parameters control LLM output, such as repetition, presence and frequency penalties, min-p and max tokens?",
"a": "- **max_tokens / max_new_tokens:** hard cap on output length; protects cost and latency, but cuts answers mid-sentence if too low.\n- **Stop sequences:** end generation at a delimiter.\n- **Repetition penalty** (HF style): divides the logits of tokens already seen, reducing loops.\n- **Frequency penalty** (OpenAI style): subtracts an amount proportional to how many times a token has appeared; **presence penalty** subtracts a fixed amount once a token has appeared at all, which encourages new topics.\n- **min-p:** keep tokens whose probability is at least `min_p × p(top token)`; adapts to confidence better than fixed top-p at high temperature.\n- **Logit bias:** push specific tokens up or down (e.g. ban a word, force yes/no).\n- **Seed:** improves reproducibility where supported.\n- **Structured output / grammar-constrained decoding:** masks tokens that would break a JSON schema or regex.\nPenalties that are too strong hurt code and lists, where repeated tokens are legitimate.",
"k": [
"Penalties reduce repetition",
"Presence vs frequency difference",
"min-p adapts to confidence",
"Constrained decoding for structure"
],
"f": [
"Why can repetition penalties break code generation?",
"How does grammar-constrained decoding work internally?"
],
"s": [
"R3_DC_LLM",
"R3_DC_GENAI",
"R3_GH_LLMGENAI"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is the difference between LLM training and inference?",
"a": "**Training** adjusts weights; **inference** uses fixed weights to generate output.\n- **Computation:** training runs a forward pass, a loss, a backward pass and an optimizer step; inference runs forward passes only.\n- **Parallelism:** training processes whole sequences in parallel with teacher forcing; inference generates autoregressively, one token at a time after the prompt (prefill) is processed.\n- **Memory:** training holds weights, gradients, optimizer states (Adam keeps two extra values per parameter) and activations, roughly 16+ bytes per parameter in mixed precision; inference needs weights plus the KV cache.\n- **Bottleneck:** training is compute-bound on large batches; token-by-token decoding is usually memory-bandwidth-bound.\n- **Cost profile:** training is a large one-off (or periodic) cost; inference cost scales with every user request and usually dominates over a product's life.\n- **Precision:** training uses BF16/FP8 mixed precision; inference often uses INT8/INT4 quantisation.",
"k": [
"Backward pass + optimizer only in training",
"Teacher forcing vs autoregressive decoding",
"Memory: optimizer states vs KV cache",
"Compute-bound vs bandwidth-bound"
],
"f": [
"Why is decoding memory-bandwidth-bound?",
"Roughly how much memory does full fine-tuning of a 7B model need?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "With a fixed compute budget, would you train a 7B model on 1T tokens or a 3B model on 2.3T tokens? How do scaling laws and inference cost affect the choice?",
"a": "Training compute is roughly `C ≈ 6·N·D` (N parameters, D tokens). Both options cost about the same: 6·7B·1T ≈ 4.2e22 and 6·3B·2.3T ≈ 4.1e22 FLOPs.\n**Chinchilla view:** compute-optimal training uses about 20 tokens per parameter. 7B wants ~140B tokens, 3B wants ~60B, so both are far past \"optimal\" and the question is which gives lower loss for the budget. Scaling-law fits usually say the larger model reaches lower loss at equal compute, unless data repeats.\n**But inference matters:** a 3B model is ~2.3× cheaper per token to serve, fits on smaller GPUs and is faster. If the model will serve billions of tokens, over-training a smaller model (the Llama 3 / Phi strategy) minimises total lifetime cost.\nOther factors: do you have 2.3T **unique** high-quality tokens (repeating data gives diminishing returns)? What latency target and hardware? Fit small-scale runs to predict loss before committing.",
"k": [
"C ≈ 6ND",
"Chinchilla ~20 tokens/param",
"Inference-aware scaling favours smaller over-trained models",
"Data availability and repetition"
],
"f": [
"How would you run small experiments to fit a scaling law?",
"What happens when you repeat data for multiple epochs?"
],
"s": [
"R3_DI_LLM"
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
"q": "During pre-training your loss spikes or plateaus well above expected. How do you debug it?",
"a": "**Loss spikes / divergence:**\n- Check learning rate and warmup; too high a peak LR is the most common cause. Lower it or lengthen warmup.\n- Use gradient clipping (norm 1.0) and watch the gradient-norm curve for growth before the spike.\n- Inspect attention-logit and output-logit growth; QK-norm, z-loss on logits and BF16 rather than FP16 help.\n- Look at the data batch at the spike: corrupted, repeated or extremely long documents.\n- Recovery trick: restart from a checkpoint before the spike and skip those batches.\n**Plateau above expected loss:**\n- Verify the pipeline: tokenisation errors, shuffled labels, wrong attention mask, padding counted in loss, wrong positional IDs after packing.\n- Check data mix quality and duplication; overfit a tiny subset to confirm the model can learn.\n- Check LR schedule (decayed too early), weight decay, initialisation scale, and optimizer state precision.\n- Compare against a known-good small config or scaling-law prediction.\nLog per-domain losses, grad norms, update/weight ratios and activation statistics so problems are visible early.",
"k": [
"LR, warmup, gradient clipping",
"Logit growth: QK-norm, z-loss, BF16",
"Bad data batches",
"Pipeline bugs: masks, packing, padding"
],
"f": [
"What is z-loss?",
"Why does BF16 avoid issues FP16 has?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "llm",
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
"q": "Explain data, tensor, pipeline and sharded (ZeRO/FSDP) parallelism for training LLMs.",
"a": "1. **Data parallelism (DP):** every GPU has a full model copy and a different micro-batch; gradients are all-reduced. Simple, but each GPU must fit the whole model plus optimizer state.\n2. **ZeRO / FSDP (sharded DP):** shard optimizer states (stage 1), gradients (stage 2) and parameters (stage 3) across GPUs, gathering parameters just in time for each layer. Memory per GPU drops roughly linearly with GPU count, at the cost of more communication.\n3. **Tensor parallelism (TP):** split individual weight matrices (e.g. attention heads, FFN columns) across GPUs within a node; requires fast NVLink because it communicates every layer.\n4. **Pipeline parallelism (PP):** put different layers on different GPUs/nodes and stream micro-batches through; reduces memory, introduces \"bubbles\" that schedules like 1F1B reduce.\n5. **Sequence/context parallelism** splits long sequences; **expert parallelism** places MoE experts on different GPUs.\nLarge runs combine them (\"3D parallelism\"): TP inside a node, PP across nodes, DP/FSDP across replicas.",
"k": [
"DP replicates, all-reduce gradients",
"ZeRO stages shard optimizer/grads/params",
"TP splits matrices, needs NVLink",
"PP splits layers, bubble overhead"
],
"f": [
"Which parallelism would you use to fine-tune a 70B model on 8 GPUs?",
"What is activation checkpointing?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "What is mixed-precision training? Compare FP16, BF16 and FP8.",
"a": "Mixed precision runs most math in a low-precision format while keeping a master copy of weights (and often optimizer states) in FP32, cutting memory and using tensor cores for speed.\n- **FP16:** 5 exponent, 10 mantissa bits. Good precision but small range (max ~65504), so gradients underflow or overflow; needs **dynamic loss scaling**.\n- **BF16:** 8 exponent bits (same range as FP32), 7 mantissa bits. Less precise, but rarely overflows, so no loss scaling is needed. Default for LLM training on A100/H100/TPU.\n- **FP8 (E4M3 / E5M2):** supported on H100/H200/Blackwell. Used for matmuls with per-tensor or per-block scaling factors (e.g. Transformer Engine, DeepSeek-V3's fine-grained scaling). Roughly doubles matmul throughput vs BF16; sensitive layers (embeddings, norms, output head, attention softmax) usually stay in higher precision.\nKey risks: underflow, accumulation error (accumulate in FP32), and outlier activations. Monitor loss parity against a BF16 baseline.",
"k": [
"Master weights in FP32",
"FP16 needs loss scaling",
"BF16 = FP32 range",
"FP8 needs scaling factors, keep sensitive ops higher precision"
],
"f": [
"Why does accumulation need higher precision?",
"Which layers do you keep in BF16 when training in FP8?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_KALYAN"
]
},
{
"t": "llm",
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
"q": "Why is self-supervised learning so important for pre-training LLMs and generative models?",
"a": "Self-supervised learning creates labels from the data itself: the next token, a masked word, a noised image to denoise. No human annotation is needed.\n- **Scale:** the internet, code and books give trillions of tokens; human-labelled datasets are millions at most. Model quality has scaled with data and compute, which only self-supervision can supply.\n- **General representations:** to predict the next token well, the model must learn grammar, facts, reasoning patterns and style, which then transfer to many tasks with little labelled data (fine-tuning, few-shot prompting).\n- **Same recipe across modalities:** masked image modelling, contrastive learning (CLIP), denoising (diffusion) and next-token prediction on audio tokens all follow the idea.\nThe labelled stages (SFT, preference tuning) are small and mainly shape behaviour; most knowledge comes from self-supervised pre-training.",
"k": [
"Labels derived from data",
"Unlocks web-scale data",
"Learns transferable representations",
"Supervised stages are small by comparison"
],
"f": [
"How is self-supervised different from unsupervised learning?",
"What self-supervised objective does CLIP use?"
],
"s": [
"R3_GH_KALYAN",
"R3_DC_GENAI",
"R3_GH_SROY"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "A new model scores suspiciously well on a popular benchmark. How do you check for data contamination?",
"a": "Contamination means benchmark questions (or answers) appeared in pre-training or fine-tuning data, so scores measure memorisation.\nChecks:\n1. **N-gram / exact overlap** between benchmark items and the training corpus (e.g. 13-gram matches), if you have the data.\n2. **Memorisation probes:** give the first half of a test item and see if the model completes it verbatim; check if it can reproduce answer options or the canary string.\n3. **Perturbation tests:** rephrase questions, shuffle multiple-choice options, change numbers. A big drop suggests memorisation.\n4. **Fresh or private held-out sets:** compare against post-cutoff questions (LiveBench-style) or an internal set never published.\n5. **Likelihood signals:** unusually low perplexity on test items versus similar unseen items (Min-K% prob style methods).\nMitigation: decontaminate training data, report contamination analysis, and rely on dynamic or private evaluations for decisions.",
"k": [
"Overlap / n-gram checks",
"Completion and option-order probes",
"Perturbed and fresh test sets",
"Perplexity-based detection"
],
"f": [
"How would you build an internal benchmark that resists contamination?",
"Is fine-tuning on benchmark-like data cheating?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Compare state-space models like Mamba with Transformers. What are the trade-offs?",
"a": "**Mamba (selective SSM)** processes a sequence with a recurrent state whose update depends on the input. Training uses a parallel scan; inference is recurrent.\nAdvantages:\n- **Linear** time in sequence length and a **constant-size state** at inference, so no growing KV cache and high throughput on long sequences.\n- Strong on long-sequence modalities (audio, genomics).\nWeaknesses:\n- The fixed-size state compresses history, so exact **recall/copying** of earlier content (associative recall, long in-context lookups) is weaker than attention.\n- Smaller ecosystem: fewer kernels, serving engines and fine-tuning recipes.\n**Hybrids** (Jamba, Zamba, several 2025 models interleaving Mamba-2 layers with a few attention layers) keep most of the efficiency while recovering recall.\nUse pure Transformers when quality and tooling matter most; consider SSM or hybrids for very long contexts, streaming, edge devices, or throughput-critical workloads.",
"k": [
"Linear time, constant state",
"Weaker exact recall",
"Hybrid SSM + attention models",
"Choose by context length and tooling"
],
"f": [
"Why can't an SSM do perfect copying of a long sequence?",
"How does Mamba's selectivity differ from classic S4?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "llm",
"d": "M",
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
"q": "What is a reasoning model (\"System 2\" or test-time compute), and how does it differ from a standard LLM?",
"a": "A reasoning model (OpenAI o-series, DeepSeek-R1, Claude extended thinking, Gemini thinking models) generates a long internal chain of thought before the final answer.\n- **Training:** besides SFT, it is trained with reinforcement learning on tasks with verifiable rewards (maths answers, unit tests), e.g. GRPO-style RL. The model learns to explore, check and backtrack in its reasoning tokens.\n- **Test-time compute:** accuracy improves with more reasoning tokens or more samples, a new scaling axis besides parameters and pre-training data.\n- **Differences in use:** higher latency and cost (thousands of hidden tokens), better at maths, code, planning and multi-step analysis, often worse value for simple lookups or chit-chat. Prompting style changes: give the goal and constraints; detailed \"think step by step\" instructions are usually unnecessary.\n- Many APIs expose a reasoning-effort or thinking-budget parameter.\nRoute simple requests to fast models and hard ones to reasoning models.",
"k": [
"Long hidden chain of thought",
"RL with verifiable rewards",
"Test-time compute scaling",
"Latency/cost trade-off, routing"
],
"f": [
"What is GRPO?",
"How would you decide when to use a reasoning model in production?"
],
"s": [
"R3_DC_GENAI",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "H",
"r": [
"mle",
"arch",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How does Mixture of Experts change inference cost? Why does a 47B-parameter MoE need memory for 47B but compute like a ~13B model?",
"a": "In an MoE layer, a router picks the top-k experts (e.g. 2 of 8 in Mixtral 8x7B) for each token. Only those experts' FFNs run.\n- **Compute (FLOPs per token)** depends on **active** parameters: shared attention + k experts ≈ 13B for Mixtral, so per-token compute is like a 13B dense model.\n- **Memory** depends on **total** parameters: all experts must be loaded because different tokens route to different experts, so you need room for ~47B weights.\nConsequences:\n- Great when you are compute-bound (large batches) and have plenty of GPU memory; less helpful for small-batch, memory-bandwidth-bound decoding, because with many tokens in flight most experts get touched anyway.\n- Serving needs **expert parallelism**, load balancing (some experts get hot), and all-to-all communication.\n- Training uses an auxiliary load-balancing loss or bias-based balancing (DeepSeek-V3) and expert capacity limits; dropped tokens hurt quality.\n- Quantisation and expert offloading are common to fit MoE on fewer GPUs.",
"k": [
"Active vs total parameters",
"Memory scales with total",
"Load balancing and capacity",
"Expert parallelism, all-to-all traffic"
],
"f": [
"What is expert collapse and how is it prevented?",
"Why is MoE less attractive on a single consumer GPU?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML"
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
"q": "What are attention sinks, and why do they matter for streaming and long-context inference?",
"a": "Trained LLMs put a large share of attention weight on the first few tokens (often BOS), regardless of their meaning. Softmax forces weights to sum to 1, so when no token is relevant the model \"parks\" attention on a consistent position: an **attention sink**.\nWhy it matters:\n- **Sliding-window KV caches:** if you evict the first tokens to keep memory bounded, perplexity explodes. **StreamingLLM** keeps a few sink tokens plus a recent window, allowing stable generation over very long streams without retraining.\n- **Quantisation and outliers:** sink tokens are linked to massive activation outliers that make low-bit quantisation harder.\n- **Model design:** some models add a learnable sink token or a softmax variant (adding 1 to the denominator / \"off-by-one\" attention, gated attention) so heads can attend to nothing.\nPractical takeaway: never drop the first tokens when compressing or windowing a KV cache.",
"k": [
"Softmax must sum to 1 → parking spot",
"First tokens get high weight",
"Keep sink tokens in windowed cache",
"Linked to activation outliers"
],
"f": [
"How does StreamingLLM work?",
"What is the 'softmax off by one' idea?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"arch",
"ds"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "What are Small Language Models (SLMs), and when would you choose one over a large model?",
"a": "SLMs are language models of roughly 0.5B to ~10B parameters, such as Phi, Gemma, Llama 3.2 1B/3B, Qwen small variants and Mistral small models. They use the same Transformer design but are trained heavily (many tokens per parameter), often with distillation and curated or synthetic data.\n**Choose an SLM when:**\n- Latency and cost matter at high volume (classification, routing, extraction, summarising short text).\n- Data must stay on device or on-premises (privacy, offline, edge, mobile).\n- A narrow task can be fine-tuned; a tuned 3B model often matches a general large model on that task.\n**Limitations:** weaker broad knowledge, long multi-step reasoning, long-context use and instruction robustness; more hallucination on open questions.\nA common pattern is a cascade or router: SLM first, escalate to a large model when confidence is low.",
"k": [
"Roughly <10B parameters",
"Cheap, fast, deployable on edge",
"Fine-tune for narrow tasks",
"Weaker reasoning/knowledge; use routing"
],
"f": [
"How would you decide whether a fine-tuned SLM is good enough?",
"Which techniques make small models strong?"
],
"s": [
"R3_AV_GENAI50",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is the difference between a Transformer, BERT, GPT and an LLM?",
"a": "- **Transformer:** the neural architecture (2017) built from attention and feed-forward layers, originally encoder-decoder for translation.\n- **BERT:** an **encoder-only** Transformer pre-trained with masked language modelling. Reads text bidirectionally; used for classification, NER, embeddings and retrieval. Not designed to generate free text.\n- **GPT:** a family of **decoder-only** Transformers trained with next-token prediction; generates text left to right. ChatGPT is a GPT model further tuned with SFT and RLHF.\n- **LLM:** a general term for very large language models (billions of parameters) trained on huge corpora. Most modern LLMs (GPT-4-class, Claude, Gemini, Llama) are decoder-only Transformers; BERT-base (110M) is usually called a pre-trained language model rather than an LLM.\nSo: Transformer is the architecture, BERT and GPT are model families using different halves of it, and \"LLM\" describes scale and capability.",
"k": [
"Transformer = architecture",
"BERT = encoder, MLM, understanding",
"GPT = decoder, generation",
"LLM = scale term"
],
"f": [
"Why can't BERT be used directly as a chatbot?",
"What is T5?"
],
"s": [
"R3_AV_LLMENG20",
"R3_GH_AMIT_ML",
"R3_IB_GENAI"
]
},
{
"t": "llm",
"d": "M",
"r": [
"research",
"mle",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What are the fundamental limitations of the Transformer architecture?",
"a": "1. **Quadratic attention** in sequence length (compute and, without FlashAttention, memory).\n2. **Growing KV cache** at inference: memory grows linearly with context and batch, often the serving bottleneck.\n3. **Fixed context window:** no persistent memory beyond it; knowledge is frozen at training time.\n4. **Positional generalisation:** performance degrades past the trained length without RoPE scaling or fine-tuning.\n5. **Autoregressive decoding** is sequential, so latency scales with output length.\n6. **Data and compute hunger:** weak inductive biases need huge datasets.\n7. **Reasoning limits:** fixed depth per token; long algorithmic tasks (exact arithmetic, counting) need chain-of-thought or tools.\n8. **Interpretability and reliability:** hallucination, sensitivity to prompt wording.\nResponses include efficient attention, GQA/MLA, SSM hybrids, speculative decoding, retrieval and tool use, and test-time reasoning.",
"k": [
"Quadratic attention, KV cache growth",
"Fixed context, frozen knowledge",
"Sequential decoding latency",
"Weak inductive bias, data hunger"
],
"f": [
"Which limitation matters most for your current product?",
"How do tools address arithmetic weakness?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML"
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
"q": "How do diffusion language models differ from autoregressive LLMs? Would you use them for latency-sensitive applications?",
"a": "**Autoregressive LLMs** generate one token at a time, left to right; each token needs a forward pass.\n**Diffusion language models** (e.g. LLaDA, Mercury, Gemini Diffusion research) start from a fully masked or noised sequence and iteratively denoise many positions in parallel over a fixed number of steps, refining the whole output at once.\n- **Potential speed:** if the step count is much smaller than the output length, throughput per sequence can be several times higher. They can also revise earlier positions and fill in the middle naturally.\n- **Costs:** each step processes the full sequence with bidirectional attention, so KV caching is less straightforward; output length is often fixed in advance; quality still generally trails the best autoregressive models on reasoning and long-form tasks, and tooling is immature.\nFor latency-sensitive production today I would default to an autoregressive model with speculative decoding and good serving, and pilot a diffusion LM only for tasks like code completion or short edits where its parallel refinement shines, after benchmarking quality.",
"k": [
"Parallel iterative denoising vs token-by-token",
"Fewer steps → faster",
"No easy KV cache, fixed length",
"Quality and tooling gap"
],
"f": [
"What is masked diffusion for discrete tokens?",
"Why does editing fit diffusion LMs well?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Why does attention use softmax, and what alternatives exist?",
"a": "Softmax turns raw similarity scores into a **probability distribution**: weights are positive, sum to 1, are differentiable, and emphasise the highest scores while keeping some weight on others. The output is then a convex combination of value vectors, which keeps its scale stable.\nDownsides:\n- Every query must spend all its attention somewhere (leading to attention sinks).\n- Exponentials can overflow, so implementations subtract the max (FlashAttention uses an online softmax).\n- Dense softmax over n keys is what makes attention O(n²).\nAlternatives studied:\n- **Sigmoid attention** (independent weights per key, needs normalisation tricks).\n- **Sparsemax / entmax** for exactly-zero weights.\n- **Linear / kernel attention** (feature maps instead of exp) for O(n) cost.\n- **Softmax+1 / gated attention** so a head can attend to nothing.\nSoftmax remains standard because it trains reliably and is well supported by kernels.",
"k": [
"Probability distribution over keys",
"Differentiable, emphasises top scores",
"Numerical stability trick",
"Linear, sparse and sigmoid alternatives"
],
"f": [
"How does online softmax enable FlashAttention?",
"What does a head do when no token is relevant?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Estimate the parameter count of a decoder-only Transformer from its config (layers, d_model, vocab). Walk through the dimensions of each block.",
"a": "Take a Llama-style model with `L` layers, hidden size `d`, FFN size `d_ff`, vocab `V`.\n**Per layer:**\n- Attention: `W_Q, W_K, W_V, W_O` each `d × d` → `4d²` (with GQA, K and V shrink to `d × d_kv`).\n- FFN with SwiGLU: three matrices `d × d_ff` → `3·d·d_ff` (classic GELU FFN: `2·d·4d = 8d²`).\n- Norms: ~`2d`, negligible.\n**Embeddings:** `V × d` input, plus `V × d` output head unless tied.\n**Example (Llama-2-7B):** d = 4096, L = 32, d_ff = 11008, V = 32000.\n- Attention 4·4096² ≈ 67M; FFN 3·4096·11008 ≈ 135M; per layer ≈ 202M; ×32 ≈ 6.5B.\n- Embedding + head 2·32000·4096 ≈ 0.26B. Total ≈ **6.7B**.\nShapes in one head: Q, K, V are `n × d_head` with `d_head = d/h = 128`; scores `n × n`; output concatenated to `n × d`. A quick rule for classic blocks: ≈ `12·L·d²`.",
"k": [
"4d² attention, 8d² classic FFN",
"~12Ld² rule",
"Embeddings V·d, tying",
"Head dim = d/h"
],
"f": [
"How does GQA change the count?",
"How much memory does this model need in FP16 for weights?"
],
"s": [
"R3_GH_LLMGENAI"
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
"q": "How would you investigate what an LLM has learned internally? Discuss interpretability methods.",
"a": "Methods from coarse to fine:\n1. **Behavioural testing:** targeted prompts, counterfactual edits, checklists. Cheap, tells you what but not how.\n2. **Attribution:** gradient × input, integrated gradients, attention rollout to see which input tokens influenced an output. Attention weights alone are not reliable explanations.\n3. **Probing:** train small linear classifiers on hidden states to test whether a property (part of speech, truthfulness, sentiment) is linearly encoded at each layer.\n4. **Logit lens / tuned lens:** project intermediate residual-stream states through the unembedding to watch predictions form across layers.\n5. **Mechanistic interpretability:** activation patching and causal tracing to locate circuits (e.g. induction heads, factual recall in mid-layer MLPs); **sparse autoencoders** to split activations into more interpretable features; steering by adding feature directions.\nIn product settings, explanations mostly come from citations (RAG), visible reasoning and evaluation, because faithful internal explanations remain hard.",
"k": [
"Attention ≠ explanation",
"Probing for linear encodings",
"Activation patching / causal tracing",
"Sparse autoencoders, feature steering"
],
"f": [
"What is an induction head?",
"How would you explain a model's decision to a regulator?"
],
"s": [
"R3_DC_LLM",
"R3_DC_NLP"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"ds",
"prompt"
],
"x": [
"fresher",
"jr"
],
"q": "What are the key limitations of current LLMs?",
"a": "1. **Hallucination:** fluent but false statements, invented citations.\n2. **Knowledge cutoff:** no awareness of events after training unless given via retrieval or tools.\n3. **Context limits:** finite window, cost grows with length, and recall degrades in very long inputs.\n4. **Reasoning and arithmetic errors:** especially multi-step logic, counting, exact calculation without tools.\n5. **Prompt sensitivity and non-determinism:** small wording changes alter outputs.\n6. **Bias and safety:** reflect biases in training data; can be jailbroken or prompt-injected.\n7. **Cost and latency:** large models are expensive to run.\n8. **Privacy and IP:** risk of leaking sensitive data or reproducing copyrighted text.\n9. **No persistent memory** across sessions by default.\nMitigations: RAG for facts, tools for computation, guardrails, evaluation pipelines, smaller fine-tuned models for cost, and human review for high-stakes outputs.",
"k": [
"Hallucination",
"Knowledge cutoff",
"Context and cost limits",
"Bias, security, privacy"
],
"f": [
"Which limitation does RAG address, and which does it not?",
"How do tools help with arithmetic?"
],
"s": [
"R3_IB_GENAI",
"R3_DC_LLM",
"R3_AV_GENAI50"
]
},
{
"t": "llm",
"d": "M",
"r": [
"genai",
"arch"
],
"x": [
"jr",
"mid"
],
"q": "How do you handle outdated information in an LLM application?",
"a": "Model weights are frozen at the training cutoff, so keep facts out of the weights where possible:\n1. **Retrieval-augmented generation** over a regularly refreshed index (incremental indexing, document timestamps, deleting stale versions).\n2. **Tools / live APIs** for volatile data (prices, stock, weather, policy databases).\n3. **Prompt with the current date** and instruct the model to rely on provided sources and to say when information may be outdated.\n4. **Metadata filtering and recency boosting** in retrieval so newer documents win conflicts.\n5. **Periodic fine-tuning** only for stable domain style or terminology, not fast-changing facts.\n6. **Model upgrades** to newer base models with later cutoffs, validated by regression evaluation.\n7. **Monitoring:** track user corrections and questions about recent events to detect knowledge gaps.",
"k": [
"Keep volatile facts out of weights",
"RAG with fresh index, recency",
"Tools for live data",
"Date in prompt, evaluation on upgrades"
],
"f": [
"How do you resolve conflicting old and new documents in retrieval?",
"When does fine-tuning make sense for knowledge?"
],
"s": [
"R3_AV_LLMENG20",
"R3_IB_GENAI"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Do modern LLMs use dropout and weight decay during pre-training? Why or why not?",
"a": "- **Dropout:** most large pre-training runs (Llama, many GPT-style models) use **dropout = 0**. With trillions of tokens and usually a single epoch, the model sees each example roughly once, so overfitting is not the main risk; dropout would slow learning and add noise. Dropout (0.05–0.1) is still common in small-data fine-tuning and LoRA (lora_dropout).\n- **Weight decay:** yes, typically **AdamW with decoupled weight decay ≈ 0.1**, often excluding biases, norm weights and sometimes embeddings. It acts less as an overfitting cure and more as an optimisation stabiliser that keeps weight norms in check.\n- Other regularisation-like tools: gradient clipping, learning-rate warmup and cosine or WSD decay, data deduplication.\nThis contrasts with classic deep learning, where small labelled datasets made dropout essential.",
"k": [
"Dropout usually 0 in large pre-training",
"Single epoch → little overfitting",
"AdamW weight decay ~0.1",
"Dropout still used in fine-tuning"
],
"f": [
"What is decoupled weight decay?",
"When would you turn dropout on?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What learning-rate schedule and stabilisation tricks are used when training LLMs?",
"a": "- **Warmup:** increase the LR linearly from ~0 over the first few hundred to few thousand steps. Adam's second-moment estimates are poor at the start, and large early updates cause divergence.\n- **Decay:** cosine decay to ~10% of the peak is classic. **Warmup-Stable-Decay (WSD)** keeps a constant LR and decays sharply at the end, which makes it easy to continue training or produce intermediate checkpoints.\n- **Peak LR** scales down as models get larger (e.g. ~3e-4 for 7B, lower for 70B); muP-style parameterisation lets you tune on small models and transfer.\n- **Gradient clipping** at global norm ~1.0.\n- **AdamW** with β2 ≈ 0.95 for stability, epsilon tuned.\n- **Batch size ramp-up** in some runs.\n- For fine-tuning: smaller LRs (1e-5 to 2e-5 full fine-tuning, ~1e-4 to 2e-4 LoRA), short warmup, cosine or linear decay.",
"k": [
"Warmup then decay",
"Cosine vs WSD",
"Clip gradients at ~1.0",
"Smaller LR for bigger models / fine-tuning"
],
"f": [
"Why is β2=0.95 preferred over 0.999 for LLMs?",
"What is muP?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "llm",
"d": "H",
"r": [
"research",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "What is Multi-head Latent Attention (MLA), and how does it compare with GQA for KV-cache size?",
"a": "MLA (introduced in DeepSeek-V2, used in DeepSeek-V3/R1) reduces KV-cache memory by **compressing keys and values into a low-dimensional latent vector** per token.\n- Instead of caching full K and V for every head, the model caches a small latent `c` (e.g. 512 dims) plus a small decoupled RoPE key part. At attention time, K and V are reconstructed with up-projection matrices; with matrix absorption, the up-projections can be folded into the query and output projections, so reconstruction is cheap.\n- **GQA** saves memory by sharing K/V across groups of query heads (e.g. 8 KV heads for 64 query heads). It reduces cache by the group factor but loses some expressiveness.\n- MLA reaches a cache size similar to or smaller than GQA while keeping per-head distinct keys and values, and DeepSeek reported quality on par with or better than MHA.\n- Complication: RoPE does not commute with the compression, hence the separate rotary component.\nTrade-off: more complex kernels and conversion; GQA remains simpler and widely supported.",
"k": [
"Cache a compressed latent, not full K/V",
"Up-projection absorbed into Q/O",
"Decoupled RoPE component",
"Smaller cache than GQA at similar quality"
],
"f": [
"How would you compute KV cache size for MLA vs GQA?",
"Why can't RoPE be applied directly to the latent?"
],
"s": []
},
{
"t": "tok",
"d": "M",
"r": [
"mle",
"genai",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Compare BPE, WordPiece, Unigram and SentencePiece tokenization.",
"a": "- **BPE (Byte-Pair Encoding):** start from characters (or bytes) and repeatedly merge the most frequent adjacent pair. Encoding applies learned merges in order. Byte-level BPE (GPT-2 onward, tiktoken, Llama 3) works on UTF-8 bytes, so any string can be encoded with no unknown tokens.\n- **WordPiece (BERT):** also builds the vocabulary by merging, but picks the merge that most increases training-data likelihood (pair frequency normalised by part frequencies). Continuation pieces get a `##` prefix; encoding uses greedy longest-match.\n- **Unigram LM (T5, ALBERT, many SentencePiece models):** start with a large candidate vocabulary and prune pieces that least reduce likelihood; supports sampling several segmentations (subword regularisation).\n- **SentencePiece:** a library/framework, not an algorithm. It treats input as a raw stream including spaces (shown as `▁`), so it needs no language-specific pre-tokenisation; it can train BPE or Unigram. Good for languages without spaces (Japanese, Chinese).",
"k": [
"BPE = frequency merges",
"WordPiece = likelihood-based merges, ##",
"Unigram = prune from large vocab",
"SentencePiece = library, raw text with ▁"
],
"f": [
"Why do byte-level tokenizers never produce UNK?",
"Which tokenizer would you pick for a multilingual model?"
],
"s": [
"R3_IB_GENAI",
"R3_IB_LLM",
"R3_DC_NLP",
"R3_DI_LLM"
]
},
{
"t": "tok",
"d": "M",
"r": [
"mle",
"research",
"arch"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What are the trade-offs of a large versus small vocabulary size in an LLM?",
"a": "**Larger vocabulary (e.g. 128K–256K, Llama 3, Gemma):**\n- Fewer tokens per text → shorter sequences, cheaper attention, more content per context window, faster generation per word.\n- Better coverage of non-English scripts and code.\n- Costs: bigger embedding and output-head matrices (V × d each), a more expensive softmax over V at every step, and rare tokens that get few training updates (under-trained or \"glitch\" tokens).\n**Smaller vocabulary (e.g. 32K):**\n- Fewer parameters in embeddings, each token well trained.\n- Longer sequences, more inference steps, poorer compression for many languages.\nFor multilingual or code-heavy models, 100K+ is now typical; for small models the embedding share of parameters is a real concern, so smaller vocabularies or tied embeddings are used. Choose by measuring tokens-per-word on your target languages and the parameter budget.",
"k": [
"Sequence length vs embedding size",
"Softmax cost over V",
"Rare/under-trained tokens",
"Multilingual coverage"
],
"f": [
"How would you measure tokenizer efficiency across languages?",
"What is weight tying and why do small models use it?"
],
"s": [
"R3_GH_KALYAN",
"R3_GH_LLMGENAI",
"R3_DI_LLM"
]
},
{
"t": "tok",
"d": "E",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "After tokenization, how are tokens turned into embeddings that the Transformer processes?",
"a": "1. The tokenizer maps text to **integer IDs** from its vocabulary, e.g. \"Hello world\" → `[9906, 1917]`.\n2. The model has an **embedding matrix** `E` of shape `V × d_model` (vocab size × hidden size). Each ID selects one row: a lookup, equivalent to multiplying a one-hot vector by E.\n3. Position information is added (learned/sinusoidal position vectors) or injected later inside attention (RoPE).\n4. The resulting `n × d_model` matrix flows through the Transformer layers, which make each vector **contextual**.\n5. At the output, a projection (often the transpose of E when weights are tied) maps hidden states back to V logits.\nThe embedding matrix is learned during pre-training like any other weights; similar tokens end up with similar vectors.",
"k": [
"Text → token IDs → row lookup",
"E is V × d_model, learned",
"Position info added or via RoPE",
"Output head may tie to E"
],
"f": [
"Why is a lookup equal to one-hot times a matrix?",
"What happens to an embedding row for a token never seen in training?"
],
"s": [
"R3_GH_KALYAN",
"R3_DC_LLM",
"R3_GH_AMIT_ML"
]
},
{
"t": "tok",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is a token embedding matrix, how are its dimensions chosen, and what is weight tying?",
"a": "The embedding matrix has shape **V × d_model**: one row per vocabulary entry, row length equal to the model's hidden size.\n- **V** comes from the tokenizer (32K, 128K, 256K...).\n- **d_model** is set by the architecture to balance capacity and compute (e.g. 2048 for ~1B models, 4096 for 7–8B, 8192 for 70B).\n- Parameters: e.g. 128,256 × 4,096 ≈ 525M, which is a large share of a small model.\n**Weight tying:** use the same matrix for the input embedding and the output (unembedding) projection, `logits = h · Eᵀ`. Benefits: saves V × d parameters and can help generalisation since both roles learn similar token geometry. Small models (Gemma, many sub-3B models) usually tie; large models often untie because the saving is relatively small and separate matrices give slightly better quality.\nEmbeddings are often excluded from weight decay and may need special handling when you add new tokens (initialise new rows to the mean of existing ones).",
"k": [
"Shape V × d_model",
"Big share of params in small models",
"Tied input/output embeddings",
"Initialising new token rows"
],
"f": [
"How would you add 500 domain tokens to an existing model?",
"Why might large models untie embeddings?"
],
"s": [
"R3_DI_LLM",
"R3_GH_KALYAN"
]
},
{
"t": "tok",
"d": "M",
"r": [
"mle",
"research",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "Your LLM struggles with multi-digit arithmetic and counting letters. How does tokenization contribute, and what can you do?",
"a": "Tokenizers split numbers and words in irregular ways: \"12345\" might be `[\"123\", \"45\"]` while \"12346\" becomes `[\"12\", \"346\"]`. Digits of the same place value do not align across numbers, so the model cannot learn a clean column-wise addition algorithm. Letter counting fails because the model sees \"strawberry\" as two or three opaque tokens, not ten characters.\nRemedies:\n- **Model design:** split numbers into single digits (Llama, Mistral do this) or fixed 3-digit groups, sometimes right-to-left; position tricks for digits (e.g. Abacus embeddings in research).\n- **Prompting:** ask the model to spell the word out or write numbers digit by digit, then reason; chain-of-thought helps.\n- **Tools:** route arithmetic to a calculator or code interpreter; this is the reliable production answer.\n- **Fine-tuning** on arithmetic data with consistent formatting helps but does not guarantee correctness on longer numbers.",
"k": [
"Irregular number chunking",
"Tokens hide characters",
"Digit-level tokenisation helps",
"Use tools/code for exact math"
],
"f": [
"Why does 'How many r's in strawberry' fail?",
"How would you design a tokenizer for a math-focused model?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "tok",
"d": "E",
"r": [
"genai",
"arch",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is a token, and how do you estimate token counts and API cost for an LLM application?",
"a": "A **token** is the unit the model reads and writes: a word, part of a word, punctuation or byte sequence. For English with modern tokenizers, 1 token ≈ 4 characters ≈ 0.75 words (so 1,000 words ≈ 1,300–1,500 tokens). Other languages and code often use more tokens per word.\n**Estimating cost:**\n1. Count with the model's own tokenizer (e.g. `tiktoken`, Hugging Face tokenizer, or the provider's count-tokens endpoint), not word counts.\n2. Per request: system prompt + few-shot examples + retrieved context + chat history + user input = input tokens; expected answer length (plus hidden reasoning tokens for reasoning models) = output tokens.\n3. Cost = input_tokens × input_price + output_tokens × output_price; output is usually 3–5× more expensive per token. Apply discounts for cached prompt prefixes and batch APIs.\n4. Multiply by requests per day and add headroom for retries.\nFor self-hosted models, estimate GPU-hours from throughput (tokens/s) at your target latency instead.",
"k": [
"~4 chars or 0.75 words per English token",
"Count with the real tokenizer",
"Input + output (and reasoning) tokens",
"Caching and batch discounts"
],
"f": [
"Why do reasoning models cost more than their visible output suggests?",
"How would you cut tokens in a RAG prompt?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "tok",
"d": "M",
"r": [
"genai",
"mle",
"prompt"
],
"x": [
"jr",
"mid"
],
"q": "What are special tokens and chat templates, and what goes wrong if you use the wrong template?",
"a": "**Special tokens** are reserved vocabulary entries with structural meaning: BOS/EOS (start/end of sequence), PAD, UNK, separators like BERT's `[CLS]`/`[SEP]`, and chat markers such as `<|im_start|>`, `<|start_header_id|>` or `[INST]`.\nA **chat template** defines how a list of messages (system, user, assistant, tool) is turned into one token sequence with those markers. Each instruction-tuned model was trained with one specific template; in Hugging Face it is stored in the tokenizer (`apply_chat_template`).\nUsing the wrong template, or missing EOS, causes:\n- The model not stopping, rambling into fake \"User:\" turns.\n- Weaker instruction following and safety behaviour.\n- Tool-call parsing failures.\n- In fine-tuning, a mismatch between training and serving formats, which silently degrades quality.\nAlso make sure special tokens in **user input** are escaped so users cannot inject role markers.",
"k": [
"BOS/EOS/PAD and role markers",
"Template must match training",
"Wrong template → no stop, worse quality",
"Escape special tokens in user text"
],
"f": [
"How do you add a new special token for fine-tuning?",
"Why must EOS be in SFT training examples?"
],
"s": []
},
{
"t": "tok",
"d": "M",
"r": [
"prompt",
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How does the choice of tokenizer affect prompt engineering, cost and model behaviour?",
"a": "- **Cost and context:** the same prompt can be 20–50% more tokens on one model than another, and far more for non-Latin scripts. Budget and context limits differ accordingly.\n- **Format sensitivity:** leading/trailing spaces and newlines change tokens (\" yes\" vs \"yes\"), which matters for few-shot labels, stop sequences and logit bias. Prompts that end with a trailing space can degrade completions (\"token healing\" fixes this in some libraries).\n- **Structured output:** JSON, XML and code are tokenized differently; compact formats use fewer tokens.\n- **Rare strings:** IDs, hashes, product codes and URLs break into many tokens, making exact copying error-prone; ask the model to copy carefully or avoid making it reproduce them (return an index instead).\n- **Counting and character tasks** fail because characters are hidden inside tokens.\n- **Label choice:** for classification with logprobs, choose labels that are single tokens.\nAlways test prompts with the target model's tokenizer.",
"k": [
"Token counts vary across models/languages",
"Whitespace changes tokens",
"Long IDs are fragile",
"Single-token labels for classification"
],
"f": [
"How would you make an LLM return a document ID reliably?",
"What is token healing?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "tok",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What is the difference between embedding short text and long text, and how does that affect retrieval?",
"a": "An embedding model compresses its whole input into one vector.\n- **Short text** (a query, title, sentence): the vector captures one focused meaning, so similarity is precise.\n- **Long text** (pages, sections): many topics are averaged into one vector, diluting each; a query about a single detail may match poorly. Inputs beyond the model's max length (often 512 tokens for older models, 8K+ for newer ones) are truncated silently.\nConsequences and fixes:\n- Queries and documents are asymmetric; use models trained for asymmetric search (query/passage prefixes or instructions, e.g. E5, BGE, Nomic).\n- Chunk long documents into coherent passages; add titles or context to chunks (contextual chunk headers).\n- Use multi-vector representations (ColBERT late interaction) or small-to-big retrieval: embed small units, return larger parent sections.\n- Evaluate on your data: recall@k for different chunk sizes.",
"k": [
"One vector per input → dilution",
"Truncation at max length",
"Asymmetric query/passage models",
"Chunking, parent-child, multi-vector"
],
"f": [
"What is late interaction in ColBERT?",
"How do you pick chunk size empirically?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "tok",
"d": "H",
"r": [
"mle",
"genai",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Walk through how you would improve (fine-tune) a sentence-transformer embedding model for your domain.",
"a": "1. **Baseline:** build an evaluation set of real queries with labelled relevant passages; measure recall@k / nDCG@10 for several off-the-shelf models.\n2. **Training data:** mine (query, positive passage) pairs from logs, FAQs, titles and their sections, or generate synthetic queries for passages with an LLM; filter low-quality pairs.\n3. **Hard negatives:** retrieve top-k passages with the current model and keep high-ranking non-relevant ones (check they are truly negative to avoid false negatives).\n4. **Loss:** contrastive **MultipleNegativesRankingLoss / InfoNCE** with in-batch negatives (larger batch = more negatives; use cached/GradCache tricks), or triplet loss; distil from a cross-encoder reranker (MarginMSE) for better signals.\n5. **Training:** small learning rate (~2e-5), 1–3 epochs, keep a general-domain mix to avoid forgetting; optionally Matryoshka loss to allow truncated dimensions.\n6. **Evaluate and deploy:** compare against baseline, then re-embed the entire corpus (vectors from old and new models are not compatible).",
"k": [
"Domain eval set first",
"Synthetic queries + hard negatives",
"Contrastive loss with in-batch negatives",
"Re-index after model change"
],
"f": [
"Why are false negatives dangerous in hard-negative mining?",
"How large should the batch be for in-batch negatives?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "tok",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Explain contrastive learning and the InfoNCE loss used to train embedding models.",
"a": "Contrastive learning trains an encoder so that **positive pairs** (a query and its answer, two augmentations of an image, an image and its caption) are close in embedding space and **negatives** are far apart.\n**InfoNCE** for an anchor `q`, positive `k+` and negatives `k_i`:\n`L = -log( exp(sim(q,k+)/τ) / Σ_j exp(sim(q,k_j)/τ) )`\nwhere sim is usually cosine similarity and τ a temperature. It is a softmax cross-entropy where the \"correct class\" is the positive.\n- **In-batch negatives:** every other example in the batch serves as a negative, so large batches matter (CLIP used 32K).\n- **Temperature τ:** low τ sharpens the distribution and focuses on hard negatives; CLIP learns τ.\n- **Hard negatives** improve discrimination; **false negatives** (actually relevant items treated as negatives) hurt.\nUsed in SimCLR, CLIP, sentence-transformers, E5/BGE, dense retrievers like DPR.",
"k": [
"Pull positives, push negatives",
"InfoNCE = softmax over similarities",
"In-batch negatives, batch size",
"Temperature and hard negatives"
],
"f": [
"Why does CLIP need such large batches?",
"What is the role of temperature?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "tok",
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
"q": "You need to adapt a pre-trained LLM to a domain full of jargon (e.g. molecular biology or legal codes). Should you extend the tokenizer vocabulary?",
"a": "Check first: tokenize a domain sample and measure tokens per word and how badly key terms fragment. Fragmentation costs context and money, but the model can still learn multi-token terms.\n**Options:**\n1. **Keep the tokenizer** and do continued pre-training / fine-tuning on domain text. Simplest, no compatibility issues; often enough.\n2. **Extend the vocabulary** with frequent domain terms: add tokens, resize embeddings (`resize_token_embeddings`), initialise new rows sensibly (mean of the sub-token embeddings that previously formed the term), then continued pre-training so new embeddings and output rows are learned. Requires a meaningful amount of domain text; with LoRA you must also train the embedding and LM-head layers.\n3. **New tokenizer + training from scratch:** only for very large data and budget.\nRisks of extension: poorly trained new tokens, mismatch with existing chat templates, and tooling differences. Measure downstream quality, not just compression.",
"k": [
"Measure fragmentation first",
"Continued pre-training often enough",
"Init new embeddings from sub-token mean",
"Must train embeddings/LM head"
],
"f": [
"Which LoRA settings are needed when adding tokens?",
"How much domain data is needed for vocabulary extension?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "prompt",
"d": "E",
"r": [
"prompt",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What is prompt engineering, and what is the basic structure of a good prompt?",
"a": "Prompt engineering is designing the input to an LLM so it reliably produces the output you need, without changing model weights.\nA well-structured prompt usually contains:\n1. **Role / context:** who the model is acting as and the background (\"You are a support assistant for an airline\").\n2. **Task instruction:** a clear, specific action (\"Summarise the complaint in two sentences and classify its urgency\").\n3. **Input data:** the text to work on, clearly separated with delimiters or tags (`<ticket>...</ticket>`).\n4. **Constraints:** length, tone, audience, what not to do, what to say when unsure.\n5. **Output format:** JSON schema, bullet list, headings.\n6. **Examples (optional):** one or more input → output demonstrations.\nGood habits: be explicit rather than clever, put the most important instructions clearly, state positive instructions (\"answer in English\") rather than only prohibitions, and test against a set of real inputs.",
"k": [
"Role, task, input, constraints, format",
"Delimit data from instructions",
"Examples when format is subtle",
"Test on real inputs"
],
"f": [
"How is prompt engineering different from fine-tuning?",
"Where would you put instructions in a very long prompt?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_AV_GENAI50",
"R3_DC_LLM",
"R3_IB_LLM"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is in-context learning, and why does it work?",
"a": "**In-context learning (ICL)** is an LLM's ability to perform a new task from instructions and examples placed in the prompt, with **no weight updates**. Few-shot prompting is the most common form.\nWhy it works (current understanding):\n- Pre-training data contains countless implicit \"tasks\" (lists, Q&A pairs, translations), so the model learns to infer the task from the pattern in context.\n- Examples mostly teach **format, label space and the input distribution**; studies found models are often surprisingly robust to wrong labels in demonstrations, while larger models follow the given mapping more.\n- Mechanistically, attention heads such as induction heads copy and continue patterns; some work frames ICL as implicit optimisation over the context.\nPractical properties: sensitive to example choice, order and formatting; limited by context length; improves with model scale. It is the cheapest way to adapt a model and the baseline to beat before fine-tuning.",
"k": [
"Task learned from prompt, no weight updates",
"Examples teach format and label space",
"Sensitive to order/selection",
"Scales with model size"
],
"f": [
"When does ICL stop being enough and fine-tuning wins?",
"What is an induction head?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_DC_GENAI",
"R3_GH_KALYAN"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "What should you keep in mind when writing few-shot examples? How do you choose and order them?",
"a": "- **Representative and diverse:** cover the main input types and edge cases, including negatives (\"not applicable\" cases).\n- **Balanced labels:** a skewed set biases the model toward the majority label; also beware recency bias (the last example's label is favoured) and order effects. Shuffle or balance.\n- **Consistent format:** examples must use exactly the output format you want; any inconsistency is copied.\n- **Quality over quantity:** 3–5 good examples usually beat 20 mediocre ones; more costs tokens and latency.\n- **Dynamic selection:** for large, varied tasks, retrieve the examples most similar to the current input (embedding similarity, kNN), optionally with diversity (MMR).\n- **Avoid leaking test data** and avoid examples so specific the model copies their content.\n- **Separate examples clearly** from the real input with delimiters.\n- Evaluate the effect: compare zero-shot vs few-shot on a validation set; sometimes a clear instruction beats examples, especially with reasoning models.",
"k": [
"Diverse, balanced, consistent",
"Order and recency bias",
"Dynamic retrieval of examples",
"Measure against zero-shot"
],
"f": [
"How would you implement dynamic few-shot selection?",
"Why can few-shot examples hurt reasoning models?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_KALYAN"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is self-consistency prompting, and how does it improve reasoning?",
"a": "Self-consistency samples **several independent chain-of-thought answers** (temperature > 0, e.g. 5–20 samples) and takes a **majority vote** over the final answers.\nWhy it helps: a hard problem can be solved by many reasoning paths; wrong paths tend to disagree with each other, while correct ones converge on the same answer. Marginalising over paths reduces the chance that one unlucky chain decides the output. It gave large gains on arithmetic and commonsense benchmarks over single greedy CoT.\nTrade-offs:\n- Cost and latency scale with the number of samples (can run in parallel).\n- Needs answers that can be compared (numbers, labels, options); for free text use an LLM judge or \"universal self-consistency\" to pick the most consistent response.\n- The agreement rate is a useful **confidence signal**: low agreement can trigger escalation to a human or a stronger model.\nRelated: best-of-N with a verifier or reward model, which selects by score rather than vote.",
"k": [
"Sample multiple CoT paths",
"Majority vote over answers",
"Cost × N",
"Agreement as confidence"
],
"f": [
"How does best-of-N with a verifier differ?",
"How would you apply this to open-ended answers?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "prompt",
"d": "H",
"r": [
"prompt",
"genai",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Chain-of-thought prompting is not giving correct answers on your task. How else can you improve LLM reasoning?",
"a": "1. **Decompose:** least-to-most or plan-then-solve prompting; split into sub-questions handled by separate calls (prompt chaining) with intermediate validation.\n2. **Sample and select:** self-consistency voting, or best-of-N with a verifier or unit tests.\n3. **Search:** Tree-of-Thoughts style exploration with evaluation of partial solutions, for planning or puzzles.\n4. **Verify and revise:** ask the model to check its answer against constraints, Chain-of-Verification, or a second model as critic; only accept revisions supported by evidence.\n5. **Offload to tools:** code execution for maths, retrieval for facts, solvers for constraints (program-of-thought).\n6. **Better context:** give the needed facts, definitions and worked examples of the reasoning style.\n7. **Switch model:** a reasoning model with a larger thinking budget often beats elaborate prompting.\n8. **Fine-tune** on reasoning traces, or use RL with verifiable rewards, when the task is stable and high-volume.\nDiagnose first: look at failures to see whether the problem is missing knowledge, arithmetic, instruction misreading or planning.",
"k": [
"Decomposition / chaining",
"Self-consistency, verifiers",
"Tools for computation",
"Reasoning models or fine-tuning"
],
"f": [
"What is program-of-thought prompting?",
"How do you evaluate whether a reasoning change actually helped?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How can you reduce hallucinations through prompt design?",
"a": "1. **Ground the answer:** provide source text and instruct \"answer only from the context below; if the answer is not there, say you don't know.\"\n2. **Give an explicit escape hatch:** allow \"insufficient information\" as a valid output; models hallucinate more when every answer must be filled in.\n3. **Require citations / quotes:** ask the model to quote the supporting sentence or cite chunk IDs, then verify quotes programmatically.\n4. **Narrow the task:** specific questions, constrained output formats, enumerated options rather than open text.\n5. **Step-by-step extraction then answer:** first extract relevant facts, then answer from them.\n6. **Lower temperature** for factual tasks.\n7. **Self-check:** Chain-of-Verification (draft, generate verification questions, answer them independently, revise).\n8. **Avoid leading questions** that presuppose false facts (\"Why did X win the 2030 prize?\").\nPrompting reduces but does not eliminate hallucination; combine with retrieval quality, validators and evaluation.",
"k": [
"Ground in context + 'I don't know' option",
"Quotes/citations to verify",
"Constrain scope and format",
"Self-verification steps"
],
"f": [
"How do you verify citations automatically?",
"Why do leading questions increase hallucination?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_IB_GENAI",
"R3_GH_KALYAN",
"R3_DC_LLM"
]
},
{
"t": "prompt",
"d": "E",
"r": [
"prompt",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What are prompt templates, and why are they used?",
"a": "A prompt template is a reusable prompt with **placeholders** filled at runtime, e.g.\n```python\nTEMPLATE = (\n    \"You are a support assistant.\n\"\n    \"Answer using only the context.\n\"\n    \"<context>{context}</context>\n\"\n    \"Question: {question}\"\n)\nprompt = TEMPLATE.format(context=docs, question=user_q)\n```\nWhy use them:\n- **Consistency:** every request gets the same instructions, format and safety rules.\n- **Separation of concerns:** prompt text lives apart from code, can be versioned, reviewed and A/B tested.\n- **Reuse and composition:** frameworks (LangChain `PromptTemplate`, Jinja, chat templates for message lists) build prompts from parts: system message, few-shot block, retrieved context.\n- **Safety:** clear slots and delimiters make it easier to escape or validate user input before insertion.\nPitfalls: unescaped braces, user input breaking delimiters, and templates drifting across services without versioning.",
"k": [
"Placeholders filled at runtime",
"Consistency and versioning",
"Composition in frameworks",
"Escape user input"
],
"f": [
"How would you store and version templates?",
"What is the difference between a prompt template and a chat template?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you evaluate the effectiveness of a prompt?",
"a": "1. **Define success** for the task: accuracy, format validity, faithfulness to sources, tone, length, refusal correctness, latency and cost.\n2. **Build a test set:** 50–500 representative inputs, including edge cases and adversarial ones, with expected outputs or grading rubrics.\n3. **Score automatically where possible:** exact match / F1 for extraction, schema validation for JSON, unit tests for code, embedding or LLM-as-judge with a rubric for open text (calibrate the judge against human labels).\n4. **Compare variants** on the same set and with the same model and settings; run several samples if temperature > 0 and look at variance, not one run.\n5. **Error analysis:** read failures, cluster them (misread instruction, missing info, format), and change the prompt to target the biggest cluster.\n6. **Check regressions** on previously passing cases, and track tokens/latency.\n7. **Validate online** with a small A/B test or shadow traffic before full rollout.",
"k": [
"Explicit metrics per task",
"Representative test set",
"Automated + rubric-based scoring",
"Error analysis and regression checks"
],
"f": [
"How do you make an LLM judge reliable?",
"How many examples do you need to trust a difference?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "prompt",
"d": "E",
"r": [
"prompt",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What are common pitfalls in prompt design, such as ambiguous instructions or leading questions?",
"a": "- **Ambiguity:** \"Summarise this\" without length, audience or focus gives inconsistent results. Specify.\n- **Conflicting instructions:** \"be brief\" plus \"include all details\"; the model resolves conflicts unpredictably.\n- **Leading questions / false premises:** \"Why is product X the best?\" pushes biased or fabricated answers. Ask neutrally.\n- **Only negative instructions:** \"don't use jargon\" works worse than \"use plain words a 12-year-old understands.\"\n- **Mixing data and instructions:** untagged pasted text can be read as instructions (and enables injection). Use delimiters.\n- **Overloaded single prompt:** too many tasks at once; split into steps.\n- **Inconsistent examples** that contradict the instructions.\n- **Assuming hidden knowledge:** the model doesn't know your company's acronyms or rules unless you state them.\n- **No handling of unknowns:** no \"say you don't know\" option encourages guessing.\n- **Testing on one example** and declaring success.",
"k": [
"Be specific",
"Avoid conflicts and leading wording",
"Positive instructions",
"Delimit data, test broadly"
],
"f": [
"How would you rewrite 'Write about our product'?",
"How do you detect conflicting instructions in a long system prompt?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "What is agentic prompting, and how does it differ from traditional prompt engineering?",
"a": "**Traditional prompting** is a single input → single output exchange: you craft one prompt to get one answer.\n**Agentic prompting** writes instructions for a model that runs in a **loop**: it plans, calls tools, reads results and decides the next step until a goal is met. The prompt behaves more like an operating manual:\n- Goal, success criteria and when to stop.\n- Available tools with precise descriptions, argument formats and when to use each.\n- Policies: what needs confirmation, what is forbidden, how to handle errors and retries.\n- Planning and reflection guidance (\"make a plan, check results after each step\").\n- Output and hand-off format, memory or state conventions.\nDifferences that matter: tool descriptions become part of the prompt and need as much care as instructions; errors compound over steps, so explicit verification and stop conditions matter; context management (summarising history, trimming tool output) becomes a prompt-design problem; evaluation is on trajectories and task success, not single responses.",
"k": [
"Loop with tools vs single call",
"Prompt = operating manual",
"Tool descriptions are prompts",
"Stop conditions, verification, context management"
],
"f": [
"How do you write a good tool description?",
"How do you keep an agent's context from growing unbounded?"
],
"s": [
"R3_DC_LLM"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"arch"
],
"x": [
"jr",
"mid"
],
"q": "What is prompt chaining, and when is it better than one large prompt?",
"a": "**Prompt chaining** splits a task into steps where each LLM call's output feeds the next, often with code in between. Example for a support ticket: (1) classify intent → (2) extract entities as JSON → (3) retrieve policy → (4) draft reply → (5) check reply against policy.\nBetter than one big prompt when:\n- The task has distinct sub-skills that interfere with each other in one prompt.\n- You need **validation between steps** (schema checks, business rules) or branching logic.\n- Different steps suit different models (cheap model for classification, strong model for drafting).\n- You need debuggability: each step's input/output can be logged and evaluated.\nCosts: more latency (sequential calls), more tokens, error propagation from early steps, and more code to maintain. Mitigate with parallel independent steps, caching and good intermediate formats.\nFor open-ended multi-step work where the steps are not known in advance, an agent loop is the alternative; for known steps, a fixed chain is more predictable.",
"k": [
"Sequential calls with intermediate outputs",
"Validation and branching between steps",
"Mix models per step",
"Latency and error propagation"
],
"f": [
"When would you switch from a chain to an agent?",
"How do you evaluate each step of a chain?"
],
"s": []
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Explain Chain-of-Verification (CoVe).",
"a": "Chain-of-Verification is a prompting method to reduce factual hallucinations in long answers:\n1. **Draft:** generate a baseline answer.\n2. **Plan verifications:** generate a list of fact-checking questions about the claims in the draft (e.g. \"Was X born in city Y?\").\n3. **Answer verifications independently:** answer each question in a **separate call without showing the draft**, so the model does not just repeat its earlier mistake.\n4. **Revise:** produce a final answer that keeps claims confirmed by the verification answers and drops or fixes inconsistent ones.\nIt improved precision on list-style and long-form factual questions in the original work. Limits: the model's own knowledge is still the judge, so errors it consistently believes survive; it multiplies calls and latency. Combining verification with retrieval (checking claims against documents or search) is stronger in production.",
"k": [
"Draft → verification questions → independent answers → revise",
"Independence avoids copying errors",
"Better precision on factual lists",
"Cost and self-knowledge limits"
],
"f": [
"How would you add retrieval to CoVe?",
"How is this different from self-consistency?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How can you control the length, tone and style of generated content?",
"a": "**Prompt-level:**\n- State the audience and purpose (\"for a CFO, two paragraphs, formal\").\n- Give concrete length limits in units the model handles (sentences, bullets, words) and a format skeleton.\n- Provide a style example or a short sample text to imitate.\n- Specify reading level, banned phrases, required terminology.\n**Decoding-level:**\n- `max_tokens` as a hard cap; stop sequences.\n- Lower temperature for consistent tone; logit bias to suppress specific words.\n- Structured output / JSON schema to force fields such as `summary` (≤ 50 words) and `tone`.\n**Model-level:**\n- Fine-tune (SFT or LoRA) on examples in the brand voice when prompts aren't consistent enough.\n- Steering methods (control vectors) exist in research.\n**Post-processing:** validate length, run a style checker or a second \"edit to house style\" pass.\nModels count words poorly, so allow tolerance or count programmatically and regenerate.",
"k": [
"Audience, format, examples",
"max_tokens, stop sequences, logit bias",
"Fine-tune for brand voice",
"Validate programmatically"
],
"f": [
"Why are LLMs bad at hitting exact word counts?",
"When does fine-tuning beat prompting for style?"
],
"s": [
"R3_DC_LLM",
"R3_DC_GENAI"
]
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"arch",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you design prompts to take advantage of prompt caching and reduce cost?",
"a": "Providers (OpenAI, Anthropic, Google, and self-hosted engines like vLLM with prefix caching) reuse the computed KV cache for an identical **prefix**, charging much less and reducing time-to-first-token.\nDesign rules:\n- **Static content first:** system prompt, tool definitions, policies, few-shot examples, long reference documents.\n- **Variable content last:** user question, retrieved chunks that change per request, timestamps.\n- **Keep the prefix byte-identical:** no per-request IDs, dates or shuffled examples at the top; serialize tools in a stable order.\n- Know the rules: minimum cacheable length, explicit cache breakpoints (Anthropic's `cache_control`), time-to-live, and that caching is usually per organisation/region.\n- For multi-turn chat, append messages rather than rewriting history so the earlier conversation stays a cached prefix.\n- Measure cache hit rate from API usage fields.\nCombine with other cost levers: shorter prompts, smaller models for easy calls, batch APIs for offline work.",
"k": [
"Static prefix, variable suffix",
"Byte-identical prefix",
"Provider rules: min length, TTL, breakpoints",
"Monitor cache hit rate"
],
"f": [
"Why would putting the current date in the system prompt hurt caching?",
"How does prefix caching work in vLLM?"
],
"s": []
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How does prompting a reasoning model differ from prompting a standard chat model?",
"a": "Reasoning models (o-series, DeepSeek-R1, Claude/Gemini with thinking) already produce an internal chain of thought.\n- **Skip explicit \"think step by step\"** or prescribed reasoning steps; they are usually unnecessary and can constrain the model's own better strategy.\n- **Give goals, constraints and success criteria** clearly, plus all needed context; high-level guidance beats micromanagement.\n- **Few-shot examples** can hurt by anchoring the reasoning; start zero-shot and add examples only if needed for format.\n- **Control effort:** set reasoning effort / thinking budget; more effort for hard problems, less for latency-sensitive ones.\n- **Output format:** still specify the final format; ask for a concise final answer since reasoning tokens are separate.\n- **Cost and latency:** hidden reasoning tokens are billed; route simple tasks to a non-reasoning model.\n- **Temperature:** follow provider guidance; some fix it or recommend moderate values.\n- Don't rely on reading the hidden chain; evaluate final outputs.",
"k": [
"No need for explicit CoT",
"Clear goals and constraints",
"Few-shot can hurt",
"Effort/budget and cost control"
],
"f": [
"When would you still use a standard model?",
"How do you evaluate cost vs quality of reasoning effort levels?"
],
"s": []
},
{
"t": "prompt",
"d": "H",
"r": [
"prompt",
"genai",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What is automatic prompt optimization (e.g. DSPy, APE, OPRO), and when would you use it over manual prompt engineering?",
"a": "Automatic prompt optimization treats the prompt as parameters to search over, using a metric and a training set.\n- **APE / OPRO:** an LLM proposes candidate instructions, each is scored on a dev set, and the best ones seed the next round.\n- **DSPy:** you write the pipeline as modules with signatures (inputs → outputs) and a metric; optimizers (e.g. bootstrap few-shot, MIPROv2) select demonstrations and rewrite instructions, and can even fine-tune weights. Prompts become compiled artefacts rather than hand-written strings.\n- **Gradient-free textual feedback** (TextGrad-style) uses LLM critiques as \"gradients\" for prompt edits.\nUse it when: you have a reliable metric and a few hundred labelled examples, the pipeline has several LLM steps, or you switch models often (re-optimize instead of re-writing).\nAvoid or limit when: no good metric, tiny data (overfitting to the dev set), or prompts must remain human-readable for compliance. Always hold out a test set.",
"k": [
"Search over prompts with a metric",
"DSPy modules + optimizers",
"Needs labelled data and metric",
"Risk of overfitting dev set"
],
"f": [
"What metric would you use for a summarisation pipeline?",
"How does DSPy handle model switches?"
],
"s": []
},
{
"t": "prompt",
"d": "E",
"r": [
"prompt",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "Why use delimiters or XML tags in prompts?",
"a": "Delimiters (triple quotes, `###`, markdown headers) or XML-style tags (`<document>`, `<instructions>`, `<example>`) mark **where each part of the prompt starts and ends**.\nBenefits:\n- **Clarity:** the model can tell instructions from data, and which document is which (\"Summarise the text inside <email>\").\n- **Reference:** instructions can point to sections by name; outputs can be requested inside tags (`<answer>`), which code can parse easily.\n- **Safety:** reduces (but does not prevent) the chance that instructions hidden in pasted content are followed; combine with escaping and other injection defenses.\n- **Multiple documents:** wrap each in `<doc id=\"3\">` so the model can cite IDs.\nKeep tag names meaningful and consistent, close every tag, and strip or escape the same tags if they appear in user input.",
"k": [
"Separate instructions from data",
"Named sections for reference/citation",
"Parsable outputs",
"Partial injection mitigation"
],
"f": [
"How would you parse an answer from tags robustly?",
"Are delimiters enough to stop prompt injection?"
],
"s": []
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "When is prompt engineering preferred over fine-tuning, and when should you fine-tune instead?",
"a": "**Prefer prompting (plus RAG) when:**\n- You need to ship fast, iterate often, or the task changes frequently.\n- Little labelled data is available.\n- Knowledge must stay current (use retrieval, not weights).\n- A frontier API model already performs well with instructions and examples.\n**Prefer fine-tuning when:**\n- You need consistent format, style or domain behaviour that prompts don't reliably produce.\n- Prompts have grown very long (many examples), making each call expensive; fine-tuning bakes this in and shortens prompts.\n- You want a smaller, cheaper or on-prem model to match a big model on a narrow, high-volume task.\n- You have hundreds to thousands of quality examples and an evaluation set.\n- Latency budgets rule out long prompts or multi-step chains.\nTypical path: prompt baseline → add retrieval → fine-tune only if evaluations show a gap that prompting cannot close.",
"k": [
"Prompting = fast, flexible, no data",
"Fine-tune for consistency, cost, smaller models",
"Knowledge → RAG, behaviour → fine-tune",
"Decide with evaluations"
],
"f": [
"How many examples do you need for a useful fine-tune?",
"What would you measure to justify fine-tuning?"
],
"s": [
"R3_GH_KALYAN",
"R3_IB_GENAI",
"R3_AV_GENAI50"
]
},
{
"t": "prompt",
"d": "H",
"r": [
"prompt",
"genai",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How would you use an LLM as a classifier and get calibrated confidence scores?",
"a": "1. **Design labels as single tokens** (e.g. \"A\"/\"B\"/\"C\" or short words) and ask for only the label, so you can read the **log-probabilities** of each label token at the first output position.\n2. **Score each label** with logprobs (where the API exposes them) or by computing sequence likelihood with an open model; normalise across the label set.\n3. **Calibrate:** raw LLM probabilities are often overconfident and biased toward some labels (majority/recency bias from examples). Fit temperature scaling or Platt scaling on a labelled validation set, or use contextual calibration (estimate bias using a content-free input like \"N/A\").\n4. **Alternatives when logprobs aren't available:** sample several times and use vote proportions (self-consistency), or ask for a verbalised confidence (weakest, often miscalibrated).\n5. **Evaluate calibration** with reliability diagrams and ECE; set thresholds for human review.\n6. For high volume, distil into a small fine-tuned classifier that outputs real probabilities.",
"k": [
"Single-token labels + logprobs",
"LLM probabilities are miscalibrated",
"Temperature/contextual calibration",
"Vote proportions as fallback"
],
"f": [
"What is expected calibration error?",
"Why are verbalised confidences unreliable?"
],
"s": []
},
{
"t": "prompt",
"d": "M",
"r": [
"prompt",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How would you prompt an LLM to summarise a document longer than its context window?",
"a": "Options, from simplest:\n1. **Map-reduce:** split into chunks that fit, summarise each (map, can run in parallel), then summarise the summaries (reduce), possibly recursively. Fast and scalable; may lose cross-chunk connections.\n2. **Refine:** summarise chunk 1, then feed the running summary plus chunk 2 to update it, and so on. Keeps continuity but is sequential and early content can get diluted.\n3. **Hierarchical / structure-aware:** split by sections or chapters, summarise each with its heading, then combine, preserving document structure.\n4. **Query-focused:** if the user needs specific aspects, retrieve relevant chunks first (RAG) instead of summarising everything.\n5. **Long-context model:** if a 200K–1M token model fits it, a single call may be best, but check quality on middle sections.\nPrompt tips: give each chunk prompt the document title and purpose, a consistent summary schema (key points, numbers, decisions), and ask the reduce step to remove duplicates and keep figures exact. Evaluate coverage and faithfulness on sample documents.",
"k": [
"Map-reduce vs refine",
"Structure-aware chunking",
"Query-focused retrieval alternative",
"Consistent schema, faithfulness checks"
],
"f": [
"How do you evaluate a long-document summary?",
"Which approach preserves numbers best?"
],
"s": []
},
{
"t": "ft",
"d": "E",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is fine-tuning, why is it needed, and how is it different from training an LLM from scratch?",
"a": "**Fine-tuning** continues training a pre-trained model on a smaller, task- or domain-specific dataset so it adapts its behaviour.\nWhy it's needed: a base model predicts internet text; it doesn't reliably follow instructions, use your output format, speak your domain's language or meet your quality bar on a narrow task.\n**Versus training from scratch:**\n- **Data:** pre-training uses trillions of tokens; fine-tuning uses thousands to millions of examples.\n- **Compute:** pre-training a 7B model takes on the order of 10^5 GPU-hours; a LoRA fine-tune can take a few GPU-hours.\n- **Starting point:** random weights vs weights that already encode language, facts and reasoning; fine-tuning only nudges them.\n- **Risks:** fine-tuning can cause catastrophic forgetting or overfitting on small data; from-scratch training risks are mainly cost and data quality.\nCommon types: supervised fine-tuning (instruction tuning), parameter-efficient fine-tuning (LoRA), continued pre-training on domain text, and preference tuning (RLHF/DPO).",
"k": [
"Adapting a pre-trained model",
"Orders of magnitude less data/compute",
"Types: SFT, PEFT, continued pre-training, preference",
"Forgetting/overfitting risks"
],
"f": [
"When would you train from scratch anyway?",
"What data format do you use for SFT?"
],
"s": [
"R3_AV_GENAI50",
"R3_GH_KALYAN",
"R3_DC_LLM",
"R3_IB_LLM"
]
},
{
"t": "ft",
"d": "E",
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
"q": "What are the different types of LLM fine-tuning?",
"a": "1. **Continued (domain-adaptive) pre-training:** next-token training on unlabelled domain text (legal, medical, code) to absorb vocabulary and knowledge.\n2. **Supervised fine-tuning (SFT) / instruction tuning:** train on (instruction, response) pairs or chat transcripts so the model follows instructions and formats.\n3. **Task-specific fine-tuning:** narrow supervised tasks such as classification, extraction or summarisation, sometimes with a task head (classic BERT style).\n4. **Preference / alignment tuning:** RLHF with PPO, DPO, KTO, ORPO, GRPO-based RL; teaches which responses are better, safer or more helpful.\n5. **Parameter-efficient fine-tuning (PEFT):** LoRA, QLoRA, adapters, prefix/prompt tuning; train a small set of parameters instead of all weights. This is a *method* and can be combined with types 1–4.\n6. **Distillation:** train a smaller student on a larger teacher's outputs.\n7. **Full fine-tuning:** update all weights, the most expressive and most expensive option.",
"k": [
"Continued pre-training",
"SFT / instruction tuning",
"Preference tuning",
"PEFT as a method, full FT"
],
"f": [
"In which order are these usually applied?",
"When would you do continued pre-training before SFT?"
],
"s": [
"R3_AV_GENAI50",
"R3_GH_KALYAN"
]
},
{
"t": "ft",
"d": "E",
"r": [
"genai",
"mle",
"prompt"
],
"x": [
"fresher",
"jr"
],
"q": "What is instruction tuning, and why is it important for chat models?",
"a": "**Instruction tuning** is supervised fine-tuning on many examples of `instruction (+ optional input) → desired response`, across a wide range of tasks (Q&A, summarisation, coding, classification, chit-chat).\nWhy it matters:\n- A base model only continues text; asked \"Write a haiku about rain,\" it may continue with more questions. After instruction tuning it **answers** the request.\n- It teaches the chat format, turn-taking, when to stop (EOS), and response style.\n- Training on diverse tasks improves **zero-shot generalisation** to unseen instructions (FLAN, T0 results).\nData: human-written demonstrations, curated open datasets, and increasingly synthetic data generated by stronger models (Self-Instruct, Alpaca-style), filtered for quality. Quality and diversity matter more than size; a few thousand excellent examples can work (LIMA).\nIt is usually followed by preference tuning (RLHF/DPO) to improve helpfulness and safety.",
"k": [
"Instruction → response pairs",
"Base model continues; tuned model answers",
"Diverse tasks → zero-shot generalisation",
"Quality > quantity, synthetic data"
],
"f": [
"How do you build an instruction dataset for your company?",
"What does preference tuning add on top?"
],
"s": [
"R3_IB_GENAI",
"R3_GH_KALYAN",
"R3_IB_LLM",
"R3_GH_AMIT_ML"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What are the main categories of parameter-efficient fine-tuning (PEFT) methods?",
"a": "1. **Additive methods** add new trainable parameters and freeze the base:\n   - *Adapters:* small bottleneck MLPs inserted in each layer (adds inference latency unless merged-style).\n   - *Soft prompts:* prompt tuning (trainable embeddings prepended to the input), prefix tuning (trainable key/value prefixes in every layer), P-tuning.\n   - *(IA)³:* learned vectors that rescale activations.\n2. **Selective methods** train a subset of existing weights: BitFit (only biases), training only top layers or LayerNorm parameters.\n3. **Reparameterisation methods** express the weight update in a compact form: **LoRA** (`ΔW = BA`, low rank), QLoRA (LoRA on a 4-bit base), DoRA (separate magnitude and direction), AdaLoRA (adaptive rank), LoHa/LoKr.\nLoRA-family methods dominate because adapters can be merged into the weights (no extra latency), trainable parameters are ~0.1–1%, and quality is close to full fine-tuning for most tasks.",
"k": [
"Additive: adapters, prompt/prefix tuning",
"Selective: BitFit, subsets",
"Reparameterised: LoRA, DoRA",
"LoRA dominant: mergeable, near full-FT quality"
],
"f": [
"Why do adapters add latency while LoRA doesn't?",
"What does DoRA change?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_IB_LLM",
"R3_GH_KALYAN"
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
"q": "Compare prefix tuning (or prompt tuning) with LoRA for adapting a 13B model to a new language.",
"a": "**Prefix / prompt tuning** learns virtual tokens (prompt tuning: only at the input; prefix tuning: key/value prefixes in every layer). Trainable parameters are tiny and many tasks can share one frozen model.\n**LoRA** learns low-rank updates to the weight matrices themselves (attention and often MLP projections).\nFor a **new language**, the model must learn new vocabulary usage, morphology and grammar, which is a deep change in internal computation:\n- Prompt/prefix tuning only steers activations through extra context; it cannot change how the model processes tokens in the new language, and it consumes context length. It tends to work for task steering in languages the model already knows, and is known to be unstable at smaller scales.\n- LoRA modifies the projections in every layer, giving far more capacity to learn new patterns; applied to MLP layers too (with higher rank, e.g. 64–256), it handles language adaptation much better. If the tokenizer fragments the language badly, you may also need to train embeddings and the LM head, or do continued pre-training.\nChoice: LoRA (or full fine-tuning / continued pre-training if data is large) for a new language; prefix tuning only for lightweight task steering.",
"k": [
"Soft prompts steer, don't rewrite processing",
"LoRA changes weights in all layers",
"New language needs capacity: higher rank, MLP targets",
"Maybe train embeddings / continued pre-training"
],
"f": [
"Which modules would you target with LoRA here?",
"How would you evaluate the adapted model?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How do you choose LoRA hyperparameters such as rank, alpha, dropout and target modules?",
"a": "- **Rank r:** capacity of the update. 8–16 is common for style/format tasks; 32–128+ for learning new knowledge, new languages or complex tasks. Higher rank = more parameters and memory, with diminishing returns.\n- **Alpha:** scales the update by `alpha/r`. Typical: alpha = r or 2r. If you change r, adjust alpha (or use rsLoRA scaling `alpha/sqrt(r)`) to keep the effective learning rate stable.\n- **Target modules:** attention projections only (`q_proj, v_proj`) is the minimal setup; targeting **all linear layers** (q, k, v, o, gate, up, down) usually gives better quality (QLoRA paper finding).\n- **Dropout:** 0–0.1; more for small datasets.\n- **Learning rate:** higher than full fine-tuning, about 1e-4 to 2e-4, with warmup and cosine/linear decay.\n- **Epochs:** 1–3; watch validation loss for overfitting.\nTune with a small sweep on a validation set; rank and LR usually matter most. Also train embeddings/LM head only if you added tokens.",
"k": [
"Rank = capacity",
"alpha/r scaling (rsLoRA)",
"All linear layers > attention only",
"LR ~1e-4–2e-4, 1–3 epochs"
],
"f": [
"What happens if alpha is too large?",
"How would you merge multiple LoRA adapters?"
],
"s": []
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How do you set hyperparameters for supervised fine-tuning of an LLM?",
"a": "Starting points (adjust with a validation set):\n- **Learning rate:** full fine-tuning ~1e-5 to 2e-5; LoRA ~1e-4 to 2e-4. Too high → forgetting and instability; too low → nothing learned.\n- **Schedule:** short warmup (3–5% of steps), then cosine or linear decay.\n- **Epochs:** 1–3 for large datasets; up to ~3–5 for small curated sets, with early stopping. More epochs on small data overfits quickly.\n- **Effective batch size:** 32–128 sequences via gradient accumulation; scale LR with batch size cautiously.\n- **Sequence length:** cover your data's 95th percentile; use sample packing to avoid padding waste.\n- **Optimizer:** AdamW (weight decay 0–0.1), 8-bit or paged variants to save memory.\n- **Precision:** BF16.\n- **Loss masking:** compute loss on response tokens only.\nMonitor training and validation loss, plus task metrics and a general-capability check, every few hundred steps; select the checkpoint by task metric, not by lowest loss.",
"k": [
"LR ranges for full FT vs LoRA",
"Warmup + decay",
"1–3 epochs, early stopping",
"Effective batch via accumulation, loss masking"
],
"f": [
"How do you detect overfitting in LLM fine-tuning?",
"Why can lowest validation loss pick a worse checkpoint?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you build a high-quality dataset for instruction tuning or Q&A fine-tuning?",
"a": "1. **Define the target behaviour:** tasks, format, tone, refusal rules; write guidelines.\n2. **Collect seed data:** real user queries (logs, tickets, FAQs) with expert answers; documents to generate Q&A from.\n3. **Generate synthetically if needed:** use a strong model to produce questions and answers from your documents, or evolve seed instructions (Self-Instruct / Evol-Instruct). Keep answers grounded in sources.\n4. **Clean and filter:** deduplicate (exact and near-duplicate), remove PII, filter low-quality outputs with rules or an LLM judge, check facts on a sample.\n5. **Balance:** cover task types, difficulty levels, edge cases and \"I don't know\" / refusal examples so the model learns when not to answer.\n6. **Format:** consistent chat template (system/user/assistant messages, JSONL), include EOS, mask prompt tokens in the loss.\n7. **Split:** hold out a test set that is not paraphrased in training data.\n8. **Iterate:** train, evaluate, inspect failures, add targeted data.\nHundreds to a few thousand excellent examples often beat tens of thousands of noisy ones.",
"k": [
"Guidelines and target behaviour",
"Real + synthetic data, grounded",
"Dedup, PII removal, quality filtering",
"Include negatives/refusals, held-out test"
],
"f": [
"How would you check synthetic data quality at scale?",
"How do you avoid test-set leakage with paraphrased examples?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_LC_PREP",
"R3_IB_GENAI",
"R3_IB_LLM"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you prevent overfitting when fine-tuning an LLM on a small dataset?",
"a": "- **Use PEFT** (LoRA with modest rank) instead of full fine-tuning; fewer trainable parameters overfit less.\n- **Fewer epochs and early stopping** based on a held-out validation set and task metrics.\n- **Lower learning rate** and weight decay; LoRA dropout (0.05–0.1).\n- **More and more diverse data:** augment with paraphrases, synthetic examples, or mix in general instruction data (replay) to keep broad behaviour.\n- **Deduplicate** so the model doesn't memorise repeated items, and make sure the validation set is not paraphrased from training data.\n- **Monitor generalisation:** a widening train/validation loss gap, outputs copying training answers verbatim, and drops on a general benchmark are warning signs.\n- **Prefer prompting or RAG** if the dataset is tiny (dozens of examples); fine-tuning may not be the right tool.",
"k": [
"PEFT, low rank",
"Early stopping, few epochs",
"Regularisation: dropout, weight decay, low LR",
"Data diversity and replay"
],
"f": [
"How do you tell memorisation from learning?",
"What size dataset is too small to fine-tune?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "ft",
"d": "E",
"r": [
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What is gradient accumulation, and why is it used when fine-tuning large models?",
"a": "Gradient accumulation simulates a large batch on limited GPU memory:\n1. Run forward and backward passes on several small **micro-batches**.\n2. **Add up** (accumulate) their gradients without updating weights.\n3. After N micro-batches, take **one optimizer step** and zero the gradients.\nEffective batch size = micro-batch size × accumulation steps × number of GPUs.\n```python\nfor i, batch in enumerate(loader):\n    loss = model(**batch).loss / accum_steps\n    loss.backward()\n    if (i + 1) % accum_steps == 0:\n        optimizer.step(); scheduler.step(); optimizer.zero_grad()\n```\nWhy: large effective batches give more stable gradients, and recipes often assume a batch of 32–128 sequences that won't fit in memory at once. Trade-off: same memory as the micro-batch but slower wall-clock (no parallel speed-up); BatchNorm statistics would not match, but LLMs use LayerNorm so this is not an issue. Divide the loss by the number of steps (or tokens) so the gradient scale is correct.",
"k": [
"Accumulate grads over micro-batches",
"Effective batch = micro × steps × GPUs",
"Saves memory, not time",
"Normalise the loss"
],
"f": [
"How does it interact with learning-rate scaling?",
"Why is token-level loss normalisation tricky with variable-length sequences?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How would you fine-tune an LLM on consumer hardware with limited GPU memory?",
"a": "Memory goes to weights, gradients, optimizer states and activations. Reduce each:\n1. **QLoRA:** load the base in 4-bit NF4, train only LoRA adapters in BF16; a 7–8B model fits in roughly 10–16 GB.\n2. **Gradient checkpointing:** recompute activations in the backward pass instead of storing them (~30% slower, much less memory).\n3. **Small micro-batch + gradient accumulation** for a reasonable effective batch.\n4. **8-bit / paged optimizers** (bitsandbytes) to shrink optimizer state and absorb memory spikes.\n5. **Shorter sequence length** and sample packing; FlashAttention for activation memory.\n6. **Efficient frameworks:** Unsloth, Axolotl, TRL with PEFT; CPU offloading (DeepSpeed ZeRO-Offload) if still short.\n7. **Smaller base model** (1–8B) or a distilled model when the task allows.\nValidate quality against a small evaluation set; 4-bit training is slightly lossy, so compare with a BF16 LoRA run if possible.",
"k": [
"QLoRA 4-bit base",
"Gradient checkpointing",
"Accumulation, 8-bit/paged optimizers",
"Unsloth/Axolotl, offloading"
],
"f": [
"What is the NF4 data type?",
"How much VRAM does a 7B QLoRA fine-tune need?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_KALYAN",
"R3_AV_LLMENG20"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "What are the options to speed up LLM fine-tuning?",
"a": "- **Use fewer trainable parameters:** LoRA instead of full fine-tuning.\n- **Mixed precision:** BF16 (or FP8 on H100-class GPUs) and fused kernels.\n- **FlashAttention-2/3** and fused optimizers; optimized libraries such as Unsloth or Liger kernels.\n- **Sample packing:** concatenate short examples into full-length sequences (with correct attention masking) to eliminate padding waste.\n- **Right-size sequence length** and sort or bucket by length.\n- **Larger micro-batches** when memory allows (higher GPU utilisation), rather than heavy accumulation.\n- **Distributed training:** data parallel with DDP, or FSDP/DeepSpeed ZeRO for larger models; fast interconnects.\n- **torch.compile** where stable.\n- **Data loading:** pre-tokenise, avoid CPU bottlenecks.\n- **Smaller or distilled base model** if quality allows.\n- **Avoid wasted epochs:** evaluate early and stop when metrics plateau.\nGradient checkpointing saves memory but **slows** training, so turn it off if memory allows.",
"k": [
"LoRA, BF16/FP8",
"FlashAttention, fused kernels",
"Sample packing",
"Distributed training, early stopping"
],
"f": [
"What goes wrong if packing ignores document boundaries?",
"When is gradient checkpointing worth its cost?"
],
"s": [
"R3_GH_KALYAN"
]
},
{
"t": "ft",
"d": "H",
"r": [
"mle",
"genai",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do you make a model answer only when there is sufficient context, and say \"I don't know\" otherwise?",
"a": "1. **Prompting baseline:** instruct \"answer only from the context; otherwise reply exactly: I don't have enough information,\" with examples of both cases.\n2. **Fine-tuning with unanswerable examples:** build SFT data where some questions have supporting context and some don't (remove the relevant passage, or pair the question with distractor documents). Target outputs are grounded answers with citations or a standard refusal. Balance the ratio so the model neither over-refuses nor guesses.\n3. **Preference tuning:** DPO pairs where the grounded refusal is preferred over a confident hallucination, and a correct grounded answer is preferred over an unnecessary refusal.\n4. **System checks:** a retrieval relevance threshold or reranker score below which you skip generation; a faithfulness/NLI check after generation that blocks unsupported answers.\n5. **Evaluate both errors:** answer accuracy on answerable questions and refusal precision/recall on unanswerable ones (SQuAD 2.0-style).",
"k": [
"Unanswerable examples in training",
"Preference pairs: refusal vs hallucination",
"Retrieval-score gating",
"Measure over-refusal and hallucination"
],
"f": [
"How do you avoid the model refusing too often?",
"How would you check faithfulness automatically?"
],
"s": [
"R3_GH_LLMGENAI"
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
"q": "Walk through how the reward model in RLHF is trained and used.",
"a": "**Data:** for a prompt, sample two or more responses from the SFT model; human labellers pick the better one (or rank them).\n**Model:** usually the SFT model (or a similar LLM) with the LM head replaced by a scalar head that outputs a reward `r(x, y)`.\n**Loss (Bradley-Terry):** for preferred `y_w` and rejected `y_l`,\n`L = -log σ( r(x, y_w) - r(x, y_l) )`\nso the model learns to score preferred responses higher. Only score differences matter, so rewards are often normalised.\n**Use in RL:** PPO generates responses, the reward model scores them, and the policy is updated to increase reward minus a **KL penalty** to the SFT (reference) model: `R = r(x,y) - β·KL(π || π_ref)`. The KL term keeps outputs fluent and limits reward hacking.\nIssues: labeller disagreement and bias, reward-model overconfidence off-distribution, reward hacking (e.g. verbosity), and the need to refresh the reward model as the policy changes. Reward-model accuracy on held-out pairs is typically only 65–75%.",
"k": [
"Pairwise human preferences",
"Scalar head, Bradley-Terry loss",
"PPO with KL penalty to reference",
"Reward hacking, limited RM accuracy"
],
"f": [
"Why is the KL penalty needed?",
"How does DPO avoid training a separate reward model?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "ft",
"d": "H",
"r": [
"research",
"mle",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "What is reward hacking in RLHF, and how do you mitigate it?",
"a": "**Reward hacking** happens when the policy finds outputs that score highly on the reward model but are not actually better, because the reward model is an imperfect proxy (Goodhart's law).\nExamples: ever-longer answers (labellers and reward models often favour length), excessive hedging or flattery (sycophancy), confident tone without correctness, specific phrases the reward model likes, or in code RL, editing tests instead of fixing the code.\nMitigations:\n- **KL penalty** to the reference model and limited RL steps; stop early when held-out human preference stops improving even if reward rises.\n- **Better reward models:** more diverse data, ensembles, uncertainty estimates, periodic retraining on fresh policy outputs.\n- **Length control:** length-normalised rewards or penalties; compare at matched length.\n- **Verifiable rewards** where possible (unit tests, exact answers) and guarding against exploiting the verifier.\n- **Multiple objectives** (helpfulness, harmlessness, honesty) and rule-based checks.\n- **Human audits** of high-reward samples.",
"k": [
"Proxy reward exploited (Goodhart)",
"Length and sycophancy as examples",
"KL penalty, early stopping",
"Better/ensembled RMs, verifiable rewards"
],
"f": [
"How would you detect reward hacking during training?",
"Why does DPO also show length exploitation?"
],
"s": [
"R3_GH_LLMGENAI"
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
"q": "Compare preference alignment methods: PPO-based RLHF, DPO, IPO, KTO, ORPO, SimPO and GRPO.",
"a": "- **PPO (RLHF):** train a reward model, then on-policy RL with a KL penalty. Most flexible and strong, but complex: four models in memory (policy, reference, reward, value), unstable, expensive.\n- **DPO:** derives a closed-form loss directly on preference pairs, using the reference model implicitly; no reward model or sampling during training. Simple and stable, but offline (limited to the given pairs) and can over-optimise or exploit length.\n- **IPO:** adds regularisation to DPO to avoid overfitting when preferences are nearly deterministic.\n- **KTO:** uses unpaired \"good\"/\"bad\" labels (thumbs up/down) with a prospect-theory loss; useful when you lack pairs.\n- **ORPO:** combines SFT and a preference (odds-ratio) term in one stage, no reference model.\n- **SimPO:** reference-free, length-normalised reward with a margin; cheaper than DPO.\n- **GRPO:** PPO variant without a value model; samples a group of responses per prompt and uses group-relative advantages. Popular for reasoning RL with verifiable rewards (DeepSeek-R1).\nChoose DPO/variants for simple preference data, GRPO/PPO when you can generate and score online, especially with verifiable rewards.",
"k": [
"PPO: RM + value model, complex",
"DPO family: offline, simple",
"KTO: unpaired labels",
"GRPO: group-relative, no critic"
],
"f": [
"Why does online RL often beat offline DPO?",
"What data would you collect for KTO?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_GH_KALYAN",
"R3_GH_AMIT_ML",
"R3_DC_LLM"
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
"q": "How does GRPO work, and why is it used for training reasoning models?",
"a": "**Group Relative Policy Optimization** (DeepSeekMath, DeepSeek-R1) is a PPO-style policy-gradient method that removes the value (critic) model.\n1. For each prompt, sample a **group** of G responses (e.g. 8–64) from the current policy.\n2. Score each with a reward: often **verifiable** (correct final answer, unit tests pass, format respected) or a reward model.\n3. Compute each response's **advantage** as its reward normalised within the group: `A_i = (r_i - mean(r)) / std(r)`.\n4. Update the policy with PPO's clipped objective using these advantages, plus a KL penalty to a reference model.\nWhy it suits reasoning:\n- No critic network saves memory and avoids the difficulty of learning token-level value estimates for long chains.\n- Group comparison gives a natural baseline: the model learns which of its own attempts worked.\n- Verifiable rewards are cheap and hard to hack (though format and verifier exploits still need guarding).\nCaveats: if all samples in a group get the same reward (all right or all wrong), advantages are zero and the prompt teaches nothing, so curriculum and difficulty filtering matter; variants like DAPO and Dr. GRPO fix length and normalisation biases.",
"k": [
"Group of samples per prompt",
"Group-normalised advantages, no critic",
"Verifiable rewards",
"Zero-variance groups waste compute"
],
"f": [
"What is RLVR?",
"Why do reasoning chains get longer during GRPO training?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ft",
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
"q": "At what stage would you choose preference alignment (DPO/RLHF) instead of more SFT?",
"a": "SFT teaches the model to imitate good demonstrations. Preference tuning teaches it to **distinguish better from worse** responses. Move to preference alignment when:\n- The model already follows the format (SFT done), but quality differences are subtle: helpfulness, tone, conciseness, safety, choosing not to answer.\n- It is easier for people to **compare** two outputs than to write the ideal one (creative or nuanced tasks).\n- You need to suppress specific bad behaviours (hallucinated citations, verbosity, unsafe compliance) that appear in SFT outputs; preference pairs give a negative signal that SFT lacks.\n- You have user feedback (thumbs up/down, A/B choices) to use directly (DPO, KTO).\n- For reasoning tasks with checkable answers, RL with verifiable rewards beats more imitation.\nStay with SFT when the model doesn't yet follow instructions or format, or when you have clear correct answers and the gap is knowledge or skill rather than preference.",
"k": [
"SFT = imitation; preference = comparison",
"Use after SFT for subtle quality",
"Negative signal for bad behaviours",
"Feedback data enables DPO/KTO"
],
"f": [
"How many preference pairs do you need?",
"How do you collect preference data from users?"
],
"s": [
"R3_GH_LLMGENAI"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What is continued pre-training (domain-adaptive pre-training), and when would you use it instead of, or before, SFT?",
"a": "Continued pre-training runs the **original next-token objective** on a large corpus of unlabelled domain text (e.g. medical papers, legal judgments, internal documentation, a new programming language).\nUse it when:\n- The domain has **lots of vocabulary, notation or knowledge** the base model barely saw.\n- You have a large unlabelled corpus (hundreds of millions to billions of tokens) but few labelled examples.\n- A new language or very different style needs deeper adaptation than LoRA-SFT gives.\nThen do **SFT** (and preference tuning) afterwards to restore instruction-following, because continued pre-training on raw text often degrades chat behaviour.\nPractical points: mix in general-domain data (e.g. 10–30%) to limit forgetting; use a lower learning rate with warmup; consider vocabulary extension; evaluate both domain perplexity and general benchmarks. For facts that change often, RAG is usually better than baking knowledge into weights.",
"k": [
"Next-token training on domain text",
"Large unlabelled corpus",
"Follow with SFT to restore chat",
"Mix general data to avoid forgetting"
],
"f": [
"How much domain data makes CPT worthwhile?",
"Would you start from a base or chat model?"
],
"s": [
"R3_DI_LLM"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you evaluate a fine-tuned LLM?",
"a": "1. **Task metrics on a held-out set** that resembles production: accuracy/F1 for classification and extraction, exact match, schema validity, ROUGE/BERTScore only as rough signals for generation, pass@k for code.\n2. **LLM-as-judge or human evaluation** with a rubric for open-ended outputs; pairwise comparison against the base model or previous version (win rate).\n3. **Regression on general capabilities:** a small suite (instruction following, reasoning, safety refusals, maybe MMLU-style subsets) to detect catastrophic forgetting.\n4. **Behavioural checks:** hallucination rate, refusal rate, format adherence, tone, length.\n5. **Robustness:** paraphrased inputs, edge cases, adversarial prompts, out-of-distribution data.\n6. **Operational metrics:** latency, tokens, cost compared with the prompting baseline.\n7. **Data hygiene:** confirm no overlap between training and evaluation data.\n8. **Online validation:** shadow deployment or A/B test before full rollout.\nDecide against a baseline (prompted base model or RAG) so you know fine-tuning paid off.",
"k": [
"Held-out task metrics",
"Judge/human pairwise win rate",
"General capability regression",
"Robustness, cost, A/B test"
],
"f": [
"How do you detect forgetting cheaply?",
"How would you set up a pairwise evaluation?"
],
"s": [
"R3_IB_LLM"
]
},
{
"t": "ft",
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
"q": "What is model merging (e.g. linear, SLERP, TIES, DARE), and when is it useful?",
"a": "Model merging combines the weights of several fine-tuned models that share a base, **without further training**.\n- **Linear / weighted averaging:** average parameters; works when models are close (e.g. checkpoints of one run, \"model soups\").\n- **Task arithmetic:** compute task vectors `τ_i = θ_i − θ_base` and add scaled sums to the base.\n- **SLERP:** spherical interpolation between two models, preserving weight norms.\n- **TIES:** trim small deltas, resolve sign conflicts by majority, then merge, reducing interference.\n- **DARE:** randomly drop a large fraction of delta parameters and rescale the rest before merging.\nUses: combine a domain model and an instruction-following model; merge several LoRA skills into one model; improve robustness by averaging checkpoints. Tools: mergekit.\nLimits: models must share architecture and base; results are empirical and can degrade unexpectedly, so evaluate each skill after merging; licensing must allow it. Alternatives are multi-LoRA serving or routing to separate adapters.",
"k": [
"Combine weights without training",
"Task vectors relative to base",
"TIES/DARE reduce interference",
"Same base required, evaluate carefully"
],
"f": [
"When would you prefer multi-LoRA serving to merging?",
"Why do sign conflicts hurt merges?"
],
"s": []
}
]);
