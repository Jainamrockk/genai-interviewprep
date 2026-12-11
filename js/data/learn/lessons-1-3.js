// Teaching lessons (round 2, set 1): agents, eval
window.LESSONS = window.LESSONS || []; window.LESSONS.push(...[
 {
  "t": "agents",
  "title": "AI Agents, Tool Calling and MCP",
  "minutes": 40,
  "intro": "An **AI agent** is an LLM that works in a loop: it decides what to do next, calls tools (APIs, search, code, databases), observes the results and continues until the goal is met. Tool calling turns a text generator into something that can act; the **Model Context Protocol (MCP)** standardises how applications expose tools and data to models.\n\nAgentic systems are now a core part of Gen AI interviews, from \"what is an agent vs a chain\" to designing multi-agent systems with memory, guardrails and evaluation. Interviewers look for judgement: knowing when an agent is the wrong tool, how to make tool use reliable, how to manage context and memory, and how to keep an agent safe when it can take real actions. This lesson builds from a single tool call to production-grade agent design.",
  "sections": [
   {
    "h": "1. What an agent is, and the workflow-to-agent spectrum",
    "md": "**Definition you can say in one breath:** an agent = **LLM (reasoning) + tools (actions) + a loop (observe, decide, act) + state/memory**, pursuing a goal with some autonomy over which steps to take.\n\n**The spectrum (a distinction popularised by Anthropic's \"Building effective agents\"):**\n1. **Single LLM call:** prompt in, answer out.\n2. **Chain / workflow:** a **fixed** sequence of LLM calls and code decided by the developer (extract → classify → summarise). Patterns: prompt chaining, routing, parallelisation, orchestrator-workers, evaluator-optimizer.\n3. **Agent:** the **model decides** the sequence of steps and tool calls at run time, looping until done.\n\n**When to use an agent:** open-ended tasks where the number and order of steps cannot be predicted (research across sources, debugging code, multi-step support cases), and where the environment gives feedback (tool results, test outcomes).\n\n**When not to:** if a fixed workflow solves the task, use the workflow. Agents add latency, cost, non-determinism and new failure modes (loops, wrong tool choice, compounding errors: if each step is 95% reliable, ten dependent steps are about 60% reliable). Start with the simplest thing and add autonomy only where evaluation shows it pays off.\n\n**Types of agents you may be asked to list:** tool-using (ReAct) agents, planning agents (plan-and-execute), coding agents, retrieval/research agents, computer-use and browser agents, conversational task agents, and multi-agent systems. Classical AI taxonomy (simple reflex, model-based, goal-based, utility-based, learning agents) occasionally comes up; map LLM agents to goal-based/utility-based with learned policies.\n\n**RAG vs agentic AI:** RAG is a retrieval-then-generate pattern; an agent can use retrieval as one of many tools, decide when to retrieve, and iterate (agentic RAG)."
   },
   {
    "h": "2. Tool (function) calling mechanics",
    "md": "**How it works:**\n1. You send the model the conversation plus **tool definitions**: name, description, and a JSON Schema for parameters.\n2. The model either answers in text or returns a **tool call**: tool name plus JSON arguments. The model does not execute anything.\n3. **Your code** validates the arguments, executes the tool, and appends the result as a tool message.\n4. The model reads the result and continues: another tool call or a final answer.\n\n```python\ntools = [{\n  \"name\": \"get_order_status\",\n  \"description\": \"Look up the shipping status of one order by its id. \"\n                 \"Use when the user asks where an order is.\",\n  \"input_schema\": {\"type\": \"object\",\n                   \"properties\": {\"order_id\": {\"type\": \"string\"}},\n                   \"required\": [\"order_id\"]}\n}]\n\ndef run_agent(messages, llm, registry, max_steps=8):\n    for step in range(max_steps):\n        resp = llm(messages=messages, tools=tools)\n        if not resp.tool_calls:              # model gave a final answer\n            return resp.text\n        messages.append(resp.as_message())\n        for call in resp.tool_calls:\n            try:\n                result = registry[call.name](**call.args)   # validated inside\n            except Exception as e:\n                result = {\"error\": str(e)}                   # errors become observations\n            messages.append({\"role\": \"tool\", \"id\": call.id, \"content\": result})\n    return \"Stopped: step limit reached.\"\n```\n\n**Structured output vs function calling:** both produce schema-shaped JSON. Structured output means \"the answer itself is this object\". Function calling means \"the model wants this action performed\"; your system executes it and feeds back a result. Many APIs implement structured output on top of the same constrained-decoding machinery.\n\n**Parallel tool calls:** models can emit several independent calls in one turn (fetch weather for three cities); execute them concurrently to cut latency.\n\n**Real-time information:** function calling (or retrieval) is the answer, not fine-tuning: fine-tuned knowledge is frozen at training time, while a tool call fetches current data with provenance."
   },
   {
    "h": "3. The agent loop, planning and stopping",
    "md": "**ReAct (Reason + Act, 2022):** the model interleaves a thought (\"I need the order id\"), an action (tool call), and an observation (tool result), repeating. Today's native tool-calling APIs implement the same loop, often with the reasoning hidden or summarised.\n\n**Stages of the loop:** perceive (read the goal, context and latest observation) → plan or decide the next step → act (tool call) → observe → update state/memory → check stop conditions.\n\n**How an agent decides to stop:**\n- The model produces a final answer with no tool call (the normal case).\n- A **step or token budget** is hit (always set one).\n- A **timeout** or cost ceiling is hit.\n- A required **human approval** is pending.\n- A loop detector fires (same tool and arguments repeated, no progress).\n- A verifier confirms success (tests pass, the form validated).\n\n**Planning approaches beyond ReAct:**\n- **Plan-and-execute:** a planner writes a multi-step plan up front; an executor carries out steps; re-plan on failure. Fewer expensive reasoning calls, clearer traces.\n- **ReWOO / LLMCompiler:** plan the whole tool graph once, with placeholders for intermediate results, then execute (LLMCompiler runs independent calls in **parallel**). Lower latency and token use than step-by-step ReAct, less adaptive.\n- **Tree-of-Thoughts / search:** explore multiple branches and evaluate them; costly.\n- **Reflection / self-critique (Reflexion):** after an attempt, the model critiques the result and retries with the critique in context. Helps when there is **external feedback** (tests failed, a validator error); pure self-critique without new information often just rephrases the same mistake.\n- **Reasoning models** fold much of this planning into their internal thinking, which reduces the scaffolding you need.\n\n**Competing goals and parallelism:** make priorities explicit in the system prompt or a policy layer; run independent sub-tasks in parallel and dependent ones sequentially (a DAG of steps); let a supervisor resolve conflicts."
   },
   {
    "h": "4. Designing good tools",
    "md": "Most agent failures are tool-design failures. Treat tools as an **interface designed for a model**, as carefully as an API designed for developers.\n\n**Principles:**\n1. **Clear names and descriptions:** what it does, when to use it, when **not** to, and what it returns. The description is a prompt.\n2. **Few, meaningful parameters** with types, enums and examples; avoid free-form \"query\" strings when structured fields fit.\n3. **Right granularity:** one tool per user-meaningful action (`schedule_meeting`) is usually better than many low-level calls the model must chain (`list_users`, `list_events`, `create_event`).\n4. **Return concise, relevant output:** paginate, truncate, summarise; return ids the model can use next. A tool that dumps 50K tokens of JSON wrecks the context window.\n5. **Actionable errors:** \"date must be YYYY-MM-DD; got 12/03\" lets the model self-correct. Return errors as observations rather than crashing the loop.\n6. **Idempotency and safety:** retries must not double-charge; destructive tools require confirmation; read and write tools are separated.\n7. **Validate arguments in code:** never trust model-generated arguments (SQL, file paths, URLs).\n\n**Too many tools (hundreds) causing wrong choices and a bloated context:**\n- **Tool retrieval:** embed tool descriptions and load only the top-k relevant tools per request.\n- **Hierarchy / routing:** a router picks a domain, then that domain's tools are loaded.\n- **Sub-agents** each owning a small tool set.\n- Consolidate overlapping tools, sharpen descriptions, and add few-shot examples of correct selection.\n- Evaluate tool-selection accuracy on a labelled set of requests.\n\n**Handling failures and latency:** timeouts per tool, retries with exponential backoff for transient errors, fallbacks (alternate API, cached data), circuit breakers for failing dependencies, parallel independent calls, streaming partial progress to the user, and graceful messages when a tool is unavailable."
   },
   {
    "h": "5. Memory and context engineering",
    "md": "An LLM is stateless; anything the agent \"remembers\" must be put back into the context window. **Context engineering** is deciding what goes in at each step.\n\n**Memory types (common taxonomy):**\n- **Working / short-term memory:** the current context window: goal, recent messages, tool results, scratchpad.\n- **Session memory:** the conversation so far, persisted across turns (e.g. a checkpointed state in a database).\n- **Long-term memory**, persisted across sessions:\n  - **Semantic:** facts about the user or world (\"prefers vegetarian food\", \"uses Azure\").\n  - **Episodic:** records of past interactions or task attempts (\"last week's deployment failed due to X\").\n  - **Procedural:** how to do things: learned instructions, successful plans, updated system prompts or skills.\n\n**Write, read, forget:**\n- **Write:** decide what is worth storing (explicit user statements, outcomes), extract it in structured form, store with timestamps and source.\n- **Read:** retrieve relevant memories by semantic search plus recency and importance; inject only what helps the current task.\n- **Forget / update:** resolve contradictions (newer wins, or ask), expire stale items, let users view and delete memories (privacy).\n\n**When the context window fills during a long task:**\n1. **Compaction / summarisation:** summarise older turns and tool outputs, keep decisions, open questions and key facts.\n2. **Trim tool outputs:** keep references (file paths, ids) and re-fetch on demand.\n3. **External scratchpads:** the agent writes notes or a to-do file and reads them back.\n4. **Sub-agents with fresh contexts:** delegate a sub-task and receive only a condensed result.\n5. **Structured state:** keep the plan and progress in a state object rather than in chat history.\n\n**Shared memory across multiple agents:** a shared store (blackboard, database, shared state graph) enables coordination, but brings conflicts (two agents updating the same fact), stale reads, context pollution with irrelevant details, and access-control questions. Use clear ownership of fields, versioning, and pass summaries rather than full transcripts.\n\n**Long-running drift** (agent confidently works on the wrong thing after hours): re-anchor on the original goal regularly, keep an explicit plan with checkpoints, verify progress against acceptance criteria, and ask a human when tool results conflict."
   },
   {
    "h": "6. MCP: the Model Context Protocol",
    "md": "**What it is:** an open protocol, introduced by Anthropic in November 2024 and since adopted across many clients and providers, that standardises how AI applications connect to external tools and data. Often described as \"USB-C for AI applications\": build a connector once as an MCP **server**, and any MCP-capable **client** can use it. It replaces N × M custom integrations with N + M.\n\n**Architecture:**\n- **Host:** the AI application the user interacts with (an IDE assistant, a desktop chat app, your agent).\n- **Client:** a component inside the host that maintains a 1:1 connection to a server.\n- **Server:** a program exposing capabilities (a GitHub server, a Postgres server, your internal API).\n- Messages use **JSON-RPC 2.0**. **Transports:** `stdio` for local servers launched as subprocesses, and **Streamable HTTP** for remote servers (which replaced the earlier HTTP + SSE transport). Remote servers use OAuth-based authorisation.\n\n**Server primitives:**\n- **Tools:** model-controlled actions with JSON Schema inputs (`create_issue`, `run_query`). The model decides to call them.\n- **Resources:** application-controlled, read-only context identified by URIs (files, database rows, documents) that the host can attach to the context.\n- **Prompts:** user-controlled reusable templates or workflows (often surfaced as slash commands).\n**Client primitives** (servers can request from the host): **sampling** (ask the host's model for a completion), **roots** (which directories or scopes the server may work in), and **elicitation** (ask the user for input).\n\n**Tool vs resource:** if it **does** something or needs model-chosen parameters to compute a result, make it a tool; if it is data that the application or user selects to give the model context, make it a resource.\n\n**MCP vs function calling:** function calling is the model-level capability (emit a structured call); MCP is the integration layer that **discovers and serves** those tools (and resources and prompts) in a standard way. The host converts MCP tools into the model's function-calling format.\n\n**MCP vs RAG:** RAG is a retrieval pattern; MCP is a protocol. An MCP server can expose a search tool or document resources that implement RAG.\n\n**MCP vs A2A (Agent2Agent):** MCP connects an agent to **tools and data**; A2A (a Google-originated open protocol) lets **agents talk to other agents** as peers: discovering each other's capabilities (agent cards), delegating tasks, exchanging messages and artifacts over long-running tasks. Calling another agent \"as a tool\" via MCP is fine when you want a simple request/response; A2A suits independent agents owned by different teams or vendors.\n\n**Security:** MCP servers run with real permissions. Risks include malicious or compromised servers, tool descriptions containing injected instructions (\"tool poisoning\"), and over-broad tokens. Use trusted servers, least-privilege credentials, user consent for actions, and review of tool descriptions."
   },
   {
    "h": "7. Multi-agent systems: patterns and pitfalls",
    "md": "**Why multiple agents:** separate concerns (each agent has a focused prompt, small tool set and own context), parallelism (research several sub-questions at once), and specialised models per role.\n\n**Architectures:**\n- **Orchestrator-worker (supervisor):** a lead agent decomposes the task, dispatches sub-tasks to workers, and synthesises results. The most common and easiest to control.\n- **Hierarchical:** supervisors of supervisors for very large tasks.\n- **Peer-to-peer / network (swarm):** agents hand off to each other directly based on the conversation (e.g. triage → billing agent). Flexible, harder to debug.\n- **Sequential pipeline:** fixed handoffs (researcher → writer → reviewer); really a workflow.\n- **Debate / evaluator-optimiser:** one agent proposes, another critiques.\n\n**Communication:** through a shared state object (LangGraph-style graph state), message passing (handoffs that transfer the conversation), a blackboard store, or protocols such as A2A for cross-system agents. Pass **structured summaries**, not whole transcripts.\n\n**Routing** is how the system picks the next agent or tool: LLM-based classification (a router prompt with descriptions of each agent), embedding similarity to route descriptions (semantic routing), rules for clear cases, or a trained small classifier for speed and cost. Include a fallback route and log routing decisions for evaluation.\n\n**When multi-agent is the wrong choice:** tasks that are mostly sequential and share a lot of context; when coordination overhead (extra LLM calls, lost information between agents, duplicated work) outweighs specialisation. If your multi-agent system is slower and no more accurate than one agent: measure where time and errors go per agent, collapse agents that do not add distinct capability, give a single agent better tools and context, run independent work in parallel, and keep multi-agent only where evaluation proves a gain.\n\n**Cost-benefit before building an agent:** estimate task volume, the value per completed task, current human cost, expected success rate and the cost of failure (a wrong refund vs a wrong summary), LLM and tool costs per task (steps × tokens), latency tolerance, and the human-in-the-loop effort. Prototype on real tasks and measure success rate before committing."
   },
   {
    "h": "8. Reliability, safety and sandboxing",
    "md": "Agents act, so mistakes have consequences. Design for failure.\n\n**Reliability:**\n- Step, time and cost budgets per task.\n- Validation of every tool argument; schema-constrained tool calls.\n- Retries with backoff for transient errors; idempotency keys for writes.\n- Checkpointing state so long tasks can resume after a crash (durable execution).\n- Deterministic code for everything that does not need an LLM (math, formatting, permissions).\n- Verifiers: tests for coding agents, schema and business-rule checks, a judge model for critical outputs.\n\n**Human-in-the-loop:** require explicit approval for irreversible or high-impact actions (payments, sending email, deleting data, production deploys). Show the exact action and parameters. Make approval part of the orchestration (interrupt and resume), not a polite instruction in the prompt.\n\n**Security against prompt injection through tools:** web pages, emails and documents the agent reads can contain instructions. Defences: least-privilege tool permissions scoped to the user, treat all tool output as untrusted data, keep secrets out of the context, restrict outbound network calls and URL fetching, confirmation for sensitive actions, and monitoring of unusual tool sequences.\n\n**Sandboxing code-executing or computer-using agents:**\n- Run code in isolated containers or microVMs (gVisor, Firecracker-style) with no host access.\n- No credentials in the sandbox beyond what the task needs; short-lived tokens.\n- Network egress restricted to an allowlist.\n- CPU, memory, disk and time limits; read-only mounts where possible.\n- Ephemeral environments destroyed after each task; full audit logs.\n\n**Computer-use and browser agents** perceive screenshots or accessibility trees and act with clicks and keystrokes. Challenges: slow (many steps), brittle to layout changes, vulnerable to injected on-page text, CAPTCHAs and logins, and hard to evaluate. Prefer APIs when they exist; use computer use for legacy interfaces."
   },
   {
    "h": "9. Frameworks, observability and evaluation",
    "md": "**Frameworks you should be able to compare:**\n- **LangChain:** components and integrations (models, retrievers, tools, output parsers) and simple chains/agents. Good for quick assembly; abstractions can hide what is sent to the model.\n- **LangGraph:** builds agents as **state graphs**: nodes (LLM calls, tools, functions) and edges (including conditional edges and cycles) over a typed shared state, with **checkpointing** for persistence, human-in-the-loop interrupts, time travel and streaming. Suited to production agents needing control.\n- **LlamaIndex:** data-centric: ingestion, indexing and retrieval for RAG, plus agents and workflows over that data.\n- Others to recognise: OpenAI Agents SDK, Google ADK, Microsoft AutoGen / Semantic Kernel (and Microsoft's newer Agent Framework), CrewAI (role-based multi-agent), Pydantic AI, DSPy (programmatic prompting), and plain code with a provider SDK, which is often the most transparent for simple agents.\nInterview stance: frameworks are conveniences; you should be able to write the loop yourself and know exactly what goes into each model call.\n\n**Observability:** trace every run: each LLM call (prompt, model, tokens, latency), each tool call (arguments, result, duration, errors), routing decisions and final outcome, linked as spans in one trace (LangSmith, Langfuse, Arize Phoenix, OpenTelemetry-based tools).\n\n**Evaluating agents:**\n- **Outcome:** task success rate on a benchmark of realistic tasks with checkable end states (tests pass, database in the expected state).\n- **Trajectory:** right tools in a sensible order, no unnecessary steps, policy compliance (did it ask before refunding?).\n- **Efficiency:** steps, tokens, cost and latency per successful task.\n- **Robustness:** repeated runs (agents are non-deterministic; report pass rates over several trials, e.g. pass^k for consistency), injected faults, adversarial inputs.\n- Public benchmarks: SWE-bench (coding), tau-bench (tool-using customer-service agents with policies), WebArena / OSWorld (web and computer use), GAIA (general assistants). Use them for model choice, but build your own task suite for your product.\n\n**Improving an unreliable, slow pipeline you inherit:** instrument it with traces, build a task eval set, find the top failure categories, then fix the biggest ones: replace agent steps with deterministic code where possible, improve tool descriptions and outputs, add validation, parallelise independent calls, cache, and use smaller models for easy steps."
   }
  ],
  "diagram": {
   "title": "A tool-using agent with MCP and guardrails",
   "nodes": [
    {
     "id": "u",
     "label": "User goal",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "Auth + rate limits",
     "lane": "edge"
    },
    {
     "id": "orch",
     "label": "Agent loop / orchestrator",
     "lane": "app"
    },
    {
     "id": "llm",
     "label": "LLM (plan + tool calls)",
     "lane": "ai"
    },
    {
     "id": "pol",
     "label": "Policy + approval check",
     "lane": "app"
    },
    {
     "id": "mcp",
     "label": "MCP client",
     "lane": "app"
    },
    {
     "id": "srv",
     "label": "MCP servers (tools)",
     "lane": "app"
    },
    {
     "id": "sbx",
     "label": "Code sandbox",
     "lane": "app"
    },
    {
     "id": "mem",
     "label": "State + long-term memory",
     "lane": "data"
    },
    {
     "id": "trace",
     "label": "Traces + agent evals",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "gw",
     "label": "request"
    },
    {
     "from": "gw",
     "to": "orch",
     "label": "user context"
    },
    {
     "from": "mem",
     "to": "orch",
     "label": "relevant memory"
    },
    {
     "from": "orch",
     "to": "llm",
     "label": "context + tools"
    },
    {
     "from": "llm",
     "to": "pol",
     "label": "tool call"
    },
    {
     "from": "pol",
     "to": "mcp",
     "label": "allowed call"
    },
    {
     "from": "mcp",
     "to": "srv",
     "label": "JSON-RPC"
    },
    {
     "from": "pol",
     "to": "sbx",
     "label": "run code"
    },
    {
     "from": "srv",
     "to": "orch",
     "label": "observation"
    },
    {
     "from": "orch",
     "to": "trace",
     "label": "spans"
    }
   ]
  },
  "approach": [
   "Define an agent precisely (LLM + tools + loop + state) and place it on the workflow-to-agent spectrum. Then say when you would NOT use one; this judgement is what interviewers listen for.",
   "Draw the loop: context → LLM → tool call → your code executes → observation → back to LLM → stop condition. Make clear the model never executes tools itself.",
   "For design questions, cover in order: goal and success criteria, tools (and their design), control flow (workflow vs agent, single vs multi-agent), memory/context strategy, guardrails and human approval, observability and evaluation.",
   "For MCP questions, explain host/client/server, the three server primitives, transports, and how MCP relates to function calling, RAG and A2A. Mention security risks of third-party servers.",
   "Always discuss failure handling: step limits, timeouts, retries with backoff, idempotent writes, verifiers, and how errors are returned to the model as observations.",
   "When multi-agent comes up, name the pattern (supervisor, hierarchical, handoffs) and the cost of coordination; propose the simplest architecture that meets the requirement.",
   "Tie to experience: an agent you built, its tools, the framework (or plain code), a failure you saw (looping, wrong tool, context overflow) and the fix, with a success-rate or latency number.",
   "Finish with evaluation: task success on a realistic suite, trajectory checks, repeated trials, cost and latency per task."
  ],
  "mistakes": [
   "Calling every LLM pipeline an 'agent' and reaching for multi-agent designs when a fixed workflow would be simpler and more reliable.",
   "Not setting step limits, timeouts or stop conditions, allowing infinite loops and runaway costs.",
   "Writing vague tool descriptions or tools that return huge raw outputs, then blaming the model for bad tool choice.",
   "Relying on the system prompt to prevent prompt injection from tool outputs instead of least privilege and human approval.",
   "Confusing MCP with function calling or with RAG, or not knowing tools vs resources vs prompts.",
   "Treating memory as 'just store the whole chat history' with no compaction, retrieval or forgetting strategy.",
   "Evaluating agents on a few demos instead of a task suite with repeated trials and trajectory checks.",
   "Running agent-generated code without a sandbox, resource limits and network restrictions."
  ],
  "checklist": [
   "Definition of an agent; workflow vs agent; when an agent is the wrong choice",
   "Tool/function calling flow, and structured output vs function calling",
   "ReAct and the agent loop; stop conditions",
   "Plan-and-execute, ReWOO/LLMCompiler, Tree-of-Thoughts, reflection: trade-offs",
   "Principles of good tool design; handling hundreds of tools with tool retrieval",
   "Handling tool failures and latency: timeouts, retries, fallbacks, parallel calls",
   "Memory types (working, session, semantic, episodic, procedural) and write/read/forget",
   "Context engineering and compaction for long-running tasks",
   "MCP architecture, primitives, transports; MCP vs function calling vs RAG vs A2A",
   "Multi-agent patterns, communication, routing, and when not to use multi-agent",
   "Human-in-the-loop approval for consequential actions",
   "Prompt injection via tool outputs and layered defences",
   "Sandboxing code-executing and computer-use agents",
   "LangChain vs LangGraph vs LlamaIndex, and other agent frameworks",
   "Agent observability and evaluation: task success, trajectory, repeated trials, cost per task"
  ]
 },
 {
  "t": "eval",
  "title": "Evaluating LLM Systems and Handling Hallucination",
  "minutes": 35,
  "intro": "**Evaluation** is how you know whether an LLM system works, whether a change made it better, and whether it is safe to ship. **Hallucination** (confident output that is false or unsupported) is the failure mode evaluation most often has to catch.\n\nInterviewers treat evaluation as a seniority signal: juniors talk about trying prompts until they look good; strong candidates build evaluation sets, choose metrics per component, validate LLM judges against humans, test for statistical significance, and connect offline scores to online outcomes. Expect questions on BLEU/ROUGE, perplexity, LLM-as-a-judge, RAG metrics, benchmarks and contamination, A/B tests, and hallucination detection. This lesson builds an evaluation practice from scratch.",
  "sections": [
   {
    "h": "1. Why LLM evaluation is hard, and evaluation-driven development",
    "md": "Traditional ML evaluation compares a prediction with one correct label. LLM outputs are **open-ended** (many correct answers, phrased many ways), **non-deterministic**, **multi-dimensional** (correct but rude, faithful but incomplete), and systems have several components (retriever, prompts, tools, model) that fail differently.\n\n**Evaluation-driven development** treats evals like unit tests:\n1. Define what \"good\" means for the product: dimensions (correctness, groundedness, format, tone, safety, latency, cost) and their thresholds.\n2. Build an **evaluation set** before or alongside the first prototype.\n3. Make every change (prompt, model, retriever, chunking) against that set and compare scores.\n4. Turn every production failure into a new test case (a **regression suite**).\n5. Gate releases in CI: block merges that regress key metrics beyond a tolerance.\n\n**Layers of evaluation:**\n- **Unit / deterministic checks:** JSON validity, schema, required fields, length, forbidden strings, regex for citations. Cheap, run on everything.\n- **Model-based checks:** LLM-as-a-judge or classifiers for subjective qualities.\n- **Human evaluation:** gold standard for calibration and high-stakes decisions.\n- **Online evaluation:** A/B tests, user feedback, business metrics.\n\n**Offline vs online:**\n- **Offline:** on a fixed dataset before release; repeatable, cheap, safe, but only as good as the dataset.\n- **Online:** on real traffic after release (A/B tests, implicit signals such as retries and abandonment, explicit ratings); measures true impact but is slower, noisier and exposes users to regressions.\nYou need both: offline to iterate quickly and catch regressions, online to confirm real-world value."
   },
   {
    "h": "2. Classic metrics and their limits",
    "md": "**Perplexity:** `PPL = exp(−(1/N) Σ log p(token_i | previous))`. Measures how well a model predicts text; useful for language-model training and comparing checkpoints on the same data **with the same tokenizer**. Misleading for task quality: a model can be fluent (low perplexity) and wrong, and perplexity cannot judge instruction following or factuality.\n\n**Exact Match (EM):** 1 if the normalised prediction equals the reference. Good for short factual answers, IDs, classification labels.\n\n**Token-level F1:** precision/recall over overlapping tokens between prediction and reference. Gives partial credit (\"Barack Obama\" vs \"Obama\"); use when answers are short spans with variable wording (extractive QA, SQuAD-style).\n\n**BLEU:** n-gram **precision** of the output against references, with a brevity penalty; from machine translation.\n**ROUGE:** n-gram **recall** (ROUGE-N) or longest common subsequence (ROUGE-L); from summarisation.\n**BERTScore:** matches tokens by contextual embedding similarity, so it credits paraphrases.\n\n**Why they fall short for LLMs:** many valid outputs share few words with a single reference; they ignore factual correctness (one wrong number barely changes BLEU) and do not measure helpfulness or safety. They are still useful for regression tracking when references exist, translation, and as cheap signals.\n\n**Classification-style metrics** remain essential wherever the LLM acts as a classifier or extractor: accuracy, precision, recall, F1 per class, confusion matrices, and **calibration** (do 80%-confidence predictions turn out right 80% of the time?).\n\n**Task-specific metrics:** pass@k and unit tests for code, execution accuracy for text-to-SQL, schema validity for extraction, citation precision for RAG."
   },
   {
    "h": "3. Building an evaluation set",
    "md": "**Contents of a good eval set:**\n- **Representative inputs** across the real distribution: common intents, user types, languages, lengths.\n- **Edge cases and known hard cases:** ambiguous questions, unanswerable questions, adversarial inputs, long documents, tables.\n- **Expected outputs or rubrics:** reference answers where possible; otherwise grading criteria (\"mentions the 30-day limit\", \"does not promise a refund\").\n- **Slices / tags** (intent, language, difficulty, customer tier) so you can see where a change helps or hurts.\n\n**With no production traffic yet:**\n1. Interview domain experts and write realistic questions with them.\n2. Mine existing artefacts: support tickets, FAQs, search logs, emails.\n3. **Synthetic generation:** have an LLM generate questions (and answers) from your documents, vary persona and difficulty, then have humans review and fix a sample. Include multi-hop and unanswerable cases deliberately.\n4. Red-team sessions for adversarial and safety cases.\n5. Replace and extend with real queries once you launch.\n\n**Size:** start with 50–100 high-quality cases to iterate quickly; grow to several hundred or more per major use case for stable comparisons. Larger sets are needed to detect small differences (section 7).\n\n**Hygiene:**\n- Keep a **held-out test set** that you do not tune prompts against (to avoid overfitting your prompts to the eval).\n- Version the dataset; record which version produced which score.\n- Avoid **leakage**: eval items must not appear in fine-tuning data or few-shot examples.\n- Re-label periodically; requirements and policies change.\n\n**Labelling quality:** write clear guidelines with examples, use multiple annotators on a subset, measure agreement (section 4), and adjudicate disagreements. Detect noisy annotators with gold questions of known answer mixed into their queue and by comparing each annotator with the majority."
   },
   {
    "h": "4. LLM-as-a-judge, done properly",
    "md": "**Idea:** use a strong LLM to grade outputs against a rubric. Scales to thousands of cases, handles open-ended quality, and is much cheaper than humans.\n\n**Formats:**\n- **Pointwise:** score one output on a scale or pass/fail per criterion. Good for absolute monitoring and thresholds. Binary or 3-point scales with clear definitions are more reliable than 1–10.\n- **Pairwise:** \"Which of A and B is better for this question?\" More reliable for comparing two systems (relative judgments are easier), but needs both outputs and position swapping.\n- **Reference-guided:** the judge sees a gold answer; better for correctness.\n- **Reference-free:** judges qualities like relevance, tone or faithfulness to provided context without a gold answer; needed for production monitoring.\n\n**Known biases and failure modes:**\n- **Position bias:** prefers the first (or second) answer. Fix: evaluate both orders and average or require agreement.\n- **Verbosity bias:** prefers longer answers. Fix: rubric that penalises padding, length-controlled comparisons.\n- **Self-preference:** favours outputs from its own model family. Fix: use a different judge model or several.\n- **Leniency and inconsistency:** vague rubrics give noisy scores. Fix: specific criteria, examples of each grade, chain-of-thought before the score, low temperature.\n- **Limited expertise:** judges miss subtle domain errors (medicine, law, maths). Fix: reference answers, tools (code execution), expert review.\n\n**Validating a judge (the step most candidates skip):**\n1. Have humans label a sample (e.g. 100–300 items).\n2. Run the judge on the same items.\n3. Measure agreement: accuracy, precision/recall for \"fail\" cases, and **Cohen's kappa**.\n4. Iterate on the rubric until agreement approaches human–human agreement; re-check periodically and when you change judge model.\n\n**Cohen's kappa:** `κ = (p_o − p_e) / (1 − p_e)`, where p_o is observed agreement and p_e is agreement expected by chance from each rater's label frequencies. Example: two raters agree on 85% of items; if chance agreement is 50%, κ = (0.85 − 0.5) / 0.5 = 0.70 (substantial agreement). Kappa corrects for the agreement you would get by guessing.\n\n**G-Eval:** an LLM-judge method that gives the model the evaluation criteria, has it generate evaluation steps (chain-of-thought), and computes the score as a probability-weighted sum over score tokens, giving finer-grained, better-correlated scores."
   },
   {
    "h": "5. Evaluating RAG and retrieval",
    "md": "**Measure retrieval and generation separately.**\n\n**Retrieval metrics** (need relevance labels for query–chunk pairs):\n- **Recall@k:** fraction of relevant items found in the top k (or Hit@k: whether at least one is). The generator cannot use what was not retrieved, so this is the first number to check.\n- **Precision@k:** fraction of the top k that is relevant.\n- **MRR (Mean Reciprocal Rank):** mean of 1/rank of the first relevant result. Example: first relevant at ranks 1, 3, and not found → (1 + 0.33 + 0) / 3 ≈ 0.44.\n- **nDCG@k:** `DCG = Σ rel_i / log₂(i + 1)`, normalised by the ideal ordering's DCG. Handles graded relevance and rewards relevant items at the top.\n- **Reranker evaluation:** compare nDCG/MRR of the candidate list before and after reranking on the same queries, and measure added latency.\n\n**Generation metrics** (RAGAS-style definitions):\n- **Faithfulness:** break the answer into atomic claims; the fraction of claims supported by the retrieved context.\n- **Answer relevancy:** how well the answer addresses the question; RAGAS estimates it by generating questions from the answer and measuring their embedding similarity to the original question.\n- **Context precision:** are the relevant chunks ranked high in the retrieved context?\n- **Context recall:** does the retrieved context contain the information in the reference answer?\n- **Answer correctness:** agreement with a reference answer.\n\n**Why faithfulness and relevancy can disagree:** an answer can be fully supported by the context but off-topic or incomplete (high faithfulness, low relevancy), or directly on-topic but drawing on unsupported model knowledge (high relevancy, low faithfulness).\n\n**Debugging flow for a bad RAG answer:** was the answer in the corpus → in the top k → in the final prompt → used faithfully? Each \"no\" points to a different component (ingestion, retrieval, reranking/budget, generation).\n\nFrameworks: RAGAS, DeepEval, TruLens, Arize Phoenix, LangSmith and Langfuse evaluators; all rely on LLM judges underneath, so validate them as in section 4."
   },
   {
    "h": "6. Hallucination: types, causes, detection, mitigation",
    "md": "**Types:**\n- **Faithfulness (intrinsic) hallucination:** the output contradicts or is not supported by the **provided source** (the document says 30 days, the summary says 60).\n- **Factuality (extrinsic) hallucination:** the output is false about the **world**, with no source given (invented citation, wrong date).\n- **Groundedness vs factual accuracy:** groundedness asks \"is it supported by the context?\"; factual accuracy asks \"is it true?\". A grounded answer can be factually wrong if the source is outdated; a factually true answer can be ungrounded if it came from model memory.\n\n**Why models hallucinate:** the training objective rewards plausible continuations, not truth; knowledge gaps, outdated or rare facts; decoding randomness; long or noisy context; pressure to answer instead of abstaining (training and evaluation that reward guessing over \"I don't know\"); and missing or poor retrieval.\n\n**Detection methods:**\n1. **Grounding checks with NLI or a judge:** check each claim against the retrieved context (entailment / contradiction / neutral).\n2. **Atomic claim decomposition (FActScore):** split a long answer into atomic facts and verify each against a knowledge source; report the fraction supported.\n3. **SelfCheckGPT:** sample several answers to the same question; facts the model actually knows tend to be consistent across samples, while hallucinated details vary. Low consistency flags likely hallucination, without external data.\n4. **Token log-probabilities / uncertainty:** low-probability or high-entropy spans correlate with errors (imperfect; models can be confidently wrong).\n5. **Citation verification:** check cited sources exist and support the sentence.\n6. **External verification:** search or database lookups for key facts; code execution for calculations.\n\n**Mitigation:** retrieval grounding with citations; prompts that permit abstention; lower temperature; constrained outputs; verification steps (Chain-of-Verification, a second-pass judge); fine-tuning with abstention examples; tool use for facts and arithmetic; and product design that shows sources and confidence.\n\n**Calibration and confidence:** token-probability calibration (are probabilities accurate?) is measurable with logprobs but degraded by alignment training and not exposed by every API; verbalised confidence (\"I'm 70% sure\") is easy to obtain but often poorly calibrated. Use either as a **routing signal** (low confidence → retrieve more, escalate to a human) after checking it against labelled data."
   },
   {
    "h": "7. Benchmarks, contamination and statistics",
    "md": "**Benchmarks you should recognise:**\n- **MMLU / MMLU-Pro:** multiple-choice knowledge across many subjects (MMLU is largely saturated at the frontier).\n- **GSM8K, MATH, AIME-style sets:** mathematical reasoning.\n- **HumanEval, MBPP, LiveCodeBench:** code generation with unit tests.\n- **SWE-bench (and SWE-bench Verified):** resolving real GitHub issues in real repositories.\n- **GPQA:** hard graduate-level science questions.\n- **Chatbot Arena (LMArena):** crowd-sourced pairwise human votes, aggregated into Elo/Bradley-Terry ratings. Limitations: voter population and prompt distribution are not your users, style and length influence votes, and it can be gamed.\n- Agent benchmarks: tau-bench, WebArena, OSWorld, GAIA.\n\n**pass@k:** probability that at least one of k sampled solutions passes the tests. Unbiased estimator with n samples of which c pass: `pass@k = 1 − C(n − c, k) / C(n, k)`.\n\n**Limits of benchmarks:** **saturation** (top models cluster near the ceiling), **contamination** (test items in training data), narrow formats unlike your task, and sensitivity to prompt format. Use them to shortlist models; decide with your own eval set.\n\n**Contamination detection:** n-gram overlap between training data and test sets, membership-inference signals (unusually low perplexity on test items), performance gaps on rephrased or newly created versions of the questions, and canary strings. Guard against it with private, held-out or regularly refreshed test sets (e.g. items created after the model's cutoff).\n\n**Statistical rigour when comparing two systems:**\n- Report **confidence intervals**, not single numbers. With n = 200 and accuracy 80%, the 95% interval is roughly ±5.5 points, so a 2-point difference means little.\n- Use **paired** comparisons (same items for both systems): a paired bootstrap over items, or McNemar's test for binary outcomes.\n- Account for **non-determinism:** run several seeds or samples per item and average.\n- Pre-register the metric and threshold, and correct for testing many variants (or you will find a \"winner\" by chance).\n- Grow the eval set until the interval is narrower than the effect you care about."
   },
   {
    "h": "8. Online evaluation and A/B testing",
    "md": "**A/B testing a prompt or model change:**\n1. Define a primary metric tied to value (task success, resolution without escalation, conversion, thumbs-up rate) and **guardrail metrics** (latency p95, cost per request, safety flags, complaint rate).\n2. Randomise by **user** (not by request) so each user has a consistent experience and you avoid contamination between arms.\n3. Compute the sample size needed for the minimum effect you care about; run for full weekly cycles.\n4. Check for sample-ratio mismatch, novelty effects and segment differences.\n5. Decide with confidence intervals; ship, iterate or roll back.\n\n**Offline improves but online is flat, why?** The offline set does not match real traffic; the metric does not capture what users value; the improvement is in cases users rarely hit; latency or cost increased and offset gains; users' behaviour adapts; or the online metric is too noisy or the test underpowered. Investigate by slicing online results, sampling real conversations for judge/human review, and refreshing the offline set with recent traffic.\n\n**Model better on benchmarks, users say worse:** benchmarks are not your distribution; style changes (verbosity, refusals, formatting) annoy users; regressions on specific slices; prompts tuned for the old model; latency changes. Re-tune prompts for the new model, evaluate on your own set by slice, and roll out gradually.\n\n**Production monitoring without ground truth:**\n- **Implicit signals:** retries, rephrasing, copy/accept rates, escalation to humans, abandonment, conversation length.\n- **Explicit feedback:** thumbs up/down with reasons.\n- **Sampled LLM-judge scoring** of live traffic (faithfulness, relevance, policy compliance), validated against periodic human review.\n- **Drift detection:** changes in input topics, languages, lengths, retrieval scores or refusal rates over time.\n- **Business impact:** compare cohorts with and without the feature on time saved, resolution rate, revenue, with care for selection bias.\n\n**Long-term checks after a winning A/B test:** retention and repeat usage, over-reliance or automation-bias errors, cost growth, safety incidents, and slices that may be harmed (languages, accessibility)."
   },
   {
    "h": "9. Evaluating agents, multi-turn and robustness",
    "md": "**Agents:** evaluate the **end state** (was the task completed correctly: tests pass, records updated) and the **trajectory** (right tools, sensible order, no policy violations, no unnecessary steps), plus efficiency (steps, tokens, cost, time). Because runs are stochastic, run each task several times and report the success rate and consistency (pass^k: succeeds on all k trials). Isolate each run in a fresh environment so earlier runs cannot leak state.\n\n**Why agent benchmark pass rates mislead:** environment differences, flaky tests, contamination of public tasks, scaffolding differences (the same model scores very differently with different tool harnesses), and single-run reporting. Compare systems under the same harness and number of trials.\n\n**Multi-turn conversations:** evaluate at the conversation level (goal achieved, number of turns, user frustration signals) and turn level (each response's relevance, consistency with earlier turns, memory of stated facts). Use simulated users (an LLM role-playing a persona with a goal) to generate test conversations at scale, and validate simulations against real transcripts.\n\n**Robustness to input variation:**\n- Paraphrase the same questions, add typos, change formatting, translate, reorder options or few-shot examples; measure the variance of scores.\n- Adversarial and prompt-injection suites.\n- Counterfactual fairness tests (swap names, genders, regions).\n- Long and noisy inputs.\nA system whose accuracy swings widely under paraphrase is brittle even if its average is high.\n\n**Long context:** needle-in-a-haystack tests only check retrieval of a single planted fact. Also test multi-needle retrieval, reasoning that combines facts spread through the document, aggregation and summarisation, and realistic distractors (benchmarks such as RULER extend the needle test in these directions).\n\n**Putting it together for a design answer:** offline suite with deterministic checks, validated LLM judges and human review → CI regression gate → canary or shadow deployment → A/B test with guardrails → continuous sampled monitoring and feedback → failures flow back into the suite."
   }
  ],
  "diagram": {
   "title": "Evaluation lifecycle for an LLM application",
   "nodes": [
    {
     "id": "u",
     "label": "Real user traffic",
     "lane": "user"
    },
    {
     "id": "app",
     "label": "LLM app (RAG / agent)",
     "lane": "app"
    },
    {
     "id": "logs",
     "label": "Traces + feedback store",
     "lane": "data"
    },
    {
     "id": "gold",
     "label": "Golden + regression set",
     "lane": "data"
    },
    {
     "id": "det",
     "label": "Deterministic checks",
     "lane": "ops"
    },
    {
     "id": "judge",
     "label": "LLM judge (validated)",
     "lane": "ai"
    },
    {
     "id": "human",
     "label": "Human review + kappa",
     "lane": "ops"
    },
    {
     "id": "ci",
     "label": "CI release gate",
     "lane": "ops"
    },
    {
     "id": "ab",
     "label": "Canary / A/B test",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "app",
     "label": "requests"
    },
    {
     "from": "app",
     "to": "logs",
     "label": "traces, ratings"
    },
    {
     "from": "logs",
     "to": "gold",
     "label": "failures → cases"
    },
    {
     "from": "gold",
     "to": "det",
     "label": "run suite"
    },
    {
     "from": "det",
     "to": "judge",
     "label": "open-ended items"
    },
    {
     "from": "human",
     "to": "judge",
     "label": "calibrate rubric"
    },
    {
     "from": "judge",
     "to": "ci",
     "label": "scores + CIs"
    },
    {
     "from": "ci",
     "to": "ab",
     "label": "pass → canary"
    },
    {
     "from": "ab",
     "to": "u",
     "label": "full rollout"
    }
   ]
  },
  "approach": [
   "Start by defining what 'good' means for the specific product (dimensions and thresholds) before naming any metric. This reframes vague questions and shows product sense.",
   "Separate the system into components (retrieval, generation, tools, end-to-end) and give the metric for each; for RAG, always say you evaluate retrieval separately from generation.",
   "Describe the eval set concretely: where cases come from, how many, how labelled, slices, held-out split, and how production failures are added.",
   "When LLM-as-a-judge comes up, list its biases and, crucially, explain how you validate it against human labels (agreement, Cohen's kappa) before trusting it.",
   "Bring statistics in early for comparison questions: paired tests, bootstrap confidence intervals, repeated samples for non-determinism, sample size. Few candidates do, so it stands out.",
   "Connect offline to online: CI gate → canary/shadow → A/B with guardrail metrics → monitoring with implicit and explicit feedback.",
   "For hallucination, distinguish faithfulness from factuality, then give detection (claim decomposition, NLI, SelfCheckGPT) and mitigation (grounding, abstention, verification).",
   "Tie to experience: the eval set you built, the judge you validated, a regression you caught before release, or a metric that moved after a change."
  ],
  "mistakes": [
   "Evaluating by eyeballing a handful of outputs ('it looks good') with no fixed dataset or metric.",
   "Relying on BLEU/ROUGE or perplexity as the main quality measure for open-ended LLM outputs.",
   "Trusting LLM-as-a-judge scores without validating against human labels or controlling position and verbosity bias.",
   "Reporting a 1–2 point improvement on 100 examples as a real win without confidence intervals.",
   "Tuning prompts on the same set used to report final results (overfitting the eval).",
   "Treating groundedness and factual accuracy as the same thing.",
   "Choosing a model only from public leaderboards, ignoring contamination, saturation and domain mismatch.",
   "Running A/B tests randomised per request, or without guardrail metrics like latency and cost."
  ],
  "checklist": [
   "Why LLM evaluation is harder than classic ML evaluation; evaluation-driven development",
   "Offline vs online evaluation and why you need both",
   "Perplexity, EM, F1, BLEU, ROUGE, BERTScore: definitions and limits",
   "How to build an eval set with no production traffic; slices; held-out sets; leakage",
   "LLM-as-a-judge: pointwise vs pairwise, reference-guided vs reference-free, biases, validation",
   "Cohen's kappa formula and a worked example; detecting noisy annotators",
   "Retrieval metrics: Recall@k, Precision@k, MRR, nDCG with formula",
   "RAGAS faithfulness, answer relevancy, context precision and recall",
   "Hallucination types; groundedness vs factuality; causes",
   "Detection: claim decomposition (FActScore), SelfCheckGPT, NLI, logprobs; mitigation list",
   "Main benchmarks (MMLU, GSM8K, HumanEval, SWE-bench, GPQA, Arena) and their limits",
   "pass@k estimator; contamination detection",
   "Confidence intervals, paired bootstrap or McNemar, sample size",
   "A/B testing design with guardrail metrics; offline-online mismatch diagnosis",
   "Agent and multi-turn evaluation; robustness and long-context testing"
  ]
 }
]);
