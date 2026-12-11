window.QB = window.QB || []; window.QB.push(...
[
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Implement K-means from scratch. How do you assign points to the nearest centre without materialising an N×K×D tensor?",
"a": "```python\nimport numpy as np\ndef kmeans(X, k, iters=100, seed=0, tol=1e-6):\n    rng = np.random.default_rng(seed)\n    C = X[rng.choice(len(X), 1)]                       # k-means++ init\n    for _ in range(1, k):\n        d2 = assign(X, C)[1]\n        C = np.vstack([C, X[rng.choice(len(X), p=d2 / d2.sum())]])\n    for _ in range(iters):\n        labels, _ = assign(X, C)\n        newC = np.array([X[labels == j].mean(0) if np.any(labels == j)\n                         else X[rng.integers(len(X))] for j in range(k)])  # re-seed empty\n        if np.linalg.norm(newC - C) < tol: break\n        C = newC\n    return C, labels\ndef assign(X, C):\n    # ||x-c||² = ||x||² - 2x·c + ||c||²  → (N,K) matrix only\n    d2 = (X**2).sum(1)[:, None] - 2 * X @ C.T + (C**2).sum(1)[None]\n    d2 = np.maximum(d2, 0)\n    return d2.argmin(1), d2.min(1)\n```\n- The expansion uses one (N×K) matmul instead of broadcasting to (N×K×D); for huge N, process X in chunks.\n- K-means++ initialisation reduces bad local minima; run several seeds and keep the lowest inertia.\n- Handle empty clusters; standardise features first.\n- Choosing k: elbow on inertia, silhouette score.\n- Complexity O(N·K·D) per iteration; mini-batch K-means for large data.",
"k": [
"Assign-update loop",
"Distance via matmul expansion",
"K-means++ init",
"Empty clusters, multiple restarts",
"Elbow/silhouette for k"
],
"f": [
"How would you evaluate clustering without labels?",
"Implement mini-batch K-means."
],
"s": [
"R2_PH_META_MLE",
"R2_PH_ADOBE_MLE",
"R2_PH_MS_MLE",
"R2_PH_MISTRAL"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Implement linear regression with gradient descent from scratch, deriving the gradient.",
"a": "Loss (MSE): `L = (1/N) Σ (xᵢ·w + b − yᵢ)²`.\nGradients: `∂L/∂w = (2/N) Xᵀ(Xw + b − y)`, `∂L/∂b = (2/N) Σ (Xw + b − y)`.\n```python\nimport numpy as np\ndef fit_linear_gd(X, y, lr=0.01, epochs=1000, l2=0.0, batch=None, seed=0):\n    rng = np.random.default_rng(seed)\n    mu, sd = X.mean(0), X.std(0) + 1e-12\n    Xs = (X - mu) / sd                         # scaling makes GD converge faster\n    N, d = Xs.shape; w = np.zeros(d); b = 0.0\n    for _ in range(epochs):\n        idx = rng.permutation(N) if batch else np.arange(N)\n        for s in range(0, N, batch or N):      # mini-batch or full batch\n            j = idx[s:s + (batch or N)]\n            err = Xs[j] @ w + b - y[j]\n            gw = 2 * Xs[j].T @ err / len(j) + 2 * l2 * w\n            gb = 2 * err.mean()\n            w -= lr * gw; b -= lr * gb\n    w_orig = w / sd; b_orig = b - mu @ w_orig  # undo scaling\n    return w_orig, b_orig\n```\nPoints to mention:\n- Feature scaling matters: unscaled features give an ill-conditioned loss and slow, zig-zag convergence.\n- Learning rate too high → divergence; monitor the loss.\n- MSE is convex, so GD reaches the global optimum; the closed form `(XᵀX)⁻¹Xᵀy` exists but costs O(d³) and is unstable when XᵀX is near-singular.\n- L2 (ridge) adds `2λw` to the gradient.",
"k": [
"MSE gradient derivation",
"Feature scaling",
"Mini-batch SGD loop",
"Convexity and closed form",
"Ridge term"
],
"f": [
"Why might the closed-form solution fail?",
"How would you add early stopping?"
],
"s": [
"R2_PH_DBX_MLE",
"R2_PH_GS_MLE",
"R2_PH_UBER_MLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"genai",
"mle"
],
"x": [
"mid"
],
"q": "When streaming LLM output token by token, detect multi-token stop sequences without ever emitting part of a stop sequence to the user.",
"a": "Stop strings can span chunk boundaries (\"</ans\" + \"wer>\") and overlap with each other, so hold back any suffix that could still become a stop string.\n```python\nclass StopStreamer:\n    def __init__(s, stops):\n        s.stops = stops; s.buf = \"\"; s.done = False\n    def push(s, chunk):\n        # returns the text that is safe to emit now\n        if s.done: return \"\"\n        s.buf += chunk\n        hits = [(s.buf.find(t), t) for t in s.stops if t in s.buf]\n        if hits:\n            pos = min(h[0] for h in hits)\n            out, s.buf, s.done = s.buf[:pos], \"\", True\n            return out\n        hold = 0                      # longest suffix that is a prefix of some stop\n        for t in s.stops:\n            for k in range(min(len(t) - 1, len(s.buf)), 0, -1):\n                if s.buf.endswith(t[:k]): hold = max(hold, k); break\n        out = s.buf[:len(s.buf) - hold]; s.buf = s.buf[len(s.buf) - hold:]\n        return out\n    def flush(s):\n        out, s.buf = (\"\" if s.done else s.buf), \"\"; return out\n```\n- Work on **decoded text**, not token ids: the same string can be tokenised many ways, and a token can contain the end of the answer plus the start of a stop string.\n- Hold back at most max_len(stop) − 1 characters, so latency impact is tiny.\n- When multiple stops match, cut at the earliest position.\n- Careful with multi-byte UTF-8: decode incrementally so partial characters aren't emitted.\n- Tell the server to stop generating once `done` is set to save compute.",
"k": [
"Match on decoded text, not tokens",
"Hold back possible prefix suffix",
"Earliest match wins",
"Flush at end",
"Incremental UTF-8 decoding"
],
"f": [
"How would you test the overlap cases?",
"What's the complexity with many stop strings? (Aho–Corasick)"
],
"s": [
"R2_PH_MS_MLE",
"R2_PH_MS_MLE2"
]
},
{
"t": "coding",
"d": "H",
"r": [
"genai",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Write a parser that validates streaming LLM output against a JSON schema as it arrives, failing fast on violations.",
"a": "Approach: incrementally track JSON structure, and validate each completed value against the schema at its path; on violation, stop generation and retry with the error. (Best: use constrained decoding so invalid tokens can't be produced; this parser is the fallback for APIs that don't support it.)\n```python\nimport json\nclass StreamingJSONValidator:\n    def __init__(s, schema): s.schema = schema; s.buf = \"\"; s.depth = 0; s.in_str = False; s.esc = False\n    def feed(s, chunk):\n        for ch in chunk:\n            s.buf += ch\n            if s.in_str:\n                if s.esc: s.esc = False\n                elif ch == \"\\\\\": s.esc = True\n                elif ch == '\"': s.in_str = False\n                continue\n            if ch == '\"': s.in_str = True\n            elif ch in \"{[\": s.depth += 1\n            elif ch in \"}]\":\n                s.depth -= 1\n                if s.depth < 0: raise ValueError(\"unbalanced brackets\")\n                if s.depth == 0: return s.finish()\n        return None                                   # incomplete\n    def finish(s):\n        obj = json.loads(s.buf)\n        check(obj, s.schema, \"$\"); return obj\ndef check(v, sch, path):\n    t = sch.get(\"type\")\n    types = {\"object\": dict, \"array\": list, \"string\": str, \"integer\": int, \"number\": (int, float), \"boolean\": bool}\n    if t and not isinstance(v, types[t]): raise ValueError(f\"{path}: expected {t}\")\n    if t == \"object\":\n        for k in sch.get(\"required\", []):\n            if k not in v: raise ValueError(f\"{path}: missing {k}\")\n        for k, sub in sch.get(\"properties\", {}).items():\n            if k in v: check(v[k], sub, f\"{path}.{k}\")\n    if t == \"array\":\n        for i, x in enumerate(v): check(x, sch.get(\"items\", {}), f\"{path}[{i}]\")\n    if \"enum\" in sch and v not in sch[\"enum\"]: raise ValueError(f\"{path}: not in enum\")\n```\nExtensions: emit partial objects to the UI as fields complete; validate keys early (an unknown key under `additionalProperties: false` fails before the object closes); strip markdown code fences; on failure, retry with the error message or repair.",
"k": [
"State machine for strings, escapes, depth",
"Validate on completion, recursively by path",
"Fail fast and retry with error",
"Constrained decoding preferred",
"Partial results for UI"
],
"f": [
"How would you detect an invalid enum before the string closes?",
"How does grammar-constrained decoding work?"
],
"s": [
"R2_DF_GOOGLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"mid"
],
"q": "Implement a cache for embeddings that avoids redundant embedding calls and vector searches.",
"a": "```python\nimport hashlib, threading, unicodedata\nfrom collections import OrderedDict\nclass EmbeddingCache:\n    def __init__(s, embed_fn, model_version, capacity=100_000):\n        s.embed_fn, s.ver, s.cap = embed_fn, model_version, capacity\n        s.store = OrderedDict(); s.lock = threading.Lock(); s.hits = s.misses = 0\n    def _key(s, text):\n        norm = unicodedata.normalize(\"NFC\", \" \".join(text.split())).lower()\n        return hashlib.sha256(f\"{s.ver}|{norm}\".encode()).hexdigest()\n    def get_many(s, texts):\n        keys = [s._key(t) for t in texts]; out = [None] * len(texts); missing = []\n        with s.lock:\n            for i, k in enumerate(keys):\n                if k in s.store: s.store.move_to_end(k); out[i] = s.store[k]; s.hits += 1\n                else: missing.append(i); s.misses += 1\n        if missing:\n            vecs = s.embed_fn([texts[i] for i in missing])     # one batched call\n            with s.lock:\n                for i, v in zip(missing, vecs):\n                    out[i] = v; s.store[keys[i]] = v\n                    if len(s.store) > s.cap: s.store.popitem(last=False)   # LRU evict\n        return out\n```\n- Key includes the **model version**, so changing embedding models never mixes vectors.\n- Normalising whitespace/case increases hit rate (only if your model is case-insensitive enough).\n- Batch misses into one API call.\n- For multi-process services use Redis with TTL; store vectors as float16 bytes.\n- The same idea caches **search results** keyed by (query embedding hash, filters, index version) with a short TTL, invalidated when the index updates.",
"k": [
"Hash of normalised text + model version",
"LRU eviction",
"Batch misses",
"Thread safety; Redis for shared cache",
"Cache search results with index version"
],
"f": [
"When would normalising text be wrong?",
"How would you measure the cache's benefit?"
],
"s": [
"R2_DF_GOOGLE"
]
},
{
"t": "coding",
"d": "H",
"r": [
"genai",
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Write a thread-safe batch processor for an LLM request queue: collect requests into batches by size or timeout and return results to each caller.",
"a": "```python\nimport threading, queue, time\nfrom concurrent.futures import Future\nclass Batcher:\n    def __init__(s, process_batch, max_batch=16, max_wait=0.02):\n        s.fn, s.max_batch, s.max_wait = process_batch, max_batch, max_wait\n        s.q = queue.Queue(); s.stop = threading.Event()\n        s.t = threading.Thread(target=s._loop, daemon=True); s.t.start()\n    def submit(s, prompt):\n        f = Future(); s.q.put((prompt, f)); return f       # caller does f.result()\n    def _loop(s):\n        while not s.stop.is_set():\n            try: first = s.q.get(timeout=0.1)\n            except queue.Empty: continue\n            batch = [first]; deadline = time.monotonic() + s.max_wait\n            while len(batch) < s.max_batch:\n                rem = deadline - time.monotonic()\n                if rem <= 0: break\n                try: batch.append(s.q.get(timeout=rem))\n                except queue.Empty: break\n            try:\n                outs = s.fn([p for p, _ in batch])\n                for (_, f), o in zip(batch, outs): f.set_result(o)\n            except Exception as e:\n                for _, f in batch: f.set_exception(e)\n    def close(s): s.stop.set(); s.t.join()\n```\n- Flush on **size or timeout**: trades a few ms of latency for throughput.\n- `queue.Queue` and `Future` are thread-safe; each caller waits on its own future.\n- Errors propagate to every caller in the failed batch (or retry individually to isolate a bad input).\n- Add a bounded queue for backpressure, multiple workers, and per-request cancellation/timeouts.\n- Modern LLM servers use continuous batching at the token level, so this pattern fits embedding/classification calls or rate-limited APIs.",
"k": [
"Futures per request",
"Flush by size or deadline",
"Thread-safe queue",
"Error propagation per batch",
"Backpressure and continuous batching note"
],
"f": [
"How would you write the asyncio version?",
"How do you choose max_wait?"
],
"s": [
"R2_DF_AMZN_GENAI"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Given stack samples from a sampling profiler, find the function with the longest running time, and convert the samples into an execution trace of start/end events.",
"a": "Each sample is a list of frames (outermost first) taken at a fixed interval. A function's **inclusive** time ≈ number of samples containing it × interval; **self** time counts only samples where it's the top frame.\n```python\nfrom collections import Counter\ndef hottest(samples, interval=1.0):\n    incl, self_t = Counter(), Counter()\n    for stack in samples:\n        for f in set(stack): incl[f] += interval      # set: count recursion once\n        if stack: self_t[stack[-1]] += interval\n    return incl.most_common(1), self_t.most_common(1)\ndef to_trace(samples, times):\n    events, prev = [], []\n    for stack, t in zip(samples, times):\n        i = 0                                          # common prefix with previous stack\n        while i < min(len(prev), len(stack)) and prev[i] == stack[i]: i += 1\n        for f in reversed(prev[i:]): events.append((\"end\", f, t))\n        for f in stack[i:]: events.append((\"start\", f, t))\n        prev = stack\n    for f in reversed(prev): events.append((\"end\", f, times[-1]))\n    return events\n```\n- The trace compares consecutive stacks: frames that disappeared end (innermost first), new frames start (outermost first).\n- Compare frames by position, not just name, so recursion (`f → f`) is handled.\n- Sampling is approximate: calls shorter than the interval can be missed; the same function called twice back-to-back looks like one long call.\n- Follow-ups: flame graphs aggregate identical stack paths; to find the \"slowest code\" you'd report inclusive time and look at the top self-time frames for optimisation.",
"k": [
"Inclusive vs self time",
"Count recursion once per sample",
"Diff consecutive stacks for start/end",
"Positional comparison handles recursion",
"Sampling limits"
],
"f": [
"How would you handle a function name appearing twice in one stack?",
"How do you build a flame graph from this?"
],
"s": [
"R2_YALE_ANTH",
"R2_ACED_ANTH_MLE",
"R2_PH_ANTH_MLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Implement a concurrent, rate-limited web crawler that stays within one domain and avoids revisiting URLs.",
"a": "```python\nimport asyncio, time\nfrom urllib.parse import urljoin, urlparse, urldefrag\nasync def crawl(start, fetch, parse_links, max_pages=1000, workers=8, rps=5):\n    host = urlparse(start).netloc\n    seen, q, out = {start}, asyncio.Queue(), []\n    await q.put(start)\n    lock, last = asyncio.Lock(), [0.0]\n    async def throttle():                       # simple global rate limit\n        async with lock:\n            wait = last[0] + 1 / rps - time.monotonic()\n            if wait > 0: await asyncio.sleep(wait)\n            last[0] = time.monotonic()\n    async def worker():\n        while True:\n            url = await q.get()\n            try:\n                if len(out) < max_pages:\n                    await throttle()\n                    html = await fetch(url)            # async HTTP; handle errors/timeouts inside\n                    out.append(url)\n                    for link in parse_links(html):\n                        u = urldefrag(urljoin(url, link))[0]\n                        if urlparse(u).netloc == host and u not in seen:\n                            seen.add(u); await q.put(u)\n            except Exception:\n                pass                                   # log and continue\n            finally:\n                q.task_done()\n    tasks = [asyncio.create_task(worker()) for _ in range(workers)]\n    await q.join()\n    for t in tasks: t.cancel()\n    return out\n```\n- **Dedup** with a `seen` set checked when enqueuing (normalise URLs: resolve relative links, drop fragments, maybe trailing slashes).\n- **Termination:** `q.join()` returns when every queued URL has been processed.\n- Respect robots.txt and rate limits; timeouts and retries; cap depth/pages.\n- Threads version: `ThreadPoolExecutor` + `threading.Lock` around `seen`.\n- At scale: distributed frontier (Kafka), URL-hash partitioning across machines, per-host politeness queues, Bloom filter for `seen`.",
"k": [
"Seen set at enqueue time",
"Queue + worker pool; join for termination",
"Same-domain and URL normalisation",
"Rate limit, robots, timeouts",
"Distributed frontier at scale"
],
"f": [
"How do you make it distributed?",
"Why is checking seen at dequeue time worse?"
],
"s": [
"R2_ACED_ANTH_CO",
"R2_PH_SF_MLE",
"R2_PH_GLEAN_MLE",
"R2_PH_GOOGLE_MLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "Implement an LRU cache with O(1) get and put, and add serialization so it can be saved and restored.",
"a": "```python\nimport json\nclass Node:\n    __slots__ = (\"k\", \"v\", \"prev\", \"next\")\n    def __init__(s, k=None, v=None): s.k, s.v, s.prev, s.next = k, v, None, None\nclass LRU:\n    def __init__(s, cap):\n        s.cap, s.map = cap, {}\n        s.head, s.tail = Node(), Node(); s.head.next, s.tail.prev = s.tail, s.head\n    def _unlink(s, n): n.prev.next, n.next.prev = n.next, n.prev\n    def _push_front(s, n):\n        n.next, n.prev = s.head.next, s.head; s.head.next.prev = n; s.head.next = n\n    def get(s, k):\n        n = s.map.get(k)\n        if not n: return None\n        s._unlink(n); s._push_front(n); return n.v\n    def put(s, k, v):\n        if k in s.map: s._unlink(s.map[k])\n        n = s.map[k] = Node(k, v); s._push_front(n)\n        if len(s.map) > s.cap:\n            lru = s.tail.prev; s._unlink(lru); del s.map[lru.k]\n    def dumps(s):                          # most-recent first, preserves order\n        items, n = [], s.head.next\n        while n is not s.tail: items.append([n.k, n.v]); n = n.next\n        return json.dumps({\"cap\": s.cap, \"items\": items})\n    @classmethod\n    def loads(cls, data):\n        d = json.loads(data); c = cls(d[\"cap\"])\n        for k, v in reversed(d[\"items\"]): c.put(k, v)   # oldest first\n        return c\n```\n- Hash map + doubly linked list with sentinels → O(1) for both operations.\n- Serialization must keep **recency order**; restoring oldest-first rebuilds it.\n- JSON limits keys/values to JSON types; use pickle or a custom codec otherwise.\n- Thread safety: wrap operations in a lock. Python shortcut: `OrderedDict.move_to_end` / `popitem(last=False)`.\n- Follow-ups: LFU (frequency buckets of linked lists), TTL expiry.",
"k": [
"Hash map + doubly linked list",
"Sentinels simplify edge cases",
"Serialize in recency order",
"Lock for thread safety",
"LFU/TTL variants"
],
"f": [
"Implement LFU in O(1).",
"How would you make it distributed?"
],
"s": [
"R2_ACED_ANTH_CO",
"R2_PH_APPLE_MLE",
"R2_PH_ANTH_MLE",
"R2_GD_OAI_RS"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "Serialize a list of arbitrary strings into one string and deserialize it back (strings may contain any characters).",
"a": "Use **length-prefix encoding**: write each string's length, a delimiter, then the raw string. Because the length tells the decoder exactly how many characters to read, the content can contain the delimiter or anything else.\n```python\ndef encode(strs):\n    return \"\".join(f\"{len(s)}#{s}\" for s in strs)\ndef decode(data):\n    out, i = [], 0\n    while i < len(data):\n        j = data.index(\"#\", i)           # end of the length field\n        n = int(data[i:j])\n        out.append(data[j + 1: j + 1 + n])\n        i = j + 1 + n\n    return out\nassert decode(encode([\"a#b\", \"\", \"4#x\", \"héllo\\n\"])) == [\"a#b\", \"\", \"4#x\", \"héllo\\n\"]\n```\n- Works for empty strings and strings containing digits or `#`.\n- O(total length) time.\n- Alternative: **escaping** (e.g. replace `\\` with `\\\\` and the separator with `\\,`), which is more fragile.\n- For bytes across languages, use fixed-width binary length headers (e.g. 4-byte big-endian) and count **bytes**, not characters, after UTF-8 encoding — otherwise multi-byte characters break the lengths.\n- Robustness: validate that the length field is numeric and that the data doesn't end early (raise on truncated input).",
"k": [
"Length prefix + delimiter",
"Delimiter inside content is safe",
"Handles empty strings",
"Bytes vs characters for UTF-8",
"Validate truncated input"
],
"f": [
"How would you stream-decode this from a socket?",
"Design a binary format for the same thing."
],
"s": [
"R2_YALE_ANTH"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Implement weighted random sampling (a weighted die) with preprocessing for fast repeated sampling.",
"a": "**Prefix sums + binary search:** O(n) preprocessing, O(log n) per sample.\n```python\nimport bisect, random, itertools\nclass WeightedSampler:\n    def __init__(s, weights):\n        if any(w < 0 for w in weights) or sum(weights) == 0: raise ValueError\n        s.cum = list(itertools.accumulate(weights)); s.total = s.cum[-1]\n    def sample(s):\n        r = random.random() * s.total\n        return bisect.bisect_right(s.cum, r)\n```\n**Alias method (Vose):** O(n) preprocessing, **O(1)** per sample.\n```python\nclass Alias:\n    def __init__(s, w):\n        n = len(w); t = sum(w); p = [x * n / t for x in w]\n        s.prob, s.alias = [0.0] * n, [0] * n\n        small = [i for i, x in enumerate(p) if x < 1]; large = [i for i, x in enumerate(p) if x >= 1]\n        while small and large:\n            a, b = small.pop(), large.pop()\n            s.prob[a], s.alias[a] = p[a], b\n            p[b] -= 1 - p[a]\n            (small if p[b] < 1 else large).append(b)\n        for i in small + large: s.prob[i] = 1.0\n    def sample(s):\n        i = random.randrange(len(s.prob))\n        return i if random.random() < s.prob[i] else s.alias[i]\n```\n- Test by sampling many times and comparing frequencies to weights (chi-square).\n- If weights change often, use a Fenwick tree (O(log n) update and sample).",
"k": [
"Prefix sum + bisect",
"Alias method O(1)",
"Validate weights",
"Chi-square test",
"Fenwick tree for updates"
],
"f": [
"How would you sample k items without replacement?",
"How would you sample from a stream with weights?"
],
"s": [
"R2_PH_META_MLE2",
"R2_PH_LI_MLE"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Compute a moving average over a stream with a sliding window of size k.",
"a": "```python\nfrom collections import deque\nclass MovingAverage:\n    def __init__(s, k):\n        if k <= 0: raise ValueError\n        s.k, s.win, s.total = k, deque(), 0.0\n    def next(s, x):\n        s.win.append(x); s.total += x\n        if len(s.win) > s.k: s.total -= s.win.popleft()\n        return s.total / len(s.win)\n# batch version with NumPy\nimport numpy as np\ndef moving_avg(a, k):\n    c = np.cumsum(np.insert(np.asarray(a, float), 0, 0.0))\n    return (c[k:] - c[:-k]) / k              # full windows only\n```\n- O(1) per element, O(k) memory.\n- Running sums accumulate floating-point error over very long streams; periodically recompute the sum from the window, or use Kahan summation.\n- Decide behaviour for the first k−1 values (average of available values, as above, or return None).\n- Time-based windows (last 5 minutes) store (timestamp, value) and evict by time.\n- If memory must be O(1), use an **exponential moving average**: `ema = α·x + (1−α)·ema`.",
"k": [
"Deque + running sum",
"Evict oldest when full",
"Cumsum vectorised version",
"Float drift handling",
"EMA and time-based windows"
],
"f": [
"Implement a moving median.",
"How would you handle out-of-order timestamps?"
],
"s": [
"R2_PH_ATL_MLE",
"R2_PH_META_MLE3"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid"
],
"q": "Given a package's release history, find the latest Python version that supports it. Extend to a hierarchical search (major → minor → patch) when checking support is expensive.",
"a": "If support is **monotonic** (supported up to some version, then not), binary search over sorted versions minimises expensive checks.\n```python\ndef parse(v): return tuple(int(x) for x in v.split(\".\"))\ndef latest_supported(versions, supports):\n    vs = sorted(versions, key=parse)\n    lo, hi, best = 0, len(vs) - 1, None\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if supports(vs[mid]): best, lo = vs[mid], mid + 1\n        else: hi = mid - 1\n    return best\ndef latest_hierarchical(tree, supports):\n    # tree: {\"3\": {\"11\": [\"0\",\"1\",\"2\"], \"12\": [...]}, ...}; search each level by binary search\n    def first(M, m=None):                    # smallest release under a major/minor\n        m = m or min(tree[M], key=int); return f\"{M}.{m}.{min(tree[M][m], key=int)}\"\n    major = latest_supported(list(tree), lambda M: supports(first(M)))\n    minor = latest_supported(list(tree[major]), lambda m: supports(first(major, m)))\n    patch = latest_supported(tree[major][minor], lambda p: supports(f\"{major}.{minor}.{p}\"))\n    return f\"{major}.{minor}.{patch}\"\n```\nDiscussion:\n- Compare versions numerically (\"3.10\" > \"3.9\"), not as strings.\n- Binary search needs monotonicity; if support has gaps, you must check more (or scan from newest down).\n- The hierarchical version does O(log M + log m + log p) checks; probe each level at its smallest child, assuming support doesn't skip within a line (state the assumption).\n- Cache results of `supports` since each call is expensive.",
"k": [
"Numeric version parsing",
"Binary search on monotone predicate",
"Hierarchical search per level",
"State monotonicity assumptions",
"Cache expensive checks"
],
"f": [
"What if support is not monotonic?",
"How do you handle pre-release tags like 3.13.0rc1?"
],
"s": [
"R2_ACED_OAI_RE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Write a data loader for training that supports shuffling, batching and resuming mid-epoch, plus tests for it.",
"a": "```python\nimport numpy as np\nclass ResumableLoader:\n    def __init__(s, n, batch_size, seed=0, drop_last=False):\n        s.n, s.bs, s.seed, s.drop = n, batch_size, seed, drop_last\n        s.epoch, s.pos = 0, 0\n    def _order(s):                             # deterministic per epoch\n        return np.random.default_rng(s.seed + s.epoch).permutation(s.n)\n    def __iter__(s):\n        order = s._order()\n        while s.pos < s.n:\n            idx = order[s.pos:s.pos + s.bs]\n            if s.drop and len(idx) < s.bs: break\n            s.pos += len(idx)\n            yield idx\n        s.epoch, s.pos = s.epoch + 1, 0\n    def state_dict(s): return {\"epoch\": s.epoch, \"pos\": s.pos, \"seed\": s.seed}\n    def load_state_dict(s, d): s.epoch, s.pos, s.seed = d[\"epoch\"], d[\"pos\"], d[\"seed\"]\ndef test_resume():\n    a = ResumableLoader(10, 3); it = iter(a); first = [next(it), next(it)]\n    st = a.state_dict()\n    b = ResumableLoader(10, 3); b.load_state_dict(st)\n    rest = list(b)\n    full = list(ResumableLoader(10, 3))\n    assert [x.tolist() for x in first + rest] == [x.tolist() for x in full]\ndef test_covers_each_item_once():\n    seen = np.concatenate(list(ResumableLoader(10, 3)))\n    assert sorted(seen.tolist()) == list(range(10))\n```\n- Resumption works because the permutation is derived from (seed, epoch) and only the position is stored.\n- More tests: different epochs give different orders; drop_last; batch size larger than n; empty dataset.\n- In distributed training, each rank takes a strided slice of the same permutation.",
"k": [
"Deterministic permutation per epoch",
"State = epoch + position",
"Tests: resume equals uninterrupted",
"Each item once per epoch",
"Distributed sharding"
],
"f": [
"How would you resume a streaming (iterable) dataset?",
"How do you make data-loader workers deterministic?"
],
"s": [
"R2_GD_OAI_RE",
"R2_PH_MS_MLE2"
]
},
{
"t": "coding",
"d": "H",
"r": [
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "Build a voice activity detector (VAD) from scratch.",
"a": "**Baseline (energy + spectral features), no training:**\n```python\nimport numpy as np\ndef frames(x, sr, win=0.025, hop=0.010):\n    w, h = int(sr * win), int(sr * hop)\n    n = 1 + max(0, (len(x) - w) // h)\n    return np.stack([x[i*h:i*h+w] * np.hanning(w) for i in range(n)])\ndef simple_vad(x, sr, k=3.0, hang=8):\n    F = frames(x, sr)\n    energy = 10 * np.log10((F**2).mean(1) + 1e-10)\n    zcr = (np.abs(np.diff(np.sign(F), axis=1)) > 0).mean(1)\n    noise = np.percentile(energy, 10)                  # adaptive noise floor\n    speech = (energy > noise + k) & (zcr < 0.25)\n    out, c = speech.copy(), 0                          # hangover smoothing\n    for i, s in enumerate(speech):\n        c = hang if s else max(c - 1, 0); out[i] = s or c > 0\n    return out\n```\n**Learned VAD (better in noise):**\n- Features: log-mel spectrogram (e.g. 40–80 mels, 10 ms hop).\n- Model: small CNN + GRU (or a tiny transformer) outputting per-frame speech probability; causal for streaming.\n- Data: speech corpora mixed with noise/music at varied SNRs, room reverb; frame labels from forced alignment or clean-speech energy.\n- Loss: frame-level BCE; post-processing with thresholds, minimum speech/silence durations and hangover.\n**Evaluation:** frame F1, miss and false-alarm rates per SNR and language, latency and CPU cost; downstream impact on ASR word error rate and on turn-taking in voice agents.",
"k": [
"Framing and windowing",
"Energy, ZCR, adaptive noise floor",
"Hangover smoothing",
"Log-mel + CNN/GRU for robustness",
"Per-SNR evaluation and latency"
],
"f": [
"How would you make it streaming with 30 ms latency?",
"How do you avoid cutting off word endings?"
],
"s": [
"R2_TI_SARVAM"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "Implement np.zeros_like in pure Python for nested lists of arbitrary depth.",
"a": "```python\ndef zeros_like(x):\n    if isinstance(x, (list, tuple)):\n        out = [zeros_like(e) for e in x]\n        return type(x)(out) if isinstance(x, tuple) else out\n    if isinstance(x, bool):\n        return False\n    if isinstance(x, (int, float, complex)):\n        return type(x)(0)\n    raise TypeError(f\"unsupported element type: {type(x).__name__}\")\nassert zeros_like([[1, 2], [3, 4]]) == [[0, 0], [0, 0]]\nassert zeros_like([[1.5], [2.0]]) == [[0.0], [0.0]]\nassert zeros_like([]) == []\n```\nDiscussion points:\n- Recursion handles any depth; it returns **new** lists (no aliasing). A classic bug is `[[0] * m] * n`, which repeats the *same* inner list n times, so writing one row changes all rows.\n- Preserve element type (int vs float), like NumPy's dtype preservation (NumPy uses one dtype for the whole array; nested Python lists can mix).\n- `bool` is a subclass of `int`, so check it first.\n- Ragged lists: NumPy would refuse or create an object array; here they're simply mirrored — say which behaviour you want.\n- Very deep nesting can hit the recursion limit; an iterative version with an explicit stack avoids that.",
"k": [
"Recursive mirror of structure",
"Avoid [[0]*m]*n aliasing",
"Preserve types; bool before int",
"Ragged input behaviour",
"Iterative alternative"
],
"f": [
"Implement shape() for nested lists, raising on ragged input.",
"Implement element-wise add for nested lists."
],
"s": [
"R2_IQ_NV_AIE"
]
},
{
"t": "ml",
"d": "E",
"r": [
"mle",
"research",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is the difference between gradients and weights in a neural network?",
"a": "- **Weights (parameters)** are the values the model *stores and learns* — the entries of each layer's matrices and biases. They define the function the network computes and persist after training.\n- **Gradients** are the *partial derivatives of the loss with respect to each weight*, ∂L/∂w, computed by backpropagation for a particular batch. They say how the loss would change if that weight moved slightly, and in which direction it increases.\nRelationship: the optimiser uses gradients to update weights, e.g. SGD `w ← w − η·∂L/∂w`; Adam additionally keeps running averages of gradients (first and second moments) as optimiser state.\nOther contrasts worth mentioning:\n- Gradients are temporary (recomputed every step, then zeroed); weights carry across steps.\n- Gradients have the same shape as the weights, so they double memory during training; mixed-precision training keeps fp32 master weights while gradients may be fp16/bf16.\n- Gradients also exist for activations/inputs (used for saliency maps and adversarial examples), whereas weights belong only to layers.\n- Problems such as vanishing/exploding gradients concern the gradient signal, not the weight values themselves (though weight initialisation affects them).",
"k": [
"Weights = learned parameters",
"Gradients = ∂L/∂w per batch",
"Optimiser update rule",
"Same shape; transient vs persistent",
"Gradients w.r.t. inputs too"
],
"f": [
"What happens if you forget to zero gradients in PyTorch?",
"Why does Adam need extra memory per weight?"
],
"s": [
"R2_GD_GDM_RE"
]
},
{
"t": "ml",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What is double descent, and how would you design an experiment to demonstrate it?",
"a": "Classical bias–variance predicts test error is U-shaped in model size. **Double descent:** as capacity grows, test error falls, then **rises to a peak near the interpolation threshold** (where the model can just barely fit the training data, roughly #params ≈ #samples), then **falls again** as the model becomes heavily over-parameterised. It can appear across model size, training epochs (epoch-wise) and dataset size (more data can temporarily hurt).\nIntuition: at the threshold there is essentially one solution that fits the data, and it must contort to fit noise; far beyond it, many interpolating solutions exist and the optimiser's implicit bias picks a smooth (low-norm) one.\n**Experiment**\n1. Data: a fixed dataset (e.g. CIFAR-10 subset or a synthetic regression) with **label noise** added (10–20%), which makes the peak clear.\n2. Sweep model width (e.g. ResNet width or random-features regression with p features) across the interpolation point; train each to convergence without early stopping or strong regularisation.\n3. Plot train and test error vs width; mark where train error reaches ~0.\n4. Variations: vary noise level (peak grows with noise), add weight decay (peak shrinks), plot test error vs epochs for a large model.\nRepeat with several seeds and show confidence bands.",
"k": [
"Second descent past interpolation threshold",
"Peak where params ≈ samples",
"Label noise amplifies the peak",
"Implicit bias toward low-norm solutions",
"Width sweep without early stopping"
],
"f": [
"Why does regularisation reduce the peak?",
"Explain sample-wise double descent."
],
"s": [
"R2_PH_ANTH_MLE"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Training loss keeps decreasing but validation loss stays flat — and separately, what causes a NaN loss? How do you debug both?",
"a": "**Train ↓, validation flat**\n- **Overfitting / memorisation:** the model fits training-specific patterns. Fixes: more data/augmentation, regularisation, smaller model, early stopping.\n- **Distribution mismatch:** validation data differs from training (time, region, preprocessing); check feature distributions.\n- **Leakage or bugs:** validation preprocessed differently, labels shuffled, augmentation applied to validation, eval in train mode (dropout/BN).\n- **Metric issues:** validation too small or noisy; or the loss is flat while accuracy still improves.\n**NaN loss**\n- **Too high learning rate** → exploding weights; lower LR, warmup, gradient clipping.\n- **Numerical issues:** log(0) or division by zero (use log-softmax / BCEWithLogits), exp overflow, fp16 overflow (use loss scaling or bf16).\n- **Bad data:** NaN/inf in inputs or labels, out-of-range class indices.\n- Custom layers: sqrt of negative, normalisation with zero variance (missing epsilon).\n**Debugging:** check inputs for NaN; overfit one small batch; enable anomaly detection (`torch.autograd.set_detect_anomaly`); log gradient norms per layer to find where values explode; bisect by removing components.",
"k": [
"Overfitting vs mismatch vs eval bugs",
"Check eval mode and preprocessing",
"NaN: LR, numerics, data",
"Stable loss functions and clipping",
"Anomaly detection and gradient-norm logging"
],
"f": [
"How does mixed precision cause NaNs?",
"How do you pick a gradient-clipping threshold?"
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds",
"research"
],
"x": [
"fresher",
"jr"
],
"q": "What happens if you initialise all weights in a neural network to the same value? And why does L1 regularization produce sparse weights?",
"a": "**Identical initialisation (symmetry problem)**\n- Every neuron in a layer computes the same output and receives the same gradient, so they stay identical after every update — the layer behaves like a single neuron, no matter how wide.\n- With all zeros, gradients for hidden weights can also be zero (e.g. with tanh), so nothing learns.\n- Random initialisation breaks symmetry; scaled schemes (Xavier/Glorot for tanh/sigmoid, He/Kaiming for ReLU) keep activation variance stable across layers to avoid vanishing or exploding signals. (Biases can start at zero.)\n**L1 sparsity**\n- L1 adds λ·Σ|w|. Its gradient (sub-gradient) has constant magnitude λ regardless of how small w is, so it keeps pushing small weights all the way to exactly zero.\n- L2 adds λ·Σw², whose gradient 2λw shrinks as w shrinks, so weights get small but rarely exactly zero.\n- Geometric view: the L1 constraint region is a diamond with corners on the axes; the loss contours usually touch it at a corner, where some coordinates are zero.\n- Use: feature selection (Lasso). With correlated features L1 picks one arbitrarily; Elastic Net mixes L1 and L2.",
"k": [
"Symmetric neurons stay identical",
"Random scaled init (Xavier/He)",
"L1 constant-magnitude push to zero",
"L2 shrinks but rarely zeroes",
"Diamond geometry; Elastic Net"
],
"f": [
"Why is it fine to initialise biases to zero?",
"How does proximal gradient (soft thresholding) implement L1?"
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you choose a batch size, and why do we move in the direction of the negative gradient?",
"a": "**Negative gradient direction**\n- The gradient ∇L points in the direction of steepest *increase* of the loss locally (first-order Taylor: L(w + δ) ≈ L(w) + ∇L·δ).\n- Among steps of fixed small length, δ = −η∇L makes ∇L·δ as negative as possible, so it gives the steepest local *decrease*. With a small enough step the loss is guaranteed to decrease (for smooth functions).\n**Batch size trade-offs**\n- **Small batches:** noisier gradients, which act as regularisation and can help generalisation; less memory; more updates per epoch; poorer GPU utilisation.\n- **Large batches:** accurate gradients and high throughput; need a larger learning rate (roughly linear scaling with warmup); beyond a \"critical batch size\" returns diminish and generalisation can suffer.\n- Practical choice: the largest batch that fits memory and keeps the GPU busy, then tune the learning rate; use gradient accumulation to emulate a bigger batch; for LLMs, batch size is often ramped up during training.\n- Batch norm needs enough samples per batch for stable statistics.",
"k": [
"Gradient = steepest ascent",
"Taylor argument for −∇L",
"Noise vs throughput trade-off",
"LR scaling with batch size",
"Gradient accumulation; critical batch size"
],
"f": [
"What is the critical batch size?",
"Why does BatchNorm misbehave with tiny batches?"
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Derive the output size of a convolution layer (why the +1?), and explain how dropout works and whether stacking dropout layers makes sense.",
"a": "**Conv output size**\n`out = ⌊(n + 2p − k) / s⌋ + 1` for input n, padding p, kernel k, stride s.\nWhy +1: the first kernel placement already produces one output; after that, each additional output needs s more positions. The number of extra placements is ⌊(n + 2p − k)/s⌋, so total = that + 1. Example: n = 32, k = 3, p = 1, s = 1 → 32 (\"same\"); n = 32, k = 3, p = 0, s = 2 → 15.\nWith dilation d, replace k by d(k − 1) + 1. Pooling uses the same formula.\n**Dropout**\n- During training, each activation is zeroed with probability p; survivors are scaled by 1/(1 − p) (inverted dropout) so expected values match at test time, when dropout is off.\n- Effect: prevents co-adaptation of neurons; approximates averaging an ensemble of thinned networks.\n**Stacking dropout layers back to back:** two dropouts with rates p₁, p₂ equal one dropout with keep probability (1 − p₁)(1 − p₂) — it doesn't add anything except a harder-to-reason-about rate. Dropout after *different* layers is normal. Avoid dropout right before BatchNorm (variance shift), and remember `model.eval()` at inference.",
"k": [
"⌊(n+2p−k)/s⌋ + 1",
"+1 for the first placement",
"Inverted dropout scaling",
"Consecutive dropouts combine multiplicatively",
"Eval mode; dropout + BN caveat"
],
"f": [
"Compute the receptive field of three 3×3 conv layers.",
"What is MC dropout?"
],
"s": [
"R2_LC_SWIGGY_DS1",
"R2_LC_MEESHO_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Derive logistic regression from first principles: why the sigmoid, why binary cross-entropy, is the loss convex, and how does L2 regularization fit in (a Bayesian view)?",
"a": "**Model:** assume log-odds are linear: log(p/(1−p)) = wᵀx + b → p = σ(wᵀx + b) with σ(z) = 1/(1+e^{−z}). Using plain linear regression for probabilities gives values outside [0, 1] and a poor loss for classification.\n**Loss = negative log-likelihood** of Bernoulli labels:\n`L = −Σ [yᵢ log pᵢ + (1−yᵢ) log(1−pᵢ)]` (binary cross-entropy).\n**Gradient:** ∂L/∂w = Σ (pᵢ − yᵢ) xᵢ — the same \"prediction minus label\" form as linear regression.\n**Convexity:** the Hessian is Xᵀ S X with S = diag(pᵢ(1−pᵢ)) ≥ 0, which is positive semi-definite → BCE is convex in w, so (stochastic) gradient descent converges to the global optimum given a suitable learning rate. (MSE + sigmoid is *not* convex, another reason to use BCE.) If the data are linearly separable, the unregularised optimum is at infinity — weights keep growing.\n**L2 as a prior:** with a Gaussian prior w ~ N(0, σ²I), the MAP estimate minimises BCE + (1/2σ²)‖w‖², i.e. L2 regularisation; it also fixes the separable case. A Laplace prior gives L1.\nBayes link: logistic regression is the posterior form you get from class-conditional Gaussians with shared covariance (discriminative counterpart of that generative model).",
"k": [
"Linear log-odds → sigmoid",
"BCE = Bernoulli NLL",
"Gradient (p − y)x",
"Convex: PSD Hessian; separable data diverges",
"L2 = Gaussian prior (MAP)"
],
"f": [
"Implement it from scratch with GD and debug a provided buggy version.",
"How does softmax regression generalise this?"
],
"s": [
"R2_PH_LI_MLE",
"R2_LC_FK_DS2",
"R2_IQ_AMZN_AS_L4",
"R2_PH_GS_MLE"
]
},
{
"t": "ml",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Explain graph neural networks and graph transformers. Why might you distill a graph transformer into an MLP?",
"a": "**GNNs (message passing):** each node updates its embedding by aggregating its neighbours' embeddings: hᵥ' = UPDATE(hᵥ, AGG({hᵤ : u ∈ N(v)})). GCN uses normalised averaging, GraphSAGE samples neighbours, GAT learns attention weights over neighbours. k layers = k-hop receptive field. Limits: over-smoothing (embeddings become similar with depth), over-squashing of long-range information, expressiveness bounded by the WL test.\n**Graph transformers:** let every node attend to every other node (global attention), adding structural information through positional encodings (Laplacian eigenvectors, random-walk features, shortest-path or edge biases as in Graphormer). They capture long-range dependencies, but full attention costs **O(N²)** in the number of nodes, which is prohibitive for large graphs (sparse/linear attention or subgraph sampling help).\n**Distilling into an MLP (GLNN-style):** train an MLP on node features (optionally plus precomputed structural features) to match the teacher's soft predictions.\nWhy: inference needs **no neighbourhood fetching or graph traversal** — it's a single feature lookup and matmul, giving large latency gains and easy deployment, and it works for new nodes whose edges aren't known yet (cold start). The trade-off is some accuracy loss when labels depend heavily on structure not captured by the features.",
"k": [
"Message passing and aggregators",
"Over-smoothing/over-squashing",
"Graph transformers: global attention + structural encodings",
"O(N²) cost",
"MLP distillation for latency and cold start"
],
"f": [
"How do you inject structure into the student MLP?",
"When would distillation fail badly?"
],
"s": [
"R2_GH_MS_AS2"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "State the assumptions of linear regression and what happens when each breaks. Can R² be negative or greater than 1?",
"a": "**Assumptions (for OLS inference)**\n1. **Linearity** of the relationship in the parameters. Broken → biased predictions; fix with feature transforms or non-linear models.\n2. **Independence** of errors. Broken (time series, clustered data) → underestimated standard errors; use clustered/HAC errors or time-series models.\n3. **Homoscedasticity** (constant error variance). Broken → coefficients still unbiased but standard errors and p-values wrong; use robust (White) errors, transforms or weighted least squares.\n4. **Normality of errors** — needed for exact small-sample tests and intervals; less important with large n (CLT).\n5. **No perfect multicollinearity** — near-collinearity inflates coefficient variance (check VIF); estimates become unstable and hard to interpret, though predictions may be fine.\nPlus exogeneity (errors uncorrelated with features); violating it (omitted variables) biases coefficients.\n**R² = 1 − SS_res / SS_tot**\n- On training data with an intercept, OLS gives 0 ≤ R² ≤ 1.\n- **Negative R²** happens on test data, or without an intercept: the model predicts worse than always predicting the mean (SS_res > SS_tot).\n- **R² > 1** can't happen with this definition, since SS_res ≥ 0; a value above 1 signals a computation bug (e.g. using a different mean or the \"explained\" formula SS_reg/SS_tot on a model fitted without an intercept).",
"k": [
"Linearity, independence, homoscedasticity, normality, no multicollinearity",
"Consequence of each violation",
"Robust errors, transforms, VIF",
"R² negative on test or without intercept",
"R² > 1 indicates a bug"
],
"f": [
"Derive the OLS loss and closed-form solution.",
"How do you detect heteroscedasticity?"
],
"s": [
"R2_GH_MS_AS2",
"R2_GH_MEESHO_DS"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "State the central limit theorem, prove that the standard error of the mean is σ/√n, and build a confidence interval for a binomial proportion.",
"a": "**CLT:** for i.i.d. samples with mean μ and finite variance σ², the distribution of the sample mean x̄ approaches N(μ, σ²/n) as n grows, regardless of the original distribution's shape.\n**Proof of σ/√n:** x̄ = (1/n)Σxᵢ. Var(x̄) = (1/n²)·Var(Σxᵢ) = (1/n²)·Σ Var(xᵢ) (independence ⇒ covariances are 0) = (1/n²)·nσ² = σ²/n. So SD(x̄) = σ/√n. (Only independence and finite variance are needed for this part; the CLT adds normality.)\n**Binomial proportion CI:** with k successes in n trials, p̂ = k/n, Var(p̂) = p(1−p)/n.\n- **Wald interval:** p̂ ± z·√(p̂(1−p̂)/n), z = 1.96 for 95%. Example: 80/100 → 0.8 ± 1.96·0.04 = [0.72, 0.88].\n- Wald is poor for small n or p near 0/1 (it can go outside [0, 1] or have zero width when k = 0); prefer the **Wilson** interval or Clopper–Pearson (exact).\nPractical use in ML: error bars on accuracy for an eval set; to halve the interval width you need 4× the samples.",
"k": [
"CLT statement and conditions",
"Var(x̄) = σ²/n via independence",
"Wald interval",
"Wilson/Clopper–Pearson for edge cases",
"4× samples to halve width"
],
"f": [
"Compute the 95% CI for 3/50 successes.",
"When does the CLT approximation fail?"
],
"s": [
"R2_LC_SWIGGY_DS1",
"R2_IQ_GOOGLE",
"R2_GH_MS_AS2"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "How do you sample points uniformly at random inside a unit circle?",
"a": "**Wrong way:** pick r ~ U(0, 1) and θ ~ U(0, 2π). This clusters points near the centre, because the area of a ring at radius r grows with r — equal radius steps don't cover equal areas.\n**Correct polar method:** the CDF of the radius for a uniform disk is P(R ≤ r) = πr²/π = r². Inverting: r = √u with u ~ U(0, 1).\n```python\nimport numpy as np\ndef sample_disk(n, rng=np.random.default_rng()):\n    r = np.sqrt(rng.random(n)); th = rng.random(n) * 2 * np.pi\n    return r * np.cos(th), r * np.sin(th)\ndef sample_disk_rejection(n, rng=np.random.default_rng()):\n    out = []\n    while len(out) < n:\n        x, y = rng.uniform(-1, 1, 2)\n        if x*x + y*y <= 1: out.append((x, y))\n    return np.array(out)\n```\n**Rejection sampling:** sample in the square [−1, 1]², keep points inside the circle; acceptance rate π/4 ≈ 78.5%, so ~1.27 tries per point. Simple and correct, but in high dimensions the acceptance rate of a ball inside a cube collapses.\nHigh-dimensional generalisation: sample a Gaussian vector, normalise to the unit sphere, scale by u^(1/d).\nCheck: the fraction of points with r < 0.5 should be ≈ 0.25.",
"k": [
"Naive r ~ U(0,1) is non-uniform",
"Radius CDF r² → r = √u",
"Rejection sampling with π/4 acceptance",
"High-dimensional: Gaussian direction × u^(1/d)",
"Sanity check on inner-circle fraction"
],
"f": [
"Estimate π with this sampler.",
"Sample uniformly from a triangle."
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "How does the way you feed data to a random forest differ from how you feed it to a transformer?",
"a": "**Random forest (tabular)**\n- Input is a fixed-length feature vector per row: numeric columns as-is (no scaling needed, since splits are threshold-based), categorical columns label/one-hot/target-encoded.\n- Features are hand-engineered (aggregates, ratios, date parts); order of columns doesn't matter; no notion of sequence.\n- Text or images must be converted into features first (TF-IDF, counts, embeddings).\n- Missing values: some implementations handle them; otherwise impute.\n**Transformer**\n- Input is a **sequence of tokens** mapped to learned embedding vectors, plus positional information; variable length up to a max context, with padding masks and attention masks.\n- Raw text goes through a tokenizer (sub-words); images become patch tokens; tabular data can be serialised as text or each column embedded as a token.\n- Learns representations end-to-end, so little manual feature engineering, but needs normalisation inside the network, a lot more data/compute, and batching with padding.\n**Summary:** RF consumes engineered, unordered, fixed-size features; transformers consume ordered sequences of learned embeddings and learn the features themselves.",
"k": [
"RF: fixed feature vector, no scaling",
"Categorical encoding and engineered features",
"Transformer: tokens → embeddings + positions",
"Masks and variable length",
"Feature learning vs feature engineering"
],
"f": [
"How would you use a transformer on tabular data?",
"When does an RF beat a transformer?"
],
"s": [
"R2_GD_ZOMATO_INTERN"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"mid"
],
"q": "You trained models on different regions' data and cannot shuffle data across regions. How would you compare the models fairly?",
"a": "The danger is confounding the model with the region: each region has different base rates, difficulty and data volume.\nApproaches:\n1. **Common evaluation set:** if any data can be shared, evaluate every model on the same held-out sets from every region (a region × model matrix). Look at in-region and cross-region performance.\n2. **Time-based split within each region:** train on earlier data, test on a later period for every model, so the protocol is identical even if the data differ.\n3. **Normalised metrics:** compare improvement over a per-region baseline (e.g. a naive or previous model) rather than raw metrics — relative lift, or skill scores like 1 − MAE_model/MAE_baseline.\n4. **Control for mix:** stratify by key segments (city size, order type) and compare within strata; reweight to a common distribution.\n5. **Statistical testing:** confidence intervals via bootstrap within each region; paired comparisons when two models score the same examples.\n6. **Online:** A/B tests within each region.\nIf data can't leave a region (privacy), ship models/metrics instead of data — or federated evaluation that returns only aggregate scores.",
"k": [
"Region confounds model comparison",
"Cross-region evaluation matrix",
"Identical temporal protocol",
"Lift over per-region baseline",
"Stratify, bootstrap CIs, in-region A/B"
],
"f": [
"How would federated learning fit here?",
"What if one region has 10× more data?"
],
"s": [
"R2_SWIGGY_DS1_BLOG"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Design a credit-risk model for approving EMI (instalment) purchases with cold-start users and no bank data.",
"a": "**Problem:** predict probability of default on an EMI; decision = approve, decline or approve with a lower limit.\n**Signals without bank data** (with user consent and legal compliance):\n- Platform behaviour: account age, order history and value, return/cancellation rates, payment method history (COD refusals, UPI usage), delivery address stability, device and KYC verification.\n- Bureau score if available via a permissible pull; alternative data only where consented.\n**Cold start**\n- Conservative starting limits that grow with repayment history (exploration with bounded loss).\n- Population priors: segment-level default rates (pincode, category, price band) — check for fairness and proxy discrimination.\n- Transfer from similar products or users; rules plus a simple model early on.\n**Model:** gradient-boosted trees on tabular features; monotonic constraints where business logic demands; calibrated probabilities (expected loss = PD × exposure × LGD).\n**Labels:** defaults take months to observe → use early-delinquency proxies (30 days past due) and survival models; correct for **reject inference** (you only see outcomes for approved users).\n**Evaluation:** AUC/KS, calibration, approval rate vs loss rate curves, stability over time (PSI), fairness checks; launch with a champion–challenger setup and limits.",
"k": [
"Behavioural and consented alternative data",
"Conservative limits that grow",
"Calibrated PD and expected loss",
"Delayed labels and reject inference",
"Fairness, stability, champion–challenger"
],
"f": [
"How would you handle reject inference?",
"Which features might be unfair proxies?"
],
"s": [
"R2_LC_FK_DS2"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"mid"
],
"q": "Build a delivery-time (ETA) prediction model for a quick-commerce or food-delivery app. What features and evaluation would you use?",
"a": "**Break ETA into components** (often modelled separately, then summed or combined): order acceptance + preparation/picking time + rider assignment and arrival at store + travel time to customer + last-mile handover (building, gated community).\n**Features**\n- Store: historical prep/pick time by hour, current queue of orders, items count and categories, staffing.\n- Rider: availability and distance to store, current load.\n- Route: road distance, historical travel speed for the segment by time of day, traffic, weather, festival/rain flags.\n- Customer location: past handover time at that address/building.\n- Time: hour, day of week, holidays; real-time demand–supply ratio.\n**Model:** gradient-boosted trees for tabular data, or quantile regression; predict a distribution (P50 and P90), since promising an over-optimistic ETA hurts more than a slightly conservative one.\n**Loss and metrics:** MAE, percentage of orders within ±X minutes, bias (late vs early), calibration of quantiles; slice by city, time and distance.\n**Online:** update ETA as the order progresses (re-predict at each event); A/B on customer satisfaction, cancellations, and conversion (a high ETA reduces orders).\nWatch for feedback loops: displayed ETA affects rider behaviour and customer choices.",
"k": [
"Decompose into stages",
"Store, rider, route, address, time features",
"Quantile predictions; asymmetric cost",
"MAE, within-X%, bias, slices",
"Re-predict as order progresses; feedback loops"
],
"f": [
"How would you handle rain or festival spikes?",
"Which loss would you use for asymmetric lateness cost?"
],
"s": [
"R2_SWIGGY_DS1_BLOG",
"R2_LC_SWIGGY_DS1"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "An API returns top-k retrieval results but is flaky (it sometimes fails or returns partial results). How do you compute precision and recall reliably?",
"a": "**Definitions per query:** precision@k = relevant items in the returned top k / number returned (or k); recall@k = relevant items returned / total relevant items for that query.\n**Handling a flaky API**\n- Retry with backoff on errors and timeouts; cap retries; record failures separately rather than silently counting them as \"zero relevant\".\n- Decide and document what a partial result means: if the API returns 7 instead of 10, compute precision over the 7 actually returned (or penalise as if 10 were requested — pick one consistently).\n- Make calls idempotent and deterministic (fixed query, same index version) so retries are comparable; cache successful responses.\n- Report coverage: the percentage of queries that succeeded, and metrics over successful queries, so availability and quality aren't mixed.\n- Macro-average across queries (each query weighs the same) vs micro-average (pool all items) — state which.\n```python\ndef prf_at_k(returned, relevant, k):\n    r = returned[:k]\n    hits = len(set(r) & set(relevant))\n    p = hits / len(r) if r else 0.0\n    rec = hits / len(relevant) if relevant else None   # undefined when no relevant items\n    return p, rec\n```\nUse bootstrap confidence intervals over queries to show the uncertainty.",
"k": [
"Precision@k and recall@k per query",
"Retries; separate failure accounting",
"Consistent rule for partial results",
"Coverage reported separately",
"Macro vs micro; bootstrap CIs"
],
"f": [
"What if the relevant set is unknown?",
"How do you compute recall when labels are incomplete?"
],
"s": [
"R2_PH_MS_MLE"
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
"q": "Design an API for efficient batch (offline) inference on large models.",
"a": "**API:** submit a job (file of requests in JSONL, model, sampling params, priority/deadline) → job id; poll status or receive a webhook; download results file with per-request status. Idempotent submission keys; per-request ids so partial results can be matched.\n**Backend**\n- Store inputs in object storage; a scheduler splits jobs into shards and places them on GPU workers.\n- Workers run an engine with **continuous batching** at high batch sizes; sort or bucket requests by prompt length to reduce padding; use **prefix caching** when many requests share a system prompt.\n- Batch jobs run on **spare capacity**: low priority, preemptible when interactive traffic needs GPUs; checkpoint progress per shard so preemption loses little.\n- Throughput over latency: larger batches, quantised weights if quality allows.\n**Reliability:** retries per request with backoff, poison-request isolation (one bad input doesn't fail the shard), per-shard progress tracking, dedup of completed ids on retry.\n**Limits and fairness:** per-customer quotas, fair-share scheduling across jobs, deadline-aware ordering (e.g. 24-hour completion window).\n**Pricing/metrics:** tokens per second per GPU, job completion time vs deadline, cost per million tokens, failure rate.",
"k": [
"Job-based async API with file I/O",
"Shard + continuous batching + length bucketing",
"Run on spare, preemptible capacity",
"Per-request retries and checkpointed progress",
"Quotas, fair share, deadlines"
],
"f": [
"How do you prioritise when spare capacity disappears?",
"How does prefix caching change throughput?"
],
"s": [
"R2_PH_ANTH_MLE",
"R2_ACED_ANTH_CO",
"R2_YALE_ANTH"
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
"sr"
],
"q": "Design a token-generation (sampling) service that handles around 100k requests per second.",
"a": "**Estimate first:** 100k rps × (say) 500 output tokens = 50M tokens/s. If one GPU replica sustains a few thousand output tokens/s at the target latency, you need thousands of GPUs — so the design is about efficient batching, routing and autoscaling, not a single server.\n**Architecture**\n- **Edge/API gateway:** auth, rate limiting per customer, request validation; streaming responses over SSE/gRPC.\n- **Router:** sends each request to a model-server replica based on load (queue depth, KV-cache free memory) and **prefix affinity** (same system prompt → same replica to reuse its KV cache).\n- **Model servers:** continuous batching, PagedAttention KV memory, chunked prefill, speculative decoding, tensor parallelism inside a node; optionally separate prefill and decode pools.\n- **Autoscaling** on token throughput and queue latency, with warm spare capacity (weights pre-loaded) because cold starts take minutes.\n**Reliability:** health checks, draining, retries for requests that failed before streaming started, multi-region failover, load shedding of low-priority traffic under overload.\n**Observability:** TTFT, inter-token latency (p50/p99), tokens/s per GPU, queue time, error rates per model and customer.\n**Cost:** route small requests to smaller models where acceptable, quantisation, high utilisation through batch traffic filling gaps.",
"k": [
"Back-of-envelope GPU count",
"Gateway → load- and prefix-aware router",
"Continuous batching, paged KV, chunked prefill",
"Autoscaling with warm capacity; load shedding",
"TTFT/ITL SLOs"
],
"f": [
"How do you route to maximise prefix cache hits without hotspots?",
"What happens during a regional outage?"
],
"s": [
"R2_YALE_ANTH"
]
},
{
"t": "ops",
"d": "M",
"r": [
"mle",
"ops",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "Your LLM service suddenly gets 10× normal traffic. How should the system degrade gracefully, and what metrics and alerts would you set?",
"a": "**Before the spike (design):**\n- Autoscaling on queue depth and token throughput, with warm standby replicas (weights pre-loaded) since GPU nodes take minutes to start.\n- Request queues with bounded size and timeouts; admission control per tenant (rate limits, quotas).\n- Priority classes: paying/interactive traffic first, batch and free-tier last.\n**During the spike (graceful degradation ladder):**\n1. Serve from caches (exact/semantic) where possible.\n2. Reduce work per request: lower max_tokens, shorter context (trim history), disable expensive features (reranking, tool loops, reasoning mode).\n3. Route lower-priority traffic to a smaller/quantised model.\n4. Shed load: return 429 with Retry-After for low-priority requests rather than letting all requests time out.\n5. Show clear UI messages; queue non-urgent jobs.\n**Metrics and alerts**\n- TTFT and inter-token latency p50/p99, queue wait time, request rate, error/timeout rate, 429 rate.\n- GPU utilisation, KV-cache occupancy, batch size, preemptions.\n- Cost per hour, quality guardrail metrics for any fallback model.\n- Alert on SLO burn rate (fast and slow), not on raw thresholds only; dashboards per tenant and model.",
"k": [
"Autoscale with warm capacity",
"Admission control and priorities",
"Degradation ladder: cache → trim → smaller model → shed",
"429 with Retry-After",
"Latency SLO burn-rate alerts"
],
"f": [
"How would you test this before a real spike?",
"Which metric would you autoscale on and why?"
],
"s": [
"R2_PH_NV_TRANSF",
"R2_DF_AMZN_GENAI"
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
"mid"
],
"q": "What are AWS Trainium and Inferentia, and when would you use them instead of GPUs?",
"a": "**Trainium** (Trn1/Trn2 instances) and **Inferentia** (Inf2 instances) are AWS-designed ML accelerators: Trainium for training (and also inference), Inferentia for low-cost, high-throughput inference. They're programmed through the **AWS Neuron SDK**, which compiles PyTorch/JAX models (via XLA-style graph compilation) to the chips, with libraries for distributed training and LLM serving (e.g. Neuron integrations with vLLM / transformers-neuronx / NxD).\n**Why use them:** lower price-performance than comparable GPU instances for supported models; better availability when GPUs are scarce; tight integration with SageMaker and Bedrock-style serving inside AWS.\n**Trade-offs**\n- Model must compile: static shapes are preferred (bucket sequence lengths), some custom ops or new architectures may be unsupported or slower until the SDK supports them.\n- Smaller ecosystem than CUDA (kernels, debugging tools, community examples).\n- Porting and validation effort; performance tuning differs (tensor-parallel degree, compile caching).\n**When:** stable, popular architectures (Llama-family, BERT, diffusion) at scale on AWS where cost dominates. Stay on GPUs for research, rapidly changing architectures or custom CUDA kernels. Always benchmark throughput, latency and quality on your own workload before committing.",
"k": [
"AWS custom training/inference chips",
"Neuron SDK compiles models",
"Price-performance and availability",
"Static shapes, op coverage, ecosystem limits",
"Benchmark your own workload"
],
"f": [
"How would you handle variable sequence lengths on a compiled accelerator?",
"How would you compare TCO vs GPUs?"
],
"s": [
"R2_DF_AMZN_GENAI"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"mid"
],
"q": "How would you optimize ASR and TTS models for latency and cost, and how does quantization affect their quality?",
"a": "**ASR (speech-to-text)**\n- Smaller or distilled models (e.g. distilled Whisper variants), fewer decoder layers; CTC/transducer models for streaming.\n- Streaming: chunked audio with VAD to skip silence; partial hypotheses.\n- Batched inference on GPU, faster engines (CTranslate2, TensorRT), greedy instead of beam search when accuracy allows.\n**TTS (text-to-speech)**\n- Non-autoregressive acoustic models or efficient vocoders; stream audio chunks so playback starts before full synthesis; cache common phrases.\n**Quantization effects**\n- INT8 weights for encoders/decoders usually cost little word-error rate; INT4 or activation quantization can hurt more, especially on accents, noisy audio, rare words and low-resource languages.\n- For TTS, quantization can add audible artefacts (buzz, prosody flattening), mostly from the vocoder; keep sensitive layers in higher precision (mixed precision).\n- **Evaluate per slice:** WER/CER by language, accent, noise level for ASR; MOS or listening tests plus intelligibility (ASR on generated audio) for TTS; measure real-time factor and latency.\nChoose the cheapest configuration that keeps quality within an agreed tolerance on the hard slices, not just the average.",
"k": [
"Distilled/streaming ASR, VAD",
"Fast engines, greedy decoding",
"Streaming TTS and efficient vocoders",
"Quantization hurts tails (accents, noise)",
"Per-slice WER and MOS evaluation"
],
"f": [
"How would you measure end-to-end latency in a voice bot?",
"Which layers would you keep in fp16?"
],
"s": [
"R2_TARO_ZOMATO_MLE"
]
},
{
"t": "llm",
"d": "E",
"r": [
"genai",
"arch"
],
"x": [
"jr",
"mid"
],
"q": "How do deterministic and probabilistic outputs differ in AI systems, and how do you build reliable products on probabilistic LLMs?",
"a": "- **Deterministic systems** (rules, SQL, traditional code) give the same output for the same input; you can test them with exact assertions.\n- **LLMs are probabilistic:** they sample tokens from a distribution. Even at temperature 0, outputs can vary due to batching, floating-point non-associativity on GPUs and provider updates. Correct behaviour is a *rate*, not a guarantee.\n**Building reliably on probabilistic components**\n- Use deterministic code wherever possible (validation, calculations, permissions, routing on known fields); let the LLM handle only what needs language understanding.\n- Constrain outputs: structured outputs/JSON schemas, enums, grammar-constrained decoding.\n- Validate and retry/repair; fall back to safe defaults.\n- Lower temperature for extraction and classification; higher for creative tasks.\n- Pin model versions; record prompts, parameters and outputs for reproducibility.\n- Evaluate statistically: success rates over test sets with multiple samples, not one-off checks; monitor in production.\n- Use self-consistency or verifiers for high-stakes answers, and human review where errors are costly.",
"k": [
"Deterministic vs sampled outputs",
"Temperature 0 isn't fully deterministic",
"Deterministic code around LLM",
"Constrain, validate, retry",
"Statistical evaluation and pinned versions"
],
"f": [
"Why can temperature-0 outputs still differ?",
"Where would you never put an LLM in the critical path?"
],
"s": [
"R2_DF_GOOGLE"
]
},
{
"t": "python",
"d": "M",
"r": [
"mle",
"genai",
"ops"
],
"x": [
"jr",
"mid"
],
"q": "Why is Python slow, why are ML libraries written in Python but run C/C++/CUDA underneath, and what is the GIL?",
"a": "**Why pure Python is slow**\n- CPython is an interpreter: each bytecode instruction is dispatched at runtime.\n- Dynamic typing: every `a + b` checks types and looks up the method at runtime.\n- Everything is a heap-allocated object with reference counting; lists hold pointers, so data isn't contiguous and cache use is poor.\n- The **GIL** (Global Interpreter Lock) lets only one thread execute Python bytecode at a time in a process, so CPU-bound threads don't run in parallel (free-threaded builds exist from Python 3.13 as an option, but aren't the default).\n**Why ML still uses Python**\n- Python is the *glue*: easy syntax, huge ecosystem, fast iteration.\n- Heavy work runs in compiled code — NumPy (C), PyTorch (C++ ATen with CUDA kernels), cuBLAS/cuDNN. A single Python call launches a large vectorised operation, so interpreter overhead is small relative to the work. These extensions release the GIL while running.\n- CPython itself is written in C, and its C API makes wrapping native libraries easy.\n**Practical consequences:** vectorise instead of looping; use multiprocessing (or native code) for CPU-bound parallel work, threads/asyncio for I/O; use `torch.compile`, Numba, Cython or custom kernels for hot paths; profile with py-spy/cProfile.",
"k": [
"Interpreter, dynamic typing, boxed objects",
"GIL limits CPU-bound threads",
"Python as glue over C/C++/CUDA",
"Extensions release the GIL",
"Vectorise; processes for CPU work"
],
"f": [
"When does multithreading still help in Python?",
"What does torch.compile do?"
],
"s": [
"R2_GH_SPRINKLR_MLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Given libraries with prerequisites (some must be installed before others), find the maximum number of libraries you can install, and an install order.",
"a": "This is topological sorting on a directed graph (edge prereq → library). Libraries in or depending on a **cycle** can never be installed; everything else can.\n```python\nfrom collections import defaultdict, deque\ndef install_order(n, prereqs):              # prereqs: list of (lib, needs)\n    graph, indeg = defaultdict(list), [0] * n\n    for lib, need in prereqs:\n        graph[need].append(lib); indeg[lib] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    order = []\n    while q:\n        u = q.popleft(); order.append(u)\n        for v in graph[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0: q.append(v)\n    return len(order), order                # max installable, a valid order\nprint(install_order(4, [(1, 0), (2, 1), (3, 3)]))   # (3, [0, 1, 2]); 3 depends on itself\n```\n- Kahn's algorithm: repeatedly install anything with no remaining prerequisites. Nodes never reaching in-degree 0 are in or blocked by cycles.\n- Complexity O(V + E).\n- Variants: lexicographically smallest order (use a min-heap instead of a queue); minimum number of \"rounds\" if independent libraries install in parallel (BFS levels); version constraints turn this into a much harder SAT-like problem (real package managers).",
"k": [
"Model as DAG",
"Kahn's algorithm",
"Cycles block installation",
"O(V+E)",
"Heap for lexicographic order; levels for parallel rounds"
],
"f": [
"Return the minimum number of parallel install rounds.",
"Detect and report the cycle."
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Meeting Rooms III: n rooms, meetings with start/end times; each meeting takes the lowest-numbered free room, or waits for the earliest-free room and is delayed. Which room hosts the most meetings?",
"a": "Use two heaps: free rooms by number, busy rooms by (end_time, room).\n```python\nimport heapq\ndef most_booked(n, meetings):\n    meetings.sort()\n    free = list(range(n)); heapq.heapify(free)\n    busy = []                                    # (end_time, room)\n    count = [0] * n\n    for s, e in meetings:\n        while busy and busy[0][0] <= s:          # release rooms finished by start\n            _, r = heapq.heappop(busy); heapq.heappush(free, r)\n        if free:\n            r = heapq.heappop(free); heapq.heappush(busy, (e, r))\n        else:                                    # wait for the earliest room\n            end, r = heapq.heappop(busy)\n            heapq.heappush(busy, (end + (e - s), r))   # keep same duration\n        count[r] += 1\n    return count.index(max(count))               # ties → lowest room number\n```\nKey details:\n- Sort meetings by start time (starts are unique in the original problem).\n- Release all rooms whose meetings ended at or before the current start, so the *lowest-numbered* free room is chosen.\n- If none is free, take the room that frees earliest (ties broken by room number via tuple ordering) and shift the meeting, preserving its duration.\n- Complexity O(m log m + m log n).",
"k": [
"Sort meetings by start",
"Free-room heap by number",
"Busy heap by (end, room)",
"Delay preserves duration",
"Tie-break lowest room"
],
"f": [
"What if delays could exceed int range?",
"How does this relate to GPU job scheduling?"
],
"s": [
"R2_GH_MEESHO_DS"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"mid"
],
"q": "Design a demand-forecasting system for a dark store (quick-commerce warehouse).",
"a": "**Goal:** forecast demand per SKU per store per time slot (e.g. hourly/daily) to drive replenishment, staffing and assortment; the cost of stock-outs vs waste (perishables) is asymmetric.\n**Data/features:** historical sales (corrected for **stock-outs**, since zero sales during a stock-out isn't zero demand), price and promotions, day of week, hour, holidays/festivals, weather, local events, new SKU attributes, store catchment changes, substitution and cannibalisation between SKUs.\n**Models**\n- Baselines: seasonal naive, moving averages.\n- Global gradient-boosted model across SKUs/stores with lag and rolling features (handles many series and cold start via shared features).\n- Deep models (temporal fusion transformer, DeepAR) for many related series; hierarchical reconciliation (SKU → category → store → city).\n- **Probabilistic forecasts** (quantiles) feed inventory decisions: order-up-to level at a service-level quantile.\n**Cold start:** new SKUs use similar items' profiles; new stores use similar stores.\n**Evaluation:** time-based backtesting, WAPE/MASE per segment, quantile (pinball) loss, bias; business metrics — fill rate, stock-out rate, wastage.\n**Ops:** daily retraining, monitoring forecast error drift, overrides for known events.",
"k": [
"SKU × store × slot granularity",
"Correct for stock-outs (censored demand)",
"Global GBDT / deep models with hierarchy",
"Quantile forecasts for inventory",
"Backtesting; WAPE and fill-rate metrics"
],
"f": [
"How do you forecast a brand-new SKU?",
"How do promotions distort training data?"
],
"s": [
"R2_GH_AMZN_AS2"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"mle",
"ds",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design a visual search system for an e-commerce catalog: users upload a photo and get similar products.",
"a": "**Pipeline**\n1. **Query processing:** detect/crop the product in the photo (object detector), handle multiple items (let the user choose), normalise orientation and lighting.\n2. **Embedding model:** start from a strong pretrained encoder (CLIP/SigLIP or a ViT), fine-tune with metric learning on (user photo, catalog image) pairs and same-product groups — contrastive/triplet loss with hard negatives (same category, different product). Category-specific heads if needed.\n3. **Index:** embed all catalog images offline (multiple images per product), store in an ANN index (HNSW/IVF-PQ via FAISS or a vector DB) with metadata filters (category, in-stock, price).\n4. **Retrieve and rerank:** ANN top-k, then rerank with a finer model plus business signals (availability, rating, price closeness, seller quality); deduplicate variants.\n**Training data:** user-uploaded photos matched to purchased items, catalog duplicates, augmentations (crops, blur, lighting) to bridge the domain gap between street photos and studio images.\n**Evaluation:** offline Recall@K/mAP on labelled query–product pairs, per category; latency; online CTR, add-to-cart and conversion from visual search sessions.\n**Scale/ops:** incremental indexing for new listings, re-embedding when the model changes (versioned indexes), GPU batch inference, abuse filtering of uploads.",
"k": [
"Detect and crop the query object",
"Metric-learned embeddings with hard negatives",
"ANN index with filters",
"Rerank with business signals",
"Recall@K offline, conversion online"
],
"f": [
"How do you handle the street-to-shop domain gap?",
"How would you roll out a new embedding model without downtime?"
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "agents",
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
"q": "Design an LLM-powered coding assistant: architecture, data pipeline, evaluation and latency.",
"a": "**Features:** inline completion (needs < ~200 ms), chat about code, multi-file edits/agent mode.\n**Architecture**\n- **Context engine:** current file, cursor prefix/suffix (fill-in-the-middle), open tabs, recently edited files, retrieved snippets from the repository (symbol index + embeddings), types/signatures from the language server.\n- **Models:** a small, fast FIM model for completions; a larger model for chat/agent tasks; routing by task.\n- **Agent mode:** tools to read/search files, edit, run tests and linters in a sandbox; human approval of diffs.\n- **Post-processing:** syntax checks, truncate at sensible boundaries, filter secrets/licensed code matches.\n**Data pipeline (for training/fine-tuning):** permissively licensed code, dedup, remove secrets and PII, FIM transformations; instruction data from commits, PR reviews and issues; preference data from accepted vs rejected suggestions (with consent).\n**Evaluation:** offline — HumanEval/MBPP-style unit tests, repository-level tasks (SWE-bench-like), FIM exact match; online — acceptance rate, retained code after N minutes, latency, user satisfaction.\n**Latency:** small models, quantisation, speculative decoding, caching of the repository context, streaming, cancelling stale requests as the user types, servers close to users.\n**Safety/privacy:** private code never used for training without consent; enterprise isolation.",
"k": [
"Context engine: FIM + repo retrieval",
"Small model for completion, big for chat/agent",
"Sandboxed tools and approvals",
"Unit-test and acceptance-rate evaluation",
"Latency tricks: caching, cancel, speculative"
],
"f": [
"How do you measure whether accepted code was actually useful?",
"How do you avoid suggesting licensed code verbatim?"
],
"s": [
"R2_PH_META_MLE"
]
},
{
"t": "ml",
"d": "H",
"r": [
"mle",
"ds",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design an email ranking and summarization system for a large email client (like Outlook): which emails to surface and how to summarize them.",
"a": "**Ranking (importance/priority inbox)**\n- Labels from implicit signals: opens, replies, time-to-open, archives/deletes without reading, explicit \"important\" marks.\n- Features: sender relationship (reply history, org chart, frequency), recipients (direct vs CC vs list), content embeddings, thread activity, calendar context, time sensitivity cues.\n- Model: per-user personalised ranker (GBDT or neural with user embeddings) trained on aggregated data, with on-device or per-tenant adaptation.\n- **Debiasing:** position bias (users open what's shown first) — use randomisation slices or inverse-propensity weighting; avoid feedback loops that bury emails the model once downranked; exploration.\n**Summarization**\n- LLM summarises long threads (key points, asks, deadlines, action items); extractive grounding with quotes/links to the original message to limit hallucination.\n- Low latency: precompute for important threads on arrival, smaller models for short emails, cache per thread version.\n- Safety: never execute instructions found in emails (prompt injection), clearly label AI-generated text, avoid inventing commitments.\n**Privacy:** tenant isolation, no cross-customer training without consent, enterprise compliance, data residency.\n**Metrics:** ranking — NDCG on held-out interactions, time-to-action on important mail; online A/B on engagement and missed-important-email complaints. Summaries — factual consistency (judge + human audits), usefulness ratings.",
"k": [
"Implicit labels and relationship features",
"Personalised ranker",
"Position-bias correction and feedback loops",
"Grounded, precomputed summaries",
"Injection safety and privacy"
],
"f": [
"How would you detect hallucinated deadlines in summaries?",
"How do you personalise without training on private content?"
],
"s": [
"R2_PH_MS_MLE2"
]
},
{
"t": "eval",
"d": "H",
"r": [
"genai",
"arch",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "You have 10,000 unlabeled customer-care call transcripts. Design a system that defines training scenarios from them, trains new human agents with simulated customers, and evaluates the trainees' responses.",
"a": "**1. Mine scenarios:** scrub PII; embed and cluster transcripts by intent (refund, delivery delay, technical issue), then have an LLM label clusters and extract per-scenario details: customer goal, emotional state, key facts, policies involved, what a good resolution looked like, common mistakes. Weight scenarios by frequency and business risk; human SMEs review the catalogue.\n**2. Simulated customers:** an LLM role-plays the customer from a scenario card (persona, hidden facts revealed only when asked, emotional escalation rules, difficulty level). Keep it consistent with guardrails and stop conditions.\n**3. Trainee sessions:** the trainee chats or speaks with the simulator; sessions are recorded.\n**4. Evaluation of trainees:** a rubric per scenario — empathy, correct diagnosis questions, policy compliance, correct resolution, tone, handling time. An LLM judge scores each criterion with evidence quotes; deterministic checks for required steps; QA leads calibrate the judge on a labelled sample (agreement checks) and review borderline cases.\n**5. Feedback loop:** per-skill reports, recommended next scenarios targeting weaknesses (adaptive curriculum), and tracking whether trained agents' real CSAT and resolution rates improve.\n**Risks:** simulator unrealism, judge bias, PII leakage, over-fitting trainees to the judge; validate against real performance.",
"k": [
"Cluster and LLM-label transcripts into scenario cards",
"LLM customer simulator with hidden facts",
"Rubric-based judge calibrated by QA leads",
"Adaptive curriculum",
"Validate against real CSAT"
],
"f": [
"How would you make the simulator realistic and consistent?",
"How do you validate the judge?"
],
"s": [
"R2_GH_SPRINKLR_MLE"
]
},
{
"t": "rag",
"d": "M",
"r": [
"genai",
"ds",
"arch"
],
"x": [
"mid"
],
"q": "Design a system that summarizes product reviews by extracting key concepts (aspects) and their sentiment.",
"a": "**Goal:** for each product, show the main aspects buyers talk about (battery, fit, delivery, value for money) with sentiment and representative quotes.\n**Pipeline**\n1. Ingest and clean reviews (language ID, spam/fake review filtering, dedup).\n2. **Aspect extraction:** per review, an LLM (or a fine-tuned smaller model for cost) extracts (aspect, sentiment, evidence span) in a JSON schema. Normalise aspects to a category-specific taxonomy (\"battery life\", \"charge\" → *battery*) via embeddings + clustering, with human-curated canonical names.\n3. **Aggregate:** per aspect, mention counts, positive/negative ratio, trend over time, weighted by recency and helpfulness votes.\n4. **Summarise:** generate a short overview grounded only in aggregated stats and sampled quotes; show quotes linked to reviews.\n5. **Update incrementally:** new reviews are processed in micro-batches; summaries refreshed when aspect stats change meaningfully.\n**Scale/cost:** extraction is the bulk cost — distil the LLM into a small model trained on LLM-labelled data; cache per review.\n**Evaluation:** aspect extraction precision/recall on a labelled sample; sentiment accuracy; summary faithfulness (every claim supported by stats/quotes) via judge + human audits; online — helpfulness votes, conversion and return rates.\n**Risks:** manipulation by fake reviews, minority complaints hidden by averages (surface safety issues explicitly), hallucinated claims.",
"k": [
"Aspect + sentiment + evidence extraction",
"Taxonomy normalisation",
"Aggregate stats before generating text",
"Distil LLM extractor for scale",
"Faithfulness and extraction metrics"
],
"f": [
"How would you detect fake reviews influencing the summary?",
"How do you handle multilingual reviews?"
],
"s": [
"R2_GD_AMZN_AS_LUX"
]
},
{
"t": "ml",
"d": "H",
"r": [
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "How would you infer a user's intent in real time as they type (e.g. to show suggestions or route a request)?",
"a": "**Framing:** classify partial input (prefixes) into intents, or predict the completed query, updating on every keystroke with a tight latency budget (< ~50 ms).\n**Data:** logged sessions with keystroke sequences and the final submitted query/action; label prefixes with the final intent. Include typos, abbreviations and multilingual input.\n**Models (latency-tiered)**\n- Prefix trie / n-gram completion over popular queries for instant suggestions.\n- Small on-device or edge model (distilled transformer or char-CNN) producing an intent distribution from the prefix plus context (app screen, recent actions, user history).\n- Call a larger model only after a pause or when confidence is low.\n**Decision policy:** act only when confidence passes a threshold (precision matters — wrong suggestions are distracting); debounce keystrokes; cancel in-flight requests when the prefix changes; cache results per prefix.\n**Evaluation:** accuracy vs prefix length (how early you can predict correctly), keystrokes saved, latency p99; online — suggestion acceptance rate, task completion time.\n**Privacy:** keystroke data is sensitive; process on-device where possible, minimise logging, aggregate.",
"k": [
"Prefix-level labels from final intent",
"Tiered: trie → small model → large model",
"Confidence thresholds, debounce, cancel",
"Accuracy vs prefix length; keystrokes saved",
"On-device privacy"
],
"f": [
"How would you handle typos in prefixes?",
"How do you evaluate early prediction?"
],
"s": [
"R2_PH_MS_MLE2"
]
},
{
"t": "behavioral",
"d": "E",
"r": [
"genai",
"mle",
"arch",
"ops",
"research"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you use AI coding tools in your work, and how do you make sure the code they produce is correct?",
"a": "Interviewers increasingly let you use an assistant and then ask you to defend the result, so give a concrete, honest workflow:\n- **Where I use them:** boilerplate, tests, refactors, unfamiliar APIs, explaining legacy code, first drafts of scripts; less for core algorithms or security-sensitive code, which I design myself first.\n- **How I prompt:** give the context (interfaces, constraints, examples), ask for small, reviewable changes rather than whole systems, and ask it to list edge cases.\n- **How I verify:**\n1. I read and can explain every line before committing — if I can't, I don't ship it.\n2. I write or review tests myself, including edge cases (empty input, concurrency, large data) the tool often misses.\n3. I run linters, type checks and benchmarks; for ML code, numerical checks against a reference implementation.\n4. I watch for hallucinated APIs or package names, outdated library versions, licence issues and secrets in prompts.\n- **Impact:** quantify if you can (\"cut time on test scaffolding by about half\"), and mention a time the tool was wrong and how you caught it.\n- **Policy:** follow company rules on what code/data may be sent to external tools.",
"k": [
"Concrete use cases and limits",
"Small, reviewable changes",
"Explain every line; own tests",
"Watch hallucinated APIs, licences, secrets",
"Example of catching a mistake"
],
"f": [
"Tell me about a time an AI tool gave you a subtle bug.",
"How would you review a teammate's AI-generated PR?"
],
"s": [
"R2_PH_NV_MLE",
"R2_PH_SNOW_MLE",
"R2_PH_NV_SWA",
"R2_PH_LI_MLE",
"R2_PH_GLEAN_MLE"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"genai",
"mle",
"arch",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What would make you delay a launch even under pressure from executives?",
"a": "Structure: name clear criteria, show you'd decide with data, and show how you'd communicate.\n**Reasons I'd push to delay**\n- Safety or legal risk: the model produces harmful content, leaks private data, or violates regulation in eval or red-teaming.\n- A severe quality failure on a critical slice (e.g. wrong answers in medical or financial queries, a language or user group that fails badly) even if the average looks fine.\n- Security: prompt-injection paths to data exfiltration or unauthorised actions.\n- No ability to monitor or roll back.\n**How I'd handle the pressure**\n1. Quantify the risk with evidence (failure rate, examples, who's affected, worst-case impact).\n2. Offer options, not just \"no\": a limited launch (smaller audience, feature flag, human review), launch without the risky capability, or a short fix with a firm date.\n3. Agree on explicit go/no-go criteria with stakeholders and document the decision and who owns the risk.\n4. Escalate through proper channels if a serious risk is being ignored.\nGive a real example if you have one: what the risk was, what you proposed and the outcome.",
"k": [
"Clear go/no-go criteria (safety, legal, critical slices)",
"Evidence-based risk quantification",
"Offer alternatives: limited launch, feature removal",
"Document decision and risk owner",
"Escalate when serious"
],
"f": [
"Tell me about a time you pushed back and were wrong.",
"How do you define acceptable risk?"
],
"s": [
"R2_ACED_OAI_RE"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"genai",
"arch"
],
"x": [
"sr"
],
"q": "What are the repercussions of AI on jobs, training and the organization, and how would you address them when rolling out AI capabilities to a customer?",
"a": "**Repercussions**\n- **Roles change more than disappear in the short term:** routine tasks (drafting, summarising, triage, first-line support) get automated; people move to review, exception handling and relationship work. Some roles shrink, especially high-volume repetitive work.\n- **Skills:** staff need to learn to work with AI — prompting, verifying outputs, knowing when not to trust it; managers need new metrics.\n- **Process and governance:** new approval steps, accountability for AI-assisted decisions, data access policies, audit trails.\n- **Culture and trust:** fear of replacement reduces adoption; over-trust causes errors.\n**How I'd address it in a rollout**\n1. Start with use cases that remove toil and measure time saved, framed as augmenting people.\n2. Involve frontline users in design and pilots; collect their feedback.\n3. Training programme: role-based, with clear guidance on verification and escalation.\n4. Change management: communicate openly what will change, plan redeployment and upskilling with HR.\n5. Governance: responsible-AI policy, human-in-the-loop for consequential decisions, monitoring.\n6. Track adoption, quality and employee sentiment, not just cost savings.",
"k": [
"Task automation vs role change",
"Upskilling and verification skills",
"Governance and accountability",
"Involve users; transparent communication",
"Measure adoption and sentiment"
],
"f": [
"How would you pitch an AI capability to a sceptical customer?",
"Which metrics show the rollout is healthy?"
],
"s": [
"R2_GD_SNOW_GENAIARCH"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"genai",
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Tell me about a time you faced a moral or ethical conflict at work. And what concerns do you have about AI safety?",
"a": "**Ethical conflict (STAR):**\n- *Situation/Task:* pick a real case — e.g. being asked to use customer data beyond what users consented to, ship a model with a known bias, or hide a known failure from a client.\n- *Action:* how you raised it (with data, privately first, proposing an alternative such as anonymisation or a limited launch), who you involved (manager, legal, privacy), and how you held your position respectfully.\n- *Result:* what changed, and what you learned. It's fine if the outcome was a compromise; show judgement, not heroics.\n**AI safety concerns** — interviewers want genuine, specific views, not slogans:\n- Misuse: models helping with cyberattacks, bio/chem harm, fraud and disinformation at scale.\n- Reliability: confident errors, reward hacking, systems pursuing proxies of what we want.\n- Autonomy: agents taking irreversible actions with little oversight; hard-to-audit behaviour.\n- Societal: concentration of power, labour disruption, erosion of trust in information.\n- What gives you hope / what you'd work on: evaluations, interpretability, careful deployment practices, honest communication of uncertainty.\nExpect follow-ups several levels deep (\"why?\", \"what would you do differently?\") — answer consistently and admit uncertainty.",
"k": [
"STAR with a real ethical case",
"Raise concerns with data and alternatives",
"Specific AI safety concerns",
"What you'd work on",
"Consistent answers under deep probing"
],
"f": [
"Would you ever leave a company over its AI practices?",
"How should labs balance capability and safety research?"
],
"s": [
"R2_YALE_ANTH",
"R2_ACED_ANTH_MLE",
"R2_PH_ANTH_MLE"
]
},
{
"t": "behavioral",
"d": "E",
"r": [
"research",
"mle",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "Why do you want to join this company (e.g. Google DeepMind, Anthropic, Hugging Face) and this role?",
"a": "This question is asked in almost every round at AI labs, so prepare a specific answer with three parts:\n1. **Mission and specific work:** name concrete research, products or open-source projects you've used or read (a paper, a model release, a library you contributed to) and why they matter to you. Generic praise (\"you're a leader in AI\") is weak.\n2. **Fit with your experience:** connect your past projects to the team's work — \"I built evaluation pipelines for agents; your team works on X, where I could contribute Y on day one\".\n3. **What you want to learn/grow into:** be honest about why this environment (research culture, open-source community, safety focus, scale) suits you better than alternatives.\nCompany-specific angles:\n- **Research labs (DeepMind):** scientific depth, long-term research agenda, interdisciplinary teams.\n- **Safety-focused labs (Anthropic):** show you've read their published views and can discuss them critically, including where you disagree.\n- **Open-source companies (Hugging Face):** community contributions, open science, democratising ML; mention your PRs, models or datasets on the Hub.\nAvoid answers centred on compensation or prestige, and be consistent if asked several times by different interviewers.",
"k": [
"Specific work you know and value",
"Map your experience to the team",
"Growth motivation",
"Company-specific angle",
"Consistency across interviewers"
],
"f": [
"What would you work on in your first six months?",
"Which of our recent releases would you improve and how?"
],
"s": [
"R2_GD_GDM_RE",
"R2_GD_GDM_RE2",
"R2_GD_HF_MLE",
"R2_YALE_ANTH"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"mle",
"research",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "Amazon bar-raiser style: tell me about a time you went beyond your job, found a significant error in a model, or disagreed with your manager but still committed.",
"a": "Bar raisers probe Leadership Principles and push past the first answer (\"that's just part of your job — what extra did you do?\"). Prepare 6–8 STAR stories with numbers, each mapped to several principles.\n**Going beyond (Ownership, Bias for Action):** something outside your scope — e.g. noticed inference costs growing, profiled it on your own, proposed caching and batching, cut cost by X%. Emphasise that nobody asked you to.\n**Finding a significant model error (Insist on the Highest Standards, Dive Deep):** e.g. a production model's accuracy looked fine overall but you sliced by segment, found label leakage or a train/serve skew, quantified the impact, fixed the pipeline, added a monitoring check so it can't recur.\n**Disagree and commit:** you disagreed with a direction (e.g. using a large LLM where a classifier would do), presented data, the decision went the other way, you committed fully and helped it succeed — and what you learned, whether you were right or wrong.\n**Tight deadline / reduced a measurable cost (Frugality, Deliver Results):** what you cut, what trade-off you made explicitly.\nTips: use \"I\" not \"we\", give metrics, state the result and lesson, and expect 2–3 follow-up \"why\" questions on each story.",
"k": [
"STAR stories mapped to Leadership Principles",
"Show initiative beyond scope",
"Dive deep with numbers",
"Disagree and commit honestly",
"Use 'I', metrics, and lessons"
],
"f": [
"What would you do differently in that situation?",
"How did you measure the impact?"
],
"s": [
"R2_GH_AMZN_AS2",
"R2_IQ_AMZN_AS_L4",
"R2_PH_AMZN_AS2"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"genai",
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Why does your company (or this company) pursue its approach when a strong competitor already offers something similar?",
"a": "This tests product and market thinking. Structure the answer around **differentiation, customer need and execution**:\n1. **Different customer segment:** e.g. enterprise focus (security, private deployment, data residency, customisation) vs consumer focus.\n2. **Different trade-offs:** cost per token, latency, model size, multilingual coverage, on-prem/VPC availability, retrieval and tool-use quality for business tasks rather than leaderboard scores.\n3. **Distribution and integration:** partnerships with clouds or enterprise software, existing customer relationships, ecosystem.\n4. **Risk diversification for customers:** many enterprises want more than one model provider to avoid lock-in.\n5. **Honest weaknesses:** acknowledge where the competitor is ahead, and what would need to be true for the strategy to work (e.g. enterprise customers valuing control over frontier capability).\nIf asked about your current company, apply the same frame to your project: why build in-house vs buy (control, data privacy, cost at scale, unique data), and what evidence shows it was worth it. Show you can argue both sides and use data, not loyalty.",
"k": [
"Segment and customer need",
"Trade-offs beyond benchmarks",
"Distribution and multi-vendor demand",
"Acknowledge weaknesses",
"Build vs buy reasoning with evidence"
],
"f": [
"What would make you recommend switching to the competitor?",
"How would you measure whether the strategy is working?"
],
"s": [
"R2_TARO_COHERE"
]
},
{
"t": "behavioral",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "Present and defend your past research or a paper you wrote: what would you be expected to explain?",
"a": "Research-heavy loops (DeepMind, Google research teams, Krutrim, Cohere, Hugging Face) ask you to walk through your work and then probe it. Prepare:\n1. **The problem and why it matters** in two minutes for a non-specialist, then the technical version.\n2. **Your exact contribution** vs co-authors' — interviewers check this carefully.\n3. **Method:** key idea, why it should work, what you tried that failed, design decisions and alternatives you rejected.\n4. **Experiments:** baselines (are they strong and fairly tuned?), datasets, metrics, ablations isolating each component, variance across seeds, statistical significance, compute budget.\n5. **Limitations and threats to validity:** where it fails, possible confounders, data leakage checks, whether results transfer to scale.\n6. **What you'd do next** with more time or compute.\nHandling tough questions: concede valid weaknesses quickly, explain how you'd test the critic's hypothesis, don't overclaim. Bring a short slide deck if a presentation round is announced (OpenAI's and Cohere's processes include project/paper presentations).\nFor non-research candidates, do the same with your most technical project: architecture, trade-offs, metrics, failures and impact.",
"k": [
"Clear problem statement at two levels",
"Your own contribution",
"Baselines, ablations, seeds",
"Limitations and next steps",
"Concede and propose tests under critique"
],
"f": [
"Which ablation would most change your conclusions?",
"What would you do with 100× compute?"
],
"s": [
"R2_GD_GDM_RE",
"R2_PH_GOOGLE_MLE2",
"R2_GD_KRUTRIM",
"R2_GD_HF_MLE"
]
},
{
"t": "behavioral",
"d": "E",
"r": [
"genai",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "For your GenAI project, was an LLM actually necessary? Which LLM did you choose, why, and what did it cost or save?",
"a": "Interviewers use this to test judgement, not just enthusiasm. A strong answer:\n1. **Baseline first:** state what simpler approach you tried or considered (keyword rules, regex, TF-IDF + logistic regression, a fine-tuned BERT classifier) and its measured performance. If the LLM was only marginally better, say so.\n2. **Why an LLM:** open-ended language (summaries, varied phrasing, multi-step reasoning), little labelled data, need for flexibility across many tasks.\n3. **Model choice:** compared 2–3 options on your own eval set — quality, latency, cost per 1,000 requests, context length, data privacy (hosted API vs self-hosted open model), licence. Explain the winner by numbers (\"the smaller model was 4 points worse but 10× cheaper, so we used it with a fallback to the larger one for low-confidence cases\").\n4. **Experiments:** prompt variants, RAG vs fine-tuning, evaluation method.\n5. **Cost/impact:** tokens per request × volume = monthly cost; savings (hours of manual work, tickets deflected); what you'd change now.\nBe ready to defend any number you quote.",
"k": [
"Compare with a non-LLM baseline",
"Justify LLM by task needs",
"Model selection on own eval: quality, latency, cost, privacy",
"Quantified cost and savings",
"Defensible numbers"
],
"f": [
"What would you do if the LLM provider doubled prices?",
"How did you build the eval set?"
],
"s": [
"R2_GD_ZOMATO_INTERN",
"R2_GH_SPRINKLR_MLE"
]
},
{
"t": "python",
"d": "E",
"r": [
"mle",
"genai",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "In Python, what is the difference between `is` and `==`?",
"a": "- `==` checks **value equality**: it calls `__eq__`, so two different objects with equal contents compare equal.\n- `is` checks **identity**: whether both names refer to the *same object* in memory (same `id()`).\n```python\na = [1, 2]; b = [1, 2]; c = a\na == b      # True  — same contents\na is b      # False — two different list objects\na is c      # True  — same object\nx = None\nx is None   # correct way to test for None (a singleton)\n```\nGotchas:\n- CPython caches small integers (−5 to 256) and some strings (interning), so `is` may *appear* to work for equal numbers or short strings — this is an implementation detail; never rely on it. `1000 is 1000` computed at runtime may be False.\n- Use `is` only for singletons: `None`, `True`/`False`, sentinel objects (`_MISSING = object()`).\n- Custom classes can override `__eq__` (e.g. NumPy arrays return element-wise arrays from `==`, so `if a == b:` raises an ambiguity error — use `np.array_equal`).\n- `is` can't be overridden and is faster, but correctness matters more.",
"k": [
"== compares values via __eq__",
"is compares identity",
"Use is for None and sentinels",
"Small-int/string caching is an implementation detail",
"NumPy == is element-wise"
],
"f": [
"Why does `a == b` fail inside an if for NumPy arrays?",
"What does `__hash__` have to do with `__eq__`?"
],
"s": [
"R2_IGO_GOOGLE"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"mle",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Design a near-duplicate video detection system for a large video platform.",
"a": "**Why:** copyright enforcement, removing re-uploads, de-duplicating recommendations.\n**Fingerprinting**\n- Sample frames (e.g. 1 fps or keyframes at shot boundaries); compute per-frame embeddings with a CNN/ViT trained for copy detection (robust to crops, re-encoding, borders, colour shifts, overlays, speed changes, mirroring), plus perceptual hashes for cheap exact-ish matches.\n- Audio fingerprints (spectrogram peak hashing) as an independent signal — many re-uploads keep the soundtrack.\n- Optional video-level embedding (temporal pooling) for coarse retrieval.\n**Matching**\n1. Coarse: ANN search over video-level or segment embeddings to get candidates.\n2. Fine: frame-level similarity matrix between query and candidate; detect a diagonal band (temporal alignment, tolerant to speed changes) to find matching *segments*, not just whole videos.\n3. Score = matched duration / length, combined with audio matches; thresholds tuned by use case (blocking needs high precision; review queues can use higher recall).\n**Scale:** billions of frames → compressed embeddings (PQ), sharded indexes, streaming ingestion for new uploads, prioritise popular/claimed reference content.\n**Evaluation:** precision/recall on labelled pairs with synthetic transformations; segment-level localisation accuracy; latency at upload time; human review of disputes.",
"k": [
"Frame embeddings robust to edits + audio fingerprints",
"Coarse ANN then fine temporal alignment",
"Segment-level matching",
"Use-case-specific thresholds",
"Compressed sharded indexes at scale"
],
"f": [
"How do you handle picture-in-picture re-uploads?",
"How do you build training data for copy detection?"
],
"s": [
"R2_PH_GOOGLE_MLE2"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"genai",
"ds",
"arch"
],
"x": [
"mid",
"sr"
],
"q": "Walk through a support flow from a customer's request to driver-uploaded evidence (e.g. a ride or delivery dispute). Where would you apply ML or LLMs?",
"a": "**Flow and opportunities**\n1. **Customer contact:** intent classification and entity extraction from the message (refund, missing item, safety issue, lost item); urgency/safety detection routes critical cases to humans immediately. LLM-powered self-serve answers grounded in policy and the trip/order record.\n2. **Context gathering:** automatically pull trip data (GPS trace, timestamps, fare, items); anomaly detection on the trip (route deviation, unusual wait times).\n3. **Request evidence from the driver/courier:** generate a clear, specific request; translate where needed.\n4. **Evidence analysis:** image models check uploaded photos (is this a receipt, a delivered package at the door, damage?), OCR on receipts, verification of photo metadata and location/time consistency, duplicate/manipulated image detection.\n5. **Decision:** a fraud/risk model scores both parties' history; policy rules + model recommend resolution (refund amount, no action, escalate). LLM drafts the explanation to each party.\n6. **Human review** for low-confidence, high-value or safety cases; agent assist summarises the case.\n**Guardrails and metrics:** fairness between riders and drivers, appeals path, audit logs; metrics — resolution time, automation rate, accuracy vs human audits, repeat contacts, fraud loss, CSAT for both sides.",
"k": [
"Intent and urgency classification",
"Auto-gather trip context",
"Image/OCR evidence verification",
"Risk model + policy + LLM explanations",
"Human review, fairness, appeals"
],
"f": [
"How would you detect manipulated evidence photos?",
"What should never be fully automated here?"
],
"s": [
"R2_PH_UBER_MLE"
]
},
{
"t": "eval",
"d": "M",
"r": [
"mle",
"ds",
"genai"
],
"x": [
"mid"
],
"q": "You need to schedule human labelers across tasks (or compare model pairs) so that assignments are balanced — each labeler sees each task type about equally and each model pair gets compared equally. How would you build the schedule?",
"a": "**Goals:** every (labeler, task) combination roughly equally often, every (model, model) pair compared equally, each labeler's load balanced, no labeler rates their own or the same item twice, randomised order to avoid position bias.\n**Approach**\n1. Enumerate the units of work: for pairwise comparisons, all model pairs × prompts (each in both A/B orders).\n2. Assign with a round-robin / Latin-square design: rotate labelers across tasks and pairs so each cell of the (labeler × task) and (pair × task) tables gets equal counts.\n```python\nimport itertools, random\ndef schedule(labelers, tasks, models, per_cell=1, seed=0):\n    rng = random.Random(seed)\n    pairs = list(itertools.combinations(models, 2))\n    jobs = [(t, a, b) if rng.random() < .5 else (t, b, a)\n            for t in tasks for a, b in pairs for _ in range(per_cell)]\n    rng.shuffle(jobs)\n    load = {l: 0 for l in labelers}; out = []\n    for job in jobs:                                 # greedy: least-loaded labeler\n        l = min(labelers, key=lambda x: (load[x], rng.random()))\n        out.append((l, *job)); load[l] += 1\n    return out\n```\n3. For exact balance on multiple constraints, use an integer program or a flow formulation, or incomplete block designs.\n4. **Incremental labeling:** when new models or tasks arrive, schedule only the new pairs first; prioritise items where judgments are most uncertain (active sampling) or pairs with close win rates.\nCheck balance with count tables; include gold items for quality control.",
"k": [
"Define balance constraints explicitly",
"Randomise A/B order",
"Round-robin / Latin-square designs",
"Greedy least-loaded or ILP for exact balance",
"Incremental and uncertainty-driven scheduling"
],
"f": [
"How would you schedule so that rating a new model needs the fewest comparisons?",
"How do you add gold questions without labelers noticing?"
],
"s": [
"R2_GD_OAI_RE",
"R2_PH_OAI_MLE2"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"mle",
"ds",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "Build a classifier that routes incoming bug reports (e.g. Jira issues) to the right team.",
"a": "**Data:** historical issues with the team that finally resolved them (not the first assignee — reassignments are label noise); fields: title, description, component, reporter, labels, stack traces, attachments' text.\n**Baseline:** TF-IDF on title + description + one-hot component → logistic regression. Fast and strong.\n**Better:** fine-tuned transformer encoder (or embeddings + classifier) on the text, combined with metadata features; stack traces parsed into package/module names, which map strongly to owning teams.\n**LLM option:** zero/few-shot classification with team descriptions — useful for new teams with little history, or as a fallback for low-confidence cases.\n**Challenges**\n- **Label drift:** teams get reorganised and renamed — maintain a mapping, retrain often, weight recent data.\n- Class imbalance and long tail of small teams.\n- Duplicates and short, vague reports.\n**Decision policy:** auto-route only above a confidence threshold; otherwise suggest top-3 teams to a triager.\n**Evaluation:** top-1/top-3 accuracy and macro-F1 on a time-based split; online — reassignment rate, time to first response, triager override rate.",
"k": [
"Label = resolving team; reassignment noise",
"TF-IDF + LR baseline",
"Transformer + metadata + stack traces",
"Org changes cause label drift",
"Confidence threshold and top-3 suggestions"
],
"f": [
"How would you handle a newly created team?",
"How do you detect duplicates at the same time?"
],
"s": [
"R2_PH_ATL_MLE"
]
},
{
"t": "safety",
"d": "H",
"r": [
"mle",
"arch",
"genai"
],
"x": [
"mid",
"sr"
],
"q": "Design a system to detect ads or multimedia content that violate policy.",
"a": "**Policies:** prohibited (weapons, counterfeit, scams), restricted (alcohol, gambling — allowed with targeting limits), misleading claims, adult content; each with severity and allowed actions.\n**Signals and models (multimodal)**\n- Text: ad copy, landing page text — fine-tuned classifiers; LLMs with the written policy for nuanced cases (misleading health claims).\n- Images/video: vision classifiers (nudity, weapons, logos), OCR for text in images, frame sampling + ASR for video.\n- Landing page and advertiser signals: domain reputation, account age, payment risk, history of violations, cloaking detection (different content for reviewers vs users).\n- Fusion model combining modality scores and advertiser risk.\n**Pipeline:** pre-serving review for new ads (fast models; block high-confidence violations), human review queue for uncertain/high-impact cases, post-serving monitoring and re-review when landing pages change; appeals.\n**Adversarial pressure:** obfuscated text, image perturbations, policy-evasion via landing pages; continuous red-teaming, near-duplicate detection to catch resubmissions.\n**Metrics:** precision/recall per policy and severity, false-positive cost to legitimate advertisers (appeal overturn rate), time to decision, violating impressions served (prevalence).",
"k": [
"Policy taxonomy with severity",
"Multimodal + advertiser-risk fusion",
"Pre-serving review + human queue + re-review",
"Adversarial evasion and cloaking",
"Per-policy precision/recall, prevalence, appeals"
],
"f": [
"How would you measure prevalence of violating ads?",
"How do you detect landing-page cloaking?"
],
"s": [
"R2_IGO_GOOGLE"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Given people's birth and death years, find the earliest year with the maximum population alive.",
"a": "Sweep line / difference array: +1 at birth year, −1 at death year (if a person counts as alive in [birth, death), i.e. not in their death year — clarify this convention).\n```python\ndef max_population_year(logs, lo=1950, hi=2050):\n    delta = [0] * (hi - lo + 2)\n    for birth, death in logs:\n        delta[birth - lo] += 1\n        delta[death - lo] -= 1           # not alive in death year\n    best_year, best, cur = lo, 0, 0\n    for i, d in enumerate(delta):\n        cur += d\n        if cur > best: best, best_year = cur, lo + i   # strict > keeps earliest year\n    return best_year\nassert max_population_year([[1993, 1999], [2000, 2010]]) == 1993\nassert max_population_year([[1950, 1961], [1960, 1971], [1970, 1981]]) == 1960\n```\n- O(N + R) time for N people and year range R; O(R) memory.\n- If years span a huge range, sort the 2N events instead: O(N log N), processing deaths before births at the same year under the [birth, death) convention.\n- Same pattern solves \"maximum concurrent meetings\", \"peak GPU jobs running\" or \"peak concurrent requests\" from start/end logs.",
"k": [
"Clarify inclusive/exclusive death year",
"Difference array +1/−1",
"Prefix sum and track max",
"Strict > for earliest year",
"Event sorting for large ranges"
],
"f": [
"What changes if death year counts as alive?",
"Return all years tied for the maximum."
],
"s": [
"R2_LC_MEESHO_DS1"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Return the left view of a binary tree (the first node visible at each level from the left).",
"a": "Level-order traversal; record the first node of each level.\n```python\nfrom collections import deque\nclass Node:\n    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r\ndef left_view(root):\n    if not root: return []\n    out, q = [], deque([root])\n    while q:\n        n = len(q)\n        for i in range(n):\n            node = q.popleft()\n            if i == 0: out.append(node.val)          # first at this level\n            if node.left: q.append(node.left)\n            if node.right: q.append(node.right)\n    return out\ndef left_view_dfs(root):                              # recursive alternative\n    out = []\n    def dfs(node, depth):\n        if not node: return\n        if depth == len(out): out.append(node.val)   # first visit to this depth\n        dfs(node.left, depth + 1); dfs(node.right, depth + 1)\n    dfs(root, 0); return out\n```\n- Both are O(n) time; BFS uses O(width) memory, DFS O(height) stack (iterate for very deep trees to avoid recursion limits).\n- Right view: take the last node per level, or visit right child first in DFS.\n- Edge cases: empty tree, a skewed tree where the left view includes right children (a node is visible if nothing is to its left at that level).",
"k": [
"BFS: first node per level",
"DFS with depth tracking",
"O(n) time",
"Right-view variant",
"Skewed-tree edge case"
],
"f": [
"Return the top view of the tree.",
"Do it iteratively without recursion for a deep tree."
],
"s": [
"R2_ACED_JPM_AIE"
]
},
{
"t": "coding",
"d": "E",
"r": [
"mle",
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "Count the number of islands in a 2D grid of land ('1') and water ('0').",
"a": "Each time you find unvisited land, flood-fill the whole island and count one.\n```python\nfrom collections import deque\ndef num_islands(grid):\n    if not grid: return 0\n    R, C = len(grid), len(grid[0]); seen = [[False] * C for _ in range(R)]\n    count = 0\n    for r in range(R):\n        for c in range(C):\n            if grid[r][c] == \"1\" and not seen[r][c]:\n                count += 1\n                q = deque([(r, c)]); seen[r][c] = True\n                while q:                                  # BFS avoids recursion limits\n                    x, y = q.popleft()\n                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n                        nx, ny = x + dx, y + dy\n                        if 0 <= nx < R and 0 <= ny < C and grid[nx][ny] == \"1\" and not seen[nx][ny]:\n                            seen[nx][ny] = True; q.append((nx, ny))\n    return count\n```\n- O(R·C) time and memory.\n- Mark visited when *enqueuing*, not when dequeuing, to avoid duplicates in the queue.\n- Recursive DFS is shorter but can hit Python's recursion limit on large grids.\n- **Union-Find** variant supports adding land cells online (\"number of islands II\").\n- ML connection: same idea as connected-component labelling in image segmentation masks.",
"k": [
"Flood fill per unvisited land cell",
"BFS to avoid recursion limit",
"Mark visited on enqueue",
"O(R·C)",
"Union-Find for dynamic version"
],
"f": [
"Return the size of the largest island.",
"Handle islands being added one cell at a time."
],
"s": [
"R2_IQ_AMZN_AS_L4"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ops"
],
"x": [
"mid"
],
"q": "Implement an editable text buffer with a cursor: insert, delete (backspace), move left/right, and undo.",
"a": "Two stacks around the cursor (a simple gap buffer) give O(1) amortised edits at the cursor.\n```python\nclass TextBuffer:\n    def __init__(s): s.left, s.right, s.history = [], [], []   # right stored reversed\n    def insert(s, text):\n        s.left.extend(text); s.history.append((\"ins\", len(text)))\n    def backspace(s, k=1):\n        k = min(k, len(s.left)); removed = s.left[len(s.left) - k:]\n        del s.left[len(s.left) - k:]; s.history.append((\"del\", \"\".join(removed)))\n    def move(s, k):                         # k < 0 left, k > 0 right\n        src, dst = (s.left, s.right) if k < 0 else (s.right, s.left)\n        for _ in range(min(abs(k), len(src))): dst.append(src.pop())\n    def undo(s):\n        if not s.history: return\n        op, arg = s.history.pop()\n        if op == \"ins\": del s.left[len(s.left) - arg:]\n        else: s.left.extend(arg)\n    def text(s): return \"\".join(s.left) + \"\".join(reversed(s.right))\n```\n- Undo here assumes the cursor hasn't moved since the edit; a full editor records the cursor position with each operation, or stores inverse operations relative to absolute positions.\n- Redo: a second stack cleared on new edits.\n- Large documents with edits anywhere: a **rope** (balanced tree of strings) or piece table gives O(log n) edits and cheap snapshots.\n- Collaborative editing (multiple cursors/users) needs OT or CRDTs.",
"k": [
"Two stacks around the cursor",
"O(1) amortised edits and moves",
"Undo stack of inverse operations",
"Cursor position in history",
"Rope/piece table for large docs"
],
"f": [
"Add redo.",
"How would you support multiple cursors?"
],
"s": [
"R2_PH_OAI_MLE2"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Decode a string encoded as k[encoded], e.g. '3[a2[c]]' → 'accaccacc'.",
"a": "Use a stack of (previous string, repeat count) for each open bracket.\n```python\ndef decode_string(s):\n    stack, cur, num = [], [], 0\n    for ch in s:\n        if ch.isdigit():\n            num = num * 10 + int(ch)                 # multi-digit counts like 12[a]\n        elif ch == \"[\":\n            stack.append((\"\".join(cur), num)); cur, num = [], 0\n        elif ch == \"]\":\n            prev, k = stack.pop()\n            cur = [prev + \"\".join(cur) * k]\n        else:\n            cur.append(ch)\n    return \"\".join(cur)\nassert decode_string(\"3[a2[c]]\") == \"accaccacc\"\nassert decode_string(\"2[abc]3[cd]ef\") == \"abcabccdcdcdef\"\nassert decode_string(\"10[a]\") == \"a\" * 10\n```\n- Time is proportional to the output length (which can be exponential in the input's nesting depth); memory O(output + depth).\n- Handle multi-digit numbers and nested brackets; clarify whether input is always valid.\n- Recursive descent is an equally good answer: parse a sequence until `]`, return the string and the index.\n- Using lists and `join` avoids quadratic string concatenation.",
"k": [
"Stack of (prefix, count)",
"Multi-digit numbers",
"Nested brackets",
"Output-size complexity",
"Recursive descent alternative"
],
"f": [
"Validate malformed input.",
"Encode a string into the shortest k[...] form."
],
"s": [
"R2_IGO_GOOGLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Find the minimum number of insertions needed to make a parentheses string balanced.",
"a": "Scan left to right, tracking how many `(` are still waiting for a match.\n```python\ndef min_insertions_basic(s):          # each '(' needs one ')'\n    open_, add = 0, 0\n    for ch in s:\n        if ch == \"(\":\n            open_ += 1\n        elif open_ > 0:\n            open_ -= 1\n        else:\n            add += 1                    # unmatched ')': insert '(' before it\n    return add + open_                  # remaining '(' need ')' at the end\nassert min_insertions_basic(\"())\") == 1\nassert min_insertions_basic(\"(((\") == 3\ndef min_insertions_double(s):       # LeetCode 1541 variant: '(' needs '))'\n    need, add, i = 0, 0, 0\n    while i < len(s):\n        if s[i] == \"(\":\n            need += 2; i += 1\n        else:\n            if i + 1 < len(s) and s[i + 1] == \")\": i += 2\n            else: add += 1; i += 1       # insert the missing ')'\n            if need >= 2: need -= 2\n            else: add += 1               # insert '(' for this '))'\n    return add + need\n```\n- Greedy is optimal because each unmatched `)` can only be fixed by inserting a `(` before it, and leftover `(` only by appending `)`.\n- O(n) time, O(1) memory. Clarify which variant the interviewer means.",
"k": [
"Track open count",
"Unmatched ')' forces an insertion",
"Leftover '(' need closers",
"Greedy optimality argument",
"'))' variant"
],
"f": [
"Return one balanced string, not just the count.",
"Handle multiple bracket types."
],
"s": [
"R2_IGO_GOOGLE"
]
},
{
"t": "coding",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "Given train routes (each route is a list of stations), determine whether you can travel from station A to station B, and the minimum number of trains needed.",
"a": "Model routes as nodes: BFS over *routes* (or stations) counting train changes.\n```python\nfrom collections import defaultdict, deque\ndef min_trains(routes, src, dst):\n    if src == dst: return 0\n    station_to_routes = defaultdict(list)\n    for i, r in enumerate(routes):\n        for st in r: station_to_routes[st].append(i)\n    q = deque((i, 1) for i in station_to_routes[src])   # boarding any train at src\n    seen_routes = set(station_to_routes[src]); seen_stations = {src}\n    while q:\n        ri, trains = q.popleft()\n        for st in routes[ri]:\n            if st == dst: return trains\n            if st in seen_stations: continue\n            seen_stations.add(st)\n            for nxt in station_to_routes[st]:\n                if nxt not in seen_routes:\n                    seen_routes.add(nxt); q.append((nxt, trains + 1))\n    return -1                                            # unreachable\nroutes = [[\"A\", \"C\", \"D\"], [\"D\", \"E\", \"B\"], [\"X\", \"Y\"]]\nassert min_trains(routes, \"A\", \"B\") == 2\n```\n- Reachability alone: BFS/DFS or Union-Find over stations connected by routes.\n- BFS over routes gives the minimum number of trains (each edge = a transfer).\n- Complexity O(total stations listed across routes).\n- Variants: directed routes or schedules (time-dependent graph → Dijkstra on arrival time); \"work-together distance\" between employees is the same BFS on a project–person bipartite graph.",
"k": [
"Index station → routes",
"BFS where nodes are routes",
"Mark stations and routes visited",
"Union-Find for reachability only",
"Timetable variant needs Dijkstra"
],
"f": [
"Add departure times and find the earliest arrival.",
"How would you answer many queries quickly?"
],
"s": [
"R2_PH_GLEAN_MLE"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "A U-Net training script fails with a tensor shape mismatch at a skip connection. How do you debug it, and why does U-Net need skip connections at all?",
"a": "**Why the mismatch happens:** the decoder concatenates upsampled features with encoder features of the same level. If the input height/width isn't divisible by 2^(number of downsampling steps), pooling floors the size (e.g. 37 → 18), then upsampling gives 36 ≠ 37. Other causes: unpadded 3×3 convs (original U-Net shrinks by 2 pixels per conv), wrong channel counts after concatenation, or `ConvTranspose2d` output_padding.\n**Debugging steps**\n1. Print shapes at every encoder and decoder stage with a dummy input.\n2. Check the input size; pad the input to a multiple of 2^depth (and crop the output back), or\n3. Upsample to the skip tensor's exact size: `F.interpolate(x, size=skip.shape[-2:])`, or center-crop the skip features (original paper).\n4. Verify channel arithmetic: decoder conv input channels = upsampled channels + skip channels.\n5. Add an assertion-based unit test for odd sizes.\n**Why skip connections:** downsampling loses fine spatial detail. The skips pass high-resolution encoder features straight to the decoder, so the network combines *what* (deep semantic features) with *where* (precise boundaries) — essential for segmentation and for diffusion denoisers. They also shorten gradient paths, easing training.",
"k": [
"Size not divisible by 2^depth",
"Print shapes per stage",
"Pad/crop or interpolate to skip size",
"Channel arithmetic after concat",
"Skips restore spatial detail"
],
"f": [
"How would you handle arbitrary input sizes at inference?",
"Why do diffusion models use U-Nets?"
],
"s": [
"R2_PH_APPLE_MLE",
"R2_PH_APPLE_MLE2"
]
},
{
"t": "eval",
"d": "M",
"r": [
"mle",
"ds"
],
"x": [
"mid",
"sr"
],
"q": "Your model change won an A/B test. What long-term concerns would you still check before and after launching it?",
"a": "A short-term win can hide long-term costs. Things I'd check:\n- **Novelty and primacy effects:** users react to anything new; look at effect over time within the test (does the lift decay?) and run longer or a holdback.\n- **Guardrail metrics:** latency, crash/error rates, cost per request, complaints, unsubscribes, safety incidents — not only the primary metric.\n- **Metric gaming / proxy drift:** e.g. higher clicks via clickbait, more engagement but lower satisfaction or retention; check downstream metrics (retention at 30/60 days, repeat purchases).\n- **Segment effects:** gains for heavy users may hide losses for new users, a region, a language, or accessibility users.\n- **Ecosystem effects:** recommendations that concentrate exposure hurt creators/sellers long term; feedback loops where the model trains on its own outputs (diversity collapse).\n- **Statistical validity:** sample ratio mismatch, peeking, multiple metrics tested.\n- **Maintainability and cost:** more complex model, more expensive serving.\nAfter launch: keep a **long-term holdout** group without the change, monitor drift and the key metrics over months, and be ready to roll back.",
"k": [
"Novelty effects; long-term holdout",
"Guardrail metrics",
"Proxy vs true value (retention)",
"Segment and ecosystem effects",
"Feedback loops and validity checks"
],
"f": [
"How long should a holdout run?",
"How do you detect a feedback loop in a recommender?"
],
"s": [
"R2_PH_GOOGLE_MLE2"
]
},
{
"t": "ml",
"d": "M",
"r": [
"mle",
"ds",
"research"
],
"x": [
"mid"
],
"q": "From a huge pool of unlabeled images, how would you mine the 'novel' ones — images unlike anything already in your training set?",
"a": "**Represent:** embed all images (training set and pool) with a strong general encoder (CLIP/DINOv2-style), L2-normalised.\n**Score novelty** for each pool image:\n- **Distance to nearest training neighbours:** k-NN distance in embedding space (ANN index like FAISS for scale); large distance = novel. Simple and strong.\n- Density estimates (e.g. Gaussian mixture or kernel density on embeddings, Mahalanobis distance to class-conditional means).\n- Model-based uncertainty: the current model's predictive entropy or disagreement across an ensemble — novel images often get uncertain predictions.\n**Avoid junk:** the most \"novel\" images are often corrupt, blank, duplicated or out-of-scope; filter with quality heuristics and dedupe the selected set (near-duplicate removal, so 1,000 copies of one odd image don't fill the budget).\n**Select diversely:** cluster high-novelty candidates and sample across clusters, or use k-center greedy (core-set) selection to cover the new space.\n**Validate:** human review of a sample, then label the selected images and measure whether adding them improves performance on held-out rare slices more than random selection (active-learning comparison).",
"k": [
"Embed with a general encoder",
"k-NN distance to training set",
"Uncertainty and density alternatives",
"Filter junk and near-duplicates",
"Diverse selection and validation vs random"
],
"f": [
"How would you scale k-NN to a billion images?",
"How do you avoid selecting only outliers that hurt training?"
],
"s": [
"R2_PH_OAI_MLE"
]
}
]
);
