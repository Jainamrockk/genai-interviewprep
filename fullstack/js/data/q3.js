window.QB = window.QB || []; window.QB.push(...[
 {
  "t": "api",
  "d": "E",
  "q": "What makes an API RESTful? Explain HTTP methods, status codes and idempotency.",
  "a": "REST models **resources** as URLs and uses HTTP's own semantics; each request is **stateless**.\n- `GET /orders/42` read, safe and idempotent\n- `POST /orders` create, **not** idempotent\n- `PUT /orders/42` replace, idempotent\n- `PATCH /orders/42` partial update\n- `DELETE /orders/42` idempotent\n**Idempotent** means repeating it leaves the same state, so clients can retry safely.\nStatus codes: 200, 201 (with `Location`), 204, 400 bad input, 401 not logged in, 403 not allowed, 404, 409 conflict, 422 validation, 429 rate limited, 500, 503.\nUse nouns, plural names, and one consistent error format.",
  "k": [
   "Resources and statelessness",
   "Method semantics",
   "Idempotency",
   "Correct codes",
   "401 vs 403"
  ],
  "f": [
   "PUT vs PATCH?",
   "Is DELETE idempotent if the second call gives 404?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "api",
  "d": "M",
  "q": "REST vs GraphQL vs gRPC: when do you choose each?",
  "a": "- **REST:** simple, cacheable by HTTP and CDNs, universal. Default for public APIs and CRUD.\n- **GraphQL:** the client asks for exactly the fields it needs in one round trip. Good when many different screens or clients share a graph of data. Costs: caching, N+1 in resolvers (fix with DataLoader), query depth and cost limits.\n- **gRPC:** binary Protobuf over HTTP/2, typed contracts, streaming. Best between internal services; browsers need gRPC-Web.\nTypical mix: gRPC or events inside, REST or a GraphQL BFF at the edge.",
  "k": [
   "REST caching and simplicity",
   "GraphQL exact fields, N+1",
   "gRPC internal and fast",
   "Mix them"
  ],
  "f": [
   "How do you secure a GraphQL endpoint?"
  ],
  "s": []
 },
 {
  "t": "api",
  "d": "M",
  "q": "How do you design pagination? Offset vs cursor.",
  "a": "**Offset:** `?page=5&limit=20` → `LIMIT 20 OFFSET 80`. Simple, lets users jump to a page. But deep offsets are slow, because the DB reads and discards the rows, and inserts cause duplicates or skipped items.\n**Cursor (keyset):**\n```sql\nSELECT * FROM posts\nWHERE (created_at, id) < ($1, $2)\nORDER BY created_at DESC, id DESC LIMIT 21;\n```\nConstant speed with an index, stable while data changes, but no jumping to page 50. Return an opaque `nextCursor`; fetching one extra row tells you if there's more.\nFeeds and infinite scroll → cursor. Admin tables → offset is fine.",
  "k": [
   "LIMIT/OFFSET cost",
   "Keyset with index",
   "Tie-breaker id",
   "Choose by use case"
  ],
  "f": [
   "Why include id in the cursor?"
  ],
  "s": []
 },
 {
  "t": "api",
  "d": "M",
  "q": "How do you prevent double submission, such as charging a user twice?",
  "a": "The client may retry after a timeout without knowing whether the first request worked. So:\n1. The client generates an **idempotency key** per intent (UUID) and sends it as a header.\n2. The server inserts the key under a **unique constraint** together with the user and a request hash.\n3. New key → process and store the response. Existing and completed → return the stored response. Existing and still running → 409 or wait.\n4. Pass the same key to the payment provider.\nDisabling the button in the UI helps the experience but is not a guarantee. Expire keys after about 24 hours.",
  "k": [
   "Idempotency key",
   "Unique constraint",
   "Replay stored response",
   "UI disabling isn't enough"
  ],
  "f": [
   "What if the server crashes after charging but before saving?"
  ],
  "s": []
 },
 {
  "t": "api",
  "d": "M",
  "q": "WebSockets vs Server-Sent Events vs polling?",
  "a": "- **Short polling:** ask every few seconds. Simple, wasteful; fine for low-frequency job status.\n- **Long polling:** server holds the request until there's data.\n- **SSE:** one-way server → client over plain HTTP, auto-reconnect with `Last-Event-ID`. Great for notifications, live prices, token streaming.\n- **WebSocket:** full duplex. Chat, collaboration, games.\nScaling WebSockets: connections are stateful, so instances share messages through Redis pub/sub or a broker; add heartbeats, reconnect with backoff and jitter, and **resync missed messages** by last seen id. For a component with very fast updates, buffer messages and render once per animation frame.",
  "k": [
   "One-way vs two-way",
   "SSE reconnects",
   "Pub/sub across instances",
   "Resync",
   "Batch renders"
  ],
  "f": [
   "How do you authenticate a WebSocket?"
  ],
  "s": [
   "AMZN"
  ]
 },
 {
  "t": "api",
  "d": "M",
  "q": "What is CORS and why does it happen? How do you fix a CORS error?",
  "a": "The browser's **same-origin policy** stops JavaScript from reading responses from another origin (scheme + host + port). CORS is how a **server opts in** through headers.\nFor non-simple requests (custom headers, JSON content type, PUT/DELETE) the browser first sends an `OPTIONS` **preflight** and expects `Access-Control-Allow-Origin`, `-Methods` and `-Headers`.\nFix on the **server**: allow the specific origins. With cookies you need `credentials: 'include'`, `Allow-Credentials: true`, and an exact origin, since `*` isn't allowed.\nPoints people miss: Postman works because CORS is enforced only by browsers, and CORS **is not a protection for your API**. In development a proxy avoids it.",
  "k": [
   "Same-origin policy",
   "Server headers opt in",
   "Preflight",
   "Credentials need exact origin",
   "Browser-only"
  ],
  "f": [
   "Why does the request reach my server though the browser shows a CORS error?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "api",
  "d": "M",
  "q": "How do you version an API and avoid breaking clients?",
  "a": "First, avoid needing a version: make **additive** changes (new optional fields), and have clients ignore unknown fields.\nFor real breaking changes: URL versioning (`/v2/orders`) is most visible and easy to route; header versioning keeps URLs clean but is harder to test.\nRemoval process: announce, add `Deprecation` and `Sunset` headers, measure who still calls it, then remove.\nIn CI I run an OpenAPI diff or contract tests (Pact) to catch accidental breaks. Mobile apps matter most, since old versions live on phones for years.",
  "k": [
   "Additive changes first",
   "URL vs header",
   "Deprecate and measure",
   "Contract tests"
  ],
  "f": [
   "Is renaming a field breaking? Adding an enum value?"
  ],
  "s": []
 },
 {
  "t": "api",
  "d": "E",
  "q": "What happens when you type a URL and press Enter?",
  "a": "1. Browser checks HSTS and its cache.\n2. **DNS** resolves the name: browser → OS → resolver → root, TLD, authoritative.\n3. **TCP** handshake, then **TLS** (HTTP/3 uses QUIC and combines them).\n4. HTTP request goes to a CDN or load balancer; a cache hit returns at once.\n5. The app server authenticates, runs logic, queries cache or DB, and responds.\n6. The browser parses HTML, fetches CSS and JS, builds DOM + CSSOM, lays out, paints, then hydrates the app.\nI give this 60-second version and then ask which layer they'd like to go deeper into.",
  "k": [
   "DNS",
   "TCP and TLS",
   "CDN / load balancer",
   "Server and DB",
   "Rendering"
  ],
  "f": [
   "What changed in HTTP/2 and HTTP/3?"
  ],
  "s": []
 },
 {
  "t": "api",
  "d": "M",
  "q": "Explain everything that happens after a user logs in to a web app.",
  "a": "1. Form posts credentials over HTTPS; the server rate-limits, finds the user, and verifies the password against an **Argon2/bcrypt** hash.\n2. MFA if enabled.\n3. The server creates a session (random id in Redis) or issues tokens, and sets `Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax`. It regenerates the session id to prevent **fixation**.\n4. The browser is redirected and sends the cookie on each request.\n5. Middleware loads the session, attaches the user, and each endpoint checks **authorisation**.\n6. The frontend fetches `/me`, stores it as server state, and renders by role. Hiding a button is UX; the server enforces.\n7. Later: sliding expiry, refresh, logout deletes the server session, \"log out everywhere\", audit log.",
  "k": [
   "Hash verification",
   "Session or token",
   "Cookie flags",
   "Authorise per request",
   "Logout and expiry"
  ],
  "f": [
   "What changes with \"Sign in with Google\"?"
  ],
  "s": [
   "ATL_DEV"
  ]
 },
 {
  "t": "sql",
  "d": "E",
  "q": "Explain the types of SQL joins.",
  "a": "- **INNER JOIN:** only rows matching on both sides\n- **LEFT JOIN:** all left rows, NULLs where the right has none\n- **RIGHT JOIN:** the mirror\n- **FULL OUTER JOIN:** everything from both\n- **CROSS JOIN:** every combination\n- **Self join:** a table with itself (employee → manager)\nCustomers with no orders:\n```sql\nSELECT c.* FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;\n```\nTrap: a condition on the right table in `WHERE` turns a LEFT JOIN into an INNER JOIN; put it in `ON`.",
  "k": [
   "Inner vs left",
   "NULLs for no match",
   "Anti-join pattern",
   "WHERE vs ON trap"
  ],
  "f": [
   "WHERE vs HAVING?",
   "UNION vs UNION ALL?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "Write a query for the second (or Nth) highest salary.",
  "a": "```sql\nSELECT name, salary FROM (\n  SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r\n  FROM employees\n) t WHERE r = 2;\n```\n- `ROW_NUMBER`: 1,2,3,4 (unique, ties broken arbitrarily)\n- `RANK`: 1,1,3 (gap)\n- `DENSE_RANK`: 1,1,2 (no gap), the right one for \"second highest value\"\nPer department, add `PARTITION BY department_id`. Without window functions:\n```sql\nSELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);\n```",
  "k": [
   "DENSE_RANK",
   "Difference of three ranks",
   "PARTITION BY",
   "Ties"
  ],
  "f": [
   "Top 3 earners per department?",
   "Running total?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "What is an index, how does it work, and when does it hurt?",
  "a": "An index is a separate sorted structure, usually a **B-tree**, that finds rows in O(log n) instead of scanning the table.\n- Index columns used in `WHERE`, `JOIN` and `ORDER BY`.\n- **Composite (a, b, c)** follows the **leftmost prefix**: helps `a` and `a,b`, not `b` alone. Equality columns first, then range.\n- A **covering** index answers the query without visiting the table.\nCosts: each write updates every index, plus disk and memory.\nNot used when: a function wraps the column (`LOWER(email)`, needs an expression index), a leading wildcard `LIKE '%x'`, low selectivity, or a type mismatch.\nI check with `EXPLAIN ANALYZE`, not by guessing.",
  "k": [
   "B-tree",
   "Leftmost prefix",
   "Slows writes",
   "When it's ignored",
   "EXPLAIN ANALYZE"
  ],
  "f": [
   "Clustered vs non-clustered?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "A query is slow. How do you optimise it?",
  "a": "1. Find it: slow query log or `pg_stat_statements`, by **total** time, not only the slowest single run.\n2. `EXPLAIN (ANALYZE, BUFFERS)`: look for sequential scans on large tables, estimates far from actual rows, big sorts, nested loops over many rows.\n3. Fix, cheapest first:\n- Add or adjust an index\n- Select only needed columns; add a limit\n- Rewrite: keyset pagination, remove N+1, `EXISTS` instead of joining and `DISTINCT`\n- `ANALYZE` to refresh statistics\n- Precompute: materialised view or summary table\n- Cache; then replicas or partitioning\n4. Measure again on production-like data. An index chosen on 100 rows proves nothing.",
  "k": [
   "Find by total time",
   "Read the plan",
   "Index and rewrite",
   "Precompute/cache last",
   "Verify"
  ],
  "f": [
   "The plan is right but it's still slow under load. Why?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "What are ACID properties, transactions and locking? Show a safe money transfer.",
  "a": "**Atomicity** all or nothing, **Consistency** constraints hold, **Isolation** concurrent transactions don't corrupt each other, **Durability** committed data survives a crash.\n```sql\nBEGIN;\nSELECT id, balance FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;\nUPDATE accounts SET balance = balance - 500 WHERE id = 1 AND balance >= 500;\n-- app checks 1 row was updated, else ROLLBACK\nUPDATE accounts SET balance = balance + 500 WHERE id = 2;\nCOMMIT;\n```\n`FOR UPDATE` is a **pessimistic** row lock; locking in a fixed order prevents **deadlocks**.\n**Optimistic** locking uses a version column: `UPDATE ... WHERE id = 1 AND version = 7`; zero rows means someone else won, so retry. Use optimistic when conflicts are rare.",
  "k": [
   "ACID",
   "FOR UPDATE",
   "Fixed lock order",
   "Optimistic version",
   "Check affected rows"
  ],
  "f": [
   "What does the DB do on a deadlock?"
  ],
  "s": [
   "INFY_ND"
  ]
 },
 {
  "t": "sql",
  "d": "H",
  "q": "Explain isolation levels and the anomalies they prevent.",
  "a": "- **Read uncommitted:** allows dirty reads\n- **Read committed** (PostgreSQL default): no dirty reads; the same query can return different rows within one transaction\n- **Repeatable read** (MySQL InnoDB default): a stable snapshot; phantoms are possible by the standard, though PostgreSQL's version prevents them\n- **Serializable:** as if one at a time; may abort with a serialisation error, so the app must retry\nClassic bug below serializable is **write skew**: two doctors each see the other on call and both go off duty. Fix with serializable, or by locking the rows you based the decision on.\nI stay at read committed and use explicit locks or constraints for critical paths.",
  "k": [
   "Dirty, non-repeatable, phantom",
   "DB defaults",
   "Write skew",
   "Retry on serializable"
  ],
  "f": [
   "How does MVCC let readers not block writers?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "What is normalisation, and when would you denormalise?",
  "a": "Normalisation removes duplicated facts so there's one place to update.\n- **1NF:** atomic values, no repeating groups\n- **2NF:** no dependence on part of a composite key\n- **3NF:** non-key columns depend only on the key\nExample: don't store `customer_city` in every order; reference the customer.\n**Denormalise** on purpose for read-heavy paths: a `comment_count` column, a reporting table, or a JSON snapshot. Note that copying the **price onto the order line** isn't denormalisation: it's a historical fact at purchase time.\nRule: start at 3NF, denormalise after measuring, and decide how the copy stays correct.",
  "k": [
   "One fact, one place",
   "1NF–3NF",
   "Denormalise for reads",
   "Keep copies in sync"
  ],
  "f": [
   "Design tables for an e-commerce order."
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "H",
  "q": "How do you change a schema with zero downtime?",
  "a": "During a rolling deploy, old and new code run together, so the schema must work with both. Use **expand → migrate → contract**. Renaming a column:\n1. Add the new nullable column.\n2. Deploy code that writes both and reads the old.\n3. **Backfill** in small batches.\n4. Deploy code that reads the new.\n5. Stop writing the old, then drop it in a later release.\nIn PostgreSQL: `CREATE INDEX CONCURRENTLY`, add constraints as `NOT VALID` then validate, set `lock_timeout` so a migration doesn't queue behind a long query and block everyone. Always test on a production-size copy.",
  "k": [
   "Expand, migrate, contract",
   "Dual write",
   "Batched backfill",
   "Concurrent index",
   "lock_timeout"
  ],
  "f": [
   "What if you must roll back at step 4?"
  ],
  "s": []
 },
 {
  "t": "sql",
  "d": "M",
  "q": "Primary key vs unique key vs foreign key? UUID or auto-increment?",
  "a": "- **Primary key:** unique, not null, one per table.\n- **Unique:** no duplicates, several per table; NULLs usually allowed.\n- **Foreign key:** value must exist in the other table; `ON DELETE CASCADE / RESTRICT / SET NULL`.\n**Auto-increment:** small, fast, ordered; but guessable and reveals volume. **UUID v4:** can be created anywhere and isn't guessable, but random inserts fragment the index. **UUID v7** is time-ordered and solves most of that.\nCommon choice: bigint inside, UUID in URLs. Either way, authorisation checks are still required.",
  "k": [
   "Null and count differences",
   "Referential integrity",
   "UUID trade-offs",
   "v7 ordered"
  ],
  "f": [
   "Should you index foreign keys?"
  ],
  "s": []
 },
 {
  "t": "nosql",
  "d": "E",
  "q": "SQL vs MongoDB: how do you choose?",
  "a": "**SQL:** fixed schema, joins, strong constraints, ACID across tables. Money, orders, anything relational or needing ad-hoc reports.\n**MongoDB:** flexible documents, data read together is stored together, built-in sharding. Catalogues with varied attributes, content, event data.\nI choose by **access pattern**: many relationships and invariants → SQL; self-contained aggregates loaded by id → document store.\nAvoid myths: MongoDB has multi-document transactions, and PostgreSQL has excellent `JSONB`. My default for a new product is PostgreSQL unless there's a clear reason.",
  "k": [
   "Schema and joins vs documents",
   "Access patterns",
   "Mongo has transactions",
   "Postgres JSONB"
  ],
  "f": [
   "When did you regret a database choice?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "nosql",
  "d": "M",
  "q": "Embedding vs referencing in MongoDB schema design?",
  "a": "**Embed** when data is read together, belongs to the parent and stays bounded: order with its line items, user with addresses.\n**Reference** when it's shared, large, or grows without limit: post → comments, product → reviews.\nConstraints: a document is limited to **16MB**, and unbounded arrays make each update slower.\nHybrids: keep the latest 3 reviews inside the product and the rest in their own collection (**subset pattern**); copy `authorName` into the post to avoid a lookup, accepting an update job when it changes.",
  "k": [
   "Read together → embed",
   "Unbounded → reference",
   "16MB limit",
   "Subset / extended reference"
  ],
  "f": [
   "How do you model many-to-many?"
  ],
  "s": []
 },
 {
  "t": "nosql",
  "d": "M",
  "q": "Explain the MongoDB aggregation pipeline and indexing.",
  "a": "A pipeline passes documents through stages:\n```js\ndb.orders.aggregate([\n  { $match: { status: 'paid', createdAt: { $gte: since } } },\n  { $unwind: '$items' },\n  { $group: { _id: '$items.productId', revenue: { $sum: { $multiply: ['$items.qty', '$items.price'] } } } },\n  { $sort: { revenue: -1 } }, { $limit: 10 },\n]);\n```\nPut `$match` first so it uses an index and shrinks the data. `$lookup` is a left join; needing it everywhere suggests a wrong model.\nIndex with the **ESR rule**: Equality fields, then Sort, then Range. Check `explain('executionStats')`: you want `IXSCAN`, and docs examined close to docs returned.",
  "k": [
   "Stages",
   "$match first",
   "$lookup is a join",
   "ESR rule",
   "IXSCAN vs COLLSCAN"
  ],
  "f": [
   "What is a TTL index?"
  ],
  "s": []
 },
 {
  "t": "nosql",
  "d": "M",
  "q": "How do you use Redis for caching? How do you handle invalidation?",
  "a": "**Cache-aside** is the common pattern: read the cache; on a miss read the DB and store with a TTL; on a write update the DB, then **delete** the key.\nProblems and answers:\n- **Stampede:** a hot key expires and all requests hit the DB → single-flight lock, or serve stale while refreshing\n- **Avalanche:** many keys expire together → random TTL jitter\n- **Penetration:** requests for ids that don't exist → cache the \"not found\" briefly\n- **Staleness:** short TTL as a safety net, since a race can still leave an old value\nNamespacing keys such as `user:42:profile:v2` makes format changes safe. The cache must be optional: if Redis is down, the app is slower, not broken.",
  "k": [
   "Cache-aside",
   "Delete on write",
   "TTL with jitter",
   "Stampede protection",
   "Degrade gracefully"
  ],
  "f": [
   "Write-through vs write-behind?"
  ],
  "s": []
 },
 {
  "t": "nosql",
  "d": "E",
  "q": "What else is Redis used for besides caching?",
  "a": "- **Sessions** with TTL\n- **Rate limiting:** `INCR` + `EXPIRE`, or a sorted set for a sliding window, in a Lua script for atomicity\n- **Leaderboards:** sorted sets (`ZADD`, `ZREVRANGE`)\n- **Queues and streams:** BullMQ, consumer groups\n- **Pub/sub:** spreading WebSocket messages across servers\n- **Distributed lock:** `SET key token NX PX 10000`, released only if the token matches\nIt is in memory: persistence is through RDB snapshots or AOF, so by default I treat it as data I can afford to lose. Commands run on a single thread, so avoid `KEYS *` in production; use `SCAN`.",
  "k": [
   "Data structures by use",
   "Rate limit and leaderboard",
   "Lock with token",
   "Persistence",
   "Avoid KEYS"
  ],
  "f": [
   "Is a Redis lock fully safe?"
  ],
  "s": []
 },
 {
  "t": "nosql",
  "d": "M",
  "q": "Explain replication, sharding and the CAP theorem.",
  "a": "**Replication** copies the same data to several nodes: availability and read scaling. Replicas lag, so read your own writes from the primary.\n**Sharding** splits data across nodes by a **shard key**: write and storage scaling. A good key has many values, spreads evenly and appears in most queries; `createdAt` alone creates a hot shard, and changing the key later is painful.\n**CAP:** when the network partitions, a distributed system must choose **consistency** (reject some requests) or **availability** (answer, possibly stale). Partitions aren't optional, so the real choice is CP or AP, and often per operation: a like count can be stale, a payment can't.",
  "k": [
   "Copies vs partitions",
   "Replication lag",
   "Shard key choice",
   "CAP only during partition"
  ],
  "f": [
   "What does PACELC add?"
  ],
  "s": []
 },
 {
  "t": "auth",
  "d": "M",
  "q": "How does JWT authentication work? JWT vs sessions?",
  "a": "A JWT is `header.payload.signature`, base64url-encoded. It's **signed, not encrypted**: anyone can read it, nobody can change it without the key.\nFlow: login → server signs a token with `sub` and `exp` → client sends it → server verifies the signature without a DB lookup.\n**Sessions:** random id in a cookie, state on the server. Easy to revoke; needs a shared store.\n**JWT:** stateless, good across services and for mobile; **hard to revoke** before expiry.\nUsual solution: access token of 5–15 minutes plus a **rotating refresh token** stored server-side, with reuse detection. For a normal web app on one domain I prefer sessions; they're simpler and safer.",
  "k": [
   "Signed not encrypted",
   "Three parts",
   "Revocation problem",
   "Short access + refresh",
   "Sessions for simple web"
  ],
  "f": [
   "Where do you store the token in a browser?"
  ],
  "s": [
   "TCS"
  ]
 },
 {
  "t": "auth",
  "d": "M",
  "q": "What is XSS and how do you prevent it?",
  "a": "Cross-site scripting is an attacker getting their JavaScript to run on your page: **stored** (a comment), **reflected** (a URL parameter), or **DOM-based** (`innerHTML` from the hash). It can act as the user and steal readable tokens.\nPrevention:\n- **Escape on output.** React does it for `{value}`; the holes are `dangerouslySetInnerHTML`, `javascript:` URLs, and direct DOM writes.\n- Sanitise rich HTML with DOMPurify.\n- **Content-Security-Policy** with nonces as a second line.\n- `HttpOnly` cookies limit what can be stolen.\n- Validate URLs to `https:` or `mailto:`.",
  "k": [
   "Three types",
   "Output escaping",
   "dangerouslySetInnerHTML",
   "CSP",
   "HttpOnly"
  ],
  "f": [
   "Does HttpOnly stop XSS?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "auth",
  "d": "M",
  "q": "What is CSRF, and how do SameSite cookies help?",
  "a": "Cross-site request forgery: a malicious site makes the user's browser send a request to your app, and the browser **attaches the cookie automatically**. The attacker can't read the response, but the transfer happens.\nDefences:\n- `SameSite=Lax` (cookie not sent on cross-site POSTs) or `Strict`\n- **CSRF token:** a secret value the other site can't read, sent in a header or form field\n- Check the `Origin` header\n- Never change state on GET\nIf you authenticate with an `Authorization` header rather than cookies, CSRF doesn't apply, but XSS token theft becomes the bigger risk. SameSite is a strong default, and I keep tokens for sensitive actions, since sibling subdomains count as same-site.",
  "k": [
   "Browser auto-sends cookies",
   "SameSite Lax/Strict",
   "CSRF token",
   "Header auth immune",
   "No GET mutations"
  ],
  "f": [
   "XSS vs CSRF in one line each?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "auth",
  "d": "E",
  "q": "How do you prevent SQL injection?",
  "a": "Injection happens when input is concatenated into a query. The fix is **parameterised queries**, so data is never parsed as SQL:\n```js\ndb.query('SELECT * FROM users WHERE email = $1', [email]); // safe\ndb.query(`SELECT * FROM users WHERE email = '${email}'`);  // vulnerable\n```\nORMs do this, but their raw query methods don't automatically. Identifiers such as a sort column can't be parameters, so check them against an **allow-list**.\nDefence in depth: a DB user with least privilege, input validation, no detailed DB errors to the client. The same idea applies to NoSQL: reject objects where a string is expected, or `{ \"$ne\": null }` can bypass a login.",
  "k": [
   "Parameterised queries",
   "Raw ORM queries",
   "Allow-list identifiers",
   "Least privilege",
   "NoSQL injection"
  ],
  "f": [
   "How do you safely build a dynamic ORDER BY?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "auth",
  "d": "M",
  "q": "Authentication vs authorisation? How do you design roles and permissions?",
  "a": "**Authentication:** who are you (401 when missing). **Authorisation:** what may you do (403 when not allowed).\n- **RBAC:** user → roles → permissions. Check permissions in code (`order:refund`), not role names, so roles can change without a deploy.\n- **ABAC / resource checks:** rules on attributes, for example \"owner or same organisation\".\nThe most common real flaw is **broken object-level authorisation (IDOR)**: `/invoices/124` returns someone else's invoice. So every query is scoped: `WHERE id = ? AND org_id = ?`.\nEnforce on the server, deny by default, centralise it in a policy layer, and test the negative cases.",
  "k": [
   "401 vs 403",
   "RBAC permissions not role names",
   "Object-level checks",
   "Server-side, deny by default"
  ],
  "f": [
   "How would you model multi-tenant permissions?"
  ],
  "s": [
   "WIPRO"
  ]
 },
 {
  "t": "auth",
  "d": "H",
  "q": "Explain OAuth 2.0 and OpenID Connect. What is PKCE?",
  "a": "**OAuth 2.0** is delegated **authorisation**: an app gets limited access without your password. **OpenID Connect** adds **identity** on top with an ID token.\nAuthorization Code flow with PKCE:\n1. App creates a random `code_verifier` and sends its hash (`code_challenge`) plus `state` when redirecting to the provider.\n2. User logs in and consents.\n3. Provider redirects back with a one-time `code`.\n4. App exchanges `code` + `code_verifier` for tokens.\n**PKCE** means a stolen code is useless without the verifier. `state` protects against CSRF. The implicit flow is outdated.\nThe access token is for the API; the ID token is for the client. For web apps, do the exchange on the backend and give the browser only a session cookie.",
  "k": [
   "Authorisation vs identity",
   "Code flow",
   "PKCE verifier",
   "state",
   "ID vs access token"
  ],
  "f": [
   "How do you link Google login to an existing email account?"
  ],
  "s": []
 },
 {
  "t": "auth",
  "d": "E",
  "q": "How do you store passwords?",
  "a": "Never in plain text, never encrypted, and never with a fast hash such as MD5 or SHA-256.\nUse a slow, salted **password hash**: **Argon2id** preferred, bcrypt or scrypt fine. The salt is random per user, which defeats rainbow tables and hides equal passwords; the cost factor makes guessing expensive.\nAround it: rate limiting, checking against known breached passwords, MFA or passkeys, the same message for \"wrong email\" and \"wrong password\", and one-time, short-lived reset tokens stored hashed.\nNote that bcrypt only reads the first 72 bytes.",
  "k": [
   "Argon2/bcrypt",
   "Per-user salt",
   "Slow by design",
   "Rate limit and reset tokens"
  ],
  "f": [
   "How do you migrate from MD5 hashes?"
  ],
  "s": []
 },
 {
  "t": "auth",
  "d": "M",
  "q": "How do you secure a full stack application end to end?",
  "a": "- **Transport:** HTTPS, HSTS\n- **Input:** schema validation at the API, parameterised queries, file type and size limits\n- **Auth:** strong hashing, MFA, secure cookies, permission checks on every endpoint\n- **Browser:** CSP, `X-Content-Type-Options`, `frame-ancestors`, CSRF protection\n- **Secrets:** a secret manager, never in Git or in the frontend bundle (`NEXT_PUBLIC_` and `VITE_` variables are public)\n- **Dependencies:** lockfile, automated scanning and updates\n- **Abuse:** rate limits, bot protection\n- **Server-side fetches of user URLs:** block internal addresses (SSRF)\n- **Operations:** least-privilege IAM, audit logs, alerts, tested backups\nI use the OWASP Top 10 as the checklist, and mention access control first because it's the top category.",
  "k": [
   "Validate and authorise server-side",
   "Headers and cookies",
   "Secrets not in bundle",
   "Dependencies",
   "OWASP"
  ],
  "f": [
   "You find an API key committed to Git. What do you do?"
  ],
  "s": []
 },
 {
  "t": "testing",
  "d": "E",
  "q": "What is the testing pyramid? What do you test at each level?",
  "a": "- **Unit** (many, fast): pure logic, reducers, validators\n- **Integration** (some): API + real database, component + mocked network\n- **End-to-end** (few): critical user journeys in a browser: signup, checkout\nE2E tests give the most confidence but are slow and flaky, so keep a handful. For web apps many teams follow the \"testing trophy\", with integration tests carrying the most weight, because most bugs live **between** units.\nI test behaviour, not implementation, and treat coverage as a hint about gaps, not a goal.",
  "k": [
   "Unit, integration, e2e",
   "Cost vs confidence",
   "Test behaviour",
   "Coverage isn't the target"
  ],
  "f": [
   "How do you deal with a flaky test?"
  ],
  "s": []
 },
 {
  "t": "testing",
  "d": "M",
  "q": "Write test cases for an input form in React.",
  "a": "Test what the user sees, with Testing Library:\n```jsx\ntest('shows an error for an invalid email and does not submit', async () => {\n  const user = userEvent.setup();\n  const onSubmit = vi.fn();\n  render(<SignupForm onSubmit={onSubmit} />);\n  await user.type(screen.getByLabelText(/email/i), 'wrong');\n  await user.click(screen.getByRole('button', { name: /sign up/i }));\n  expect(await screen.findByText(/valid email/i)).toBeInTheDocument();\n  expect(onSubmit).not.toHaveBeenCalled();\n});\n```\nCases I'd list: renders fields; required errors; invalid format; valid submit sends the right data; button disabled while submitting; server error shown and input kept; double click submits once; keyboard submit; errors linked for screen readers.\nQuery by **role and label** first, `data-testid` last.",
  "k": [
   "Role/label queries",
   "Happy, invalid, server error",
   "Double submit",
   "userEvent",
   "Not implementation details"
  ],
  "f": [
   "getBy vs queryBy vs findBy?"
  ],
  "s": [
   "INFY_GD"
  ]
 },
 {
  "t": "testing",
  "d": "M",
  "q": "What is mocking? Mock vs stub vs spy, and when do you over-mock?",
  "a": "- **Stub:** returns fixed data\n- **Mock:** also verifies how it was called\n- **Spy:** wraps the real function and records calls\n- **Fake:** a working light version, e.g. an in-memory repository\nIn Java I use Mockito (`when(...).thenReturn(...)`, `verify(...)`); in JS `vi.fn()` / `jest.fn()`; for HTTP, **MSW** intercepts at the network level so component code stays real.\nMock what you **don't own or can't control**: payments, email, time, randomness. Over-mocking tests your assumptions instead of the system: tests pass while production breaks. For databases I prefer a real one in **Testcontainers**.",
  "k": [
   "Stub vs mock vs spy",
   "Mock boundaries",
   "MSW",
   "Testcontainers",
   "Over-mocking"
  ],
  "f": [
   "How do you test code that uses the current time?"
  ],
  "s": [
   "WIPRO"
  ]
 },
 {
  "t": "testing",
  "d": "M",
  "q": "How do you write reliable end-to-end tests?",
  "a": "With Playwright or Cypress:\n- **No fixed sleeps:** use auto-waiting locators and assertions (`await expect(locator).toBeVisible()`).\n- Locate by role or label, not CSS classes.\n- Each test creates its **own data** through the API and can run in parallel.\n- Log in once via API and reuse the stored session.\n- Stub third parties like payment pages, or use their sandbox.\n- Run critical ones on each PR, the full suite before release; keep traces and videos of failures.\nA flaky test is quarantined and fixed quickly; a suite people ignore has no value.",
  "k": [
   "No sleeps",
   "Role locators",
   "Isolated data",
   "Reused auth",
   "Trace on failure"
  ],
  "f": [
   "Would you test every edge case with e2e?"
  ],
  "s": []
 },
 {
  "t": "testing",
  "d": "M",
  "q": "How do you test an API?",
  "a": "Mostly integration tests: start the app, use a real test database, call over HTTP (Supertest, MockMvc, FastAPI TestClient).\nFor each endpoint: success with body and status; validation failure 400/422; no token 401; **another user's resource 403/404**; not found; conflict 409; and that the side effect really happened in the DB.\nKeep tests isolated by rolling back a transaction or truncating between tests. Add **contract tests** against the OpenAPI spec, and a load test with k6 for critical endpoints.",
  "k": [
   "Real DB over HTTP",
   "Status and side effects",
   "Authorisation negatives",
   "Isolation",
   "Contract and load"
  ],
  "f": [
   "What do you check in a load test?"
  ],
  "s": []
 },
 {
  "t": "testing",
  "d": "M",
  "q": "What is TDD, and do you practise it?",
  "a": "Red → green → refactor: write a failing test, the simplest code to pass, then clean up.\nAn honest answer lands best: \"I use it where the rules are clear, such as pricing logic or parsers, and always when fixing a bug: I first write a test that reproduces it, so it can't return. For exploratory UI I write tests after the shape settles.\"\nBenefits: better interfaces, safe refactoring. Cost: slower start, and wasted tests if requirements are still moving.",
  "k": [
   "Red, green, refactor",
   "Bug → failing test first",
   "Honest about when",
   "Design benefit"
  ],
  "f": [
   "Tell me about a bug that tests didn't catch."
  ],
  "s": []
 },
 {
  "t": "perf",
  "d": "M",
  "q": "How do you optimise the performance of a web application end to end?",
  "a": "Measure first: field data (Core Web Vitals) and traces, then attack the largest part.\n**Frontend:** code-split by route, remove heavy dependencies, compress and lazy-load images (AVIF/WebP), font subset, avoid request waterfalls, virtualise lists.\n**Network:** CDN, long cache on hashed assets, Brotli, HTTP/2 or 3.\n**Backend:** fix N+1, add indexes, cache hot reads, move slow work to queues, paginate.\n**Perceived:** skeletons, optimistic updates, streaming.\nThen set a **performance budget** in CI so it doesn't regress. In the story, connect it to business impact: \"checkout LCP went from X to Y, and conversion moved by Z\", with your real numbers.",
  "k": [
   "Measure first",
   "Code splitting and images",
   "CDN caching",
   "Backend queries",
   "Budget in CI"
  ],
  "f": [
   "What was the biggest win you personally delivered?"
  ],
  "s": [
   "INFY_GD",
   "RZP_MD"
  ]
 },
 {
  "t": "perf",
  "d": "M",
  "q": "Explain Core Web Vitals and how to fix each.",
  "a": "- **LCP** (largest content painted, good ≤ 2.5s): faster server response, preload the hero image, remove render-blocking CSS/JS. Never lazy-load the hero.\n- **INP** (interaction to next paint, good ≤ 200ms; replaced FID in 2024): break up long tasks, less JS, defer non-urgent updates.\n- **CLS** (layout shift, good ≤ 0.1): dimensions on media, reserved space for late content, font metrics overrides.\nThey're judged at the **75th percentile of real users**, so a green Lighthouse run on a fast laptop can still mean a poor score. Supporting metrics: TTFB, FCP, and TBT in the lab.",
  "k": [
   "LCP, INP, CLS thresholds",
   "Specific fixes",
   "p75 field data",
   "Lab vs field"
  ],
  "f": [
   "How do you debug a bad INP?"
  ],
  "s": []
 },
 {
  "t": "perf",
  "d": "M",
  "q": "How does a bundler like Webpack work? Loaders, plugins, tree shaking, code splitting.",
  "a": "It starts at an entry file, follows imports to build a **dependency graph**, transforms each module, and outputs optimised chunks.\n- **Loaders** transform one file type into a module (TS → JS, CSS).\n- **Plugins** hook into the whole build (HTML generation, analysis).\n- **Tree shaking** drops unused exports; needs ES modules and `sideEffects: false`.\n- **Code splitting** creates chunks at `import()`.\n- **Content hashes** in filenames allow a one-year cache.\nProduction tuning: production mode, split vendor code, bundle analyzer, modern targets.\n**Vite** serves native ES modules in development, so startup doesn't bundle the app, which is why it feels much faster.",
  "k": [
   "Dependency graph",
   "Loader vs plugin",
   "ESM for tree shaking",
   "import() chunks",
   "Vite dev model"
  ],
  "f": [
   "Tree shaking isn't removing lodash. Why?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "perf",
  "d": "M",
  "q": "Explain HTTP caching: Cache-Control, ETag and CDN.",
  "a": "- `Cache-Control: public, max-age=31536000, immutable` for hashed assets like `app.3f2a.js`.\n- HTML: `no-cache`, meaning store but **revalidate** each time, so users get new asset names after a deploy. `no-store` means never store: private data.\n- **ETag** + `If-None-Match` → `304 Not Modified` with no body.\n- `s-maxage` applies to the CDN; `stale-while-revalidate` serves the old copy while refreshing.\n- `private` keeps personal responses out of shared caches.\nA typical outage: `index.html` cached for a year pointing at deleted chunks. Keep old assets for a while after each release.",
  "k": [
   "Hashed assets immutable",
   "HTML revalidates",
   "no-cache vs no-store",
   "ETag 304",
   "s-maxage"
  ],
  "f": [
   "How do you purge one page from the CDN?"
  ],
  "s": []
 },
 {
  "t": "perf",
  "d": "M",
  "q": "How would you render a list of 100,000 rows smoothly?",
  "a": "- **Don't send them all:** paginate or infinite-scroll with a cursor; filter and sort on the server.\n- **Virtualise:** render only the visible rows plus a small overscan (TanStack Virtual). DOM stays around 30 nodes, with a spacer keeping the scroll height.\n- Memoize rows, use stable keys, keep row markup light.\n- Move heavy client-side sorting to a **Web Worker**.\n- For charts with that many points, use **Canvas or WebGL** and downsample instead of SVG.\nTrade-offs to mention: Ctrl+F and screen readers don't see rows that aren't rendered, so set `aria-rowcount` and offer search.",
  "k": [
   "Server pagination",
   "Virtualisation",
   "Memo and keys",
   "Worker/canvas",
   "Accessibility trade-off"
  ],
  "f": [
   "How do you handle variable row heights?"
  ],
  "s": []
 },
 {
  "t": "perf",
  "d": "M",
  "q": "Design a scatter plot component for high-volume streaming data.",
  "a": "**Clarify:** how many points, update rate, zoom, tooltips, how much history?\n**Rendering:** SVG is fine to a few thousand points; beyond that **Canvas**, and WebGL for hundreds of thousands. Keep axes and labels in SVG or HTML on top.\n**Data flow:** WebSocket → ring buffer (fixed memory) → draw once per `requestAnimationFrame`, not once per message. Keep the stream **outside React state**, or each message re-renders the tree.\n**Scale:** downsample or bin on the server by zoom level; pre-aggregate history.\n**Interaction:** a quadtree for nearest-point hover; debounce zoom requests.\n**Resilience:** reconnect and refill the gap, pause when the tab is hidden, show \"delayed\" when data is stale.",
  "k": [
   "Canvas/WebGL over SVG",
   "Ring buffer and rAF",
   "Outside React state",
   "Server aggregation",
   "Quadtree hover"
  ],
  "f": [
   "How would you make it accessible?"
  ],
  "s": [
   "AMZN"
  ]
 }
]);
