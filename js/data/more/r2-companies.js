window.COMPANIES = window.COMPANIES || []; window.COMPANIES.push(...
[
{
"name": "Google",
"role": "AI Engineer / ML Engineer (GenAI)",
"src": [
"R2_IGO_GOOGLE",
"R2_IQ_GOOGLE",
"R2_DF_GOOGLE",
"R2_ACED_GOOGLE_INFRA",
"R2_GD_GOOGLE_GENAI",
"R2_PH_GOOGLE_MLE"
],
"rounds": [
"Resume screen, sometimes an online assessment",
"Recruiter call (~30 min), may ask about your latest GenAI project",
"1–2 technical phone screens (45–60 min): coding in a shared Google Doc, no IDE",
"Onsite of 4–6 interviews (MLE often 5): coding, ML/AI depth (RRK), ML or LLM system design, Googleyness/behavioral",
"Hiring committee, then team match; whole process often 8+ weeks"
],
"tips": [
"Practise coding without an IDE and implementing ML pieces (transformer blocks, metrics) in plain Python",
"Expect LLM system design such as an enterprise RAG system, with troubleshooting follow-ups",
"Know agent concepts: context management, tool robustness, long-running state",
"Prepare Googleyness stories: ambiguity, conflict, responsible AI, explaining AI to non-experts",
"Familiarity with Vertex AI, Gemini and ADK helps for GenAI roles",
"Be ready for statistics (CLT, confidence intervals) in role-related knowledge rounds"
]
},
{
"name": "Google DeepMind",
"role": "Research Engineer / Research Scientist",
"src": [
"R2_GD_GDM_RE",
"R2_GD_GDM_RE2",
"R2_IGO_GOOGLE"
],
"rounds": [
"Recruiter call plus a chat with a team lead",
"ML fundamentals and coding (maths-heavy LeetCode-style problems)",
"Two behavioral interviews including a deep dive into your CV and papers",
"Final behavioral/leadership conversation (process reported at around 6 weeks to 3 months)",
"Some teams (e.g. robotics) run 2 coding (LeetCode medium), ML fundamentals and ML system design"
],
"tips": [
"'Why DeepMind?' is asked repeatedly — have a specific, consistent answer",
"Be ready to explain the maths behind core LLM concepts and basics like gradients vs weights, bias/variance",
"Know your papers deeply: contribution, ablations, limitations",
"Some roles mix technical and policy questions"
]
},
{
"name": "Microsoft",
"role": "Applied Scientist / ML Engineer / Solution Architect (AI)",
"src": [
"R2_GH_MS_AS2",
"R2_GD_MS_SAAI",
"R2_PH_MS_MLE",
"R2_PH_MS_MLE2",
"R2_PH_MS_TRANSF",
"R2_PH_MS_LLM"
],
"rounds": [
"Applied Scientist II: screening (paper discussion + coding), DSA round, statistics round, ML depth round, hiring-manager round with a director",
"Solution Architect (AI): hiring-manager call, then a loop of hiring manager, behavioral and coding",
"Onsite questions often mix LLM system design (e.g. RAG assistants, email ranking/summarization) with ML coding (SFT packing, stop-token streaming)"
],
"tips": [
"Know transformer internals cold: QKV, √d scaling, LN vs BN, why multiple heads, ViT patching",
"Statistics matters for Applied Scientist roles: t-test, p-values, CLT, regression assumptions",
"Expect agent design (tools, agent-based recommendations)",
"Prepare to discuss recent LLM advances and production challenges with metrics"
]
},
{
"name": "Amazon / AWS",
"role": "Applied Scientist / ML Engineer / GenAI Engineer",
"src": [
"R2_GH_AMZN_AS2",
"R2_GD_AMZN_AS_LUX",
"R2_IQ_AMZN_AIE",
"R2_IQ_AMZN_AS_L4",
"R2_DF_AMZN_GENAI",
"R2_PH_AMZN"
],
"rounds": [
"Online assessment or phone screen (coding + ML)",
"Hiring-manager screen for some teams",
"Loop of ~4–6 one-hour interviews: coding, ML breadth, ML depth, ML application/system design, and a tech talk for some Applied Scientist roles",
"Bar raiser focused on Leadership Principles; LP questions (10–15 min) appear in every round"
],
"tips": [
"Prepare 6–8 STAR stories with metrics; bar raisers push for what you did beyond your job",
"Know the numbers in your projects: model sizes, VRAM, latency (TTFT), cost",
"Be able to implement attention, KV cache, GQA and sampling in NumPy/PyTorch",
"Expect GRPO/RLHF, LoRA hyperparameters, FSDP/DeepSpeed and Trainium/Inferentia (Neuron SDK) for GenAI roles",
"ML breadth includes classic topics: ROC vs PR, bagging vs boosting, logistic regression convexity"
]
},
{
"name": "Meta",
"role": "ML Engineer",
"src": [
"R2_PH_META_MLE",
"R2_PH_META_MLE2",
"R2_PH_META_MLE3"
],
"rounds": [
"Technical screen: ML coding (MHA forward pass, scaled dot-product attention, K-means) or ML design (real-time QA chatbot with RL rewards, preventing private-code leakage in coding agents)",
"Onsite: ML system design (LLM coding assistant, harmful-content classifier, ads ranking, image generation), attention complexity and efficient variants, behavioral"
],
"tips": [
"Practise writing attention and classic ML algorithms from scratch quickly",
"For design rounds, cover data pipeline, evaluation, latency and safety",
"Behavioral rounds probe ambiguity, feedback and your hardest project"
]
},
{
"name": "Apple",
"role": "ML Engineer (LLM / agentic systems)",
"src": [
"R2_PH_APPLE_MLE",
"R2_PH_APPLE_MLE2",
"R2_PH_APPLE_AGENTIC",
"R2_PH_APPLE_STREAM"
],
"rounds": [
"Onsite agentic-systems design: single vs multi-agent, RAG vs regex, long context, context assembly",
"System design: agents over a continuous stream, ChatGPT-like assistant, grounded voice assistant",
"ML coding/debugging: masked MHA, U-Net shape mismatch, LRU/LFU caches",
"Discussion of evaluation (annotator agreement, LLM vs human judges) and CI/CD for AI services"
],
"tips": [
"Use tiered processing — cheap rules and small models before agents",
"Design for redelivery, idempotency and per-key ordering in streaming systems",
"Treat item and document text as untrusted (prompt injection)",
"Be ready to walk through code you wrote (e.g. an evaluation codebase)"
]
},
{
"name": "Anthropic",
"role": "ML Engineer / Software Engineer (ML systems)",
"src": [
"R2_ACED_ANTH_MLE",
"R2_ACED_ANTH_CO",
"R2_YALE_ANTH",
"R2_PH_ANTH_MLE"
],
"rounds": [
"Recruiter call (~15 min)",
"CodeSignal or a 60–90 min technical screen with multi-level problems for some roles",
"Technical/ML operations round (e.g. improving internal tool code); hiring-manager round",
"Onsite loops: system design (inference batching, serving, distributing large files), coding (LRU with serialization, crawler, stack-sample profiler), project deep dive, culture/values",
"Some ML roles: panel plus a Python coding and debugging round"
],
"tips": [
"Safety comes up in technical rounds too — frame trade-offs with safety in mind",
"Culture-fit rounds probe 3–4 levels deep and are a common failure point; read Anthropic's published safety material",
"Know MCP, LLM gateway patterns, context management and inference batching",
"When using an AI assistant in an exercise, narrate and verify its output"
]
},
{
"name": "Cohere",
"role": "ML Engineer / Staff ML Engineer",
"src": [
"R2_ACED_COHERE_STAFF",
"R2_GD_COHERE",
"R2_TARO_COHERE"
],
"rounds": [
"Recruiter call",
"Hiring-manager conversation about your projects",
"Technical rounds: coding (e.g. top-k sampling decode without PyTorch), ML concepts, LLM system design (distillation, post-training pipeline)",
"Take-home: present a paper chosen from a list; some candidates get a case study a day ahead"
],
"tips": [
"Heavy focus on LLMs throughout",
"Expect product questions such as why pursue an approach when a competitor exists",
"Prepare to present and defend a paper clearly"
]
},
{
"name": "Mistral AI",
"role": "ML Engineer",
"src": [
"R2_PH_MISTRAL",
"PH_TAGGED_A"
],
"rounds": [
"Technical questions on transformer internals and decoding (top-p)",
"Build a small agent or RAG tool with the Mistral API",
"Onsite LLM-systems quick-fire round",
"ML coding such as nearest-centre assignment without materialising an N×K×D tensor"
],
"tips": [
"Expect rapid short questions across LLM systems — breadth matters",
"Vectorise with matrix tricks to save memory"
]
},
{
"name": "Hugging Face",
"role": "ML Engineer",
"src": [
"R2_GD_HF_MLE"
],
"rounds": [
"Take-home focused on creativity and basic ML",
"Recorded video answering questions such as innovative approaches to transformer efficiency",
"Conversation mapping past work to the job description"
],
"tips": [
"Have a genuine 'why Hugging Face' answer (open source, community)",
"Responses can be slow — follow up politely"
]
},
{
"name": "Snowflake",
"role": "ML Engineer",
"src": [
"R2_PH_SNOW_MLE"
],
"rounds": [
"AI-assisted coding: build a rate limiter with an AI assistant, then defend and test it",
"Design: pipeline distilling reusable agent skills; agent memory components"
],
"tips": [
"Be able to explain every line of AI-generated code and test edge cases",
"Know agent memory types and their security risks"
]
},
{
"name": "Scale AI",
"role": "ML Engineer",
"src": [
"R2_PH_SCALE_MLE",
"R2_PH_SCALE_TRANSF"
],
"rounds": [
"Technical screen: transformer block and complexity, multi-head vs single head, masks, decoding strategies, RLHF pipeline, eval plan, efficiency techniques",
"Onsite: post-training methods (SFT, RLHF/DPO, safety, evaluation beyond loss), embedding/classification API, debugging an ML pipeline, adversarial attacks on GPT-2"
],
"tips": [
"Breadth across training efficiency (mixed precision, checkpointing, ZeRO/FSDP) is expected",
"Evaluation rigour (leakage control, significance) is probed"
]
},
{
"name": "Perplexity",
"role": "Software Engineer (AI products)",
"src": [
"R2_GD_PPLX_SWE"
],
"rounds": [
"Recruiter call",
"Online assessment (LeetCode-hard level)",
"60-minute multi-part technical screen",
"Onsite: two coding rounds with 3–4 parts each, system design (improve an existing system to meet requirements), ~1.5 h hiring-manager deep dive"
],
"tips": [
"Speed matters in multi-part coding",
"Experience building LLM applications (tokenizers, state machines, in-memory filesystems) helps",
"Interview content is under NDA"
]
},
{
"name": "Glean",
"role": "ML Engineer",
"src": [
"R2_PH_GLEAN_MLE"
],
"rounds": [
"AI-paired coding: rate-limited Wikipedia crawler",
"Graph/BFS problems (train-route reachability, work-together distance between employees)"
],
"tips": [
"Practise BFS on bipartite graphs",
"Show you can direct and verify an AI pair-programmer"
]
},
{
"name": "Adobe",
"role": "ML Engineer",
"src": [
"R2_PH_ADOBE_MLE"
],
"rounds": [
"Onsite: optimising LLM training and serving (memory vs compute bottlenecks, attention materialisation, MFU vs HFU, GPU profiling)",
"ML fundamentals: attention, K-means, leakage, missing data, losses",
"Design: natural-language Q&A assistant over Adobe Experience Platform data (RAG + authorisation)"
],
"tips": [
"Know roofline analysis and profiling tools",
"Permission-aware RAG is a recurring theme"
]
},
{
"name": "Salesforce",
"role": "ML Engineer",
"src": [
"R2_PH_SF_MLE"
],
"rounds": [
"Reported coding: concurrent site crawler",
"Reported system design: collaborative spreadsheet backend",
"ML/LLM fundamentals"
],
"tips": [
"Practise concurrency (thread pools, asyncio) in Python"
]
},
{
"name": "Oracle",
"role": "Applied Scientist (GenAI) / Software Engineer (AI)",
"src": [
"R2_GD_ORACLE_GENAI_AS",
"R2_GD_ORACLE_SWEAI"
],
"rounds": [
"Applied Scientist (GenAI): coding round (trie, DFS), then a loop of 3 technical + 1 behavioral covering RAG, transformers, RNN vs LSTM, KL divergence, evaluation and system design",
"Software Engineer (AI), India: HackerRank test (AI/LLMs, aptitude, coding), face-to-face coding (string rotation, anagrams, SQL self-join, identical trees), managerial round"
],
"tips": [
"Revise classic DSA and SQL alongside LLM basics"
]
},
{
"name": "ServiceNow",
"role": "GenAI Architect / AI Engineer (campus)",
"src": [
"R2_GD_SNOW_GENAIARCH",
"R2_IQ_SNOW_AIE"
],
"rounds": [
"GenAI Architect: recruiter, hiring manager, peer interview, panel presentation of a customer pitch for an AI capability",
"Campus AI Engineer: 2–3 h online assessment (2 coding problems, hard SQL, MCQs, a prompt-writing task), then on-campus round with prompt engineering, DSA, CS MCQs and SQL"
],
"tips": [
"Prepare metrics for GenAI business impact",
"Expect questions on AI's impact on jobs, training and the organisation",
"Have a project story involving security and privacy"
]
},
{
"name": "Uber",
"role": "ML Engineer",
"src": [
"R2_PH_UBER_MLE"
],
"rounds": [
"Reported ML design: applying ML/LLMs across a support/dispute flow, feed ranking, restaurant recommendations, ETA",
"Reported ML coding: CLIP contrastive loss, multi-head self-attention, linear and logistic regression"
],
"tips": [
"Connect models to marketplace metrics for both riders/eaters and drivers"
]
},
{
"name": "LinkedIn",
"role": "ML Engineer",
"src": [
"R2_PH_LI_MLE",
"R2_PH_LI_TRANSF"
],
"rounds": [
"AI-assisted coding: speed up and INT8-quantise a character-level LM with an AI coding agent",
"ML fundamentals: logistic regression from first principles and debugging it, overfitting/regularisation, weighted sampling",
"Transformer complexity, inference cost reduction, GQA and FlashAttention",
"Experimentation: offline metrics up but online A/B flat"
],
"tips": [
"Keep correctness checks when optimising with an agent",
"Know offline–online metric gaps"
]
},
{
"name": "Atlassian",
"role": "ML Engineer",
"src": [
"R2_PH_ATL_MLE"
],
"rounds": [
"Reported design: Jira+Confluence RAG assistant, internal data-access chatbot, scalable chatbot platform, Jira issue recommendations, ML search",
"Reported ML: bug-to-team classification",
"Coding: moving average over a stream",
"Values-based behavioral interview"
],
"tips": [
"Know Atlassian's values and prepare matching stories"
]
},
{
"name": "PayPal",
"role": "ML Engineer",
"src": [
"R2_PH_PAYPAL_MLE",
"R2_PH_PAYPAL_LLMFRAUD"
],
"rounds": [
"Reported: traditional fraud detection, RL-based spending limits, assessing LLMs vs supervised models for fraud (latency under 100 ms p95, interpretability, adversaries, privacy) with an offline/online evaluation plan"
],
"tips": [
"Propose hybrid architectures: LLMs off the real-time path",
"Talk in dollar-weighted metrics and false declines"
]
},
{
"name": "Walmart Global Tech",
"role": "ML Engineer",
"src": [
"R2_PH_WALMART_MLE",
"R2_PH_WALMART_AGSEARCH"
],
"rounds": [
"Reported design: agentic product search, LLM agent with RAG and tools, item category prediction",
"Coding: first non-repeating character",
"Behavioral: technical conflict"
],
"tips": [
"Separate hard constraints (enforced in code) from preferences",
"Show how you'd prove an agent beats conventional search"
]
},
{
"name": "Goldman Sachs",
"role": "ML Engineer",
"src": [
"R2_PH_GS_MLE"
],
"rounds": [
"Reported: TPR/FPR, sigmoid and activations; complete decision-tree and gradient-descent functions"
],
"tips": [
"Be able to fill in ML algorithm code by hand"
]
},
{
"name": "JPMorgan Chase",
"role": "AI Engineer / VP (ML)",
"src": [
"R2_ACED_JPM_AIE",
"R2_GD_JPM_VP"
],
"rounds": [
"AI Engineer: 45-min phone screen with a senior engineer (how RAG works, effect of context window size), 45-min coding round (merge intervals, left view of a binary tree) with ~15 min behavioral",
"VP: technical screen with two VPs (ML coding and fundamentals), hiring manager the same day on RAG design and LLM fine-tuning"
],
"tips": [
"Basic DSA still matters for AI roles",
"Prepare RAG design and fine-tuning trade-offs"
]
},
{
"name": "American Express",
"role": "AI/ML Engineer",
"src": [
"R2_GD_AMEX_AIML",
"R2_IQ_AMEX_MLE"
],
"rounds": [
"Questions on transformer architecture and code from your own GenAI project",
"~1.5 h onsite on LLM foundations and fine-tuning",
"Scenario: you've exhausted a paid LLM usage limit — how do you mitigate?"
],
"tips": [
"Separate PII masking before sending data to a model from output guardrails",
"Know conversational frameworks (e.g. RASA) if listed on your resume"
]
},
{
"name": "Flipkart",
"role": "Data Scientist 2 / AI Engineer",
"src": [
"R2_LC_FK_DS2",
"R2_LC_FK_AIE"
],
"rounds": [
"DS2: screening with a research director; math-modelling depth (logistic regression, CLIP/BLIP, metrics, imbalance, hard negatives); data-science depth case (EMI credit risk with cold start); 2 h coding (end-to-end fraud detection); hiring-manager rounds",
"AI Engineer: online assessment, hiring manager, AI design, machine coding"
],
"tips": [
"Know multimodal contrastive models (CLIP, BLIP Q-Former) in depth",
"Expect DPO/PPO for foundation-model teams"
]
},
{
"name": "Swiggy",
"role": "Data Scientist 1",
"src": [
"R2_SWIGGY_DS1_BLOG",
"R2_LC_SWIGGY_DS1"
],
"rounds": [
"Four knockout rounds: coding with a DS2 (Python, SQL, pandas), ML depth with a senior DS, problem solving with a business director (e.g. Instamart ETA), hiring manager"
],
"tips": [
"Expect Python internals (decorators, generators) and statistics (CLT, σ/√n, Type I/II)",
"Justify model choices (LightGBM vs neural nets) with trade-offs"
]
},
{
"name": "Zomato",
"role": "ML Engineer / ML Intern",
"src": [
"R2_TARO_ZOMATO_MLE",
"R2_GD_ZOMATO_INTERN"
],
"rounds": [
"ML Engineer: OA (MCQs + end-to-end RAG with LangChain), technical round on resume and deep learning, HLD to improve an existing agentic pipeline, HR",
"Intern: transformer fundamentals and grilling on GitHub projects and resume"
],
"tips": [
"Be ready to justify whether an LLM was necessary",
"Know tokenizer effects, positional encodings and quantisation impact on ASR/TTS"
]
},
{
"name": "Meesho",
"role": "Data Scientist",
"src": [
"R2_LC_MEESHO_DS1",
"R2_GH_MEESHO_DS"
],
"rounds": [
"Round 1: statistics/maths, coding (DSA), DL basics",
"Round 2: ML depth (normalisation, losses, CNNs, regularisation, MLE/MAP, multi-GPU, PEFT/QLoRA)",
"Round 3: project deep dive, ViT, case study (visual search)",
"Other loop: DSA/SQL/stats (1.5 h), ML depth (1 h), breadth + system design + culture"
],
"tips": [
"Breadth across classic ML and deep learning is tested quickly",
"Prepare a full ML system design: deploy, monitor, retrain"
]
},
{
"name": "Ola Krutrim",
"role": "Research Scientist / SDE Intern",
"src": [
"R2_GD_KRUTRIM"
],
"rounds": [
"Research Scientist interviews on previous work with two senior scientists",
"HR: why join, a difficult situation",
"SDE intern: OOP, DSA, the diamond problem, AI projects"
],
"tips": [
"Know your past research in depth"
]
},
{
"name": "Sarvam AI",
"role": "ML Engineer (speech / Indic LLMs)",
"src": [
"R2_TI_SARVAM"
],
"rounds": [
"Candidate reports include a ~2.5 h build task (e.g. a voice activity detector from scratch in PyTorch) and deep dives into speech models such as TTS latent-space design"
],
"tips": [
"Focus on speech and Indic languages",
"Defend design trade-offs; one account reports no DSA round"
]
},
{
"name": "Sprinklr",
"role": "ML Engineer",
"src": [
"R2_GH_SPRINKLR_MLE"
],
"rounds": [
"Project deep dive: which LLM and why, experiments, cost saved",
"Python internals: why Python is slow, C extensions",
"Game design with priority queues",
"Applied GenAI system design: transcripts → training scenarios → evaluating trainee agents",
"Product and leadership round"
],
"tips": [
"Quantify cost and impact of your LLM projects"
]
},
{
"name": "Freshworks",
"role": "Lead ML Engineer",
"src": [
"R2_GD_FRESH_LEAD"
],
"rounds": [
"DSA with a staff ML engineer (e.g. top-k frequent with tie-breaking)",
"Project challenges discussion"
],
"tips": [
"Handle tie-breaking rules explicitly in coding problems"
]
},
{
"name": "Zoho",
"role": "ML Engineer",
"src": [
"R2_GD_ZOHO_MLE"
],
"rounds": [
"Two DSA rounds (must solve several problems) or several short rounds",
"Two face-to-face technical rounds (how transformers work, why ML, a railway-booking design with waitlist logic)",
"HR"
],
"tips": [
"Learn about Zoho's current AI/ML products before the interview"
]
},
{
"name": "InMobi",
"role": "AI/ML Engineer",
"src": [
"R2_GD_INMOBI_AIML"
],
"rounds": [
"Test with 3 DSA problems",
"Two technical rounds (in-depth LLMs and transformers, probability and statistics)",
"Technical head round",
"HR"
],
"tips": [
"Revise probability and statistics alongside transformers"
]
}
]
);
