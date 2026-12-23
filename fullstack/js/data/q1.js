window.QB = window.QB || []; window.QB.push(...[
 {
  "t": "html",
  "d": "E",
  "q": "What is semantic HTML and why does it matter?",
  "a": "Semantic HTML means using elements that describe their meaning: `<header>`, `<nav>`, `<main>`, `<article>`, `<button>`, instead of `<div>` for everything.\n- **Accessibility:** screen readers build a landmark and heading map from it, and a real `<button>` gives you focus, Enter/Space and a role for free.\n- **SEO:** crawlers understand the page structure better.\n- **Maintainability:** the markup explains itself.\nIn practice my rule is: reach for the native element first, and add ARIA only when no native element does the job.",
  "k": [
   "Elements carry meaning",
   "Accessibility and keyboard support for free",
   "SEO and readability",
   "Native element before ARIA"
  ],
  "f": [
   "Why is a clickable div worse than a button?",
   "section vs article?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "E",
  "q": "Explain the CSS box model. What does box-sizing: border-box change?",
  "a": "Every element is a box made of **content, padding, border and margin**.\n- With the default `content-box`, `width` covers only the content, so padding and border are added on top: 200px wide + 20px padding each side + 1px borders renders 242px.\n- With `border-box`, `width` includes padding and border, so the element stays 200px and the content shrinks.\nMost projects set `*, *::before, *::after { box-sizing: border-box }` globally because layout maths becomes predictable. Margin is always outside, and vertical margins of adjacent blocks can **collapse** into the larger one.",
  "k": [
   "Content, padding, border, margin",
   "content-box adds padding outside width",
   "border-box includes it",
   "Margin collapsing"
  ],
  "f": [
   "When do margins not collapse?",
   "outline vs border?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "M",
  "q": "Flexbox vs CSS Grid: when do you use which?",
  "a": "**Flexbox is one-dimensional**: it lays items out along a row or a column and is content-driven. I use it for navbars, button groups, centring, and pushing items apart.\n**Grid is two-dimensional**: rows and columns together, layout-driven. I use it for page layouts, dashboards and card galleries.\nA responsive gallery without media queries:\n```css\n.cards { display: grid; gap: 16px;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }\n```\nThey combine well: grid for the page, flex inside each card. `subgrid` helps when the insides of cards must line up with each other.",
  "k": [
   "Flex is 1D, grid is 2D",
   "Content-driven vs layout-driven",
   "auto-fit with minmax",
   "Combine them"
  ],
  "f": [
   "auto-fit vs auto-fill?",
   "What do flex-grow, shrink and basis do?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "E",
  "q": "How does CSS specificity work?",
  "a": "When several rules target the same property, the browser compares, in order: origin and `!important`, cascade layers, **specificity**, then source order.\nSpecificity is counted as (IDs, classes/attributes/pseudo-classes, elements):\n- `#nav` → (1,0,0)\n- `.menu a:hover` → (0,2,1)\n- `ul li` → (0,0,2)\nInline styles beat all selectors. `:where()` adds zero, `:is()` and `:not()` take their most specific argument.\nTo avoid specificity wars I keep selectors to one class (CSS Modules, BEM or Tailwind) and use `@layer` to put resets and vendor CSS below my own.",
  "k": [
   "IDs, classes, elements",
   "Source order breaks ties",
   "!important and inline",
   "Flat class selectors, @layer"
  ],
  "f": [
   "How would you override a third-party style without !important?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "M",
  "q": "Explain position: relative, absolute, fixed and sticky.",
  "a": "- **static**: default, normal flow.\n- **relative**: stays in flow, can be nudged, and becomes the containing block for absolute children.\n- **absolute**: removed from flow, positioned against the nearest positioned ancestor.\n- **fixed**: positioned against the viewport. Gotcha: an ancestor with `transform` or `filter` becomes its containing block instead.\n- **sticky**: behaves as relative until a scroll threshold, then sticks inside its parent. It fails when an ancestor has `overflow: hidden/auto` or when you forget `top`.\n`z-index` only competes inside the same **stacking context**, which is why a modal with z-index 9999 can still sit under a header.",
  "k": [
   "Relative keeps its space",
   "Absolute uses nearest positioned ancestor",
   "Transform breaks fixed",
   "Sticky needs top and no overflow ancestor",
   "Stacking context"
  ],
  "f": [
   "What creates a new stacking context?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "M",
  "q": "How do you build an accessible form with validation, such as a credit card form?",
  "a": "- Every input gets a real `<label for>`; group related ones with `<fieldset>` and `<legend>`.\n- Use the right `type`, `inputmode=\"numeric\"` and `autocomplete=\"cc-number\"` so mobile keyboards and autofill work.\n- Validate on blur and on submit, not on every first keystroke. Show the error next to the field, set `aria-invalid=\"true\"` and link it with `aria-describedby`.\n- On submit failure, move focus to the first invalid field.\n- Never rely on colour alone.\n- Format the card number in groups of four, strip non-digits, and run a **Luhn check**.\n- **Client validation is for UX only**; the server validates again. In production, card fields come from a payment provider's hosted iframe so card data never touches our servers (PCI scope).",
  "k": [
   "Labels and autocomplete",
   "aria-invalid and aria-describedby",
   "Focus first error",
   "Server validates too",
   "Luhn and PCI"
  ],
  "f": [
   "Write a regex for MM/YY.",
   "How do you announce an async error to a screen reader?"
  ],
  "s": [
   "SWIGGY"
  ]
 },
 {
  "t": "html",
  "d": "M",
  "q": "How do ARIA roles work, and how do you make a modal or dropdown accessible?",
  "a": "ARIA adds roles, states and names to the accessibility tree. It **does not add behaviour**, so if I put `role=\"button\"` on a div I still have to write the focus and keyboard handling.\n**Modal:** `role=\"dialog\"`, `aria-modal=\"true\"`, labelled by its title; move focus in on open, trap Tab inside, close on Escape, return focus to the trigger, make the background inert. The native `<dialog>` with `showModal()` gives most of this.\n**Dropdown/listbox:** `aria-expanded` and `aria-controls` on the trigger, arrow keys to move, Enter to select, Escape to close, type-ahead for long lists.\nI test with keyboard only, axe, and one real screen reader.",
  "k": [
   "ARIA has no behaviour",
   "Focus trap and restore",
   "Escape closes",
   "aria-expanded",
   "Test with keyboard and axe"
  ],
  "f": [
   "What is an aria-live region?",
   "Why is \"no ARIA better than bad ARIA\"?"
  ],
  "s": [
   "RZP_HN"
  ]
 },
 {
  "t": "html",
  "d": "E",
  "q": "How do you make a page responsive?",
  "a": "- Set `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`.\n- Write **mobile-first** CSS and add complexity with `min-width` media queries.\n- Use fluid units: `%`, `fr`, `rem`, and `clamp(1rem, 2.5vw, 1.5rem)` for type.\n- Let grid and flex wrap do most of the work before adding breakpoints.\n- Serve images with `srcset` and `sizes`, and set width and height to avoid layout shift.\n- Use **container queries** when a component must adapt to its parent rather than the screen.\n- Tap targets around 44px, and test on a real phone.",
  "k": [
   "Viewport meta",
   "Mobile-first min-width",
   "Fluid units and clamp",
   "srcset",
   "Container queries"
  ],
  "f": [
   "em vs rem?",
   "Media query vs container query?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "H",
  "q": "What happens in the browser from HTML to pixels? What are reflow and repaint?",
  "a": "The **critical rendering path**:\n1. Parse HTML → DOM; parse CSS → CSSOM. CSS blocks rendering; a plain `<script>` blocks parsing.\n2. Combine into the render tree (visible nodes only).\n3. **Layout (reflow):** compute sizes and positions.\n4. **Paint:** fill pixels into layers.\n5. **Composite:** the GPU assembles the layers.\nChanging geometry (`width`, `top`, font size) triggers layout → paint → composite. Changing `color` triggers paint. Changing `transform` or `opacity` can be composite-only, which is why I animate those.\n**Layout thrashing** is reading `offsetHeight` right after writing styles in a loop, forcing synchronous layout every time. Fix: batch reads, then writes, or use `requestAnimationFrame`.",
  "k": [
   "DOM + CSSOM → render tree",
   "Layout, paint, composite",
   "transform/opacity are cheap",
   "Layout thrashing"
  ],
  "f": [
   "script async vs defer?",
   "What does content-visibility do?"
  ],
  "s": []
 },
 {
  "t": "html",
  "d": "E",
  "q": "What is the difference between async and defer on a script tag?",
  "a": "Both download without blocking the HTML parser; they differ in **when they run**.\n- No attribute: parsing stops while the script downloads and executes.\n- `async`: runs as soon as it arrives, order not guaranteed. Good for independent scripts such as analytics.\n- `defer`: runs after parsing finishes, in document order, before `DOMContentLoaded`. Good for app code.\n- `type=\"module\"` is deferred by default.",
  "k": [
   "Both download in parallel",
   "async runs immediately, unordered",
   "defer runs after parsing, ordered",
   "module defers"
  ],
  "f": [
   "Where would you use preload vs prefetch?"
  ],
  "s": []
 },
 {
  "t": "js",
  "d": "E",
  "q": "What is the difference between var, let and const?",
  "a": "- **Scope:** `var` is function-scoped, `let` and `const` are block-scoped.\n- **Hoisting:** all three are hoisted, but `var` is initialised to `undefined`, while `let`/`const` stay in the **temporal dead zone** and throw a ReferenceError if used early.\n- **Reassignment:** `const` cannot be reassigned, but the object it points to can still be mutated.\n- `var` can be redeclared, and at top level of a script it becomes a property of `window`.\nClassic output question:\n```js\nfor (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3\nfor (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0 1 2\n```\n`let` creates a new binding per iteration. My default is `const`, then `let`, never `var`.",
  "k": [
   "Function vs block scope",
   "Temporal dead zone",
   "const is not immutable",
   "Loop closure output"
  ],
  "f": [
   "How do you make an object immutable?",
   "Fix the var loop without let."
  ],
  "s": [
   "TCS",
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "Explain the event loop, call stack, microtasks and macrotasks.",
  "a": "JavaScript runs on one thread with one **call stack**. Slow work (timers, network) is handled by the host, which queues callbacks. The event loop runs when the stack is empty:\n1. Run one macrotask (script, `setTimeout`, I/O, UI event).\n2. Drain **all microtasks** (promise callbacks, `queueMicrotask`, `MutationObserver`).\n3. Let the browser render if needed, then repeat.\n```js\nconsole.log(1);\nsetTimeout(() => console.log(2), 0);\nPromise.resolve().then(() => console.log(3));\nconsole.log(4);\n// 1 4 3 2\n```\nTwo consequences: a long synchronous function freezes the UI, and an endless chain of microtasks starves rendering. Code after `await` runs as a microtask.",
  "k": [
   "Single thread and call stack",
   "Microtasks drain before next macrotask",
   "Output 1 4 3 2",
   "Long tasks block UI"
  ],
  "f": [
   "Where does async/await fit?",
   "How does Node's event loop differ?"
  ],
  "s": [
   "INFY_MD",
   "TCS",
   "RZP_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "What is a closure? Give a practical use and a pitfall.",
  "a": "A closure is a function that **remembers the variables of the scope where it was created**, even after that outer function has returned.\n```js\nfunction counter() {\n  let n = 0;\n  return { inc: () => ++n, get: () => n };\n}\n```\n`n` is private; only the returned functions can touch it.\n**Uses:** private state, debounce/throttle, memoize, currying, event handlers, and React hooks.\n**Pitfalls:** stale closures in React effects (an interval that keeps reading the first render's state), and memory held alive because a long-lived callback closes over a large object.",
  "k": [
   "Function plus lexical scope",
   "Private state example",
   "Debounce/memoize",
   "Stale closure and memory"
  ],
  "f": [
   "Write once(fn).",
   "How do you fix a stale closure in setInterval?"
  ],
  "s": [
   "INFY_MD",
   "RZP_MD"
  ]
 },
 {
  "t": "js",
  "d": "E",
  "q": "What is hoisting?",
  "a": "Before running a scope, the engine creates its bindings, so declarations behave as if they moved to the top.\n- **Function declarations** are hoisted with their body, so you can call them earlier.\n- **var** is hoisted as `undefined`.\n- **let, const, class** are hoisted but uninitialised (temporal dead zone).\n- **Function expressions** follow their variable: calling a `var fn = function(){}` early gives \"fn is not a function\".\n```js\nfoo(); // works\nbar(); // TypeError: bar is not a function\nfunction foo() {}\nvar bar = () => {};\n```",
  "k": [
   "Bindings created before execution",
   "Function declarations fully hoisted",
   "var undefined",
   "TDZ for let/const/class"
  ],
  "f": [
   "What does typeof x print in the TDZ?"
  ],
  "s": [
   "INFY_MD",
   "RZP_MD"
  ]
 },
 {
  "t": "js",
  "d": "E",
  "q": "What is the difference between == and ===?",
  "a": "`===` compares type and value with no conversion. `==` converts first, following coercion rules: `'5' == 5` is true, `0 == ''` is true, `null == undefined` is true, `[] == false` is true.\n`NaN` equals nothing, including itself, so use `Number.isNaN`. Objects compare by reference in both.\nI always use `===`; the only `==` I accept is `x == null`, which checks null or undefined together. `Object.is` differs from `===` only for `NaN` and `-0`, and it is what React uses to compare state.",
  "k": [
   "Strict vs coercing",
   "null == undefined",
   "NaN",
   "Objects by reference",
   "Object.is"
  ],
  "f": [
   "What does [] + {} give?",
   "List the falsy values."
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "Shallow copy vs deep copy: how do you make each?",
  "a": "A **shallow copy** duplicates only the top level; nested objects are still shared. Spread, `Object.assign`, `slice` and `Array.from` are shallow.\nA **deep copy** duplicates everything:\n- `structuredClone(obj)`: built in, handles Dates, Maps, Sets and cycles, but throws on functions and drops prototypes.\n- `JSON.parse(JSON.stringify(obj))`: loses `undefined` and functions, turns Dates into strings, throws on cycles.\n- Lodash `cloneDeep` for odd cases.\nIn React or Redux I usually don't want a deep copy: I copy only the path that changed (or use Immer), so unchanged branches keep their reference and memoization works.",
  "k": [
   "Nested references shared",
   "Spread is shallow",
   "structuredClone",
   "JSON pitfalls",
   "Copy only the changed path"
  ],
  "f": [
   "Write a deepClone that handles cycles."
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "Promises vs async/await. How do you handle errors and run things in parallel?",
  "a": "A promise is an object for a future value: pending → fulfilled or rejected. `async/await` is syntax on top: an async function always returns a promise, and `await` pauses that function without blocking the thread.\n**Errors:** `try/catch` around `await`, or `.catch`. `fetch` only rejects on network failure, so I check `res.ok`.\n**Parallel:** don't await in sequence when calls are independent.\n```js\nconst [user, orders] = await Promise.all([getUser(id), getOrders(id)]);\n```\n- `Promise.all`: fails fast on the first rejection.\n- `Promise.allSettled`: waits for all, reports each result.\n- `Promise.race`: first to settle; `Promise.any`: first to fulfil.\n`forEach` does not wait for async callbacks; use `for...of` or `Promise.all(arr.map(...))`.",
  "k": [
   "Three states",
   "try/catch and res.ok",
   "Promise.all for independent calls",
   "allSettled, race, any",
   "forEach pitfall"
  ],
  "f": [
   "Implement Promise.all.",
   "How do you cancel a fetch?"
  ],
  "s": [
   "TCS",
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "How does the this keyword work? What do call, apply and bind do?",
  "a": "`this` depends on **how a function is called**, not where it is written:\n1. `new Fn()` → the new object\n2. `fn.call(obj)` / `apply` / `bind` → obj\n3. `obj.fn()` → obj\n4. plain `fn()` → `undefined` in strict mode, `window` otherwise\n**Arrow functions** ignore all this and take `this` from the surrounding scope, which is why they suit callbacks and not object methods.\n`call(ctx, a, b)` and `apply(ctx, [a, b])` invoke immediately; `bind(ctx)` returns a new function for later.\nCommon bug: passing `obj.method` as a callback loses `this`. Fix with an arrow wrapper or bind.",
  "k": [
   "Call-site decides",
   "Four binding rules",
   "Arrows are lexical",
   "call/apply now, bind later"
  ],
  "f": [
   "Write a polyfill for bind."
  ],
  "s": []
 },
 {
  "t": "js",
  "d": "M",
  "q": "Explain prototypes and prototypal inheritance.",
  "a": "Every object has an internal link to another object, its **prototype**. When a property isn't found on the object, the engine walks up the chain until `null`.\n```js\nfunction User(name) { this.name = name; }\nUser.prototype.hi = function () { return `Hi ${this.name}`; };\nclass Admin extends User { ban() {} }\n```\n`Admin` instance → `Admin.prototype` → `User.prototype` → `Object.prototype` → `null`. Methods live once on the prototype, so instances share them.\n`class` is mostly syntax over this. `prototype` is a property of functions; `__proto__` (better, `Object.getPrototypeOf`) is the link on an instance.",
  "k": [
   "Lookup walks the chain",
   "Shared methods",
   "class is syntax over prototypes",
   "prototype vs __proto__"
  ],
  "f": [
   "hasOwn vs in?",
   "Implement instanceof."
  ],
  "s": [
   "INFY_GD",
   "RZP_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "What is the difference between debounce and throttle? Implement debounce.",
  "a": "**Debounce** waits until calls stop for N ms, then runs once: search-as-you-type, autosave. **Throttle** runs at most once every N ms while calls continue: scroll, resize, mouse move.\n```js\nfunction debounce(fn, wait = 300) {\n  let t;\n  function debounced(...args) {\n    clearTimeout(t);\n    t = setTimeout(() => fn.apply(this, args), wait);\n  }\n  debounced.cancel = () => clearTimeout(t);\n  return debounced;\n}\n```\nPoints I mention: it keeps `this` and arguments, it uses a closure for the timer, and in React I create it with `useMemo` or `useRef` so it isn't rebuilt each render, and cancel it on unmount.",
  "k": [
   "Debounce waits for silence",
   "Throttle limits rate",
   "Closure holds the timer",
   "Preserve this and args",
   "Cancel on unmount"
  ],
  "f": [
   "Add a leading-edge option.",
   "Implement throttle."
  ],
  "s": [
   "RZP_MD",
   "RZP_ML"
  ]
 },
 {
  "t": "js",
  "d": "E",
  "q": "Explain map, filter and reduce.",
  "a": "All three iterate without mutating the original.\n- `map` transforms each item and returns an array of the **same length**.\n- `filter` keeps items whose callback is truthy.\n- `reduce` folds the array into **one value** of any shape.\n```js\nconst total = cart.filter(i => i.inStock)\n                  .map(i => i.price * i.qty)\n                  .reduce((s, x) => s + x, 0);\n```\nAlways pass reduce an initial value, or an empty array throws. Use `forEach` only for side effects. For grouping, `Object.groupBy` now exists natively.",
  "k": [
   "Non-mutating",
   "Same length vs subset vs one value",
   "Initial value for reduce",
   "Chaining"
  ],
  "f": [
   "Implement map using reduce."
  ],
  "s": [
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "H",
  "q": "How does memory management work in JavaScript, and what causes memory leaks?",
  "a": "The engine uses **mark-and-sweep** garbage collection: anything reachable from the roots (globals, the stack, closures in use) stays; the rest is freed. A leak is therefore memory you no longer need that is **still reachable**.\nCommon causes:\n- Timers and event listeners never removed\n- Subscriptions and sockets left open when a component unmounts\n- Unbounded caches or arrays in module scope (very common in Node)\n- Detached DOM nodes held by a variable\n- Closures capturing large objects\n**Finding it:** Chrome DevTools Memory tab, take heap snapshots before and after repeating an action, compare retained objects. In Node: `--inspect` or `heapdump`, and watch heap used over time.\n**Fixing it:** cleanup in effects, `AbortController`, LRU caches with limits, `WeakMap` for metadata keyed by objects.",
  "k": [
   "Mark-and-sweep, reachability",
   "Listeners, timers, caches",
   "Heap snapshot comparison",
   "Cleanup and WeakMap"
  ],
  "f": [
   "When would you use WeakRef?"
  ],
  "s": [
   "RZP_MD",
   "INFY_MD"
  ]
 },
 {
  "t": "js",
  "d": "M",
  "q": "What is event bubbling, capturing and delegation?",
  "a": "An event travels in three phases: **capture** from window down to the target, **target**, then **bubble** back up. Listeners run on bubble by default; pass `{ capture: true }` for the first phase.\n**Delegation** uses bubbling: one listener on the parent handles many children, including ones added later.\n```js\nlist.addEventListener('click', e => {\n  const item = e.target.closest('[data-id]');\n  if (item) select(item.dataset.id);\n});\n```\n`stopPropagation` stops the travel; `preventDefault` stops the browser's default action. `focus` and `blur` don't bubble, `focusin`/`focusout` do. React attaches its listeners at the root container, which is delegation.",
  "k": [
   "Capture, target, bubble",
   "One listener on the parent",
   "closest()",
   "stopPropagation vs preventDefault"
  ],
  "f": [
   "target vs currentTarget?"
  ],
  "s": []
 },
 {
  "t": "js",
  "d": "E",
  "q": "What is the difference between null, undefined and undeclared?",
  "a": "- **undefined**: declared but no value assigned, a missing property, or a function with no return.\n- **null**: a deliberate \"no value\" set by the developer.\n- **undeclared**: never declared; reading it throws a ReferenceError (except `typeof x`, which gives \"undefined\").\n`typeof null` is `\"object\"`, a historic bug. Default parameters apply for `undefined` but not `null`. `??` falls back for both, unlike `||`, which also catches `0` and `''`.",
  "k": [
   "undefined is unset",
   "null is deliberate",
   "typeof null",
   "?? vs ||"
  ],
  "f": [
   "Why can 0 || 10 cause a bug?"
  ],
  "s": []
 },
 {
  "t": "js",
  "d": "M",
  "q": "Compare localStorage, sessionStorage, cookies and IndexedDB.",
  "a": "- **Cookies**: about 4KB, sent with every matching request, can be `HttpOnly`, `Secure`, `SameSite`. Best for session identifiers.\n- **localStorage**: about 5MB, synchronous strings, persists until cleared. Preferences, drafts.\n- **sessionStorage**: same API, but per tab and gone when it closes.\n- **IndexedDB**: large, asynchronous, structured data and blobs. Offline apps.\nSecurity point interviewers wait for: anything readable by JavaScript can be stolen through XSS, so I don't keep long-lived tokens in localStorage; an `HttpOnly` cookie is safer, with CSRF protection.",
  "k": [
   "Size and lifetime",
   "Cookies go to the server",
   "HttpOnly vs XSS",
   "IndexedDB for large data"
  ],
  "f": [
   "How do two tabs stay in sync?"
  ],
  "s": []
 },
 {
  "t": "js",
  "d": "M",
  "q": "CommonJS vs ES modules?",
  "a": "- **CommonJS:** `require`/`module.exports`, loaded synchronously at run time, exports are values on an object. Node's original format.\n- **ES modules:** `import`/`export`, static structure resolved before execution, live bindings, works in browsers, supports top-level `await`.\nBecause ESM is static, bundlers can **tree-shake** unused exports. In Node, `\"type\": \"module\"` or `.mjs` enables it. ESM can import CommonJS; current Node versions can also `require()` ESM as long as it has no top-level await.",
  "k": [
   "require vs import",
   "Runtime vs static",
   "Tree shaking",
   "type: module"
  ],
  "f": [
   "What is a circular dependency and how does each system behave?"
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "E",
  "q": "Why use TypeScript over JavaScript?",
  "a": "TypeScript adds a static type system that is checked at build time and erased at run time.\n- Catches typos, wrong shapes and missing null checks before running.\n- Refactoring and autocomplete become safe across a large codebase.\n- Types document contracts between frontend and backend.\nCosts: a build step, some learning, and types that can lie. Types **don't validate runtime data**, so API responses still need a schema check, for example with Zod, from which I infer the type.",
  "k": [
   "Compile-time checks, erased at run time",
   "Safer refactoring",
   "Doesn't validate API data",
   "Zod at boundaries"
  ],
  "f": [
   "What does strict mode turn on?"
  ],
  "s": [
   "DEL_FS"
  ]
 },
 {
  "t": "ts",
  "d": "E",
  "q": "interface vs type: which do you use?",
  "a": "Both describe object shapes. Differences:\n- `interface` can be **extended and merged** (declaring it twice merges), good for public library contracts.\n- `type` can also express **unions, tuples, mapped and conditional types**.\n```ts\ninterface User { id: string; name: string }\ntype Status = 'idle' | 'loading' | 'error';\ntype UserRow = User & { status: Status };\n```\nI use `interface` for object contracts and `type` for unions and compositions, and mostly follow the codebase's convention.",
  "k": [
   "Interfaces merge",
   "Types do unions",
   "extends vs intersection",
   "Consistency"
  ],
  "f": [
   "When is declaration merging useful?"
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "M",
  "q": "What are generics? Write a typed example.",
  "a": "Generics let a function or type work with many types while **keeping the relationship** between input and output.\n```ts\nasync function getJson<T>(url: string, parse: (x: unknown) => T): Promise<T> {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  return parse(await res.json());\n}\nfunction prop<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\n```\n`K extends keyof T` is a **constraint**: only real keys are allowed, and the return type is exact. With `any` you'd lose that link.",
  "k": [
   "Type parameters keep relationships",
   "Constraints with extends",
   "keyof and T[K]",
   "Better than any"
  ],
  "f": [
   "Type a generic Table component in React."
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "E",
  "q": "any vs unknown vs never?",
  "a": "- `any` switches type checking off; anything goes, and it spreads.\n- `unknown` accepts any value but you must **narrow it** before use. Right for `catch` errors and parsed JSON.\n- `never` is a type with no values: functions that always throw, or impossible branches.\n`never` gives exhaustive checks:\n```ts\ndefault: { const _x: never = action; throw new Error('Unhandled'); }\n```\nAdd a new action type and this line stops compiling until you handle it.",
  "k": [
   "any disables checks",
   "unknown needs narrowing",
   "never for exhaustiveness"
  ],
  "f": [
   "How do you type a caught error?"
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "M",
  "q": "Explain utility types you use often: Partial, Pick, Omit, Record.",
  "a": "- `Partial<T>`: all properties optional (PATCH payloads)\n- `Required<T>`, `Readonly<T>`\n- `Pick<T, 'id' | 'name'>`: keep some keys\n- `Omit<T, 'password'>`: drop some keys (public user DTO)\n- `Record<Role, Permission[]>`: a map that must cover every role\n- `ReturnType<typeof fn>`, `Awaited<T>`: derive from code\nThey are mapped types underneath: `type Partial<T> = { [K in keyof T]?: T[K] }`. The benefit is one source of truth: change `User`, and every derived type follows.",
  "k": [
   "Partial for updates",
   "Pick/Omit for DTOs",
   "Record covers all keys",
   "Mapped types underneath"
  ],
  "f": [
   "Write DeepPartial.",
   "What does satisfies do?"
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "M",
  "q": "What is a discriminated union and why is it useful for UI state?",
  "a": "A union where each member has a common literal field, so checking it narrows the type.\n```ts\ntype State<T> =\n  | { status: 'loading' }\n  | { status: 'error'; error: string }\n  | { status: 'ok'; data: T };\n```\nNow `data` exists only when `status === 'ok'`. Compare it with separate `isLoading`, `error`, `data` flags, where eight combinations are possible and most make no sense. **Making invalid states unrepresentable** removes a whole class of bugs.",
  "k": [
   "Common literal tag",
   "Narrowing by switch",
   "Impossible states removed"
  ],
  "f": [
   "How do type guards (x is Foo) work?"
  ],
  "s": []
 },
 {
  "t": "ts",
  "d": "H",
  "q": "How do you share types between the frontend and backend?",
  "a": "Options, from tightest to loosest coupling:\n1. **Monorepo package** of Zod schemas used by both; types are inferred and the server validates with the same schema.\n2. **tRPC**: the client infers types straight from server procedures. Great when both sides are TypeScript and one team.\n3. **OpenAPI**: the backend publishes a spec, CI generates a typed client. Best when the backend is Java or Python, or has several consumers.\n4. **GraphQL codegen** from schema and queries.\nFor a Spring or FastAPI backend I choose OpenAPI generation and fail CI if the generated client is out of date, which catches breaking changes before release.",
  "k": [
   "Shared schema package",
   "tRPC for TS-only",
   "OpenAPI codegen across languages",
   "CI check"
  ],
  "f": [
   "How do you roll out a breaking change?"
  ],
  "s": []
 },
 {
  "t": "react",
  "d": "E",
  "q": "What is the Virtual DOM and how does reconciliation work?",
  "a": "The virtual DOM is a tree of plain JavaScript objects describing the UI. On a state change React:\n1. **Renders**: calls components to get a new tree.\n2. **Reconciles**: compares it with the previous tree. Different element type → replace the subtree; same type → update changed props; lists are matched by **key**.\n3. **Commits**: applies the minimal DOM changes in one batch.\nSince React 16 this runs on **Fiber**, which splits rendering into units that can be paused and prioritised.\nThe honest point: the virtual DOM isn't faster than perfect hand-written DOM code. Its value is that I describe the UI as a function of state and get good-enough updates automatically.",
  "k": [
   "Tree of JS objects",
   "Diff by type and key",
   "Render vs commit",
   "Fiber is interruptible"
  ],
  "f": [
   "Why is array index a bad key?",
   "Does a re-render always change the DOM?"
  ],
  "s": [
   "TCS",
   "INFY_JS"
  ]
 },
 {
  "t": "react",
  "d": "E",
  "q": "Why do lists need keys, and why is index a bad key?",
  "a": "Keys tell React **which item is which** between renders, so it can move, keep or remove the right component along with its state.\nWith the index as key, if you insert at the top, every item's key shifts: React keeps the old component instances and changes their props, so an input's typed text or a checkbox stays with the wrong row.\nUse a stable id from the data. Index is acceptable only when the list never reorders, inserts or filters and items hold no state. Changing a key on purpose is a clean way to **reset** a component: `<Form key={userId} />`.",
  "k": [
   "Identity across renders",
   "Index breaks on insert/reorder",
   "Stable ids",
   "Key to reset state"
  ],
  "f": [
   "What about Math.random() as a key?"
  ],
  "s": []
 },
 {
  "t": "react",
  "d": "M",
  "q": "Explain the main React hooks and the rules of hooks.",
  "a": "- `useState`: local state. `useReducer`: complex transitions.\n- `useEffect`: synchronise with something outside React (subscriptions, timers, network).\n- `useRef`: mutable value that doesn't re-render, or a DOM node.\n- `useMemo` / `useCallback`: cache a value / a function between renders.\n- `useContext`: read a context.\n- `useTransition`, `useDeferredValue`: keep the UI responsive.\n**Rules:** call hooks at the top level (never in conditions or loops), and only from components or custom hooks. React matches hooks to stored state **by call order**, so a conditional hook would shift everything after it.",
  "k": [
   "Purpose of each hook",
   "Top level only",
   "Call order is the reason",
   "Custom hooks share logic"
  ],
  "f": [
   "Write useDebounce.",
   "What does React 19's use() change?"
  ],
  "s": [
   "TCS",
   "INFY_GD"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "How does useEffect work? Common mistakes?",
  "a": "The effect runs **after paint**, whenever a dependency changed (compared with `Object.is`). The returned cleanup runs before the next effect and on unmount.\n```jsx\nuseEffect(() => {\n  const ctrl = new AbortController();\n  fetch(`/api/users/${id}`, { signal: ctrl.signal })\n    .then(r => r.json()).then(setUser)\n    .catch(e => { if (e.name !== 'AbortError') setError(e); });\n  return () => ctrl.abort();\n}, [id]);\n```\nMistakes:\n- Missing dependencies → stale values\n- Object or function dependencies created each render → infinite loop\n- No cleanup → leaks and **race conditions** where an old response overwrites a new one\n- Using an effect to compute derived state; just compute it during render\n- Effects for things a click handler should do\nIn development, Strict Mode runs effects twice to expose missing cleanup. For data I prefer TanStack Query or a framework loader.",
  "k": [
   "Runs after paint",
   "Dependency comparison",
   "Cleanup",
   "Race conditions",
   "Don't derive state in effects"
  ],
  "f": [
   "Why does my effect run twice in development?"
  ],
  "s": []
 },
 {
  "t": "react",
  "d": "M",
  "q": "useLayoutEffect vs useEffect? useMemo vs useCallback?",
  "a": "**useEffect** runs after the browser paints. **useLayoutEffect** runs synchronously after the DOM update but **before paint**, so I use it to measure an element and reposition it (tooltip) without a flicker. It blocks painting, so keep it small.\n**useMemo(fn, deps)** caches the **result** of a function; **useCallback(fn, deps)** caches the **function itself**; it equals `useMemo(() => fn, deps)`.\nThey help when a calculation is truly expensive, or when a stable reference is needed for a `React.memo` child or an effect dependency. Everywhere else they add noise. The React Compiler now inserts this memoization automatically where it's enabled.",
  "k": [
   "After vs before paint",
   "Measure DOM in layout effect",
   "Value vs function",
   "Only with memo or expensive work"
  ],
  "f": [
   "Show a case where useCallback does nothing useful."
  ],
  "s": [
   "UST"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "What is prop drilling, and how do you manage state in React?",
  "a": "Prop drilling is passing a prop through components that don't use it. Before reaching for a library I try **composition** (pass children) and keeping state close to where it's used.\nThen I choose by the kind of state:\n- **Local UI state:** `useState` / `useReducer`\n- **Shared, rarely changing** (theme, user, locale): Context\n- **Shared, frequently changing:** Zustand or Redux Toolkit, with selectors\n- **Server data:** TanStack Query or RTK Query for caching, retries, invalidation\n- **Filters, page, tab:** the URL\nContext isn't a full state manager: every consumer re-renders when its value changes, so split contexts and memoize the value.",
  "k": [
   "Composition first",
   "Classify the state",
   "Server state is different",
   "Context re-renders all consumers",
   "URL state"
  ],
  "f": [
   "Redux Toolkit vs Zustand?"
  ],
  "s": [
   "INFY_JS",
   "INFY_MD"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "How does Redux work, and when would you use it?",
  "a": "One store, **unidirectional flow**: UI dispatches an **action** → a pure **reducer** returns new state → subscribed components with changed selectors re-render. Async work goes in middleware (thunks, sagas, or RTK Query).\nModern Redux means **Redux Toolkit**: `createSlice` generates actions and uses Immer so you can write \"mutating\" code safely; `configureStore` sets up DevTools and thunk.\nI use it when a lot of client state is shared across distant features, many actions affect the same state, or time-travel debugging and strict patterns help a large team. For mostly server data, a query library removes most of the need.",
  "k": [
   "Store, action, reducer",
   "Pure reducers",
   "Redux Toolkit and Immer",
   "Selectors",
   "Not for server cache alone"
  ],
  "f": [
   "Why must reducers be pure?",
   "Thunk vs saga?"
  ],
  "s": [
   "INFY_JS"
  ]
 },
 {
  "t": "react",
  "d": "H",
  "q": "Tell me about a React performance optimisation you did. How do you find and fix slow renders?",
  "a": "I measure first with the **React Profiler** (what rendered and why) and the browser Performance tab.\nTypical fixes, in the order I try them:\n1. **Move state down** or pass children, so a keystroke doesn't re-render the page.\n2. `React.memo` on expensive children, with stable props.\n3. **Virtualise** long lists (TanStack Virtual, react-window).\n4. Split context, or select slices from a store.\n5. `useDeferredValue` / `useTransition` for heavy filtering.\n6. **Code-split** routes and heavy widgets with `lazy` and `Suspense`.\n7. Debounce input-driven network calls.\nHow I'd tell the story: \"Our orders table froze while typing in the filter. The profiler showed 2,000 rows rendering per keystroke. I moved the input state down, virtualised the rows and memoized the row component. I verified it with the profiler and INP before and after.\" Use your own project's numbers.",
  "k": [
   "Profile first",
   "State colocation",
   "memo with stable props",
   "Virtualisation",
   "Code splitting",
   "Before/after metric"
  ],
  "f": [
   "Why did React.memo not work in your case?"
  ],
  "s": [
   "INFY_GD"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "Explain the React component lifecycle in class and function components.",
  "a": "Three phases: mount, update, unmount.\n- **Mount:** `constructor` → `render` → `componentDidMount`. In functions: `useEffect(fn, [])`.\n- **Update:** `shouldComponentUpdate` → `render` → `componentDidUpdate`. In functions: `useEffect(fn, [deps])`, and `React.memo` for skipping.\n- **Unmount:** `componentWillUnmount`. In functions: the cleanup function.\nHooks change the mindset: instead of \"what happens at each moment\", an effect says \"keep this external thing in sync with these values\", and cleanup sits next to setup. Error boundaries (`componentDidCatch`) still need a class or a library.",
  "k": [
   "Mount, update, unmount",
   "Mapping to useEffect",
   "Cleanup on unmount",
   "Think synchronisation"
  ],
  "f": [
   "Which lifecycle methods are deprecated and why?"
  ],
  "s": [
   "INFY_GD",
   "INFY_MD"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "What is an error boundary, and what does it not catch?",
  "a": "A component that catches errors thrown **while rendering** its children and shows a fallback instead of unmounting the whole app. It needs a class with `static getDerivedStateFromError` (render fallback) and `componentDidCatch` (log to Sentry), or the `react-error-boundary` package.\nIt does **not** catch errors in event handlers, async code such as `setTimeout` or fetch callbacks, server rendering, or in the boundary itself. For those use try/catch and set error state, or call `showBoundary`.\nI place them per route and around risky widgets, so one broken chart doesn't take down the dashboard, with a \"Try again\" that resets the boundary.",
  "k": [
   "Catches render errors of children",
   "Not events, async, SSR",
   "Per route or widget",
   "Log and reset"
  ],
  "f": [
   "How does it work with Suspense?"
  ],
  "s": [
   "EPAM"
  ]
 },
 {
  "t": "react",
  "d": "M",
  "q": "How do you design and test a custom hook?",
  "a": "A custom hook extracts **stateful logic**, not UI; each caller gets its own state.\n```jsx\nfunction useDebouncedValue(value, ms = 300) {\n  const [v, setV] = useState(value);\n  useEffect(() => {\n    const t = setTimeout(() => setV(value), ms);\n    return () => clearTimeout(t);\n  }, [value, ms]);\n  return v;\n}\n```\n**Testing:** `renderHook` from Testing Library with fake timers.\n```jsx\nvi.useFakeTimers();\nconst { result, rerender } = renderHook(({ v }) => useDebouncedValue(v), { initialProps: { v: 'a' } });\nrerender({ v: 'b' });\nexpect(result.current).toBe('a');\nact(() => vi.advanceTimersByTime(300));\nexpect(result.current).toBe('b');\n```\nIf the hook only makes sense with a component, I test through the component instead.",
  "k": [
   "Shares logic, not state",
   "Cleanup",
   "renderHook and act",
   "Fake timers"
  ],
  "f": [
   "When is a plain function better than a hook?"
  ],
  "s": [
   "EPAM"
  ]
 },
 {
  "t": "react",
  "d": "E",
  "q": "Controlled vs uncontrolled components?",
  "a": "**Controlled:** React state is the source of truth: `value` plus `onChange`. Good for instant validation, conditional fields, formatting.\n**Uncontrolled:** the DOM keeps the value; read it with a ref or `FormData` on submit. Less code and fewer re-renders; file inputs are always uncontrolled.\nFor large forms I use React Hook Form (uncontrolled underneath, so typing doesn't re-render the form) with a Zod schema. Switching an input from `undefined` to a value causes the \"uncontrolled to controlled\" warning; initialise with `''`.",
  "k": [
   "State vs DOM as the source",
   "File inputs",
   "React Hook Form",
   "undefined warning"
  ],
  "f": [
   "How would you build a dynamic form from JSON?"
  ],
  "s": []
 },
 {
  "t": "react",
  "d": "H",
  "q": "What are Server Components, and how do they differ from SSR?",
  "a": "**SSR** renders client components to HTML on the server for a fast first paint, but their JavaScript still ships and **hydrates**.\n**React Server Components** run only on the server and never ship their code. They can `await` a database directly and send a serialised tree. They can't use state, effects or browser events; interactive parts are marked `'use client'`.\nBenefits: smaller bundles, no client-side fetch waterfall, secrets stay on the server. Rules: props passed to client components must be serialisable, and a server component can be passed **as children** to a client component but not imported by it.\nThey work together: server components are included in the SSR HTML too.",
  "k": [
   "RSC code never ships",
   "SSR hydrates",
   "No state/effects in RSC",
   "use client boundary",
   "Serialisable props"
  ],
  "f": [
   "What causes a hydration mismatch?"
  ],
  "s": []
 },
 {
  "t": "react",
  "d": "M",
  "q": "What is new in React 18 and 19 that you have used?",
  "a": "**React 18:** concurrent rendering via `createRoot`, **automatic batching** everywhere, `useTransition`, `useDeferredValue`, streaming SSR with Suspense, `useId`.\n**React 19:** **Actions** (`<form action={fn}>`), `useActionState`, `useOptimistic`, `useFormStatus`, the `use()` API to read promises and context, `ref` as a normal prop, stable Server Components, document metadata in components.\nThe **React Compiler** memoizes automatically at build time.\nBe ready to go deep on one. A good one is `useTransition`: it marks an update as non-urgent, so typing stays responsive while a heavy list re-renders.",
  "k": [
   "createRoot and batching",
   "Transitions",
   "Actions and optimistic UI",
   "use()",
   "Compiler"
  ],
  "f": [
   "useTransition vs debounce?"
  ],
  "s": []
 }
]);
