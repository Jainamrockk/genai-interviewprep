window.QB = window.QB || []; window.QB.push(...[
 {
  "t": "next",
  "d": "M",
  "q": "CSR vs SSR vs SSG vs ISR: how do you choose for a given page?",
  "a": "- **CSR:** browser downloads JS, then fetches and renders. Fine behind a login; weak first paint and SEO.\n- **SSR:** HTML per request. Personalised or always-fresh pages; costs server time per hit.\n- **SSG:** HTML at build time, served from a CDN. Docs, marketing. Fastest, but stale until rebuild.\n- **ISR:** static page regenerated in the background after a time or on demand. Product pages, blogs.\nHow I decide: Is it public and needs SEO? Is it the same for everyone? How stale may it be?\nFor a **busy live dashboard** behind login: server-render the shell and first data for a fast first view, then update on the client through WebSocket or SSE. SEO doesn't matter there.",
  "k": [
   "Where and when HTML is made",
   "SEO and freshness criteria",
   "ISR regenerates",
   "Dashboard: server shell + client updates"
  ],
  "f": [
   "What is streaming SSR?",
   "What is partial prerendering?"
  ],
  "s": [
   "AMZN"
  ]
 },
 {
  "t": "next",
  "d": "M",
  "q": "Explain the Next.js App Router: layouts, loading, error, server and client components.",
  "a": "Folders under `app/` define routes:\n- `page.tsx`: the route UI\n- `layout.tsx`: shared shell that **keeps its state** across navigation\n- `loading.tsx`: automatic Suspense fallback\n- `error.tsx`: error boundary (a client component)\n- `route.ts`: an HTTP endpoint\n- `[id]`, `[...slug]`, `(group)`: dynamic, catch-all, and organisational segments\nComponents are **server components by default**; add `'use client'` only at interactive leaves. Data is fetched with `await` directly in server components, and slow parts stream inside `<Suspense>`.",
  "k": [
   "File conventions",
   "Layouts persist",
   "Server by default",
   "Suspense streaming"
  ],
  "f": [
   "How is it different from the Pages Router?"
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "H",
  "q": "How does caching and revalidation work in Next.js?",
  "a": "There are several layers: request memoization (dedupe in one render), a server data cache, cached route output, and the client router cache.\n**The defaults changed across versions**, so I say which version I mean: Next 13–14 cached `fetch` by default, Next 15 stopped doing that, and Next 16 makes caching explicit with the `'use cache'` directive.\nFreshness tools:\n- Time-based revalidation\n- On-demand `revalidateTag('products')` / `revalidatePath('/products')` after a mutation or a CMS webhook\n- `cookies()` or `headers()` makes rendering dynamic\nGolden rule: never cache user-specific data under a shared key.",
  "k": [
   "Multiple cache layers",
   "Defaults differ by version",
   "Tag and path revalidation",
   "Never share personal data"
  ],
  "f": [
   "A product price is stale after an update. How do you debug it?"
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "M",
  "q": "What is hydration, and what causes a hydration mismatch?",
  "a": "Hydration is React attaching event handlers and state to server-rendered HTML. It expects the first client render to produce **the same output**.\nMismatch causes: `Date.now()`, `Math.random()`, locale or time zone formatting, reading `window` or `localStorage` during render, invalid nesting like `<div>` in `<p>`, and browser extensions editing the DOM.\nFixes: move browser-only values into `useEffect`, load the component with `ssr: false`, use `useId` for ids, pass the server's value as a prop, and use `suppressHydrationWarning` only for a known single text such as a timestamp.",
  "k": [
   "Attach handlers to existing HTML",
   "First render must match",
   "Dates, random, window",
   "useEffect fix"
  ],
  "f": [
   "What are islands / selective hydration?"
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "M",
  "q": "What are Server Actions? How do you keep them secure?",
  "a": "Functions marked `'use server'` that the client can call like normal functions, usually from a form. Next creates a POST endpoint behind the scenes, and forms work before JavaScript loads.\n```tsx\n'use server';\nexport async function rename(id: string, form: FormData) {\n  const user = await requireUser();\n  const name = z.string().min(1).max(80).parse(form.get('name'));\n  await db.project.update({ where: { id, ownerId: user.id }, data: { name } });\n  revalidatePath(`/projects/${id}`);\n}\n```\nSecurity: treat each one as a **public API endpoint**. Authenticate and authorise inside it, validate input, rate-limit. Hiding the button is not protection. For mobile apps or third parties I'd still build normal API routes.",
  "k": [
   "use server",
   "Really a POST endpoint",
   "Auth inside the action",
   "Validate input",
   "Revalidate after"
  ],
  "f": [
   "When would you prefer a route handler?"
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "M",
  "q": "How do you improve SEO and Core Web Vitals in a React or Next.js app?",
  "a": "**SEO:** server-rendered HTML, unique title and description via the metadata API, canonical URLs, sitemap, structured data (JSON-LD), real `<a>` links.\n**LCP** (good ≤ 2.5s): server render, preload the hero image, `next/image`, CDN, fewer render-blocking resources.\n**INP** (good ≤ 200ms): ship less JS, break long tasks, transitions.\n**CLS** (good ≤ 0.1): width and height on images, reserve space for ads and banners, `next/font`.\nI measure with field data (web-vitals, CrUX), not only Lighthouse on my own laptop.",
  "k": [
   "Server HTML and metadata",
   "LCP, INP, CLS targets",
   "Image and font handling",
   "Field data"
  ],
  "f": [
   "Your LCP is 5s on mobile. Walk me through it."
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "M",
  "q": "How do you protect routes in a Next.js app?",
  "a": "In layers:\n1. **Proxy/middleware** (`proxy.ts` in Next 16, `middleware.ts` before): fast redirect when there's no session cookie. This is convenience, not the security boundary.\n2. **In the page or data layer:** verify the session and load only what the user may see.\n3. **In every action and API route:** check authentication and ownership again.\nI keep a small **data access layer** where each function takes the current user and enforces permissions, so nobody can forget a check. Session cookies are `HttpOnly; Secure; SameSite=Lax`. Relying on middleware alone is a known mistake: a 2025 vulnerability let attackers skip it.",
  "k": [
   "Middleware is only the first check",
   "Verify near the data",
   "Data access layer",
   "HttpOnly cookies"
  ],
  "f": [
   "Where do role checks live?"
  ],
  "s": []
 },
 {
  "t": "next",
  "d": "M",
  "q": "How do you fetch data on the client well? Why use TanStack Query?",
  "a": "Raw `useEffect` + `fetch` leaves you to write loading, errors, caching, dedupe, retries, race handling and refetching. TanStack Query treats **server state as a cache** keyed by a query key:\n```jsx\nconst { data, isPending, error } = useQuery({\n  queryKey: ['orders', { page, status }],\n  queryFn: ({ signal }) => api.orders({ page, status }, signal),\n  staleTime: 30_000,\n});\n```\nAfter a mutation, `invalidateQueries({ queryKey: ['orders'] })`. For instant feedback, do an **optimistic update** in `onMutate`, keep the previous value, and roll back in `onError`. `staleTime` is how long data counts as fresh; `gcTime` is how long unused data stays in memory.",
  "k": [
   "Server state is a cache",
   "Query keys",
   "Invalidate after mutation",
   "Optimistic rollback",
   "staleTime vs gcTime"
  ],
  "f": [
   "Offset vs cursor infinite scroll?"
  ],
  "s": []
 },
 {
  "t": "angular",
  "d": "E",
  "q": "What are the building blocks of an Angular application?",
  "a": "- **Component:** class + template + styles; the UI unit\n- **Template:** HTML with bindings: `{{ }}`, `[prop]`, `(event)`, `[(ngModel)]`\n- **Directive:** changes appearance or structure (`ngClass`, `@if`, `@for`)\n- **Pipe:** formats values in templates\n- **Service:** shared logic and data, provided through **dependency injection**\n- **Router:** URL to component\n- **NgModule:** the older grouping; new apps use **standalone components**, the default since Angular 19.\nCompared with React, Angular is a full framework: routing, HTTP, forms and DI come built in, with TypeScript throughout.",
  "k": [
   "Component, directive, pipe, service",
   "Dependency injection",
   "Standalone components",
   "Full framework"
  ],
  "f": [
   "Angular vs React: how would you choose?"
  ],
  "s": [
   "DEL_FS",
   "GUVI"
  ]
 },
 {
  "t": "angular",
  "d": "M",
  "q": "What is lazy loading in Angular, and how do you handle unknown routes?",
  "a": "**Lazy loading** downloads a feature's code only when its route is visited; eager loading ships it in the main bundle.\n```ts\nexport const routes: Routes = [\n  { path: '', component: HomeComponent },\n  { path: 'admin', canMatch: [adminGuard],\n    loadChildren: () => import('./admin/routes').then(m => m.routes) },\n  { path: '**', component: NotFoundComponent },\n];\n```\n`**` is the **wildcard route** and must come last, because the router takes the first match. A preloading strategy can fetch lazy chunks in the background after the first load. Inside a page, `@defer` lazy-loads a heavy widget, for example when it scrolls into view.",
  "k": [
   "loadChildren / loadComponent",
   "Wildcard last",
   "First match wins",
   "Preloading and @defer"
  ],
  "f": [
   "canActivate vs canMatch?"
  ],
  "s": [
   "CTS_MD"
  ]
 },
 {
  "t": "angular",
  "d": "M",
  "q": "How does change detection work in Angular? What does OnPush do?",
  "a": "Traditionally **zone.js** patches async APIs; after any event Angular checks the component tree from the top.\nWith **OnPush**, a component is checked only when an `@Input` reference changes, an event fires inside it, an `async` pipe emits, or a signal it reads changes. So you must update immutably.\n**Signals** (`signal`, `computed`, `effect`) track exactly who reads a value, enabling fine-grained updates and **zoneless** apps, the default for new projects from Angular 21.\nOther wins: `track` in `@for`, no function calls in templates, pure pipes.",
  "k": [
   "zone.js triggers checks",
   "OnPush conditions",
   "Immutable updates",
   "Signals"
  ],
  "f": [
   "Why didn't my OnPush component update after push()?"
  ],
  "s": []
 },
 {
  "t": "angular",
  "d": "M",
  "q": "How do components communicate, and how does an Angular frontend talk to a Spring Boot backend?",
  "a": "**Between components:** parent → child with `input()` / `@Input`, child → parent with `output()` / `@Output`, siblings through a shared service holding a signal or `BehaviorSubject`.\n**To the backend:** a service wraps `HttpClient` and returns typed Observables; components call the service, not HTTP directly.\n```ts\n@Injectable({ providedIn: 'root' })\nexport class OrderApi {\n  private http = inject(HttpClient);\n  list(page: number) { return this.http.get<Page<Order>>('/api/orders', { params: { page } }); }\n}\n```\nAn **interceptor** adds the auth header and handles 401 in one place. Spring exposes `@RestController` endpoints; in development I use the Angular proxy, and in production configure CORS or serve both behind one domain.",
  "k": [
   "Input, output, shared service",
   "HttpClient in a service",
   "Interceptors",
   "CORS or proxy"
  ],
  "f": [
   "How do two sibling components share state?"
  ],
  "s": [
   "CTS_MD",
   "JAVA12"
  ]
 },
 {
  "t": "angular",
  "d": "M",
  "q": "Observables vs Promises? Which RxJS operators do you use?",
  "a": "A Promise gives **one** value and starts immediately. An Observable gives **many** values over time, is lazy until subscribed, and can be cancelled.\nOperators I use: `map`, `filter`, `debounceTime`, `distinctUntilChanged`, `catchError`, `combineLatest`, and the flattening family:\n- `switchMap`: cancel the previous (search)\n- `concatMap`: queue in order (saving)\n- `mergeMap`: run in parallel\n- `exhaustMap`: ignore new while busy (login button)\nAvoid leaks with the `async` pipe or `takeUntilDestroyed()`.",
  "k": [
   "One value vs stream",
   "Lazy and cancellable",
   "switchMap for search",
   "Unsubscribe"
  ],
  "f": [
   "Subject vs BehaviorSubject vs ReplaySubject?"
  ],
  "s": []
 },
 {
  "t": "angular",
  "d": "E",
  "q": "Template-driven vs reactive forms?",
  "a": "**Template-driven:** `ngModel` in the template, little code, fine for a login or contact form.\n**Reactive:** the form model lives in TypeScript (`FormGroup`, `FormControl`, `Validators`). It's typed, easy to unit test, and handles dynamic fields with `FormArray`, cross-field validators and async validators such as \"username taken\".\nFor anything beyond a few fields I choose reactive.",
  "k": [
   "ngModel vs FormGroup",
   "Testability",
   "FormArray for dynamic",
   "Custom and async validators"
  ],
  "f": [
   "Write a validator that checks two passwords match."
  ],
  "s": [
   "GUVI"
  ]
 },
 {
  "t": "node",
  "d": "M",
  "q": "How does Node.js handle many requests if it is single-threaded?",
  "a": "Your JavaScript runs on one thread, but I/O doesn't. Network sockets use the OS's non-blocking mechanisms (epoll/kqueue), and file system, DNS lookup and some crypto use **libuv's thread pool** (4 threads by default). Callbacks return to the event loop when ready.\nSo while one request waits for the database, others are served. That suits **I/O-bound** work. CPU-heavy work, such as image resizing or a huge JSON parse, blocks everybody.\nFor CPU work: `worker_threads`, a separate service, or a queue. To use all cores: cluster, PM2, or several containers behind a load balancer.",
  "k": [
   "One JS thread, async I/O",
   "libuv thread pool",
   "Good for I/O, bad for CPU",
   "Workers and cluster"
  ],
  "f": [
   "What are the phases of Node's event loop?"
  ],
  "s": [
   "TCS",
   "INFY_ND"
  ]
 },
 {
  "t": "node",
  "d": "H",
  "q": "Explain Node's event loop phases, and setImmediate vs process.nextTick.",
  "a": "Phases, in order: **timers** (`setTimeout`) → pending callbacks → **poll** (I/O) → **check** (`setImmediate`) → close callbacks.\nBetween callbacks Node drains `process.nextTick` first, then promise microtasks.\n- `process.nextTick`: before anything else; recursive use starves I/O.\n- `setImmediate`: next check phase.\n- Inside an I/O callback, `setImmediate` always fires before `setTimeout(0)`. From the main script, their order isn't guaranteed.\nIn production I watch **event loop lag** (`perf_hooks.monitorEventLoopDelay`); if it climbs, something synchronous is blocking.",
  "k": [
   "timers, poll, check",
   "nextTick before promises",
   "setImmediate after I/O",
   "Measure loop lag"
  ],
  "f": [
   "How would you find the blocking code?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "node",
  "d": "E",
  "q": "What is middleware in Express?",
  "a": "A function `(req, res, next)` that runs in the order it's registered. It can read or change the request, end the response, or call `next()`.\n```js\napp.use(express.json());\napp.use(requestLogger);\napp.use('/api', authenticate);\napp.get('/api/me', (req, res) => res.json(req.user));\napp.use((err, req, res, next) => {\n  logger.error(err);\n  res.status(err.status ?? 500).json({ error: err.expose ? err.message : 'Internal error' });\n});\n```\nThe **error handler has four arguments** and goes last. Typical uses: logging, parsing, auth, validation, rate limiting, CORS. Express 5 forwards rejected promises to the error handler; in Express 4 you must catch and call `next(err)`.",
  "k": [
   "req, res, next",
   "Order matters",
   "Four-argument error handler",
   "Async errors in v4 vs v5"
  ],
  "f": [
   "Write a rate limiter middleware."
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "node",
  "d": "M",
  "q": "Build a REST API in Node with a database connection. How do you structure it?",
  "a": "Layers: **route → controller → service → repository**. Controllers know HTTP, services hold business rules, repositories hold SQL.\n```js\nimport express from 'express';\nimport pg from 'pg';\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });\nconst app = express();\napp.use(express.json());\napp.get('/users/:id', async (req, res) => {\n  const { rows } = await pool.query('SELECT id, name FROM users WHERE id = $1', [req.params.id]);\n  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });\n});\napp.post('/users', async (req, res) => {\n  const { name, email } = CreateUser.parse(req.body);\n  const { rows } = await pool.query(\n    'INSERT INTO users(name, email) VALUES($1, $2) RETURNING id, name', [name, email]);\n  res.status(201).json(rows[0]);\n});\napp.listen(3000);\n```\nI point out: a connection **pool**, **parameterised queries**, schema validation, correct status codes, config from the environment, and a central error handler.",
  "k": [
   "Layered structure",
   "Connection pool",
   "Parameterised queries",
   "Validation",
   "Status codes"
  ],
  "f": [
   "How big should the pool be?",
   "Add pagination."
  ],
  "s": [
   "INFY_NDC"
  ]
 },
 {
  "t": "node",
  "d": "M",
  "q": "What are streams, and when do you use them?",
  "a": "Streams process data in chunks instead of loading it all into memory: Readable, Writable, Duplex, Transform.\nExporting a million rows as CSV:\n```js\nimport { pipeline } from 'node:stream/promises';\nawait pipeline(dbCursorStream, toCsvTransform, createGzip(), res);\n```\nMemory stays flat, and the user starts receiving data at once. `pipeline` handles **backpressure** (slowing the source when the destination is slow) and destroys every stream on error, which plain `.pipe()` doesn't.\nUses: file uploads to S3, large exports, video, log processing, proxying.",
  "k": [
   "Chunks, constant memory",
   "Backpressure",
   "pipeline over pipe",
   "Real use cases"
  ],
  "f": [
   "What happens if you ignore write() returning false?"
  ],
  "s": []
 },
 {
  "t": "node",
  "d": "M",
  "q": "How do you handle errors and shut down gracefully in Node?",
  "a": "Separate **operational errors** (bad input, timeouts, not found) from **programmer errors** (bugs). Operational: return a clean status and message. Programmer: log, alert, and let the process restart.\n- Central Express error handler; never leak stack traces.\n- `uncaughtException`: log and exit; state may be corrupt.\n**Graceful shutdown** on SIGTERM, which every deploy sends:\n1. Fail the readiness check so traffic stops coming.\n2. `server.close()` to finish in-flight requests.\n3. Close the DB pool, queue consumers, sockets.\n4. Force exit after about 10 seconds.\nWithout this, users see random 502s on each deploy.",
  "k": [
   "Operational vs programmer",
   "Exit on uncaught",
   "SIGTERM sequence",
   "Drain and timeout"
  ],
  "f": [
   "What should a readiness probe check?"
  ],
  "s": []
 },
 {
  "t": "node",
  "d": "M",
  "q": "Express vs NestJS vs Fastify?",
  "a": "- **Express:** minimal, huge ecosystem, you design the structure. Small services, quick starts.\n- **Fastify:** faster, schema-based validation and serialisation, good plugin system.\n- **NestJS:** opinionated, TypeScript, modules, **dependency injection**, decorators, guards, pipes; runs on Express or Fastify. Feels like Spring or Angular, good for larger teams.\nI'd pick Nest for a big domain with several developers, Fastify for a lean API. In practice the database is the bottleneck far more often than the framework.",
  "k": [
   "Minimal vs opinionated",
   "Nest DI and decorators",
   "Fastify schemas",
   "Team size decides"
  ],
  "f": [
   "Explain Nest guards, pipes and interceptors."
  ],
  "s": []
 },
 {
  "t": "node",
  "d": "M",
  "q": "How do you run background jobs in Node?",
  "a": "Don't do slow work inside the request. Put a job on a queue (BullMQ on Redis, SQS, RabbitMQ), respond `202 Accepted`, and let a separate **worker process** handle it.\nWhat makes it production-ready:\n- **Idempotent** jobs, because queues usually deliver at least once\n- Retries with exponential backoff and jitter\n- A **dead-letter queue** for jobs that keep failing, with an alert\n- Concurrency limits to protect downstream APIs\n- Job status the UI can poll or receive by push\nExamples: emails, PDF generation, thumbnails, webhook delivery.",
  "k": [
   "Queue plus worker",
   "202 response",
   "Idempotency",
   "Backoff and DLQ"
  ],
  "f": [
   "How do you avoid sending the email twice?"
  ],
  "s": []
 },
 {
  "t": "node",
  "d": "H",
  "q": "Your Node API's p99 latency jumped after a release. How do you investigate?",
  "a": "1. **Scope it:** which endpoint, instance, region; since when? Compare with the deploy time. If it's hurting users, **roll back first**.\n2. **Traces:** where is time spent: DB, external call, or our code?\n3. **Metrics:** event loop lag, CPU, heap/GC, DB pool waiting, error rate.\n4. Match the pattern:\n- High loop lag and CPU → blocking code; take a CPU profile or flame graph\n- Pool wait → slow query or leaked connections\n- Sawtooth heap → GC pressure or leak\n- Slow external call → missing timeout\n5. Fix, load test, release gradually, then add an alert and a regression test.",
  "k": [
   "Roll back first",
   "Traces to locate",
   "Loop lag, pool, GC",
   "Profile",
   "Prevent recurrence"
  ],
  "f": [
   "p50 is fine but p99 is bad. What does that suggest?"
  ],
  "s": []
 },
 {
  "t": "java",
  "d": "E",
  "q": "Explain the four pillars of OOP with examples.",
  "a": "- **Encapsulation:** private fields with controlled access. `BankAccount.withdraw()` enforces the balance rule.\n- **Abstraction:** expose what, hide how. Code depends on `PaymentGateway`, not on Razorpay's details.\n- **Inheritance:** `SavingsAccount extends Account` reuses and specialises.\n- **Polymorphism:** one call, many behaviours. **Overriding** is decided at run time, **overloading** at compile time.\nWhat lifts the answer: \"I prefer **composition over inheritance**, because deep hierarchies are fragile; most of my polymorphism comes from interfaces injected by Spring.\"",
  "k": [
   "Four pillars with examples",
   "Overriding vs overloading",
   "Composition over inheritance"
  ],
  "f": [
   "Can you override a static method?"
  ],
  "s": [
   "ALEPO",
   "CAP",
   "HCL"
  ]
 },
 {
  "t": "java",
  "d": "E",
  "q": "Abstract class vs interface? Can they have constructors?",
  "a": "- **Abstract class:** can hold state (fields), constructors and concrete methods; a class extends only one. \"Is-a\" with shared code.\n- **Interface:** a contract; a class implements many. Since Java 8 it can have `default` and `static` methods, since Java 9 `private` ones; fields are constants only.\nConstructors: an abstract class **can** have one, called through `super()` when a subclass is created. An interface **cannot**.\nI use an interface for a capability (`Exportable`) and an abstract class for a template with shared state (`BaseReport`).",
  "k": [
   "State and constructor in abstract class",
   "Multiple interfaces",
   "default methods",
   "When to use each"
  ],
  "f": [
   "What if two interfaces have the same default method?"
  ],
  "s": [
   "DEL_GFG"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "What are the rules for method overriding: access, return type, exceptions, static?",
  "a": "- **Signature** must match; different parameters means overloading.\n- **Access** can stay the same or widen (protected → public), never narrow.\n- **Return type** can be the same or a subtype (**covariant**).\n- **Checked exceptions:** the override can throw fewer or narrower ones. Parent throws `IOException`, child `throws Exception` → compile error. Unchecked ones are free.\n- **Static** methods are **hidden**, not overridden: the reference type decides.\n- `private` and `final` can't be overridden.\n`A a = new B()` works when B extends A, and calls B's overrides. `B b = new A()` doesn't compile.",
  "k": [
   "Access may widen",
   "Covariant return",
   "Narrower checked exceptions",
   "Static is hidden"
  ],
  "f": [
   "What does the @Override annotation protect you from?"
  ],
  "s": [
   "DEL_GFG"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "How does HashMap work internally?",
  "a": "An array of buckets.\n1. `put(k, v)`: take `hashCode()`, mix the high bits, index = `hash & (n - 1)`.\n2. Empty bucket → store. Otherwise compare with `equals`: same key → replace; else add to the bucket's linked list.\n3. A bucket with more than 8 entries (and table ≥ 64) becomes a **red-black tree**, so the worst case is O(log n).\n4. When size exceeds capacity × **0.75**, the table doubles and entries are redistributed.\nAverage get/put is O(1). Keys must be immutable with consistent `equals` and `hashCode`: change a key's field after insertion and you can't find it again. HashMap isn't thread-safe; use `ConcurrentHashMap`.",
  "k": [
   "Bucket index from hash",
   "equals on collision",
   "Treeify at 8",
   "Load factor 0.75",
   "Immutable keys"
  ],
  "f": [
   "HashMap vs ConcurrentHashMap vs Hashtable?"
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "Java 8 Streams: count repeated characters and find the first non-repeating character.",
  "a": "```java\nMap<Character, Long> counts = s.chars()\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(Function.identity(),\n             LinkedHashMap::new, Collectors.counting()));\n\ncounts.entrySet().stream().filter(e -> e.getValue() > 1)\n    .forEach(e -> System.out.println(e.getKey() + \"=\" + e.getValue()));\n\nOptional<Character> first = counts.entrySet().stream()\n    .filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();\n```\n**`LinkedHashMap`** matters because it keeps insertion order for \"first\". Time O(n).\nStreams are **lazy**: intermediate operations (`filter`, `map`) run only when a terminal one (`collect`, `findFirst`) is called, and a stream can be used once.",
  "k": [
   "groupingBy with counting",
   "LinkedHashMap for order",
   "Lazy, single use",
   "O(n)"
  ],
  "f": [
   "Longest word in a list using streams?",
   "map vs flatMap?"
  ],
  "s": [
   "INFY_MD",
   "EPAM"
  ]
 },
 {
  "t": "java",
  "d": "E",
  "q": "What is a functional interface?",
  "a": "An interface with exactly **one abstract method**, so a lambda or method reference can implement it. `@FunctionalInterface` makes the compiler enforce it; default and static methods are still allowed.\nBuilt-ins: `Function<T,R>`, `Predicate<T>`, `Consumer<T>`, `Supplier<T>`, `BiFunction`, plus `Runnable`, `Callable`, `Comparator`.\n```java\nPredicate<Order> paid = o -> o.status() == PAID;\norders.stream().filter(paid.and(o -> o.total() > 1000)).toList();\n```",
  "k": [
   "One abstract method",
   "Enables lambdas",
   "Function, Predicate, Consumer, Supplier"
  ],
  "f": [
   "Why must captured variables be effectively final?"
  ],
  "s": [
   "EPAM"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "Runnable vs Callable? What is ExecutorService?",
  "a": "`Runnable.run()` returns nothing and can't throw checked exceptions. `Callable.call()` returns a value and can throw.\n**ExecutorService** manages a pool of threads so you submit tasks instead of creating threads:\n```java\ntry (var pool = Executors.newFixedThreadPool(8)) {\n  Future<Price> f = pool.submit(() -> client.fetchPrice(id));\n  Price p = f.get(2, TimeUnit.SECONDS);\n}\n```\n`CompletableFuture` lets you combine async calls without blocking. For blocking I/O at high concurrency, Java 21 **virtual threads** (`newVirtualThreadPerTaskExecutor`) are very cheap. Prefer a bounded queue; an unbounded one can run out of memory.",
  "k": [
   "Return value and exceptions",
   "Thread pool reuse",
   "Future / CompletableFuture",
   "Virtual threads"
  ],
  "f": [
   "How do you size a pool for CPU vs I/O work?"
  ],
  "s": [
   "WIPRO",
   "LTIM"
  ]
 },
 {
  "t": "java",
  "d": "E",
  "q": "Spring vs Spring Boot? How does auto-configuration work?",
  "a": "**Spring** is the framework: IoC container, DI, MVC, transactions. **Spring Boot** makes it quick to use: starter dependencies, embedded Tomcat, auto-configuration, Actuator, sensible defaults.\n**Auto-configuration:** `@SpringBootApplication` includes `@EnableAutoConfiguration`. Boot loads a list of configuration classes, each guarded by conditions such as `@ConditionalOnClass` and `@ConditionalOnMissingBean`. If a JDBC driver is on the classpath and you haven't defined a `DataSource`, Boot creates one. Define your own bean and Boot backs off. Run with `--debug` to see the conditions report.",
  "k": [
   "Boot = starters + embedded server",
   "Conditional configuration",
   "Your bean wins",
   "--debug report"
  ],
  "f": [
   "What does @SpringBootApplication combine?"
  ],
  "s": [
   "GUVI",
   "CONSULT",
   "LTIM"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "What are IoC and dependency injection? Why constructor injection?",
  "a": "**Inversion of Control:** the container creates and wires objects instead of your code calling `new`. **Dependency injection** is how it hands them over.\n```java\n@Service\npublic class OrderService {\n  private final OrderRepository repo;\n  private final PaymentGateway payments;\n  public OrderService(OrderRepository repo, PaymentGateway payments) {\n    this.repo = repo; this.payments = payments;\n  }\n}\n```\nConstructor injection wins over `@Autowired` fields: dependencies are `final` and never null, unit tests just pass mocks, a long constructor reveals a class doing too much, and circular dependencies fail at startup.\nTwo beans of one type → `NoUniqueBeanDefinitionException`; fix with `@Primary` or `@Qualifier`.",
  "k": [
   "Container wires objects",
   "Constructor: final, testable",
   "@Qualifier / @Primary",
   "Circular detection"
  ],
  "f": [
   "What is the default bean scope?"
  ],
  "s": [
   "WIPRO",
   "GUVI",
   "CAP"
  ]
 },
 {
  "t": "java",
  "d": "E",
  "q": "@Component vs @Bean? And @Controller, @Service, @Repository?",
  "a": "`@Component` goes on **your class**, found by component scanning. `@Bean` goes on a **method** in a `@Configuration` class; use it for third-party classes you can't annotate, or when creation needs logic.\n`@Service`, `@Repository`, `@Controller` are specialised `@Component`s:\n- `@Repository` also translates database exceptions into Spring's `DataAccessException`.\n- `@Controller` handles web requests; `@RestController` = `@Controller` + `@ResponseBody`.\n- `@Service` marks business logic; no extra behaviour.",
  "k": [
   "Class vs method",
   "Third-party objects",
   "Repository exception translation",
   "RestController adds ResponseBody"
  ],
  "f": [
   "Singleton vs prototype scope?"
  ],
  "s": [
   "JAVA12"
  ]
 },
 {
  "t": "java",
  "d": "M",
  "q": "Build a REST endpoint in Spring Boot with layers, and unit test the controller.",
  "a": "```java\n@RestController\n@RequestMapping(\"/api/users\")\nclass UserController {\n  private final UserService service;\n  UserController(UserService service) { this.service = service; }\n\n  @GetMapping(\"/{id}\")\n  UserDto get(@PathVariable long id) { return service.get(id); }\n\n  @PostMapping\n  ResponseEntity<UserDto> create(@Valid @RequestBody CreateUser body) {\n    UserDto u = service.create(body);\n    return ResponseEntity.created(URI.create(\"/api/users/\" + u.id())).body(u);\n  }\n}\n```\nService holds logic and `@Transactional`; the repository extends `JpaRepository`; DTOs keep entities out of the API; `@RestControllerAdvice` maps exceptions to responses.\n**Test:** a slice test with a mocked service.\n```java\n@WebMvcTest(UserController.class)\nclass UserControllerTest {\n  @Autowired MockMvc mvc;\n  @MockitoBean UserService service;\n  @Test void returnsUser() throws Exception {\n    when(service.get(1L)).thenReturn(new UserDto(1L, \"Asha\"));\n    mvc.perform(get(\"/api/users/1\")).andExpect(status().isOk())\n       .andExpect(jsonPath(\"$.name\").value(\"Asha\"));\n  }\n}\n```",
  "k": [
   "Controller, service, repository",
   "DTOs and @Valid",
   "ControllerAdvice",
   "WebMvcTest + mock"
  ],
  "f": [
   "@Mock vs @MockitoBean?",
   "When do you use @SpringBootTest?"
  ],
  "s": [
   "BITWISE",
   "WIPRO",
   "INFY_MD"
  ]
 },
 {
  "t": "java",
  "d": "H",
  "q": "How does @Transactional work, and when does it silently not work?",
  "a": "Spring wraps the bean in a **proxy** that opens a transaction before the method and commits or rolls back after.\nIt doesn't work as expected when:\n- You call the method **from the same class** (self-invocation skips the proxy)\n- The method is private\n- A **checked exception** is thrown: by default only `RuntimeException` and `Error` roll back; add `rollbackFor`\n- You catch the exception and swallow it\n- Work moves to another thread\n**Propagation:** `REQUIRED` joins or starts one; `REQUIRES_NEW` suspends the current one, useful for audit logs. Use `readOnly = true` on reads. Keep transactions short: never call an external API inside one, since it holds a DB connection.",
  "k": [
   "Proxy-based",
   "Self-invocation",
   "Checked exceptions don't roll back",
   "Propagation",
   "Keep it short"
  ],
  "f": [
   "How would you fix the self-invocation problem?"
  ],
  "s": []
 },
 {
  "t": "java",
  "d": "H",
  "q": "What is the N+1 query problem in JPA/Hibernate, and how do you fix it?",
  "a": "You load N orders with one query, then touching `order.getItems()` runs one more query each: N+1 in total.\n**Detect:** SQL logs, Hibernate statistics, or a test that asserts the query count.\n**Fix:**\n- `JOIN FETCH` in JPQL, or `@EntityGraph`\n- `@BatchSize`, turning N queries into N/size\n- A **DTO projection** that selects only what the screen needs, often best for lists\nCareful: `JOIN FETCH` of a collection with pagination loads everything in memory. Page the ids first, then fetch those. Keep associations `LAZY`; note `@ManyToOne` is EAGER by default.",
  "k": [
   "One plus N queries",
   "JOIN FETCH / EntityGraph",
   "DTO projection",
   "Pagination caveat",
   "LAZY default"
  ],
  "f": [
   "What is LazyInitializationException?"
  ],
  "s": []
 },
 {
  "t": "java",
  "d": "M",
  "q": "Explain exception handling in Java: checked vs unchecked, finally, and catching Throwable.",
  "a": "`Throwable` has two branches: **Error** (OutOfMemoryError, don't catch) and **Exception**. **Checked** exceptions must be declared or handled (`IOException`); **unchecked** extend `RuntimeException` (`NullPointerException`).\n- `finally` runs even when `try` returns. If `finally` itself returns, it **overrides** the earlier return and hides exceptions, so never return there.\n- Code after an unconditional `return` or `throw` is unreachable: compile error.\n- Use **try-with-resources** for anything `AutoCloseable`.\n- Don't catch `Throwable`: you'd hide fatal errors. The exception is a top-level boundary that logs and rethrows.\nIn Spring I throw domain exceptions and map them in `@RestControllerAdvice`.",
  "k": [
   "Throwable tree",
   "Checked vs unchecked",
   "finally overrides return",
   "try-with-resources",
   "Don't catch Throwable"
  ],
  "f": [
   "final vs finally vs finalize?"
  ],
  "s": [
   "DEL_GFG",
   "CAP"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "q": "How do you build authentication in FastAPI with Depends?",
  "a": "Dependencies are functions FastAPI resolves before the endpoint, so auth is written once and reused.\n```python\noauth2 = OAuth2PasswordBearer(tokenUrl=\"/login\")\n\nasync def current_user(token: Annotated[str, Depends(oauth2)], db: Db) -> User:\n    try:\n        claims = jwt.decode(token, settings.jwt_key, algorithms=[\"HS256\"])\n    except jwt.InvalidTokenError:\n        raise HTTPException(401, \"Invalid token\", headers={\"WWW-Authenticate\": \"Bearer\"})\n    user = await db.get(User, int(claims[\"sub\"]))\n    if not user:\n        raise HTTPException(401, \"Invalid token\")\n    return user\n\n@app.get(\"/orders\")\nasync def orders(user: Annotated[User, Depends(current_user)]):\n    return await list_orders(user.id)\n```\nI add: passwords hashed with Argon2 or bcrypt, short expiry, a fixed `algorithms` list, role checks as another dependency (`require_role(\"admin\")`), and `app.dependency_overrides` makes it easy to test.",
  "k": [
   "Depends for reuse",
   "Decode and verify, 401",
   "Hash passwords",
   "Role dependency",
   "Overrides in tests"
  ],
  "f": [
   "401 vs 403?",
   "How do you revoke a JWT?"
  ],
  "s": [
   "UST"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "q": "Django vs Flask vs FastAPI?",
  "a": "- **Django:** batteries included: ORM, admin, auth, migrations, forms. Best for data-heavy products, CMS, internal tools; with DRF for APIs.\n- **Flask:** a small core where you pick every library. Small services.\n- **FastAPI:** async, type hints with Pydantic validation, automatic OpenAPI docs. Best for APIs and ML services.\nTrade-off I state: Django gets a full product live fastest; FastAPI gives the cleanest typed API but you assemble the ORM (SQLAlchemy), migrations (Alembic) and auth yourself.",
  "k": [
   "Batteries vs micro vs async typed",
   "Pydantic and OpenAPI",
   "Admin and ORM",
   "Match to use case"
  ],
  "f": [
   "Is Django async?"
  ],
  "s": []
 },
 {
  "t": "python",
  "d": "M",
  "q": "Explain the request-response cycle in Django.",
  "a": "1. The web server (Nginx) passes the request to Gunicorn/Uvicorn → Django's WSGI/ASGI handler.\n2. **Middleware** runs top to bottom: security, session, auth, CSRF.\n3. The **URL resolver** matches a path to a view.\n4. The **view** runs: permissions, form or serializer validation, ORM queries, and renders a template or JSON.\n5. The response goes back through **middleware in reverse order**.\n6. Exceptions become 404, 403 or 500 pages.\nThe ORM opens the DB connection lazily, on the first query.",
  "k": [
   "WSGI/ASGI entry",
   "Middleware in, then reversed",
   "URL → view",
   "ORM and template"
  ],
  "f": [
   "Write a middleware that logs request time."
  ],
  "s": [
   "AMEX"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "q": "How do you handle uploading and processing a very large CSV?",
  "a": "Never load it all in memory or process it in the request.\n1. Upload straight to object storage with a **presigned URL**.\n2. Create an import record (`pending`) and queue a **Celery** job; return 202 with an id.\n3. The worker **streams** rows with `csv.DictReader` and handles them in batches.\n```python\nfor batch in itertools.batched(reader, 1000):\n    Row.objects.bulk_create([Row(**clean(r)) for r in batch], ignore_conflicts=True)\n```\n4. Validate each row; collect errors in a downloadable report rather than failing everything.\n5. Update progress for the UI; make it resumable and idempotent with a unique key.\nFor speed on PostgreSQL, `COPY` into a staging table and then merge.",
  "k": [
   "Stream, don't load",
   "Background job",
   "Batched bulk insert",
   "Error report",
   "COPY"
  ],
  "f": [
   "How do you make a retry not duplicate rows?"
  ],
  "s": [
   "AMEX"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "q": "How do you avoid N+1 queries in the Django ORM?",
  "a": "QuerySets are lazy, so accessing a relation in a loop fires one query each time.\n- `select_related('author')`: SQL JOIN, for ForeignKey and OneToOne\n- `prefetch_related('tags')`: a second query joined in Python, for many-to-many and reverse relations\n- `only()` / `values()` for fewer columns, `annotate(Count('comments'))` instead of counting per row\nDetect with django-debug-toolbar, and lock it in with `assertNumQueries` in tests. DRF serializers are a frequent hidden cause, so I optimise the queryset in the viewset.",
  "k": [
   "Lazy querysets",
   "select_related = JOIN",
   "prefetch_related = second query",
   "assertNumQueries"
  ],
  "f": [
   "How does Prefetch() with a filtered queryset work?"
  ],
  "s": []
 },
 {
  "t": "python",
  "d": "M",
  "q": "What is the GIL? When do you use threads, processes or asyncio?",
  "a": "The Global Interpreter Lock lets only one thread execute Python bytecode at a time in the standard build.\n- **I/O-bound:** threads or `asyncio` work, since the lock is released while waiting. asyncio scales to thousands of connections.\n- **CPU-bound:** `multiprocessing`, or native libraries like NumPy that release the lock.\nIn FastAPI: an `async def` endpoint must not call blocking code, or it freezes the loop; use a plain `def` endpoint (run in a thread pool) or an async driver. Python 3.13+ also offers a free-threaded build, officially supported from 3.14, though not the default.",
  "k": [
   "One thread runs bytecode",
   "I/O: threads/asyncio",
   "CPU: processes",
   "Don't block the event loop"
  ],
  "f": [
   "What happens if you call requests.get in async def?"
  ],
  "s": []
 },
 {
  "t": "python",
  "d": "E",
  "q": "Explain decorators and generators with a web example.",
  "a": "A **decorator** wraps a function to add behaviour:\n```python\ndef timed(fn):\n    @functools.wraps(fn)\n    def inner(*args, **kwargs):\n        start = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)\n        finally:\n            log.info(\"%s %.3fs\", fn.__name__, time.perf_counter() - start)\n    return inner\n```\n`@login_required` and `@app.get` are decorators.\nA **generator** uses `yield` to produce values lazily, holding its state between them. In a web app I use one with `StreamingResponse` to export a big report without loading it, and FastAPI dependencies `yield` a DB session and close it afterwards.",
  "k": [
   "Wraps a function",
   "functools.wraps",
   "yield is lazy",
   "Streaming and session cleanup"
  ],
  "f": [
   "Write a decorator that takes arguments."
  ],
  "s": []
 },
 {
  "t": "python",
  "d": "M",
  "q": "How do you connect a React frontend to a Django REST Framework backend?",
  "a": "**Backend:** serializers validate and shape data, viewsets plus routers expose endpoints, permissions control access, pagination on lists.\n**Connection:** in development React runs on another port, so either proxy `/api` through Vite or allow the origin with `django-cors-headers`. In production I prefer one domain: Nginx serves the React build and forwards `/api`, so there is no CORS at all.\n**Auth:** for a same-site browser app, Django sessions in an HttpOnly cookie with the CSRF token sent in `X-CSRFToken`. For mobile or cross-domain clients, short-lived JWTs with refresh.\n**Contract:** generate OpenAPI with drf-spectacular and a TypeScript client from it.",
  "k": [
   "Serializers and viewsets",
   "CORS or same-domain proxy",
   "Session + CSRF vs JWT",
   "OpenAPI client"
  ],
  "f": [
   "Serializer vs ModelSerializer?"
  ],
  "s": [
   "PAY"
  ]
 },
 {
  "t": "python",
  "d": "M",
  "q": "What does Pydantic do, and how do you structure a FastAPI project?",
  "a": "Pydantic turns type hints into **runtime validation and serialisation**. A bad body returns 422 with field-level errors before my code runs, and `response_model` stops internal fields leaking.\nStructure for more than a toy:\n- `routers/` HTTP only\n- `schemas/` Pydantic request and response models\n- `services/` business logic\n- `models/` SQLAlchemy tables, `alembic/` migrations\n- `core/` settings (`BaseSettings` from the environment), security\n- `tests/`\nSeparate `UserCreate`, `UserUpdate` and `UserOut` models, so a password hash can never reach a response.",
  "k": [
   "Runtime validation from types",
   "422 errors",
   "response_model",
   "Layers",
   "Separate in/out schemas"
  ],
  "f": [
   "Middleware vs dependency in FastAPI?"
  ],
  "s": []
 }
]);
