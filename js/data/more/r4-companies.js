// r4 companies: round structures and tips from pages read
window.COMPANIES = window.COMPANIES || [];
window.COMPANIES.push(...[
 {
  "name": "EPAM Systems",
  "role": "Senior AI Engineer",
  "src": [
   "R4_LC_EPAM"
  ],
  "rounds": [
   "Round 1: technical deep dive on RAG and agentic AI: walk through a financial-domain RAG project, Graph RAG, adaptive retrieval, a human-in-the-loop agent scenario, an async Python coding problem, and how to evaluate retrieval and generation",
   "Round 2: hands-on and system design: FastAPI with Pydantic, retries, timeouts and error handling, MLflow for evaluation and experiment tracking, serverless versus AKS deployment, LangGraph ReAct agents and state reducers, LangSmith observability",
   "Round 3: managerial: past projects, cloud deployment, evaluation and observability in production",
   "HR round: compensation, role expectations and culture fit"
  ],
  "tips": [
   "Be ready to defend design choices in your own RAG/agent projects end to end, including evaluation",
   "Know LangGraph state handling (reducers) and how you trace and debug agents in production",
   "Expect practical Python: async code, FastAPI services, retries and timeouts"
  ]
 },
 {
  "name": "Databricks",
  "role": "GenAI Engineer",
  "src": [
   "R4_DF_DATABRICKS"
  ],
  "rounds": [
   "Technical vetting, then multi-stage engineering assessments",
   "Project deep-dive first, followed by system design and behavioral interviews",
   "Technical focus areas reported: LLM inference latency and throughput, GPU memory efficiency, batching trade-offs, profiling bottlenecks, sharding and multi-node communication, fault tolerance, load balancing heterogeneous requests, MoE serving, quantization trade-offs"
  ],
  "tips": [
   "Describe work as problem, intervention and measurable result",
   "Discuss pros and cons of alternatives and explain why you chose your approach",
   "Ground answers in real experience; mention open-source work or papers if relevant",
   "Practise explaining technical trade-offs to non-engineers"
  ]
 },
 {
  "name": "Databricks",
  "role": "AI Engineer",
  "src": [
   "R4_IQ_DATABRICKS"
  ],
  "rounds": [
   "Recruiter screen",
   "Technical phone screen: algorithms and data structures plus AI model training and evaluation",
   "Take-home assignment",
   "Onsite loop: technical deep-dives, system design and behavioral",
   "Stakeholder interview"
  ],
  "tips": [
   "Research Databricks AI projects before interviewing",
   "Explain your reasoning out loud",
   "In the take-home, focus on accuracy and clear code, and document your approach",
   "Use STAR for behavioral answers and show business impact"
  ]
 }
]);
