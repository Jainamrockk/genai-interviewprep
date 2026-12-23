window.LESSONS = [
 {
  "t": "html",
  "title": "HTML, CSS and Accessibility: What the Browser Does With Your Page",
  "minutes": 25,
  "intro": "Most full stack rounds spend five to ten minutes here, and it's where backend-leaning candidates lose easy marks. Interviewers check whether you know **why** a layout works, not only which class to add.",
  "sections": [
   {
    "h": "1. Structure first",
    "md": "Use the element that describes the meaning: `header`, `nav`, `main`, `section`, `button`, `label`. You get keyboard behaviour, screen-reader roles and SEO for free. ARIA is a patch for when no native element fits; it adds a description, never behaviour."
   },
   {
    "h": "2. The box model and the cascade",
    "md": "Every box is content + padding + border + margin. Set `box-sizing: border-box` so widths mean what you expect. When two rules clash, the browser checks importance and layers, then **specificity** (IDs, classes, elements), then source order. Keep selectors to a single class and you'll rarely fight it."
   },
   {
    "h": "3. Layout: flex, grid, position",
    "md": "- **Flexbox:** one direction. Navbars, toolbars, centring.\n- **Grid:** rows and columns. Pages and card galleries.\n- **Position:** absolute looks for the nearest positioned ancestor; sticky needs `top` and no scrolling ancestor in between.\n```css\n.page { display: grid; grid-template: auto 1fr auto / 240px 1fr; min-height: 100dvh; }\n.center { display: grid; place-items: center; }\n```"
   },
   {
    "h": "4. From HTML to pixels",
    "md": "HTML becomes the DOM, CSS becomes the CSSOM, together the render tree, then **layout → paint → composite**. Changing geometry repeats everything; changing `transform` or `opacity` only composites. That single fact answers most animation and jank questions."
   }
  ],
  "approach": [
   "Name the native element before mentioning ARIA",
   "For flex vs grid, say one dimension vs two, then give an example of each",
   "For any performance question, say which stage (layout, paint, composite) it triggers"
  ],
  "mistakes": [
   "Using a div with onClick instead of a button",
   "Fixing z-index with 9999 instead of understanding stacking contexts",
   "Removing focus outlines"
  ],
  "checklist": [
   "Box model and border-box",
   "Specificity counting",
   "Flex vs grid with examples",
   "Accessible modal requirements",
   "Critical rendering path"
  ]
 },
 {
  "t": "js",
  "title": "JavaScript Core: Scope, Closures and the Event Loop",
  "minutes": 40,
  "intro": "JavaScript fundamentals decide more full stack interviews than any framework. Reports from Infosys, TCS and Razorpay all list the same few ideas: scope, closures, `this`, prototypes and the event loop, often as \"what does this print?\".",
  "sections": [
   {
    "h": "1. Scope and closures",
    "md": "`let` and `const` live in blocks; `var` lives in functions. A function keeps access to the scope where it was **created**. That is a closure, and debounce, memoize, private variables and React hooks all rest on it.\n```js\nconst once = fn => { let done = false, r; return (...a) => done ? r : (done = true, r = fn(...a)); };\n```"
   },
   {
    "h": "2. this and prototypes",
    "md": "`this` is decided by the **call**: new, explicit (`call/bind`), method, plain. Arrow functions take it from outside. Objects delegate missing properties to their prototype; `class` is a cleaner way to write that."
   },
   {
    "h": "3. The event loop",
    "md": "One stack. When it's empty: take one macrotask, then empty the **whole** microtask queue, then maybe render. So promise callbacks always beat `setTimeout(0)`.\n```js\nsetTimeout(() => console.log('timer'));\n(async () => { console.log('a'); await null; console.log('b'); })();\nconsole.log('c');\n// a c b timer\n```"
   },
   {
    "h": "4. Async patterns",
    "md": "Independent calls → `Promise.all`. Need every result → `allSettled`. Limit parallel work with a small pool. Always handle errors, cancel what you no longer need with `AbortController`, and remember `fetch` doesn't reject on 404."
   },
   {
    "h": "5. Memory",
    "md": "Garbage collection frees what is **unreachable**. Leaks are forgotten references: listeners, timers, growing maps. Show you'd confirm with heap snapshots."
   }
  ],
  "approach": [
   "For output questions, say the order out loud: sync, microtasks, macrotasks",
   "Define a closure in one line, then show a real use",
   "Write utilities with this and arguments preserved"
  ],
  "mistakes": [
   "Saying let and const are not hoisted",
   "Awaiting independent calls one by one",
   "Using forEach with async callbacks",
   "Saying JavaScript is multi-threaded because of async"
  ],
  "checklist": [
   "Predict event loop output",
   "Write debounce and throttle",
   "Explain this in four rules",
   "Prototype chain",
   "Implement Promise.all"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "c",
     "label": "Your code (call stack)",
     "lane": "app"
    },
    {
     "id": "w",
     "label": "Web APIs / libuv",
     "lane": "edge"
    },
    {
     "id": "mi",
     "label": "Microtask queue",
     "lane": "data"
    },
    {
     "id": "ma",
     "label": "Macrotask queue",
     "lane": "data"
    },
    {
     "id": "l",
     "label": "Event loop",
     "lane": "app"
    },
    {
     "id": "r",
     "label": "Render",
     "lane": "user"
    }
   ],
   "edges": [
    {
     "from": "c",
     "to": "w",
     "label": "timer, fetch"
    },
    {
     "from": "w",
     "to": "ma",
     "label": "timer done"
    },
    {
     "from": "w",
     "to": "mi",
     "label": "promise settled"
    },
    {
     "from": "mi",
     "to": "l",
     "label": "drain all"
    },
    {
     "from": "ma",
     "to": "l",
     "label": "one at a time"
    },
    {
     "from": "l",
     "to": "r",
     "label": "if needed"
    },
    {
     "from": "l",
     "to": "c",
     "label": "run callback"
    }
   ]
  }
 },
 {
  "t": "ts",
  "title": "TypeScript for Full Stack Work",
  "minutes": 25,
  "intro": "Interviewers rarely want type puzzles. They want to see types used to prevent real bugs, at the boundary between frontend and backend above all.",
  "sections": [
   {
    "h": "1. The mental model",
    "md": "Types exist at build time only. They describe **shapes**, not classes: anything with the right properties fits. Because they vanish at run time, data from an API, form or file needs a real check."
   },
   {
    "h": "2. Unions and narrowing",
    "md": "Model states so impossible ones can't be written:\n```ts\ntype Req<T> = { status: 'loading' } | { status: 'ok'; data: T } | { status: 'error'; message: string };\n```\nAfter `if (r.status === 'ok')`, TypeScript knows `data` exists."
   },
   {
    "h": "3. Generics and utility types",
    "md": "A generic keeps the link between input and output. Derive types from one source: `Omit<User, 'passwordHash'>`, `Partial<User>`, `ReturnType<typeof load>`."
   },
   {
    "h": "4. Validate at the edge",
    "md": "Define a Zod schema, parse the response, and infer the type from it: `type User = z.infer<typeof UserSchema>`. One definition, checked both at build and at run time."
   }
  ],
  "approach": [
   "Give a bug the type system prevented in your project",
   "Prefer unknown over any and say why",
   "Mention runtime validation without being asked"
  ],
  "mistakes": [
   "Casting with as to silence errors",
   "Believing types validate API data",
   "Turning strict mode off"
  ],
  "checklist": [
   "interface vs type",
   "Discriminated unions",
   "Generics with constraints",
   "unknown vs any vs never",
   "Sharing types with the backend"
  ]
 },
 {
  "t": "react",
  "title": "React: Rendering, Hooks and State",
  "minutes": 45,
  "intro": "React is the most reported frontend topic in this app's sources. Learn one idea well, **UI is a function of state**, and most answers follow from it.",
  "sections": [
   {
    "h": "1. Render, reconcile, commit",
    "md": "A state change calls your component again. React compares the new tree with the old and applies the differences to the DOM. **Re-render doesn't mean DOM update.** A component re-renders when its state changes, its parent re-renders, or a context it reads changes."
   },
   {
    "h": "2. Keys and identity",
    "md": "React keeps state by position in the tree and by key. Stable keys keep the right state with the right row; changing a key deliberately resets a component."
   },
   {
    "h": "3. Effects",
    "md": "An effect synchronises with the world outside React. Before writing one, ask: can I compute this during render? Should it happen in the event handler? If not, write the effect, list every dependency, and return a cleanup."
   },
   {
    "h": "4. Where state should live",
    "md": "- One component → `useState`\n- A few nearby components → lift it up\n- Rarely changing app-wide → Context\n- Complex shared client state → Redux Toolkit or Zustand\n- From the server → TanStack Query\n- Shareable view state → the URL"
   },
   {
    "h": "5. Making it fast",
    "md": "Profile first. Then: move state down, virtualise lists, `memo` with stable props, split code. The React Compiler automates much of the memoization."
   },
   {
    "h": "6. Server Components",
    "md": "They run on the server, ship no JavaScript, and can read the database. Interactive leaves are marked `'use client'`."
   }
  ],
  "approach": [
   "Start answers with what triggers a re-render",
   "For state questions, classify the state before naming a library",
   "Tell one real optimisation story with before and after numbers"
  ],
  "mistakes": [
   "Storing derived data in state",
   "Using index as key for editable lists",
   "Wrapping everything in useMemo",
   "Ignoring race conditions in fetch effects"
  ],
  "checklist": [
   "Virtual DOM and Fiber",
   "useEffect cleanup and dependencies",
   "useMemo vs useCallback",
   "Error boundaries",
   "RSC vs SSR"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "e",
     "label": "Event / data arrives",
     "lane": "user"
    },
    {
     "id": "s",
     "label": "setState",
     "lane": "app"
    },
    {
     "id": "r",
     "label": "Render (new tree)",
     "lane": "app"
    },
    {
     "id": "d",
     "label": "Reconcile (diff)",
     "lane": "app"
    },
    {
     "id": "c",
     "label": "Commit to DOM",
     "lane": "edge"
    },
    {
     "id": "p",
     "label": "Browser paint",
     "lane": "user"
    },
    {
     "id": "f",
     "label": "Effects run",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "e",
     "to": "s",
     "label": "handler"
    },
    {
     "from": "s",
     "to": "r",
     "label": "schedule"
    },
    {
     "from": "r",
     "to": "d",
     "label": "compare by type + key"
    },
    {
     "from": "d",
     "to": "c",
     "label": "minimal changes"
    },
    {
     "from": "c",
     "to": "p",
     "label": "paint"
    },
    {
     "from": "p",
     "to": "f",
     "label": "useEffect"
    },
    {
     "from": "f",
     "to": "s",
     "label": "may set state"
    }
   ]
  }
 },
 {
  "t": "next",
  "title": "Next.js and Rendering Strategies",
  "minutes": 30,
  "intro": "Questions here are about judgement: which rendering strategy for which page, and what you'd do about stale data.",
  "sections": [
   {
    "h": "1. Four ways to make HTML",
    "md": "**CSR** in the browser, **SSR** per request, **SSG** at build, **ISR** refreshed in the background. Decide with three questions: does it need SEO, is it the same for everyone, how stale may it be?"
   },
   {
    "h": "2. The App Router",
    "md": "Folders are routes. `layout` persists, `loading` is a Suspense fallback, `error` is a boundary. Components run on the server unless marked `'use client'`. Push that marker down to the smallest interactive leaf."
   },
   {
    "h": "3. Data and mutations",
    "md": "Read with `await` in server components. Write with Server Actions, then `revalidateTag` or `revalidatePath`. Every action is a public endpoint: authenticate, authorise, validate."
   },
   {
    "h": "4. Caching",
    "md": "Defaults changed between versions 13–14, 15 and 16, so name your version. Never cache personalised output under a shared key."
   }
  ],
  "approach": [
   "Choose a strategy per page, not per app",
   "Say the version when you talk about caching",
   "Explain hydration mismatch with a date example"
  ],
  "mistakes": [
   "Putting use client at the top of the page",
   "Treating middleware as the only auth check",
   "Fetching in useEffect what the server could load"
  ],
  "checklist": [
   "CSR/SSR/SSG/ISR",
   "Hydration errors",
   "Server Action security",
   "Revalidation",
   "Core Web Vitals"
  ]
 },
 {
  "t": "angular",
  "title": "Angular Essentials",
  "minutes": 30,
  "intro": "Angular shows up mostly at services companies and enterprises: Cognizant, Capgemini and Deloitte reports all mention it, usually paired with Java or .NET.",
  "sections": [
   {
    "h": "1. The pieces",
    "md": "Components render, services hold logic, **dependency injection** connects them, the router maps URLs. Modern Angular uses standalone components instead of NgModules, and built-in control flow: `@if`, `@for`, `@defer`."
   },
   {
    "h": "2. Change detection",
    "md": "By default Angular checks the tree after async events. `OnPush` checks only on new input references, events or emissions. **Signals** track exactly what changed and allow apps without zone.js."
   },
   {
    "h": "3. RxJS",
    "md": "Learn four flattening operators by story: `switchMap` search box, `concatMap` ordered saves, `mergeMap` parallel, `exhaustMap` login button. Unsubscribe through the `async` pipe or `takeUntilDestroyed`."
   },
   {
    "h": "4. Routing and forms",
    "md": "Lazy-load features with `loadChildren`, put the `**` route last, protect with guards. Use reactive forms for anything serious."
   }
  ],
  "approach": [
   "Mention both the older and the modern way",
   "Explain OnPush through immutability",
   "Match each RxJS operator to a UI example"
  ],
  "mistakes": [
   "Subscribing inside subscribe",
   "Mutating inputs with OnPush",
   "Calling functions in templates"
  ],
  "checklist": [
   "Building blocks",
   "Lazy loading and wildcard",
   "OnPush and signals",
   "switchMap vs others",
   "Reactive forms"
  ]
 },
 {
  "t": "node",
  "title": "Node.js and Express",
  "minutes": 35,
  "intro": "The core question is always the same: how does one thread serve thousands of users, and when does that break?",
  "sections": [
   {
    "h": "1. The model",
    "md": "JavaScript runs on one thread. Network I/O is handed to the operating system; files and some crypto go to libuv's small thread pool. While waiting, Node serves others. **CPU-heavy code blocks everyone.**"
   },
   {
    "h": "2. Express in one picture",
    "md": "A request passes through middleware in order, reaches a handler, and errors jump to the four-argument error handler. Structure code as routes → controllers → services → repositories."
   },
   {
    "h": "3. Production habits",
    "md": "- Validate input with a schema\n- Use a connection pool and parameterised SQL\n- Set timeouts on every outbound call\n- Shut down gracefully on SIGTERM\n- Move slow work to a queue"
   },
   {
    "h": "4. Streams",
    "md": "Use them when data is bigger than you want in memory: exports, uploads, proxies. `pipeline` handles backpressure and errors."
   }
  ],
  "approach": [
   "Say I/O-bound vs CPU-bound in the first sentence",
   "When writing an endpoint, mention validation, status codes and error handling as you go",
   "For slowness questions, start from traces and event loop lag"
  ],
  "mistakes": [
   "Saying Node can't handle CPU work at all; use workers",
   "Using sync fs methods in a request",
   "Forgetting that Express 4 doesn't catch async errors"
  ],
  "checklist": [
   "Event loop phases",
   "Middleware order",
   "Streams and backpressure",
   "Graceful shutdown",
   "Queues and idempotency"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "u",
     "label": "Client",
     "lane": "user"
    },
    {
     "id": "m1",
     "label": "Logger + JSON parser",
     "lane": "edge"
    },
    {
     "id": "m2",
     "label": "Auth middleware",
     "lane": "edge"
    },
    {
     "id": "c",
     "label": "Controller",
     "lane": "app"
    },
    {
     "id": "s",
     "label": "Service (rules)",
     "lane": "app"
    },
    {
     "id": "r",
     "label": "Repository",
     "lane": "data"
    },
    {
     "id": "db",
     "label": "PostgreSQL",
     "lane": "data"
    },
    {
     "id": "er",
     "label": "Error handler",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "m1",
     "label": "request"
    },
    {
     "from": "m1",
     "to": "m2",
     "label": "next()"
    },
    {
     "from": "m2",
     "to": "c",
     "label": "req.user"
    },
    {
     "from": "c",
     "to": "s",
     "label": "validated input"
    },
    {
     "from": "s",
     "to": "r",
     "label": "query"
    },
    {
     "from": "r",
     "to": "db",
     "label": "SQL"
    },
    {
     "from": "c",
     "to": "er",
     "label": "next(err)"
    },
    {
     "from": "c",
     "to": "u",
     "label": "JSON"
    }
   ]
  }
 },
 {
  "t": "java",
  "title": "Java and Spring Boot",
  "minutes": 45,
  "intro": "The most common backend at Indian services firms. Expect core Java theory first (OOP, collections, exceptions, streams), then Spring.",
  "sections": [
   {
    "h": "1. OOP you can defend",
    "md": "Know overriding rules precisely: access may widen, return type may narrow, checked exceptions may only shrink, static methods are hidden. Say you prefer composition to inheritance and why."
   },
   {
    "h": "2. Collections and streams",
    "md": "`HashMap`: hash → bucket → `equals`; tree after 8; resize at 0.75. `ArrayList` for almost everything, `ConcurrentHashMap` for threads. Streams are lazy and single-use; practise `groupingBy`."
   },
   {
    "h": "3. Spring in three ideas",
    "md": "1. The **container** creates and injects beans.\n2. **Proxies** add behaviour such as transactions, which is why self-calls skip them.\n3. **Boot** configures beans based on what's on the classpath and backs off when you define your own."
   },
   {
    "h": "4. Data access",
    "md": "Repositories over JPA. Watch for **N+1**, keep associations lazy, fetch what a screen needs, return DTOs."
   },
   {
    "h": "5. Testing",
    "md": "Plain JUnit + Mockito for services, `@WebMvcTest` for controllers, Testcontainers for repositories."
   }
  ],
  "approach": [
   "Give a one-line definition, then a project example",
   "For Spring annotations, explain what the container does",
   "Write layered code even for small tasks"
  ],
  "mistakes": [
   "Field injection everywhere",
   "Expecting rollback on checked exceptions",
   "Exposing entities from controllers",
   "Catching Exception and ignoring it"
  ],
  "checklist": [
   "HashMap internals",
   "Overriding rules",
   "Auto-configuration",
   "@Transactional pitfalls",
   "N+1 fixes"
  ]
 },
 {
  "t": "python",
  "title": "Python Backends: FastAPI and Django",
  "minutes": 30,
  "intro": "If you come from AI or data work, this is your fastest route into full stack. Interviewers check framework knowledge plus a few language internals.",
  "sections": [
   {
    "h": "1. Pick the right framework",
    "md": "Django for complete products with an admin and ORM. FastAPI for typed async APIs. Flask for small services."
   },
   {
    "h": "2. FastAPI",
    "md": "Type hints drive validation, docs and injection. Put auth and DB sessions in `Depends`. Separate input and output models. Never call blocking code inside `async def`."
   },
   {
    "h": "3. Django",
    "md": "Request → middleware → URL → view → ORM → response, and back through middleware. QuerySets are lazy; `select_related` joins, `prefetch_related` runs a second query."
   },
   {
    "h": "4. Beyond the request",
    "md": "Celery or another worker for slow jobs; stream large files; `bulk_create` in batches."
   }
  ],
  "approach": [
   "Compare frameworks by what you'd have to build yourself",
   "Show Depends in code",
   "Bring up the N+1 problem yourself"
  ],
  "mistakes": [
   "requests.get inside async def",
   "Returning ORM objects with private fields",
   "Loading a whole CSV in memory"
  ],
  "checklist": [
   "Depends and auth",
   "Django request cycle",
   "select_related vs prefetch_related",
   "GIL and asyncio",
   "Large file processing"
  ]
 },
 {
  "t": "api",
  "title": "API Design and Networking",
  "minutes": 35,
  "intro": "APIs are where frontend and backend meet, so full stack interviewers push here to see both sides.",
  "sections": [
   {
    "h": "1. HTTP semantics",
    "md": "Methods carry promises: GET is safe, PUT and DELETE are idempotent, POST is neither. Status codes tell the client what to do next: 401 log in, 403 stop, 409 resolve, 429 slow down, 503 retry later."
   },
   {
    "h": "2. Contracts",
    "md": "Consistent errors, pagination, additive evolution, and an OpenAPI spec that generates clients. Use cursors for feeds and offsets for small admin tables."
   },
   {
    "h": "3. Reliability",
    "md": "Networks fail after the work is done. An **idempotency key** makes retries safe. Add timeouts, backoff with jitter, and rate limits."
   },
   {
    "h": "4. Real time",
    "md": "Polling for rare updates, **SSE** for server-to-client streams, **WebSocket** for two-way. Plan for reconnects and missed messages."
   },
   {
    "h": "5. CORS",
    "md": "A browser rule, relaxed by server headers. It protects users' data in browsers; it doesn't protect your API."
   }
  ],
  "approach": [
   "Design the endpoint, then cover errors, auth, pagination and idempotency",
   "Explain CORS by saying who enforces it",
   "Choose REST/GraphQL/gRPC by client needs"
  ],
  "mistakes": [
   "200 with an error in the body",
   "Verbs in URLs",
   "Using * with credentials",
   "Retrying POST blindly"
  ],
  "checklist": [
   "Idempotency",
   "Cursor pagination",
   "SSE vs WebSocket",
   "Preflight",
   "URL-to-page journey"
  ]
 },
 {
  "t": "sql",
  "title": "SQL and Relational Databases",
  "minutes": 40,
  "intro": "You'll be asked to write a query, explain an index, and reason about a transaction. Practise writing by hand.",
  "sections": [
   {
    "h": "1. Queries",
    "md": "Think in order: FROM and JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That explains why a SELECT alias can't be used in WHERE."
   },
   {
    "h": "2. Window functions",
    "md": "They rank and total without collapsing rows. `DENSE_RANK` for \"Nth highest\", `ROW_NUMBER` with `PARTITION BY` for \"latest per user\", `SUM() OVER (ORDER BY ...)` for running totals."
   },
   {
    "h": "3. Indexes",
    "md": "A sorted B-tree. Composite indexes work left to right: equality first, then range. Wrapping a column in a function disables its index. Prove it with `EXPLAIN ANALYZE`."
   },
   {
    "h": "4. Transactions",
    "md": "Use `SELECT ... FOR UPDATE` or an atomic conditional update for stock and balances. Lock rows in a fixed order. Know that read committed still allows lost updates in read-then-write code.\n```sql\nUPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0; -- 0 rows = sold out\n```"
   }
  ],
  "approach": [
   "State table assumptions before writing",
   "Check NULLs, ties and duplicates aloud",
   "For slow queries, say EXPLAIN before index"
  ],
  "mistakes": [
   "Filtering the right table of a LEFT JOIN in WHERE",
   "Indexing every column",
   "NOT IN with NULLs"
  ],
  "checklist": [
   "Joins and anti-join",
   "Nth highest",
   "Composite index order",
   "ACID and locking",
   "Zero-downtime migration"
  ]
 },
 {
  "t": "nosql",
  "title": "MongoDB, Redis and Data at Scale",
  "minutes": 30,
  "intro": "The question behind every question: which store fits this **access pattern**, and what do you give up?",
  "sections": [
   {
    "h": "1. Documents",
    "md": "Embed what you read together and what stays small; reference what's shared or grows. The 16MB limit is a hint: unbounded arrays are a design error."
   },
   {
    "h": "2. Aggregation and indexes",
    "md": "`$match` early, `$group`, `$sort`. Order index fields Equality → Sort → Range."
   },
   {
    "h": "3. Redis",
    "md": "Cache-aside with a TTL and jitter; delete on write. Beyond caching: rate limits, leaderboards, sessions, queues. Assume it can be lost."
   },
   {
    "h": "4. Scaling",
    "md": "Replicate to read more, shard to write more. A shard key should be varied, evenly used and in your queries. Under a network partition choose consistency or availability per operation."
   }
  ],
  "approach": [
   "List the queries before the schema",
   "Mention what happens on a cache miss and when Redis is down",
   "Explain CAP with a product example"
  ],
  "mistakes": [
   "Modelling MongoDB like SQL with $lookup everywhere",
   "Caching without a TTL",
   "Saying MongoDB has no transactions"
  ],
  "checklist": [
   "Embed vs reference",
   "ESR rule",
   "Cache-aside and stampede",
   "Shard key",
   "CAP"
  ]
 },
 {
  "t": "auth",
  "title": "Authentication and Web Security",
  "minutes": 40,
  "intro": "Security answers separate seniors from juniors. For each attack know three things: how it works, the main defence, the backup defence.",
  "sections": [
   {
    "h": "1. Identity",
    "md": "Hash passwords with Argon2 or bcrypt. For one web app, a session cookie (`HttpOnly; Secure; SameSite=Lax`) is simple and revocable. For many services or mobile, short-lived access tokens with rotating refresh tokens."
   },
   {
    "h": "2. Permission",
    "md": "Check on the server, on every request, for **this object**. The most common hole is changing an id in the URL."
   },
   {
    "h": "3. The three attacks to know cold",
    "md": "- **XSS:** attacker's script in your page → escape output, CSP\n- **CSRF:** another site uses your cookie → SameSite, token\n- **SQL injection:** input becomes code → parameters"
   },
   {
    "h": "4. OAuth and OIDC",
    "md": "OAuth gives access, OIDC gives identity. Authorization code + PKCE; exchange on the backend."
   }
  ],
  "approach": [
   "Attack → defence → backup defence",
   "Say where the token is stored and why",
   "Bring up object-level checks unprompted"
  ],
  "mistakes": [
   "Saying JWTs are encrypted",
   "Hiding a button as authorisation",
   "Thinking CORS stops CSRF",
   "Secrets in frontend variables"
  ],
  "checklist": [
   "JWT vs session",
   "Refresh rotation",
   "XSS vs CSRF",
   "IDOR",
   "PKCE"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "b",
     "label": "Browser",
     "lane": "user"
    },
    {
     "id": "a",
     "label": "App backend",
     "lane": "app"
    },
    {
     "id": "p",
     "label": "Identity provider",
     "lane": "edge"
    },
    {
     "id": "d",
     "label": "User + session store",
     "lane": "data"
    }
   ],
   "edges": [
    {
     "from": "b",
     "to": "a",
     "label": "click login"
    },
    {
     "from": "a",
     "to": "p",
     "label": "redirect + code_challenge"
    },
    {
     "from": "p",
     "to": "a",
     "label": "one-time code"
    },
    {
     "from": "a",
     "to": "p",
     "label": "code + code_verifier"
    },
    {
     "from": "a",
     "to": "d",
     "label": "create session"
    },
    {
     "from": "a",
     "to": "b",
     "label": "HttpOnly cookie"
    }
   ]
  }
 },
 {
  "t": "testing",
  "title": "Testing Across the Stack",
  "minutes": 25,
  "intro": "Interviewers ask \"how do you test?\" to learn whether you've maintained software, not only written it.",
  "sections": [
   {
    "h": "1. Choose the level",
    "md": "Unit for logic, integration for connections, e2e for a few critical journeys. Ask of each test: what bug would it catch, and what does it cost to maintain?"
   },
   {
    "h": "2. Frontend",
    "md": "Testing Library: find by role and label, act like a user, assert what's visible. Mock the network with MSW, not your own functions."
   },
   {
    "h": "3. Backend",
    "md": "Call the API over HTTP against a real test database. Always include the **\"wrong user\"** case."
   },
   {
    "h": "4. Keep it trustworthy",
    "md": "No sleeps, isolated data, controlled time. Fix or remove flaky tests fast."
   }
  ],
  "approach": [
   "List cases aloud before coding: happy, invalid, error, edge",
   "Say what you mock and why",
   "For bugs: failing test first"
  ],
  "mistakes": [
   "Testing internal state",
   "Chasing 100% coverage",
   "Snapshots nobody reads"
  ],
  "checklist": [
   "Pyramid",
   "Form test in Testing Library",
   "Mock vs stub vs spy",
   "API authorisation tests",
   "Flaky test fixes"
  ]
 },
 {
  "t": "perf",
  "title": "Web Performance",
  "minutes": 30,
  "intro": "Every optimisation answer has the same skeleton: **measure → find the biggest part → fix → verify → prevent**.",
  "sections": [
   {
    "h": "1. What to measure",
    "md": "LCP (loading), INP (responsiveness), CLS (stability) at the 75th percentile of real users. On the server: p95 and p99 latency."
   },
   {
    "h": "2. Loading",
    "md": "Less JavaScript, right-sized images, no request chains, CDN near the user. Hashed files cached for a year; HTML revalidated."
   },
   {
    "h": "3. Interaction",
    "md": "Tasks over 50ms block input. Split them, defer the non-urgent, move heavy work to a worker, virtualise lists."
   },
   {
    "h": "4. Backend",
    "md": "Usually the database. Fix N+1, add the right index, cache hot reads, queue slow work."
   }
  ],
  "approach": [
   "Ask which metric is bad and for whom",
   "Start with the biggest contributor",
   "End with a number and a budget in CI"
  ],
  "mistakes": [
   "Optimising before measuring",
   "Trusting only Lighthouse on a laptop",
   "Lazy-loading the hero image"
  ],
  "checklist": [
   "Web vitals thresholds",
   "Bundler concepts",
   "Cache-Control and ETag",
   "Virtualisation",
   "A real optimisation story"
  ]
 },
 {
  "t": "devops",
  "title": "Docker, CI/CD and Cloud",
  "minutes": 35,
  "intro": "You don't need to be a platform engineer. You need to explain how your code reaches users and what you do when it breaks.",
  "sections": [
   {
    "h": "1. Containers",
    "md": "Image = template, container = running copy. Order layers from rarely to often changing, use multi-stage builds, run as non-root."
   },
   {
    "h": "2. Pipeline",
    "md": "Pull request: lint, types, tests, preview. Merge: build once, deploy to staging, promote the same artifact, watch, roll back if needed."
   },
   {
    "h": "3. Release safely",
    "md": "Rolling, blue-green or canary, plus feature flags. Two versions always overlap, so database changes must be backward compatible."
   },
   {
    "h": "4. Operate",
    "md": "Golden signals, structured logs with request ids, tracing. In an incident: **mitigate first, investigate second**."
   }
  ],
  "approach": [
   "Describe your own project's path from commit to production",
   "Always include rollback",
   "For incidents: impact, mitigate, communicate, learn"
  ],
  "mistakes": [
   "Rebuilding per environment",
   "Liveness probes that check the database",
   "Long-lived cloud keys in CI"
  ],
  "checklist": [
   "Dockerfile",
   "CI/CD stages",
   "Deployment strategies",
   "Kubernetes basics",
   "Incident steps"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "d",
     "label": "Developer push",
     "lane": "user"
    },
    {
     "id": "ci",
     "label": "CI: lint, test, build",
     "lane": "ops"
    },
    {
     "id": "reg",
     "label": "Image registry",
     "lane": "data"
    },
    {
     "id": "st",
     "label": "Staging",
     "lane": "app"
    },
    {
     "id": "pr",
     "label": "Production",
     "lane": "app"
    },
    {
     "id": "mon",
     "label": "Monitoring",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "d",
     "to": "ci",
     "label": "pull request"
    },
    {
     "from": "ci",
     "to": "reg",
     "label": "one artifact"
    },
    {
     "from": "reg",
     "to": "st",
     "label": "deploy"
    },
    {
     "from": "st",
     "to": "pr",
     "label": "promote same image"
    },
    {
     "from": "pr",
     "to": "mon",
     "label": "metrics"
    },
    {
     "from": "mon",
     "to": "pr",
     "label": "rollback"
    }
   ]
  }
 },
 {
  "t": "arch",
  "title": "Architecture and Microservices",
  "minutes": 45,
  "intro": "Beyond two years' experience this becomes the deciding round. What's judged is trade-offs, not the number of boxes.",
  "sections": [
   {
    "h": "1. Start simple",
    "md": "A modular monolith suits most products. Split for a reason you can name: team independence or very different scaling."
   },
   {
    "h": "2. Talking between services",
    "md": "Sync when the user waits for the answer; events for consequences. For every arrow, say what happens when it fails: timeout, retry, circuit breaker, fallback."
   },
   {
    "h": "3. Data across services",
    "md": "Each service owns its data. Use a **saga** with compensations and an **outbox** to publish reliably. Make consumers idempotent."
   },
   {
    "h": "4. Scaling path",
    "md": "Stateless app → CDN and cache → replicas → queues → partitioning. Name the bottleneck before each step."
   },
   {
    "h": "5. Your own project",
    "md": "Be able to draw it in two minutes and defend each box, including one thing you'd change."
   }
  ],
  "approach": [
   "Requirements before boxes",
   "State the trade-off with each choice",
   "Volunteer one failure mode and its handling"
  ],
  "mistakes": [
   "Microservices by default",
   "Shared database between services",
   "Kafka because it sounds good"
  ],
  "checklist": [
   "Monolith split plan",
   "Circuit breaker states",
   "Saga and outbox",
   "SOLID with examples",
   "Your project's diagram"
  ],
  "diagram": {
   "title": "How it fits together",
   "nodes": [
    {
     "id": "u",
     "label": "Web + mobile",
     "lane": "user"
    },
    {
     "id": "g",
     "label": "API gateway",
     "lane": "edge"
    },
    {
     "id": "o",
     "label": "Order service",
     "lane": "app"
    },
    {
     "id": "p",
     "label": "Payment service",
     "lane": "app"
    },
    {
     "id": "od",
     "label": "Order DB + outbox",
     "lane": "data"
    },
    {
     "id": "k",
     "label": "Event bus (Kafka)",
     "lane": "data"
    },
    {
     "id": "n",
     "label": "Notification service",
     "lane": "app"
    },
    {
     "id": "i",
     "label": "Inventory service",
     "lane": "app"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "g",
     "label": "HTTPS"
    },
    {
     "from": "g",
     "to": "o",
     "label": "route + auth"
    },
    {
     "from": "o",
     "to": "p",
     "label": "sync, circuit breaker"
    },
    {
     "from": "o",
     "to": "od",
     "label": "one transaction"
    },
    {
     "from": "od",
     "to": "k",
     "label": "relay events"
    },
    {
     "from": "k",
     "to": "n",
     "label": "OrderPlaced"
    },
    {
     "from": "k",
     "to": "i",
     "label": "OrderPlaced"
    }
   ]
  }
 },
 {
  "t": "machine",
  "title": "Machine Coding Rounds",
  "minutes": 40,
  "intro": "Razorpay, Swiggy, Atlassian and Amazon reports all describe building a small UI in 45 to 90 minutes. The skill is delivering something complete.",
  "sections": [
   {
    "h": "1. The plan",
    "md": "- **0–5 min:** clarify features, agree what's out of scope\n- **5–10:** component tree and state shape, said aloud\n- **10–40:** core feature working end to end\n- **40–55:** edge cases, keyboard, errors\n- **Last 5:** demo, trade-offs, next steps"
   },
   {
    "h": "2. Patterns that repeat",
    "md": "Config-driven rendering (form, tabs), debounced search with cancellation, pagination, nested comments, drag and drop, timers, undo with a history stack."
   },
   {
    "h": "3. What's scored",
    "md": "Working features first, then readable structure, state design, handling of odd input, accessibility, and how you talk."
   },
   {
    "h": "4. Practise list",
    "md": "Dynamic form, tabs, typeahead, pagination, star rating, OTP input, file explorer, kanban board, toast system, infinite scroll."
   }
  ],
  "approach": [
   "Get a thin version running early",
   "Derive, don't duplicate, state",
   "Narrate trade-offs as you type"
  ],
  "mistakes": [
   "Styling before features work",
   "Building a framework",
   "Silence for ten minutes"
  ],
  "checklist": [
   "Dynamic form",
   "Tabs with keyboard",
   "Typeahead with abort",
   "Event emitter",
   "Promise.all"
  ]
 },
 {
  "t": "dsa",
  "title": "DSA for Full Stack Roles",
  "minutes": 40,
  "intro": "Services companies ask easy array and string problems; product companies go to medium. Patterns matter more than the count of problems solved.",
  "sections": [
   {
    "h": "1. A routine for every problem",
    "md": "Restate → example → brute force and its cost → better idea → code → test with edge cases → complexity."
   },
   {
    "h": "2. Patterns by signal",
    "md": "- \"Pair / seen before\" → hash map\n- \"Longest substring\" → sliding window\n- \"Sorted array\" → two pointers or binary search\n- \"Matching brackets, next greater\" → stack\n- \"Shortest steps\" → BFS\n- \"All combinations\" → backtracking\n- \"Best / count of ways with overlap\" → dynamic programming\n- \"Top K\" → heap"
   },
   {
    "h": "3. A lean plan",
    "md": "Forty to sixty problems across those patterns, each solved twice, some days apart. Ten SQL problems too."
   }
  ],
  "approach": [
   "Talk before you type",
   "Say the brute force first",
   "Test with empty, one element and duplicates"
  ],
  "mistakes": [
   "Jumping into code",
   "Memorising solutions",
   "Forgetting complexity"
  ],
  "checklist": [
   "Hash map, two pointers, window",
   "Stack problems",
   "BFS and DFS",
   "One DP explained clearly",
   "Big O of your own code"
  ]
 },
 {
  "t": "behavioral",
  "title": "Behavioral and HR Rounds",
  "minutes": 25,
  "intro": "Often the last round, and it does reject people. Prepare stories, not speeches.",
  "sections": [
   {
    "h": "1. Five stories cover most questions",
    "md": "Hardest bug, disagreement, failure, delivered under pressure, improvement nobody asked for. Write each in STAR with a number."
   },
   {
    "h": "2. The usual set",
    "md": "Tell me about yourself; why us; why leaving; strengths and weaknesses; five-year plan. Prepare points, not scripts."
   },
   {
    "h": "3. Salary and notice",
    "md": "Know the market range and your notice period. Ask for their band first; if pressed, give a range you'd be happy with. Never lie about your current pay or offers."
   },
   {
    "h": "4. Your questions",
    "md": "Two thoughtful ones show more than another answer from you."
   }
  ],
  "approach": [
   "60 to 120 seconds per story",
   "Say \"I\" for your actions",
   "End with what changed afterwards"
  ],
  "mistakes": [
   "Criticising a former employer",
   "\"We\" throughout",
   "No questions at the end"
  ],
  "checklist": [
   "90-second intro",
   "Five STAR stories",
   "Why this company",
   "A real weakness",
   "Questions to ask"
  ]
 }
];
