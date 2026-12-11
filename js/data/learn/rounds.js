// How to approach each interview round: steps, a worked example, dos and don'ts.
window.ROUNDS = [
 {
  "id": "prep-plan",
  "name": "How to prepare: a 2-week, 4-week and 8-week plan",
  "when": "Before you apply, or the day an interview gets scheduled",
  "duration": "2, 4 or 8 weeks at 2–3 hours a day (more on weekends)",
  "what": "Preparation is its own skill. Interviewers for Gen AI roles test five things, and your plan should touch every one of them every week:\n- **Fundamentals**: transformers, attention, tokenization, embeddings, RAG, fine-tuning, evaluation, inference, ML basics.\n- **Coding**: Python fluency, DSA patterns, and small ML/LLM implementations (attention, softmax, a retriever).\n- **Design**: Gen AI system design (RAG, agents, serving) and, for MLE roles, classic ML system design.\n- **Your story**: a crisp intro, 2 projects you can defend line by line, and 8–10 behavioral stories.\n- **Practice under pressure**: timed quizzes, mock interviews spoken out loud.\n\nHow to pick a plan:\n- **8 weeks**: you are switching into Gen AI, a fresher, or targeting product companies and AI labs.\n- **4 weeks**: you already work with LLMs and need to fill gaps and get sharp.\n- **2 weeks**: an interview is already on the calendar. Cover the most-asked topics and your own projects; skip breadth.\n\nEach step below is one week of the 8-week plan; the heading tells you where it falls in the 4-week and 2-week plans. Rule of thumb for every week: **learn the concept → read the interview questions and say the answers out loud → take the quiz → do one mock**.",
  "steps": [
   {
    "h": "Week 1 of 8 · LLM foundations (4-week: week 1 · 2-week: days 1–2)",
    "say": "This week I rebuild the base: tokenization (BPE, why token counts matter for cost), embeddings, self-attention and the √d_k scaling, multi-head attention, positional encodings (RoPE), decoder-only vs encoder models, the KV cache, and sampling (temperature, top-k, top-p). In parallel: ML basics — bias-variance, overfitting, regularization, precision/recall/F1, cross-entropy.\nDaily: 1 hour concepts, 1 hour questions out loud, 20 minutes quiz, and 2 easy DSA problems (arrays, strings, hash maps).",
    "tip": "Everything later (RAG, fine-tuning, inference cost) is explained in terms of these ideas, so interviewers use them as the first filter. Good looks like: you can draw attention on a whiteboard, write the formula, and explain why decode is memory-bandwidth bound. Write a one-page cheat sheet as you go; you will reread it the night before."
   },
   {
    "h": "Week 2 of 8 · Prompting and RAG (4-week: week 1 · 2-week: days 3–5)",
    "say": "I learn prompting patterns (system prompts, few-shot, chain-of-thought, structured output with JSON schemas, tool calling), then RAG end to end: loading and parsing, chunking strategies, embedding models, vector indexes (HNSW, IVF, PQ), hybrid search with BM25, re-ranking, query rewriting, citations, and RAG evaluation (context precision/recall, faithfulness, answer relevance).\nBuild: a small RAG app over 20–50 documents with a 30-question eval set. DSA: two pointers and sliding window.",
    "tip": "RAG is the single most-asked Gen AI topic at services firms and product companies alike. Building it yourself gives you real numbers to quote (\"hybrid search raised recall@5 from [X] to [Y] on my eval set\"), which is far stronger than reciting definitions."
   },
   {
    "h": "Week 3 of 8 · Agents, tools and frameworks (4-week: week 2 · 2-week: day 6)",
    "say": "I cover tool/function calling, the ReAct loop, planning, memory, multi-agent patterns, LangGraph (state, nodes, edges, checkpointers, human-in-the-loop), MCP (servers, tools, resources, transports), and when NOT to use an agent (a fixed workflow is often enough).\nBuild: add one tool-calling agent to my RAG app. DSA: stacks, queues, heaps.",
    "tip": "Interviewers now probe agent failure modes: infinite loops, wrong tool choice, prompt injection through tool output, cost blow-ups. Good looks like: you volunteer step limits, timeouts, tool-argument validation, and tracing before being asked."
   },
   {
    "h": "Week 4 of 8 · Fine-tuning, evaluation, safety (4-week: week 2 · 2-week: day 7)",
    "say": "I learn when to fine-tune vs prompt vs RAG, full fine-tuning vs LoRA/QLoRA, instruction tuning, RLHF vs DPO, catastrophic forgetting; evaluation (offline sets, LLM-as-judge and its biases, human agreement, online metrics); hallucination mitigation; safety (prompt injection, jailbreaks, PII, OWASP Top 10 for LLM applications, guardrails).\nBuild: an LLM-as-judge eval for my RAG app and check it against 30 of my own labels.",
    "tip": "\"How do you know it works?\" is the question that separates juniors from seniors. If every answer you give ends with how you would measure it, you will stand out in every round."
   },
   {
    "h": "Week 5 of 8 · Inference, LLMOps and cost (4-week: week 3 · 2-week: day 8)",
    "say": "I cover prefill vs decode, TTFT and inter-token latency, batching (continuous batching), PagedAttention and vLLM, quantization (INT8, INT4, AWQ, GPTQ, FP8), speculative decoding, caching (prompt/prefix caching, semantic caching), model routing, cost estimation per request, tracing and monitoring (Langfuse, LangSmith, OpenTelemetry), CI evals and prompt versioning.\nDSA: binary search, BFS/DFS on graphs and trees.",
    "tip": "Practice one back-of-envelope estimate per day out loud: \"10,000 queries a day × 3,000 input tokens × price per million tokens = …\". Interviewers love candidates who can turn design choices into latency and money."
   },
   {
    "h": "Week 6 of 8 · System design (4-week: week 3 · 2-week: days 9–10)",
    "say": "I learn a fixed framework — clarify, metrics, estimate, high-level diagram, deep dives, evaluation, safety, scale and cost, wrap-up — and run it on 6 cases: enterprise RAG assistant, customer-support agent, document extraction pipeline, code assistant, LLM gateway for a company, and (for MLE roles) a recommender or search ranking system.\nEach case: 45 minutes, timed, spoken aloud, diagram drawn.",
    "tip": "System design is where mid and senior candidates are levelled. Reading designs is not enough; you must practice talking while drawing. Record yourself once and listen back: most people discover they skip requirements and metrics."
   },
   {
    "h": "Week 7 of 8 · Your story: projects and behavioral (4-week: week 4 · 2-week: days 11–12)",
    "say": "I write my 60-second intro, prepare 2 projects for a 30-minute deep dive (architecture drawing, every number, 3 decisions with alternatives, what failed, what I'd change), and write 8–10 STAR stories: conflict, failure, ownership, tight deadline, ambiguity, influencing without authority, customer focus, learning fast, disagreeing with a manager. For Amazon, I map stories to the Leadership Principles.\nI also prepare salary research and my questions for each interviewer.",
    "tip": "Many candidates who know the theory get rejected in the project round because they can't explain their own decisions. Interviewers pick any line on the resume — if a line is there, you must be able to talk about it for 5 minutes."
   },
   {
    "h": "Week 8 of 8 · Mocks and company-specific prep (4-week: week 4 · 2-week: days 13–14)",
    "say": "I do at least 4 full mocks (concepts, coding, system design, behavioral) with a friend or the app's mock interview, read the company guide for each target company, revise weak topics from my quiz history, and redo the questions I flagged.",
    "tip": "Company research changes what you emphasise: services firms often ask Azure/AWS services, client handling and RAG basics; product companies weight DSA and design; AI labs weight ML coding and research depth. Fix the weakest area first — it costs you more than polishing a strong one."
   },
   {
    "h": "The last 48 hours (all plans)",
    "say": "I stop learning new topics. I reread my cheat sheet, rehearse my intro and two project pitches out loud, review my STAR stories, test my camera, mic and internet, keep a notepad and water ready, and sleep properly.",
    "tip": "Cramming new material the night before lowers performance more than it helps. Confidence comes from rehearsing what you already know until it comes out smoothly."
   }
  ],
  "example": {
   "q": "I have a Gen AI Engineer interview at a services company in 14 days and I work full-time. What exactly should I do?",
   "walkthrough": "A strong candidate treats the 14 days as a project with a clear scope.\n\n**Day 0 (30 minutes): find out the process.** Ask the recruiter how many rounds there are and what each covers. Read the company guide in this app. Suppose the answer is: online test, two technical rounds, a managerial round and HR.\n\n**Days 1–2: foundations.** Two hours each evening on transformers, attention, tokenization, embeddings, sampling parameters, and ML basics. For each topic, read the concept, then say three interview answers out loud, then take a 10-question quiz. Note every miss in a \"weak list\".\n\n**Days 3–5: RAG, the topic most likely to come up.** Chunking, embeddings, vector search, hybrid search, re-ranking, evaluation with faithfulness and context recall. On the weekend, build a tiny RAG app over a few PDFs so you can say \"when I tried 300-token chunks vs 800-token chunks, I saw …\".\n\n**Day 6: agents and LangGraph.** Tool calling, ReAct, state, human-in-the-loop, MCP basics, and when a fixed workflow beats an agent.\n\n**Day 7: fine-tuning, evaluation and safety.** LoRA/QLoRA, when to fine-tune vs RAG, LLM-as-judge, hallucination mitigation, prompt injection.\n\n**Day 8: inference and cloud.** vLLM, quantization, caching, latency vs cost, and the Azure OpenAI / AWS Bedrock services the job description mentions.\n\n**Days 9–10: system design.** Practice \"design a RAG chatbot over company documents\" and \"design a document-summarisation pipeline\" with the framework from the system design round, out loud, 45 minutes each.\n\n**Days 11–12: your story.** Write and rehearse your intro. Prepare your main project for a 20-minute grilling: draw its architecture, list every number, prepare three decisions and why. Write six STAR stories, including one about a client or scope change because services firms ask about it.\n\n**Days 13–14: mocks.** One concepts mock, one coding mock (Python: string and dictionary problems, file parsing, a decorator), one managerial mock. Revisit the weak list.\n\n**Throughout:** 30 minutes of Python coding every day, because the online test is a hard filter. By interview day the candidate has a cheat sheet, a working project with numbers, a rehearsed story, and has spoken every likely answer out loud at least once."
  },
  "dos": [
   "Find out the exact rounds from the recruiter before you plan",
   "Say answers out loud; reading is not the same as answering",
   "Build one small project during prep so you have real numbers to quote",
   "Keep a weak-topics list from quizzes and mocks and revisit it every few days",
   "Do at least one timed mock for every round type you will face",
   "Code a little every day instead of cramming DSA in one weekend",
   "Write a one-page cheat sheet and reread it before each interview"
  ],
  "donts": [
   "Don't spend the whole plan on theory and skip coding and mocks",
   "Don't try to learn every framework; know one stack deeply",
   "Don't memorise answers word for word; learn the structure and the why",
   "Don't ignore behavioral prep; it decides close calls",
   "Don't learn new topics the night before",
   "Don't put anything on your resume you can't defend for 5 minutes"
  ]
 },
 {
  "id": "recruiter-screen",
  "name": "Recruiter / HR screen",
  "when": "First call after you apply or are referred; before any technical round. A final HR round near the offer stage covers similar ground.",
  "duration": "15–30 minutes, phone or video",
  "what": "The recruiter is usually not technical. They check you against a short list from the hiring manager and decide whether to spend the team's time on you:\n- **Fit on paper**: does your experience match the role, level and must-have skills in the job description?\n- **Communication**: can you explain your work clearly and briefly?\n- **Motivation**: why this company and role, and why now?\n- **Logistics**: location or remote, work authorization or visa, notice period, availability for interviews.\n- **Compensation**: whether your expectations fit the budget.\nTheir notes go to the hiring manager, often close to word for word, so a clear intro with numbers travels with you.",
  "steps": [
   {
    "h": "Open with a 60-second intro",
    "say": "\"I'm a Generative AI engineer with [N] years of experience. At [company] I build LLM applications — most recently a RAG assistant over [domain] documents used by [N] people, which cut [task] time by [X]%. Before that I worked on [Python/ML/backend]. I'm now looking for a role where I can own Gen AI features end to end in production, which is why this role caught my eye.\"",
    "tip": "Use **present → past → future**. Keep one concrete result with a number. Stop at about a minute; the recruiter will ask for more if they want it."
   },
   {
    "h": "Ask about the role and the process",
    "say": "\"Could you tell me a bit about the team and what they're working on? And what does the interview process look like from here?\"",
    "tip": "You learn the rounds so you can prepare for them, and you show genuine interest. Write down every round and who it's with."
   },
   {
    "h": "Map your experience to the job description",
    "say": "\"The description mentions RAG, evaluation and Azure. In my current role I built the retrieval pipeline on Azure AI Search, set up an evaluation set of [N] questions, and run it in CI before every release.\"",
    "tip": "Recruiters screen against keywords. Use the job description's own words for skills you genuinely have. Never claim a skill you can't discuss in the technical round — it will be checked."
   },
   {
    "h": "Answer 'Why are you looking?' and 'Why us?' positively",
    "say": "\"I've learned a lot taking LLM features from prototype to production, and I want to work on [their product area] at larger scale. What I've read about [specific product or engineering blog post] is close to what I want to do next.\"",
    "tip": "Look forward, not back. Never criticise your current employer. One specific detail about the company beats general praise."
   },
   {
    "h": "Handle salary expectations",
    "say": "\"I'd like to understand the scope and level first. Could you share the budgeted range for this role?\"\nIf pressed: \"Based on my research for this level and location, I'm looking at [range], and I'm flexible on how the package is structured for the right role.\"\nIf asked for current salary (common in India): \"My current CTC is [X]. My expectation is based on the scope of this role and market rates, rather than a fixed hike on my current pay.\"",
    "tip": "Whoever names a number first anchors the conversation, so try to get their range. Give a range whose bottom is a number you'd be happy with. In some places, such as several US states, employers are not allowed to ask about salary history."
   },
   {
    "h": "Be straight about logistics",
    "say": "\"My notice period is [60] days, and I can check whether an early release is possible. I'm based in [city] and open to [hybrid/relocation]. I [do / don't] need visa sponsorship.\"",
    "tip": "Mismatches found late waste everyone's time and can kill an offer. Being honest early builds trust."
   },
   {
    "h": "Close with next steps",
    "say": "\"Is there anything in my background you'd like me to clarify for the hiring manager? And what's the timeline for the next step?\"",
    "tip": "This gives you a chance to fix a concern on the spot, and you leave knowing when to follow up. Send a two-line thank-you email if you have the recruiter's address."
   }
  ],
  "example": {
   "q": "Tell me about yourself. Also, what are your salary expectations?",
   "walkthrough": "**Candidate:** \"Sure. I'm a Generative AI engineer with three years of experience. For the last two years at a mid-size IT services company I've been building LLM applications for enterprise clients. The main one is a document question-answering assistant for an insurance client: about 40,000 policy documents, used by around 300 claims staff. I built the ingestion pipeline, the hybrid retrieval with re-ranking, and the evaluation setup, and it brought average lookup time down from several minutes to under a minute in the pilot. Before that I did Python backend and classic ML work. I'm looking for a role where I can own Gen AI features in a product, which is why this position interested me.\"\n\n*Why it works: present, past, future in about 60 seconds; specific numbers; ends with motivation tied to this role.*\n\n**Recruiter:** \"Great. And salary expectations?\"\n\n**Candidate:** \"I'd like to understand the level and the full scope first. Could you share the range you've budgeted for this role?\"\n\n**Recruiter:** \"We'd rather hear your expectation first.\"\n\n**Candidate:** \"Understood. From what I've seen for Gen AI engineers at this level in this city, I'm looking at roughly [A] to [B] fixed. I'm flexible on the structure — fixed versus variable, joining bonus — for the right role.\"\n\n*Why it works: polite deflection once, then a researched range rather than a percentage hike. The bottom of the range is a number the candidate would accept.*\n\n**Recruiter:** \"What's your current CTC and notice period?\"\n\n**Candidate:** \"My current CTC is [X]. My notice period is 60 days; I can ask about an early release, and I'm open to a notice buyout if that helps your timeline.\"\n\n**Recruiter:** \"That works. Next is a technical round with the team lead.\"\n\n**Candidate:** \"Great. What will that round focus on — fundamentals, coding, or my projects? And is there anything in my background you'd like me to expand on for the hiring manager?\"\n\n*The candidate leaves with the next round's format, has offered a fix for the one logistics risk (notice period), and has stated expectations without getting stuck on current salary.*"
  },
  "dos": [
   "Rehearse a 60-second intro with one number in it",
   "Have the job description open and use its words for skills you really have",
   "Ask for the interview process and write down every round",
   "Research the salary range for the level and city before the call",
   "Be honest about notice period, location and visa needs",
   "Ask what to expect in the next round"
  ],
  "donts": [
   "Don't ramble through your whole career chronologically",
   "Don't criticise your current or past employer",
   "Don't name a number below what you'd accept, or a hike percentage as your only reason",
   "Don't claim skills the technical round will expose",
   "Don't take the call somewhere noisy or with a bad connection",
   "Don't treat it as a formality; recruiters do reject"
  ]
 },
 {
  "id": "online-assessment",
  "name": "Online assessment (MCQ + coding)",
  "when": "Early filter, right after applying or after the recruiter screen. Very common at services firms, campus and walk-in drives, and for junior roles at product companies.",
  "duration": "60–120 minutes, proctored, on platforms such as HackerRank, HackerEarth, Codility, CodeSignal or Mercer Mettl",
  "what": "An automated, timed test with a cut-off score. Typical sections:\n- **MCQs**: Python, ML/DL basics, NLP and LLM concepts, SQL, sometimes aptitude and logical reasoning.\n- **Coding**: 1–3 problems scored on hidden test cases, usually easy to medium (arrays, strings, hash maps, sorting, two pointers, simple graphs or DP).\n- **SQL**: joins, group by, window functions.\n- **Gen AI tasks** (growing): complete a notebook — e.g. build a small RAG pipeline, write a prompt that returns valid JSON, or fix a broken data-processing function.\nNobody sees your reasoning; only the score counts. Speed, accuracy and handling edge cases matter most.",
  "steps": [
   {
    "h": "Read the rules before the timer matters",
    "say": "\"Before I start, I check: is there negative marking? Can I go back to earlier sections? Which language versions are allowed? Is the webcam on, and is tab-switching flagged?\"",
    "tip": "Negative marking changes your MCQ strategy (skip pure guesses). Some platforms lock sections once you leave them. Proctoring flags for tab switches are real; keep only the test window open."
   },
   {
    "h": "Scan everything and budget time",
    "say": "\"I look at all sections first. With 90 minutes, 20 MCQs and 2 coding problems, I give MCQs about 20 minutes and split the rest between the coding problems, easiest first.\"",
    "tip": "Points are usually equal across problems of a section, so secure the easy points first. Keep 5 minutes at the end to check that everything is submitted."
   },
   {
    "h": "Do MCQs in two passes",
    "say": "\"First pass: answer what I know in under a minute each and flag the rest. Second pass: work the flagged ones by elimination.\"",
    "tip": "Most MCQs test one fact or one trace of code. For Python output questions, check mutability, default arguments, integer division and scope — the usual traps."
   },
   {
    "h": "Read coding constraints and pick the algorithm from them",
    "say": "\"n goes up to 10^5, so O(n²) is too slow; I need O(n log n) or O(n). The values fit in 64-bit integers. The output must be sorted by id when scores tie.\"",
    "tip": "Constraints tell you the intended complexity: n ≤ 20 allows exponential, n ≤ 10^3 allows O(n²), n ≤ 10^5 to 10^6 needs O(n log n) or O(n)."
   },
   {
    "h": "Get partial credit, then optimise",
    "say": "\"If I can't see the optimal solution in a few minutes, I submit the brute force first to pass the small test cases, then improve it.\"",
    "tip": "Hidden tests are usually graded per case, so a correct brute force earns real points. A perfect idea that isn't submitted earns nothing."
   },
   {
    "h": "Test edge cases yourself",
    "say": "\"Before submitting, I run custom input: empty input, a single element, duplicates, all-equal values, negative numbers, and the maximum size.\"",
    "tip": "Most lost points in assessments come from edge cases and input parsing, not from the main algorithm. Read the input format twice."
   },
   {
    "h": "For Gen AI notebook tasks, finish end to end first",
    "say": "\"I get the simplest pipeline working — load, chunk, embed, retrieve, generate — and print one answer. Then I improve chunking or the prompt, and add a short comment explaining my choices.\"",
    "tip": "An auto-grader or reviewer can only score what runs. Comments explaining choices help when a human reviews the submission later."
   }
  ],
  "example": {
   "q": "Given a list of (doc_id, score) pairs and an integer k, return the ids of the k highest-scoring documents, highest first, breaking ties by smaller doc_id. n can be up to 10^5.",
   "walkthrough": "**Read the constraints.** n up to 10^5 means sorting (O(n log n)) is fine; a heap gives O(n log k), which is better when k is small. Ties by smaller id is the trap.\n\n**Plan.** Sort by a key of (−score, doc_id): negative score puts higher scores first, and doc_id breaks ties in ascending order. Then take the first k.\n\n```python\ndef top_k(pairs, k):\n    if k <= 0:\n        return []\n    ranked = sorted(pairs, key=lambda p: (-p[1], p[0]))\n    return [doc_id for doc_id, _ in ranked[:k]]\n```\n\n**Heap version** for very large n with small k:\n\n```python\nimport heapq\ndef top_k_heap(pairs, k):\n    if k <= 0:\n        return []\n    best = heapq.nsmallest(k, pairs, key=lambda p: (-p[1], p[0]))\n    return [doc_id for doc_id, _ in best]\n```\n\n`heapq.nsmallest` with the same key returns the k \"smallest\" by (−score, id), which are the highest scores with smaller ids first, in O(n log k).\n\n**Edge cases tested with custom input:**\n- k = 0 → `[]`.\n- k larger than n → all ids, correctly ordered (slicing handles it).\n- Ties: `[(3, 0.9), (1, 0.9), (2, 0.5)]`, k = 2 → `[1, 3]`.\n- Empty list → `[]`.\n- Negative scores → still sorted correctly.\n\n**Submit**, then check the second problem. In the MCQ section the candidate had flagged a question on what `def f(x, acc=[])` does across calls — on the second pass they recognise the mutable default argument trap (the list is shared across calls) and answer correctly.\n\n**Why this is a strong attempt:** the candidate chose the algorithm from the constraints, handled the tie rule explicitly in the sort key rather than hoping the sort is stable in the right direction, tested edge cases before submitting, and kept time for the other sections instead of polishing one problem."
  },
  "dos": [
   "Practise on the same platform style beforehand (timed, hidden tests)",
   "Read the input/output format and constraints twice",
   "Secure easy points first and keep 5 minutes to verify submissions",
   "Submit a working brute force before chasing the optimal solution",
   "Test empty, single, duplicate and maximum-size inputs",
   "Brush up SQL joins, GROUP BY and window functions"
  ],
  "donts": [
   "Don't switch tabs or use other devices on a proctored test",
   "Don't guess blindly when there is negative marking",
   "Don't spend half the test on one hard problem",
   "Don't leave a Gen AI notebook task half-built and not runnable",
   "Don't ignore aptitude sections if they are part of the cut-off",
   "Don't hard-code outputs for visible test cases"
  ]
 },
 {
  "id": "concepts-round",
  "name": "Concept / fundamentals technical round",
  "when": "Usually the first technical round (the 'technical phone screen' at product companies; Technical 1 at services firms)",
  "duration": "45–60 minutes, video call, mostly verbal with occasional whiteboard or formula",
  "what": "The interviewer checks how deep your understanding goes, not whether you have memorised definitions. A typical round moves through: transformer and attention basics → tokenization and embeddings → RAG (chunking, retrieval, re-ranking, evaluation) → fine-tuning (LoRA, when to fine-tune) → hallucination and evaluation → inference and cost → some ML fundamentals and Python.\nThey keep asking \"why?\" and \"what if?\" until they find the edge of your knowledge. They are assessing:\n- Correctness and precision of language.\n- Whether you know **trade-offs** and **when not** to use something.\n- Whether you can connect theory to production experience.\n- How you behave at the edge of what you know.",
  "steps": [
   {
    "h": "Confirm what is being asked",
    "say": "\"Just to check — do you want the intuition, or should I go into the math as well?\"",
    "tip": "Use this only for broad questions; for narrow ones, just answer. It stops you giving a 5-minute answer to a 1-minute question."
   },
   {
    "h": "Lead with a one-sentence answer",
    "say": "\"LoRA freezes the pretrained weights and learns a low-rank update, W + BA, so you train a tiny fraction of the parameters.\"",
    "tip": "The interviewer may stop you after this sentence and move on — that's a good sign. Answers that start with background and reach the point at minute three lose the room."
   },
   {
    "h": "Then explain how it works",
    "say": "\"For a d×d weight, B is d×r and A is r×d with r much smaller than d, like 8 or 16. B starts at zero so training starts from the original model. At inference you can merge BA into W, so there's no extra latency.\"",
    "tip": "Mechanism is what separates understanding from vocabulary. Include one formula or shape if it helps."
   },
   {
    "h": "State the trade-off and when you would not use it",
    "say": "\"It's far cheaper in memory than full fine-tuning and you can keep one adapter per task. But for large distribution shifts or teaching lots of new knowledge, full fine-tuning or continued pretraining can do better, and for facts that change often I'd use RAG instead of any fine-tuning.\"",
    "tip": "Interviewers at every level listen for \"it depends on X, and here's how I'd decide\". This is the strongest signal of seniority in a concepts round."
   },
   {
    "h": "Ground it in an example or a number",
    "say": "\"In my project we used QLoRA on a 7B model on a single 24 GB GPU for a classification-style extraction task, and it matched our prompted baseline on accuracy at a fraction of the per-request cost.\"",
    "tip": "Only quote what you actually did or can defend. If you have no production example, use a clear hypothetical: \"If I had to classify support tickets…\"."
   },
   {
    "h": "Handle 'I don't know' honestly",
    "say": "\"I haven't worked with that directly. Reasoning from what I know: … I'd verify by …\"",
    "tip": "Bluffing is easy to detect and is a common reason for rejection. Reasoning aloud from first principles often earns most of the credit."
   },
   {
    "h": "Welcome the follow-up",
    "say": "\"Happy to go deeper into how you choose the rank, or how QLoRA's 4-bit quantization fits in.\"",
    "tip": "Offering a direction lets you steer toward your strengths. Don't keep talking after a complete answer; pause and let them choose."
   }
  ],
  "example": {
   "q": "Explain how self-attention works. Why do we divide by √d_k?",
   "walkthrough": "**One-line answer first.** \"Self-attention lets each token build its representation as a weighted mix of all tokens in the sequence, where the weights come from how well its query matches each token's key.\"\n\n**Mechanism.** \"Each token embedding x is projected into three vectors with learned matrices: query q = xW_Q, key k = xW_K, value v = xW_V. For the whole sequence, Q, K and V are T×d_k matrices. The output is\n\n`Attention(Q, K, V) = softmax(QKᵀ / √d_k) V`\n\nQKᵀ is a T×T matrix of similarity scores. Softmax over each row turns scores into weights that sum to 1, and multiplying by V gives each token a weighted average of values. In a decoder we add a causal mask, setting scores for future positions to minus infinity before the softmax, so a token can't look ahead.\"\n\n**Why √d_k.** \"If the components of q and k are roughly independent with mean 0 and variance 1, their dot product has variance d_k. With d_k = 128 the scores would have a standard deviation around 11, so the softmax becomes nearly one-hot and its gradients become tiny, which slows training. Dividing by √d_k brings the variance back to about 1.\"\n\n**Multi-head.** \"In practice we split the model dimension into h heads, each with its own projections, so different heads can attend to different relationships; we concatenate the heads and project back.\"\n\n**Trade-off and production link.** \"The cost is O(T²) in sequence length for the score matrix, which is why long context is expensive. In inference we cache K and V for past tokens — the KV cache — so decode only computes the new token's query against the cache. That cache dominates memory at long context, which is why grouped-query attention, where several query heads share one K/V head, is used in models like Llama 3.\"\n\n**Follow-up handled.** Interviewer: \"What happens if you remove the scaling?\" Candidate: \"Training still works at small d_k but becomes unstable or slower at large d_k because of the saturated softmax. Some architectures use other normalisations, such as normalising Q and K, but the scaling is the standard fix.\"\n\n*Why it is strong: answer first, then the formula, the reason with a number, a production consequence (KV cache, GQA), and a calm follow-up.*"
  },
  "dos": [
   "Answer in layers: one line, mechanism, trade-off, example",
   "Use precise terms (prefill vs decode, recall@k vs precision)",
   "Write a formula or shape when it clarifies",
   "Say when you would not use a technique",
   "Connect concepts to cost, latency or quality in production",
   "Admit gaps and reason from first principles"
  ],
  "donts": [
   "Don't recite textbook definitions without the why",
   "Don't bluff about papers or tools you haven't used",
   "Don't give 5-minute monologues; pause and let them steer",
   "Don't confuse similar terms (fine-tuning vs RAG, embeddings vs tokens)",
   "Don't name-drop frameworks instead of explaining the idea",
   "Don't get defensive when corrected; engage with the correction"
  ]
 },
 {
  "id": "dsa-coding",
  "name": "DSA coding round",
  "when": "Product companies and big tech (often 1–3 rounds, including the phone screen); some services firms include one round",
  "duration": "45–60 minutes in a shared editor (CoderPad, HackerRank, CodeSignal, a Google Doc); sometimes you can't run the code",
  "what": "The interviewer grades your **process** as much as the final code:\n- **Problem solving**: do you clarify, find a working approach, then improve it?\n- **Communication**: can they follow your thinking without asking?\n- **Coding**: clean, correct, idiomatic code with sensible names.\n- **Verification**: do you test your own code and find your bugs?\n- **Complexity**: can you state and justify time and space?\nCommon patterns: hash maps, two pointers, sliding window, stacks, heaps, binary search, BFS/DFS, trees, intervals, topological sort, dynamic programming. For Gen AI roles, problems sometimes wear an AI costume (top-k documents, deduplicate chunks, LRU cache for embeddings) but test the same patterns.",
  "steps": [
   {
    "h": "Restate and clarify",
    "say": "\"So I'm given a string and need the length of the longest substring with no repeated characters. Is it ASCII or any Unicode? Can it be empty? Do you want the length or the substring itself?\"",
    "tip": "Restating catches misunderstandings in the first minute instead of minute 30. Asking about edge cases shows maturity; don't ask ten questions, ask the ones that change the solution."
   },
   {
    "h": "Work an example by hand",
    "say": "\"Let me take 'abcabcbb'. Starting at a: a, ab, abc, then a repeats… the answer is 3.\"",
    "tip": "A worked example often reveals the pattern and gives you a test case for later."
   },
   {
    "h": "State a brute force and its complexity",
    "say": "\"Brute force: check every substring for duplicates — that's O(n³), or O(n²) with a set. It works but won't scale.\"",
    "tip": "This proves you can solve it at all and gives a baseline to improve. Don't code it unless the interviewer asks or you're stuck."
   },
   {
    "h": "Find the bottleneck and optimise",
    "say": "\"The waste is restarting from scratch each time. If I keep a window with no repeats and remember the last index of each character, I can slide the left edge forward in one jump. That's a sliding window, O(n).\"",
    "tip": "Name the pattern out loud. If you're stuck, ask yourself: would sorting help? A hash map? Two pointers? A heap for top-k? BFS for shortest path?"
   },
   {
    "h": "Agree the approach before coding",
    "say": "\"I'll use a dictionary of last-seen indices and a left pointer. Does that sound good before I code it?\"",
    "tip": "Interviewers will often hint here if you're heading the wrong way. It also avoids rewriting code."
   },
   {
    "h": "Code cleanly while narrating",
    "say": "\"I'll loop with right over the string. If the character was seen inside the current window, I move left past it…\"",
    "tip": "Use clear names, small helper functions, and no clever one-liners. Narrate the intent, not every keystroke."
   },
   {
    "h": "Test and dry-run",
    "say": "\"Let me trace 'abba': at the second b, left jumps to 2; at the last a, its last index 0 is outside the window, so left stays. Answer 2. Also empty string → 0.\"",
    "tip": "Finding your own bug is a positive signal; the interviewer finding it is a negative one. Always trace at least one tricky case."
   },
   {
    "h": "State complexity and discuss follow-ups",
    "say": "\"Time O(n), space O(min(n, alphabet size)). If this were a stream, I'd keep the same window state; if the alphabet were small and fixed, an array instead of a dict would be faster.\"",
    "tip": "Leave a few minutes for this. Follow-ups test whether you understand the solution rather than having memorised it."
   }
  ],
  "example": {
   "q": "Given a string s, find the length of the longest substring without repeating characters.",
   "walkthrough": "**Clarify.** The candidate asks whether s can be empty (yes) and whether they need the length or the substring (length). They restate: \"longest contiguous window where every character is distinct.\"\n\n**Example.** \"For 'pwwkew': p, pw, then w repeats; the window becomes 'w', then 'wk', 'wke', and at the next 'w' it shrinks to 'kew'. Answer 3.\"\n\n**Brute force.** \"Check all O(n²) substrings with a set: O(n²) to O(n³). Too slow for long inputs.\"\n\n**Optimise.** \"Keep a window [left, right] with no repeats and a dictionary of each character's last index. When s[right] was last seen at or after left, move left to that index + 1. Each index moves forward at most once: O(n).\"\n\nThe interviewer agrees, and the candidate codes:\n\n```python\ndef length_of_longest_substring(s: str) -> int:\n    last_seen = {}\n    left = 0\n    best = 0\n    for right, ch in enumerate(s):\n        if ch in last_seen and last_seen[ch] >= left:\n            left = last_seen[ch] + 1\n        last_seen[ch] = right\n        best = max(best, right - left + 1)\n    return best\n```\n\n**Test out loud.**\n- \"pwwkew\": left jumps to 2 at the second w; window 'kew' at the end gives 3. ✓\n- \"abba\": at index 2 ('b'), left = 2. At index 3 ('a'), last_seen['a'] = 0 < left, so left stays 2; window 'ba' = 2. ✓ — \"This is why I check `>= left`: without it, left would jump backwards to 1.\"\n- \"\" → loop doesn't run, returns 0. ✓\n- \"aaaa\" → 1. ✓\n\n**Complexity.** \"O(n) time; space O(k) where k is the number of distinct characters.\"\n\n**Follow-up:** \"What if at most two distinct characters are allowed?\" The candidate adapts: \"Same sliding window, but keep counts per character and shrink from the left while the map has more than two keys.\"\n\n*Why it's strong: clarified, worked an example, named the brute force, named the pattern, explained the subtle `>= left` condition with a test that proves it, and adapted to a follow-up.*"
  },
  "dos": [
   "Restate the problem and confirm edge cases first",
   "Talk through brute force before optimising",
   "Name the pattern you're using (sliding window, heap, BFS…)",
   "Get agreement on the approach before writing code",
   "Trace your code on a tricky case and fix your own bugs",
   "State time and space complexity without being asked",
   "Practise in a plain editor without autocomplete"
  ],
  "donts": [
   "Don't start coding in silence the moment the problem appears",
   "Don't memorise solutions; interviewers change one detail",
   "Don't ignore hints — they are the interviewer helping you",
   "Don't use single-letter names everywhere",
   "Don't say 'done' without testing",
   "Don't panic if stuck; say what you're trying and why"
  ]
 },
 {
  "id": "ml-coding",
  "name": "ML / LLM coding round (implement attention etc.)",
  "when": "ML and LLM engineer, research engineer and applied scientist loops at product companies and AI labs; increasingly part of Gen AI engineer loops",
  "duration": "45–75 minutes, shared editor or notebook; NumPy or PyTorch usually allowed, high-level layers sometimes not",
  "what": "Can you turn math into correct, efficient code? Typical tasks:\n- Scaled dot-product and multi-head attention (with causal mask), softmax, layer norm, cross-entropy.\n- Top-k / top-p sampling, greedy and beam search, a simple KV cache.\n- A BPE tokenizer training loop, cosine-similarity search, a tiny retriever, BM25.\n- Logistic regression or a small MLP with gradient descent, k-means, k-NN, metrics such as AUC or nDCG.\n- A LoRA linear layer, a training loop with evaluation, debugging a broken training script.\nInterviewers check **tensor shapes**, **numerical stability**, **vectorisation**, **correctness tests**, and whether you know the variants and their costs.",
  "steps": [
   {
    "h": "Clarify the interface and shapes",
    "say": "\"Input x is (batch, seq_len, d_model). I return the same shape. Should I support a padding mask as well as the causal mask? Can I use torch.nn.Linear?\"",
    "tip": "Most bugs in this round are shape bugs. Agreeing the shapes first gives you a contract to check every line against."
   },
   {
    "h": "Write the math as a comment first",
    "say": "\"`# out = softmax(Q Kᵀ / sqrt(d_k) + mask) V`, then concatenate heads and project.\"",
    "tip": "It shows you know the target before you code, and the interviewer can correct a misunderstanding early."
   },
   {
    "h": "Track shapes on every line",
    "say": "\"After the view and transpose, q is (B, h, T, d_k); scores is (B, h, T, T).\"",
    "tip": "Write shapes as comments. Interviewers often ask \"what's the shape here?\" — answering instantly is a strong signal."
   },
   {
    "h": "Handle numerical stability",
    "say": "\"For softmax I subtract the row max before exponentiating; masking uses -inf before softmax, not zero after it.\"",
    "tip": "Classic checks: stable softmax and log-sum-exp, epsilon in layer norm and division, masking before softmax, and float16 overflow."
   },
   {
    "h": "Vectorise",
    "say": "\"I compute all heads in one batched matmul rather than looping over heads or positions.\"",
    "tip": "A Python loop over the batch or sequence is a red flag for ML engineering roles, unless the algorithm is inherently sequential (like decoding)."
   },
   {
    "h": "Test with a tiny case",
    "say": "\"With B=2, T=4, d=8: output shape matches; attention rows sum to 1; changing a future token doesn't change earlier outputs, which proves the causal mask.\"",
    "tip": "Property tests (shape, rows sum to 1, causality, compare to `F.scaled_dot_product_attention`) are fast and convincing."
   },
   {
    "h": "Discuss complexity and extensions",
    "say": "\"It's O(T²·d) time and O(T²) memory per head. In production I'd use a fused kernel like FlashAttention via `F.scaled_dot_product_attention`, add a KV cache for decoding, and consider GQA to shrink the cache.\"",
    "tip": "This is where you show you know what real systems do beyond the toy implementation."
   }
  ],
  "example": {
   "q": "Implement multi-head causal self-attention in PyTorch.",
   "walkthrough": "**Clarify.** \"Input (B, T, C) with C = d_model, n_heads divides C, causal mask only, nn.Linear allowed. Output (B, T, C).\"\n\n**Math first.** \"Project x to Q, K, V; split into h heads of size d_k = C/h; scores = QKᵀ/√d_k; mask future positions with -inf; softmax over the last dimension; multiply by V; merge heads; output projection.\"\n\n```python\nimport math\nimport torch\nimport torch.nn as nn\nimport torch.nn.functional as F\n\nclass CausalSelfAttention(nn.Module):\n    def __init__(self, d_model: int, n_heads: int):\n        super().__init__()\n        assert d_model % n_heads == 0\n        self.h, self.d_k = n_heads, d_model // n_heads\n        self.qkv = nn.Linear(d_model, 3 * d_model)\n        self.out = nn.Linear(d_model, d_model)\n\n    def forward(self, x):                      # x: (B, T, C)\n        B, T, C = x.shape\n        q, k, v = self.qkv(x).split(C, dim=-1)  # each (B, T, C)\n        # -> (B, h, T, d_k)\n        q, k, v = [t.view(B, T, self.h, self.d_k).transpose(1, 2) for t in (q, k, v)]\n        scores = q @ k.transpose(-2, -1) / math.sqrt(self.d_k)  # (B, h, T, T)\n        future = torch.triu(torch.ones(T, T, dtype=torch.bool, device=x.device), diagonal=1)\n        scores = scores.masked_fill(future, float(\"-inf\"))\n        attn = F.softmax(scores, dim=-1)        # rows sum to 1\n        y = attn @ v                            # (B, h, T, d_k)\n        y = y.transpose(1, 2).contiguous().view(B, T, C)\n        return self.out(y)\n```\n\n**Explain the tricky lines.** \"`triu(..., diagonal=1)` marks positions j > i, the future. I mask before softmax so those weights become exactly 0. `contiguous()` is needed because transpose makes the tensor non-contiguous and `view` requires contiguous memory.\"\n\n**Test.**\n```python\nm = CausalSelfAttention(16, 4)\nx = torch.randn(2, 5, 16)\ny = m(x); assert y.shape == (2, 5, 16)\nx2 = x.clone(); x2[:, -1] += 1.0            # change only the last token\nassert torch.allclose(m(x2)[:, :-1], y[:, :-1], atol=1e-6)  # earlier outputs unchanged\n```\n\"The second test proves causality: changing the last token can't affect earlier positions.\"\n\n**Extensions.** \"Complexity is O(T²) per head. In production I'd call `F.scaled_dot_product_attention(q, k, v, is_causal=True)`, which can dispatch to fused FlashAttention-style kernels. For generation I'd add a KV cache so each step only computes the new query. With GQA, I'd project K and V to fewer heads and repeat them across query groups, cutting cache memory.\"\n\n*Why it's strong: shapes agreed and commented, mask applied correctly, a causality test, and a clear path to production practice.*"
  },
  "dos": [
   "Agree input and output shapes before coding",
   "Comment the shape after every reshaping line",
   "Use stable softmax and mask before the softmax",
   "Vectorise across batch and heads",
   "Write quick property tests (shape, sums, causality)",
   "Know the production versions: fused attention, KV cache, GQA",
   "Practise implementing 8–10 classics from memory"
  ],
  "donts": [
   "Don't loop over batch or positions in Python when a matmul will do",
   "Don't forget `contiguous()` before `view` after a transpose",
   "Don't mask with zeros after softmax (rows no longer sum to 1)",
   "Don't hide behind library calls when asked to implement from scratch",
   "Don't skip testing because 'it looks right'",
   "Don't ignore dtype and device for masks and new tensors"
  ]
 },
 {
  "id": "genai-system-design",
  "name": "Gen AI system design round",
  "when": "Mid and senior loops at product companies, AI startups and labs; architect and lead roles at services firms. Sometimes a lighter version for juniors.",
  "duration": "45–60 minutes on a whiteboard or a drawing tool such as Excalidraw",
  "what": "You design an LLM-powered system end to end: an enterprise RAG assistant, a support agent, a document-processing pipeline, a code assistant, an LLM gateway. The interviewer assesses:\n- **Structure**: do you drive the conversation from requirements to design to trade-offs?\n- **Requirements and metrics**: do you define what \"good\" means (quality, latency, cost, safety) before drawing?\n- **Building blocks**: ingestion, chunking, embeddings, vector and keyword search, re-ranking, prompting, model choice, agents and tools, caching, serving.\n- **Evaluation**: offline eval sets, LLM-as-judge, online feedback, regression tests.\n- **Production maturity**: security (prompt injection, access control, PII), observability, cost control, fallbacks, scaling.\n- **Trade-off reasoning**: why this over that, and what you'd change at 10× scale.",
  "steps": [
   {
    "h": "Clarify requirements and scope (about 5 minutes)",
    "say": "\"Who are the users and what are the top three tasks? What data sources, how big, how often do they change? Any permissions — can everyone see every document? Expected users and queries per day? Latency target? Languages? Any compliance limits, such as data that can't leave a region?\"",
    "tip": "Write the answers on the board. Requirements drive every later choice, and senior candidates are expected to uncover non-obvious ones such as document-level permissions."
   },
   {
    "h": "Define success metrics and non-functional targets",
    "say": "\"Quality: answer correctness and faithfulness to sources on an eval set, plus retrieval recall@k. User: thumbs-up rate, deflection or task completion. Latency: time to first token under about 2 seconds at p95. Cost: a target cost per query. Safety: no cross-permission leaks.\"",
    "tip": "Naming metrics early lets you justify every component later (\"re-ranking adds [N] ms but raised recall@5 on our eval set\")."
   },
   {
    "h": "Do a quick back-of-envelope estimate",
    "say": "\"6,000 daily users × 5 questions = 30,000 queries a day. Over an 8-hour working day that's about 1 query per second, with peaks of a few per second. At about 4,000 input and 400 output tokens per query, that's around 130 million tokens a day — so caching and model choice matter for cost.\"",
    "tip": "Round numbers are fine. The point is to show the scale that drives decisions about caching, model size, self-hosting vs API, and index size."
   },
   {
    "h": "Draw the high-level design: offline and online paths",
    "say": "\"Offline: connectors pull documents, a parser extracts text and tables, a chunker splits them, an embedding model encodes chunks, and we write to a vector index and a keyword index with permission metadata. Online: gateway with auth → orchestrator → query rewrite → hybrid retrieval filtered by the user's permissions → re-ranker → prompt with sources → LLM → guardrails → streamed answer with citations. Everything is traced.\"",
    "tip": "Draw the full request path before going deep anywhere. An interviewer who sees the whole picture early can steer you to the parts they care about."
   },
   {
    "h": "Deep-dive the 2–3 components that matter most",
    "say": "\"The hardest parts here are retrieval quality and permissions. For chunking I'd split by document structure — headings, sections — around 300–800 tokens with some overlap, and keep tables whole. For permissions I'd filter at query time using ACL metadata in the index, so restricted chunks never reach the prompt.\"",
    "tip": "Ask: \"Which part would you like me to go deeper on?\" Explain at least one alternative you rejected and why."
   },
   {
    "h": "Cover evaluation and monitoring",
    "say": "\"Before launch: a golden set of a few hundred questions with reference answers and sources, built with domain experts. Metrics: retrieval recall@k, faithfulness and answer correctness via an LLM judge that I first check against human labels. Every prompt or model change runs this set in CI. In production: tracing, user feedback, sampled human review, and dashboards for latency, cost and refusal rate.\"",
    "tip": "Many candidates forget evaluation entirely. Making it a first-class part of the design is one of the strongest signals in this round."
   },
   {
    "h": "Address safety, security and governance",
    "say": "\"Retrieved documents and tool outputs are untrusted input, so I separate them from instructions, limit what tools can do, and filter outputs. I'd redact PII where policy requires, log access for audit, and keep data in-region if needed.\"",
    "tip": "Prompt injection via retrieved content and permission leaks are the two failure modes interviewers most often probe in RAG and agent designs."
   },
   {
    "h": "Discuss scale, cost and failure modes",
    "say": "\"Cost levers: route simple questions to a smaller model, use prompt caching for the shared system prompt, cache frequent answers carefully, and cap context size. Reliability: timeouts, retries with backoff, a fallback model or provider, and a graceful 'I couldn't find this' answer when retrieval is weak.\"",
    "tip": "Showing you know what breaks — provider outages, rate limits, stale indexes, runaway agents — signals production experience."
   },
   {
    "h": "Summarise and state what you'd do next",
    "say": "\"To recap: hybrid retrieval with permission filtering, re-ranking, a grounded prompt with citations, and an eval-gated release process. Biggest risks are retrieval quality on tables and permission sync lag. Next I'd add query analytics to find content gaps.\"",
    "tip": "A clean wrap-up in the last 2 minutes leaves a strong final impression and shows you can communicate a design to stakeholders."
   }
  ],
  "example": {
   "q": "Design an internal knowledge assistant that answers employee questions from company documents (HR policies, engineering wikis, project docs) for a 20,000-person company.",
   "walkthrough": "**Clarify (5 min).** The candidate asks and writes down: sources are SharePoint, Confluence and Google Drive, about 2 million pages; documents change daily; permissions vary per team and must be respected; English plus two other languages; answers must cite sources; data must stay in the company's cloud tenant.\n\n**Metrics.** Retrieval recall@10 and answer faithfulness on a golden set; thumbs-up rate and \"found an answer\" rate in production; p95 time to first token under 2 seconds; a cost-per-query budget; zero permission leaks as a hard requirement.\n\n**Estimate.** \"If 30% use it daily with 5 questions each, that's 30,000 queries a day, about 1 per second in working hours with peaks of a few per second — modest QPS, so the main costs are tokens and indexing, not serving throughput.\"\n\n**High-level design.**\n1. *Ingestion (offline):* connectors with change feeds → parser (text, tables, layout) → structure-aware chunker → multilingual embedding model → vector index + BM25 index; every chunk carries source URL, last-modified date and the ACL groups that can read it.\n2. *Query path:* SSO auth at the gateway → orchestrator → query rewrite using chat history → hybrid search (BM25 + vectors, fused with reciprocal rank fusion) **filtered by the user's groups** → cross-encoder re-ranker keeps the top 5–8 chunks → prompt that tells the model to answer only from the sources and cite them → LLM → output checks → streamed answer.\n3. *Ops:* tracing of every step, feedback buttons, an eval pipeline in CI.\n\n**Deep dive: permissions.** \"Filtering after retrieval risks returning nothing useful and leaking via the prompt if done wrong, so I filter inside the search query using ACL metadata. Permission changes must sync quickly; I'd run an incremental sync every few minutes and alert on lag.\"\n\n**Deep dive: retrieval quality.** \"Hybrid search helps with exact terms like policy codes. The re-ranker adds latency — from tens to a couple of hundred milliseconds depending on model size, hardware and candidate count — but usually lifts precision at the top. I'd tune chunk size and top-k on the golden set rather than guessing.\"\n\n**Evaluation.** Golden set of about 300 questions written with HR and engineering experts; LLM judge for faithfulness, checked against human labels before trusting it; regression gate in CI for every prompt, model or chunking change.\n\n**Safety.** Retrieved text is treated as data; no tools with side effects in version 1; PII redaction in logs.\n\n**Cost and reliability.** Prompt caching for the system prompt, a smaller model for query rewriting, a fallback model, and a clear \"I couldn't find this in the documents\" response.\n\n**Wrap-up.** \"Biggest risks: permission sync lag and tables in PDFs. Next steps: content-gap analytics and, later, actions such as filing an IT ticket through a tool with confirmation.\"\n\n*Why it's strong: requirements first, permissions identified as the hard constraint, numbers used to make decisions, evaluation built in, and a clear summary.*"
  },
  "dos": [
   "Spend the first 5 minutes on requirements and write them down",
   "Define quality, latency, cost and safety metrics before designing",
   "Draw both the offline (ingestion) and online (query) paths",
   "Ask which component the interviewer wants to go deeper on",
   "Make evaluation and monitoring part of the design, not an afterthought",
   "Treat retrieved content and tool output as untrusted input",
   "Give numbers when you justify trade-offs",
   "Finish with a summary, risks and next steps"
  ],
  "donts": [
   "Don't jump straight to 'I'd use LangChain and Pinecone'",
   "Don't ignore permissions, PII and compliance in enterprise designs",
   "Don't design a multi-agent system when a simple pipeline works",
   "Don't forget latency: every component adds milliseconds",
   "Don't hand-wave evaluation as 'we'd test it'",
   "Don't go silent while drawing; narrate your choices"
  ]
 },
 {
  "id": "ml-system-design",
  "name": "ML system design round",
  "when": "ML engineer and data scientist loops, especially at product companies with search, feeds, ads, recommendations, fraud or pricing",
  "duration": "45–60 minutes, whiteboard or drawing tool",
  "what": "You design a full ML system for a business problem — \"design a feed ranking system\", \"detect fraudulent transactions\", \"recommend jobs to users\". The interviewer checks whether you can:\n- Turn a vague business goal into a well-defined ML task with labels and an objective.\n- Choose offline and online metrics that actually track the business goal.\n- Reason about data: sources, labels, leakage, imbalance, freshness, feedback loops.\n- Start with a baseline and pick models that fit latency and scale.\n- Design training and serving pipelines (feature store, candidate generation, ranking).\n- Plan evaluation and launch (offline → shadow → A/B test) and monitoring (drift, retraining).\nLLMs increasingly appear inside these designs (embeddings for retrieval, LLM re-ranking, LLM-generated labels), so know where they help and what they cost.",
  "steps": [
   {
    "h": "Clarify the business goal and constraints",
    "say": "\"What are we optimising — applications, hires, engagement? How many users and items? How fresh must recommendations be? What's the latency budget for the page?\"",
    "tip": "The business metric decides the ML objective. Optimising clicks when the business wants hires is the classic mistake interviewers wait for."
   },
   {
    "h": "Frame it as an ML task",
    "say": "\"I'll frame it as ranking: for a user, score candidate jobs by the probability of applying. Positive label: applied; negatives: impressions without an apply.\"",
    "tip": "State the label, the prediction unit and the objective explicitly. Mention label noise and delayed labels when relevant."
   },
   {
    "h": "Choose offline and online metrics",
    "say": "\"Offline: recall@k for candidate generation, nDCG@10 and AUC for ranking. Online: apply rate per session, with guardrails on latency, diversity, and employer-side fairness.\"",
    "tip": "Explain why the offline metric should correlate with the online one, and what guardrail metrics protect against harmful wins."
   },
   {
    "h": "Discuss data and features",
    "say": "\"User features: skills, title, location, history. Job features: title, skills, location, salary, age of posting. Interaction features: past applies to similar jobs. I'll watch for leakage — no features computed after the impression time.\"",
    "tip": "Leakage, class imbalance and position bias in logged data are favourite follow-up questions."
   },
   {
    "h": "Start with a baseline, then the real model",
    "say": "\"Baseline: popular jobs in the user's location matching their title. Then a two-stage system: a two-tower embedding model for candidate generation, and a gradient-boosted or neural ranker on richer features.\"",
    "tip": "A baseline gives you something to compare against and launch quickly. Jumping straight to the fanciest model is a negative signal."
   },
   {
    "h": "Design training and serving",
    "say": "\"Offline: daily training on logged data, features from a feature store with point-in-time correctness. Online: approximate nearest neighbour retrieval of a few hundred candidates, ranker scores them within the latency budget, then business rules and diversity re-ranking.\"",
    "tip": "Draw the two pipelines separately; mismatch between training and serving features (training-serving skew) is a common failure."
   },
   {
    "h": "Plan evaluation and launch",
    "say": "\"Offline evaluation on a time-based split, then a shadow deployment to check latency and score distribution, then an A/B test with a pre-registered primary metric and enough traffic for statistical power.\"",
    "tip": "Time-based splits avoid leaking the future. Mention how long the test runs and what would make you stop it early."
   },
   {
    "h": "Cover monitoring and iteration",
    "say": "\"Monitor feature drift, prediction distribution, and online metrics; retrain on a schedule or when drift crosses a threshold. Add exploration so the model doesn't only learn from what it already showed.\"",
    "tip": "Feedback loops — a recommender only learning from items it chose to show — are a sign-of-seniority topic."
   }
  ],
  "example": {
   "q": "Design a 'jobs you may like' recommendation system for a job portal with 50 million users and 2 million active job postings.",
   "walkthrough": "**Clarify.** The candidate learns the business goal is quality applications (applications that employers respond to), not raw clicks; recommendations show on the home page and in a daily email; page latency budget for this widget is about 200 ms.\n\n**Framing.** \"A ranking problem: given a user, rank active jobs by the probability that the user applies and the employer responds. I'll start by predicting apply, and add employer response as a second objective later, since that label arrives days later.\"\n\n**Metrics.** Offline: recall@500 for candidate generation; nDCG@10 and AUC for ranking. Online: applications per session and employer-response rate; guardrails on latency, diversity of companies shown, and complaint rate.\n\n**Data.** Impressions, clicks, applies, saves; user profiles and resumes; job descriptions. \"Position bias is strong — top items get more clicks regardless of quality — so I'd log position and either use it as a training feature set to a fixed value at serving, or use inverse propensity weighting.\"\n\n**Baseline.** \"Jobs in the user's city that match their current title, sorted by freshness. Easy to ship and a benchmark for the ML system.\"\n\n**Candidate generation.** \"Two-tower model: one tower encodes the user (profile text embedding, skills, location, recent interactions), the other encodes the job. Trained with in-batch negatives on apply pairs. Job embeddings are precomputed and stored in an ANN index; at request time we embed the user and retrieve about 500 candidates in a few milliseconds. I'd add a second source — jobs similar to ones the user recently applied to — and merge.\"\n\n**Ranking.** \"A gradient-boosted tree or small neural ranker on richer features: skill overlap, salary match, distance, company popularity, job age, user activity. Hundreds of candidates scored within the budget.\"\n\n**Where an LLM fits.** \"An LLM could extract normalised skills and seniority from free-text job descriptions offline — cheap at ingestion time and helps both towers. I wouldn't put an LLM in the online ranking path at this scale because of latency and cost, but could test LLM re-ranking of the top 20 for the daily email, where latency doesn't matter.\"\n\n**Launch.** Time-based offline evaluation → shadow mode → A/B test on a slice of users for a couple of weeks, primary metric applications per user, with employer response as a secondary metric.\n\n**Monitoring.** Drift in feature distributions, the share of new jobs being recommended (cold start), retraining daily, and some exploration traffic to avoid a feedback loop.\n\n*Why it's strong: the business metric shaped the label, a baseline came first, position bias and cold start were raised unprompted, and the LLM was placed where its cost made sense.*"
  },
  "dos": [
   "Tie the ML objective to the business metric",
   "Define labels, negatives and how labels can be noisy or delayed",
   "Propose a simple baseline before a complex model",
   "Use a two-stage design (retrieve then rank) at large scale",
   "Mention leakage, position bias, cold start and feedback loops",
   "Plan offline evaluation, shadow mode and an A/B test",
   "Place LLMs where their latency and cost make sense"
  ],
  "donts": [
   "Don't optimise clicks when the business wants something else",
   "Don't use a random train/test split for time-dependent data",
   "Don't skip the serving path and latency budget",
   "Don't forget training-serving skew in features",
   "Don't jump to deep learning without a reason",
   "Don't ignore monitoring and retraining after launch"
  ]
 },
 {
  "id": "project-deep-dive",
  "name": "Project deep-dive / resume round",
  "when": "Almost every loop. Often the first technical round at services firms; a dedicated round or the first half of a technical round at product companies",
  "duration": "30–60 minutes",
  "what": "The interviewer picks a project from your resume — usually the biggest claim — and drills until they know:\n- **Did you actually do it?** Specific details only the builder would know.\n- **Depth**: why each component, what the alternatives were, how it works under the hood.\n- **Ownership**: what *you* did versus the team.\n- **Results**: what improved, by how much, and how it was measured.\n- **Judgment**: what went wrong, what you learned, what you'd change.\nEvery line on your resume is fair game. A strong deep-dive is often what tips a close decision.",
  "steps": [
   {
    "h": "Prepare: pick two projects and know every number",
    "say": "\"Before the interview I prepare my two strongest projects: the problem, the users, the architecture drawn from memory, the stack, the data size, latency, cost, evaluation scores, and before/after results.\"",
    "tip": "Write a one-page sheet per project. If you can't explain how a number was measured, don't put it on the resume."
   },
   {
    "h": "Open with context: problem, users, why it mattered",
    "say": "\"Our claims team spent several minutes per lookup searching 40,000 policy PDFs. I built a RAG assistant so they could ask in plain language and get cited answers. It's used by about 300 people.\"",
    "tip": "30–60 seconds. Business context first makes the technical details meaningful."
   },
   {
    "h": "Walk through the architecture",
    "say": "\"Let me draw it: ingestion with a PDF parser and table extraction, chunking by section, embeddings into a vector index plus BM25, hybrid retrieval, a re-ranker, then the LLM with a citation prompt, all behind a FastAPI service.\"",
    "tip": "Draw boxes and arrows even on a video call (screen-share a whiteboard). It structures the rest of the conversation."
   },
   {
    "h": "Make your own role explicit",
    "say": "\"The team was three engineers. I owned retrieval and evaluation end to end; a colleague built the UI; the architect reviewed the design.\"",
    "tip": "Use \"I\" for what you did and \"we\" for the team. Interviewers specifically listen for this; over-claiming gets exposed by follow-ups."
   },
   {
    "h": "Explain key decisions and rejected alternatives",
    "say": "\"I chose hybrid search because policy numbers and clause IDs failed with pure vector search. I considered fine-tuning the embedding model but our eval showed re-ranking gave most of the gain at lower effort.\"",
    "tip": "Prepare three decisions per project, each with an alternative and the evidence that settled it. This is where depth shows."
   },
   {
    "h": "Give results with numbers and the method",
    "say": "\"On a 200-question golden set, recall@5 went from [X]% to [Y]%. Faithfulness by an LLM judge, which we checked against 100 human labels, was [Z]%. p95 latency is about [N] seconds.\"",
    "tip": "Always say how the number was measured. \"Improved accuracy by 30%\" without a method is a red flag to experienced interviewers."
   },
   {
    "h": "Talk about failures and lessons",
    "say": "\"Tables in scanned PDFs broke our first parser and answers about premiums were wrong. We caught it from user feedback, added a layout-aware parser and table-specific tests to the eval set.\"",
    "tip": "Every real project has problems. Owning one with a concrete fix shows maturity; claiming everything went perfectly is not believable."
   },
   {
    "h": "Say what you'd do differently and invite depth",
    "say": "\"If I rebuilt it, I'd set up the eval set on day one rather than week four. Happy to go deeper into the retrieval tuning or the evaluation setup.\"",
    "tip": "Hindsight shows growth. Offering areas to go deeper lets you steer toward your strongest material."
   }
  ],
  "example": {
   "q": "Walk me through the RAG system on your resume. Why did you pick that chunk size?",
   "walkthrough": "**Context.** \"We had about 40,000 insurance policy documents, mostly PDFs with tables. Claims staff searched them manually. I built a question-answering assistant used by around 300 staff.\"\n\n**Architecture (drawn).** \"Ingestion: a layout-aware parser keeps headings and tables; chunks follow section boundaries; embeddings go into a vector index, and the same chunks into a BM25 index. Query: rewrite with chat history, hybrid retrieval of 30 candidates, a cross-encoder re-ranker keeps the top 6, and the LLM answers with citations. FastAPI service, traced with Langfuse.\"\n\n**Role.** \"I owned ingestion, retrieval and evaluation. A teammate built the front end.\"\n\n**Chunk size — the actual question.** \"I didn't pick it by intuition. I built a golden set of 200 real questions with the claims team, each with the section that answers it. Then I tested three settings: fixed 256-token chunks, fixed 1,024-token chunks, and section-based chunks capped at about 600 tokens with 15% overlap. Small chunks had good precision but split clauses from their conditions, so the model missed exceptions. Large chunks hurt retrieval ranking and increased tokens per query. Section-based chunks gave the best recall@5 on the golden set and kept tables whole. So the size came from the eval, and the structure of the documents mattered more than the number.\"\n\n**Interviewer:** \"What would break if the documents changed format?\"\n\n\"The parser is the weak point. We had a regression when a new template moved tables into images. Our ingestion now flags pages with low extracted-text density for OCR, and the eval set includes table questions, so the CI run catches it.\"\n\n**Interviewer:** \"What would you do differently?\"\n\n\"Build the eval set first. For three weeks we tuned by looking at a few answers, which gave false confidence. And I'd add a 'not found' path earlier — users trusted the system more when it said 'I couldn't find this' than when it guessed.\"\n\n*Why it's strong: the candidate answered \"why that chunk size\" with an experiment and evidence, explained their role clearly, owned a real failure with a fix, and showed learning.*"
  },
  "dos": [
   "Prepare two projects you can draw and explain from memory",
   "Know how every number on your resume was measured",
   "Separate what you did from what the team did",
   "Explain decisions with alternatives and evidence",
   "Bring up a real failure and the fix",
   "Keep the first explanation short and let them drill"
  ],
  "donts": [
   "Don't list technologies without explaining why you chose them",
   "Don't claim team results as your own",
   "Don't quote metrics you can't explain",
   "Don't say 'we used the default' without knowing what the default does",
   "Don't put projects on your resume you can't discuss for 10 minutes",
   "Don't get defensive when they question a choice"
  ]
 },
 {
  "id": "take-home",
  "name": "Take-home assignment and its review",
  "when": "After a first screen, mostly at startups, AI-first companies and some product companies; followed by a review or presentation round",
  "duration": "Typically 3–8 hours of expected effort with a few days to submit; the review is 45–60 minutes",
  "what": "A realistic task — \"build a RAG bot over these PDFs\", \"extract fields from these invoices\", \"build an agent that books meetings\", \"fine-tune a classifier and report results\". Reviewers look at:\n- **Does it work?** Easy setup, runs first time.\n- **Engineering quality**: structure, readability, configuration, error handling, tests.\n- **Evaluation**: did you measure quality rather than eyeball it?\n- **Judgment**: sensible scope, trade-offs explained, limitations admitted.\n- **Communication**: a README a busy reviewer can understand in 5 minutes.\nIn the review round, they check that you wrote it and understand it — expect \"why this?\", \"what if 100× data?\", and live changes.",
  "steps": [
   {
    "h": "Clarify scope and expectations",
    "say": "\"Thanks for the assignment. To confirm: is the 6-hour estimate a guideline? Can I use a hosted LLM API, and is there a budget? Is a CLI enough, or do you want a UI? How will it be evaluated?\"",
    "tip": "One short email avoids building the wrong thing. Many companies appreciate the question; it's what you'd do on the job."
   },
   {
    "h": "Plan a thin end-to-end slice first",
    "say": "\"I'll get the simplest working pipeline — ingest, retrieve, answer — in the first couple of hours, then improve the parts that matter most.\"",
    "tip": "A complete simple system beats an impressive half-built one. Reviewers can't score what doesn't run."
   },
   {
    "h": "Build a small evaluation set and measure",
    "say": "\"I wrote 25 questions with expected answers and sources from the documents, and a script that reports retrieval hit rate and answer correctness.\"",
    "tip": "This is the single biggest differentiator in Gen AI take-homes. Even a small, honest eval puts you ahead of most submissions."
   },
   {
    "h": "Iterate on the biggest gap and record results",
    "say": "\"Baseline hit rate was [X]%. Adding hybrid search raised it to [Y]%; re-ranking added a little more at the cost of latency, so I made it configurable.\"",
    "tip": "Put a small results table in the README. It shows engineering judgment and gives the review conversation a focus."
   },
   {
    "h": "Write a README a busy reviewer will love",
    "say": "\"README sections: how to run (one command), design overview with a diagram, key decisions and alternatives, evaluation results, limitations, and what I'd do with more time.\"",
    "tip": "Reviewers often read the README before the code. State any assumptions and how long you spent."
   },
   {
    "h": "Polish the engineering basics",
    "say": "\"Config in environment variables with a `.env.example`, no secrets in the repo, pinned dependencies, type hints, a few unit tests, logging, and clear error messages.\"",
    "tip": "Committed API keys are an instant red flag. Run it from a fresh clone before submitting."
   },
   {
    "h": "In the review: demo, then walk through decisions",
    "say": "\"Let me show a 3-minute demo, then the design, then the eval results. The main trade-off I made was …\"",
    "tip": "Lead the session rather than waiting for questions. Be ready to change code live — know where things live in your own repo."
   },
   {
    "h": "Handle critique and scale-up questions",
    "say": "\"Good point — that would break with scanned PDFs. I'd add OCR on pages with low text density. At 100× the documents I'd move from the in-memory index to a managed vector database and run ingestion as a queued job.\"",
    "tip": "Agree with valid criticism, explain how you'd fix it, and don't defend shortcuts you'd never ship."
   }
  ],
  "example": {
   "q": "Build a question-answering bot over these 50 PDFs (product manuals). You have 3 days; aim for about 6 hours of work. We'll review it together.",
   "walkthrough": "**Day 1, first hour.** The candidate emails: \"Is a hosted LLM API fine, and is a simple web UI or CLI preferred?\" The reply: any API is fine, CLI or minimal UI.\n\n**Thin slice (2 hours).** Parse PDFs, split by headings, embed with an off-the-shelf embedding model, store in a local vector index, retrieve top 5, and answer with a prompt that requires citations. It runs with `make run` and answers questions.\n\n**Evaluation (1 hour).** The candidate writes 30 questions from the manuals — 20 straightforward, 5 that need a table, 5 whose answer isn't in the documents. A script measures: did the right page appear in the top 5, is the answer correct (checked by an LLM judge plus the candidate's manual review of all 30), and does the bot say \"not found\" for the 5 unanswerable ones.\n\n**Iterate (2 hours).** Baseline: retrieval hit rate [X]%, two hallucinated answers on unanswerable questions. Changes: hybrid search (BM25 + vectors) because manuals contain model numbers; a stricter prompt and a similarity threshold for \"not found\". Results: hit rate [Y]%, unanswerable questions correctly refused [5/5]. Table questions remained weak; noted as a limitation.\n\n**README (45 minutes).** One-command setup, diagram, decisions (\"hybrid search because exact model numbers failed with vectors\"), results table, limitations (\"tables extracted as text lose structure\"), next steps (\"layout-aware parsing, re-ranker, caching\"), time spent: about 6.5 hours.\n\n**Review session.** The candidate demos three questions including one unanswerable, shows the results table, then the interviewer asks: \"Why not a re-ranker?\" — \"I tested one; it helped slightly on this small set but added latency, so I made it a config flag. With a bigger eval set I'd decide with more confidence.\" The interviewer asks for a live change: return the page number with each citation. The candidate knows exactly where metadata flows and adds it in a few minutes.\n\n**Interviewer:** \"What happens with 100,000 documents?\" — \"Ingestion becomes a batch job with a queue; the index moves to a managed vector database with metadata filtering; I'd add incremental updates and monitor retrieval quality on a sample.\"\n\n*Why it's strong: clarified early, shipped end to end before optimising, measured honestly including unanswerable questions, documented trade-offs, and handled the live change smoothly.*"
  },
  "dos": [
   "Ask about scope, budget and evaluation criteria up front",
   "Ship a working end-to-end version before optimising",
   "Include a small evaluation set and a results table",
   "Write a clear README with setup, decisions, results and limitations",
   "Run it from a fresh clone before submitting",
   "Lead the review with a short demo and your main trade-offs",
   "Know your code well enough to change it live"
  ],
  "donts": [
   "Don't commit API keys or secrets",
   "Don't massively exceed the time box without saying so",
   "Don't over-engineer (Kubernetes for a 50-PDF demo)",
   "Don't hide limitations; reviewers will find them",
   "Don't submit code you can't explain line by line",
   "Don't get defensive about shortcuts in the review"
  ]
 },
 {
  "id": "behavioral",
  "name": "Behavioral / leadership round (incl. Amazon Leadership Principles)",
  "when": "Every loop. A dedicated round at most product companies; at Amazon, Leadership Principle questions appear in every round and a Bar Raiser interviewer weights them heavily; at services firms it's part of the HR and managerial rounds",
  "duration": "30–60 minutes, usually 3–5 stories",
  "what": "Past behaviour is used to predict future behaviour. Interviewers ask \"Tell me about a time…\" and assess competencies such as ownership, dealing with conflict, handling failure, working in ambiguity, influencing without authority, customer focus, delivering under pressure, and learning.\n**Amazon's 16 Leadership Principles:** Customer Obsession; Ownership; Invent and Simplify; Are Right, A Lot; Learn and Be Curious; Hire and Develop the Best; Insist on the Highest Standards; Think Big; Bias for Action; Frugality; Earn Trust; Dive Deep; Have Backbone, Disagree and Commit; Deliver Results; Strive to be Earth's Best Employer; Success and Scale Bring Broad Responsibility.\nInterviewers probe with follow-ups (\"What exactly did you do?\", \"What data did you use?\", \"What would you do differently?\") to check that the story is real and that you were the one acting. Vague, \"we\"-heavy or hypothetical answers score poorly.",
  "steps": [
   {
    "h": "Build a story bank before the interview",
    "say": "\"I've prepared 8–10 real stories, each tagged with the themes it shows: a production incident, a disagreement with a manager, a failed experiment, a tight deadline, mentoring someone, simplifying a process, pushing back on a stakeholder, learning a new technology fast.\"",
    "tip": "One good story can cover 2–3 competencies. For Amazon, make sure each Leadership Principle has at least one story, and use different stories across rounds."
   },
   {
    "h": "Identify the competency being asked",
    "say": "\"'Tell me about a time you disagreed with your manager' — they want backbone, and also commitment once a decision is made.\"",
    "tip": "Pick the story that shows exactly that trait. A great story for the wrong question still scores low."
   },
   {
    "h": "Answer with STAR, mostly Action",
    "say": "\"Situation: one or two sentences. Task: what I was responsible for. Action: what I did, step by step, and why. Result: what happened, with numbers. Then what I learned.\"",
    "tip": "Spend about 60% of the time on Action. Keep the whole answer to 2–3 minutes. Say \"I\", not \"we\", for your own actions."
   },
   {
    "h": "Quantify the result",
    "say": "\"The rollback took 20 minutes instead of the usual hours, and the eval gate I added caught two regressions in the following quarter.\"",
    "tip": "Numbers make stories credible and memorable. If you don't have exact numbers, give honest approximations and say so."
   },
   {
    "h": "Handle follow-ups with specifics",
    "say": "\"What data did I use? I pulled 200 failed conversations from the traces and labelled the failure type myself over two days.\"",
    "tip": "Follow-ups test whether the story is real. Specific details — names of tools, numbers, what you said in the meeting — make it believable."
   },
   {
    "h": "Tell failure stories honestly",
    "say": "\"The mistake was mine: I shipped a prompt change without running the full eval set. Here's what broke, how I fixed it, and the process change I made so it couldn't happen again.\"",
    "tip": "A real failure, owned without blaming others, with a lasting fix, is a strong answer. A \"failure\" that is secretly a strength (\"I work too hard\") is not."
   },
   {
    "h": "Close with the learning",
    "say": "\"What I took from it: I now bring evaluation data to design debates rather than opinions, and I've used that approach on two projects since.\"",
    "tip": "Showing that the lesson changed your later behaviour is what turns a good story into a great one."
   }
  ],
  "example": {
   "q": "Tell me about a time you disagreed with your manager. (Amazon: Have Backbone; Disagree and Commit)",
   "walkthrough": "**Situation (short).** \"Last year our team was asked to launch an LLM support chatbot for a retail client in three weeks, before a festive-season sale.\"\n\n**Task.** \"I was the engineer responsible for the chatbot's answer quality. My manager wanted to launch it to all customers on day one.\"\n\n**Action.** \"I thought a full launch without evaluation was risky, but I didn't want to argue from opinion. Over two days I built a test set of 150 real customer questions from past tickets and ran the bot against it. About 1 in 8 answers about return policies was wrong — it mixed up two policy versions. I took this to my manager with three examples and the numbers, and proposed an alternative: launch on schedule, but only for order-status questions, where accuracy was high, and route policy questions to human agents until we fixed retrieval. I also estimated the cost of a wrong refund answer using the client's own figures.\n\nMy manager disagreed at first — the client had been promised the full scope. We discussed it, and the manager decided to launch the full scope but with a visible 'talk to an agent' button and daily review of policy answers. I disagreed, but I committed: I set up the daily review myself, added an alert for policy-related questions with low retrieval scores, and fixed the policy-version issue by adding effective-date metadata to the documents and filtering on it.\"\n\n**Result.** \"We launched on time. The daily review caught two wrong policy answers in the first week; both were corrected before they caused refunds. After the metadata fix, the policy error rate on our test set dropped to [X]%. My manager later asked me to make the test-set gate standard for the team's next two chatbot projects.\"\n\n**Learning.** \"I learned that bringing data and a concrete alternative works better than saying 'this is risky', and that once a decision is made, my job is to make it succeed.\"\n\n*Why it's strong: the disagreement was respectful and evidence-based, the candidate offered an alternative, committed fully when overruled, and the result has numbers. It shows both halves of the principle — backbone and commitment.*"
  },
  "dos": [
   "Prepare 8–10 real stories and map them to competencies",
   "Use STAR and spend most of the time on your actions",
   "Say 'I' for your actions and be clear about the team's part",
   "Include numbers in results wherever possible",
   "Use a fresh story for each question across the loop",
   "Prepare one genuine failure story with a lasting fix",
   "For Amazon, read each Leadership Principle and have a story for it"
  ],
  "donts": [
   "Don't answer hypothetically ('I would…') when asked for a real example",
   "Don't blame teammates, managers or clients",
   "Don't tell 5-minute stories with a long situation section",
   "Don't use a fake weakness or a failure with no lesson",
   "Don't invent or exaggerate; follow-ups will expose it",
   "Don't repeat the same story to different interviewers"
  ]
 },
 {
  "id": "hiring-manager",
  "name": "Hiring manager round",
  "when": "Usually after the technical rounds (sometimes first); with the person you would report to",
  "duration": "30–60 minutes",
  "what": "The hiring manager decides whether you'd succeed on *their* team, with *their* problems. They assess:\n- **Fit to the team's actual work**: can you handle what's on the roadmap?\n- **Level calibration**: junior, mid or senior — how much guidance you need, how much scope you can own.\n- **Ownership and judgment**: how you prioritise, handle ambiguity and trade-offs, and deal with stakeholders.\n- **Motivation and career goals**: will you stay engaged and grow here?\n- **Working relationship**: would they enjoy working with you?\nExpect a mix of project discussion, a light design or \"how would you approach…\" question, behavioral questions and a two-way conversation about the role.",
  "steps": [
   {
    "h": "Research the team and product",
    "say": "\"Before the call I read the product pages, recent engineering blog posts and the job description again, and I note two or three problems the team probably has.\"",
    "tip": "Specific knowledge about their product turns a generic interview into a working conversation."
   },
   {
    "h": "Tailor your intro to their problems",
    "say": "\"I've spent two years taking RAG and agent features from pilot to production — evaluation, latency and cost work — which sounds close to what this team is doing with [product].\"",
    "tip": "Same facts as your recruiter intro, but framed around what this manager needs."
   },
   {
    "h": "Ask early what success looks like",
    "say": "\"What would you need this person to have achieved in the first six months for you to say it was a great hire?\"",
    "tip": "Asking early lets you shape the rest of your answers around their actual needs."
   },
   {
    "h": "Show how you would approach their problem",
    "say": "\"If the goal is getting the support bot from pilot to production, in the first month I'd want to understand where it fails today — from traces and a labelled sample — before changing anything.\"",
    "tip": "Diagnose before prescribing. Managers look for people who measure first and don't rewrite everything in week one."
   },
   {
    "h": "Discuss how you work",
    "say": "\"When priorities clash, I make the trade-off explicit with the stakeholders and write it down. I share progress weekly with a short note: done, next, risks.\"",
    "tip": "Managers want low-maintenance, high-ownership people. Concrete habits are more convincing than adjectives."
   },
   {
    "h": "Be clear about your goals",
    "say": "\"In two to three years I want to be leading the technical direction of a Gen AI product area. This role's scope would get me there by owning a system end to end.\"",
    "tip": "Goals that line up with what the role offers reassure the manager that you'll stay and grow."
   },
   {
    "h": "Ask strong questions and close",
    "say": "\"What's the biggest technical risk on the roadmap? How does the team decide between building in-house and using vendor APIs? Is there anything in my background that gives you pause?\"",
    "tip": "The last question gives you a chance to address a concern before the decision is made."
   }
  ],
  "example": {
   "q": "We need to get our LLM customer-support bot from pilot to production in one quarter. How would you approach your first 90 days?",
   "walkthrough": "**Clarify first.** \"Can I ask a few things? What does the pilot handle today, and for how many users? What does 'production' mean for you — all customers, all languages, specific deflection or satisfaction targets? What's blocking it today: quality, latency, cost, or trust from the support team?\"\n\nThe manager explains: the pilot serves 5% of chat traffic in English; quality is uneven; the support leadership doesn't trust it yet; the target is 50% of traffic with a deflection-rate goal and no drop in customer satisfaction.\n\n**Days 1–30: understand and measure.** \"First, I'd read traces and label a sample of a few hundred real conversations by outcome and failure type — wrong retrieval, outdated policy, tone, should-have-escalated. That tells us where to spend effort. In parallel, I'd build a regression eval set from those conversations with the support team, so improvements are measurable and the support leaders help define 'good'. I'd also set up dashboards for deflection, escalation, satisfaction, latency and cost per conversation. Deliverable at day 30: a failure breakdown, a baseline on the eval set, and a prioritised plan agreed with support leadership.\"\n\n**Days 31–60: fix the biggest failure modes.** \"Typically retrieval and escalation. For example, add metadata filtering so outdated policies aren't retrieved, improve the handoff so the bot escalates on frustration or sensitive topics, and tighten the prompt. Every change goes through the eval gate. Expand to 15–20% of traffic behind a feature flag.\"\n\n**Days 61–90: scale safely.** \"Ramp to 50% in steps with an A/B comparison of satisfaction against human-only chats, define rollback triggers, add cost controls like routing simple intents to a smaller model, and document an on-call runbook. Hand the support team a weekly quality report so trust is built on data.\"\n\n**Risks and communication.** \"Main risks: new policy content not ingested in time, and satisfaction dropping in edge cases. I'd send a weekly one-page update: metrics, changes, next steps and risks.\"\n\n**Manager:** \"What if leadership wants 50% by day 45?\" — \"I'd show the eval results and the risk, propose a faster ramp on the intents where quality is already proven, and keep the rest with humans. That gives most of the business value early without betting on the weakest areas.\"\n\n*Why it's strong: asked what 'production' means, measured before changing, involved the stakeholders whose trust was the blocker, had concrete milestones, and handled pressure with a data-based compromise.*"
  },
  "dos": [
   "Research the team's product and likely problems",
   "Frame your experience around their needs",
   "Ask what success in 6 months looks like",
   "Show a measure-first, stakeholder-aware approach",
   "Describe concrete working habits (updates, trade-off notes)",
   "Ask whether they have any concerns about your background"
  ],
  "donts": [
   "Don't treat it as a casual chat; it's often the deciding round",
   "Don't promise to rewrite their system in your first week",
   "Don't speak negatively about previous managers",
   "Don't give career goals that don't fit the role",
   "Don't skip asking questions at the end",
   "Don't overstate your level; it leads to the wrong expectations"
  ]
 },
 {
  "id": "client-round",
  "name": "Client / managerial round at services firms",
  "when": "At IT services and consulting firms (for example TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini, LTIMindtree, HCLTech), after the internal technical rounds — often before you're placed on a specific client project. A techno-managerial round plays a similar role.",
  "duration": "30–60 minutes, with the client's technical lead or manager, or a senior manager from the firm",
  "what": "The question behind this round: **can we put you in front of the client?** It assesses:\n- **Communication**: clear, structured, jargon-appropriate explanations for business and technical people.\n- **Stack match**: hands-on depth in what the project uses (for example Azure OpenAI and AI Search, AWS Bedrock, Databricks, Copilot Studio, LangChain/LangGraph).\n- **Consulting mindset**: clarifying requirements, thinking in business outcomes, PoC → pilot → production.\n- **Delivery and management**: estimating, handling scope change, risks, escalation, working across onsite and offshore teams.\n- **Governance**: security, data privacy and residency, responsible AI — clients care a lot about these.\nCandidates often report this round as harder than the internal ones because the client is evaluating you as a resource they will pay for.",
  "steps": [
   {
    "h": "Learn the client and the stack beforehand",
    "say": "\"Could you tell me which client domain and tech stack this project is in, so I can prepare?\"",
    "tip": "Ask your recruiter or internal HR. Knowing it's an insurance client on Azure changes which examples you use."
   },
   {
    "h": "Start with the business outcome",
    "say": "\"The goal here is to reduce claim handling time while keeping decisions auditable — so the solution needs to be accurate, explainable and traceable to source documents.\"",
    "tip": "Clients buy outcomes, not frameworks. Restate their goal in business terms before proposing technology."
   },
   {
    "h": "Clarify requirements like a consultant",
    "say": "\"Who are the users? What volume of documents per day? What does 'good enough' look like for them? Are there compliance requirements — PII, data residency, audit trails? What systems must it integrate with?\"",
    "tip": "Good questions are themselves a signal. They show you won't build the wrong thing on their budget."
   },
   {
    "h": "Propose a phased delivery",
    "say": "\"I'd suggest a 4–6 week proof of concept on a representative sample with agreed success metrics, then a pilot with one team, then production rollout with monitoring and support.\"",
    "tip": "Phasing reduces client risk and is how most Gen AI engagements are actually run. Tie each phase to an exit criterion."
   },
   {
    "h": "Cover governance and responsible AI",
    "say": "\"Data stays in the client's tenant and region, we use private networking and role-based access, PII is masked in logs, and every output carries its sources for audit. A human reviews decisions that affect customers.\"",
    "tip": "For regulated clients (banking, insurance, healthcare) this often matters more to the client than model choice."
   },
   {
    "h": "Handle scope change and conflict professionally",
    "say": "\"If the client adds scope mid-sprint, I'd acknowledge the need, assess the impact on timeline and effort, and take it to the change-request process with my manager, rather than silently absorbing it or refusing.\"",
    "tip": "Questions about onsite–offshore coordination, escalation and scope creep are common in this round. Show you protect both the client relationship and the delivery."
   },
   {
    "h": "Estimate honestly and close with questions",
    "say": "\"Based on what I know, the PoC is about four weeks for two engineers; the main uncertainty is document quality. Could you tell me more about the team I'd be working with and how success will be reviewed?\"",
    "tip": "Honest estimates with stated assumptions build more trust than optimistic ones. Asking about the project shows commitment."
   }
  ],
  "example": {
   "q": "Our insurance claims team wants to use Gen AI to summarise claim documents and flag missing information. How would you deliver this?",
   "walkthrough": "**Business outcome.** \"So the goal is to cut the time an adjuster spends reading a claim file, and to catch missing documents early so claims aren't delayed. I'd want the summaries to be accurate and traceable, since adjusters make decisions on them.\"\n\n**Clarify.** The candidate asks: How many claims per day and pages per claim? Which document types — forms, medical reports, photos, emails? Is there a checklist of required documents per claim type? Which cloud are you on? Any data residency rules? Who reviews the output? The client says: about 2,000 claims a day, 20–80 pages each, mostly scanned PDFs, Azure, data must stay in-country, and adjusters will review every summary.\n\n**Proposed solution.** \"Documents land in storage and trigger a pipeline: OCR and layout extraction with a document intelligence service, classification of each document by type, then extraction of key fields into a structured schema — dates, amounts, policy number, diagnosis codes — using an LLM with structured output. A rules engine compares the extracted document types against the required checklist for that claim type, so 'missing information' is deterministic and explainable rather than left to the LLM. Finally the LLM writes a summary where every statement links back to the page it came from. Everything runs in the client's Azure tenant in-region, with private endpoints.\"\n\n**Phases.** \"A 4–6 week PoC on 200 historical claims, with success defined together: field-extraction accuracy, the share of summaries adjusters rate as usable, and time saved per claim. Then a pilot with one adjuster team, then rollout with monitoring.\"\n\n**Governance.** \"PII masked in logs, role-based access, human review of every summary, audit logs linking each summary to model version and source pages.\"\n\n**Scope-change question.** The client manager asks: \"Midway through, we'll probably want it to recommend approve or reject.\" Candidate: \"That's a different risk level — it affects customers directly and may have regulatory implications. I'd treat it as a separate phase with its own evaluation, fairness checks and compliance review, and raise it formally through change control so timelines stay realistic.\"\n\n**Estimate.** \"PoC: two engineers for about five weeks, assuming we get sample data in week one. The biggest risk is scan quality; I'd test that in the first week.\"\n\n*Why it's strong: business-first, clarifying questions, deterministic checks where the client needs explainability, data residency respected, phased plan with measurable exit criteria, and a professional answer to scope creep.*"
  },
  "dos": [
   "Find out the client's domain and stack before the round",
   "Lead with business outcomes, then technology",
   "Propose PoC → pilot → production with success criteria",
   "Bring up security, data residency and responsible AI proactively",
   "Explain how you handle scope change and escalation",
   "Give estimates with assumptions and risks",
   "Keep explanations clear for non-technical listeners"
  ],
  "donts": [
   "Don't drown a business stakeholder in jargon",
   "Don't promise accuracy or timelines you can't back up",
   "Don't say yes to every scope change on the spot",
   "Don't ignore integration with the client's existing systems",
   "Don't let an LLM make high-stakes decisions without human review",
   "Don't speak negatively about the client's current setup"
  ]
 },
 {
  "id": "offer-negotiation",
  "name": "Salary negotiation and offer stage",
  "when": "After the final round: verbal offer, written offer, negotiation, acceptance, resignation and notice period",
  "duration": "One or more calls and emails over a few days to a few weeks",
  "what": "The company wants to know you'll accept, at a package within their band. You want the best total package, the right level and title, and a workable start date. Components to understand:\n- **Fixed / base salary**: the part you are sure to get.\n- **Variable / bonus**: target percentage and how it's actually paid out.\n- **Joining or sign-on bonus**: often with a clawback if you leave within a period.\n- **Equity**: RSUs (public companies) or stock options/ESOPs (startups) — grant size, vesting schedule, cliff, and for options the strike price.\n- **Benefits**: health insurance, retirement contributions, leave, learning budget, relocation, remote allowances.\n- **Notice period and buyout** (important in India, where 60–90 day notice periods are common).\nNegotiation is expected at most companies. Done politely and with data, it rarely harms an offer.",
  "steps": [
   {
    "h": "Avoid naming the first number when you can",
    "say": "\"I'm very interested in the role. Before I share a number, could you tell me the range for this level?\"",
    "tip": "If you must give a number, give a researched range whose bottom you'd happily accept. Research salary data sites, peers and recruiters for your level and city."
   },
   {
    "h": "Get the full offer in writing and understand it",
    "say": "\"Thank you, I'm excited about this. Could you send the full breakdown — fixed, variable, bonus, equity and vesting, and benefits — so I can review it properly?\"",
    "tip": "Compare offers on total compensation and on what is guaranteed. A large variable component or unvested equity is worth less than the same amount in fixed pay."
   },
   {
    "h": "Express enthusiasm, then ask",
    "say": "\"I'm keen to join, and I'd like to make this work. Based on the scope of the role and market data for this level, I was hoping for a fixed salary closer to [X]. Is there flexibility?\"",
    "tip": "Make it clear you want to join; recruiters push harder internally for candidates who are likely to accept."
   },
   {
    "h": "Use real leverage honestly",
    "say": "\"I have another offer at [Y] total. I'd prefer to join you because of the team and the problems, so I wanted to see if you can get closer.\"",
    "tip": "Only mention offers you actually have; recruiters may ask for proof. Interview performance, specialised skills and level calibration are also legitimate levers."
   },
   {
    "h": "Negotiate the whole package, not just base",
    "say": "\"If the fixed component is at its limit, could we look at a joining bonus, a notice-period buyout, a higher equity grant, or a review at six months?\"",
    "tip": "Bands for base pay are often fixed by level, but joining bonuses, equity, title or level, start date and remote terms can have more room."
   },
   {
    "h": "Ask for time and a deadline",
    "say": "\"Thank you. Could I have until Friday to review it with my family?\"",
    "tip": "A few days is a normal request. Exploding offers with very short deadlines are a pressure tactic; ask politely for reasonable time."
   },
   {
    "h": "Accept cleanly, then resign professionally",
    "say": "\"I'm happy to accept. Please send the final offer letter and I'll confirm my start date once I've formally resigned.\"",
    "tip": "Get every agreed change in the written offer before resigning. Resign politely, offer a proper handover, and don't accept an offer you plan to back out of — reneging damages your reputation with recruiters who move between companies."
   }
  ],
  "example": {
   "q": "We'd like to offer you [X] fixed plus a [Y]% variable bonus. What do you think?",
   "walkthrough": "**Candidate:** \"Thank you — I'm really excited about the team and the work on the support platform. Could you send me the full breakdown in writing, including the variable component's payout history, any equity, the joining bonus if there is one, and the benefits? I'd like to review it properly.\"\n\n*Enthusiasm first, then the full picture. No reaction to the number yet.*\n\n**Next day, after research.** The candidate compares the offer with salary data for the level and city, and with a second offer they hold. They notice: fixed pay is below the market range they found, the variable part has paid out below target in recent years according to the recruiter's own answer, and there's no joining bonus, while their notice period is 90 days.\n\n**Candidate (call):** \"I've reviewed it and I'd like to make this work. Two things. First, based on market data for this level and the system-design scope we discussed, I was hoping for fixed pay closer to [X + 15%]. I also have an offer at about that level, though I'd prefer to join you because of the team. Second, my notice period is 90 days. If you need me sooner, a joining bonus that covers a notice buyout would help me get released earlier.\"\n\n**Recruiter:** \"The band for this level caps fixed pay at [X + 8%].\"\n\n**Candidate:** \"I understand bands are fixed. If fixed can go to [X + 8%], could we bridge the rest with a joining bonus, and could you confirm the level? If my interviews supported the next level, I'd love to discuss that too.\"\n\n**Recruiter (two days later):** \"We can do [X + 8%] fixed and a joining bonus of [Z], repayable if you leave within 12 months. The level stays the same.\"\n\n**Candidate:** \"That works for me. Could you also add a compensation review at the end of the first year? If that's possible, I'm happy to accept once I have the updated letter.\"\n\n**Outcome.** The candidate gets the written letter with all changes, then resigns, offers a full handover, and asks their current employer about early release.\n\n*Why it's strong: enthusiasm signalled throughout, decisions based on the written breakdown, honest leverage, flexibility on structure when the base hit the band limit, and nothing resigned until everything was in writing.*"
  },
  "dos": [
   "Research market ranges for your level and city before any number is discussed",
   "Get the complete offer breakdown in writing",
   "Compare offers on total and guaranteed compensation",
   "Negotiate politely with data and say you want to join",
   "Use joining bonus, equity, level, start date and buyout as levers",
   "Get every agreed change in the final letter before resigning"
  ],
  "donts": [
   "Don't bluff about competing offers",
   "Don't accept on the spot under pressure",
   "Don't negotiate only on base when the band is capped",
   "Don't value unvested equity or variable pay as if it were guaranteed",
   "Don't resign before you have the final written offer",
   "Don't accept an offer you plan to renege on"
  ]
 }
];
