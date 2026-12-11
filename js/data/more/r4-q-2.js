// r4 questions part 2: RAG, vector DBs, agents, frameworks, eval, inference, LLMOps, safety, cloud
window.QB = window.QB || [];
window.QB.push(...[
{
"t": "frameworks",
"d": "E",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What are output parsers in LangChain, and how do you get structured output reliably?",
"a": "**Output parsers** turn the model's raw text into something your code can use:\n- `StrOutputParser` — plain string.\n- `JsonOutputParser` / `PydanticOutputParser` — parse JSON and validate against a schema; they can add format instructions to the prompt.\n- `CommaSeparatedListOutputParser`, XML parsers, and fixing parsers such as `OutputFixingParser` (ask an LLM to repair bad output) or retry parsers.\n**Modern, more reliable approach:** `model.with_structured_output(MySchema)` where `MySchema` is a Pydantic model, TypedDict or JSON Schema. LangChain uses the provider's native mechanism (tool calling or JSON-schema response format, with strict mode where supported), so the output is far more likely to be valid than parsing free text.\n```python\nclass Ticket(BaseModel):\n    category: Literal[\"billing\",\"bug\",\"other\"]\n    priority: int\nllm.with_structured_output(Ticket).invoke(\"App crashes on login, urgent\")\n```\n**Still do:** validate results, handle `None`/errors, keep schemas small and descriptive (field descriptions act as instructions), and add retries for transient failures.",
"k": [
"Parsers convert text to typed data",
"Pydantic/JSON parsers with format instructions",
"Prefer with_structured_output (native tool/JSON schema)",
"Validate and handle failures"
],
"f": [
"What does strict mode change?",
"How would you parse streaming JSON?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "In LangChain, what is the difference between a chain and an agent, and how does an agent choose which tool to use?",
"a": "- A **chain** is a fixed sequence of steps defined by the developer (prompt → model → parser, or retrieve → generate). The same path runs every time.\n- An **agent** uses an LLM to **decide at run time** which tool to call, with what input, and when to stop, looping until done.\n**How tool choice works:**\n1. Tools are defined with a name, description and argument schema (e.g. the `@tool` decorator reads the docstring and type hints).\n2. The model is bound to these tools (`model.bind_tools(tools)`), so the schemas are sent with every request via the provider's function-calling API.\n3. The model returns either a normal message or one or more `tool_calls` with arguments; the agent executor runs them and appends `ToolMessage` results.\n4. The loop continues until the model responds without tool calls or a limit is hit.\nSo the choice is made by the **LLM reading tool names and descriptions** in context; better descriptions and fewer, clearer tools give better selection. In LangChain v1, `create_agent` builds this loop on LangGraph, with middleware for things like summarisation, human approval and retries.",
"k": [
"Chain = fixed path; agent = LLM-chosen path",
"Tools: name, description, schema",
"bind_tools → tool_calls → execute → loop",
"Descriptions drive selection"
],
"f": [
"How do you limit the number of agent iterations?",
"How would you add human approval for one tool?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How is conversation memory handled in LangChain/LangGraph today, and how would you summarise long histories?",
"a": "**Legacy LangChain memory classes** (`ConversationBufferMemory`, `ConversationBufferWindowMemory`, `ConversationSummaryMemory`, `ConversationSummaryBufferMemory`, entity memory) stored history and injected it into prompts. They are deprecated in favour of LangGraph persistence.\n**Current approach:**\n- **Short-term (thread) memory:** a LangGraph **checkpointer** (in-memory, SQLite, Postgres, Redis) saves graph state, including the message list, per `thread_id`. Each new turn resumes the thread.\n- **Long-term memory:** a LangGraph **store** for cross-thread data (user preferences, facts) with namespaces and optional semantic search.\n**Keeping history within limits:**\n- **Trim:** keep the last N messages or the last X tokens (`trim_messages`), always keeping the system message and valid tool-call pairs.\n- **Summarise:** when history exceeds a threshold, have an LLM write a running summary of older turns, store it in state, and delete the summarised messages (LangChain v1 also offers summarisation middleware).\n- **Retrieve:** embed past turns and fetch only relevant ones.\nSummaries lose detail, so keep key entities and decisions explicitly in state rather than trusting the summary alone.",
"k": [
"Legacy memory classes deprecated",
"Checkpointer = per-thread short-term memory",
"Store = cross-thread long-term memory",
"Trim, summarise or retrieve history"
],
"f": [
"What breaks if you trim away a tool call but keep its result?",
"How would you store user preferences across sessions?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle",
"arch"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Explain LangGraph's core concepts: state, nodes, edges, conditional edges and reducers.",
"a": "LangGraph models an application as a **graph over shared state**.\n- **State:** a typed schema (TypedDict or Pydantic) that every node reads and updates, e.g. `{\"messages\": [...], \"plan\": ..., \"docs\": [...]}`.\n- **Nodes:** Python functions (or Runnables) that take state and return a **partial update**.\n- **Edges:** fixed transitions (`add_edge(\"retrieve\", \"generate\")`), with `START` and `END`.\n- **Conditional edges:** a routing function inspects state and returns the next node name, enabling branches and **cycles** (e.g. \"if the answer is ungrounded, go back to retrieve\").\n- **Reducers:** define how an update merges into a state key. Default is overwrite; `Annotated[list, add_messages]` or `operator.add` appends. Reducers are essential when parallel nodes write the same key.\n- **Compile** the graph with an optional **checkpointer** for persistence, enabling memory per thread, resumption, `interrupt()` for human-in-the-loop and time travel.\n- Other features: `Send` for dynamic fan-out (map-reduce), subgraphs, `Command` for combined update + goto, streaming of tokens and node updates.\nWhy it matters: explicit control flow with loops, durable state and inspectable execution, which plain LCEL chains don't provide.",
"k": [
"Typed shared state; nodes return partial updates",
"Edges, conditional edges, cycles",
"Reducers define merge semantics",
"Checkpointer enables memory, HITL, time travel"
],
"f": [
"Write a reducer that appends documents.",
"How would you implement map-reduce with Send?"
],
"s": [
"R4_LC_EPAM",
"R4_DS_GENAI",
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you implement a human-in-the-loop approval step in a LangGraph workflow?",
"a": "1. **Compile with a checkpointer** so state can be saved while waiting: `graph = builder.compile(checkpointer=PostgresSaver(...))`.\n2. **Pause** where approval is needed. In the node before the risky action, call `interrupt()` with the information the reviewer needs:\n```python\nfrom langgraph.types import interrupt, Command\ndef approve_refund(state):\n    decision = interrupt({\"action\": \"refund\", \"amount\": state[\"amount\"], \"reason\": state[\"reason\"]})\n    return {\"approved\": decision[\"approved\"]}\n```\nThe run stops and returns the interrupt payload to the caller; state is persisted under the `thread_id`.\n3. **Notify** the human (UI, Slack, email) with the payload.\n4. **Resume** with the human's decision: `graph.invoke(Command(resume={\"approved\": True}), config={\"configurable\": {\"thread_id\": tid}})`. The node continues from the interrupt with that value.\n5. Use a conditional edge to execute the action, revise, or end based on the decision.\nAlternatives: static breakpoints (`interrupt_before=[\"execute_refund\"]`), letting the human **edit state** before resuming, and LangChain v1's human-in-the-loop middleware for tool calls. Log every decision for audit and handle timeouts if nobody responds.",
"k": [
"Checkpointer is required",
"interrupt() pauses with a payload",
"Resume with Command(resume=...) on same thread_id",
"Edit state, breakpoints, audit, timeouts"
],
"f": [
"Why must the node before interrupt be idempotent?",
"How would you build the reviewer UI?"
],
"s": [
"R4_FV_MAS",
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "H",
"r": [
"genai",
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How would you implement a supervisor-worker multi-agent pattern in LangGraph?",
"a": "**Structure:**\n- **State:** `messages`, the original task, worker outputs, `next` (the chosen worker), step counter.\n- **Worker nodes:** each is an agent (e.g. built with `create_agent` or its own subgraph) with its own prompt and tools: `researcher`, `coder`, `analyst`. Each returns its result into state, often as a message tagged with its name.\n- **Supervisor node:** an LLM with structured output `{\"next\": \"researcher\" | \"coder\" | \"analyst\" | \"FINISH\", \"instructions\": ...}` that reads the conversation and decides who acts next.\n- **Edges:** `START → supervisor`; a **conditional edge** from supervisor to the chosen worker or `END`; every worker → supervisor.\n**Alternatives in LangGraph:** handoff tools (workers transfer control with `Command(goto=...)`), the prebuilt `langgraph-supervisor` helper, subgraphs per team for hierarchical setups, and `Send` to dispatch parallel workers.\n**Production concerns:**\n- Pass only what each worker needs (not the full message history) to control tokens.\n- Step and cost limits in state; loop detection.\n- Checkpointer for resumption, LangSmith tracing to see each routing decision.\n- Evaluate routing accuracy and final task success.",
"k": [
"Supervisor with structured routing output",
"Workers as nodes/subgraphs",
"Conditional edges back to supervisor until FINISH",
"Limit context per worker; budgets; tracing"
],
"f": [
"How would workers run in parallel?",
"When would you replace the supervisor with handoffs?"
],
"s": [
"R4_FV_MAS"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you use LangSmith (or Langfuse) to trace and debug a complex chain or a multi-agent run with 15+ LLM calls?",
"a": "**Set up tracing:** set the LangSmith environment variables (`LANGSMITH_TRACING=true`, API key, project), or use the `@traceable` decorator / OpenTelemetry for non-LangChain code. Langfuse works similarly with its callback handler or SDK decorators.\n**What a trace shows:** a tree of **runs/spans**: each chain, node, LLM call, retriever and tool, with inputs, outputs, latency, token usage, cost, errors and metadata. For multi-agent runs, nest each agent's calls under its node so you can follow handoffs.\n**Debugging workflow:**\n1. Filter traces by error, high latency, high cost or negative user feedback.\n2. Open the trace and find the first step that went wrong: wrong retrieval, wrong routing decision, malformed tool args, a prompt missing context.\n3. Open that LLM call in the **playground**, edit the prompt or model, and re-run with the exact inputs.\n4. Add the failing case to a **dataset**, and run evaluations (LLM-as-judge, custom code evaluators) before shipping the fix.\n**Tips:** add metadata (user, tenant, version, `thread_id`) and tags for filtering; mask PII before sending traces; sample in high-volume production; group runs into threads to see whole conversations.",
"k": [
"Env vars / @traceable / callbacks",
"Nested spans with inputs, outputs, tokens, cost, latency",
"Find first wrong step; replay in playground",
"Turn failures into datasets and evals; mask PII"
],
"f": [
"How would you trace a call across two services?",
"What would you alert on?"
],
"s": [
"R4_LC_EPAM",
"R4_FV_MAS",
"R4_DC_LANGCHAIN",
"R4_IGM_AGENTIC"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What are LlamaIndex's core abstractions, and when would you pick LlamaIndex?",
"a": "**LlamaIndex** is a data framework focused on connecting LLMs to your data (RAG, document agents).\n**Core abstractions:**\n- **Readers / LlamaHub connectors:** load data from files, databases, SaaS apps; **LlamaParse** for complex PDFs with tables.\n- **Documents and Nodes:** documents are split into **nodes** (chunks) with metadata and relationships (parent/child, previous/next).\n- **Ingestion pipeline:** transformations (splitters, metadata extractors, embeddings) with caching and docstore deduplication.\n- **Indexes:** `VectorStoreIndex` (most common), summary, keyword, property-graph, tree indexes.\n- **Retrievers** (vector, BM25, hybrid, auto-merging, recursive) and **node postprocessors** (rerankers, similarity cutoffs).\n- **Response synthesizers:** compact, refine, tree-summarise strategies for combining chunks into an answer.\n- **Query engines / chat engines** that bundle retriever + synthesizer; **routers** across engines.\n- **Agents and Workflows:** event-driven workflows for multi-step and agentic apps.\n**Choose LlamaIndex** when the core problem is ingestion, indexing and retrieval quality over messy documents with many advanced retrieval strategies out of the box. Choose LangChain/LangGraph when the focus is general orchestration and complex agent control flow; many teams combine them.",
"k": [
"Documents → Nodes with relationships",
"Indexes, retrievers, postprocessors, synthesizers",
"Query/chat engines, routers, workflows",
"Best for data-centric RAG"
],
"f": [
"What is the 'refine' response mode?",
"How does auto-merging retrieval work in LlamaIndex?"
],
"s": [
"R4_DC_LANGCHAIN",
"R4_AV_AGENTS"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How does CrewAI define agents, tasks and crews, and how does delegation work?",
"a": "CrewAI models multi-agent work like a team.\n- **Agent:** defined by a `role`, `goal` and `backstory` (which shape its system prompt), plus `tools`, an `llm`, and options such as `allow_delegation`, `max_iter`, memory.\n- **Task:** a unit of work with a `description`, `expected_output`, an assigned `agent`, optional `context` (outputs of other tasks), output format (`output_pydantic`/JSON), guardrails and human input.\n- **Crew:** a set of agents and tasks plus a **process**:\n  - `Process.sequential`: tasks run in order, each output feeding later tasks.\n  - `Process.hierarchical`: a manager agent (auto-created or custom, using a `manager_llm`) plans, assigns tasks to agents and validates results.\n- **Delegation:** when `allow_delegation=True`, an agent gets tools to delegate work or ask questions to coworkers in the crew.\n- **Flows:** an event-driven layer (`@start`, `@listen`, `@router`) for deterministic orchestration and state around one or more crews; recommended for production control.\n**Strengths:** fast to prototype role-based teams, readable configs (YAML). **Weaknesses:** less fine-grained control than LangGraph, role prompts can make outputs verbose, and hierarchical mode can loop or over-delegate, so set iteration limits and use Flows for strict logic.",
"k": [
"Agent: role, goal, backstory, tools",
"Task: description, expected_output, context",
"Crew process: sequential vs hierarchical manager",
"Delegation tools; Flows for deterministic control"
],
"f": [
"How would you share a vector store across CrewAI agents?",
"How do you limit runaway delegation?"
],
"s": [
"R4_FV_MAS"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How does AutoGen's conversational multi-agent pattern work, e.g. a coder agent and a reviewer agent iterating? What is its current status?",
"a": "**AutoGen** (Microsoft Research) models multi-agent systems as **agents exchanging messages**.\nClassic pattern (v0.2 style): an `AssistantAgent` writes code; a `UserProxyAgent` executes it (in Docker or locally) and returns the output; they converse until a termination condition. In **AutoGen 0.4+ (AgentChat)**, the design is asynchronous and event-driven:\n- Agents such as `AssistantAgent` (LLM + tools) and `CodeExecutorAgent`.\n- **Teams:** `RoundRobinGroupChat` (agents take turns), `SelectorGroupChat` (an LLM picks the next speaker), `Swarm` (handoffs), and graph-based flows.\n- **Termination conditions:** max messages, a keyword like `APPROVE`, token or time limits, combinable with `|` and `&`.\n**Coder–reviewer loop:** a coder agent writes code, an executor runs tests, a reviewer agent critiques against requirements and replies \"APPROVE\" when satisfied; a `TextMentionTermination(\"APPROVE\") | MaxMessageTermination(12)` stops it.\n**Status:** in late 2025 Microsoft announced the **Microsoft Agent Framework**, which unifies AutoGen and Semantic Kernel and is positioned as the successor for new projects; AutoGen remains available but in maintenance mode. Know both so you can discuss migration.",
"k": [
"Agents converse via messages",
"0.4 AgentChat: async teams, selector, swarm",
"Termination conditions guard loops",
"Successor: Microsoft Agent Framework"
],
"f": [
"How would you sandbox AutoGen code execution?",
"How does SelectorGroupChat choose the next speaker?"
],
"s": [
"R4_FV_MAS",
"R4_IGM_AGENTIC"
]
},
{
"t": "frameworks",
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
"q": "Compare LangChain with Semantic Kernel. When would you choose Semantic Kernel?",
"a": "**Semantic Kernel (SK)** is Microsoft's open-source SDK for integrating LLMs into apps, with first-class **C#/.NET**, Python and Java support.\n**SK concepts:** a `Kernel` holding AI services and **plugins** (classes whose methods are exposed as functions with descriptions), **automatic function calling**, prompt templates, memory/vector store connectors, filters (hooks for logging, approval, safety), and an agent framework (chat completion agents, Azure AI agents, group chat).\n**Compared with LangChain:**\n- **Language/ecosystem:** SK is strongest in .NET enterprise stacks; LangChain is Python/JS-first with a much larger integration catalogue and community.\n- **Design:** SK feels like dependency-injected enterprise software (plugins, filters, telemetry via OpenTelemetry); LangChain is a toolkit of composable components plus LangGraph for agent graphs.\n- **Azure alignment:** SK integrates tightly with Azure OpenAI, Azure AI Search and Microsoft Foundry.\n**Choose SK when** the team builds in .NET, needs Microsoft support and enterprise patterns, or targets Microsoft 365/Copilot extensibility. Note that Microsoft's **Agent Framework** (announced late 2025) brings SK and AutoGen together, so new agent projects in the Microsoft stack often start there.",
"k": [
"SK: Kernel, plugins, auto function calling, filters",
"Strong .NET/enterprise and Azure integration",
"LangChain: bigger Python ecosystem + LangGraph",
"Agent Framework as the unified successor"
],
"f": [
"What are SK filters used for?",
"How would you migrate SK agents to Agent Framework?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "Compare LangChain with Haystack. What are Haystack's strengths?",
"a": "**Haystack** (by deepset) is an open-source framework for production search, RAG and agent pipelines.\n**Core model (Haystack 2.x):** **components** (retrievers, embedders, rankers, prompt builders, generators, routers, converters) connected into a **Pipeline**, which is a directed graph with explicit, typed input/output sockets. Pipelines can branch and loop, and are serialisable to YAML. **Document stores** (Elasticsearch, OpenSearch, Qdrant, Weaviate, pgvector, in-memory) and an **Agent** component with tools.\n**Strengths:**\n- Search heritage: strong BM25/hybrid retrieval, rankers and evaluation components.\n- Explicit, typed pipelines that are easy to inspect, test and serialise; fewer hidden abstractions.\n- Production focus: stable APIs, deployment via Hayhooks (pipelines as REST/MCP endpoints), enterprise platform from deepset.\n**LangChain's strengths:** a larger ecosystem and integrations, LangGraph for complex stateful agents, LangSmith tooling, larger community.\n**Choose Haystack** for search- and RAG-heavy systems where pipeline clarity and stability matter; choose LangChain/LangGraph for agent-heavy apps or when you need a specific integration.",
"k": [
"Components + typed Pipeline graph",
"Search/RAG heritage, document stores",
"Serialisable YAML pipelines, Hayhooks deployment",
"LangChain: ecosystem + LangGraph"
],
"f": [
"How does a Haystack router component work?",
"How would you evaluate a Haystack RAG pipeline?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "H",
"r": [
"genai",
"mle",
"research",
"prompt"
],
"x": [
"mid",
"sr"
],
"q": "What is DSPy, and how is it different from writing prompts by hand?",
"a": "**DSPy** (Stanford NLP) treats LLM pipelines as **programs to be optimised** rather than strings to hand-tune.\n**Core ideas:**\n- **Signatures:** declare what a step does, e.g. `\"question, context -> answer\"` or a class with typed input/output fields and a docstring. You state the task, not the prompt wording.\n- **Modules:** reusable strategies that implement a signature: `dspy.Predict`, `dspy.ChainOfThought`, `dspy.ReAct`, and custom modules composed in Python like PyTorch layers.\n- **Optimizers (teleprompters):** given a training set and a **metric** function, they automatically improve the program: generate and select few-shot demonstrations (`BootstrapFewShot`), search instructions and demos jointly (`MIPROv2`), evolve prompts with reflective feedback (`GEPA`), or even fine-tune model weights.\n**Why it matters:**\n- Prompts become reproducible artifacts produced by optimisation against a metric, not tribal knowledge.\n- Switching models means re-compiling, not rewriting prompts.\n- Multi-step pipelines (retrieve → reason → answer) are optimised end to end.\n**Limitations:** you need a decent labelled set and a good metric; optimisation costs LLM calls; outputs can be harder to read and debug than a hand-written prompt.",
"k": [
"Signatures declare I/O, not wording",
"Modules compose like PyTorch layers",
"Optimizers tune demos/instructions against a metric",
"Needs data + metric; recompile per model"
],
"f": [
"What metric would you use to optimise a RAG program?",
"How does MIPROv2 differ from BootstrapFewShot?"
],
"s": []
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you add retries, fallbacks and caching to a LangChain application?",
"a": "**Retries:** `model.with_retry(stop_after_attempt=3, wait_exponential_jitter=True, retry_if_exception_type=(RateLimitError, APITimeoutError))`. Retry only transient errors; set request timeouts on the client (`timeout=30`) so calls don't hang. Provider SDKs also have `max_retries`.\n**Fallbacks:** `primary.with_fallbacks([secondary_model, cheaper_model])` tries alternatives when the primary raises, e.g. switch providers during an outage or fall back to a model with a longer context on context-length errors. Fallbacks can wrap whole chains, not just models. Keep prompts compatible across fallback models and log which path served each request.\n**Caching:**\n- Exact-match LLM cache: `set_llm_cache(InMemoryCache())`, `SQLiteCache`, or Redis caches, so identical prompts skip the API call.\n- Semantic caches (e.g. Redis semantic cache) return answers for similar queries, with a similarity threshold; risky for personalised or time-sensitive answers.\n- Cache embeddings with `CacheBackedEmbeddings` to avoid re-embedding unchanged documents.\n- Provider-side **prompt caching** works by keeping long static prefixes (system prompt, tools, documents) identical at the start of the prompt.\nMonitor retry counts, fallback rate and cache hit rate in traces.",
"k": [
"with_retry on transient errors + client timeouts",
"with_fallbacks across models/providers",
"Exact, semantic and embedding caches",
"Provider prompt caching; monitor rates"
],
"f": [
"What are the risks of a semantic cache?",
"How would you handle a fallback model that needs a different prompt?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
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
"q": "How do you deploy a LangChain or LangGraph application to production?",
"a": "**Common options:**\n1. **Your own API service:** wrap the chain/graph in **FastAPI** (async endpoints, streaming via Server-Sent Events), containerise with Docker, deploy to Kubernetes, ECS, Cloud Run, Azure Container Apps or AKS. You own scaling, auth and persistence. (LangServe, the older helper for this, is no longer recommended for new projects.)\n2. **LangGraph Platform / LangSmith Deployment:** managed or self-hosted servers for LangGraph apps with built-in persistence (Postgres checkpointer), task queues for long runs, streaming, cron jobs, human-in-the-loop endpoints and a studio for debugging.\n3. **Serverless functions** for short, stateless chains (watch cold starts and timeouts).\n**Production checklist:**\n- Externalise state: Postgres/Redis checkpointer, not in-memory.\n- Configuration and secrets via environment/secret manager; pin package versions (LangChain changes often).\n- Timeouts, retries, fallbacks, rate limiting; background workers for long agent runs.\n- Tracing (LangSmith/OpenTelemetry), metrics for latency, tokens and cost, PII masking.\n- CI with unit tests plus an **evaluation suite** gating prompt/model changes; canary releases.",
"k": [
"FastAPI + Docker + orchestrator; SSE streaming",
"Managed LangGraph Platform option",
"Durable checkpointer, pinned versions",
"Resilience, tracing, eval-gated CI"
],
"f": [
"How would you run a 20-minute agent task behind an HTTP API?",
"What would your Dockerfile and health checks look like?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"arch",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "LangGraph vs CrewAI vs AutoGen: how do they differ conceptually, and how would you choose?",
"a": "- **LangGraph:** low-level **graph/state-machine** orchestration. You define state, nodes and edges explicitly; supports cycles, persistence, human-in-the-loop, streaming and durable execution. Maximum control and production-readiness; more code and a steeper learning curve.\n- **CrewAI:** **role-based teams**. You describe agents (role, goal, backstory) and tasks; the crew runs them sequentially or with a manager. Very fast to prototype readable multi-agent setups; less fine-grained control (Flows add deterministic orchestration).\n- **AutoGen:** **conversation-based** multi-agent systems where agents talk in group chats with selectors or handoffs; strong for code-writing/executing agents and research prototypes. Now superseded for new Microsoft-stack work by the Microsoft Agent Framework.\n**How to choose:**\n- Need precise control flow, auditability, long-running durable workflows → LangGraph.\n- Business workflow that maps to \"a team of specialists\" and needs a quick prototype → CrewAI.\n- Conversational agent collaboration, code-execution loops, .NET/Azure alignment → AutoGen/Agent Framework.\nAlso consider OpenAI Agents SDK, Google ADK, AWS Strands or plain code. Whatever you choose, keep business logic and tools framework-independent so you can switch.",
"k": [
"LangGraph: explicit state graph, most control",
"CrewAI: role/task teams, fast prototyping",
"AutoGen: conversational agents; Agent Framework successor",
"Choose by control, durability, team, ecosystem"
],
"f": [
"Which would you use for a regulated approval workflow and why?",
"How do you keep tools portable across frameworks?"
],
"s": [
"R4_LETSCODE_AGENTIC",
"R4_FV_MAS"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How do you debug a complex LangChain chain or agent workflow that gives wrong results?",
"a": "1. **Turn on tracing** (LangSmith, Langfuse, or `set_debug(True)` / `set_verbose(True)` locally) to see every intermediate input and output.\n2. **Locate the failing step:** check the formatted prompt (were variables filled correctly?), retriever results (right documents?), model output (format, content), parser errors, and tool calls (name and arguments).\n3. **Reproduce in isolation:** call the failing component directly with the exact captured input; make it deterministic (temperature 0, fixed seed if supported) to compare runs.\n4. **Common culprits:**\n   - Prompt variables missing or swapped; chat history not passed.\n   - Retriever returning irrelevant chunks (fix chunking, k, filters).\n   - Output parser failing on slightly different formats (switch to structured output).\n   - Tool descriptions ambiguous, tool errors swallowed, agent loops hitting max iterations.\n   - Version mismatches between `langchain-core` and integration packages.\n   - Async/sync mixing and callbacks not propagating config.\n5. **Lock it in:** add the case to a regression dataset and run evaluations before and after the fix.\nFor agents, also inspect the sequence of decisions across steps, since the first wrong decision is usually earlier than where the error appears.",
"k": [
"Tracing first",
"Isolate the failing component with captured input",
"Check prompts, retrieval, parsing, tool calls, versions",
"Add regression cases"
],
"f": [
"How would you debug an agent that hits max iterations?",
"What would you log in production for later debugging?"
],
"s": [
"R4_DC_LANGCHAIN",
"R4_IGM_AGENTIC"
]
},
{
"t": "frameworks",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What advanced retrievers does LangChain provide, e.g. MultiQueryRetriever, EnsembleRetriever, ParentDocumentRetriever and ContextualCompressionRetriever?",
"a": "In LangChain a **retriever** is any Runnable that takes a query string and returns `Document`s; vector stores expose one via `.as_retriever(search_type=\"similarity\" | \"mmr\" | \"similarity_score_threshold\", search_kwargs={...})`.\nAdvanced retrievers:\n- **MultiQueryRetriever:** an LLM generates several rephrasings of the question, retrieves for each and returns the union. Improves recall for ambiguous or poorly phrased queries; adds an LLM call.\n- **EnsembleRetriever:** combines several retrievers (e.g. BM25 + vector) with **Reciprocal Rank Fusion** and weights — LangChain's hybrid search.\n- **ParentDocumentRetriever:** indexes small child chunks but returns their larger parent chunks from a docstore.\n- **ContextualCompressionRetriever:** wraps a base retriever with a compressor: an LLM extractor, embeddings filter, or a cross-encoder/Cohere **reranker**.\n- **SelfQueryRetriever:** an LLM converts natural language into a semantic query plus **metadata filters** (\"papers after 2023 about RAG\").\n- **MultiVectorRetriever:** store multiple vectors per document (summaries, hypothetical questions) pointing to the same source.\n- **TimeWeightedVectorStoreRetriever:** blends similarity with recency.\nPick based on the failure you see: low recall → multi-query/ensemble; noisy context → compression/rerank; context fragmentation → parent document.",
"k": [
"Retriever = query → documents Runnable",
"Multi-query and ensemble (RRF) for recall",
"Parent-document and multi-vector for context",
"Compression/rerank, self-query for filters"
],
"f": [
"What can go wrong with SelfQueryRetriever?",
"How do you set weights in EnsembleRetriever?"
],
"s": [
"R4_DC_LANGCHAIN"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "In RAGAS, how are faithfulness and answer relevancy computed, and why can a system score high on one but low on the other?",
"a": "**Faithfulness** (is the answer supported by the retrieved context?):\n1. An LLM breaks the answer into atomic **claims**.\n2. Each claim is checked against the context (NLI-style verdict: supported or not).\n3. Score = supported claims / total claims.\nIt needs no ground truth, only question, context and answer.\n**Answer (response) relevancy** (does the answer address the question?):\n1. An LLM generates several questions that the answer would be a response to.\n2. Compute the mean cosine similarity between those generated questions and the original question (with a penalty for non-committal answers).\n**Context precision / recall** evaluate the retriever: are relevant chunks ranked high, and does the context contain everything the reference answer needs.\n**Mismatches:**\n- **High faithfulness, low relevancy:** the answer only repeats true but off-topic context (\"the policy was updated in 2023\") without answering.\n- **High relevancy, low faithfulness:** a direct, on-topic answer drawn from the model's own knowledge, or hallucinated, not from context.\n- **High context recall, low faithfulness:** retrieval found the evidence but the generator ignored or distorted it, so fix the prompt/model, not retrieval.\nThese metrics rely on an LLM judge, so validate them against human labels on a sample.",
"k": [
"Faithfulness = supported claims / claims",
"Answer relevancy via reverse-generated questions",
"Context precision/recall judge the retriever",
"Diagnose by which metric is low"
],
"f": [
"Which RAGAS metrics need a reference answer?",
"How would you validate RAGAS scores against humans?"
],
"s": [
"R4_GH_KALYAN_RAG",
"R4_DS_RAG",
"R4_DS_GENAI",
"R4_IB_GENAI"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"ds",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do you make an LLM-as-a-judge trustworthy? Describe the protocol and how you validate it.",
"a": "**Design the judge:**\n- Write a **rubric with anchored levels** (what a 1, 3 and 5 look like with examples) or, better, **binary/pass-fail criteria** per dimension (grounded? complete? correct format?). Coarse scales are more reliable than 1–10.\n- Ask for **reasoning before the score** and structured output.\n- Use **reference-guided** judging when a gold answer exists; reference-free only for subjective qualities.\n- Prefer **pairwise** comparison for \"which is better\" questions; randomise or swap the order and count only consistent verdicts (position bias). Control **verbosity bias** by instructing that length is not quality and by comparing length-matched outputs.\n- Use a strong judge from a **different model family** than the system under test to reduce self-preference.\n- Pin judge model version, prompt and temperature (0).\n**Validate it:**\n1. Have domain experts label a few hundred examples.\n2. Measure judge–human agreement (accuracy, Cohen's kappa, or correlation) and compare with human–human agreement.\n3. Inspect disagreements and refine the rubric; re-check periodically and when changing the judge model.\n4. Track judge drift with a fixed calibration set.\nA judge that hasn't been compared against humans is a guess, not a metric.",
"k": [
"Anchored rubrics or binary criteria",
"Reasoning first; reference-guided when possible",
"Mitigate position, verbosity, self-preference bias",
"Calibrate against human labels (kappa)"
],
"f": [
"When would you use a small fine-tuned judge instead of a frontier model?",
"How large should the human-labelled calibration set be?"
],
"s": [
"R4_TP_EVAL",
"R4_CSS_BEDROCK",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Compare pointwise grading and pairwise comparison for LLM judges, and reference-guided vs reference-free judging.",
"a": "**Pointwise:** the judge scores one output on its own (pass/fail or a 1–5 rubric).\n- Scales to monitoring single outputs in production; gives absolute numbers for dashboards.\n- Scores drift and are less consistent; fine-grained scales are poorly calibrated.\n**Pairwise:** the judge sees two outputs for the same input and picks the better one (or tie).\n- More sensitive and agrees better with humans, which also find comparisons easier than absolute ratings.\n- Needed for model/prompt A-vs-B decisions; needs position-swapping to cancel position bias; doesn't tell you if both are bad; cost grows with the number of systems compared (rankings via Elo/Bradley–Terry).\n**Reference-guided:** the judge also receives a gold answer or key facts. Best for factual correctness, math, extraction: the judge checks agreement rather than knowing the answer itself.\n**Reference-free:** judges against the input, the context and the rubric only. Necessary for open-ended tasks and production traffic with no gold answer; checks qualities like groundedness to the retrieved context, tone, helpfulness and safety.\nA typical stack: reference-guided pointwise checks in offline regression tests, pairwise for release decisions, and reference-free groundedness checks on sampled production traffic.",
"k": [
"Pointwise: absolute, scalable, less consistent",
"Pairwise: sensitive, needs order swapping",
"Reference-guided for correctness",
"Reference-free for open-ended/production"
],
"f": [
"How do you turn pairwise wins into a ranking?",
"What do you do with ties?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is G-Eval?",
"a": "**G-Eval** (Liu et al., 2023) is an LLM-as-a-judge framework for scoring generated text on custom criteria such as coherence, consistency, fluency or relevance.\n**How it works:**\n1. Give the LLM the **task description and evaluation criteria**.\n2. Have it auto-generate **evaluation steps** (a chain-of-thought checklist) for those criteria.\n3. Use the steps in a form-filling prompt that asks for a score (e.g. 1–5) for the input/output being evaluated.\n4. Instead of taking the single sampled score, compute a **probability-weighted score**: sum each possible score times the probability the model assigns to that score token. This gives finer-grained, more continuous scores and reduces ties.\nThe paper showed better correlation with human judgments on summarisation and dialogue benchmarks than BLEU, ROUGE or BERTScore.\n**In practice:** libraries like DeepEval implement G-Eval so you can define a criterion in plain language (\"Is the answer factually consistent with the context?\"). Caveats are those of any LLM judge: bias toward LLM-like text, sensitivity to prompt wording, and the need to validate against human labels. Token-probability weighting requires access to logprobs.",
"k": [
"Criteria → auto-generated eval steps (CoT)",
"Form-filling score",
"Probability-weighted score using logprobs",
"Higher human correlation than n-gram metrics; still validate"
],
"f": [
"Why weight by token probabilities?",
"How would you define a custom G-Eval metric for tone?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds",
"research"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "What do benchmarks like MMLU, GSM8K, HumanEval and SWE-bench measure? What are pass@k and benchmark saturation?",
"a": "- **MMLU:** multiple-choice questions across 57 subjects (knowledge and reasoning). Largely saturated by frontier models; **MMLU-Pro** adds 10 options and harder, reasoning-heavy questions, and fixes noisy items.\n- **GSM8K:** grade-school maths word problems; **MATH** is competition-level maths. Answers are graded by exact final answer.\n- **HumanEval / MBPP:** write a Python function from a docstring; graded by running **unit tests**.\n- **SWE-bench (Verified):** resolve real GitHub issues in real repositories; graded by repository tests. Closer to real engineering work.\n- Others: GPQA (expert science), HLE, MT-Bench/Arena (chat), tau-bench (tool-using agents), RULER (long context).\n**pass@k:** the probability that at least one of k sampled solutions passes the tests. pass@1 reflects single-shot reliability; pass@10 reflects potential when you can sample and verify. Unbiased estimator: generate n ≥ k samples, count c correct, `pass@k = 1 − C(n−c, k) / C(n, k)`.\n**Saturation:** when top models score near the ceiling (often near the label-noise limit), the benchmark no longer separates them. Causes: progress, contamination, and overfitting to the benchmark format. Hence newer, harder or dynamic benchmarks.",
"k": [
"Know what each benchmark tests",
"Execution-based grading for code",
"pass@k definition and estimator",
"Saturation and contamination limit usefulness"
],
"f": [
"Why might SWE-bench pass rates be misleading?",
"Why is exact match hard for maths answers?"
],
"s": [
"R4_TP_EVAL",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "H",
"r": [
"mle",
"research",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "What is benchmark contamination, and how do you detect or guard against it?",
"a": "**Contamination** means benchmark test items (or close paraphrases) appeared in a model's pre-training or fine-tuning data, so high scores reflect memorisation rather than ability.\n**Detection methods:**\n- **N-gram overlap** between the training corpus and test items (when you own the corpus); long exact matches (e.g. 13-grams) are strong evidence.\n- **Embedding similarity** to catch paraphrased or translated copies.\n- **Canary strings:** unique GUIDs embedded in benchmark files (as BIG-bench does) so you can search corpora for them or test whether a model can complete them.\n- **Membership inference / memorisation probes:** check if the model can complete a test question verbatim from a prefix, or assigns unusually low perplexity to test items versus similar fresh items.\n- **Perturbation tests:** rephrase questions, change numbers or reorder options; a large drop suggests memorisation.\n- **Time-based splits:** compare performance on items created after the model's data cutoff (e.g. LiveCodeBench-style rolling sets).\n**Guarding against it in your own evals:** keep private, held-out test sets that never go into prompts or training data, version them, refresh them regularly, and don't publish them. For vendor models, trust your private task evals over public leaderboards.",
"k": [
"Test items leaked into training data",
"N-gram and embedding overlap; canary strings",
"Perturbation and post-cutoff tests",
"Private, refreshed held-out evals"
],
"f": [
"How would you check a fine-tuning dataset for contamination?",
"Why are dynamic benchmarks harder to contaminate?"
],
"s": [
"R4_TP_EVAL",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How does Chatbot Arena rank models, and what are its limitations?",
"a": "**Method:** users enter a prompt, receive answers from two **anonymous** models side by side, and vote for the better one (or tie/both bad). Model identities are revealed only after voting.\n**Ranking:** votes are pairwise comparisons, converted into ratings with the **Bradley–Terry model**, which assumes `P(A beats B) = σ(r_A − r_B)` and fits ratings by maximum likelihood across all battles; results are shown on an Elo-like scale with bootstrap confidence intervals. Unlike raw win rates, this accounts for **which opponents** each model faced.\n**Strengths:** large-scale real human preferences on diverse, fresh prompts; hard to contaminate; captures overall helpfulness and style.\n**Limitations:**\n- Voters judge **style and confidence** (length, formatting, markdown) as much as correctness; they rarely verify facts, so factual accuracy is weakly measured (the arena added style-controlled rankings for this reason).\n- Prompt distribution reflects arena users, not your domain.\n- Single-turn and short conversations dominate; agentic and long tasks are under-represented.\n- Concerns about providers testing many private variants and selectively publishing.\nUse it as one signal of general preference, and decide with your own task-specific evals.",
"k": [
"Anonymous pairwise human votes",
"Bradley–Terry ratings with CIs",
"Raw win rate ignores opponent strength",
"Style bias, weak factuality signal, domain mismatch"
],
"f": [
"Write the Bradley–Terry likelihood.",
"How would you run an internal arena for your use case?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "H",
"r": [
"mle",
"research",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How do atomic claim decomposition (e.g. FActScore) and SelfCheckGPT detect hallucinations?",
"a": "**Atomic claim decomposition (FActScore-style):**\n1. Split a long answer into atomic facts (\"Marie Curie was born in Warsaw\", \"She won two Nobel Prizes\").\n2. Verify each fact against a knowledge source (retrieved documents, Wikipedia, your corpus) with an LLM or NLI model.\n3. Score = fraction of supported facts.\nIt gives fine-grained, interpretable results (which claim is wrong) and works for long-form text. Costs: many verification calls, and decomposition quality matters. RAGAS faithfulness uses the same idea against retrieved context.\n**SelfCheckGPT** needs **no external knowledge**:\n1. Sample several additional responses to the same prompt at non-zero temperature.\n2. For each sentence of the main response, check whether the samples agree with it (via NLI, QA, n-gram overlap or an LLM prompt).\n3. Sentences the model doesn't reproduce consistently are likely hallucinated: if the model truly \"knows\" a fact, samples tend to agree; invented details vary.\nLimits: several extra generations per check, and **consistent hallucinations** (the model reliably believes something false) pass. Use claim verification against sources when you have them; consistency methods when you don't.",
"k": [
"Split into atomic facts, verify each",
"Score = supported fraction",
"SelfCheckGPT: sampling consistency, no external source",
"Consistent errors evade self-consistency"
],
"f": [
"How would you apply claim decomposition to a RAG chatbot in production?",
"What is semantic entropy?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What is the difference between groundedness (faithfulness) and factual accuracy? What kinds of hallucination are there?",
"a": "- **Groundedness / faithfulness:** is the output supported by the **provided context** (retrieved documents, tool results)? An answer can be perfectly grounded in an outdated or wrong document and still be false.\n- **Factual accuracy:** is the output true **about the world**? An answer can be correct from the model's own knowledge yet ungrounded (a problem when you require citations or the context is the policy of record).\nIn RAG, measure groundedness (what you control) and maintain source quality for accuracy.\n**Types of hallucination:**\n- **Intrinsic / contradiction:** output contradicts the source (\"the contract term is 2 years\" when it says 3).\n- **Extrinsic / unsupported:** adds information not in the source, which may or may not be true.\n- **Knowledge-cutoff hallucinations:** confident answers about events after training data.\n- **Context-distraction errors:** an irrelevant or misleading retrieved passage pulls the answer off course.\n- **Logical/reasoning errors:** correct facts combined into wrong conclusions or wrong arithmetic.\n- **Fabricated references, citations, or tool results.**\nEach type has different fixes: better retrieval and sources, instructions to abstain, reasoning with verification, tools for calculation, and citation validation.",
"k": [
"Grounded ≠ true",
"Intrinsic vs extrinsic hallucination",
"Cutoff, distraction and reasoning errors",
"Fabricated citations/tool results; type-specific fixes"
],
"f": [
"How would you measure factual accuracy without ground truth?",
"How do you handle an answer that's true but ungrounded?"
],
"s": [
"R4_TP_EVAL",
"R4_DC_LLM"
]
},
{
"t": "eval",
"d": "H",
"r": [
"ds",
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do you compare two models or prompts offline in a statistically rigorous way?",
"a": "1. **Fixed, representative eval set** large enough to detect the difference you care about; stratify by task type so you can report per-slice results.\n2. **Same inputs, paired design:** run both systems on every item and analyse **per-item differences**, which removes item difficulty variance.\n3. **Repeat stochastic runs:** sample several generations per item (or use temperature 0 where appropriate) and average, since a single run has sampling noise.\n4. **Significance and uncertainty:**\n   - Paired **bootstrap**: resample items with replacement many times, recompute the score difference, and report a 95% confidence interval.\n   - Binary outcomes: **McNemar's test**; continuous scores: paired t-test or Wilcoxon signed-rank.\n   - Pairwise judge preferences: sign test or Bradley–Terry with CIs.\n5. **Correct for multiple comparisons** if you test many variants (Bonferroni or Holm), or you will \"find\" winners by chance.\n6. **Judge noise:** if an LLM judge scores outputs, its variance adds to the total; validate the judge and keep it fixed.\n7. Report effect size, CI and per-slice breakdowns, and consider cost and latency alongside quality.\nA 2-point gain on 100 examples is usually within noise.",
"k": [
"Paired design on the same items",
"Multiple samples per item",
"Bootstrap CIs, McNemar/Wilcoxon",
"Multiple-comparison correction; per-slice reporting"
],
"f": [
"How many examples do you need to detect a 3% improvement?",
"How do you combine quality with cost in the decision?"
],
"s": [
"R4_TP_EVAL",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What is evaluation-driven development, and how do you build a regression test suite and CI gate for an LLM application?",
"a": "**Evaluation-driven development** means defining \"good\" with measurable evals **before** changing prompts, models or retrieval, and judging every change against them (like TDD for LLM apps).\n**Regression suite:**\n- **Golden dataset:** a few hundred representative inputs with expected outputs, key facts or rubrics, covering core use cases, edge cases, past bugs and adversarial inputs. Version it with the code.\n- **Evaluators:** deterministic checks first (schema valid, required fields, forbidden content, tool called with correct args, exact match), then LLM-judge metrics (faithfulness, correctness, tone) validated against humans.\n- **Slices:** report per category so a gain in one area doesn't hide a regression in another.\n**CI/CD gate:**\n1. On every PR touching prompts, models, retrieval or tools, run the suite (a fast subset on each PR, full suite nightly).\n2. Compare against the main-branch baseline; block merges if key metrics drop beyond a threshold or any critical test fails.\n3. Store results (LangSmith, Braintrust, Promptfoo, MLflow, DeepEval) for trend tracking.\n**After release:** sample production traffic, add newly found failures to the dataset, and use canary/A-B rollouts for changes that offline evals can't fully judge.",
"k": [
"Define 'good' before changing the system",
"Golden set with edge cases and past bugs",
"Deterministic checks + validated LLM judges",
"CI gate vs baseline; feed production failures back"
],
"f": [
"How do you keep a nondeterministic eval from flaking in CI?",
"Which tools have you used for this?"
],
"s": [
"GH_AMIT",
"R4_CSS_BEDROCK"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How do you evaluate AI agents with benchmarks like SWE-bench or tau-bench, and why can pass rates be misleading?",
"a": "**Agent evaluation dimensions:**\n- **Task success** judged on the **final state**, not the transcript: tests pass, the database row has the right values, the booking exists with correct details.\n- **Trajectory quality:** right tools, correct arguments, number of steps, unnecessary or unsafe actions.\n- **Efficiency:** tokens, cost, latency, number of LLM calls.\n- **Reliability:** run each task multiple times; **pass^k** (all k trials succeed, as used by tau-bench) captures consistency, unlike pass@k.\n- **Safety:** policy violations, unauthorised actions.\n**Benchmarks:** SWE-bench Verified (GitHub issues, judged by tests), tau-bench/tau²-bench (customer-service agents with tools and policies, judged by final database state), WebArena/OSWorld (web and desktop tasks), Terminal-Bench, GAIA.\n**Why pass rates mislead:**\n- Tests can be weak: a patch passes but is wrong or overfits; some tasks have flawed specs.\n- Contamination: popular repositories and fixes appear in training data.\n- **Scaffold differences:** results depend heavily on the harness, tools, prompts and retries, not just the model.\n- Single-run numbers hide variance; cost per solved task is often unreported.\n- Distribution differs from your codebase or workflows.\nBuild a private task suite from your own environment for decisions.",
"k": [
"Judge final state, not narrative",
"Trajectory, efficiency, reliability (pass^k), safety",
"Know SWE-bench, tau-bench, WebArena",
"Weak tests, contamination, scaffold effects, variance"
],
"f": [
"How would you build an internal benchmark for your support agent?",
"What is the difference between pass@k and pass^k?"
],
"s": [
"GH_AMIT",
"R4_IGM_AGENTIC"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you evaluate multi-turn conversation quality?",
"a": "Single-turn metrics miss what makes conversations fail: forgetting earlier details, contradicting itself, failing to ask clarifying questions, or drifting off task.\n**Approaches:**\n1. **Conversation-level rubrics** judged by humans or an LLM: task completion, coherence and consistency across turns, context retention (uses details given earlier), appropriate clarifying questions, tone, safety, and recovery from user corrections.\n2. **Turn-level metrics** inside the conversation: relevance and groundedness per turn, especially for follow-ups that depend on earlier turns.\n3. **Simulated users:** an LLM plays a user persona with a goal and hidden information (as in tau-bench or MT-Bench-style dialogues), so you can run many reproducible multi-turn tests. Vary personas (impatient, vague, adversarial).\n4. **Outcome metrics from production:** resolution rate, escalation to human, number of turns to resolution, user corrections (\"no, I meant…\"), abandonment, CSAT.\n5. **Targeted tests:** memory probes (\"what was my order number?\" after 10 turns), topic switches, contradiction checks.\nStatic multi-turn benchmarks have fixed previous turns, so they can't capture how the model's own earlier answers shape the rest of the conversation; simulation helps fill that gap.",
"k": [
"Conversation-level rubrics: completion, consistency, retention",
"Turn-level checks for follow-ups",
"LLM user simulators with personas",
"Production outcome metrics"
],
"f": [
"How would you validate a simulated user?",
"What metrics show memory failures?"
],
"s": [
"GH_AMIT",
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "When would you use token-level F1 instead of Exact Match for evaluating answers?",
"a": "**Exact Match (EM):** 1 if the normalised prediction (lowercased, punctuation and articles removed) equals a reference answer exactly, else 0. Strict and simple; ideal when answers are short canonical values: a number, a date, a label, a multiple-choice letter.\n**Token-level F1:** treat prediction and reference as bags of tokens; precision = shared tokens / prediction tokens, recall = shared tokens / reference tokens, F1 = harmonic mean. It gives **partial credit**: \"the Eiffel Tower in Paris\" vs reference \"Eiffel Tower\" scores well under F1 but 0 under EM.\n**Use F1 when:**\n- Answers are short spans that can be phrased with extra or missing words (extractive QA such as SQuAD).\n- You want a smoother signal for comparing systems.\n**Limitations of both:** they don't understand meaning (\"4\" vs \"four\", synonyms, paraphrases) and fail on long, free-form answers. For generative answers use semantic or judge-based evaluation (answer correctness via LLM judge, BERTScore, or checking key facts), and for maths parse and compare the final numeric value rather than the string.",
"k": [
"EM: strict, for canonical short answers",
"F1: token overlap with partial credit",
"Both miss paraphrase/semantics",
"Use judges or key-fact checks for long answers"
],
"f": [
"How do you normalise answers before EM?",
"How would you evaluate numerical answers?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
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
"q": "Why is a perfect needle-in-a-haystack score not enough to prove a model handles long context well?",
"a": "**Needle-in-a-haystack (NIAH)** inserts one distinctive fact into long filler text and asks the model to retrieve it. Many models now score near 100%.\n**Why it's insufficient:**\n- It tests **retrieval of a single, lexically distinctive fact**, often unrelated to the filler, so simple attention matching finds it.\n- Real tasks need **reasoning over many dispersed facts**: aggregation, multi-hop links, comparisons, tracking state across a long document.\n- Real documents contain **distractors** similar to the answer, not unrelated filler.\n- It doesn't measure whether the model uses context faithfully when context conflicts with its prior knowledge.\n**Better tests:** RULER (multi-needle, multi-hop tracing, aggregation, QA at varying lengths), NoLiMa (needles with low lexical overlap with the question), long-document QA and summarisation sets, and your own tasks at your real context lengths.\nTypical finding: effective context length (where accuracy stays high) is often much shorter than the advertised window, so test at the lengths you plan to use, and compare against RAG.",
"k": [
"NIAH tests single, distinctive lookup",
"Real tasks need multi-fact reasoning with distractors",
"RULER, NoLiMa and task-specific long-context evals",
"Effective context < advertised window"
],
"f": [
"How would you design a long-context eval for contracts?",
"When would RAG beat long context on accuracy?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "A new model version scores higher on every benchmark, but users say it got worse. Why does this happen, and what do you do?",
"a": "**Why:**\n- **Benchmarks ≠ your distribution:** public tests don't cover your prompts, domain, languages or formats.\n- **Prompt brittleness:** your prompts were tuned for the old model; the new one interprets instructions differently, changes formatting, verbosity or JSON behaviour.\n- **Behavioural changes:** more refusals, different tone, longer answers, a different tool-calling style, worse instruction following on edge cases.\n- **Latency/cost changes** (e.g. reasoning tokens) that users experience as \"worse\".\n- **Contamination or benchmark overfitting** inflating public scores.\n- Users notice regressions on the long tail and on specific workflows more than average gains.\n**What to do:**\n1. Collect concrete failing examples from feedback and logs; cluster them.\n2. Run your **own eval suite** (built from production traffic) on both versions; pairwise compare with a validated judge and human review on slices.\n3. Re-tune prompts for the new model before concluding it's worse.\n4. Roll out via **canary or A/B** with user-level metrics (task success, edits, thumbs, escalation), keep the old version pinned for rollback.\n5. Add the failures to the regression suite so future upgrades are checked against them.",
"k": [
"Public benchmarks don't match your distribution",
"Prompt and behaviour drift across versions",
"Own evals from production + pairwise review",
"Canary/A-B, pinning, rollback; grow regression set"
],
"f": [
"How would you pin and roll back model versions with an API provider?",
"What user metrics best capture 'got worse'?"
],
"s": [
"GH_AMIT",
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "How do you run human evaluation for an LLM system, and what is Cohen's kappa?",
"a": "**Designing human evaluation:**\n- **Clear guidelines** with definitions and worked examples for each label or score; ambiguous guidelines are the main cause of low agreement.\n- **Task format:** pairwise preferences or binary criteria are more reliable than 1–10 scales.\n- **Annotators:** domain experts for specialised content (legal, medical); crowd workers for general fluency.\n- **Blinding:** hide which system produced which output; randomise order.\n- **Overlap:** have a subset labelled by 2–3 annotators to measure agreement; adjudicate disagreements and update guidelines.\n- Track annotator quality with gold questions; watch for fatigue.\n**Cohen's kappa** measures agreement between two annotators **corrected for chance**:\n`κ = (p_o − p_e) / (1 − p_e)`, where `p_o` is observed agreement and `p_e` is the agreement expected if both labelled randomly with their own label frequencies.\nExample: two raters agree 85% of the time, but because 80% of items are \"good\", chance agreement is high, so κ might be only ~0.3. Rough interpretation: <0.2 slight, 0.4–0.6 moderate, >0.8 near-perfect. For more than two raters use Fleiss' kappa or Krippendorff's alpha.\nUse inter-annotator agreement as the ceiling for how well an automated judge can be expected to agree with humans.",
"k": [
"Guidelines, blinding, pairwise/binary formats",
"Overlap and adjudication",
"κ = (p_o − p_e)/(1 − p_e)",
"Agreement sets the ceiling for automated judges"
],
"f": [
"Why do pairwise judgments get higher agreement than absolute ratings?",
"How would you calculate p_e?"
],
"s": [
"R4_TP_EVAL",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle",
"prompt"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you evaluate the robustness of an LLM application to input variations and prompt sensitivity?",
"a": "**Prompt sensitivity:** small, meaning-preserving changes (wording, formatting, few-shot example order, whitespace, option order in multiple choice) can shift outputs and benchmark scores by several points.\n**Robustness testing:**\n1. **Perturbation suites:** for each eval input, generate variants: paraphrases, typos and casing, different languages or code-mixing, extra irrelevant context, reordered fields, different formats (bullet vs paragraph), longer or shorter inputs.\n2. **Prompt-template variation:** run the eval across several equivalent system-prompt phrasings and few-shot orders to see how much your score depends on one lucky prompt.\n3. **Adversarial inputs:** injection attempts, contradictory instructions, out-of-scope requests.\n4. **Measure consistency:** fraction of variants that keep the same correct answer, and the variance of scores across templates, not just the average.\n5. **Slice analysis:** robustness by user segment, language, input length.\n**Improving robustness:** clearer instructions and output schemas, structured outputs, input normalisation, few-shot examples covering variations, and fine-tuning or choosing a model that is more stable on your perturbation suite. Report results with confidence intervals across prompt variants when comparing models.",
"k": [
"Meaning-preserving perturbations",
"Multiple prompt templates/orders",
"Consistency rate and variance, not just mean",
"Slice by language, length, segment"
],
"f": [
"How would you generate paraphrases at scale?",
"Why can few-shot example order change results?"
],
"s": [
"R4_TP_EVAL",
"GH_AMIT"
]
},
{
"t": "eval",
"d": "H",
"r": [
"mle",
"research",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "What is the difference between an LLM's token-probability calibration and its verbalised confidence, and how would you use either?",
"a": "**Calibration** means stated confidence matches accuracy: of answers given with 80% confidence, about 80% should be correct. Measure with **Expected Calibration Error (ECE)** and reliability diagrams.\n**Token-probability (logprob) confidence:** use the probability the model assigns to its answer tokens (e.g. the answer option letter or the first answer token, or the sequence likelihood). Pre-trained base models are often reasonably calibrated on multiple-choice tasks; RLHF/instruction tuning tends to make them **overconfident**. Requires API access to logprobs, and for free-form answers probability is spread across many phrasings.\n**Verbalised confidence:** ask the model to state \"confidence: 0–100%\". Easy with any API, but models tend to cluster on round, high values and are often poorly calibrated, though prompting and few-shot examples help.\n**Other options:** **sampling consistency** (sample several answers and measure agreement; semantic entropy clusters answers by meaning) and trained **probes/verifiers**.\n**Uses:** abstaining or escalating to a human when confidence is low, routing to a stronger model, flagging answers for review. Calibrate thresholds on a labelled set (e.g. temperature scaling or isotonic regression on the confidence signal), and monitor calibration over time.",
"k": [
"Calibration = confidence matches accuracy (ECE)",
"Logprobs: often better, need access, RLHF overconfidence",
"Verbalised: easy but poorly calibrated",
"Consistency/semantic entropy; use for abstain/route"
],
"f": [
"How would you compute ECE?",
"How would you use confidence to decide human escalation?"
],
"s": [
"R4_TP_EVAL"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How do you evaluate a multi-agent system and make its non-deterministic behaviour testable?",
"a": "**Make runs reproducible enough to test:**\n- Temperature 0 (or fixed seeds where supported), pinned model versions and prompts.\n- **Record-and-replay:** capture tool responses and LLM outputs from a run and replay them to test downstream logic deterministically.\n- Mock external tools with fixtures; run end-to-end tests against a sandboxed environment with known state.\n**Evaluate at three levels:**\n1. **Component:** each agent on its own dataset (router accuracy, retrieval recall, writer quality, tool-argument accuracy).\n2. **Interaction/trajectory:** handoff correctness, redundant work, loops, number of messages, whether the right agent handled each sub-task; use trace-based assertions (\"billing agent never called refund tool without approval\").\n3. **End-to-end outcome:** task success on final state, quality judged by rubric or humans, cost and latency per task.\n**Handle variance statistically:** run each scenario several times, report success rate and pass^k, and use confidence intervals rather than single runs.\n**Scale:** LLM-as-judge over traces with validated rubrics, scenario generators with simulated users, and dashboards per agent. Add every production incident as a new scenario.",
"k": [
"Pin, mock, record-and-replay",
"Component, trajectory and outcome levels",
"Trace-based assertions for policies",
"Repeat runs; success rates with CIs"
],
"f": [
"How would you detect redundant work between agents?",
"What would you mock vs run for real?"
],
"s": [
"R4_FV_MAS"
]
},
{
"t": "eval",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How would you evaluate a reranker in a RAG system?",
"a": "A reranker should put the truly relevant chunks at the top of the candidate list, so evaluate it on **ranking quality given a fixed first-stage candidate set**.\n**Offline:**\n1. Build a labelled set: queries with relevance labels for candidates (graded if possible; LLM-judged labels validated on a human sample are acceptable).\n2. Compute order-aware metrics on the top-n passed to the LLM: **NDCG@k** (graded relevance), **MRR** (first relevant hit), **MAP@k**, and Recall@k for the chunks that actually go into the prompt.\n3. Compare: no reranker vs reranker A vs B on the same candidates; also vary the number of input candidates (20, 50, 100) since recall of the first stage caps what the reranker can do.\n**Downstream:** measure end-to-end answer correctness and faithfulness with and without the reranker; a ranking gain that doesn't change answers may not justify the cost.\n**Cost side:** added latency (p50/p95) per query and per candidate, GPU or API cost.\nCommon outcome: rerankers give large gains when first-stage precision is poor and the LLM sees few chunks; smaller gains when many chunks are sent anyway.",
"k": [
"Fixed candidate set; order-aware metrics",
"NDCG, MRR, MAP, Recall@k",
"Vary candidate count",
"Measure downstream answer quality and latency"
],
"f": [
"How would you get relevance labels cheaply?",
"When would you drop the reranker?"
],
"s": [
"R4_GH_KALYAN_RAG"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"genai",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Define TTFT, TPOT/inter-token latency, throughput and goodput. How do per-user speed and per-GPU throughput trade off?",
"a": "- **TTFT (time to first token):** request arrival → first output token. Dominated by queueing + **prefill** of the prompt. Matters for perceived responsiveness.\n- **TPOT (time per output token):** average time per generated token after the first. **Inter-token latency (ITL)** is the gap between consecutive tokens; its p99 matters for smooth streaming (stalls are noticeable even if the average is fine).\n- **End-to-end latency** ≈ TTFT + TPOT × (output tokens − 1).\n- **Throughput:** total tokens (or requests) per second per GPU or cluster.\n- **Goodput:** throughput counting only requests that **meet SLOs** (e.g. TTFT < 1s and p99 ITL < 100 ms). It's the honest serving metric: raw tokens/s can be high while most users get unacceptable latency.\n**Trade-off:** larger batches raise per-GPU throughput (weights are read once for many sequences) but each sequence's TPOT grows as the batch shares compute and bandwidth, and new requests wait longer. Small batches give each user fast tokens at a high cost per token. Operators pick the batch size / concurrency that maximises goodput under their SLO, and may run separate pools for latency-sensitive and batch workloads.",
"k": [
"TTFT ≈ queue + prefill",
"TPOT/ITL for decode; p99 matters",
"Goodput = SLO-meeting throughput",
"Batching: cost per token vs per-user speed"
],
"f": [
"Which metric would you optimise for a voice assistant?",
"How does prompt length affect TTFT?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT",
"R4_PH_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Do the roofline maths: how many FLOPs does one token need, and what is the maximum decode speed of a 70B model on one H100 at batch size 1?",
"a": "**FLOPs per token:** a forward pass costs about **2N FLOPs** per token for N parameters (one multiply and one add per weight), plus attention, which grows with context. For 70B: ~140 GFLOPs/token. (Training is ~6N per token.)\n**Roofline:** an operation is **compute-bound** if its arithmetic intensity (FLOPs per byte moved) exceeds the hardware ratio (peak FLOPs / memory bandwidth), otherwise **memory-bandwidth-bound**. An H100 SXM has ~3.35 TB/s HBM bandwidth and ~1,000 TFLOPS dense BF16, a ratio of ~300 FLOPs/byte.\n**Decode at batch 1:** every token must read all weights once: 2 FLOPs per 2 bytes (BF16) ≈ 1 FLOP/byte, far below 300, so decode is bandwidth-bound.\n- Weights at BF16: 70B × 2 B = 140 GB → upper bound ≈ 3.35 TB/s ÷ 140 GB ≈ **~24 tokens/s** (and 140 GB doesn't even fit in one 80 GB H100; you'd need 2+ GPUs).\n- At FP8 (70 GB, fits): ≈ **~48 tokens/s** theoretical; real numbers are lower due to KV-cache reads and overheads.\n**Implications:** faster compute doesn't speed single-stream decode; lower-precision weights, batching (amortising weight reads across sequences) and speculative decoding do.",
"k": [
"~2N FLOPs per token forward",
"Roofline: intensity vs FLOPs/bandwidth ratio",
"Decode reads all weights per token → bandwidth-bound",
"tokens/s ≈ bandwidth ÷ weight bytes"
],
"f": [
"Why does batching increase arithmetic intensity?",
"Why does decode get slower as context grows?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How do you calculate the maximum number of concurrent requests a GPU deployment can serve before running out of KV-cache memory?",
"a": "**1. Memory budget:** usable GPU memory (e.g. `gpu_memory_utilization` × total) − model weights − activation/workspace buffers (CUDA graphs, temporary tensors) = **KV-cache pool**.\n**2. KV cache per token:** `2 (K and V) × layers × KV heads × head_dim × bytes per element`.\nExample, a Llama-3-70B-style model (80 layers, 8 KV heads with GQA, head_dim 128, FP16): 2 × 80 × 8 × 128 × 2 B ≈ **320 KB per token**.\n**3. Per-request footprint:** tokens per request = prompt + generated tokens (use realistic averages and a high percentile). 4K tokens × 320 KB ≈ 1.3 GB.\n**4. Concurrency:** e.g. 4×80 GB GPUs with tensor parallelism = 320 GB; × 0.9 = 288 GB; − 140 GB of BF16 weights − ~10 GB overhead ≈ 138 GB of KV → about **100 concurrent 4K-token requests**.\n**Levers:** FP8 weights (frees ~70 GB), FP8 KV cache (halves KV), shorter max context, prefix caching for shared prompts, GQA/MLA models with smaller KV. Paged allocation means you're limited by actual tokens, not max length, but the scheduler will **preempt** requests when the pool fills, so leave headroom and validate with a load test.",
"k": [
"KV pool = memory − weights − overhead",
"KV/token = 2·L·H_kv·d·bytes",
"Concurrency = pool ÷ (avg tokens × KV/token)",
"FP8 weights/KV and GQA raise capacity"
],
"f": [
"What happens when the KV pool runs out mid-generation?",
"How does GQA change the formula?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT",
"R4_DF_DATABRICKS"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"genai",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Explain prefix caching (and provider prompt caching). When does it help, and how do you design prompts for it?",
"a": "**Prefix caching** reuses the KV cache computed for a prompt prefix when later requests start with the **exact same tokens**, so prefill for that part is skipped.\n- **vLLM automatic prefix caching** hashes fixed-size token blocks and shares matching blocks across requests; **SGLang's RadixAttention** keeps prefixes in a radix tree. Blocks are evicted LRU when memory is needed.\n- **Provider prompt caching** (OpenAI, Anthropic, Gemini, Bedrock) does the same server-side and bills cached input tokens at a large discount; some providers cache automatically above a minimum length, others need explicit cache breakpoints and charge a write premium; caches expire after minutes unless refreshed.\n**When it helps:** long shared system prompts and tool definitions, few-shot examples, RAG over the same large document, multi-turn chats (history is a growing prefix), agent loops, and many questions over one long context. TTFT and cost drop sharply.\n**Design for it:**\n- Put **static content first** (system prompt, tools, documents) and dynamic content (user question, timestamps, IDs) **last**.\n- Keep the static part byte-identical: no timestamps or random ordering of tools.\n- Route requests with the same prefix to the same replica (prefix-aware load balancing) for self-hosted setups.\n- Monitor cache hit rate.",
"k": [
"Reuse KV for identical token prefixes",
"vLLM APC, SGLang RadixAttention, provider caching",
"Static first, dynamic last; byte-identical",
"Prefix-aware routing; track hit rate"
],
"f": [
"Why does putting a timestamp in the system prompt hurt?",
"How does prefix caching interact with multi-replica load balancing?"
],
"s": [
"R4_TP_INFER",
"R4_PH_INFER",
"GH_AMIT",
"R4_CSS_BEDROCK"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "What is chunked prefill, and what is head-of-line blocking in unified prefill-decode engines?",
"a": "In a continuous-batching engine, each iteration processes a batch containing decode steps for running requests and possibly prefill for new requests.\n**Head-of-line blocking:** a new request with a 30K-token prompt needs a long, compute-heavy prefill. If the engine runs it as one step, every in-flight decode waits for it, so all streaming users see a stall (ITL spike), and requests queued behind it wait too.\n**Chunked prefill** splits long prefills into chunks (e.g. 512–2,048 tokens) and schedules them alongside decode tokens under a per-step **token budget**. Each iteration does some prefill and all pending decodes.\n**Benefits:**\n- Smoother, bounded inter-token latency for running requests (better p99 ITL).\n- Better GPU utilisation: decode is memory-bound and prefill is compute-bound, so mixing them fills both resources.\n**Costs:** the long request's own TTFT increases slightly (prefill spread over several steps), and chunk size is a tuning knob: smaller chunks protect ITL, larger chunks favour TTFT and throughput.\nvLLM enables chunked prefill by default in recent versions; the next step beyond it is **prefill–decode disaggregation**, which runs the two phases on separate GPUs.",
"k": [
"Long prefills stall decodes (HOL blocking)",
"Split prefill into chunks under a token budget",
"Mix compute-bound prefill with memory-bound decode",
"Tune chunk size: ITL vs TTFT"
],
"f": [
"How would you pick the token budget?",
"When does chunked prefill stop being enough?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "What is prefill–decode disaggregation, and when does it pay off?",
"a": "**Idea:** run prefill and decode on **separate GPU pools**. Prefill workers process prompts and produce the KV cache; the KV cache is transferred (over NVLink/InfiniBand/RDMA) to decode workers that generate tokens.\n**Why:** the phases have opposite profiles. Prefill is compute-bound and bursty; decode is memory-bandwidth-bound and latency-sensitive. In a unified engine they interfere: prefills cause ITL spikes, and batching choices can't satisfy both. Separating them lets you:\n- tune each pool independently (parallelism strategy, batch size, even GPU type),\n- scale them separately according to traffic mix (long prompts → more prefill capacity),\n- meet strict TTFT and ITL SLOs simultaneously, improving goodput.\n**When it pays off:** large deployments with long prompts (RAG, agents, code), strict latency SLOs, and high, steady traffic. Systems: DistServe, Splitwise, Mooncake, NVIDIA Dynamo, llm-d, and vLLM/SGLang disaggregated modes.\n**When it doesn't:** small deployments (a few GPUs) or short prompts, where KV transfer overhead, extra complexity and stranded capacity outweigh the gains; chunked prefill is usually enough there.",
"k": [
"Separate prefill and decode pools",
"KV cache transferred between them",
"Independent scaling/tuning; better goodput under SLOs",
"Worth it at scale with long prompts; overhead otherwise"
],
"f": [
"What network bandwidth do you need for KV transfer?",
"How would you size the prefill vs decode pools?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How do serving engines serve many LoRA adapters on one shared base model?",
"a": "Fine-tuning many customers or tasks with LoRA produces small adapters (often tens to hundreds of MB) on one base model. Deploying a full model copy per adapter wastes GPUs.\n**Multi-LoRA serving** (S-LoRA, Punica, LoRAX, vLLM `--enable-lora`, TensorRT-LLM, SGLang):\n- **One copy of base weights** on the GPU; adapters stored in host memory and loaded into a GPU adapter cache on demand (LRU eviction, sometimes paged together with the KV cache).\n- **Heterogeneous batching:** requests for different adapters run in the same batch. The base matmul is shared; the low-rank `B·A·x` adapter products are computed per request using specialised kernels (segmented/batched gather matmuls like Punica's SGMV) so adapters with different ranks can be mixed efficiently.\n- Requests specify the adapter (e.g. model name in an OpenAI-compatible API).\n**Trade-offs:**\n- Extra compute per token (small for low rank) and some kernel overhead versus merged weights.\n- Limits on max active adapters per batch and max rank; adapter load latency on cache misses (cold adapters).\n- You can't merge adapters into weights (that would require a separate model copy per adapter).\nFor a few very high-traffic adapters, a dedicated merged deployment can still be faster.",
"k": [
"Shared base weights, adapter cache",
"Mixed-adapter batches with SGMV-style kernels",
"Cold adapter load latency; rank/count limits",
"Merge only for very hot adapters"
],
"f": [
"How would you route requests to replicas that already hold an adapter?",
"What is the cost of LoRA at inference vs merged weights?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What is the difference between weight-only and weight-and-activation quantization, and why does weight-only quantization speed up decode but not prefill?",
"a": "**Weight-only quantization (W4A16, W8A16):** weights stored in INT4/INT8 (e.g. GPTQ, AWQ); at run time they are dequantized on the fly and the matmul runs in FP16/BF16.\n**Weight-and-activation quantization (W8A8 INT8 like SmoothQuant, FP8 W8A8, FP4):** both operands are low precision and the matmul runs on low-precision tensor cores, increasing compute throughput too.\n**Why weight-only helps decode:** decode at small batch is **memory-bandwidth-bound**; the cost is reading weights from HBM. INT4 weights are 4× fewer bytes than FP16, so tokens/s can rise substantially (and the model fits on fewer GPUs).\n**Why it doesn't help prefill (or large batches):** prefill is **compute-bound**; the matmuls still run at FP16 speed, and dequantization adds work. So TTFT for long prompts barely improves and can even get worse; at high batch sizes the advantage also shrinks.\n**W8A8/FP8** speeds up the compute-bound phases as well, as long as hardware supports it (FP8 on Hopper/Ada and newer, FP4 on Blackwell). Activations are harder to quantize because of outlier channels, which methods like SmoothQuant or per-token scaling address.",
"k": [
"Weight-only: dequantize to FP16 for matmul",
"W8A8/FP8: low-precision compute",
"Decode bandwidth-bound → weight-only helps",
"Prefill compute-bound → needs activation quantization"
],
"f": [
"Why are activations harder to quantize than weights?",
"Which hardware supports FP8 and FP4 tensor cores?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What is the conceptual difference between GPTQ and AWQ? Where does LLM.int8() fit?",
"a": "All are **post-training** quantization methods for LLM weights, using a small calibration set.\n**GPTQ:** quantizes weights **layer by layer** using approximate **second-order information** (the Hessian of the layer's reconstruction error, from calibration activations). It quantizes weights column by column and **updates the remaining unquantized weights** to compensate for the error introduced, minimising output error. Strong accuracy at 3–4 bits; quantization takes longer.\n**AWQ (Activation-aware Weight Quantization):** observes that a small fraction of weight channels are **salient** because they multiply large activations. Instead of keeping them in FP16 (mixed precision is slow), it **scales** those channels up before quantization (and inversely scales activations) so their relative error shrinks. No weight updates or backprop; fast, robust, generalises well across domains, and hardware-friendly.\n**LLM.int8():** an **8-bit** method (bitsandbytes) that handles rare **outlier feature dimensions** (large-magnitude activations) by **mixed-precision decomposition**: outlier columns are computed in FP16, everything else in INT8. Preserves accuracy at 8 bits but is often slower than FP16 because of the split.\nIn practice: AWQ/GPTQ for 4-bit weight-only serving; FP8 for Hopper+ GPUs; bitsandbytes mainly for QLoRA training and memory-constrained experiments.",
"k": [
"GPTQ: Hessian-based, error compensation on remaining weights",
"AWQ: protect salient channels via scaling, no updates",
"LLM.int8(): outlier dims in FP16",
"All PTQ with calibration data"
],
"f": [
"How big should the calibration set be, and what should it contain?",
"Why is mixed precision slow on GPUs?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Compare post-training quantization with quantization-aware training. What breaks when you push weights to 2–4 bits?",
"a": "**Post-training quantization (PTQ):** quantize an already trained model using a small calibration set (GPTQ, AWQ, SmoothQuant, FP8 scaling). Cheap (minutes to hours), no training data or pipeline needed; works very well at 8 bits and usually well at 4 bits.\n**Quantization-aware training (QAT):** simulate quantization during training or fine-tuning (fake-quant ops with straight-through gradient estimators), so the model learns weights that are robust to rounding. Costs a training run and data, but preserves much more quality at low bit-widths. Some vendors now release QAT checkpoints (e.g. 4-bit QAT variants of open models).\n**What breaks at 2–4 bits:**\n- Each weight has only 4–16 levels, so **outlier weights and salient channels** get crushed; errors accumulate across dozens of layers.\n- **Reasoning, maths, code, long-context and multilingual** performance degrade first, often more than perplexity or simple benchmarks suggest.\n- Smaller models suffer more than large ones.\n- Group size and scale granularity matter: per-group scaling (e.g. groups of 128) helps but adds overhead.\nMitigations: keep sensitive layers (embeddings, lm_head, first/last layers) in higher precision, smaller group sizes, QAT or quantization-aware fine-tuning, and evaluate on your task, not just perplexity.",
"k": [
"PTQ: cheap, calibration only",
"QAT: trains with fake quantization, better at low bits",
"2–4 bits: outliers crushed, errors accumulate",
"Reasoning/code degrade first; mixed precision for sensitive layers"
],
"f": [
"How would you measure quality loss from 4-bit quantization?",
"What is group size in quantization?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Should you quantize the KV cache? What are the trade-offs of FP8 or INT8 KV caches?",
"a": "At long contexts and high concurrency the KV cache, not the weights, dominates memory, so quantizing it directly increases capacity.\n**Benefits of FP8/INT8 KV cache:**\n- Roughly **2× more tokens** in the same memory versus FP16: longer contexts or more concurrent requests, so higher throughput.\n- Less memory traffic per decode step for attention, which helps long-context decode speed.\n**Costs and risks:**\n- Some accuracy loss, usually small for FP8 with per-tensor or per-head scales, larger for INT4 or naive INT8; tasks that rely on precise recall over long context (retrieval, long-document QA, code) are most sensitive.\n- Keys are more sensitive than values because of outlier channels; methods like KIVI use per-channel scaling for keys and per-token for values.\n- Requires kernel support (vLLM/TensorRT-LLM support FP8 KV cache; calibrated scales improve quality).\n- Dequantization overhead in attention kernels on hardware without native support.\n**Decision:** enable FP8 KV cache when memory limits concurrency or context, then verify with long-context evals (RULER-style, your own long-document tasks) and compare throughput at your SLO.",
"k": [
"KV dominates memory at long context/high concurrency",
"FP8/INT8 ≈ 2× capacity",
"Accuracy risk on precise long-context recall",
"Kernel support and calibrated scales; verify with long-context evals"
],
"f": [
"Why are keys harder to quantize than values?",
"How would this interact with prefix caching?"
],
"s": [
"R4_TP_INFER",
"R4_PH_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What are the range and precision differences between FP8 E4M3, FP8 E5M2 and INT8 for inference?",
"a": "All are 8 bits; they split those bits differently.\n- **FP8 E4M3:** 1 sign, 4 exponent, 3 mantissa bits. Max ≈ ±448, more precision (finer steps) but narrower range. Used for **weights and activations in inference** (and forward pass in FP8 training).\n- **FP8 E5M2:** 1 sign, 5 exponent, 2 mantissa bits. Max ≈ ±57,344, wider range but coarser precision. Mainly used for **gradients** in training, where dynamic range matters more.\n- **INT8:** 256 evenly spaced levels between a scale-defined min and max. Uniform precision across its range, so outliers force a large scale and crush small values; needs careful per-channel/per-token scales (e.g. SmoothQuant) for activations.\n**Why FP8 is popular for inference:** floating-point spacing is relative (finer near zero, coarser for large values), which matches the long-tailed distributions of LLM activations better than a uniform grid, so FP8 W8A8 often needs less calibration effort than INT8 W8A8 for similar accuracy. Both still need scaling factors (per-tensor or finer).\n**Hardware:** FP8 tensor cores exist on NVIDIA Hopper/Ada and later (and recent AMD GPUs); INT8 is supported more widely, including older GPUs and CPUs.",
"k": [
"E4M3: more precision, ±448",
"E5M2: more range, for gradients",
"INT8: uniform grid, outlier-sensitive",
"FP8 fits long-tailed activations; hardware support differs"
],
"f": [
"What is a scaling factor and how is it chosen?",
"What does FP4 (e.g. NVFP4/MXFP4) add?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "What is GGUF, and why is llama.cpp popular for CPU and edge inference?",
"a": "**GGUF** is the single-file model format used by **llama.cpp** (and tools built on it such as Ollama and LM Studio). One file holds the weights, tokenizer, architecture metadata and quantization info, so a model is portable and memory-mappable.\n**Quantization types** range from 8-bit down to ~2 bits, e.g. `Q8_0`, `Q5_K_M`, `Q4_K_M`, and **k-quants** that use block-wise scales with super-blocks, plus importance-matrix (imatrix) variants that preserve quality at low bits. `Q4_K_M` is a common balance of size and quality.\n**Why it suits CPUs and edge devices:**\n- Small memory footprint: a 7–8B model at 4-bit needs about 4–5 GB, fitting laptops and some phones.\n- **Memory-mapped loading** gives fast startup and lets the OS page weights.\n- Highly optimised C/C++ kernels for CPU SIMD (AVX2/AVX-512, ARM NEON), Apple Metal, CUDA, Vulkan, with **partial GPU offload** of layers when VRAM is limited.\n- No Python stack or heavy dependencies; easy to embed.\n**Limits:** much lower throughput than GPU servers like vLLM for many concurrent users; it is optimised for single-user/local inference. Use it for local assistants, privacy-sensitive offline use, prototyping and edge deployments.",
"k": [
"Single-file format with metadata",
"k-quants and imatrix low-bit quantization",
"CPU SIMD/Metal kernels, mmap, partial offload",
"Great for local/edge, not high-concurrency serving"
],
"f": [
"How would you choose between Q4_K_M and Q8_0?",
"When would you use vLLM instead of llama.cpp?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ds",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you measure the accuracy degradation caused by quantization before deploying a model?",
"a": "1. **Baseline:** run the full-precision model and the quantized model on the **same** prompts, settings and decoding parameters (greedy or fixed seeds).\n2. **Quick signal: perplexity** on held-out text from your domain (and a standard set like WikiText). Small increases are expected; large jumps are a red flag. Perplexity alone hides task-level damage.\n3. **Task benchmarks** that matter for your use: e.g. MMLU-style knowledge, GSM8K/maths, HumanEval/code, long-context retrieval, multilingual sets if relevant. Low-bit quantization usually hurts reasoning, code and long context first.\n4. **Your own eval suite:** production-like prompts with your metrics (exact match, JSON validity, tool-call accuracy, LLM-judge pairwise preference against the full-precision model). Pairwise win/tie/loss is a sensitive way to detect regressions.\n5. **Output-level comparison:** agreement rate between the two models' answers, KL divergence of token distributions on sample prompts.\n6. **Slices:** check per language, per task type and for long inputs; averages hide regressions.\n7. **Performance side:** measure latency, throughput and memory at your SLOs, so you compare the quality loss against the actual gain.\nDecide with an explicit threshold (e.g. <1% drop on key metrics) and keep the full-precision model as a fallback.",
"k": [
"Same prompts/settings, compare to baseline",
"Perplexity as a quick but incomplete signal",
"Task benchmarks + own eval suite + pairwise judging",
"Slices and performance gains vs quality loss"
],
"f": [
"Why can perplexity look fine while code accuracy drops?",
"How would you test long-context degradation?"
],
"s": [
"R4_TP_INFER",
"R4_PH_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Compare speculative decoding variants: draft models, Medusa, EAGLE and n-gram/prompt-lookup decoding. Why can the target model verify several tokens in one pass?",
"a": "**Why verification is cheap:** decode is memory-bound, so a forward pass over k+1 positions costs almost the same as over 1 (the weights are read once). The target model scores all drafted tokens in **parallel** and accepts the longest prefix consistent with its own distribution (rejection sampling keeps the output distribution identical). Speedup depends on the **acceptance rate**.\n**Variants:**\n- **Separate draft model:** a small model from the same family proposes k tokens. Simple, but needs a compatible tokenizer and extra memory/compute for the draft.\n- **Medusa:** adds several extra **decoding heads** to the target model that predict tokens at positions +2, +3,...; candidates are verified with **tree attention**. No separate model, but the heads need training.\n- **EAGLE (1/2/3):** a lightweight draft head that predicts at the **feature level** using the target's hidden states (plus the sampled token), giving higher acceptance rates; EAGLE-2/3 use dynamic draft trees. Among the fastest methods in vLLM/SGLang/TensorRT-LLM.\n- **N-gram / prompt-lookup decoding:** drafts by copying continuations from the prompt where the last n tokens match. No model at all; very effective when output repeats input (summaries, code edits, RAG with quotes, rewriting), useless otherwise.\nSpeculation helps most at low batch sizes; at high load the extra verification compute can reduce throughput.",
"k": [
"Parallel verification is ~free when memory-bound",
"Draft model vs Medusa heads vs EAGLE feature drafting",
"Prompt lookup for copy-heavy tasks",
"Gains depend on acceptance rate and batch size"
],
"f": [
"Why does speculative decoding preserve the output distribution?",
"When would you disable it under load?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Why is tensor parallelism used within a node and pipeline parallelism across nodes? How do you shard a model for inference, including expert parallelism?",
"a": "**Tensor parallelism (TP):** split each layer's weight matrices across GPUs (columns/rows); every layer needs **all-reduce** communication of activations. Communication is frequent and latency-sensitive, so it needs high-bandwidth links like **NVLink/NVSwitch inside a node**. TP reduces per-GPU memory and per-token latency.\n**Pipeline parallelism (PP):** assign different layers to different GPUs/nodes; only activations at stage boundaries are sent, so it tolerates slower **inter-node** networks (InfiniBand/Ethernet). It adds pipeline bubbles and doesn't reduce single-request latency; with micro-batching it keeps stages busy.\n**Typical layout:** TP = GPUs per node (e.g. 8), PP = number of nodes, for models that don't fit on one node.\n**Expert parallelism (EP)** for MoE models: place different experts on different GPUs; tokens are routed with **all-to-all** communication to the GPUs holding their selected experts. Often combined with data parallelism for attention layers (e.g. DP attention + EP experts in DeepSeek-style deployments).\n**Choosing:** use the smallest TP that fits the model with enough KV-cache room; add replicas (data parallel) for throughput rather than more TP, since TP efficiency drops as communication grows. Benchmark TP2×4 replicas vs TP8×1 for your traffic.",
"k": [
"TP: split matrices, all-reduce per layer, needs NVLink",
"PP: split layers, boundary activations, cross-node",
"EP: experts across GPUs with all-to-all",
"Smallest TP that fits; scale with replicas"
],
"f": [
"What are pipeline bubbles?",
"How does MoE routing imbalance affect EP?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT",
"R4_DF_DATABRICKS"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "When would you choose vLLM, SGLang or TensorRT-LLM for serving?",
"a": "**vLLM:** open-source, Python-first engine with PagedAttention, continuous batching, automatic prefix caching, chunked prefill, speculative decoding, multi-LoRA, many quantization formats, and an **OpenAI-compatible server**. Broadest model and hardware support (NVIDIA, AMD, TPU, others) and fast support for new models. The default choice for most teams.\n**SGLang:** high-performance engine with **RadixAttention** (aggressive prefix reuse across requests), fast constrained/structured decoding, and a frontend language for multi-call programs. Excellent for **agentic and multi-turn workloads, structured outputs, and large MoE models** (DeepSeek-style deployments with DP attention and expert parallelism).\n**TensorRT-LLM:** NVIDIA's library with highly optimised kernels, FP8/FP4 support and in-flight batching, often the highest raw throughput on NVIDIA GPUs, served via Triton or NVIDIA NIM/Dynamo. Historically required building engines per model/GPU configuration (newer versions add a PyTorch-based workflow), with less flexibility and NVIDIA-only hardware.\n**Decision:** benchmark on your model, hardware, prompt/output lengths and SLOs. Choose vLLM for flexibility and ecosystem, SGLang for prefix-heavy/structured/agentic traffic, TensorRT-LLM when squeezing maximum performance from a fixed NVIDIA deployment justifies the extra engineering.",
"k": [
"vLLM: broad support, OpenAI-compatible, default",
"SGLang: RadixAttention, structured/agentic, MoE",
"TRT-LLM: max NVIDIA performance, more build effort",
"Benchmark on your workload"
],
"f": [
"What would you benchmark to decide?",
"How does NVIDIA NIM relate to TensorRT-LLM?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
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
"q": "What are CUDA Graphs, operator fusion and torch.compile, and why do they speed up decode?",
"a": "During decode each step does relatively little work per kernel (small batch × one token), so **overheads** become a large share of the step time:\n**CPU launch overhead → CUDA Graphs.** A transformer step launches hundreds of small kernels; launching each from Python/CPU costs microseconds, and at small batch the GPU waits on the CPU. A **CUDA Graph** captures the whole sequence of kernel launches once and replays it with a single launch. Requires static shapes and memory addresses, so engines like vLLM capture graphs for a set of batch sizes and pad to the nearest one.\n**Memory traffic → operator fusion.** Separate kernels for bias add, activation, normalisation and residual each read and write the tensor from HBM. **Fusing** them into one kernel keeps data in registers/shared memory, cutting memory round trips, which matters because decode is memory-bound. FlashAttention is a prime example of fusion.\n**torch.compile** traces PyTorch code into a graph and uses compilers (TorchInductor generating Triton kernels) to fuse operations, remove Python overhead and optionally use CUDA Graphs (`mode=\"reduce-overhead\"`).\n**Trade-offs:** compile and capture time at startup (longer cold starts), extra memory for graph pools, and dynamic shapes can trigger recompilation.",
"k": [
"Decode = many small kernels; overhead dominates",
"CUDA Graphs remove CPU launch overhead",
"Fusion cuts HBM round trips",
"torch.compile fuses and can use graphs; startup cost"
],
"f": [
"Why do CUDA Graphs need static shapes?",
"How do they affect cold-start time?"
],
"s": [
"R4_TP_INFER",
"R4_DF_DATABRICKS"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What causes long cold-start times for new LLM replicas, and how do you autoscale LLM serving?",
"a": "**Cold-start components:**\n1. Scheduling a GPU node (and provisioning it if the cluster must scale up): minutes.\n2. Pulling a large container image (CUDA, PyTorch, engines).\n3. **Downloading weights** (tens to hundreds of GB) from a model hub or object storage.\n4. Loading weights into GPU memory; building/loading engines (TensorRT-LLM).\n5. **Warm-up:** CUDA Graph capture, torch.compile, KV-cache allocation.\nTotal can be several minutes, far longer than typical web autoscaling assumes.\n**Mitigations:** cache weights on local NVMe or a shared high-throughput filesystem; safetensors with streaming loaders; pre-pulled images; pre-built engines and compile caches; keep a **warm pool** of idle replicas or scale-to-one rather than zero; GPU snapshot/restore features where available.\n**Autoscaling signals:** CPU/GPU utilisation is misleading. Scale on **queue length/waiting requests**, KV-cache utilisation, TTFT/ITL against SLOs, or tokens per second per replica (e.g. KEDA or custom metrics on Kubernetes).\n**Policy:** scale up early (predictive, schedule-based for known peaks), scale down slowly; shed or queue low-priority traffic during spikes; fall back to a hosted API when capacity runs out.",
"k": [
"Node provision, image pull, weight download, load, warm-up",
"Local weight cache, prebuilt engines, warm pools",
"Scale on queue depth/KV usage/latency, not GPU %",
"Predictive scale-up, slow scale-down, overflow fallback"
],
"f": [
"Why is scale-to-zero hard for LLMs?",
"What metric would you put in your HPA?"
],
"s": [
"R4_TP_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Why is GPU memory usage from nvidia-smi a poor indicator of serving capacity? What should you monitor instead?",
"a": "**Memory:** engines like vLLM **pre-allocate** a fixed fraction of GPU memory (e.g. `gpu_memory_utilization=0.9`) at startup for weights plus the paged KV-cache pool. `nvidia-smi` therefore shows ~90% used whether the server is idle or saturated; it reflects the reservation, not live usage.\n**Utilisation:** the \"GPU-Util\" percentage only means some kernel was running during the sample window. A memory-bound decode kernel using a fraction of the SMs still reports high utilisation, so it says little about headroom.\n**Monitor instead (engine metrics, e.g. vLLM's Prometheus endpoint):**\n- **KV-cache usage** percentage and **preemptions/swaps** (the pool filling up).\n- **Running vs waiting requests** (queue depth).\n- **TTFT, ITL/TPOT, end-to-end latency** percentiles against SLOs.\n- Prompt and generation **tokens per second**, prefix-cache hit rate, batch sizes.\n- Hardware-level: SM activity/occupancy and memory bandwidth via DCGM for deeper profiling.\nCapacity is reached when latency SLOs start failing or requests queue, which these metrics show directly.",
"k": [
"Pre-allocated KV pool makes memory look full",
"GPU-Util ≠ SM saturation",
"Watch KV usage, preemptions, queue depth",
"Latency percentiles and tokens/s; DCGM for deeper profiling"
],
"f": [
"What does a preemption mean in vLLM?",
"How would you set alerts for capacity?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"arch",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do Mixture-of-Experts models affect inference engine design?",
"a": "In an MoE layer, a router sends each token to a few experts (e.g. top-2 or top-8 of 64–256), so **active parameters per token** are far fewer than total parameters.\n**Implications:**\n- **Memory:** all experts must be resident (or quickly reachable), so memory requirements follow **total** parameters (e.g. hundreds of billions), not active ones. Expert offloading to CPU is possible but slow.\n- **Compute:** per-token FLOPs follow active parameters, so MoE gives high quality per FLOP; prefill is relatively cheap.\n- **Bandwidth at small batch:** different tokens hit different experts, so a batch may read most experts' weights each step; decode at low batch is bandwidth-heavy, and benefits come with **larger batches** where each expert sees enough tokens.\n- **Parallelism:** **expert parallelism** distributes experts across GPUs with **all-to-all** token dispatch and combine; needs fast interconnects and optimised communication kernels (e.g. DeepEP).\n- **Load imbalance:** popular experts become hotspots; engines replicate hot experts or rebalance (expert-parallel load balancers).\n- **Batching/scheduling:** grouped GEMM kernels for many small expert matmuls; capacity factors and token dropping in some implementations.\n- Quantization often targets expert weights since they dominate memory.",
"k": [
"Memory follows total params, compute follows active",
"Low-batch decode reads many experts",
"Expert parallelism with all-to-all",
"Load balancing and grouped GEMMs"
],
"f": [
"Why do MoE models favour large-batch serving?",
"How would you serve an MoE model on limited GPUs?"
],
"s": [
"R4_DF_DATABRICKS"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Your LLM endpoint's p99 latency doubled after a deploy with no model change. How do you diagnose it?",
"a": "**1. Confirm and scope:** which metric moved (TTFT, ITL, queue time, end-to-end)? All routes or some? All replicas or some? Correlate exactly with the deploy time.\n**2. Diff the deploy:** engine version (vLLM/TRT-LLM upgrade), config flags (max batch tokens, `max_num_seqs`, chunked prefill, prefix caching, speculative decoding, CUDA Graph capture sizes), quantization, tokenizer/chat template, container base image, CUDA/driver, GPU type or node pool, replica count, load-balancer settings.\n**3. Check the traffic:** did prompt lengths change (a new system prompt or larger RAG context raises TTFT), or max output tokens? Did prefix-cache hit rate drop because the prompt now includes a dynamic value at the start?\n**4. Engine metrics:** queue depth, KV-cache usage and **preemptions** (a smaller KV pool or larger batches cause thrashing), batch sizes, tokens/s per replica.\n**5. System:** CPU throttling in the container (tokenisation and scheduling are CPU work), noisy neighbours, network between gateway and model, cold replicas from autoscaling.\n**6. Reproduce** with a fixed benchmark (same prompts, concurrency) on old vs new build; bisect config changes.\n**7. Mitigate first:** roll back or shift traffic, then fix; add the benchmark to CI to catch it next time.",
"k": [
"Scope which latency component moved",
"Diff engine version/config/infrastructure",
"Check prompt lengths and prefix-cache hit rate",
"Engine metrics (KV, preemptions), CPU; reproduce, roll back"
],
"f": [
"How would you catch this in CI next time?",
"What does a drop in prefix-cache hit rate look like in metrics?"
],
"s": [
"R4_PH_INFER",
"GH_AMIT"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops",
"research"
],
"x": [
"mid",
"sr"
],
"q": "How do you design a credible LLM inference benchmark?",
"a": "**Workload realism:**\n- Use real or realistic **prompt and output length distributions** from production (not fixed 128-in/128-out), including long-tail prompts.\n- Realistic arrival pattern: Poisson or replayed traces at several request rates, not just a closed loop of N concurrent users.\n- Include shared prefixes if production has them (system prompts, RAG docs), or explicitly disable prefix caching to measure worst case.\n**Metrics:**\n- TTFT, ITL/TPOT, end-to-end latency at **p50/p90/p99**, throughput, and **goodput** at your SLOs.\n- Plot latency vs throughput curves across request rates; find the saturation point.\n- Cost per million tokens at the SLO-compliant operating point.\n**Fairness and correctness:**\n- Same model weights/precision, same decoding parameters, same max tokens; check output quality didn't change (quantization, speculative settings).\n- Warm up before measuring; run long enough; repeat runs and report variance.\n- Pin versions of engine, driver, CUDA; record hardware topology and parallelism settings.\n- Measure client-side and server-side; ensure the load generator isn't the bottleneck.\nTools: vLLM's benchmark scripts, NVIDIA GenAI-Perf, LLMPerf-style harnesses, or your own trace replayer.",
"k": [
"Production-like length distributions and arrival rates",
"Latency percentiles, goodput, latency-vs-throughput curves",
"Equal settings; verify output quality",
"Warm-up, repeats, pinned versions, client bottlenecks"
],
"f": [
"Why are fixed input/output lengths misleading?",
"How would you compare two GPUs fairly?"
],
"s": [
"R4_PH_INFER"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Why can grammar-constrained (structured) decoding add latency, and how do engines reduce that cost?",
"a": "**Constrained decoding** guarantees the output matches a JSON Schema, regex or grammar by **masking invalid tokens** at every step: the engine tracks the grammar state (finite-state machine for regex/simple schemas, pushdown automaton for context-free grammars like nested JSON) and only allows tokens that keep the output valid.\n**Latency sources:**\n- **Mask computation per step:** checking which of ~100K–250K vocabulary tokens are valid in the current state. Done naively on the CPU in Python, it can take longer than the GPU's forward pass, stalling decode.\n- **Grammar compilation:** converting a schema into an automaton can take noticeable time on the first request for each new schema.\n- Synchronisation between CPU masking and GPU sampling reduces batching efficiency.\n- Tokens that span grammar boundaries make state tracking complex.\n**How engines reduce it:** precompute token masks per automaton state and cache them (Outlines' index), split context-independent tokens from those needing runtime checks (**XGrammar**, used by vLLM/SGLang/TensorRT-LLM; **llguidance**), overlap mask computation with the GPU forward pass, cache compiled grammars by schema, and use jump-forward decoding (emit deterministic tokens such as fixed keys without model steps).\nKeep schemas simple and reuse them to benefit from caches.",
"k": [
"Mask invalid tokens via FSM/PDA",
"Per-step mask and grammar compile costs",
"Precomputed masks, XGrammar/llguidance, caching",
"Overlap with GPU, jump-forward decoding"
],
"f": [
"What is jump-forward decoding?",
"When would you prefer post-hoc validation instead?"
],
"s": [
"R4_TP_INFER"
]
},
{
"t": "infer",
"d": "M",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "When do you use synchronous, streaming, asynchronous or batch inference for LLM workloads?",
"a": "- **Synchronous request/response:** client waits for the full answer. Fine for short outputs and backend-to-backend calls (classification, extraction) with tight timeouts.\n- **Streaming (SSE/WebSockets):** tokens are sent as they're generated. Best for chat UIs; perceived latency is TTFT rather than total time. Needs handling of disconnects, partial outputs and moderation on streamed text.\n- **Asynchronous jobs:** the client submits a task, gets a job ID, and polls or receives a webhook. Use for long agent runs, document processing and anything exceeding HTTP or gateway timeouts. Back it with a queue (SQS, Pub/Sub, Kafka, Celery) and workers; persist state for retries.\n- **Batch inference:** submit large sets of requests to an offline batch API (OpenAI/Anthropic/Bedrock/Vertex batch, typically about 50% cheaper with completion windows up to ~24 hours) or run your own offline jobs with high-throughput settings. Use for evaluations, backfills, nightly summarisation, embedding whole corpora, data labelling.\n**Design notes:** separate interactive and batch capacity (or priority queues) so batch jobs don't hurt user latency; make jobs idempotent; respect per-model batch limits and file formats; track per-request failures and retry only those.",
"k": [
"Sync for short backend calls",
"Streaming for chat UX (TTFT)",
"Async jobs for long tasks with queues",
"Batch APIs ~50% cheaper for offline work"
],
"f": [
"How would you handle a 2-hour agent task in a web app?",
"What breaks when you stream and also need output moderation?"
],
"s": [
"GH_AMIT",
"R4_CSS_BEDROCK"
]
},
{
"t": "infer",
"d": "H",
"r": [
"mle",
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How would you load-balance heterogeneous LLM inference requests across replicas?",
"a": "Round-robin works poorly for LLMs because requests differ hugely in cost (a 50-token chat vs a 50K-token document) and replicas hold different cached state.\n**Better strategies:**\n- **Load-aware routing:** route by each replica's live engine metrics (queue depth, running requests, KV-cache utilisation, pending prefill tokens) rather than connection counts; least-outstanding-tokens rather than least-requests.\n- **Prefix/KV-cache-aware routing:** send requests sharing a prefix (same system prompt, same conversation, same document) to the replica that already has it cached, using consistent hashing on prefix blocks, balanced against load to avoid hotspots. Examples: llm-d, NVIDIA Dynamo's KV-aware router, SGLang router.\n- **Session affinity** for multi-turn chats.\n- **Size-based pools:** separate pools for long-context and short requests, or prefill/decode disaggregation, so long prompts don't stall short ones.\n- **Priority classes:** interactive traffic over batch; admission control and load shedding when SLOs are at risk.\n- **Adapter/model-aware routing** for multi-LoRA or multi-model fleets (route to replicas that already hold the adapter).\nEvaluate with goodput under realistic traces; the Kubernetes Gateway API Inference Extension standardises some of these patterns.",
"k": [
"Requests vary greatly in cost",
"Route on engine load and outstanding tokens",
"Prefix/KV-aware and session affinity",
"Pools, priorities, admission control"
],
"f": [
"How do you balance cache affinity against hotspots?",
"What metrics would the router need from each replica?"
],
"s": [
"R4_DF_DATABRICKS",
"GH_AMIT"
]
},
{
"t": "ops",
"d": "E",
"r": [
"ops",
"mle",
"genai"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "What is LLMOps, and how does it differ from traditional MLOps?",
"a": "**LLMOps** is the set of practices for building, deploying, monitoring and improving applications built on large language models.\n**What carries over from MLOps:** versioning, CI/CD, reproducibility, monitoring, governance, cost tracking.\n**What's different:**\n- **The artifact:** most teams don't train models; they compose **prompts, retrieval pipelines, tools and third-party model APIs**. Prompts and retrieval configs become versioned artifacts alongside code.\n- **Evaluation:** outputs are open-ended text; accuracy on a test set is replaced by eval suites with LLM judges, human review and task-specific checks.\n- **Monitoring:** besides latency and errors, track hallucination/groundedness, safety violations, refusals, user feedback, token usage and cost per request; traces of multi-step chains and agents.\n- **Change sources:** behaviour changes when the provider updates a model, when the knowledge base changes or when prompts are edited, not only when you retrain.\n- **New infrastructure:** vector databases, LLM gateways, prompt registries, guardrails, semantic caches, GPU serving engines.\n- **Cost model:** pay-per-token and GPU costs dominate; optimisation is continuous (routing, caching, prompt length).\n- **Security:** prompt injection, data leakage, tool misuse.",
"k": [
"Prompts/retrieval/tools as versioned artifacts",
"Eval suites and LLM judges instead of simple accuracy",
"Monitor quality, safety, tokens and cost",
"Provider updates, vector DBs, gateways, guardrails"
],
"f": [
"What would your LLMOps stack look like?",
"How do you handle a provider silently updating a model?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "ops",
"d": "H",
"r": [
"arch",
"ops",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Design an LLM gateway that routes requests to different models and providers.",
"a": "An **LLM gateway** is a proxy between applications and model providers (e.g. LiteLLM, Portkey, Kong/Envoy AI Gateway, Azure API Management, Databricks AI Gateway, or in-house).\n**Core functions:**\n- **Unified API** (often OpenAI-compatible) across providers and self-hosted models; per-app virtual keys so real provider keys stay in a vault.\n- **Routing:** by model alias, cost/latency policy, task type or complexity (small model first, escalate to a large model), region/data residency, tenant.\n- **Resilience:** retries with backoff, timeouts, **fallbacks** across providers/regions on errors, 429s or latency breaches, circuit breakers, load balancing across deployments and quotas.\n- **Rate limiting and quotas** per user, team, tenant (requests and tokens), budgets with alerts.\n- **Caching:** exact and optional semantic caching; pass-through of provider prompt caching.\n- **Guardrails:** input/output filters for PII, injection and content safety, applied centrally.\n- **Observability:** logs and traces with tokens, cost, latency, model version per request; cost attribution per team; PII-redacted payload logging.\n- **Governance:** allow-listed models, version pinning, audit trails.\n**Design concerns:** keep it stateless and horizontally scalable, add minimal latency (streaming pass-through), avoid making it a single point of failure (multi-AZ, health checks), and treat prompts/responses in logs as sensitive data.",
"k": [
"Unified API + key management",
"Routing, fallbacks, retries, circuit breakers",
"Quotas, caching, guardrails centrally",
"Observability and cost attribution; stateless and HA"
],
"f": [
"How would you route by query complexity?",
"How do you keep the gateway from adding latency to streams?"
],
"s": [
"R4_IB_LLM",
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"mle",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What is tracing for LLM applications? What are spans, and what should each span record?",
"a": "**Tracing** records the full execution path of one request through an LLM application, so you can see why a given answer was produced.\n- A **trace** is one end-to-end request (e.g. one chat turn or one agent run).\n- A **span** is one unit of work inside it, with a start/end time and a parent, forming a tree: the HTTP handler → retrieval span → embedding call → vector search → rerank → LLM call → tool call → output guardrail.\n**What spans should record:**\n- Inputs and outputs (prompt messages, retrieved chunk IDs and scores, tool arguments and results), with **PII redaction**.\n- Model name and version, parameters (temperature, max tokens), **token counts** (input, output, cached), **cost**, latency, TTFT.\n- Errors, retries, fallbacks taken, cache hits.\n- Metadata: user/tenant ID (pseudonymised), session/thread ID, prompt version, app version, feature flags.\n- Evaluation scores or user feedback attached later.\n**Tooling:** OpenTelemetry with the **GenAI semantic conventions**, and platforms such as LangSmith, Langfuse, Arize Phoenix, Datadog LLM Observability, MLflow Tracing. Sample high-volume traffic, but keep all errors and negative-feedback traces. Traces become datasets for evals and regression tests.",
"k": [
"Trace = request; spans = nested steps",
"Record inputs/outputs, tokens, cost, latency, versions",
"Redact PII; attach feedback and eval scores",
"OpenTelemetry GenAI conventions; turn traces into datasets"
],
"f": [
"How would you trace across microservices?",
"What sampling strategy would you use?"
],
"s": [
"R4_DC_AGENTIC",
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How do you implement streaming responses for LLM applications? Which protocols would you use?",
"a": "**Why:** users see the first words after TTFT instead of waiting for the whole answer, which matters for long responses.\n**Protocols:**\n- **Server-Sent Events (SSE):** one-way server → client over plain HTTP (`text/event-stream`). Used by OpenAI/Anthropic APIs; simple, works through most proxies, auto-reconnect in browsers. The default for chat UIs.\n- **WebSockets:** bidirectional, persistent; useful for voice, real-time collaboration, or when the client must send interrupts mid-stream.\n- **HTTP chunked responses / gRPC streaming** for service-to-service.\n**Implementation (e.g. FastAPI):** call the model with `stream=True`, iterate over chunks asynchronously, and yield events through a `StreamingResponse` with SSE formatting; send structured events (`token`, `tool_call`, `citation`, `done`, `error`).\n**Production details:**\n- Disable buffering on proxies/load balancers (e.g. Nginx `X-Accel-Buffering: no`), set idle timeouts long enough.\n- Handle client disconnects by cancelling the upstream generation to save tokens.\n- **Moderation on streams:** check output incrementally (per sentence/chunk) and be able to stop or retract; or buffer briefly for high-risk outputs.\n- Streaming structured JSON needs incremental parsers.\n- Log the complete response and token usage when the stream ends.",
"k": [
"SSE default for chat; WebSockets for bidirectional",
"Async generator → StreamingResponse",
"Disable proxy buffering; cancel on disconnect",
"Incremental moderation and logging at end"
],
"f": [
"How do you stream tool calls in an agent?",
"How would you moderate a streamed answer?"
],
"s": [
"R4_IB_LLM",
"GH_AMIT"
]
},
{
"t": "ops",
"d": "H",
"r": [
"ops",
"arch",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "How do you implement guardrails in production without adding too much latency?",
"a": "**Layered design:** cheap checks first, expensive ones only when needed.\n1. **Deterministic checks** (microseconds): input length limits, allow-listed formats, regex for secrets/PII patterns, blocklists, schema validation of outputs.\n2. **Small classifiers** (milliseconds): prompt-injection/jailbreak detectors (e.g. Prompt Guard-style models), toxicity classifiers, PII NER (Presidio), topic classifiers; run on CPU or a small GPU.\n3. **LLM-based checks** (hundreds of ms): Llama Guard-style safety models, groundedness checks, policy compliance; reserve for high-risk routes or sample them.\n**Latency tactics:**\n- **Run input guardrails in parallel** with retrieval or with the main LLM call; cancel the main call if the guardrail fails.\n- **Stream with incremental output checks** (per sentence) instead of waiting for the full response; stop and replace if a violation appears.\n- Use managed guardrail services close to the model (Azure AI Content Safety, Bedrock Guardrails) to avoid extra network hops.\n- Cache verdicts for repeated inputs; tier strictness by risk of the route or user.\n**Operate it:** log every block with reason, measure false-positive (over-blocking) and false-negative rates on labelled sets, and tune thresholds per use case; guardrails also need versioning and evals.",
"k": [
"Cheap deterministic → classifiers → LLM judges",
"Parallel input checks; streaming output checks",
"Managed services near the model; risk-tiered strictness",
"Measure false positives/negatives; version guardrails"
],
"f": [
"How would you handle a violation detected mid-stream?",
"What false-positive rate is acceptable?"
],
"s": [
"R4_IB_GENAI",
"R4_IB_LLM",
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How do you attribute LLM costs to teams or tenants on a shared platform, and investigate a bill that tripled in a month?",
"a": "**Attribution:**\n- Route all calls through a **gateway** or SDK wrapper that tags each request with team, application, tenant, feature and environment.\n- Use per-team **API keys/virtual keys**, separate cloud projects/accounts or provider workspaces, and cloud tagging (AWS application inference profiles with cost allocation tags, Azure resource/deployment tags, GCP labels).\n- Log tokens (input, cached, output, reasoning) × price per model per request; build dashboards and budgets with alerts per team.\n**Investigating a 3× bill:**\n1. Break the cost down by model, team, application, day and token type; find when the slope changed.\n2. Correlate with deploys: a new feature, longer system prompt, larger RAG top-k, switch to a pricier or reasoning model (thinking tokens), a removed cache, retries in a loop.\n3. Look for anomalies: a runaway agent or batch job, a client retry storm, abuse/scraping of a public endpoint, leaked keys, test traffic hitting production.\n4. Check cache hit rates (prompt caching broken by a dynamic prefix?).\n5. Fix and prevent: budgets and hard quotas per key, per-request max tokens, step limits for agents, anomaly alerts on daily spend, routing to cheaper models, prompt trimming.",
"k": [
"Tag every request; per-team keys and cloud tags",
"Tokens × price per request dashboards",
"Break down by model/team/day; correlate with deploys",
"Find runaway loops, abuse, cache breaks; add quotas/alerts"
],
"f": [
"How would you detect a runaway agent automatically?",
"How do reasoning tokens show up in billing?"
],
"s": [
"R4_CSS_BEDROCK",
"GH_AMIT"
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
"jr",
"mid",
"sr"
],
"q": "How do you route requests to different models based on complexity and cost (model routing / semantic routing)?",
"a": "**Goal:** send easy requests to cheap, fast models and hard ones to capable, expensive models, cutting cost while keeping quality.\n**Routing methods:**\n- **Rules:** by endpoint/feature, input length, user tier, presence of attachments.\n- **Semantic routing:** embed the query and compare with labelled example clusters (\"simple FAQ\", \"complex analysis\", \"code\"); fast and cheap.\n- **Classifier/LLM router:** a small model predicts difficulty or the best model; learned routers (e.g. RouteLLM-style) are trained on preference data indicating when a weak model's answer is good enough.\n- **Cascade:** try the cheap model first, check confidence or validate the output (schema, verifier, self-check), and escalate to the bigger model on failure.\n**Making it safe:**\n- Define quality per route with an eval set; measure the router's misroute rate and the quality on each path.\n- Bias toward the stronger model when uncertain for high-stakes tasks.\n- Log routing decisions and outcomes; retrain or adjust thresholds as traffic changes.\n- Consider latency: a cascade adds a second call on escalations.\nTypical savings are large when most traffic is simple, but always verify on your own distribution.",
"k": [
"Rules, semantic router, classifier, cascade",
"Escalate on low confidence or failed validation",
"Evaluate misroutes and per-path quality",
"Watch cascade latency; bias to strong model when high-stakes"
],
"f": [
"How would you train a learned router?",
"What's the risk of routing by query length alone?"
],
"s": [
"GH_AMIT"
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
"jr",
"mid",
"sr"
],
"q": "How do you roll out model or prompt upgrades without downtime or quality surprises (shadow, canary, feature flags)?",
"a": "1. **Version everything:** prompts, model IDs (pinned versions, not floating aliases), retrieval config, tool schemas, guardrail settings; tie them to a release.\n2. **Offline gate:** run the regression eval suite on the new version; require no significant drop on key slices.\n3. **Shadow mode:** send a copy of real production traffic to the new version without showing its output; compare outputs, latency, cost, safety flags and judge scores with the current version.\n4. **Canary / gradual rollout** behind **feature flags**: 1% → 5% → 25% → 100%, monitoring task success, user feedback, error rates, latency and cost; automated rollback on threshold breaches.\n5. **A/B test** for changes whose value must be measured on user outcomes.\n6. **Keep the old version deployable** for quick rollback; for provider models, keep access to the previous version until the deprecation date.\n**Zero-downtime mechanics:** blue/green deployments for self-hosted models (load the new model on new replicas, switch traffic at the gateway), drain in-flight streams before shutting down old replicas, and keep both prompt versions available so in-flight multi-turn sessions don't break.",
"k": [
"Pin and version prompts/models/configs",
"Offline evals → shadow → canary with flags",
"Automated rollback on metric breaches",
"Blue/green, drain streams, keep old version"
],
"f": [
"How would you compare shadow outputs at scale?",
"What metrics trigger an automatic rollback?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"genai",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "What would you monitor for a RAG system in production, and how do you debug it after deployment?",
"a": "**Operational metrics:** latency per stage (embedding, vector search, rerank, LLM TTFT/total), error and timeout rates, token usage and cost per query, cache hit rates, ingestion lag and failed parses.\n**Retrieval quality signals:** distribution of top-k similarity/rerank scores (falling scores suggest drift or missing content), fraction of queries with no result above threshold, most-retrieved and never-retrieved documents.\n**Answer quality signals:**\n- Sampled LLM-judge scores for **groundedness/faithfulness** and answer relevance (reference-free).\n- \"I don't know\" rate, citation validity rate.\n- User feedback (thumbs, edits, copy events, follow-up rephrasings, escalation to human).\n**Drift:** changes in query topics (cluster embeddings of queries over time), new vocabulary, corpus updates.\n**Debugging workflow:**\n1. Start from flagged traces (low groundedness, negative feedback).\n2. Classify the failure: missing content, retrieval miss, wrong chunk ranking, generation ignoring context, outdated document.\n3. Fix at the right layer (ingestion, chunking, retrieval params, prompt), add the case to the regression set, and re-run evals.\nDashboards per tenant or document source help find localised issues.",
"k": [
"Per-stage latency, cost, ingestion health",
"Retrieval score distributions and no-result rate",
"Sampled groundedness judges + user feedback",
"Classify failures from traces; add to regression set"
],
"f": [
"How would you detect query drift?",
"Which single metric would you alert on?"
],
"s": [
"R4_AV_RAG",
"R4_DC_RAG"
]
},
{
"t": "ops",
"d": "H",
"r": [
"ops",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "How do you design graceful degradation so one failing AI component or a traffic spike doesn't take down the platform?",
"a": "**Isolate failures:**\n- Timeouts on every external call (model, vector DB, tools), with budgets per request.\n- **Circuit breakers** around each dependency; when open, fail fast and use the fallback.\n- **Bulkheads:** separate pools/queues per feature or tenant so one runaway workload can't starve others.\n**Fallback ladder (decide per feature):**\n1. Secondary model/provider or region.\n2. Smaller/cheaper model with a simplified prompt.\n3. Cached or precomputed answers (exact or semantic cache, FAQ).\n4. Non-AI path: keyword search results, a form, human handoff.\n5. Clear user message (\"summaries are temporarily unavailable\").\n**Handle spikes:**\n- Admission control and **load shedding**: rate limits per user/tenant, queue with max depth, reject or defer low-priority work (batch jobs) first.\n- Autoscaling with warm capacity; overflow to a hosted API when self-hosted GPUs are saturated.\n- Async processing for non-interactive tasks.\n**Practice it:** chaos tests (kill the model endpoint, inject latency), load tests at 10× normal, runbooks, and dashboards showing which degraded mode is active.",
"k": [
"Timeouts, circuit breakers, bulkheads",
"Fallback ladder down to non-AI paths",
"Admission control, load shedding, priorities",
"Chaos and load testing; visible degraded modes"
],
"f": [
"What would the fallback ladder be for a RAG chatbot?",
"How do you prioritise traffic during an overload?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How do you manage secrets and API keys securely in LLM applications?",
"a": "- **Never hard-code keys** in code, notebooks, prompts or container images; scan repositories with secret scanners (pre-commit hooks, GitHub secret scanning).\n- Store them in a **secret manager** (AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, HashiCorp Vault) and inject at run time; rotate regularly and on any suspected leak.\n- Prefer **keyless authentication** where possible: managed identities / IAM roles / workload identity federation to call Azure OpenAI, Bedrock or Vertex without static keys.\n- **Least privilege:** separate keys per environment, application and team; scope permissions (e.g. only invoke specific models); set spend limits per key.\n- **Gateway pattern:** apps get virtual keys; the gateway holds provider keys, enforces quotas and can revoke per app.\n- **Keep secrets away from the model:** don't put credentials in prompts or tool descriptions; tools should authenticate server-side so a prompt-injected model can't exfiltrate them.\n- **Logging:** redact authorisation headers and keys from logs and traces.\n- **Client apps:** never ship provider keys to browsers or mobile apps; proxy through your backend with user authentication.",
"k": [
"Secret manager + rotation; never in code or prompts",
"Keyless managed identities/IAM roles",
"Per-app scoped keys, spend limits, gateway",
"Redact logs; no keys in client apps"
],
"f": [
"How would you respond to a leaked provider key?",
"How do agents use credentials without exposing them to the model?"
],
"s": [
"GH_AMIT"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How would you use MLflow for experiment tracking and evaluation in an LLM project?",
"a": "**MLflow** (open source, also managed in Databricks and others) supports both classic ML and GenAI workflows.\n**Tracking:** log each experiment run with parameters (model, prompt version, temperature, chunk size, top-k), metrics (accuracy, faithfulness, latency, cost), and artifacts (prompts, eval results tables, configs). Compare runs in the UI to see which configuration won.\n**Prompt registry:** version prompt templates with aliases (e.g. `production`, `staging`) so apps load prompts by name and you can roll back.\n**Tracing:** MLflow Tracing captures spans for LLM calls, retrieval and tools (auto-instrumentation for OpenAI, LangChain, LlamaIndex and others), compatible with OpenTelemetry.\n**Evaluation:** `mlflow.genai.evaluate()` (MLflow 3) or `mlflow.evaluate()` runs an app or a static dataset through built-in and custom **scorers** (LLM judges for correctness, groundedness, safety; code-based checks) and logs results per row.\n**Models:** log chains/agents as MLflow models (\"models from code\"), register versions in the Model Registry (Unity Catalog on Databricks), and deploy to serving endpoints.\nA typical loop: change a prompt → run eval → compare in MLflow → promote the registered version if it wins.",
"k": [
"Log params, metrics, artifacts per run",
"Prompt registry with aliases",
"Tracing and GenAI evaluation with scorers",
"Model registry and deployment"
],
"f": [
"How would you compare two RAG configurations in MLflow?",
"How does MLflow tracing relate to OpenTelemetry?"
],
"s": [
"R4_LC_EPAM"
]
},
{
"t": "ops",
"d": "M",
"r": [
"ops",
"arch",
"mle"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Serverless (e.g. Azure Functions, Lambda, Cloud Run) versus Kubernetes (AKS/EKS/GKE) for deploying LLM applications: what are the differences?",
"a": "**Serverless functions/containers:**\n- Pros: no cluster management, scale to zero, pay per use, fast to ship; good for API-calling apps (the heavy model runs at a provider), event-driven ingestion and spiky low-volume traffic.\n- Cons: execution time limits (problematic for long agent runs), cold starts, limited control over networking and runtimes, awkward for long-lived streaming or WebSockets on some platforms, generally no or limited GPU support (Cloud Run and Azure Container Apps offer serverless GPUs with constraints), costs grow at sustained high volume.\n**Kubernetes (AKS/EKS/GKE):**\n- Pros: full control, GPU node pools for self-hosted models (vLLM, Triton), long-running workers and streaming, sidecars (guardrails, proxies), custom autoscaling (KEDA on queue depth), private networking, consistent multi-cloud deployment.\n- Cons: operational overhead (upgrades, security, node management, GPU drivers), needs platform skills, idle capacity costs.\n**Choosing:** use serverless for thin orchestration layers around managed model APIs and for bursty ingestion jobs; use Kubernetes when self-hosting models on GPUs, running long workflows, needing strict network control, or at sustained scale. Many systems mix both: serverless for ingestion triggers, Kubernetes for serving and agents.",
"k": [
"Serverless: no ops, scale to zero, time limits, cold starts",
"K8s: control, GPUs, long-running, custom autoscaling",
"Ops overhead vs flexibility",
"Mix: serverless triggers + K8s serving"
],
"f": [
"How would you run a 15-minute agent task on serverless?",
"What would you autoscale on in AKS?"
],
"s": [
"R4_LC_EPAM"
]
},
{
"t": "ops",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How do you build a production LLM API service with FastAPI: request validation, timeouts, retries and error handling?",
"a": "```python\nfrom fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\nimport asyncio, httpx\nfrom tenacity import retry, stop_after_attempt, wait_random_exponential, retry_if_exception_type\napp = FastAPI()\nclass AskRequest(BaseModel):\n    question: str = Field(min_length=1, max_length=4000)\n    top_k: int = Field(default=5, ge=1, le=20)\nclass Transient(Exception): pass\n@retry(retry=retry_if_exception_type(Transient), stop=stop_after_attempt(3),\n       wait=wait_random_exponential(min=1, max=10))\nasync def call_llm(prompt: str) -> str:\n    try:\n        return await asyncio.wait_for(llm_client.complete(prompt), timeout=30)\n    except (asyncio.TimeoutError, httpx.ConnectError) as e:\n        raise Transient() from e\n@app.post(\"/ask\")\nasync def ask(req: AskRequest):\n    try:\n        answer = await call_llm(build_prompt(req.question, req.top_k))\n    except Transient:\n        raise HTTPException(503, \"Model temporarily unavailable\")\n    return {\"answer\": answer}\n```\nKey points: **Pydantic** validates and bounds inputs (422 on bad requests); `async` endpoints keep the server responsive while awaiting the model; **timeouts** on every call; **retries only on transient errors** (timeouts, 429, 5xx) with exponential backoff and jitter; map failures to meaningful HTTP codes; never leak stack traces. Add request IDs and structured logging, rate limiting, health/readiness endpoints, streaming for long answers, and a total request deadline so retries can't exceed the client timeout.",
"k": [
"Pydantic validation with bounds",
"Async calls with timeouts",
"Retry transient errors only, backoff + jitter",
"Clean error mapping, request IDs, health checks"
],
"f": [
"How would you respect a provider's Retry-After header?",
"How do you avoid retries exceeding the client timeout?"
],
"s": [
"R4_LC_EPAM"
]
}
]);
