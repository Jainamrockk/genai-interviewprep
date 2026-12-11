// Teaching lessons (round 2): nlp, cloud, frameworks.
window.LESSONS = window.LESSONS || [];
window.LESSONS.push(...[
 {
  "t": "nlp",
  "title": "Classical NLP: From Bag-of-Words to BERT",
  "minutes": 35,
  "intro": "LLMs did not appear from nowhere. Tokenisation, TF-IDF, n-gram language models, word embeddings, sequence labelling, seq2seq with attention and BERT are the steps that led to them, and they are still everywhere in production: BM25 inside hybrid search, TF-IDF plus logistic regression as a cheap classifier, NER for redaction, ROUGE and perplexity in evaluation.\n\nInterviewers ask classical NLP for two reasons. It tests whether you understand *why* modern models work (distributional semantics, attention, pre-training), and it tests judgment: can you solve a text problem for a tenth of the cost without an LLM? This lesson walks the timeline from preprocessing to BERT, with the formulas and worked examples you are expected to know, and ends with how to choose between classical, BERT-style and LLM approaches.",
  "sections": [
   {
    "h": "1. The NLP pipeline and text preprocessing",
    "md": "**NLP, NLU and NLG**: natural language processing is the whole field. **NLU** (understanding) maps text to meaning: classification, entity extraction, intent detection. **NLG** (generation) produces text: summaries, translations, answers. LLMs do both.\n\n**A classic pipeline**: raw text → cleaning and normalisation → tokenisation → features → model → evaluation and error analysis.\n\n**Preprocessing steps**\n- **Normalisation**: lowercasing, Unicode normalisation (NFKC), fixing encodings, expanding contractions, handling URLs, emojis, numbers and dates.\n- **Tokenisation**: splitting into words or subwords. Rule-based word tokenisers handle punctuation (\"don't\" → \"do\", \"n't\"); modern models use subword tokenisers (BPE, WordPiece, unigram) so rare words become known pieces.\n- **Stop-word removal**: drop very frequent function words (the, is, of).\n- **Stemming versus lemmatisation**: a **stemmer** chops suffixes with rules (Porter: \"studies\" → \"studi\", fast but crude); a **lemmatiser** maps to the dictionary form using vocabulary and part of speech (\"studies\" → \"study\", \"better\" → \"good\" as an adjective). Lemmatisation is more accurate and slower.\n\n**When not to do these**\n- For transformers, do **not** remove stop words, stem or lowercase aggressively: the model was pre-trained on natural text and uses those words. \"Not good\" without \"not\" flips sentiment.\n- Stop-word lists hurt in tasks like question answering, negation-sensitive sentiment, and phrase search (\"to be or not to be\").\n- Keep the original text alongside normalised forms so you can show users the source.\n\n**Where preprocessing still matters today**\n- **Keyword search (BM25)** in hybrid RAG: analysers with lowercasing, stemming or lemmatisation, synonyms and language-specific rules improve recall for exact terms, codes and names that embeddings handle poorly.\n- **Cleaning before embedding**: removing boilerplate (headers, footers, navigation), deduplicating near-identical documents, and normalising whitespace improves embedding quality and saves tokens.\n- **PII redaction** with NER and regex before text reaches logs or a third-party model.\n\nInterview line: \"Classic preprocessing is essential for sparse methods and mostly harmful for transformers; in a hybrid RAG system I use both: an analyser for the keyword index and raw text for the embedding model.\""
   },
   {
    "h": "2. Bag-of-words, TF-IDF and n-grams",
    "md": "**Bag-of-words (BoW)** represents a document as a vector of word counts over the vocabulary. Simple and surprisingly strong for topic classification.\n\nLimitations: ignores word order (\"dog bites man\" equals \"man bites dog\"), huge sparse vectors, no notion of meaning (car and automobile are unrelated dimensions), frequent words dominate, and unseen words are dropped.\n\n**TF-IDF** fixes the \"frequent words dominate\" problem by weighting each term by how informative it is:\n\ntfidf(t, d) = tf(t, d) × idf(t), with idf(t) = log( N / df(t) )\n\nwhere tf is the term's count (or frequency) in document d, N the number of documents, and df(t) the number of documents containing t. A word in every document gets idf = log(1) = 0. Libraries add smoothing (scikit-learn's default uses log((1 + N) / (1 + df)) + 1) and L2-normalise each document vector.\n\n**Worked example** with three short documents and natural log:\n- d1: \"refund my order\", d2: \"cancel my order\", d3: \"refund policy\".\n- \"my\" appears in 2 of 3 documents: idf = ln(3/2) ≈ 0.41. \"cancel\" appears in 1: idf = ln(3) ≈ 1.10.\n- In d2, \"cancel\" (tf 1) gets weight 1.10 and \"my\" gets 0.41: the distinctive word dominates, which is what we want for search and classification.\n\n**n-grams** add local order: bigrams (\"not good\", \"credit card\") and trigrams as extra features. They capture negation and phrases at the cost of a much bigger vocabulary; use min-frequency cut-offs or the **hashing trick** to bound memory.\n\n**Why it is still asked**\n- TF-IDF plus logistic regression or a linear SVM is the **baseline** for any text classification task: trains in seconds, easy to explain via feature weights, often within a few points of a fine-tuned transformer on clean topical data.\n- **BM25** is TF-IDF's refined cousin (term-frequency saturation plus document-length normalisation) and is the keyword half of hybrid retrieval.\n- TF-IDF vectors are useful for quick deduplication, clustering and keyword extraction.\n\n**Interview trap**: \"Is TF-IDF semantic?\" No. It matches surface terms. Synonyms and paraphrases are missed, which is exactly why dense embeddings were added, and why hybrid search (BM25 plus embeddings, fused with reciprocal rank fusion) beats either alone on many datasets."
   },
   {
    "h": "3. Language models before neural networks: n-grams and perplexity",
    "md": "A **language model** assigns probabilities to sequences. By the chain rule, P(w₁…wₙ) = Π P(wᵢ | w₁…wᵢ₋₁). The full history is too sparse to estimate, so an **n-gram model** applies the **Markov assumption**: only the previous n − 1 words matter.\n\nFor a bigram model, the maximum-likelihood estimate is P(wᵢ | wᵢ₋₁) = count(wᵢ₋₁, wᵢ) / count(wᵢ₋₁).\n\n**The zero-probability problem**: any bigram never seen in training gets probability 0, which makes the probability of the entire sentence 0. **Smoothing** reserves probability mass for unseen events.\n- **Laplace (add-one)**: P = (count(wᵢ₋₁, wᵢ) + 1) / (count(wᵢ₋₁) + V), where V is the vocabulary size. Simple but moves far too much mass to unseen events. Add-k uses a smaller constant.\n- **Backoff**: if the trigram is unseen, fall back to the bigram, then the unigram (Katz backoff discounts seen counts to pay for this).\n- **Interpolation**: always mix trigram, bigram and unigram estimates with weights λ tuned on held-out data.\n- **Kneser–Ney** (the best classical method): uses absolute discounting plus a **continuation probability**: how many different contexts a word appears after. \"Francisco\" is frequent but almost only after \"San\", so it should get low probability as a continuation of a new context.\n\n**Perplexity** measures how surprised a model is by held-out text:\n\nPPL = exp( −(1/N) · Σ log P(wᵢ | context) )\n\nIt is the exponential of the average cross-entropy per token: lower is better. Intuition: a perplexity of 50 means the model is as uncertain as choosing uniformly among 50 options at each step.\n\n**Limitations of perplexity**\n- Only comparable between models with the **same tokenisation and vocabulary** (per-token perplexity changes when tokens get longer or shorter).\n- Measures fit to a text distribution, not usefulness: a model can have low perplexity and still be unhelpful, unsafe or factually wrong.\n- Sensitive to domain: perplexity on news says little about performance on code.\n- For instruction-tuned chat models it is a poor proxy for answer quality; use task metrics, human or LLM-judge evaluations.\n\n**Why it still matters**: perplexity is used to monitor pre-training, to filter low-quality training data, to detect gibberish adversarial suffixes in prompts, and it is just exp(loss), so understanding it is understanding the LLM training objective."
   },
   {
    "h": "4. Word embeddings: Word2Vec, GloVe and fastText",
    "md": "**Distributional hypothesis**: words that appear in similar contexts have similar meanings (\"you shall know a word by the company it keeps\"). Embeddings turn this into dense vectors, usually 100–300 dimensions, where similar words are close.\n\n**Word2Vec** (Mikolov et al., 2013) trains a shallow network on a fake prediction task and keeps the weights as embeddings.\n- **CBOW** (continuous bag of words): predict the centre word from the average of its context words. Faster, good for frequent words.\n- **Skip-gram**: predict each context word from the centre word. Slower, better for rare words and small corpora.\n- **Negative sampling**: a softmax over the whole vocabulary is expensive, so instead train a binary classifier: the true (word, context) pair should score high, and k randomly sampled \"negative\" words should score low. Objective for one pair: log σ(u_c · v_w) + Σ over k negatives of log σ(−u_n · v_w). Negatives are drawn from the unigram distribution raised to the power 3/4, which up-weights rarer words. **Subsampling** of very frequent words speeds training and improves quality.\n- Famous property: linear analogies, roughly vec(king) − vec(man) + vec(woman) ≈ vec(queen).\n\n**GloVe** (Stanford, 2014) builds a global word–word co-occurrence matrix and fits vectors so that their dot product approximates the log co-occurrence count, with a weighting that down-weights rare and very frequent pairs. It combines global matrix statistics (like LSA) with the local-context quality of Word2Vec.\n\n**fastText** (Facebook, 2016) represents each word as the sum of its **character n-gram** vectors (typically n = 3 to 6, plus the whole word). Benefits: embeddings for **out-of-vocabulary** words and misspellings (\"recieve\" shares n-grams with \"receive\"), better for morphologically rich languages. fastText also provides a very fast linear text classifier.\n\n**Limitations of static embeddings**\n- **One vector per word**, regardless of sense: \"bank\" (river) and \"bank\" (money) are mixed.\n- No word order or sentence-level meaning; averaging word vectors loses a lot.\n- Inherit social biases from the corpus (well-documented gender associations in analogy tests).\n\n**Contextual embeddings** (ELMo, then BERT and every transformer) produce a different vector for each occurrence based on the whole sentence, solving polysemy. Modern **sentence embedding models** (trained contrastively on pairs, as in Sentence-Transformers and current embedding APIs) produce one vector per sentence or passage, which is what RAG systems index.\n\n**Positional information**: static embeddings carry none. Transformers add it explicitly (sinusoidal or learned absolute positions, or rotary embeddings that encode relative position), because attention by itself is order-agnostic."
   },
   {
    "h": "5. Sequence labelling: POS tagging, NER and parsing",
    "md": "**Part-of-speech (POS) tagging** assigns a grammatical class (noun, verb, adjective…) to each token. It is a **sequence labelling** problem: each label depends on neighbours.\n- **HMM approach**: hidden states are tags, observations are words; learn transition probabilities P(tag | previous tag) and emission probabilities P(word | tag); decode the most likely tag sequence with the **Viterbi** algorithm (dynamic programming, O(n · T²) for T tags).\n- **CRF** (conditional random field): a discriminative model over the whole label sequence that can use rich overlapping features (suffixes, capitalisation, neighbouring words).\n- Then **BiLSTM-CRF**, and today fine-tuned transformers reach very high accuracy on standard English benchmarks.\n\n**Named entity recognition (NER)** finds spans and types: PERSON, ORG, LOCATION, DATE, MONEY, product codes, drug names. Framed as token classification with the **BIO scheme**: B-ORG marks the beginning of an organisation, I-ORG inside it, O outside. \"New York Times\" → B-ORG I-ORG I-ORG. Evaluation is usually **entity-level** precision, recall and F1 (the whole span and type must match), not token accuracy.\n\n**Building NER today**\n1. Off-the-shelf models (spaCy, Hugging Face token-classification models) for standard types.\n2. Fine-tune a BERT-style encoder on a few hundred to a few thousand labelled examples for domain entities. Watch subword alignment: label the first subword and ignore the rest (label −100 in Hugging Face).\n3. Use an **LLM with structured output** for zero- or few-shot extraction of new entity types, or to **generate weak labels** that a small, cheap model is then trained on.\n4. Combine with regex and gazetteers (lists of known names) for codes, IDs and emails.\nFor high volume and low latency, a fine-tuned small encoder usually beats calling an LLM per document on cost.\n\n**Parsing**\n- **Constituency parsing** builds a phrase-structure tree (sentence → noun phrase + verb phrase…), following a grammar.\n- **Dependency parsing** links each word to its head with a labelled relation (nsubj, dobj, amod), producing a tree of word-to-word relations. Easier to use for extraction (\"who did what to whom\") and more natural for languages with free word order.\n- Parsers are less central in the LLM era but still useful for rule-based extraction, linguistic analysis and generating training data.\n\nGenAI tie-in: NER and regex-based PII detection are the backbone of redaction guardrails; extraction pipelines often run NER first, then ask an LLM only about ambiguous spans."
   },
   {
    "h": "6. Seq2seq, attention and decoding",
    "md": "**Encoder–decoder (seq2seq) RNNs** (2014) made neural machine translation work: an encoder RNN reads the source sentence into a fixed-size vector; a decoder RNN generates the target word by word, conditioned on that vector and its previous outputs.\n\n**The bottleneck**: squeezing a whole sentence into one vector loses information, and quality dropped sharply for long sentences.\n\n**Attention** (Bahdanau et al., 2014; Luong et al., 2015) removed the bottleneck: at each decoding step, the decoder computes a score between its current state and *every* encoder hidden state, turns the scores into weights with softmax, and takes a weighted sum (the **context vector**). Bahdanau's scoring used a small feed-forward network (**additive** attention); Luong's used dot products (**multiplicative**). The attention weights also gave interpretable soft alignments between source and target words. The Transformer (2017) kept attention and removed the recurrence entirely, which allowed parallel training and better long-range modelling.\n\n**Teacher forcing**: during training, feed the decoder the **ground-truth** previous token rather than its own prediction. Training is faster and more stable.\n\n**Exposure bias**: at inference the model must consume its *own* predictions, which it never saw during training, so early mistakes compound. Mitigations: scheduled sampling (gradually replace ground-truth inputs with model predictions during training), sequence-level training objectives, and for LLMs, the later preference-tuning and RL stages partly address it.\n\n**Decoding**\n- **Greedy**: take the most likely token each step; fast, can miss better sequences.\n- **Beam search**: keep the B best partial hypotheses by cumulative log-probability; standard for translation and summarisation with seq2seq models. Add a length penalty, since raw log-probability favours short outputs.\n- **Sampling** (temperature, top-k, top-p) is preferred for open-ended generation, where beam search becomes repetitive and bland.\n\n**Summarisation approaches**\n- **Extractive**: select the most important sentences (TextRank on a sentence-similarity graph, or a classifier scoring each sentence). Faithful by construction, but can be choppy and redundant.\n- **Abstractive**: generate new sentences (seq2seq models like BART and T5, now LLMs). Fluent and concise, but can hallucinate.\n- A practical hybrid: extract key passages first, then generate an abstractive summary grounded in them, and check faithfulness."
   },
   {
    "h": "7. BERT: pre-training and fine-tuning",
    "md": "**BERT** (Google, 2018) is a transformer **encoder** pre-trained on large unlabelled text, then fine-tuned for downstream tasks. BERT-base has 12 layers, hidden size 768 and about 110 million parameters; BERT-large has 24 layers, hidden size 1024 and about 340 million.\n\n**Pre-training objectives**\n- **Masked language modelling (MLM)**: select 15% of tokens; of those, replace 80% with [MASK], 10% with a random token, and leave 10% unchanged; predict the original tokens. Because every token sees context on both sides, the representations are **bidirectional**.\n- **Why 80/10/10?** [MASK] never appears at fine-tuning time. If every selected token were [MASK], the model would learn only to fix masks and could ignore real tokens. Random replacements and unchanged tokens force it to keep a good representation of every input token, since any token might need correcting.\n- **Next sentence prediction (NSP)**: predict whether sentence B followed sentence A. Later work (RoBERTa) found removing NSP and training longer on more data with dynamic masking worked better.\n\n**Input format**: WordPiece tokens, a [CLS] token at the start (its final vector is used for classification), [SEP] between segments, plus token, segment and learned position embeddings. Maximum length 512 tokens.\n\n**Fine-tuning recipe for text classification**\n1. Tokenise with the model's own tokenizer, truncating or chunking long texts.\n2. Add a linear classification head on the [CLS] vector (or mean-pooled tokens).\n3. Train all weights with a small learning rate (around 2e-5 to 5e-5), a few epochs, warmup, weight decay, and early stopping on validation F1.\n4. Handle imbalance with class weights; evaluate with macro-F1 and a confusion matrix.\nOther heads: token classification (NER), span start and end prediction (extractive QA), sentence-pair classification (natural language inference, reranking).\n\n**Limitations**: not generative (no natural left-to-right generation), a 512-token limit, quadratic attention cost, and [CLS] embeddings out of the box are poor for semantic similarity (sentence-embedding models fix this with contrastive training).\n\n**The family**: RoBERTa (better training recipe), DistilBERT (knowledge-distilled, about 40% smaller and faster while keeping most of the accuracy), ALBERT (parameter sharing), DeBERTa (disentangled attention, strong on benchmarks), ELECTRA (replaced-token detection, more sample-efficient), and newer long-context encoders.\n\n**Why BERT-style encoders still matter in 2026**: cross-encoder **rerankers**, embedding models, fast classifiers, guardrail and PII classifiers, and NER are usually encoder models, because they are small, fast and accurate for understanding tasks."
   },
   {
    "h": "8. Topic modelling and latent semantics",
    "md": "**Latent Semantic Analysis (LSA, also called LSI in retrieval)** builds a term–document matrix (usually TF-IDF weighted) and applies **truncated SVD**, keeping the top k singular vectors. Words and documents are projected into a k-dimensional \"concept\" space, so documents can match even without sharing exact words (synonyms that co-occur with similar terms end up close). Limitations: linear, hard to interpret (dimensions can have negative values), struggles with polysemy, and must be recomputed when the corpus changes.\n\n**Latent Dirichlet Allocation (LDA)** is a probabilistic generative model:\n- Each document is a mixture of topics (drawn from a Dirichlet distribution).\n- Each topic is a distribution over words (also with a Dirichlet prior).\n- To \"generate\" a document, repeatedly pick a topic from the document's mixture, then a word from that topic.\nTraining inverts this process with Gibbs sampling or variational inference to find the topics and each document's topic mixture. You choose the number of topics; the Dirichlet hyperparameters control how many topics per document and how many words per topic.\n\n**Evaluating topic models**: topic **coherence** (do the top words of a topic co-occur in real text?), perplexity on held-out documents (which often disagrees with human judgment), and, most importantly, humans reading the top words and sample documents of each topic.\n\n**Limitations of LDA**: bag-of-words (no order or context), needs careful preprocessing (stop words, lemmatisation, rare-word removal), struggles with short texts like tweets or search queries, and topics can be incoherent.\n\n**What you would use today**\n- **Embedding-based topic modelling** (BERTopic is the popular open-source example): embed documents with a sentence-embedding model, reduce dimensions (UMAP), cluster (HDBSCAN), then describe each cluster with class-based TF-IDF keywords, optionally asking an LLM to name the topic. Works well on short texts and captures semantics.\n- **LLM-assisted labelling**: cluster first, then have an LLM label and summarise clusters; or ask an LLM to assign documents to a fixed taxonomy, then validate on a labelled sample.\n\n**Practical uses in GenAI teams**: discovering what users ask a chatbot (to prioritise content and find RAG coverage gaps), mining support tickets, and grouping evaluation failures into categories."
   },
   {
    "h": "9. Choosing an approach, metrics and error analysis",
    "md": "**Classical, BERT-style or LLM?** Decide with five questions:\n1. **Labelled data**: none → zero- or few-shot LLM; hundreds to thousands → fine-tuned encoder; plenty and simple patterns → linear model on TF-IDF.\n2. **Volume and latency**: millions of short texts per day at low latency → small fine-tuned model or linear model; low volume, complex reasoning → LLM.\n3. **Cost** per prediction and infrastructure.\n4. **Explainability and control**: regulated decisions favour simpler, auditable models.\n5. **Task complexity**: topic routing is easy; nuanced intent, multi-step reasoning or generation needs an LLM.\nA strong pattern: use an LLM to **label data**, then train a small, cheap model for production, keeping the LLM for low-confidence cases.\n\n**Worked design: routing bug reports to the right team.** Start with TF-IDF plus logistic regression on historical tickets (title + description + component) as a baseline; fine-tune a small encoder if needed; handle new teams and rare classes with an LLM fallback on low confidence; measure macro-F1 and top-2 accuracy; add a feedback loop when teams reassign tickets.\n\n**Metrics**\n- Classification: accuracy, precision, recall, **macro-F1** (treats classes equally) versus micro-F1 (dominated by frequent classes).\n- NER: entity-level F1.\n- Translation: **BLEU** (n-gram precision with a brevity penalty). Summarisation: **ROUGE** (recall-oriented n-gram overlap; ROUGE-L uses longest common subsequence). Both reward surface overlap and miss paraphrases. **BERTScore** compares contextual embeddings and handles paraphrase better. For LLM outputs, add human evaluation or calibrated LLM judges, and faithfulness checks.\n\n**Model collapse**: when models are trained repeatedly on data generated by earlier models, the distribution's tails disappear and quality and diversity degrade over generations. Keep a supply of real human data and filter synthetic data.\n\n**Error analysis**: sample 100 errors, read them, tag causes (label noise, ambiguity, slang, sarcasm, domain terms, long texts truncated, specific language), and fix the biggest bucket first.\n\n**Messy and multilingual text**: for slang-heavy social media, use models pre-trained on social text, normalise emojis and elongations (\"soooo\"), add in-domain labels, and augment data (back-translation, synonym replacement, LLM paraphrases checked by humans). For multilingual data, detect language first (fastText's language-ID model is fast), then use a multilingual encoder or LLM, evaluate per language, and watch for code-mixed text such as Hinglish, which needs its own test slice."
   }
  ],
  "diagram": {
   "title": "A text classification pipeline, classic to modern",
   "nodes": [
    {
     "id": "src",
     "label": "Raw text (tickets, posts)",
     "lane": "user"
    },
    {
     "id": "lid",
     "label": "Language ID + cleaning",
     "lane": "app"
    },
    {
     "id": "tok",
     "label": "Tokenise / normalise",
     "lane": "app"
    },
    {
     "id": "tfidf",
     "label": "TF-IDF + n-grams",
     "lane": "data"
    },
    {
     "id": "lr",
     "label": "Logistic regression",
     "lane": "ai"
    },
    {
     "id": "bert",
     "label": "Fine-tuned BERT encoder",
     "lane": "ai"
    },
    {
     "id": "llm",
     "label": "LLM fallback (low conf.)",
     "lane": "ai"
    },
    {
     "id": "route",
     "label": "Prediction + confidence",
     "lane": "app"
    },
    {
     "id": "eval",
     "label": "Macro-F1 + error analysis",
     "lane": "ops"
    },
    {
     "id": "fb",
     "label": "Human corrections",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "src",
     "to": "lid"
    },
    {
     "from": "lid",
     "to": "tok"
    },
    {
     "from": "tok",
     "to": "tfidf",
     "label": "sparse path"
    },
    {
     "from": "tfidf",
     "to": "lr"
    },
    {
     "from": "tok",
     "to": "bert",
     "label": "subword path"
    },
    {
     "from": "lr",
     "to": "route"
    },
    {
     "from": "bert",
     "to": "route"
    },
    {
     "from": "route",
     "to": "llm",
     "label": "if unsure"
    },
    {
     "from": "route",
     "to": "eval"
    },
    {
     "from": "eval",
     "to": "fb"
    },
    {
     "from": "fb",
     "to": "bert",
     "label": "retrain"
    }
   ]
  },
  "approach": [
   "Place the concept on the NLP timeline first (bag-of-words → TF-IDF → n-gram LMs → Word2Vec → seq2seq with attention → BERT → LLMs) and say what problem each step solved.",
   "Give the formula when it is short and central (TF-IDF, smoothed bigram probability, perplexity, the negative-sampling objective) and explain each term in plain words.",
   "Use a tiny worked example: three documents for TF-IDF, a BIO-tagged sentence for NER, a masked sentence for MLM.",
   "State limitations honestly (TF-IDF is not semantic, static embeddings have one vector per word, perplexity is tokenizer-dependent, BLEU and ROUGE miss paraphrases) and what fixed them.",
   "Connect to today's GenAI stack: BM25 in hybrid search, encoders as rerankers and classifiers, NER for PII redaction, perplexity as exp of the loss.",
   "For design questions, choose between classical, fine-tuned encoder and LLM based on labels, volume, latency, cost and explainability, and propose a baseline first.",
   "Finish with evaluation and error analysis, and mention a project where a cheap classical model was good enough or where you used an LLM to create training labels."
  ],
  "mistakes": [
   "Saying you would remove stop words and stem text before feeding it to BERT or an LLM.",
   "Claiming TF-IDF or BM25 captures meaning or synonyms.",
   "Confusing stemming with lemmatisation, or CBOW with skip-gram.",
   "Not knowing the 80/10/10 masking rule or why it exists.",
   "Comparing perplexity across models with different tokenizers.",
   "Evaluating NER with token accuracy instead of entity-level F1, or imbalanced classification with accuracy alone.",
   "Jumping straight to an LLM for a high-volume, simple classification task without discussing a cheap baseline."
  ],
  "checklist": [
   "The preprocessing steps, stemming versus lemmatisation, and when not to remove stop words",
   "Bag-of-words limitations and the TF-IDF formula with a worked example",
   "n-gram language models, the Markov assumption and smoothing (Laplace, backoff, interpolation, Kneser–Ney)",
   "Perplexity as exp of average cross-entropy, and its limitations",
   "Word2Vec CBOW versus skip-gram and negative sampling",
   "Differences between Word2Vec, GloVe and fastText, and the limits of static embeddings",
   "POS tagging with HMM and Viterbi, CRFs, and NER with the BIO scheme",
   "Dependency versus constituency parsing",
   "Seq2seq bottleneck, Bahdanau and Luong attention, teacher forcing and exposure bias",
   "Greedy, beam search and sampling, and extractive versus abstractive summarisation",
   "BERT architecture, MLM with 80/10/10, NSP and why RoBERTa dropped it",
   "How to fine-tune BERT for classification and NER",
   "LSA via SVD, LDA as a generative model, and embedding-based topic modelling",
   "BLEU, ROUGE, BERTScore, macro- versus micro-F1",
   "How to choose classical, encoder or LLM approaches for a text task"
  ]
 },
 {
  "t": "cloud",
  "title": "Cloud AI Platforms: Azure, AWS, Google Cloud and Databricks",
  "minutes": 35,
  "intro": "Most enterprise GenAI runs on a cloud platform: Azure OpenAI in Microsoft Foundry, Amazon Bedrock, Google Vertex AI, or a data platform such as Databricks. Service and consulting companies in particular interview heavily on these: \"Which Azure services would you use for an enterprise RAG app?\", \"Bedrock or SageMaker?\", \"We get 429 errors at peak, what now?\".\n\nInterviewers are not testing whether you memorised product pages. They check that you understand the **common building blocks** (managed models, search and RAG, agents, guardrails, customisation, identity and networking), can map them across clouds, and can reason about **quotas, cost and security**. This lesson teaches that shared shape first, then each cloud, then the cross-cutting problems you will be asked to solve. Product names change often; anchor your answers in the concepts and say you would confirm the current details.",
  "sections": [
   {
    "h": "1. The common shape of every cloud GenAI platform",
    "md": "Every major platform offers the same seven layers. Learn the layers, then map product names onto them.\n\n1. **Model access and inference**: serverless pay-per-token APIs for first-party and partner models; provisioned (reserved) capacity; batch inference at lower prices; deployment regions and data-residency options.\n2. **Retrieval and search**: a managed search or vector service, plus a managed RAG pipeline that ingests documents, chunks, embeds and indexes them.\n3. **Document processing**: OCR and layout extraction for PDFs, forms and invoices.\n4. **Agents**: managed agent runtimes with tool calling, memory and session state, increasingly with MCP support.\n5. **Safety**: content filters, prompt-attack detection, PII filters, groundedness checks.\n6. **Customisation and MLOps**: fine-tuning, distillation, model registries, evaluation tools, and full ML platforms for training and hosting your own models.\n7. **Enterprise controls**: identity (no API keys in code), private networking, customer-managed encryption keys, audit logging, quotas and cost management.\n\n**Mapping across clouds (as of late 2026; names change)**\n- Models: Azure OpenAI and other models in **Microsoft Foundry**; **Amazon Bedrock**; **Vertex AI** with Gemini and Model Garden.\n- Search and RAG: **Azure AI Search**; **Bedrock Knowledge Bases** with OpenSearch Serverless, Aurora pgvector or S3 Vectors; **Vertex AI Search**, **Vertex AI Vector Search** and **RAG Engine**.\n- Documents: **Azure AI Document Intelligence**; **Amazon Textract** (and Bedrock Data Automation); **Google Document AI**.\n- Agents: **Foundry Agent Service**; **Bedrock Agents** and **Bedrock AgentCore**; **Vertex AI Agent Engine** with the **Agent Development Kit (ADK)**.\n- Safety: **Azure AI Content Safety** and **Prompt Shields**; **Bedrock Guardrails**; **Model Armor** and Gemini safety settings on Google Cloud.\n- Custom ML: **Azure Machine Learning**; **Amazon SageMaker AI**; **Vertex AI** training and endpoints.\n\n**Shared responsibility**: the provider secures the infrastructure and model hosting; you own identity and access, network exposure, what data you send, prompt-injection defences, output handling, and application logic. Major enterprise offerings state that customer prompts and outputs are not used to train the provider's foundation models, but read the current data-use and abuse-monitoring terms for the specific service and region.\n\nInterview opener: \"I'd describe the architecture in cloud-neutral blocks first, then map each block to the client's cloud, because the design decisions are the same and only the service names differ.\""
   },
   {
    "h": "2. Azure: Azure OpenAI in Foundry, deployment types and quotas",
    "md": "**Azure OpenAI** gives OpenAI models with Azure's enterprise controls. It now lives inside **Microsoft Foundry** (formerly Azure AI Foundry), which also hosts other providers' models, agents, evaluations and safety tools under one project and resource model.\n\n**Deployment types** (you deploy a model, then call the deployment):\n- **Standard** (regional): pay per token, processed in one region.\n- **Global Standard**: pay per token, routed to available capacity worldwide; usually the highest default quota. Data at rest stays in your chosen geography, but processing may happen in any region.\n- **Data Zone Standard**: like global, but processing stays within a data zone (for example the EU or US), a middle ground for residency requirements.\n- **Provisioned** (regional, data zone or global): reserved throughput bought in provisioned throughput units (PTUs), predictable latency, billed by the hour or by reservation regardless of usage.\n- **Batch** (global or data zone): asynchronous jobs at a substantial discount with a target turnaround of up to 24 hours.\nHow to choose: start with Global Standard for dev and variable traffic; Data Zone or regional when residency requires; Provisioned for steady, latency-sensitive production traffic; Batch for offline work (evaluations, bulk summarisation, embedding backfills).\n\n**Quotas** are set per model, per region, per subscription in **tokens per minute (TPM)**, with requests per minute derived from TPM. The admission check estimates tokens from the prompt plus the requested `max_tokens`, so setting `max_tokens` far above what you need wastes quota."
   },
   {
    "h": "3. Azure: AI Search, Document Intelligence, Content Safety, agents",
    "md": "**Azure AI Search** for RAG\n- **Hybrid search**: BM25 keyword and vector queries run together and merge with reciprocal rank fusion.\n- **Semantic ranker**: a Microsoft-hosted cross-encoder style reranker on the top results, with optional captions and answers.\n- **Indexers** pull from data sources (Blob Storage, SQL, Cosmos DB and others) on a schedule; **skillsets** enrich content during indexing (OCR, text splitting, embedding through an Azure OpenAI embedding skill). **Integrated vectorisation** does chunking and embedding inside the indexing pipeline and vectorises queries at search time.\n- Use indexers for standard document sources; build your own ingestion when you need custom parsing, complex chunking, or sources the indexers do not support.\n\n**Azure AI Document Intelligence**: prebuilt models (invoice, receipt, ID, layout) and custom models; the layout model outputs markdown with tables and headings, which makes structure-aware chunking easy.\n\n**Azure AI Content Safety**: harm classification (hate, sexual, violence, self-harm) with severity levels, **Prompt Shields** for user-prompt jailbreaks and document (indirect) attacks, groundedness detection, and protected-material detection. Azure OpenAI deployments have configurable content filters built on these.\n\n**Foundry Agent Service**: managed agents with hosted tools (file search, code interpreter, web grounding, Azure AI Search, OpenAPI and function tools, MCP servers), conversation state, and enterprise identity and networking. Use it when you want managed state and security quickly; build with an open-source framework when you need custom orchestration, portability or fine-grained control.\n\n**Azure OpenAI versus Azure Machine Learning**: Azure OpenAI and Foundry for consuming and lightly customising foundation models; Azure Machine Learning for training, tracking and hosting your own models (classic ML or open-weight LLMs on managed compute)."
   },
   {
    "h": "4. AWS: Bedrock APIs, inference options and Knowledge Bases",
    "md": "**Amazon Bedrock** is a serverless API to foundation models from Amazon (Nova, Titan embeddings) and partners (Anthropic, Meta, Mistral, Cohere and others).\n\n**InvokeModel versus Converse**\n- **InvokeModel** takes each provider's native request body: full access to model-specific features, but code changes per model.\n- **Converse** (and ConverseStream) offers one message-based schema across models, with tool use, system prompts and guardrail configuration. Prefer Converse for portability and model switching; drop to InvokeModel for features Converse does not expose.\n\n**Inference options**\n- **On-demand**: pay per token, subject to account quotas.\n- **Batch inference**: submit JSONL in S3, get results in S3; discounted pricing for supported models, ideal for offline jobs.\n- **Provisioned Throughput**: purchase model units for guaranteed throughput (and typically required to serve some custom models).\n- **Cross-region inference profiles**: route requests across several regions in a geography (or globally) to absorb bursts and raise throughput, without changing code beyond the model identifier.\n\n**Knowledge Bases for Bedrock**: managed RAG. Connect data sources (S3, web crawler, Confluence, SharePoint, Salesforce and others), pick a parser (default text extraction or foundation-model parsing for complex PDFs), choose chunking (fixed-size, hierarchical, semantic, none, or custom via a Lambda function), an embedding model, and a vector store (Amazon OpenSearch Serverless, Aurora PostgreSQL with pgvector, S3 Vectors, Neptune Analytics for GraphRAG, or partner stores such as Pinecone, MongoDB Atlas and Redis). Query with **Retrieve** (just chunks) or **RetrieveAndGenerate** (chunks plus a grounded answer with citations). Metadata filters support permission and tenant scoping."
   },
   {
    "h": "5. AWS: Guardrails, agents, customisation, SageMaker AI and security",
    "md": "**Bedrock Guardrails**: content filters (hate, insults, sexual, violence, misconduct, and prompt attacks), denied topics, word filters, sensitive-information filters (mask or block PII and custom regex), contextual grounding checks (is the answer grounded in the source and relevant to the query?), and automated reasoning checks against formal policies. The **ApplyGuardrail** API evaluates any text, so you can apply the same guardrail to models hosted outside Bedrock.\n\n**Agents**\n- **Bedrock Agents**: configure instructions, action groups (Lambda functions described by OpenAPI or function schemas) and knowledge bases; AWS runs the orchestration loop.\n- **Bedrock AgentCore**: infrastructure for agents you build with any framework (LangGraph, CrewAI, Strands Agents, others) and any model: a serverless **Runtime** with session isolation and long-running tasks, **Memory**, **Gateway** (turns APIs and Lambda functions into MCP-compatible tools), **Identity** (agent and user credentials for third-party services), built-in **Code Interpreter** and **Browser** tools, and **Observability**. Rule of thumb: Bedrock Agents for configuration-driven agents; AgentCore when you own the agent code but want managed, secure hosting.\n\n**Model customisation**: fine-tuning, continued pre-training on unlabelled domain text, **model distillation** (a large teacher generates data to train a smaller student), and **Custom Model Import** for supported open-weight architectures you trained elsewhere.\n\n**Bedrock versus SageMaker AI**: Bedrock when you consume foundation models via API with minimal operations; **SageMaker AI** when you need full control: training custom models, hosting open-weight models on your chosen instances (with vLLM or other containers), custom inference code, or large distributed training (SageMaker HyperPod). Many solutions use both.\n\n**Security**: IAM policies scoped to specific model ARNs and actions, VPC interface endpoints (PrivateLink) so traffic stays off the public internet, KMS customer-managed keys for knowledge bases, agents and custom models, CloudTrail for API audit, and model invocation logging to S3 or CloudWatch (with care about PII)."
   },
   {
    "h": "6. Google Cloud: Vertex AI, Gemini, grounding and ADK",
    "md": "**Vertex AI** is Google Cloud's AI platform. You call **Gemini** models through the Vertex AI API (the Google Gen AI SDK supports both Vertex AI and the developer Gemini API with small configuration changes). **Model Garden** offers partner and open models (for example Anthropic's Claude, Llama and Mistral models) as managed APIs or deployable endpoints.\n\n**Grounding** connects generation to evidence and returns citations:\n- **Grounding with Google Search**: for fresh public information (news, prices, current events). Use when answers depend on the open web.\n- **Grounding on your own data**: through **Vertex AI Search** (a managed search engine over your websites, documents and structured data) or the **RAG Engine** (a managed RAG pipeline with a choice of vector stores). Use for private enterprise knowledge, with access control.\n- You can combine both, but think carefully about precedence when internal policy and web results disagree.\n\n**Vertex AI Vector Search**: a managed approximate nearest-neighbour service built on Google's ScaNN research, for very large-scale, low-latency semantic search. Design: embed documents with a Vertex embedding model, build an index (batch or streaming updates), deploy it to an endpoint, query with filters (namespaces and numeric restrictions), then fetch full documents from a store such as Firestore, Bigtable or Cloud Storage. For smaller corpora, AlloyDB or Cloud SQL with pgvector, or BigQuery vector search, can be simpler.\n\n**Agents**\n- **Agent Development Kit (ADK)**: an open-source, code-first framework for building single and multi-agent systems (Python, with other languages added), model-agnostic but optimised for Gemini.\n- **Vertex AI Agent Engine**: a managed runtime to deploy, scale and manage agents (built with ADK, LangGraph, LangChain and others), with managed sessions, memory and evaluation.\n- **Vertex AI Agent Builder** is the umbrella for these agent-building tools. Google also introduced the **Agent2Agent (A2A)** protocol for agents built on different frameworks to communicate.\n\n**Safety on Google Cloud**: Gemini safety settings (thresholds per harm category), and **Model Armor** to screen prompts and responses for prompt injection, jailbreaks, sensitive data and harmful content across models.\n\n**Cost control on Vertex AI**\n- Choose the smallest model that passes your evaluation (Flash-class models for most traffic, Pro-class for hard queries), possibly with a router.\n- **Context caching** for long, repeated prefixes (large documents, long system prompts) reduces cost for cached input tokens.\n- **Batch prediction** for offline jobs at a discount.\n- **Provisioned Throughput** for steady high-volume traffic.\n- Count tokens before calling, cap output tokens, set budgets and alerts in Cloud Billing, and monitor per-feature cost with labels."
   },
   {
    "h": "7. Managed APIs versus self-hosting open models",
    "md": "A frequent architecture question: \"Should we use a managed model API or host an open-weight model ourselves?\"\n\n**Managed API (Azure OpenAI, Bedrock, Vertex AI) is better when**\n- You need frontier-quality models quickly.\n- Traffic is variable or unknown (pay per token, no idle GPUs).\n- The team is small and does not want to operate GPU infrastructure.\n- Enterprise controls (private networking, encryption, compliance certifications) are acceptable as provided.\n\n**Self-hosting (SageMaker AI endpoints, Vertex AI endpoints, AKS, EKS or GKE with vLLM, TGI or Triton) is better when**\n- Data must never leave your environment or must run on-premises or in a sovereign cloud.\n- Traffic is high and steady, so dedicated GPUs run near full utilisation and become cheaper per token than API prices.\n- You need a fine-tuned or specialised open model, custom decoding, or full control over versions (no surprise model deprecations).\n- Latency needs co-location with other services.\n\n**The cost crossover in one line**: self-hosting cost is roughly fixed per GPU-hour; API cost scales with tokens. Estimate your monthly tokens, the throughput one GPU (or node) achieves for your model and sequence lengths, and the utilisation you can realistically sustain. Below the crossover, the API wins; above it, self-hosting can win, if you also count engineering and on-call time.\n\n**Hybrid patterns are common**: a managed frontier model for hard queries and a self-hosted small model for high-volume simple ones; or self-hosted embeddings with a managed LLM.\n\n**Model lifecycle risk**: managed models are versioned and retired on a schedule. Pin model versions in production, track retirement dates, keep an evaluation suite so you can validate a replacement quickly, and abstract the model behind your own interface or gateway so switching is a configuration change.\n\n**Data residency and sovereignty**: choose regions deliberately, prefer data-zone or regional deployments where required, check where logs and abuse-monitoring data are stored, and document it for the client's compliance team."
   },
   {
    "h": "8. Throughput, quotas and 429 or throttling errors",
    "md": "Rate-limit incidents are the most common cloud GenAI scenario question. Azure returns HTTP **429**; Bedrock raises **ThrottlingException**; Vertex AI returns resource-exhausted errors. The playbook is the same.\n\n**First, understand the numbers.** Example: 50,000 requests per hour, about 1,500 input and 500 output tokens each, is 100 million tokens per hour, about 1.7 million tokens per minute on average. Traffic is bursty, so peak minutes may need two to three times that. Compare with your quota per model, region and deployment.\n\n**Diagnose**\n- Which limit is hit: tokens per minute, requests per minute, or concurrent requests? Check the response headers and metrics (remaining tokens and requests, retry-after).\n- Is it one deployment or region? One noisy feature or tenant?\n- Is quota being wasted: oversized `max_tokens`, huge prompts, retries without backoff amplifying the load (a retry storm)?\n\n**Immediate fixes**\n- Retry with **exponential backoff plus jitter**, honour `Retry-After`, cap attempts.\n- **Client-side rate limiting and queueing** so you shape traffic instead of bouncing off the server.\n- Reduce tokens: trim prompts, lower `max_tokens`, cache repeated answers and embeddings.\n- Degrade gracefully: route overflow to a smaller model, return cached or partial results, show a \"busy\" message for low-priority features.\n\n**Longer-term fixes**\n- **Spread load across deployments and regions**: Azure Global or Data Zone deployments, Bedrock cross-region inference profiles, several regional deployments behind a gateway.\n- **Gateway in front of all model calls** (Azure API Management's AI gateway policies, an AWS API Gateway plus Lambda layer, or an open-source LLM gateway such as LiteLLM): per-tenant token limits, load balancing across backends with priority (provisioned first, then pay-as-you-go **spillover**), circuit breakers, semantic caching, and token usage metrics.\n- **Provisioned capacity** for the steady base load; on-demand for bursts.\n- **Batch APIs** for non-interactive work, moved off the real-time quota.\n- Request quota increases early, with traffic projections, because approval can take time.\n- **Capacity testing**: load-test with realistic prompt and output lengths before launch events (sales, product launches), and pre-warm or pre-purchase capacity.\n\n**Say the priorities out loud**: protect the most important user journeys first (checkout assistant over internal summarisation), and make every component observable: tokens per minute per feature, 429 rate, retry rate, latency percentiles."
   },
   {
    "h": "9. Security and compliance in cloud GenAI",
    "md": "Security questions are standard for enterprise roles. Organise the answer by **identity, network, data, content and audit**.\n\n**Identity and access**\n- No API keys in code. Use **managed identities** on Azure (with roles such as Cognitive Services OpenAI User), **IAM roles** on AWS, **service accounts** with Workload Identity on Google Cloud.\n- Disable key-based (local) authentication where the service allows it.\n- Least privilege: allow only the specific models, deployments and actions the app needs; separate identities per environment (dev, test, prod) and per service.\n- Pass the **end user's identity** through to retrieval so search results respect document permissions (security trimming with ACL metadata or the search service's permission features).\n\n**Network**\n- **Private endpoints / PrivateLink / Private Service Connect** for model, search and storage services; disable public network access; route egress through a firewall.\n- Put an API gateway in front of model endpoints for authentication, throttling and logging.\n\n**Data protection**\n- Encryption at rest with **customer-managed keys** (Key Vault, KMS, Cloud KMS) where required; TLS in transit.\n- Data residency: choose regions and deployment types that keep processing where the law or contract requires.\n- Understand the provider's **abuse monitoring** (some services may store prompts temporarily for misuse review; enterprises can apply for modified monitoring in some cases) and logging retention.\n- Redact PII before logging; restrict who can read prompt logs.\n\n**Content and application security**\n- Enable content filters and prompt-attack detection (Content Safety and Prompt Shields, Bedrock Guardrails, Model Armor) on both inputs and outputs, including retrieved documents for indirect injection.\n- Validate tool calls and treat model output as untrusted.\n\n**Audit and governance**\n- Control-plane audit logs (Activity Log, CloudTrail, Cloud Audit Logs) for who changed what.\n- Data-plane logs for model invocations, with trace IDs linking user request, retrieval, model call and tool calls.\n- Policy enforcement at scale: Azure Policy, AWS Service Control Policies and Config rules, Google Cloud organisation policies (for example, allow only approved regions and models).\n- Compliance artefacts: data flow diagrams, a data protection impact assessment, model and prompt version records."
   },
   {
    "h": "10. Cost management and Databricks-style platforms",
    "md": "**Cost levers, in the order to try them**\n1. **Measure**: cost per request and per feature, broken down into input, output and cached tokens. Tag resources and requests by team and feature.\n2. **Right-size the model**: route simple queries to small, cheap models and hard ones to frontier models; evaluate both on the same test set to prove quality holds.\n3. **Shrink tokens**: tighter prompts, fewer and shorter retrieved chunks (rerank, then keep the best three to five), cap output length, summarise long histories.\n4. **Prompt and context caching**: cloud providers discount repeated prompt prefixes (static system prompt and tool definitions first, variable content last).\n5. **Response and semantic caching** for repeated questions, scoped by tenant and permissions.\n6. **Batch** offline workloads at discounted prices.\n7. **Provisioned capacity** when utilisation is high and steady; on-demand otherwise. Re-check the crossover quarterly.\n8. **Guard against runaway spend**: per-user and per-tenant token budgets, step limits for agents, retry caps, budget alerts and anomaly detection.\n\n**Databricks (Mosaic AI)** is the common choice when the data already lives in a lakehouse:\n- **Unity Catalog** governs data, models, functions and vector indexes with one permission model and lineage.\n- **Mosaic AI Vector Search** keeps a vector index synchronised with a Delta table (delta-sync indexes), so updates to source data flow into the index automatically.\n- **Model Serving** hosts foundation models (pay-per-token or provisioned throughput), external models through a gateway, and custom models.\n- **Agent Framework and MLflow** for building, tracing and evaluating agents and RAG apps (MLflow tracing and evaluation with LLM judges and human review).\n- A production RAG on Databricks: ingest documents to Delta tables, parse and chunk with Spark jobs, embed and sync to Vector Search, build the chain or agent, log it with MLflow, evaluate, deploy to Model Serving, monitor with inference tables and the gateway.\n\n**Snowflake** offers a similar in-platform approach (Cortex functions and Cortex Search), attractive when data must not leave the warehouse.\n\n**Interview tip**: when a question names a cloud you know less well, say so briefly, map the problem to the seven layers, name the services you are confident about, and explain the design. Honest mapping beats invented service names."
   }
  ],
  "diagram": {
   "title": "Enterprise RAG on a managed cloud stack",
   "nodes": [
    {
     "id": "u",
     "label": "Employees / customers",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "API gateway (AI policies)",
     "lane": "edge"
    },
    {
     "id": "idp",
     "label": "Identity (Entra / IAM)",
     "lane": "edge"
    },
    {
     "id": "app",
     "label": "App service / container",
     "lane": "app"
    },
    {
     "id": "ing",
     "label": "Ingestion: parse + chunk",
     "lane": "app"
    },
    {
     "id": "llm",
     "label": "Managed LLM deployment",
     "lane": "ai"
    },
    {
     "id": "emb",
     "label": "Embedding model",
     "lane": "ai"
    },
    {
     "id": "cs",
     "label": "Content safety filters",
     "lane": "ai"
    },
    {
     "id": "blob",
     "label": "Blob / S3 / GCS docs",
     "lane": "data"
    },
    {
     "id": "search",
     "label": "Hybrid search index",
     "lane": "data"
    },
    {
     "id": "kv",
     "label": "Key vault / KMS",
     "lane": "data"
    },
    {
     "id": "mon",
     "label": "Logs, cost + quota alerts",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "gw",
     "label": "HTTPS"
    },
    {
     "from": "gw",
     "to": "idp",
     "label": "authN"
    },
    {
     "from": "gw",
     "to": "app",
     "label": "token limits"
    },
    {
     "from": "blob",
     "to": "ing"
    },
    {
     "from": "ing",
     "to": "emb"
    },
    {
     "from": "emb",
     "to": "search",
     "label": "vectors"
    },
    {
     "from": "app",
     "to": "search",
     "label": "ACL-filtered query"
    },
    {
     "from": "app",
     "to": "cs",
     "label": "check in/out"
    },
    {
     "from": "app",
     "to": "llm",
     "label": "private endpoint"
    },
    {
     "from": "kv",
     "to": "search",
     "label": "CMK"
    },
    {
     "from": "app",
     "to": "mon"
    },
    {
     "from": "app",
     "to": "u",
     "label": "grounded answer"
    }
   ]
  },
  "approach": [
   "Start cloud-neutral: describe the solution in layers (models, retrieval, documents, agents, safety, customisation, enterprise controls) before naming any product.",
   "Map each layer to the client's cloud with the services you are confident about, and say you would confirm current names, limits and regional availability in the docs.",
   "Draw the request path left to right: user, gateway and identity, app, retrieval with permission filtering, model, safety filters, response, plus the offline ingestion path.",
   "Address non-functional requirements explicitly: quota and throughput maths, latency, cost per request, data residency, private networking and keyless identity.",
   "For incident questions (429, throttling), separate diagnosis, immediate mitigation and long-term fixes, and quantify the traffic before proposing capacity.",
   "For 'service A versus B' questions (Bedrock vs SageMaker, Azure OpenAI vs Azure ML, Search grounding vs own data), state the decision criteria first, then the choice.",
   "Tie it to your experience: a deployment you ran, the quota or cost problem you hit, and the numbers before and after."
  ],
  "mistakes": [
   "Listing service names without explaining what each does or why it is in the design.",
   "Inventing product names or features, or presenting outdated names as current without hedging.",
   "Hard-coding API keys or ignoring managed identity and private networking in an enterprise design.",
   "Answering 429 or throttling questions with 'just retry' and no backoff, traffic shaping, multi-region spread or capacity planning.",
   "Ignoring data residency: recommending global routing for a client with strict in-region processing requirements.",
   "Forgetting permission-aware retrieval, so the RAG app shows users documents they cannot access.",
   "Choosing provisioned capacity or self-hosting without a utilisation and cost-crossover estimate."
  ],
  "checklist": [
   "The seven layers of a cloud GenAI platform and their Azure, AWS and Google Cloud equivalents",
   "Azure OpenAI deployment types (Standard, Global, Data Zone, Provisioned, Batch) and how to choose",
   "How TPM quotas work and why oversized max_tokens wastes quota",
   "Azure AI Search hybrid search, semantic ranker, indexers, skillsets and integrated vectorisation",
   "Azure AI Content Safety and Prompt Shields, and where they sit in the pipeline",
   "Bedrock InvokeModel versus Converse, and on-demand, batch, provisioned and cross-region inference",
   "Bedrock Knowledge Bases: data sources, chunking options, vector stores, Retrieve versus RetrieveAndGenerate",
   "Bedrock Guardrails policies and the ApplyGuardrail API",
   "Bedrock Agents versus AgentCore, and Bedrock versus SageMaker AI",
   "Vertex AI grounding with Google Search versus your own data, Vector Search, Agent Engine and ADK",
   "Managed API versus self-hosting, including the cost crossover and model-retirement risk",
   "A full playbook for 429 and throttling errors with capacity maths",
   "Cloud security by identity, network, data, content and audit",
   "Cost levers: routing, token reduction, caching, batch, provisioned capacity, budgets",
   "A production RAG flow on Databricks with Vector Search, MLflow and Model Serving"
  ]
 },
 {
  "t": "frameworks",
  "title": "LangChain, LangGraph and the Agent Framework Landscape",
  "minutes": 35,
  "intro": "Frameworks are where interview questions get very concrete: \"Write a LangGraph graph with a conditional loop\", \"How does LCEL work?\", \"How do you add human approval?\", \"LangGraph, CrewAI or AutoGen?\", \"How do you debug a chain with fifteen LLM calls?\".\n\nInterviewers want to know whether you can **build** with these tools and also whether you know **when not to**. A strong candidate explains the abstractions (models, prompts, retrievers, tools, state, graphs, checkpoints), writes a small working example, and discusses trade-offs: control versus convenience, debuggability, lock-in and how fast these libraries change. This lesson covers LangChain's core and LCEL, retrievers, LangGraph in depth (state, reducers, conditional edges, persistence, human-in-the-loop, multi-agent), memory, the other major frameworks, and how to trace, evaluate and deploy.",
  "sections": [
   {
    "h": "1. Why frameworks exist, and when to skip them",
    "md": "An LLM application repeats the same plumbing: call different model providers, format prompts, parse structured output, retrieve documents, call tools, keep conversation state, retry and fall back, stream tokens, and trace everything. Frameworks package that plumbing.\n\n**What you get**\n- **Provider abstraction**: one chat-model interface across OpenAI, Anthropic, Gemini, Bedrock, Azure, local models.\n- **Integrations**: hundreds of loaders, vector stores, retrievers and tools.\n- **Composition**: chains and graphs built from reusable parts.\n- **Orchestration and state** for agents: loops, branching, persistence, human-in-the-loop.\n- **Observability**: tracing hooks into LangSmith, Langfuse or OpenTelemetry.\n\n**What it costs**\n- Abstraction leaks: debugging through layers of wrappers, unclear prompts sent on your behalf.\n- Fast-moving APIs: deprecations and breaking changes (LangChain's 1.0 release in late 2025 moved many legacy chains into a separate `langchain-classic` package).\n- Dependency weight and lock-in.\n\n**Decision rule to say in interviews**\n- A single LLM call, or a simple RAG flow you fully control: the provider SDK plus a few helper functions is often clearer.\n- Many integrations, rapid prototyping, or a team standardising on one tracing and evaluation stack: a framework pays off.\n- Complex agents with loops, branching, persistence and human approvals: an orchestration framework such as **LangGraph** is worth it, because building durable state machines yourself is real work.\n\n**LangChain today** (as of late 2026): `langchain-core` defines the base abstractions (Runnables, messages, prompts, tools); provider packages (`langchain-openai`, `langchain-anthropic`, `langchain-aws` and so on) implement them; the `langchain` package provides high-level building blocks, including `create_agent`, a standard tool-calling agent that runs on LangGraph and is customised with **middleware** (for example summarisation, human approval or PII handling). **LangGraph** is the lower-level orchestration library for stateful graphs. **LangSmith** is the tracing, evaluation and deployment platform.\n\nAlways tell the interviewer which version you have used and that you check the current docs, since names and import paths change."
   },
   {
    "h": "2. LangChain building blocks and structured output",
    "md": "**Chat models** take a list of messages (system, human, AI, tool) and return an AI message, possibly with tool calls. All support `invoke`, `batch`, `stream` and async versions.\n\n**Prompt templates** turn variables into messages:\n\n```python\nfrom langchain_core.prompts import ChatPromptTemplate\nprompt = ChatPromptTemplate.from_messages([\n    (\"system\", \"You are a support assistant for {product}.\"),\n    (\"human\", \"{question}\"),\n])\n```\n\n**Output parsers and structured output.** Older code used parsers such as `StrOutputParser`, `JsonOutputParser` or `PydanticOutputParser` with format instructions in the prompt. The reliable modern approach is **native structured output**: `llm.with_structured_output(MySchema)`, which uses the provider's tool-calling or JSON-schema mode and returns a validated Pydantic object.\n\n```python\nfrom pydantic import BaseModel, Field\n\nclass Ticket(BaseModel):\n    category: str = Field(description=\"billing, technical or account\")\n    urgency: int = Field(ge=1, le=5)\n    summary: str\n\nextractor = prompt | llm.with_structured_output(Ticket)\nticket = extractor.invoke({\"product\": \"Acme Cloud\", \"question\": text})\n```\n\nReliability tips: keep schemas small and well described, use enums for categories, validate business rules after parsing, and retry with the validation error included when parsing fails (LangChain offers retry and fixing parsers for this).\n\n**Tools** are functions with a name, description and argument schema. The `@tool` decorator builds the schema from type hints and the docstring. The model decides *whether* and *which* tool to call based on these descriptions, so good descriptions matter as much as good prompts.\n\n**Chains versus agents**\n- A **chain** is a fixed sequence you define: retrieve → prompt → model → parse. Predictable, cheap, easy to test.\n- An **agent** lets the model choose actions in a loop: the model sees tool descriptions, emits a tool call, your code executes it, the result goes back, until the model produces a final answer. Flexible but less predictable and costlier.\n- How an agent chooses a tool: the model is given tool schemas through the provider's function-calling interface and outputs a structured tool call; the framework validates and executes it. Older ReAct-style agents parsed \"Thought / Action / Observation\" text instead.\n\nRule of thumb: use a chain when the steps are known; an agent when the steps depend on intermediate results; and a graph (LangGraph) when you need both, with explicit control."
   },
   {
    "h": "3. LCEL and the Runnable interface",
    "md": "**LangChain Expression Language (LCEL)** composes components with the pipe operator. Every component is a **Runnable**, which provides the same methods: `invoke`, `batch`, `stream`, and async `ainvoke`, `abatch`, `astream`. Piping two Runnables gives a new Runnable (a `RunnableSequence`), so composition keeps all these capabilities, including streaming and parallel batching, for free.\n\n**A RAG chain in LCEL**\n\n```python\nfrom langchain_core.output_parsers import StrOutputParser\nfrom langchain_core.runnables import RunnablePassthrough\n\nretriever = vectorstore.as_retriever(search_kwargs={\"k\": 5})\n\ndef format_docs(docs):\n    return \"\\n\\n\".join(f\"[{d.metadata.get('source')}] {d.page_content}\" for d in docs)\n\nrag_prompt = ChatPromptTemplate.from_messages([\n    (\"system\", \"Answer only from the context and cite sources.\\n\\n{context}\"),\n    (\"human\", \"{question}\"),\n])\n\nrag_chain = (\n    {\"context\": retriever | format_docs, \"question\": RunnablePassthrough()}\n    | rag_prompt\n    | llm\n    | StrOutputParser()\n)\nanswer = rag_chain.invoke(\"What is the refund window?\")\n```\n\nHow to read it: the dict at the start is a **RunnableParallel**: both branches receive the input question; one retrieves and formats documents, the other passes the question through unchanged. Their outputs form the prompt variables.\n\n**Building blocks to name**\n- `RunnablePassthrough` (forward the input; `.assign()` adds keys to a dict).\n- `RunnableParallel` (run branches concurrently on the same input).\n- `RunnableLambda` (wrap any Python function).\n- `RunnableBranch` or a plain function returning a Runnable (routing).\n- `.with_retry(stop_after_attempt=3)` for transient errors.\n- `.with_fallbacks([backup_chain])` to switch to another model or chain when the first fails.\n- `.with_config(tags=[...], run_name=\"...\")` for tracing metadata.\n\n**Caching**: a global LLM cache (in-memory, SQLite or Redis) returns identical responses for identical prompts; semantic caches match similar prompts. Scope caches by tenant, and be careful caching non-deterministic or personalised answers.\n\n**When LCEL is the wrong tool**: long branching logic, loops, and state that persists across steps become hard to read as pipes. That is the point to move to LangGraph, or to plain Python functions."
   },
   {
    "h": "4. Retrievers: basic to advanced",
    "md": "A **retriever** takes a query string and returns documents. A vector store becomes one with `vectorstore.as_retriever(search_type=..., search_kwargs=...)`, supporting similarity search, similarity with a score threshold, and **MMR** (maximal marginal relevance, which trades relevance against diversity to avoid near-duplicate chunks). Metadata filters scope results to a tenant, document type or date range.\n\n**Advanced retrievers you should be able to explain** (in LangChain 1.x several live in the `langchain-classic` or community packages, but the ideas are framework-independent):\n\n- **MultiQueryRetriever**: an LLM rewrites the user's question into several variants, retrieves for each, and takes the union. Helps when the user's wording differs from the documents' wording. Cost: extra LLM call and more retrieval.\n- **EnsembleRetriever**: combines several retrievers (typically BM25 and a vector retriever) and merges their rankings with weighted **reciprocal rank fusion**. This is hybrid search in a few lines.\n- **ParentDocumentRetriever**: index **small** child chunks for precise matching, but return the **larger** parent section they came from, so the LLM gets enough context. Solves the \"small chunks match well, big chunks answer well\" tension.\n- **ContextualCompressionRetriever**: wraps a base retriever and post-processes results with a compressor: an LLM that extracts only relevant sentences, an embeddings filter that drops low-similarity chunks, or a **cross-encoder reranker** that reorders and trims to the top few. Reranking is the most common production use.\n- **SelfQueryRetriever**: an LLM turns a natural-language question into a semantic query plus a structured metadata filter (\"laptops under 50,000 rupees released after 2024\" → filter on price and year).\n- **Time-weighted and multi-vector retrievers**: recency-aware scoring; indexing several vectors per document (summary, hypothetical questions, chunks).\n\n**How to choose in an interview**\n1. Start with hybrid (BM25 plus vectors) and a reranker: biggest quality gain for the effort.\n2. Add parent-document retrieval if answers need surrounding context.\n3. Add multi-query or query rewriting if users phrase things differently from documents, or for follow-up questions in chat (rewrite with history first).\n4. Add self-query when the data has useful structured metadata.\nMeasure each change with recall@k and answer faithfulness on an evaluation set rather than adding everything.\n\n**LlamaIndex** is the other common choice for retrieval-heavy apps; its strengths are document parsing, node parsers, many index types, and query engines."
   },
   {
    "h": "5. LangGraph fundamentals: state, nodes, edges, reducers",
    "md": "**LangGraph** models an application as a **state machine**: a shared **state** object flows through **nodes** (functions that read the state and return updates), connected by **edges** (fixed transitions) and **conditional edges** (a function that looks at the state and picks the next node). Cycles are allowed, which is what agents need.\n\n**Core concepts**\n- **State**: usually a `TypedDict` or Pydantic model. Every node receives the full state and returns a partial update.\n- **Reducers** decide how an update merges into the state. Default: overwrite. For lists of messages you want **append**, declared with `Annotated[list, add_messages]`, which also handles message IDs.\n- **START and END**: special entry and exit nodes.\n- **Compile**: `builder.compile(checkpointer=...)` turns the graph into a Runnable with `invoke`, `stream` and async variants.\n- **Checkpointer**: saves state after each step per **thread** (`thread_id` in the config), which gives conversation memory, fault tolerance, human-in-the-loop pauses and \"time travel\" debugging.\n\n**A corrective-RAG loop with a conditional edge**\n\n```python\nfrom typing import TypedDict\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\n\nclass State(TypedDict, total=False):\n    question: str\n    docs: list[str]\n    answer: str\n    attempts: int\n\ndef retrieve(s: State):\n    return {\"docs\": search(s[\"question\"]), \"attempts\": s.get(\"attempts\", 0) + 1}\n\ndef generate(s: State):\n    return {\"answer\": answer_with_llm(s[\"question\"], s[\"docs\"])}\n\ndef rewrite(s: State):\n    return {\"question\": rewrite_query(s[\"question\"])}\n\ndef route(s: State) -> str:\n    if is_grounded(s[\"answer\"], s[\"docs\"]) or s[\"attempts\"] >= 3:\n        return \"done\"\n    return \"retry\"\n\nb = StateGraph(State)\nb.add_node(\"retrieve\", retrieve)\nb.add_node(\"generate\", generate)\nb.add_node(\"rewrite\", rewrite)\nb.add_edge(START, \"retrieve\")\nb.add_edge(\"retrieve\", \"generate\")\nb.add_conditional_edges(\"generate\", route, {\"retry\": \"rewrite\", \"done\": END})\nb.add_edge(\"rewrite\", \"retrieve\")\n\ngraph = b.compile(checkpointer=InMemorySaver())\nconfig = {\"configurable\": {\"thread_id\": \"user-42\"}}\nresult = graph.invoke({\"question\": \"What is the refund window?\"}, config)\n```\n\n**What to say while writing it**: the loop has an explicit exit (attempt counter) as well as the framework's **recursion limit** (configurable per run) as a safety net; nodes are plain functions, so they are easy to unit test; the checkpointer makes every step inspectable. For production replace `InMemorySaver` with a durable checkpointer (Postgres, Redis or SQLite packages).\n\n**Streaming**: `graph.stream(..., stream_mode=\"updates\")` yields each node's update; `\"values\"` yields the full state after each step; `\"messages\"` streams LLM tokens from inside nodes; custom data can be streamed too."
   },
   {
    "h": "6. LangGraph advanced: human-in-the-loop and multi-agent patterns",
    "md": "**Human-in-the-loop (HITL)**: pause before a risky action, show it to a person, resume with their decision. Requires a checkpointer, because the paused state must be saved.\n\n```python\nfrom langgraph.types import interrupt, Command\n\ndef approve_refund(state):\n    decision = interrupt({\"action\": \"refund\", \"amount\": state[\"amount\"]})\n    return {\"approved\": decision == \"approve\"}\n\n# First call runs until interrupt() and returns the payload to show the user.\ngraph.invoke({\"amount\": 120}, config)\n# Later, after the human decides (same thread_id):\ngraph.invoke(Command(resume=\"approve\"), config)\n```\n\n`interrupt()` raises a special signal, the graph saves state and stops; `Command(resume=...)` restarts the node from its beginning, and this time `interrupt()` returns the human's value. Important detail: the node re-runs from the top on resume, so code before `interrupt()` must be safe to repeat (no side effects such as sending an email twice). Alternatives: static breakpoints (`interrupt_before=[\"tools\"]` at compile time) and letting the human **edit the state** before resuming. The prebuilt `create_agent` offers human-approval middleware for tool calls.\n\n**Multi-agent patterns**\n- **Supervisor–worker**: a supervisor node (an LLM with routing instructions or structured output) decides which specialist agent runs next (researcher, coder, SQL agent), receives its result, and decides again until done. Each worker can be its own subgraph with its own tools and prompt. Implement routing with a conditional edge on the supervisor's decision, or with workers exposed to the supervisor as tools (\"agents as tools\"). Nodes can also return a `Command(goto=..., update=...)` to hand off control and update state in one step.\n- **Hierarchical teams**: supervisors of supervisors for large systems.\n- **Network or swarm**: agents hand off directly to each other.\n- **Map-reduce** with the `Send` API: fan out one node invocation per item (for example, summarise each of 30 documents in parallel), then a reducer node combines results.\n\n**Subgraphs**: a compiled graph used as a node inside another graph; share state keys or transform state at the boundary. Good for modularity and team ownership.\n\n**Design advice to give**\n- Start with a single agent with good tools; add agents only when tool lists or prompts become too large or responsibilities clearly separate.\n- Keep the shared state small and typed; pass summaries between agents rather than whole transcripts.\n- Put limits everywhere: max steps, max cost, timeouts, loop detection.\n- Make every agent's decisions visible in traces; multi-agent bugs are coordination bugs."
   },
   {
    "h": "7. Memory: short-term, long-term and summarisation",
    "md": "\"How is conversation memory handled in LangChain or LangGraph today?\" Older LangChain had memory classes (`ConversationBufferMemory`, `ConversationSummaryMemory`); these are legacy. The current approach splits memory in two.\n\n**Short-term (thread) memory**: the conversation's messages live in the graph **state**, persisted by the **checkpointer** per `thread_id`. Each new user turn is invoked with the same thread ID, so the graph sees prior messages. This also stores intermediate results such as retrieved documents and tool outputs.\n\n**Managing long histories** (context limits and cost):\n- **Trimming**: keep the system message plus the last N messages or last N tokens (LangChain provides `trim_messages`); make sure you do not cut a tool call away from its tool result.\n- **Summarisation**: when the token count crosses a threshold, summarise older turns into a running summary stored in state, keep recent turns verbatim, and remove the summarised messages (with the messages reducer, by returning removal markers). `create_agent` offers summarisation middleware that does this automatically.\n- **Filtering**: pass only relevant messages to sub-agents.\n\n**Long-term (cross-thread) memory**: facts that should persist across conversations, such as user preferences, past decisions or a profile. LangGraph provides a **store** interface (in-memory for development, database-backed in production) organised by namespaces (for example user ID and memory type), with optional semantic search over stored memories. Patterns:\n- **Write on the hot path**: the agent calls a \"save memory\" tool during the conversation (immediate, adds latency).\n- **Write in the background**: a separate process extracts memories after the conversation (no latency impact, slight delay).\n- Types of memory: **semantic** (facts about the user), **episodic** (past interactions or successful examples used as few-shot), **procedural** (updated instructions or prompts).\n\n**Design concerns**: privacy and consent for stored memories, letting users view and delete them, avoiding storing sensitive data, scoping by user and tenant, and evaluating whether memory actually improves outcomes (it can also inject stale or wrong facts)."
   },
   {
    "h": "8. The rest of the landscape: LlamaIndex, CrewAI, AutoGen, Semantic Kernel, Haystack, DSPy",
    "md": "**LlamaIndex**: data-centric framework for RAG. Core abstractions: **Documents** (loaded data), **Nodes** (chunks with metadata and relationships, created by node parsers), **Indexes** (vector, summary, keyword, property graph), **Retrievers**, **Query engines** (retrieve plus synthesise an answer) and **chat engines**, plus **Workflows** (event-driven orchestration for agents). Pick it for document-heavy apps with complex parsing and indexing needs (LlamaParse for difficult PDFs).\n\n**CrewAI**: role-based multi-agent framework. An **Agent** has a role, goal, backstory, tools and an LLM; a **Task** has a description, expected output and an assigned agent; a **Crew** runs tasks with a **process**: sequential (tasks in order, outputs passed along) or hierarchical (a manager agent plans, delegates and validates). Agents with delegation enabled can ask co-workers for help. **Flows** add event-driven, more deterministic orchestration. Strength: fast to prototype team-of-agents workflows; weakness: less fine-grained control than a graph.\n\n**AutoGen** (Microsoft Research): conversational multi-agent programming. Agents exchange messages, for example an assistant that writes code, a user-proxy that executes it and returns results, and a critic, iterating until a termination condition; group-chat managers choose speakers. Version 0.4 re-architected it as asynchronous and event-driven. In late 2025 Microsoft announced the **Microsoft Agent Framework**, which combines ideas from AutoGen and Semantic Kernel and is positioned as their successor for new projects, with AutoGen and Semantic Kernel moving to maintenance. Say you would check the current status.\n\n**Semantic Kernel**: Microsoft's SDK for C#, Python and Java. A **kernel** holds services and **plugins** (native or prompt functions described for function calling); strong enterprise integration with Azure and .NET. Choose it (or now the Agent Framework) when the organisation is a .NET or Microsoft shop.\n\n**Haystack** (deepset): production-oriented **pipelines** built from typed **components** (retrievers, rankers, generators, routers) with explicit connections, loops and branching, serialisable to YAML, with document stores for many databases. Strengths: clarity, testability, search heritage.\n\n**DSPy** (Stanford): \"programming, not prompting\". Declare **signatures** (inputs and outputs, for example `question -> answer`), compose **modules** (`Predict`, `ChainOfThought`, `ReAct`), define a **metric**, and run an **optimizer** (such as BootstrapFewShot or MIPROv2) that automatically searches for instructions and few-shot examples that maximise the metric on your training examples. Good when you have a measurable task and want prompts tuned systematically, and to re-optimise when you switch models.\n\n**Others you may meet**: the OpenAI Agents SDK, Google's ADK, AWS Strands Agents, Pydantic AI and smolagents. **Choosing LangGraph versus CrewAI versus AutoGen**: LangGraph for explicit, controllable, durable workflows; CrewAI for quick role-based collaboration; AutoGen-style chat for open-ended agent dialogue and research."
   },
   {
    "h": "9. Tracing, evaluation, debugging and deployment",
    "md": "**Tracing** is non-negotiable once a request makes more than two LLM calls. **LangSmith** (from LangChain) and **Langfuse** (open source, self-hostable) record a tree of **runs**: each chain, node, retriever, LLM and tool call with inputs, outputs, latency, token counts, cost, errors and metadata. Many tools also accept OpenTelemetry. Add tags and metadata (user, tenant, feature, prompt version) so you can filter.\n\n**Debugging a wrong answer in a 15-call workflow**\n1. Find the trace for the bad output (search by user, time or tag).\n2. Walk the tree top-down: was the **question** rewritten correctly? Did **retrieval** return the right documents? Did the **prompt** actually contain them (template bugs and truncation are common)? Did the **model** ignore context, or did a **tool** return an error that was swallowed? Did a **router** pick the wrong branch?\n3. Reproduce the failing step in isolation with its exact inputs (playground or unit test).\n4. Fix, then add the case to an evaluation dataset so it cannot silently return.\nFor LangGraph, checkpoints let you inspect the state after each step and replay or fork from any point.\n\n**Evaluation**\n- Build **datasets** of inputs with reference outputs or grading criteria from real traffic and edge cases.\n- Use evaluators: exact checks (valid JSON, correct tool chosen), retrieval metrics, and LLM-as-judge rubrics calibrated against human labels. **RAGAS** offers RAG metrics such as faithfulness, answer relevancy, context precision and context recall.\n- Evaluate agents on **trajectories** too: right tools, right order, number of steps, cost.\n- Run evaluations in CI on every prompt, model or graph change; compare experiments side by side.\n\n**Reliability features**: retries with backoff and fallbacks (`with_retry`, `with_fallbacks`, or node-level retry policies in LangGraph), timeouts, caching, rate limiting, and graceful degradation.\n\n**Deployment**\n- **Self-hosted**: wrap the chain or compiled graph in a FastAPI service (LangServe is legacy; plain FastAPI is common), use a durable checkpointer (Postgres), Redis for caches, streaming endpoints (server-sent events), background workers for long runs, containers on Kubernetes or a serverless container platform.\n- **Managed**: LangChain's hosted deployment for LangGraph (part of the LangSmith platform), or cloud agent runtimes such as Bedrock AgentCore and Vertex AI Agent Engine, which handle scaling, persistence and long-running tasks.\n- Version prompts and graphs, pin library versions (these libraries move fast), and roll out behind feature flags with A/B comparison of quality, latency and cost."
   }
  ],
  "diagram": {
   "title": "A LangGraph agent with human approval in production",
   "nodes": [
    {
     "id": "u",
     "label": "User / chat UI",
     "lane": "user"
    },
    {
     "id": "api",
     "label": "FastAPI + auth",
     "lane": "edge"
    },
    {
     "id": "g",
     "label": "Compiled StateGraph",
     "lane": "app"
    },
    {
     "id": "router",
     "label": "Router node",
     "lane": "app"
    },
    {
     "id": "ret",
     "label": "Retrieve node",
     "lane": "app"
    },
    {
     "id": "tools",
     "label": "Tool node (validated)",
     "lane": "app"
    },
    {
     "id": "hitl",
     "label": "interrupt(): approval",
     "lane": "user"
    },
    {
     "id": "llm",
     "label": "Chat model",
     "lane": "ai"
    },
    {
     "id": "vdb",
     "label": "Vector store",
     "lane": "data"
    },
    {
     "id": "ckpt",
     "label": "Postgres checkpointer",
     "lane": "data"
    },
    {
     "id": "trace",
     "label": "LangSmith / Langfuse",
     "lane": "ops"
    },
    {
     "id": "evals",
     "label": "Eval datasets in CI",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "api",
     "label": "message"
    },
    {
     "from": "api",
     "to": "g",
     "label": "thread_id"
    },
    {
     "from": "g",
     "to": "router"
    },
    {
     "from": "router",
     "to": "ret",
     "label": "needs docs"
    },
    {
     "from": "ret",
     "to": "vdb"
    },
    {
     "from": "router",
     "to": "llm"
    },
    {
     "from": "llm",
     "to": "tools",
     "label": "tool call"
    },
    {
     "from": "tools",
     "to": "hitl",
     "label": "risky action"
    },
    {
     "from": "hitl",
     "to": "g",
     "label": "Command(resume)"
    },
    {
     "from": "g",
     "to": "ckpt",
     "label": "save each step"
    },
    {
     "from": "g",
     "to": "trace"
    },
    {
     "from": "trace",
     "to": "evals",
     "label": "failures"
    }
   ]
  },
  "approach": [
   "Begin with the problem the framework solves (composition, state, persistence, tracing) and when you would not use one, so the interviewer hears judgment before syntax.",
   "Explain the core abstraction precisely: Runnables and the pipe operator for LCEL; state, nodes, edges, conditional edges, reducers and checkpointers for LangGraph.",
   "Write a small, correct example from memory (an LCEL RAG chain or a LangGraph loop with an exit condition) and narrate each line's purpose.",
   "Add production concerns unprompted: loop limits, retries and fallbacks, durable checkpointer, structured output validation, human approval for risky tools, streaming.",
   "For framework comparison questions, compare on control, state and persistence, multi-agent style, ecosystem, maturity and team skills, then recommend based on the use case.",
   "For debugging questions, walk through a trace top-down (rewrite, retrieval, prompt, model, tools, routing) and finish by adding the failure to an evaluation dataset.",
   "Mention version awareness: which releases you used, that APIs moved (for example legacy chains and memory classes), and that you check current docs.",
   "Tie it to a project: the graph you built, why you chose that framework, what broke and how tracing helped."
  ],
  "mistakes": [
   "Describing outdated APIs (old memory classes, deprecated agent constructors, LangServe) as the current recommended approach without acknowledging changes.",
   "Building agent loops with no exit condition, step limit or cost budget.",
   "Using an agent where a fixed chain would do, adding cost and unpredictability.",
   "Forgetting the checkpointer when implementing human-in-the-loop, or putting side effects before interrupt() that repeat on resume.",
   "Not knowing what a reducer does, so message lists get overwritten instead of appended.",
   "Parsing free-form JSON from text instead of using native structured output with validation and retry.",
   "Comparing frameworks by popularity instead of by control, state management, observability and fit.",
   "Having no tracing or evaluation story for a multi-step chain."
  ],
  "checklist": [
   "When to use a framework and when the raw SDK is better",
   "LangChain's package structure, create_agent and middleware at a high level",
   "Chat models, prompt templates, tools and with_structured_output",
   "Chains versus agents and how a model chooses a tool",
   "LCEL, the Runnable interface, RunnableParallel, RunnablePassthrough, RunnableLambda",
   "with_retry, with_fallbacks and caching",
   "MultiQuery, Ensemble, ParentDocument, ContextualCompression and SelfQuery retrievers",
   "LangGraph state, nodes, edges, conditional edges, reducers, START and END",
   "A LangGraph loop with an exit condition written from memory",
   "Checkpointers, thread IDs, streaming modes and recursion limits",
   "Human-in-the-loop with interrupt() and Command(resume=...)",
   "Supervisor–worker, hierarchical, swarm and map-reduce (Send) multi-agent patterns",
   "Short-term versus long-term memory, trimming and summarisation",
   "LlamaIndex, CrewAI, AutoGen and Microsoft Agent Framework, Semantic Kernel, Haystack and DSPy in one line each",
   "Tracing with LangSmith or Langfuse, RAGAS metrics, and deployment options"
  ]
 }
]);
