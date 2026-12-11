window.COMPANIES = window.COMPANIES || [];
window.COMPANIES.push(...[
 {
  "name": "TCS (Tata Consultancy Services)",
  "role": "AI Engineer / GenAI Engineer, Associate Systems Engineer (AIML)",
  "src": [
   "R1_DF_TCS",
   "R1_IQ_TCS",
   "R1_GD_TCS"
  ],
  "rounds": [
   "Screening or online assessment (aptitude + coding for walk-in/campus drives)",
   "Technical with live coding: Python (decorators, private vs protected attributes, FastAPI auth, nested JSON validation), ML basics (K-means++, KNN from scratch, metrics)",
   "GenAI round: RAG end to end, chunking methods, generation parameters, function calling, LangGraph state, Azure AI Search / re-rankers / Copilot Studio",
   "System design: RAG over mixed Excel + documents, access control in vector search, serving",
   "Behavioral: resume walkthrough, hallucination-in-production story, onsite–offshore scope change; final panels with architects and sometimes a client round",
   "Fresher AIML reports: ML vs DL, types of learning, types of AI agents, leap-year code, linked lists"
  ],
  "tips": [
   "Be able to write a basic RAG pipeline from scratch in Python",
   "Know Azure services (Azure OpenAI, AI Search) — they come up often",
   "Don't prepare only ML theory: core CS and coding are tested too",
   "Justify every design choice and mention governance/access control"
  ]
 },
 {
  "name": "Wipro",
  "role": "AI/ML Engineer, GenAI Engineer",
  "src": [
   "R1_GD_WIPRO",
   "R1_DF_WIPRO",
   "R1_IQ_WIPRO"
  ],
  "rounds": [
   "HR screen",
   "Technical 1: self-intro, GenAI basics, Python (two coding problems), APIs, RAG, chunking, re-ranking, RAG evaluation, LoRA, attention",
   "Technical 2: deeper dive into your stack and how you took a project to production",
   "Client round (reported as harder than internal rounds) or managerial round",
   "Some GenAI roles start with an automated assessment before live coding"
  ],
  "tips": [
   "Know transformer internals well enough to say what changes if you swap encoder/decoder blocks",
   "Be ready to justify your chunk size and why a vector DB was needed",
   "Expect an open case question (e.g., how AI powers autonomous vehicles)"
  ]
 },
 {
  "name": "HCLTech",
  "role": "Gen AI Engineer / AI Engineer",
  "src": [
   "R1_GD_HCL",
   "R1_IQ_HCL"
  ],
  "rounds": [
   "HR / telephonic screen",
   "Technical 1: GenAI, ML, DL and Python fundamentals",
   "Technical 2: RAG, LangChain, agents; project deep dive",
   "Some drives use a hands-on round: a hackathon (pick one of three problems such as an ML model, a preprocessing pipeline or an LLM chatbot) or machine coding of a RAG app with a vector DB",
   "Techno-managerial round"
  ],
  "tips": [
   "Be ready to defend model choices (e.g., 85% vs 82% accuracy trade-offs)",
   "Know how to parse PDFs without framework loaders",
   "Some roles expected 3+ years of experience"
  ]
 },
 {
  "name": "Tech Mahindra",
  "role": "AI Engineer, Generative AI Architect",
  "src": [
   "R1_IQ_TECHM",
   "R1_GD_TECHM",
   "R1_GD_TECHM_ARCH"
  ],
  "rounds": [
   "Screening",
   "Two technical rounds: Python plus AI concepts and design; project architecture, trade-offs, hallucination handling",
   "Client round focused on cloud and system design",
   "HR: handling pressure, culture fit",
   "Architect role: three rounds including GenAI chatbot / NLP use-case discussion"
  ],
  "tips": [
   "Reasoning about your own projects matters more than whiteboard drills",
   "Prepare stories on reducing hallucinations and working under pressure"
  ]
 },
 {
  "name": "Persistent Systems",
  "role": "Senior AI/ML Engineer, GenAI Engineer",
  "src": [
   "R1_GD_PSL",
   "R1_IQ_PSL",
   "R1_DF_PSL_LIST"
  ],
  "rounds": [
   "Technical conversation on the technologies used in your projects",
   "Retrieval-quality improvement discussion and a simple Python task (e.g., string reversal)",
   "Question lists tagged for the company also cover recommendation-system design, GAN/VAE/diffusion comparison, cloud ML inference design and sampling algorithms"
  ],
  "tips": [
   "Stay composed and explain choices clearly",
   "Know concrete levers for improving RAG retrieval"
  ]
 },
 {
  "name": "Genpact",
  "role": "AI Engineer, Data Scientist, GenAI Intern",
  "src": [
   "R1_DF_GENPACT",
   "R1_GD_GENPACT_DS",
   "R1_GD_GENPACT"
  ],
  "rounds": [
   "Screening",
   "Technical: coding (streams, trees, string optimization), system design and AI (RAG for hallucination control, long-document summarization, RLHF feedback loops)",
   "Behavioral (pivots due to data limits, prioritization)",
   "Data Scientist roles: about four rounds including two technical rounds on SQL, ML, AWS and Power BI, plus NLP/BERT from your resume",
   "Intern roles: resume projects plus OOP, OS and networking basics"
  ],
  "tips": [
   "Clarify requirements and SLOs before designing",
   "Use STAR for behavioral answers",
   "Know NLP evaluation metrics and what model collapse means"
  ]
 },
 {
  "name": "Mphasis",
  "role": "Java Gen AI Engineer",
  "src": [
   "R1_GD_MPHASIS"
  ],
  "rounds": [
   "Hackathon: build an AI-powered incident root-cause analyzer",
   "Technical round reviewing your hackathon solution",
   "Architecture round"
  ],
  "tips": [
   "Be ready for scale questions such as sorting a 100-million-row CSV with limited memory"
  ]
 },
 {
  "name": "Hexaware",
  "role": "Gen AI Data Scientist, Python Gen AI Engineer, Lead AI Engineer",
  "src": [
   "R1_GD_HEX",
   "R1_GD_HEX2",
   "R1_GD_HEX3",
   "R1_DF_HEX"
  ],
  "rounds": [
   "Some roles start with an AI-tool / AI-led screening interview (a lead role's first round was entirely about fine-tuning)",
   "L1: theory plus coding — chunking strategies, hybrid search, self-attention",
   "L2: Python coding plus GenAI and agentic AI",
   "Other topics: embeddings used in your project, SOLID principles, FastAPI, multimodal/voice RAG, long-running LLM calls"
  ],
  "tips": [
   "Know the difference between a framework (LangChain) and an embedding model",
   "Understand what happens under LangChain calls",
   "Revise OOP and SOLID, especially dependency inversion"
  ]
 },
 {
  "name": "Tiger Analytics",
  "role": "AI Engineer, AI/ML Engineer",
  "src": [
   "R1_IQ_TIGER",
   "R1_GD_TIGER_AIML",
   "R1_GD_TIGER_AIE"
  ],
  "rounds": [
   "HR screen (~30 min)",
   "Technical 1 (45–60 min): prompt engineering, transformers, RAG, AWS, projects; some reports start with DSA (factorial, 3-sum)",
   "Technical 2: LLM temperature, prompt caching, RAG evaluation, transformer maths, deployment types and rollback, agentic AI",
   "Alternative tracks: AI-proctored coding, virtual ML/DL round, in-person RAG round (~3 hours)",
   "Campus: online aptitude + coding, then a Python interview (yield, decorators, comprehensions, two-sum); HR"
  ],
  "tips": [
   "Know RAG end to end including troubleshooting",
   "Refresh DSA basics",
   "Be able to explain transformer maths step by step"
  ]
 },
 {
  "name": "Tredence",
  "role": "Data Scientist, GenAI / AI Engineer",
  "src": [
   "R1_GD_TREDENCE",
   "R1_DF_TREDENCE",
   "R1_IQ_TREDENCE"
  ],
  "rounds": [
   "Data Scientist: two virtual exams (MCQ + three coding questions, and a communication test), then two technical rounds and HR",
   "GenAI: intro plus your latest agentic project; RAG fundamentals with a practical task; LangGraph vs LangChain; retrieval returning near-duplicate chunks",
   "Prompt-writing exercise for a complex use case without input files",
   "SQL (averages, joins) and easy Python (palindrome, factorial)"
  ],
  "tips": [
   "State assumptions explicitly in open-ended tasks",
   "Communication is weighted as much as code",
   "Ask clarifying questions before designing"
  ]
 },
 {
  "name": "ZS Associates",
  "role": "Advanced Data Scientist",
  "src": [
   "R1_GD_ZS"
  ],
  "rounds": [
   "Aptitude round",
   "Live coding",
   "Technical: projects, resume, ML, DL, production pipelines, a puzzle"
  ],
  "tips": [
   "Be ready to explain how your data-science work runs in production"
  ]
 },
 {
  "name": "Quantiphi",
  "role": "Machine Learning Engineer",
  "src": [
   "R1_GD_QUANT",
   "R1_PH_QUANT"
  ],
  "rounds": [
   "Campus test: aptitude, CS fundamentals, coding",
   "Technical 1: resume and ML fundamentals (tokenization, fine-tuning, ML lifecycle)",
   "Technical 2: architectures and frameworks (BERT, encoder–decoder, autoregressive models)",
   "HR: reasoning behind your model choices; puzzles",
   "Experienced hires: screening with metric definitions (e.g., p99), technical coding + theory, hiring-manager design discussion"
  ],
  "tips": [
   "Clarify constraints in design discussions and say what breaks at 10x load",
   "Know BERT and transformer architecture in detail"
  ]
 },
 {
  "name": "Mu Sigma",
  "role": "Data Scientist (campus)",
  "src": [
   "R1_GD_MUSIGMA"
  ],
  "rounds": [
   "Online assessment",
   "AI bot interview (20–25 min)",
   "Personal interview: case study and maths",
   "HR"
  ],
  "tips": [
   "Your project is always discussed",
   "Prepare client-handling stories and SQL optimization"
  ]
 },
 {
  "name": "Sigmoid",
  "role": "Senior Data Scientist, Data Scientist",
  "src": [
   "R1_GD_SIGMOID_SDS",
   "R1_GD_SIGMOID_DS"
  ],
  "rounds": [
   "Online test: Python with pandas/NumPy under time pressure (one report: 7 questions in 30 minutes)",
   "Technical: classical ML and GenAI (XGBoost, random forests, hypothesis testing, RAG)",
   "Project discussion, including how you would solve it without GenAI",
   "Case: plan and estimate a client engagement",
   "HR"
  ],
  "tips": [
   "Practise pandas/NumPy speed",
   "Have at least one strong non-GenAI project ready"
  ]
 },
 {
  "name": "Publicis Sapient",
  "role": "Senior Associate Data Scientist (AI & Analytics), AI Engineer",
  "src": [
   "R1_GD_PS",
   "R1_DF_PS"
  ],
  "rounds": [
   "Online screening from data-science basics to agentic AI plus two coding questions",
   "Case study: build an AI application using open-source LLM endpoints",
   "Technical discussion",
   "HR (whole process about three weeks)"
  ],
  "tips": [
   "Prepare an end-to-end open-source LLM architecture with cost and serving choices",
   "Know imbalanced data, feature selection and how to measure business success"
  ]
 },
 {
  "name": "IBM (India)",
  "role": "AI Engineer, Cloud & AI Engineer",
  "src": [
   "R1_TARO_IBM",
   "R1_GD_IBM",
   "R1_LC_IBM"
  ],
  "rounds": [
   "HackerRank assessment: two DSA problems plus two SQL/database queries",
   "Technical: projects, Python, ML, DL, RAG, LLMs, performance metrics",
   "Cloud & AI role: Docker/Kubernetes, linked lists, Helm, REST vs gRPC, TLS vs mTLS, vector DBs, semantic similarity, palindromes",
   "Senior manager + architect round; Pune reports had an in-office technical + managerial round"
  ],
  "tips": [
   "Cloud-native fundamentals matter for Cloud & AI roles",
   "Prepare to explain integrating ML into enterprise systems"
  ]
 },
 {
  "name": "NTT Data",
  "role": "Gen AI Engineer",
  "src": [
   "R1_GD_NTT",
   "R1_DF_NTT"
  ],
  "rounds": [
   "Credential/HR screen",
   "Technical assessment and sessions with senior engineers (online or in person)",
   "Topics: choosing ML algorithms, deploying an agent in an MVC app, caching, RAG vs training from scratch, privacy in pipelines"
  ],
  "tips": [
   "Be ready to explain how agents plug into existing application architectures"
  ]
 },
 {
  "name": "Virtusa",
  "role": "Gen AI Engineer",
  "src": [
   "R1_GD_VIRTUSA"
  ],
  "rounds": [
   "Technical: project description, a small coding task (Armstrong number), LLMs, AWS, deployment and chunking strategy"
  ],
  "tips": [
   "Revise number-based coding warm-ups and AWS GenAI services"
  ]
 },
 {
  "name": "Birlasoft",
  "role": "Gen AI Lead",
  "src": [
   "R1_GD_BIRLA"
  ],
  "rounds": [
   "Technical 1: coding plus ML/data science (e.g., correlation), LangChain, projects",
   "Technical 2: software engineering and system design"
  ],
  "tips": [
   "Leads are also tested on software-engineering fundamentals"
  ]
 },
 {
  "name": "Zensar Technologies",
  "role": "AI Engineer Intern",
  "src": [
   "R1_GD_ZENSAR"
  ],
  "rounds": [
   "Aptitude + technical MCQ",
   "Hackathon: build a full-stack app",
   "Group discussion",
   "System design on a problem statement (DS, Java, OOP, AI)"
  ],
  "tips": [
   "Practise building a small full-stack app quickly"
  ]
 },
 {
  "name": "EXL",
  "role": "Data Scientist",
  "src": [
   "R1_GD_EXL"
  ],
  "rounds": [
   "Technical: Python, ML, AI, project end to end",
   "Fit round",
   "HR including negotiation"
  ],
  "tips": [
   "Have a crisp answer to why you want to work in Generative AI"
  ]
 },
 {
  "name": "BCG X",
  "role": "AI Engineer",
  "src": [
   "R1_IQ_BCG",
   "R1_GD_BCG"
  ],
  "rounds": [
   "Recruiter call (~10 min)",
   "CodeSignal General Coding Assessment: four LeetCode-style questions",
   "Live coding: an algorithm problem plus SQL (joins, group by)",
   "Two technical case interviews (designing a digital/AI system; how a client could benefit from its data)",
   "Behavioral / HR with motivation questions"
  ],
  "tips": [
   "Talk through hash-map and heap solutions aloud",
   "Know RAG and chunking basics",
   "Name the Python libraries and agent tools you'd use"
  ]
 },
 {
  "name": "McKinsey (QuantumBlack)",
  "role": "Agentic AI Engineer",
  "src": [
   "R1_DF_MCK"
  ],
  "rounds": [
   "Online assessment",
   "Technical Experience Interview",
   "Live code pairing (heaps, graphs, SQL)",
   "Final ML/GenAI case interviews plus Personal Experience Interview"
  ],
  "tips": [
   "Think aloud",
   "Don't neglect algorithms, graphs and SQL",
   "Use STAR for experience questions"
  ]
 },
 {
  "name": "Thoughtworks",
  "role": "Senior AI Engineer",
  "src": [
   "R1_TARO_TW"
  ],
  "rounds": [
   "Technical: production GenAI, RAG design, evaluation, guardrails, client delivery",
   "Leadership and culture",
   "Account fit"
  ],
  "tips": [
   "Confirm with the recruiter that the position's headcount is approved"
  ]
 },
 {
  "name": "PwC",
  "role": "AI Engineer Associate, Full Stack AI Engineer, GenAI Engineer",
  "src": [
   "R1_GD_PWC",
   "R1_GD_PWC2"
  ],
  "rounds": [
   "Async technical assessment, then two video calls with a partner/director (case study and technical)",
   "Full-stack AI panel: GenAI (RAG, retriever pipeline code) plus frontend JavaScript",
   "GenAI Chennai report: in-depth RAG flow, RAG performance, ML/DL, SQL and Python"
  ],
  "tips": [
   "Be ready to write retriever code live",
   "Full-stack roles also test JavaScript fundamentals"
  ]
 },
 {
  "name": "Coforge",
  "role": "QA / Technical Manager (GenAI usage)",
  "src": [
   "R1_GD_COFORGE"
  ],
  "rounds": [
   "Two leadership panels discussing how you use GenAI day to day or in your framework"
  ],
  "tips": [
   "Have concrete examples of GenAI in your own workflow"
  ]
 }
]);
