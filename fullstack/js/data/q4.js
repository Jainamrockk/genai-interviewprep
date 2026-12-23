window.QB = window.QB || []; window.QB.push(...[
 {
  "t": "devops",
  "d": "E",
  "q": "What is Docker? Image vs container? Write a good Dockerfile for a Node app.",
  "a": "An **image** is a read-only template of layers; a **container** is a running instance. Containers share the host kernel, so they're lighter than VMs.\n```dockerfile\nFROM node:24-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build && npm prune --omit=dev\n\nFROM node:24-slim\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=build /app/node_modules ./node_modules\nCOPY --from=build /app/dist ./dist\nUSER node\nCMD [\"node\", \"dist/server.js\"]\n```\nPoints: copy the lockfile first for **layer caching**, **multi-stage** for a small image, non-root user, a `.dockerignore`, exec-form CMD so SIGTERM reaches Node, and no secrets baked in.",
  "k": [
   "Image vs container",
   "Layer cache order",
   "Multi-stage",
   "Non-root",
   "No secrets in image"
  ],
  "f": [
   "CMD vs ENTRYPOINT?",
   "Why is my image 1.5GB?"
  ],
  "s": [
   "CAP"
  ]
 },
 {
  "t": "devops",
  "d": "M",
  "q": "Set up a CI/CD pipeline for a React or Next.js project.",
  "a": "**CI on every pull request:** install with a cached lockfile → lint and type check → unit and integration tests → build → e2e on a **preview deployment** → dependency and secret scan. Merging is blocked until green.\n**CD on merge:** build one immutable artifact, deploy to staging, smoke test, promote the **same artifact** to production, watch errors and latency, roll back automatically if they rise.\nDetails interviewers like: run jobs in parallel, use OIDC instead of long-lived cloud keys, run migrations as a separate backward-compatible step, keep environment-specific config outside the build.",
  "k": [
   "PR checks",
   "Preview deploy",
   "Build once, promote",
   "OIDC over keys",
   "Rollback"
  ],
  "f": [
   "CI takes 25 minutes. How do you cut it?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "devops",
  "d": "M",
  "q": "Blue-green vs rolling vs canary deployment?",
  "a": "- **Rolling:** replace instances gradually. Default in Kubernetes; old and new run together.\n- **Blue-green:** two full environments, switch traffic at once. Instant rollback; double the cost for a while.\n- **Canary:** 1% → 10% → 100% while watching metrics. Smallest blast radius; needs good monitoring.\n**Feature flags** separate deploying from releasing: ship dark, enable per user, turn off without a deploy.\nAll need health checks, graceful shutdown and **backward-compatible database changes**, since two versions share one schema.",
  "k": [
   "Three strategies",
   "Rollback speed vs cost",
   "Feature flags",
   "Compatible schema"
  ],
  "f": [
   "How do you roll back when the migration already ran?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "devops",
  "d": "M",
  "q": "Explain the main Kubernetes objects.",
  "a": "- **Pod:** smallest unit, one or more containers\n- **Deployment:** keeps N replicas, handles rolling updates\n- **Service:** stable name and load balancing across pods\n- **Ingress / Gateway:** HTTP routing from outside\n- **ConfigMap / Secret:** configuration\n- **HPA:** scales on CPU or custom metrics\n- **StatefulSet, Job, CronJob:** databases, batch work\n**Probes:** readiness = send traffic? liveness = restart? Don't check the database in liveness, or a DB blip restarts every pod.\nSet requests and limits: over the memory limit → OOMKilled; over CPU → throttled.\nHonest view: for a small product, Cloud Run, ECS or Vercel is often enough.",
  "k": [
   "Pod, Deployment, Service, Ingress",
   "Readiness vs liveness",
   "Requests/limits",
   "Not always needed"
  ],
  "f": [
   "A pod is in CrashLoopBackOff. What do you do?"
  ],
  "s": [
   "CAP"
  ]
 },
 {
  "t": "devops",
  "d": "E",
  "q": "Git: merge vs rebase? How do you resolve conflicts?",
  "a": "**Merge** joins branches with a merge commit and keeps history as it happened. **Rebase** replays my commits on top of the target for a straight history, but rewrites them.\nRule: rebase my own unpushed or private branch; never rebase a shared one. If needed, push with `--force-with-lease`.\nConflicts: pull the latest, open the markers, understand **both intentions** (ask the other author if unsure), fix, run the tests, continue. Small, short-lived branches avoid most conflicts.\nAlso useful: `revert` for undoing something already shared, `reset` for local, `bisect` to find the commit that introduced a bug.",
  "k": [
   "History kept vs rewritten",
   "Never rebase shared",
   "Understand both sides",
   "revert vs reset"
  ],
  "f": [
   "You committed to the wrong branch. Fix it."
  ],
  "s": []
 },
 {
  "t": "devops",
  "d": "M",
  "q": "How would you deploy a full stack app on AWS?",
  "a": "A sensible baseline:\n- **Frontend:** S3 + CloudFront (or Vercel/Amplify for Next.js)\n- **API:** containers on **ECS Fargate** behind an Application Load Balancer, across two availability zones; or Lambda + API Gateway for spiky traffic\n- **DB:** RDS PostgreSQL Multi-AZ, in **private subnets**\n- **Cache/queue/files:** ElastiCache, SQS, S3 with presigned URLs\n- **Secrets:** Secrets Manager; IAM roles, no keys in code\n- **Ops:** CloudWatch or OpenTelemetry, alarms, backups\n- **Infrastructure as code:** Terraform or CDK\nThen match cost to stage: an early product can run on far less.",
  "k": [
   "CDN for static",
   "Load-balanced containers",
   "Private DB subnet",
   "IAM roles",
   "IaC"
  ],
  "f": [
   "Lambda vs containers?",
   "What is a cold start?"
  ],
  "s": []
 },
 {
  "t": "devops",
  "d": "M",
  "q": "How do you monitor an application in production?",
  "a": "Three signals: **metrics** (how much), **logs** (what), **traces** (where).\n- **Golden signals:** latency p50/p95/p99, traffic, errors, saturation.\n- Structured JSON logs with a **request id** passed from frontend to every service; no personal data or tokens.\n- OpenTelemetry tracing across services.\n- Frontend: Sentry with source maps, and web vitals.\n- **Alert on symptoms** users feel (error rate, slow checkout), based on an SLO, each with a runbook. Alerting on CPU alone creates noise.\nAverages hide pain: a 200ms average can include 5% of users waiting 4 seconds.",
  "k": [
   "Metrics, logs, traces",
   "Golden signals",
   "Correlation id",
   "Alert on symptoms",
   "Percentiles"
  ],
  "f": [
   "What is an SLO vs SLA?"
  ],
  "s": []
 },
 {
  "t": "devops",
  "d": "M",
  "q": "Production is down. Walk me through what you do.",
  "a": "1. **Acknowledge** and assess impact: who, what, since when.\n2. **Communicate** early: open an incident channel, one person coordinating, status update.\n3. **Mitigate before root cause:** roll back the last deploy, turn off the flag, scale up, fail over.\n4. Ask \"what changed?\": deploys, config, traffic, certificates, a third party.\n5. Verify recovery with metrics, keep stakeholders informed.\n6. **Blameless post-mortem:** timeline, contributing causes, and a few actions with owners.\nThe mistake to avoid is debugging live for an hour when a two-minute rollback was available.",
  "k": [
   "Mitigate first",
   "What changed?",
   "Communicate",
   "Blameless post-mortem"
  ],
  "f": [
   "Tell me about a real incident you handled."
  ],
  "s": []
 },
 {
  "t": "devops",
  "d": "E",
  "q": "How do you manage environment variables and secrets?",
  "a": "- Config differs per environment, code doesn't: read it from the environment.\n- `.env` for local only, in `.gitignore`, with a committed `.env.example`.\n- **Validate at startup** with a schema so a missing variable fails immediately.\n- Production secrets in a secret manager, injected at run time, rotated, least privilege.\n- Anything in the frontend bundle is **public**; never put a secret behind `VITE_` or `NEXT_PUBLIC_`.\nIf a secret leaks to Git: **rotate it first**, then clean history. Deleting the commit doesn't help, since it may already be copied.",
  "k": [
   "Env, not code",
   "Validate at start",
   "Secret manager",
   "Frontend is public",
   "Rotate on leak"
  ],
  "f": [
   "How do you rotate a DB password with no downtime?"
  ],
  "s": []
 },
 {
  "t": "arch",
  "d": "M",
  "q": "Monolith vs microservices? How would you split a monolith?",
  "a": "**Monolith:** one deployable; simple to build, test and debug; one transaction. **Microservices:** independent deploys and scaling, team ownership; at the cost of network failures, distributed data and heavy operations.\nMy default is a **modular monolith** with clear internal boundaries, and I split when there's a real driver: teams blocking each other, or one part needing very different scaling.\n**How to split (strangler fig):**\n1. Find boundaries by business capability, not by layer.\n2. Clean the module boundary inside the monolith first.\n3. Put a gateway/proxy in front.\n4. Extract one low-risk, loosely coupled service (notifications).\n5. Give it **its own data**; sync through events.\n6. Shift traffic gradually, delete the old code, repeat.\nSharing one database between services gives you a distributed monolith, the worst of both.",
  "k": [
   "Trade-offs",
   "Modular monolith first",
   "Strangler fig",
   "Own data per service",
   "Real driver"
  ],
  "f": [
   "How do you do a join across services?"
  ],
  "s": [
   "WIPRO",
   "GLC"
  ]
 },
 {
  "t": "arch",
  "d": "M",
  "q": "How do microservices communicate? Synchronous vs asynchronous.",
  "a": "**Synchronous** (REST, gRPC): caller waits. Simple, immediate answer; but latencies add up and a failure spreads. Always with timeouts, retries on idempotent calls, and circuit breakers.\n**Asynchronous** (Kafka, RabbitMQ, SQS): publish an event such as `OrderPlaced` and move on. Loosely coupled, absorbs peaks; but eventually consistent and harder to trace.\nRule: if the user needs the answer now, sync; if it's a consequence, async. Placing an order checks payment synchronously; email, analytics and loyalty points react to an event.\n**Kafka** is a retained, replayable log ordered per partition; **RabbitMQ** is a broker that routes messages and removes them once acknowledged.",
  "k": [
   "Sync: timeouts and retries",
   "Async: decoupled, eventual",
   "Choose by need",
   "Kafka vs RabbitMQ"
  ],
  "f": [
   "How do you guarantee ordering in Kafka?"
  ],
  "s": [
   "INFY_MD",
   "EPAM",
   "CAP"
  ]
 },
 {
  "t": "arch",
  "d": "M",
  "q": "What is the circuit breaker pattern?",
  "a": "When a dependency is failing, stop calling it for a while instead of piling up waiting threads.\n- **Closed:** calls pass, failures are counted.\n- **Open:** after a threshold (50% of the last 20), fail fast or return a **fallback**.\n- **Half-open:** after a wait, let a few calls through; success closes it, failure reopens.\nIn Spring I use Resilience4j: `@CircuitBreaker(name = \"inventory\", fallbackMethod = \"cachedStock\")`. In Node, opossum.\nCombine it with **timeouts** (without them a slow service never counts as failed), limited retries with backoff and jitter, and **bulkheads** that give each dependency its own pool. A good fallback is honest: \"stock unavailable\", not a wrong number.",
  "k": [
   "Closed, open, half-open",
   "Fail fast and fallback",
   "Needs timeouts",
   "Retries with jitter",
   "Bulkhead"
  ],
  "f": [
   "How can retries make an outage worse?"
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "arch",
  "d": "M",
  "q": "What is an API gateway? What about a BFF?",
  "a": "A single entry point that routes requests and handles cross-cutting work: TLS, authentication, rate limiting, request ids, caching, CORS. Examples: Kong, AWS API Gateway, Spring Cloud Gateway.\nKeep **business logic out of it**, run it redundantly, and still authorise inside each service.\nA **BFF (backend for frontend)** is a thin backend for one client. The web BFF joins data from five services into the shape one screen needs, and keeps tokens on the server; mobile gets its own. Next.js route handlers often play this role.\nLoad balancer vs gateway: the balancer spreads traffic across copies; the gateway understands the API.",
  "k": [
   "Single entry",
   "Cross-cutting concerns",
   "No business logic",
   "BFF per client"
  ],
  "f": [
   "What if the gateway goes down?"
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "arch",
  "d": "H",
  "q": "How do you keep data consistent across services? Saga and outbox patterns.",
  "a": "You can't use one ACID transaction, and two-phase commit is slow and fragile.\n**Saga:** a sequence of local transactions, each with a **compensating action**: reserve stock → charge → create shipment; if shipment fails, refund and release stock. **Orchestration** has a central coordinator (easier to follow); **choreography** reacts to events (looser, harder to trace).\n**Dual-write problem:** saving to the DB and publishing an event can half-succeed. The **transactional outbox** writes the event into an `outbox` table in the same transaction; a relay (polling or CDC with Debezium) publishes it.\nDelivery is at least once, so consumers are **idempotent**: store processed event ids.",
  "k": [
   "No distributed ACID",
   "Compensation",
   "Orchestration vs choreography",
   "Outbox",
   "Idempotent consumers"
  ],
  "f": [
   "The compensation itself fails. Now what?"
  ],
  "s": []
 },
 {
  "t": "arch",
  "d": "M",
  "q": "Explain SOLID principles and design patterns you have used.",
  "a": "- **S**ingle responsibility: one reason to change\n- **O**pen/closed: add behaviour by adding code, not editing\n- **L**iskov: subtypes must honour the parent's contract\n- **I**nterface segregation: small interfaces\n- **D**ependency inversion: depend on abstractions\nPatterns from real work:\n- **Strategy:** payment methods behind one interface\n- **Factory:** choose the strategy\n- **Observer:** events, pub/sub\n- **Decorator:** add caching or logging around a service without inheritance; Spring's proxies and NestJS decorators are related ideas\n- **Adapter:** wrap a third-party SDK\n- **Singleton:** Spring beans; avoid hand-written global state\nGive one example where a pattern removed an `if/else` chain, and say when a pattern would be overkill.",
  "k": [
   "Five principles",
   "Strategy and factory",
   "Decorator vs inheritance",
   "Example from your work",
   "Avoid overuse"
  ],
  "f": [
   "Refactor this switch statement with Strategy."
  ],
  "s": [
   "CAP",
   "EPAM",
   "ALEPO"
  ]
 },
 {
  "t": "arch",
  "d": "M",
  "q": "What are micro-frontends? How do they communicate, and when are they worth it?",
  "a": "Splitting a frontend into parts owned and **deployed independently** by different teams.\n**Integration:** Module Federation at run time, server-side composition or path-based routing, web components, iframes for strong isolation, or npm packages (which lose independent deploys).\n**Communication:** keep it minimal: the URL, props from the shell, custom events or a tiny shared event bus. Sharing a global store couples them again.\n**Costs:** duplicate dependencies, inconsistent UX without a design system, version mismatches, harder local development and testing.\nWorth it when several teams block each other on releases. For one or two teams a modular monorepo is better.",
  "k": [
   "Independent deploys",
   "Module Federation",
   "URL, props, events",
   "Shared design system",
   "Team-scale problem"
  ],
  "f": [
   "How do you share React without loading it twice?"
  ],
  "s": [
   "RZP_HN",
   "RZP_MD"
  ]
 },
 {
  "t": "arch",
  "d": "M",
  "q": "How do you scale a web application from 100 to 1 million users?",
  "a": "Step by step, only when the metrics call for it:\n1. One server + managed DB.\n2. CDN for static assets; make the app **stateless** (sessions in Redis, files in S3).\n3. Load balancer and several instances, autoscaling.\n4. Fix queries and indexes, then **cache** hot reads.\n5. **Read replicas**, minding replication lag.\n6. Move slow work to **queues**.\n7. Partition or shard the largest tables; split services where teams or load demand.\n8. Multi-region if latency or availability needs it.\nAt each step name the current bottleneck; usually it's the database first. Add rate limits and load tests along the way.",
  "k": [
   "Stateless app",
   "Cache and CDN",
   "Replicas then sharding",
   "Queues",
   "Find the bottleneck"
  ],
  "f": [
   "Estimate QPS for 1M daily users."
  ],
  "s": []
 },
 {
  "t": "arch",
  "d": "M",
  "q": "Explain the architecture of your current project.",
  "a": "Structure it top-down in two minutes:\n1. **Purpose and users** in one line, with scale.\n2. **Request path:** browser → CDN → gateway → services → database, naming the tech.\n3. **Key decisions and why:** \"We used a queue for invoices because PDF generation took 8 seconds.\"\n4. **Delivery:** CI/CD, hosting, environments, monitoring.\n5. **Your part**, using \"I\".\n6. **One weakness** and what you'd change.\nDraw it while talking. Expect \"where was it hosted?\", \"how do services talk?\", \"what happens if X fails?\" for each box you draw, so only draw what you can defend.",
  "k": [
   "Purpose and scale",
   "Request path",
   "Decisions with reasons",
   "Own contribution",
   "Known weakness"
  ],
  "f": [
   "What would break first at 10× traffic?"
  ],
  "s": [
   "INFY_MD",
   "CAP"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Machine coding: build a dynamic form from a JSON schema.",
  "a": "Schema → map field type to component → one state object → generic validation.\n```jsx\nconst FIELDS = {\n  text: p => <input {...p} />,\n  number: p => <input type=\"number\" {...p} />,\n  select: ({ options, ...p }) => (\n    <select {...p}><option value=\"\">Select</option>{options.map(o => <option key={o}>{o}</option>)}</select>),\n};\nfunction DynamicForm({ schema, onSubmit }) {\n  const [values, setValues] = useState(() => Object.fromEntries(schema.map(f => [f.name, f.default ?? ''])));\n  const [errors, setErrors] = useState({});\n  const visible = schema.filter(f => !f.showIf || values[f.showIf.field] === f.showIf.equals);\n  const validate = () => Object.fromEntries(visible.flatMap(f => {\n    const v = values[f.name];\n    if (f.required && !v) return [[f.name, `${f.label} is required`]];\n    if (v && f.pattern && !new RegExp(f.pattern).test(v)) return [[f.name, f.message ?? 'Invalid value']];\n    return [];\n  }));\n  const submit = e => { e.preventDefault(); const er = validate(); setErrors(er);\n    if (!Object.keys(er).length) onSubmit(Object.fromEntries(visible.map(f => [f.name, values[f.name]]))); };\n  return <form onSubmit={submit} noValidate>{visible.map(f => { const Field = FIELDS[f.type]; return (\n    <div key={f.name}><label htmlFor={f.name}>{f.label}</label>\n      <Field id={f.name} options={f.options} value={values[f.name]} aria-invalid={!!errors[f.name]}\n        onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))} />\n      {errors[f.name] && <p role=\"alert\">{errors[f.name]}</p>}</div>); })}\n    <button>Submit</button></form>;\n}\n```\nIn a real version I'd not pass `options` to plain inputs. Extension points: nested groups, repeatable sections, async options, custom validators.",
  "k": [
   "Component registry",
   "Single values object",
   "Generic validation",
   "Conditional fields",
   "Extensible"
  ],
  "f": [
   "Add a repeatable \"work experience\" section."
  ],
  "s": [
   "RZP_GD"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Machine coding: build a config-driven Tabs component.",
  "a": "Agree on the API first: `tabs=[{ id, label, content, disabled }]`, `defaultId`, optional controlled `value` + `onChange`.\n```jsx\nfunction Tabs({ tabs, defaultId, onChange }) {\n  const [active, setActive] = useState(defaultId ?? tabs.find(t => !t.disabled)?.id);\n  const refs = useRef({});\n  const select = id => { setActive(id); onChange?.(id); };\n  const onKey = e => {\n    const on = tabs.filter(t => !t.disabled), i = on.findIndex(t => t.id === active);\n    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];\n    if (!step) return;\n    const next = on[(i + step + on.length) % on.length].id;\n    select(next); refs.current[next]?.focus();\n  };\n  return <div>\n    <div role=\"tablist\" onKeyDown={onKey}>{tabs.map(t => (\n      <button key={t.id} ref={el => { refs.current[t.id] = el; }} role=\"tab\" id={`tab-${t.id}`}\n        aria-selected={t.id === active} aria-controls={`panel-${t.id}`} disabled={t.disabled}\n        tabIndex={t.id === active ? 0 : -1} onClick={() => select(t.id)}>{t.label}</button>))}</div>\n    {tabs.filter(t => t.id === active).map(t => (\n      <div key={t.id} role=\"tabpanel\" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`}>{t.content}</div>))}\n  </div>;\n}\n```\nMention: default tab from config, lazy vs kept-mounted panels, URL sync, variants through a `variant` prop.",
  "k": [
   "API before code",
   "Default and disabled",
   "Keyboard and ARIA",
   "Lazy vs mounted panels"
  ],
  "f": [
   "Make it both controlled and uncontrolled."
  ],
  "s": [
   "RZP_HN",
   "RZP_ML"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Implement a Pub/Sub (event emitter) in JavaScript.",
  "a": "```js\nclass PubSub {\n  #subs = new Map();\n  subscribe(topic, fn) {\n    if (!this.#subs.has(topic)) this.#subs.set(topic, new Set());\n    this.#subs.get(topic).add(fn);\n    return () => {\n      const set = this.#subs.get(topic);\n      set?.delete(fn);\n      if (set?.size === 0) this.#subs.delete(topic);\n    };\n  }\n  once(topic, fn) {\n    const off = this.subscribe(topic, data => { off(); fn(data); });\n    return off;\n  }\n  publish(topic, data) {\n    for (const fn of [...(this.#subs.get(topic) ?? [])]) {\n      try { fn(data); } catch (err) { console.error(err); }\n    }\n  }\n}\n```\nWhy it's good: `subscribe` returns an unsubscribe, a `Set` gives O(1) removal, I iterate over a **copy** in case a handler unsubscribes, and one failing handler doesn't stop the others.",
  "k": [
   "Map of Sets",
   "Returns unsubscribe",
   "Copy before iterating",
   "Error isolation"
  ],
  "f": [
   "Add wildcard topics.",
   "Replay the last value to new subscribers."
  ],
  "s": [
   "AMZN_FL"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Machine coding: build an address book in React with add, edit, delete and search.",
  "a": "Plan out loud: data model → components → state → features → edge cases.\n**Model:** `{ id, name, phone, email }`. **Components:** `App` (state), `SearchBar`, `ContactList`, `ContactForm` (add and edit share it).\n```jsx\nfunction reducer(list, a) {\n  switch (a.type) {\n    case 'add': return [...list, { ...a.contact, id: crypto.randomUUID() }];\n    case 'edit': return list.map(c => c.id === a.contact.id ? a.contact : c);\n    case 'delete': return list.filter(c => c.id !== a.id);\n    default: return list;\n  }\n}\nconst shown = useMemo(() => {\n  const q = query.trim().toLowerCase();\n  return contacts.filter(c => [c.name, c.phone, c.email].some(v => v.toLowerCase().includes(q)))\n                 .sort((a, b) => a.name.localeCompare(b.name));\n}, [contacts, query]);\n```\n`shown` is **derived**, not stored in state. Then: validation, empty state, delete with undo, persistence, keyboard access. Get the basics working in the first 30 minutes, then polish.",
  "k": [
   "Plan first",
   "useReducer CRUD",
   "Derived filtered list",
   "Shared form",
   "Edge cases"
  ],
  "f": [
   "Move it to a backend with optimistic updates."
  ],
  "s": [
   "AMZN_FL"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Build a searchable dropdown (typeahead) that loads data from an API.",
  "a": "Requirements: debounce, loading/empty/error states, keyboard, no stale results.\n```jsx\nfunction useSearch(query) {\n  const [state, setState] = useState({ status: 'idle', items: [] });\n  useEffect(() => {\n    const q = query.trim();\n    if (q.length < 2) { setState({ status: 'idle', items: [] }); return; }\n    const ctrl = new AbortController();\n    const t = setTimeout(async () => {\n      setState(s => ({ ...s, status: 'loading' }));\n      try {\n        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });\n        if (!r.ok) throw new Error(r.status);\n        setState({ status: 'ok', items: await r.json() });\n      } catch (e) { if (e.name !== 'AbortError') setState({ status: 'error', items: [] }); }\n    }, 300);\n    return () => { clearTimeout(t); ctrl.abort(); };\n  }, [query]);\n  return state;\n}\n```\nThe cleanup handles both the debounce **and the race**: typing \"rea\" then \"react\" can't show the older result. UI: `role=\"combobox\"` with `aria-activedescendant`, arrows, Enter, Escape, close on outside click. Cache results by query as an extra.",
  "k": [
   "Debounce",
   "Abort stale requests",
   "All UI states",
   "Combobox keyboard",
   "Cache"
  ],
  "f": [
   "What if the API ignores abort?"
  ],
  "s": [
   "ATL_DEV"
  ]
 },
 {
  "t": "machine",
  "d": "E",
  "q": "Build a pagination component. How do you calculate the visible page numbers?",
  "a": "Keep the page range a **pure function**, easy to test:\n```js\nfunction pageRange(current, total, around = 1) {\n  const keep = new Set([1, total]);\n  for (let p = current - around; p <= current + around; p++) if (p >= 1 && p <= total) keep.add(p);\n  const out = [];\n  let prev = 0;\n  for (const p of [...keep].sort((a, b) => a - b)) {\n    if (p - prev === 2) out.push(prev + 1);\n    else if (p - prev > 2) out.push('…');\n    out.push(p); prev = p;\n  }\n  return out;\n}\npageRange(5, 10); // [1, '…', 4, 5, 6, '…', 10]\n```\nUI: `<nav aria-label=\"Pagination\">`, `aria-current=\"page\"`, disabled Prev/Next at the ends, page in the URL so refresh and Back work, reset to page 1 when filters change, keep old rows visible while loading.",
  "k": [
   "Pure range function",
   "Ellipsis logic",
   "URL state",
   "aria-current",
   "Reset on filter"
  ],
  "f": [
   "total = 0 or 1: what should show?"
  ],
  "s": [
   "RZP_ML"
  ]
 },
 {
  "t": "machine",
  "d": "H",
  "q": "Implement Promise.all and a concurrency-limited task runner.",
  "a": "```js\nfunction promiseAll(items) {\n  return new Promise((resolve, reject) => {\n    const arr = [...items], out = new Array(arr.length);\n    let left = arr.length;\n    if (!left) return resolve(out);\n    arr.forEach((p, i) => Promise.resolve(p).then(v => {\n      out[i] = v;\n      if (--left === 0) resolve(out);\n    }, reject));\n  });\n}\nasync function runLimited(tasks, limit) {\n  const out = new Array(tasks.length);\n  let next = 0;\n  const worker = async () => {\n    while (next < tasks.length) { const i = next++; out[i] = await tasks[i](); }\n  };\n  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));\n  return out;\n}\n```\nKey points: results keep **input order**, not completion order; non-promise values are wrapped; empty input resolves; first rejection wins. The runner takes **functions**, because a promise has already started. No lock is needed for `next++`, since JS runs one piece at a time.",
  "k": [
   "Order preserved",
   "Empty input",
   "Wrap values",
   "Tasks as functions",
   "Shared index workers"
  ],
  "f": [
   "Add retry with backoff per task."
  ],
  "s": []
 },
 {
  "t": "machine",
  "d": "M",
  "q": "Implement a pipe/compose utility and get(obj, 'a.b[0].c').",
  "a": "```js\nconst pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);\nconst compose = (...fns) => x => fns.reduceRight((v, f) => f(v), x);\nconst pipeAsync = (...fns) => x => fns.reduce((p, f) => p.then(f), Promise.resolve(x));\n\nfunction get(obj, path, fallback) {\n  const keys = Array.isArray(path) ? path : path.replace(/\\[(\\w+)\\]/g, '.$1').split('.').filter(Boolean);\n  let cur = obj;\n  for (const k of keys) {\n    if (cur == null) return fallback;\n    cur = cur[k];\n  }\n  return cur === undefined ? fallback : cur;\n}\nget({ a: { b: [{ c: 7 }] } }, 'a.b[0].c'); // 7\n```\n`pipe` runs left to right, `compose` right to left. For `set`, if asked, guard against `__proto__` and `constructor` keys to avoid **prototype pollution**.",
  "k": [
   "reduce over functions",
   "Left vs right order",
   "Normalise the path",
   "Null safety",
   "Prototype pollution"
  ],
  "f": [
   "Write set(obj, path, value) without mutating."
  ],
  "s": [
   "RZP_ML"
  ]
 },
 {
  "t": "machine",
  "d": "M",
  "q": "In the interview you must build a small React app that calls an API. How do you approach it?",
  "a": "Say your plan, then deliver in slices:\n1. **Clarify (5 min):** endpoints, must-have features, libraries allowed, is styling judged?\n2. **Working slice (15 min):** fetch, render list, loading and error states.\n3. **Core feature (20 min):** filter, detail view, form.\n4. **Harden (10 min):** empty state, invalid input, race on fast typing, accessibility basics.\n5. **One test**, for the most important behaviour.\n6. **Close:** what you'd add with more time: caching, pagination, e2e.\nSeparate `api.js`, a hook such as `useUsers`, and presentational components. Run it often, name things well, and keep talking; many candidates fail with half-built ambitious features rather than a finished small one.",
  "k": [
   "Clarify",
   "Vertical slice first",
   "Loading/error/empty",
   "Separate API, hook, UI",
   "Narrate trade-offs"
  ],
  "f": [
   "How would you test the hook?"
  ],
  "s": [
   "JPM"
  ]
 },
 {
  "t": "dsa",
  "d": "E",
  "q": "Find the duplicate elements in an array.",
  "a": "```js\nfunction duplicates(arr) {\n  const seen = new Set(), dup = new Set();\n  for (const x of arr) (seen.has(x) ? dup : seen).add(x);\n  return [...dup];\n}\n```\nO(n) time, O(n) space. Alternatives to mention: sort first for O(n log n) time with little extra space; brute force O(n²).\nIf values are 1..n and you may modify the array, mark visited by making `arr[abs(x) - 1]` negative for O(1) space. For exactly one duplicate in n+1 numbers without modification, use Floyd's cycle detection.",
  "k": [
   "Set for O(n)",
   "State complexity",
   "Sort alternative",
   "In-place trick"
  ],
  "f": [
   "Return them in order of first appearance."
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "dsa",
  "d": "E",
  "q": "Reverse a string without built-in methods, and check for a palindrome.",
  "a": "```js\nfunction reverse(s) {\n  let out = '';\n  for (let i = s.length - 1; i >= 0; i--) out += s[i];\n  return out;\n}\nfunction isPalindrome(s) {\n  const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  for (let i = 0, j = t.length - 1; i < j; i++, j--) if (t[i] !== t[j]) return false;\n  return true;\n}\n```\nTwo pointers: O(n) time, O(1) extra apart from the cleaned copy. In Java use a `char[]` and swap, since strings are immutable and concatenating in a loop is O(n²). Ask whether case, spaces and punctuation count. Emoji break naive indexing in JS because they use two code units.",
  "k": [
   "Two pointers",
   "Clarify case/punctuation",
   "Immutability in Java",
   "O(n)"
  ],
  "f": [
   "Reverse words but keep word order."
  ],
  "s": [
   "TCS",
   "CTS"
  ]
 },
 {
  "t": "dsa",
  "d": "E",
  "q": "Valid parentheses: check whether brackets are balanced.",
  "a": "```python\ndef is_valid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in s:\n        if ch in '([{':\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack\n```\nA **stack** works because the last opened must close first. O(n) time and space. Edge cases: starts with a closer (empty stack), leftover openers, odd length can return early.",
  "k": [
   "Stack, LIFO",
   "Match on close",
   "Empty stack checks",
   "O(n)"
  ],
  "f": [
   "Minimum removals to make it valid?"
  ],
  "s": [
   "UST"
  ]
 },
 {
  "t": "dsa",
  "d": "E",
  "q": "BFS vs DFS: difference, and when to use each?",
  "a": "**BFS** explores level by level with a **queue**; finds the **shortest path in an unweighted graph**. Memory grows with the widest level.\n**DFS** goes deep first with recursion or a **stack**; good for cycle detection, topological sort, connected components, backtracking. Memory grows with depth.\nBoth are O(V + E). Keep a `visited` set, and in BFS mark nodes **when enqueuing**, not when dequeuing, to avoid duplicates.\nWeb examples: walking the DOM or a comment tree, a crawler with a depth limit (BFS), resolving module dependencies (DFS).",
  "k": [
   "Queue vs stack",
   "BFS shortest path",
   "O(V+E)",
   "Mark on enqueue"
  ],
  "f": [
   "Number of islands?",
   "Course schedule?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "dsa",
  "d": "M",
  "q": "Move all zeros to the end of an array, keeping the order of the others.",
  "a": "```java\nint moveZeros(int[] a) {\n  int write = 0, shifts = 0;\n  for (int read = 0; read < a.length; read++) {\n    if (a[read] != 0) {\n      if (read != write) { a[write] = a[read]; a[read] = 0; shifts++; }\n      write++;\n    }\n  }\n  return shifts;\n}\n```\nTwo pointers: `write` marks where the next non-zero goes. O(n) time, O(1) space, stable. `shifts` answers the variant that asks for the count of moves.",
  "k": [
   "Read/write pointers",
   "In place",
   "Stable order",
   "O(n), O(1)"
  ],
  "f": [
   "Do it for all negatives instead."
  ],
  "s": [
   "EPAM"
  ]
 },
 {
  "t": "dsa",
  "d": "M",
  "q": "Word Break: can the string be segmented into dictionary words?",
  "a": "Dynamic programming: `dp[i]` is true if the first i characters can be segmented.\n```python\ndef word_break(s, words):\n    words, longest = set(words), max(map(len, words), default=0)\n    dp = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        for j in range(max(0, i - longest), i):\n            if dp[j] and s[j:i] in words:\n                dp[i] = True\n                break\n    return dp[-1]\n```\nTime O(n · L · L) counting slicing, where L is the longest word; space O(n). Plain recursion is exponential because it solves the same suffix repeatedly.\nFor very large inputs: a **trie** avoids slicing, only the last L values of dp are needed, so you can process a stream.",
  "k": [
   "dp prefix definition",
   "Bounded by longest word",
   "Why recursion blows up",
   "Trie for scale"
  ],
  "f": [
   "Return all possible sentences."
  ],
  "s": [
   "AMZN"
  ]
 },
 {
  "t": "dsa",
  "d": "M",
  "q": "Pick a random index in proportion to its weight.",
  "a": "Build prefix sums, draw a random number, binary search.\n```python\nclass Picker:\n    def __init__(self, w):\n        self.p = list(itertools.accumulate(w))\n    def pick(self):\n        return bisect.bisect_right(self.p, random.random() * self.p[-1])\n```\nWeights [1, 3] → prefix [1, 4]; a number in [0, 1) gives index 0, [1, 4) gives index 1. Build O(n), pick O(log n). `bisect_right` means a zero weight is never chosen.\nReal uses: load balancing, A/B tests, canary traffic. If weights change often, a Fenwick tree gives O(log n) updates; the alias method gives O(1) picks.",
  "k": [
   "Prefix sums",
   "Binary search",
   "O(log n) pick",
   "Boundary choice"
  ],
  "f": [
   "Weights change constantly. What now?"
  ],
  "s": [
   "AMZN"
  ]
 },
 {
  "t": "dsa",
  "d": "M",
  "q": "Two Sum and longest substring without repeating characters: explain the patterns.",
  "a": "**Two Sum → hash map** of value to index:\n```js\nconst twoSum = (a, t) => { const m = new Map();\n  for (let i = 0; i < a.length; i++) { if (m.has(t - a[i])) return [m.get(t - a[i]), i]; m.set(a[i], i); } };\n```\n**Longest unique substring → sliding window:**\n```js\nfunction longest(s) {\n  const last = new Map(); let start = 0, best = 0;\n  for (let i = 0; i < s.length; i++) {\n    if (last.has(s[i])) start = Math.max(start, last.get(s[i]) + 1);\n    last.set(s[i], i);\n    best = Math.max(best, i - start + 1);\n  }\n  return best;\n}\n```\nBoth O(n). `Math.max` matters: \"abba\" fails without it, since the window start would move backwards. Recognising the **pattern** (hash map, two pointers, sliding window, BFS, DP) is what interviews test.",
  "k": [
   "Hash map complement",
   "Sliding window",
   "Math.max edge case",
   "O(n)"
  ],
  "f": [
   "Three Sum?",
   "Longest substring with at most K distinct?"
  ],
  "s": []
 },
 {
  "t": "dsa",
  "d": "M",
  "q": "Minimum cost to merge stones / piles: how do you think about it?",
  "a": "First clarify: can you merge **any** two piles, or only **consecutive** ones?\n**Any two:** greedy with a min-heap: always merge the two smallest. O(n log n). Same as optimal rope joining and Huffman coding.\n**Consecutive only:** greedy fails; use **interval DP**:\n```python\ndef min_merge(a):\n    n, pre = len(a), [0, *itertools.accumulate(a)]\n    dp = [[0] * n for _ in range(n)]\n    for size in range(2, n + 1):\n        for i in range(n - size + 1):\n            j = i + size - 1\n            dp[i][j] = min(dp[i][k] + dp[k + 1][j] for k in range(i, j)) + pre[j + 1] - pre[i]\n    return dp[0][-1] if n else 0\n```\nO(n³) time, O(n²) space. The last merge always costs the sum of the range; we choose the best split point.",
  "k": [
   "Clarify adjacency",
   "Heap when free choice",
   "Interval DP when consecutive",
   "Prefix sums"
  ],
  "f": [
   "Merge exactly K consecutive piles each time?"
  ],
  "s": [
   "WIPRO"
  ]
 },
 {
  "t": "dsa",
  "d": "E",
  "q": "Explain time complexity with common examples.",
  "a": "Big O describes how work grows with input size, ignoring constants.\n- O(1): array index, hash lookup (average)\n- O(log n): binary search, B-tree index\n- O(n): one pass\n- O(n log n): good sorting\n- O(n²): nested loops over the same data\n- O(2ⁿ): all subsets\nWeb-relevant traps: `arr.includes` inside a loop is O(n²), use a Set; spreading an accumulator in `reduce` is O(n²); `shift()` on a large array is O(n). Mention **space** too, and average vs worst case.\nRough guide: about 10⁸ simple operations per second, so n = 10⁵ needs O(n log n) or better.",
  "k": [
   "Growth, not seconds",
   "Common classes",
   "includes in loop trap",
   "Space too"
  ],
  "f": [
   "Amortised complexity of push()?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "q": "Tell me about yourself.",
  "a": "Ninety seconds: **present → past → future**.\n\"I'm a full stack developer with [N] years' experience, mainly React with Node [or Java/Python]. At [company] I own [feature] used by [N] users; recently I [achievement with a number]. Before that I [relevant step]. I enjoy taking a feature from database to UI, and I'm looking for a role where I can [link to this job], which is why this one interested me.\"\n- Match two or three skills from the job description.\n- Pick details you want questions about; they'll follow your lead.\n- Skip school history and personal details unless asked.\n- Freshers: replace work with your strongest project and what you did in it.",
  "k": [
   "Present, past, future",
   "One number",
   "Tailored to role",
   "Under 90 seconds"
  ],
  "f": [
   "Walk me through your resume."
  ],
  "s": [
   "TCS",
   "CAP"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "q": "Tell me about a challenging project and how you handled it.",
  "a": "Use STAR, with most time on **Action**.\n- **Situation:** one or two lines of context and stakes\n- **Task:** your responsibility\n- **Action:** options you considered, what you chose and **why**, how you worked with others\n- **Result:** a number, plus what you learned\nExample skeleton: \"Our checkout failed for some users during sales. I was asked to find out why. I added tracing, saw the DB pool exhausted by a slow stock query, compared an index, a cache and a queue, shipped the index first because it was lowest risk, then moved email sending out of the request. Failures dropped from [X]% to [Y]%. I learned to load test before events.\"",
  "k": [
   "STAR",
   "Mostly actions",
   "Trade-off considered",
   "Measured result",
   "Learning"
  ],
  "f": [
   "What would you do differently?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "q": "Tell me about a disagreement with a teammate.",
  "a": "They want to hear that you argue with **data, not ego**, and commit afterwards.\nPattern: \"A teammate wanted to move to microservices; I thought it was too early. I first made sure I understood his reason, which was slow releases. We listed the goals, I timed our pipeline, and we found tests were the bottleneck. We agreed to modularise and fix CI, with a checkpoint in three months. Releases went from weekly to daily and we stayed friends.\"\nAvoid: a story where the other person is a fool, or one where you simply gave in. It's strong to tell one where **you were wrong**.",
  "k": [
   "Understand their goal",
   "Data and shared criteria",
   "Commit to outcome",
   "No blaming"
  ],
  "f": [
   "What if your manager overrules you?"
  ],
  "s": []
 },
 {
  "t": "behavioral",
  "d": "E",
  "q": "Why do you want to join us?",
  "a": "Three parts: **company, role, you**.\n1. Something specific about them: a product you've used, an engineering blog, a domain.\n2. What in the role fits what you want to do next.\n3. What you'd bring.\nFor a services company: exposure to many domains, large systems, structured learning. For a product company: ownership, users, depth.\nAvoid praise that fits any company (\"great culture, good brand\"), and don't lead with salary. Test your answer: if you can swap the company name and it still works, rewrite it.",
  "k": [
   "Specific reason",
   "Role fit",
   "What you bring",
   "Not generic"
  ],
  "f": [
   "Which other companies are you talking to?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "behavioral",
  "d": "E",
  "q": "What are your strengths and weaknesses?",
  "a": "**Strength:** pick one relevant to the job and prove it. \"I debug systematically. Last month I traced a two-week-old intermittent bug to a time zone conversion in a day.\"\n**Weakness:** real, not fatal, with an active fix. \"I used to go deep alone before asking for help. Now I set a one-hour limit and then post what I've tried. It has cut my stuck time noticeably.\"\nAvoid \"I'm a perfectionist\" and anything core to the role (\"I'm weak in JavaScript\").",
  "k": [
   "Evidence for strength",
   "Real weakness",
   "Concrete improvement",
   "Not core skill"
  ],
  "f": [
   "What would your last manager say?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "q": "Why are you leaving your job? Why have you changed jobs often?",
  "a": "Be **forward-looking and brief**, never negative about an employer.\n\"I've learned a lot about [X], but the work is now mostly maintenance, and I want to build products end to end; this role offers that.\"\nFor frequent changes, give honest reasons and show a direction: \"The first move was a contract ending, the second was towards full stack work. I'm now looking for somewhere to stay and grow, which is why I'm asking detailed questions about the team.\"\nGap or layoff: state it plainly in one sentence, then what you did with the time.",
  "k": [
   "Positive and short",
   "No complaints",
   "Show direction",
   "Own the facts"
  ],
  "f": [
   "Would you accept a counter-offer?"
  ],
  "s": [
   "DEL_GFG"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "q": "How do you use AI coding tools, and what if AI replaces developers?",
  "a": "Show you're productive **and** responsible.\n\"I use an assistant for boilerplate, tests, unfamiliar APIs and a first review. I stay accountable: I read every line, run the tests, and don't paste client code or secrets into tools that aren't approved. It's weakest where context matters, like architecture, unclear requirements and subtle security, so that's where I spend the saved time.\"\nOn replacement: \"The typing part is shrinking. Understanding the problem, making trade-offs and owning the result in production still need someone responsible. I'd rather be the person who uses these tools well.\"\nHave one example ready where the AI was **wrong** and how you caught it.",
  "k": [
   "Concrete uses",
   "Verify and own",
   "Data policy",
   "Limits",
   "Example of catching an error"
  ],
  "f": [
   "Show me how you'd review AI-generated code."
  ],
  "s": [
   "CAP"
  ]
 },
 {
  "t": "behavioral",
  "d": "M",
  "q": "Tell me about a time you missed a deadline or made a mistake in production.",
  "a": "Choose a real one, own it, and show the system you improved.\n- What happened and the impact, without excuses\n- How quickly you **told people**\n- What you did to fix it\n- What you changed so it can't recur: a test, alert, checklist, smaller releases\n\"I ran a migration that locked the orders table for six minutes. I posted in the incident channel straight away, cancelled it, and orders recovered. Then I wrote our migration guide with lock timeouts and batched backfills, and added a CI check. We haven't had one since.\"\nBlaming someone else or \"I've never failed\" both end badly.",
  "k": [
   "Ownership",
   "Early communication",
   "Fix",
   "Prevention"
  ],
  "f": [
   "How do you estimate work now?"
  ],
  "s": []
 },
 {
  "t": "behavioral",
  "d": "E",
  "q": "What questions should you ask the interviewer?",
  "a": "Prepare five, ask two or three, matched to the person.\n**Engineer:** How does a feature go from idea to production? What does code review look like? What's the most painful part of the codebase?\n**Manager:** What would success look like in six months? How are priorities decided? Why is this role open?\n**HR:** What are the next steps and timeline?\nGood red-flag detector: \"How often do you deploy, and what happens when something breaks at night?\"\nNever say \"no questions\". Leave salary and leave policy for HR or the offer stage.",
  "k": [
   "Two or three prepared",
   "Match the interviewer",
   "Shows judgement",
   "Never none"
  ],
  "f": [
   "What concerns do you have about my fit?"
  ],
  "s": []
 }
]);
