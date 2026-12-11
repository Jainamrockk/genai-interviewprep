/* GenAI Interview Prep — single-page app, no build step, all data stays in the browser (localStorage). */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");

  // ───────── data prep ─────────
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "q" + h.toString(36); };
  // Roles and experience levels. Questions without explicit tags get them from topic and difficulty.
  const ROLES = { genai: "GenAI / AI Engineer", mle: "LLM / ML Engineer", arch: "AI / Solutions Architect", ds: "Data Scientist", ops: "MLOps / LLMOps", research: "AI Research / Applied Scientist", prompt: "Prompt Engineer / AI Product" };
  const LEVELS = { fresher: "Fresher / intern", jr: "1–3 years", mid: "3–6 years", sr: "6+ years / lead" };
  const TOPIC_ROLES = { llm: ["genai","mle","research","ds"], tok: ["genai","mle","ds","research"], prompt: ["genai","prompt"], rag: ["genai","mle","arch"], vdb: ["genai","mle","arch"],
    ft: ["mle","research","genai","ds"], agents: ["genai","arch","prompt"], eval: ["genai","mle","prompt","ds"], infer: ["mle","ops","arch"], ops: ["ops","genai","arch"],
    safety: ["genai","arch","prompt"], ml: ["ds","mle","research"], python: ["genai","mle","ds"], multimodal: ["genai","research","mle"], behavioral: Object.keys(ROLES),
    coding: ["genai","mle","ds","research"], nlp: ["ds","mle","research"], cloud: ["genai","ops","arch"], frameworks: ["genai","arch","prompt"] };
  const DIFF_LEVELS = { E: ["fresher","jr"], M: ["jr","mid"], H: ["mid","sr"] };
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const seenQ = new Set();
  const QB = (window.QB || []).filter(q => { const k = norm(q.q); if (seenQ.has(k)) return false; seenQ.add(k); return true; })
    .map(q => ({ ...q, id: hash(q.q), r: (q.r && q.r.length) ? q.r : (TOPIC_ROLES[q.t] || ["genai"]), x: (q.x && q.x.length) ? q.x : DIFF_LEVELS[q.d] || ["jr","mid"] }));
  // Merge company guides that share a name (reports gathered from different sites).
  (() => { const by = {}; const out = [];
    for (const c of window.COMPANIES || []) { const k = c.name.toLowerCase(); if (!by[k]) { by[k] = { ...c, src: [...(c.src || [])], rounds: [...(c.rounds || [])], tips: [...(c.tips || [])] }; out.push(by[k]); }
      else { const m = by[k]; m.src.push(...(c.src || []).filter(x => !m.src.includes(x))); m.rounds.push(...(c.rounds || [])); m.tips.push(...(c.tips || [])); if (c.role && !m.role.includes(c.role)) m.role += ', ' + c.role; } }
    window.COMPANIES = out; })();
  const COMPANIES = window.COMPANIES;
  const seenM = new Set();
  const MCQS = (window.MCQ || []).filter(m => { const k = norm(m[1]); if (seenM.has(k)) return false; seenM.add(k); return true; });
  const mcqRoles = m => TOPIC_ROLES[m[0]] || ["genai"];
  const mcqLevels = m => DIFF_LEVELS[m[5] || "M"];
  const roleSel = (id, v = "") => `<select id="${id}"><option value="">Any role</option>${Object.entries(ROLES).map(([k, n]) => `<option value="${k}" ${v === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  const levelSel = (id, v = "") => `<select id="${id}"><option value="">Any experience</option>${Object.entries(LEVELS).map(([k, n]) => `<option value="${k}" ${v === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  const fitsRL = (q, r, x) => (!r || q.r.includes(r)) && (!x || q.x.includes(x));
  const QBY = Object.fromEntries(QB.map(q => [q.id, q]));
  const TOP = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  const SRC = window.SOURCES;
  const companyOf = key => (SRC[key] && SRC[key].type !== "list") ? SRC[key].label.split(" · ")[0] : null;
  const allCompanies = [...new Set(QB.flatMap(q => (q.s || []).map(companyOf).filter(Boolean)))].sort();
  const DIFF = { E: "Easy", M: "Medium", H: "Hard" };

  // ───────── storage ─────────
  const KEY = "gaiprep.v1";
  const def = { status: {}, notes: {}, bookmarks: {}, cards: {}, quiz: [], mock: [], stories: [], plan: null, planDone: {}, ats: { resume: "", jd: "" }, theme: null, streak: { last: null, count: 0 } };
  let S;
  try { S = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = { ...def }; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  function touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (S.streak.last === today) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1;
    S.streak.last = today; save();
  }

  // ───────── helpers ─────────
  const escH = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function md(text) {
    const blocks = []; let t = escH(text);
    t = t.replace(/```(\w*)\n([\s\S]*?)```/g, (_, l, code) => { blocks.push(`<pre><code>${code.replace(/\n$/, "")}</code></pre>`); return `\u0000${blocks.length - 1}\u0000`; });
    const lines = t.split("\n"); let html = "", list = null;
    const inline = s => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
    const close = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const raw of lines) {
      const l = raw.trimEnd();
      let m;
      if ((m = l.match(/^\u0000(\d+)\u0000$/))) { close(); html += blocks[+m[1]]; continue; }
      if ((m = l.match(/^\s*[-•]\s+(.*)/))) { if (list !== "ul") { close(); html += "<ul>"; list = "ul"; } html += `<li>${inline(m[1])}</li>`; continue; }
      if ((m = l.match(/^\s*\d+\.\s+(.*)/))) { if (list !== "ol") { close(); html += "<ol>"; list = "ol"; } html += `<li>${inline(m[1])}</li>`; continue; }
      close();
      if (l.trim()) html += `<p>${inline(l)}</p>`;
    }
    close();
    return html.replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[+i]);
  }
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 2200); }
  function srcChips(keys, full) {
    if (!keys || !keys.length) return `<span class="chip chip-muted" title="No company-attributed report found; appears across public question lists">Commonly asked</span>`;
    const seen = new Set(); let out = "";
    keys.forEach(k => {
      const s = SRC[k]; if (!s) return;
      const name = s.type === "list" ? s.site : s.label.split(" · ")[0];
      if (seen.has(name) && !full) return; seen.add(name);
      const cls = s.type === "list" ? "chip-list" : "chip-co";
      out += `<a class="chip ${cls}" href="${s.url}" target="_blank" rel="noopener" title="${escH(s.label)} — ${escH(s.site)} (${s.type === "review" ? "candidate review" : s.type === "guide" ? "interview guide from candidate reports" : s.type === "experience" ? "first-person interview report" : "public question list"})">${escH(name)}</a>`;
    });
    return out;
  }
  const statusOf = id => S.status[id] || "new";

  // ───────── router ─────────
  const routes = {};
  function go() {
    const [path, qs] = (location.hash.slice(1) || "/").split("?");
    const params = Object.fromEntries(new URLSearchParams(qs || ""));
    (routes[path] || routes["/"])(params);
    $$("#nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + path));
    document.body.classList.remove("nav-open");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", go);

  // ───────── dashboard ─────────
  routes["/"] = () => {
    const known = QB.filter(q => statusOf(q.id) === "known").length;
    const review = QB.filter(q => statusOf(q.id) === "review").length;
    const lastQuiz = S.quiz.slice(-5);
    const avgQuiz = lastQuiz.length ? Math.round(lastQuiz.reduce((a, b) => a + b.score, 0) / lastQuiz.length) : null;
    const due = dueCards(null).length;
    const qod = QB[Math.floor(Date.now() / 864e5) % QB.length];
    let daysLeft = null;
    if (S.plan && S.plan.date) daysLeft = Math.ceil((new Date(S.plan.date) - new Date(new Date().toDateString())) / 864e5);
    app.innerHTML = `
    <section class="hero">
      <div>
        <h1>Crack your <span class="grad">Gen AI interview</span></h1>
        <p class="lead">${QB.length} questions with model answers, drawn from real interview reports at ${allCompanies.length}+ companies, plus mock interviews, an ATS resume checker, system design drills and a study plan. Everything stays in your browser.</p>
        <div class="row gap">
          <a class="btn primary" href="#/mock">Start a mock interview</a>
          <a class="btn" href="#/ats">Check my resume (ATS)</a>
          <a class="btn ghost" href="#/questions">Browse questions</a>
        </div>
      </div>
      <div class="stats">
        <div class="stat"><b>${pct(known, QB.length)}%</b><span>questions mastered</span><div class="bar"><i style="width:${pct(known, QB.length)}%"></i></div></div>
        <div class="stat"><b>${review}</b><span>marked to revise</span></div>
        <div class="stat"><b>${due}</b><span>flashcards due</span></div>
        <div class="stat"><b>${avgQuiz === null ? "–" : avgQuiz + "%"}</b><span>recent quiz average</span></div>
        <div class="stat"><b>${S.streak.count || 0}🔥</b><span>day streak</span></div>
        <div class="stat"><b>${daysLeft === null ? "–" : daysLeft >= 0 ? daysLeft : "done"}</b><span>${daysLeft === null ? '<a href="#/plan">set interview date</a>' : "days to interview"}</span></div>
      </div>
    </section>
    <section class="card qod">
      <div class="row between"><h3>Question of the day</h3><span class="muted">${TOP[qod.t].icon} ${TOP[qod.t].name}</span></div>
      <p class="qtext">${escH(qod.q)}</p>
      <div class="row gap wrap">${srcChips(qod.s)}</div>
      <details><summary>Show model answer</summary><div class="answer">${md(qod.a)}</div></details>
    </section>
    <h2 class="section-title">Pick a topic</h2>
    <div class="grid topics">
      ${TOPICS.map(t => { const qs = QB.filter(q => q.t === t.id); const k = qs.filter(q => statusOf(q.id) === "known").length;
        return `<a class="card topic" href="#/questions?topic=${t.id}"><div class="ticon">${t.icon}</div><div class="tname">${t.name}</div><div class="muted small">${qs.length} questions · ${k} mastered</div><div class="bar"><i style="width:${pct(k, qs.length)}%"></i></div></a>`; }).join("")}
    </div>
    <h2 class="section-title">Tools</h2>
    <div class="grid tools">
      ${[["#/mock","🎙️","Mock interview","Timed questions, voice or typed answers, key-point scoring"],["#/quiz","✅","Quick quiz",MCQS.length+" MCQs with explanations"],["#/flashcards","🗂️","Flashcards","Spaced repetition so you revise what you forget"],["#/system-design","🏗️","System design",SYSDESIGN.length + " GenAI design cases with a framework"],["#/companies","🏢","Company prep","Round structure and reported questions"],["#/ats","📄","ATS checker","Resume vs job description score and fixes"],["#/star","⭐","STAR stories","Build and rehearse behavioral answers"],["#/plan","🗓️","Study plan","Day-by-day plan to your interview date"],["#/cheatsheet","📐","Cheat sheet","Formulas, memory math, tools"]]
        .map(([h, i, n, d]) => `<a class="card tool" href="${h}"><span class="ticon">${i}</span><div><div class="tname">${n}</div><div class="muted small">${d}</div></div></a>`).join("")}
    </div>`;
  };

  // ───────── question bank ─────────
  routes["/questions"] = (p) => {
    const f = { topic: p.topic || "", diff: "", company: p.company || "", status: "", q: p.q || "" , bm: false, role: p.role || S.role || "", lvl: p.lvl || S.lvl || "" };
    let shown = 40, list = [];
    app.innerHTML = `
      <div class="row between wrap"><h1>Question bank</h1><span class="muted" id="qcount"></span></div>
      <div class="filters card">
        <input id="fq" type="search" placeholder="Search questions and answers…" value="${escH(f.q)}">
        <select id="ft"><option value="">All topics</option>${TOPICS.map(t => `<option value="${t.id}" ${f.topic === t.id ? "selected" : ""}>${t.icon} ${t.name}</option>`).join("")}</select>
        <select id="fd"><option value="">Any difficulty</option><option value="E">Easy</option><option value="M">Medium</option><option value="H">Hard</option></select>
        <select id="fc"><option value="">Any company</option><option value="__any">Reported by a company</option>${allCompanies.map(c => `<option ${f.company === c ? "selected" : ""}>${escH(c)}</option>`).join("")}</select>
        ${roleSel("fr", f.role)}${levelSel("fx", f.lvl)}
        <select id="fs"><option value="">Any status</option><option value="new">Not started</option><option value="review">To revise</option><option value="known">Mastered</option></select>
        <label class="check"><input type="checkbox" id="fb"> Bookmarked</label>
        <label class="check"><input type="checkbox" id="fo" ${S.openAns !== false ? "checked" : ""}> Show answers</label>
      </div>
      <p class="muted small">Company chips link to the interview report each question came from. "Commonly asked" means it shows up across public question lists but no company-specific report was found.</p>
      <div id="qlist"></div><div class="center" id="qmore"></div>`;
    const render = () => {
      f.q = $("#fq").value.trim().toLowerCase(); f.topic = $("#ft").value; f.diff = $("#fd").value; f.company = $("#fc").value; f.status = $("#fs").value; f.bm = $("#fb").checked;
      f.role = $("#fr").value; f.lvl = $("#fx").value; S.role = f.role; S.lvl = f.lvl; S.openAns = $("#fo").checked; save(); shown = 40;
      list = QB.filter(q => (!f.topic || q.t === f.topic) && (!f.diff || q.d === f.diff) && (!f.status || statusOf(q.id) === f.status) && (!f.bm || S.bookmarks[q.id]) && fitsRL(q, f.role, f.lvl)
        && (!f.company || (f.company === "__any" ? (q.s || []).some(companyOf) : (q.s || []).some(k => companyOf(k) === f.company)))
        && (!f.q || (q.q + " " + q.a + " " + (q.k || []).join(" ")).toLowerCase().includes(f.q)));
      $("#qcount").textContent = `${list.length} of ${QB.length}`;
      $("#qlist").innerHTML = list.length ? "" : `<div class="empty card">No questions match these filters.</div>`;
      more();
    };
    const more = () => {
      const start = $$("#qlist article.q").length, chunk = list.slice(start, shown);
      const tmp = document.createElement("div"); tmp.innerHTML = chunk.map(q => qCard(q, S.openAns !== false)).join("");
      bindQ(tmp); while (tmp.firstChild) $("#qlist").appendChild(tmp.firstChild);
      $("#qmore").innerHTML = list.length > shown ? `<button class="btn" id="qm">Show ${Math.min(40, list.length - shown)} more (${list.length - shown} left)</button>` : "";
      if ($("#qm")) $("#qm").onclick = () => { shown += 40; more(); };
    };
    $$(".filters input, .filters select").forEach(el => el.addEventListener("input", render));
    render();
  };
  function qCard(q, open) {
    const st = statusOf(q.id);
    return `<article class="card q" data-id="${q.id}">
      <div class="qhead">
        <span class="pill d${q.d}">${DIFF[q.d]}</span><span class="pill">${TOP[q.t].icon} ${TOP[q.t].name}</span>
        <button class="icon bm ${S.bookmarks[q.id] ? "on" : ""}" title="Bookmark" aria-label="Bookmark">★</button>
      </div>
      <h3 class="qtext">${escH(q.q)}</h3>
      <div class="row gap wrap">${srcChips(q.s)}<span class="chip chip-muted" title="Experience level">${q.x.map(x => LEVELS[x]).join(", ")}</span></div>
      <details ${open ? "open" : ""}><summary>Model answer</summary>
        <div class="answer">${md(q.a)}</div>
        ${q.k && q.k.length ? `<div class="kp"><b>What interviewers listen for</b><ul>${q.k.map(k => `<li>${escH(k)}</li>`).join("")}</ul></div>` : ""}
        ${q.f && q.f.length ? `<div class="kp follow"><b>Likely follow-ups</b><ul>${q.f.map(k => `<li>${escH(k)}</li>`).join("")}</ul></div>` : ""}
        <textarea class="note" placeholder="Your notes / your own version of the answer (saved in this browser)">${escH(S.notes[q.id] || "")}</textarea>
      </details>
      <div class="row gap status">
        <button class="btn sm ${st === "review" ? "warn" : ""}" data-st="review">↻ Revise</button>
        <button class="btn sm ${st === "known" ? "ok" : ""}" data-st="known">✓ Mastered</button>
      </div>
    </article>`;
  }
  function bindQ(root) {
    $$("article.q", root).forEach(card => {
      const id = card.dataset.id;
      $$("[data-st]", card).forEach(b => b.onclick = () => {
        const v = b.dataset.st; S.status[id] = S.status[id] === v ? "new" : v; save(); touchStreak();
        $$("[data-st]", card).forEach(x => x.classList.remove("ok", "warn"));
        if (S.status[id] === "known") b.classList.add("ok"); if (S.status[id] === "review") b.classList.add("warn");
      });
      $(".bm", card).onclick = e => { S.bookmarks[id] = !S.bookmarks[id]; save(); e.target.classList.toggle("on", S.bookmarks[id]); };
      const n = $(".note", card); if (n) n.oninput = () => { S.notes[id] = n.value; save(); };
    });
  }

  // ───────── flashcards (Leitner) ─────────
  const INTERVAL = [0, 1, 3, 7, 14, 30];
  function dueCards(topic) {
    const now = Date.now();
    return QB.filter(q => (!topic || q.t === topic)).filter(q => { const c = S.cards[q.id]; return !c || c.due <= now; });
  }
  routes["/flashcards"] = (p) => {
    let topic = p.topic || "";
    app.innerHTML = `<div class="row between wrap"><h1>Flashcards</h1>
      <select id="fct"><option value="">All topics</option>${TOPICS.map(t => `<option value="${t.id}" ${topic === t.id ? "selected" : ""}>${t.icon} ${t.name}</option>`).join("")}</select></div>
      <p class="muted">Spaced repetition: cards you know come back after 1, 3, 7, 14, then 30 days; cards you miss come back today.</p>
      <div id="fcwrap"></div>`;
    let deck = [], i = 0;
    const start = () => { topic = $("#fct").value; deck = shuffle(dueCards(topic)).sort((a, b) => (S.cards[a.id] ? 1 : 0) - (S.cards[b.id] ? 1 : 0)); i = 0; show(); };
    function show() {
      const w = $("#fcwrap");
      if (i >= deck.length) { w.innerHTML = `<div class="card empty"><h3>🎉 Nothing due${topic ? " in this topic" : ""}.</h3><p>Come back tomorrow, or try the <a href="#/quiz">quiz</a> or a <a href="#/mock">mock interview</a>.</p></div>`; return; }
      const q = deck[i], box = (S.cards[q.id] || {}).box || 0;
      w.innerHTML = `<div class="muted small">${i + 1} / ${deck.length} due · box ${box}</div>
        <div class="flash" tabindex="0"><div class="face front"><span class="pill">${TOP[q.t].icon} ${TOP[q.t].name}</span><h2>${escH(q.q)}</h2><p class="muted">Say your answer out loud, then tap to flip</p></div>
        <div class="face back"><div class="answer">${md(q.a)}</div></div></div>
        <div class="row gap center"><button class="btn warn" id="again">✗ Didn't know</button><button class="btn" id="hard">~ Partly</button><button class="btn ok" id="good">✓ Knew it</button></div>`;
      const fl = $(".flash"); fl.onclick = () => fl.classList.toggle("flipped");
      const grade = g => { const c = S.cards[q.id] || { box: 0 }; c.box = g === 0 ? 1 : g === 1 ? Math.max(1, c.box) : Math.min(5, c.box + 1); c.due = Date.now() + INTERVAL[g === 0 ? 0 : c.box] * 864e5; S.cards[q.id] = c;
        if (g === 2 && c.box >= 4) S.status[q.id] = "known"; if (g === 0) S.status[q.id] = "review"; save(); touchStreak(); i++; show(); };
      $("#again").onclick = () => grade(0); $("#hard").onclick = () => grade(1); $("#good").onclick = () => grade(2);
    }
    $("#fct").onchange = start; start();
  };

  // ───────── quiz ─────────
  routes["/quiz"] = () => {
    app.innerHTML = `<h1>Quick quiz</h1>
      <div class="card row gap wrap">
        <select id="qzt"><option value="">All topics</option>${TOPICS.filter(t => MCQS.some(m => m[0] === t.id)).map(t => `<option value="${t.id}">${t.icon} ${t.name}</option>`).join("")}</select>
        ${roleSel("qzr", S.role || "")}${levelSel("qzx", S.lvl || "")}
        <select id="qzn"><option>10</option><option>15</option><option>20</option></select>
        <button class="btn primary" id="qzgo">Start</button></div>
      <div id="qzw"></div>
      ${S.quiz.length ? `<h3>Recent results</h3><div class="hist">${S.quiz.slice(-8).reverse().map(r => `<span class="pill">${new Date(r.at).toLocaleDateString()} · ${r.topic ? TOP[r.topic].name : "All"} · <b>${r.score}%</b></span>`).join("")}</div>` : ""}`;
    $("#qzgo").onclick = () => {
      const t = $("#qzt").value, n = +$("#qzn").value, rr = $("#qzr").value, xx = $("#qzx").value;
      let pool = shuffle(MCQS.filter(m => (!t || m[0] === t) && (!rr || mcqRoles(m).includes(rr)) && (!xx || mcqLevels(m).includes(xx)))).slice(0, n);
      if (!pool.length) pool = shuffle(MCQS.filter(m => !t || m[0] === t)).slice(0, n);
      let i = 0, right = 0; const w = $("#qzw");
      const show = () => {
        if (i >= pool.length) { const sc = pct(right, pool.length); S.quiz.push({ at: Date.now(), topic: t, score: sc }); save(); touchStreak();
          w.innerHTML = `<div class="card center"><h2>${sc}%</h2><p>${right} of ${pool.length} correct. ${sc >= 80 ? "Strong. Try a mock interview next." : "Review the explanations, then retry or open the topic's questions."}</p><button class="btn primary" onclick="location.reload()">Try again</button></div>`; return; }
        const [tp, qq, opts, ans, why] = pool[i];
        const order = shuffle(opts.map((o, k) => k));
        w.innerHTML = `<div class="card"><div class="muted small">Question ${i + 1} / ${pool.length} · ${TOP[tp].name}</div><h3>${escH(qq)}</h3>
          <div class="opts">${order.map(k => `<button class="opt" data-k="${k}">${escH(opts[k])}</button>`).join("")}</div><div id="why"></div></div>`;
        $$(".opt", w).forEach(b => b.onclick = () => {
          const k = +b.dataset.k; if (k === ans) right++;
          $$(".opt", w).forEach(x => { x.disabled = true; if (+x.dataset.k === ans) x.classList.add("right"); });
          if (k !== ans) b.classList.add("wrong");
          $("#why").innerHTML = `<p class="explain">${k === ans ? "✓ Correct. " : "✗ Not quite. "}${escH(why)}</p><button class="btn primary" id="next">${i + 1 < pool.length ? "Next" : "See score"}</button>`;
          $("#next").onclick = () => { i++; show(); };
        });
      };
      show();
    };
  };

  // ───────── mock interview ─────────
  routes["/mock"] = () => {
    const rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    app.innerHTML = `<h1>Mock interview</h1>
      <div class="card setup">
        <div class="grid2">
          <label>Interview style<select id="mstyle">
            <option value="mix">Gen AI Engineer · mixed round</option>
            <option value="screen">Screening round · fundamentals</option>
            <option value="deep">Technical deep dive · RAG, agents, production</option>
            <option value="behavioral">Behavioral / HR</option>
            ${COMPANIES.map((c, i) => `<option value="co${i}">${escH(c.name)}-style (from reported questions)</option>`).join("")}
            ${TOPICS.map(t => `<option value="t:${t.id}">Topic: ${t.name}</option>`).join("")}
          </select></label>
          <label>Role${roleSel("mr", S.role || "")}</label>
          <label>Experience${levelSel("mx", S.lvl || "")}</label>
          <label>Questions<select id="mn"><option>5</option><option selected>8</option><option>12</option></select></label>
          <label>Time per question<select id="mtime"><option value="90">1.5 min</option><option value="120" selected>2 min</option><option value="180">3 min</option><option value="300">5 min</option></select></label>
        </div>
        <p class="muted small">Answer out loud${rec ? " (tap 🎙️ to dictate)" : ""} or type. When you reveal, tick the key points you covered. Your score is the share of key points you hit, the way interviewers listen for specific ideas.</p>
        <button class="btn primary" id="mgo">Start interview</button>
      </div>
      <div id="mw"></div>
      ${S.mock.length ? `<h3>Past mock interviews</h3><div class="hist">${S.mock.slice(-8).reverse().map(r => `<span class="pill">${new Date(r.at).toLocaleDateString()} · ${escH(r.style)} · <b>${r.score}%</b></span>`).join("")}</div>` : ""}`;
    $("#mgo").onclick = () => {
      const style = $("#mstyle").value, n = +$("#mn").value, secs = +$("#mtime").value, rr = $("#mr").value, xx = $("#mx").value;
      const QBF = QB.filter(q => fitsRL(q, rr, xx)).length >= n ? QB.filter(q => fitsRL(q, rr, xx)) : QB;
      let pool;
      if (style === "mix") pool = shuffle(QBF.filter(q => q.t !== "behavioral")).slice(0, n - 1).concat(shuffle(QBF.filter(q => q.t === "behavioral")).slice(0, 1));
      else if (style === "screen") pool = shuffle(QBF.filter(q => q.d === "E" && q.t !== "behavioral")).slice(0, n);
      else if (style === "deep") pool = shuffle(QBF.filter(q => ["rag", "agents", "ops", "infer", "eval"].includes(q.t) && q.d !== "E")).slice(0, n);
      else if (style === "behavioral") pool = shuffle(QBF.filter(q => q.t === "behavioral")).slice(0, n);
      else if (style.startsWith("t:")) pool = shuffle(QBF.filter(q => q.t === style.slice(2))).slice(0, n);
      else { const c = COMPANIES[+style.slice(2)]; const reported = QBF.filter(q => (q.s || []).some(k => c.src.includes(k)));
        pool = shuffle(reported).slice(0, n); if (pool.length < n) pool = pool.concat(shuffle(QBF.filter(q => !pool.includes(q) && q.t !== "behavioral")).slice(0, n - pool.length)); }
      const label = $("#mstyle").selectedOptions[0].textContent;
      $(".setup").style.display = "none";
      runMock(pool, secs, label, rec);
    };
  };
  function runMock(pool, secs, label, Rec) {
    const w = $("#mw"); let i = 0; const results = []; let timer = null, recog = null;
    const stopAll = () => { clearInterval(timer); if (recog) { try { recog.stop(); } catch {} recog = null; } };
    function show() {
      stopAll();
      if (i >= pool.length) return finish();
      const q = pool[i]; let left = secs;
      w.innerHTML = `<div class="card mock">
        <div class="row between"><span class="muted">Question ${i + 1} of ${pool.length} · ${TOP[q.t].name} · ${DIFF[q.d]}</span><span class="timer" id="tm">${fmt(left)}</span></div>
        <h2>${escH(q.q)}</h2>
        <textarea id="ans" rows="7" placeholder="Speak your answer, or type key points here…"></textarea>
        <div class="row gap wrap">${Rec ? `<button class="btn" id="mic">🎙️ Dictate</button>` : ""}<button class="btn primary" id="reveal">Reveal & score</button><button class="btn ghost" id="skip">Skip</button><button class="btn ghost" id="endm">End interview</button></div>
        <div id="rv"></div></div>`;
      timer = setInterval(() => { left--; const el = $("#tm"); if (!el) return clearInterval(timer); el.textContent = fmt(Math.max(0, left)); if (left <= 15) el.classList.add("low"); if (left <= 0) { clearInterval(timer); el.textContent = "Time!"; } }, 1000);
      if (Rec) $("#mic").onclick = () => {
        if (recog) { recog.stop(); recog = null; $("#mic").textContent = "🎙️ Dictate"; return; }
        recog = new Rec(); recog.continuous = true; recog.interimResults = false; recog.lang = "en-IN";
        recog.onresult = e => { for (let r = e.resultIndex; r < e.results.length; r++) if (e.results[r].isFinal) $("#ans").value += (/\s$/.test($("#ans").value) || !$("#ans").value ? "" : " ") + e.results[r][0].transcript; };
        recog.onerror = (e) => { $("#mic").textContent = "🎙️ Dictate"; recog = null; if (e && e.error === "not-allowed") toast("Microphone isn't allowed here, so type your answer"); };
        recog.start(); $("#mic").textContent = "⏹ Stop dictation";
      };
      $("#skip").onclick = () => { results.push({ q, hit: 0, tot: (q.k || []).length || 1, skipped: true }); i++; show(); };
      $("#endm").onclick = () => { pool = pool.slice(0, i); show(); };
      $("#reveal").onclick = () => {
        stopAll(); const said = $("#ans").value.toLowerCase(); const used = secs - left;
        const kps = q.k || [];
        const auto = kps.map(k => { const words = k.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(x => x.length > 3); return words.length && words.filter(x => said.includes(x.slice(0, Math.max(4, x.length - 2)))).length / words.length >= 0.5; });
        $("#rv").innerHTML = `<div class="reveal"><p class="muted small">Answered in ${fmt(used)}. Ticked boxes are key points your typed or dictated text seems to cover; adjust them honestly.</p>
          <div class="kpcheck">${kps.map((k, j) => `<label class="check"><input type="checkbox" ${auto[j] ? "checked" : ""}> ${escH(k)}</label>`).join("")}</div>
          <details open><summary>Model answer</summary><div class="answer">${md(q.a)}</div>${q.f && q.f.length ? `<div class="kp follow"><b>Follow-ups they may ask</b><ul>${q.f.map(f => `<li>${escH(f)}</li>`).join("")}</ul></div>` : ""}</details>
          <button class="btn primary" id="nextq">${i + 1 < pool.length ? "Next question" : "Finish"}</button></div>`;
        $("#reveal").disabled = true;
        $("#nextq").onclick = () => { const boxes = $$(".kpcheck input"); const hit = boxes.filter(b => b.checked).length;
          results.push({ q, hit, tot: boxes.length || 1 }); S.status[q.id] = hit / (boxes.length || 1) >= 0.8 ? "known" : "review"; save(); i++; show(); };
      };
    }
    function finish() {
      stopAll();
      const hit = results.reduce((a, r) => a + r.hit, 0), tot = results.reduce((a, r) => a + r.tot, 0), sc = pct(hit, tot);
      if (results.length) { S.mock.push({ at: Date.now(), style: label, score: sc }); save(); touchStreak(); }
      const weak = results.filter(r => r.hit / r.tot < 0.6);
      w.innerHTML = `<div class="card center"><h2>${sc}% of key points covered</h2>
        <p>${sc >= 80 ? "Interview-ready on these. Push on harder questions or a company-style round." : sc >= 55 ? "Good base. Revise the weak answers below, then run another round." : "Worth another pass: read the model answers for the questions below, then retry."}</p></div>
        ${weak.length ? `<h3>Revise these</h3>${weak.map(r => `<div class="card"><b>${escH(r.q.q)}</b><div class="muted small">${r.skipped ? "skipped" : `${r.hit}/${r.tot} key points`}</div><details><summary>Model answer</summary><div class="answer">${md(r.q.a)}</div></details></div>`).join("")}` : ""}
        <div class="row gap center"><a class="btn primary" href="#/mock" onclick="setTimeout(()=>location.reload(),0)">New interview</a><a class="btn" href="#/questions?">Question bank</a></div>`;
    }
    show();
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // ───────── system design ─────────
  routes["/system-design"] = () => {
    app.innerHTML = `<h1>GenAI system design</h1>
      <div class="card framework"><h3>A framework that works in the room (≈45 min)</h3>
      <ol><li><b>Clarify (5 min):</b> users, scale (docs, QPS, concurrent users), latency and cost budget, data sensitivity, success metric.</li>
      <li><b>High-level design (10 min):</b> ingestion → storage/index → orchestration → model serving → UI; draw data flow.</li>
      <li><b>Deep dive (15 min):</b> pick 2–3: retrieval quality, model choice, latency/cost math, agent/tool safety, evaluation.</li>
      <li><b>Evaluation & monitoring (5 min):</b> offline golden set, online feedback, guardrails, observability.</li>
      <li><b>Scale & failure modes (5 min):</b> caching, batching, autoscaling, provider failover, security, PII.</li>
      <li><b>Trade-offs (5 min):</b> say what you'd do with more time or budget.</li></ol></div>
      ${SYSDESIGN.map((d, i) => `<details class="card sd"><summary><h3>${i + 1}. ${escH(d.title)}</h3><div class="row gap wrap">${srcChips(d.src)}</div></summary>
        <div class="sdgrid"><div><h4>Requirements to clarify</h4><ul>${d.reqs.map(x => `<li>${escH(x)}</li>`).join("")}</ul></div>
        <div><h4>Architecture</h4><ul>${d.arch.map(x => `<li>${escH(x)}</li>`).join("")}</ul></div>
        <div><h4>Deep-dive talking points</h4><ul>${d.deep.map(x => `<li>${escH(x)}</li>`).join("")}</ul></div>
        <div><h4>Metrics</h4><ul>${d.metrics.map(x => `<li>${escH(x)}</li>`).join("")}</ul></div>
        <div><h4>Pitfalls to mention</h4><ul>${d.pitfalls.map(x => `<li>${escH(x)}</li>`).join("")}</ul></div></div>
        <div class="row gap"><button class="btn sm" data-practice="${i}">⏱ Practise this (45 min timer)</button></div></details>`).join("")}`;
    $$("[data-practice]").forEach(b => b.onclick = e => { e.preventDefault(); let left = 45 * 60; const tag = document.createElement("span"); tag.className = "timer"; b.replaceWith(tag);
      const h = setInterval(() => { if (!document.body.contains(tag)) return clearInterval(h); left--; tag.textContent = "⏱ " + fmt(Math.max(0, left)); if (left <= 0) clearInterval(h); }, 1000); tag.textContent = "⏱ 45:00"; });
  };

  // ───────── companies ─────────
  routes["/companies"] = () => {
    app.innerHTML = `<h1>Company prep</h1><p class="muted">Built only from the cited candidate reports and interview guides. Processes vary by team, level and year, so treat these as likely, not guaranteed.</p>
      <div class="grid companies">${COMPANIES.map((c, i) => { const n = QB.filter(q => (q.s || []).some(k => c.src.includes(k))).length;
        return `<div class="card co"><div class="row between"><h3>${escH(c.name)}</h3><span class="muted small">${escH(c.role)}</span></div>
        <h4>Reported rounds & questions</h4><ul>${c.rounds.map(r => `<li>${escH(r)}</li>`).join("")}</ul>
        <h4>Focus</h4><ul>${c.tips.map(r => `<li>${escH(r)}</li>`).join("")}</ul>
        <div class="row gap wrap">${srcChips(c.src, true)}</div>
        <div class="row gap"><a class="btn sm" href="#/questions?company=${encodeURIComponent(companyOf(c.src[0]) || c.name)}">${n} questions</a><a class="btn sm primary" href="#/mock" data-co="${i}">Mock in this style</a></div></div>`; }).join("")}</div>`;
    $$("[data-co]").forEach(a => a.onclick = () => setTimeout(() => { const s = $("#mstyle"); if (s) s.value = "co" + a.dataset.co; }, 50));
  };

  // ───────── ATS ─────────
  routes["/ats"] = () => {
    app.innerHTML = `<h1>ATS resume checker</h1>
      <p class="muted">Paste or upload your resume and the job description. The check runs entirely in your browser; nothing is uploaded anywhere. Real ATS products differ, so use this to find gaps, not as a guaranteed score.</p>
      <div class="grid2 ats">
        <div class="card"><div class="row between"><h3>Your resume</h3><label class="btn sm">Upload .pdf/.docx/.txt<input type="file" id="rf" accept=".pdf,.docx,.txt,.md" hidden></label></div>
          <textarea id="rt" rows="16" placeholder="Paste resume text…">${escH(S.ats.resume)}</textarea><div class="muted small" id="rmsg"></div></div>
        <div class="card"><h3>Job description</h3><textarea id="jt" rows="16" placeholder="Paste the job description…">${escH(S.ats.jd)}</textarea>
          <div class="row gap wrap"><button class="btn sm ghost" id="sampleJd">Use a sample GenAI Engineer JD</button></div></div>
      </div>
      <div class="row center"><button class="btn primary lg" id="run">Analyze</button></div>
      <div id="out"></div>`;
    $("#sampleJd").onclick = () => { $("#jt").value = `Generative AI Engineer (3+ years)\nWe are looking for a Generative AI Engineer to build LLM-powered products.\nResponsibilities:\n- Design and build RAG pipelines using LangChain or LlamaIndex with vector databases (Pinecone, FAISS, pgvector)\n- Build AI agents with tool calling, LangGraph and MCP integrations\n- Fine-tune open-source LLMs (Llama, Mistral) with LoRA/QLoRA using Hugging Face and PyTorch\n- Evaluate LLM quality with RAGAS / LLM-as-a-judge, implement guardrails and reduce hallucinations\n- Deploy services with FastAPI, Docker and Kubernetes on AWS or Azure; set up CI/CD and monitoring (LangSmith/Langfuse)\n- Optimize latency and cost: caching, quantization, vLLM serving\nRequirements:\n- Strong Python, SQL, REST APIs\n- Experience with OpenAI / Azure OpenAI APIs, embeddings, prompt engineering\n- Understanding of transformers, NLP, machine learning fundamentals\n- Excellent communication; Agile teams`; };
    $("#rf").onchange = async e => { const f = e.target.files[0]; if (!f) return; const msg = $("#rmsg"); msg.textContent = "Reading " + f.name + "…";
      try { $("#rt").value = await readFile(f); msg.textContent = "Loaded text from " + f.name + ". If it looks scrambled, an ATS may struggle with this file too."; }
      catch (err) { msg.textContent = "Couldn't read that file (" + err.message + "). Paste the text instead."; } };
    $("#run").onclick = () => {
      S.ats = { resume: $("#rt").value, jd: $("#jt").value }; save();
      if (!S.ats.resume.trim()) return toast("Paste your resume first");
      const r = ATS.analyze(S.ats.resume, S.ats.jd);
      const col = r.score >= 75 ? "ok" : r.score >= 55 ? "mid" : "low";
      $("#out").innerHTML = `<div class="card ats-res">
        <div class="score ${col}"><svg viewBox="0 0 36 36"><path class="bg" d="M18 2a16 16 0 1 1 0 32a16 16 0 1 1 0-32"/><path class="fg" stroke-dasharray="${r.score},100" d="M18 2a16 16 0 1 1 0 32a16 16 0 1 1 0-32"/></svg><b>${r.score}</b><span>ATS match</span></div>
        <div class="parts">${r.parts.map(([n, v, w]) => `<div class="part"><div class="row between"><span>${n}</span><span class="muted small">${Math.round(v * 100)}% · weight ${w}</span></div><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div></div>`).join("")}</div></div>
        <div class="grid2">
          <div class="card"><h3>Missing skills from the JD (${r.missing.length})</h3>${r.missing.length ? `<div class="chips">${r.missing.map(s => `<span class="chip chip-miss">${escH(s)}</span>`).join("")}</div>` : `<p>None. Every taxonomy skill in the JD appears in your resume.</p>`}
            ${r.termMiss.length ? `<h4>Other JD words you don't use</h4><div class="chips">${r.termMiss.slice(0, 15).map(s => `<span class="chip chip-muted">${escH(s)}</span>`).join("")}</div>` : ""}</div>
          <div class="card"><h3>Matched skills (${r.matched.length})</h3><div class="chips">${r.matched.map(s => `<span class="chip chip-ok">${escH(s)}</span>`).join("") || "<p class='muted'>Paste a job description to see matches.</p>"}</div>
            ${r.resumeOnly.length ? `<h4>Extra skills on your resume</h4><div class="chips">${r.resumeOnly.map(s => `<span class="chip">${escH(s)}</span>`).join("")}</div>` : ""}</div>
        </div>
        <div class="card"><h3>How to raise the score</h3><ol class="tips">${r.tips.map(t => `<li>${escH(t)}</li>`).join("")}</ol>
          <p class="muted small">Sections found: ${r.foundSections.join(", ") || "none detected"} · ${r.stats.words} words · ${r.stats.quantified} lines with numbers · action verbs used: ${r.stats.verbs.slice(0, 10).join(", ") || "none"}</p>
          <p class="muted small">Method follows public explanations of how ATS parse and rank resumes (<a href="${SRC.ATS_HOW.url}" target="_blank" rel="noopener">source</a>).</p></div>`;
      $("#out").scrollIntoView({ behavior: "smooth" });
    };
  };
  async function loadScript(src) { if ($$(`script[src="${src}"]`).length) return; await new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("library failed to load")); document.head.appendChild(s); }); }
  async function readFile(f) {
    const name = f.name.toLowerCase();
    if (name.endsWith(".txt") || name.endsWith(".md")) return await f.text();
    const buf = await f.arrayBuffer();
    if (name.endsWith(".docx")) { await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js"); return (await mammoth.extractRawText({ arrayBuffer: buf })).value; }
    if (name.endsWith(".pdf")) {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise; let out = "";
      for (let p = 1; p <= pdf.numPages; p++) { const c = await (await pdf.getPage(p)).getTextContent(); let lastY = null;
        for (const it of c.items) { if (lastY !== null && Math.abs(it.transform[5] - lastY) > 2) out += "\n"; out += it.str + (it.hasEOL ? "\n" : " "); lastY = it.transform[5]; } out += "\n"; }
      if (out.replace(/\s/g, "").length < 50) throw new Error("no selectable text, probably a scanned PDF");
      return out;
    }
    throw new Error("unsupported file type");
  }

  // ───────── STAR builder ─────────
  routes["/star"] = () => {
    const bq = ["Tell me about a challenging project and how you handled it.","Tell me about a time you explained a technical trade-off to a non-technical stakeholder.","Describe a disagreement with a teammate about architecture.","Tell me about a time a project failed or a model underperformed in production.","Describe a time you had to deliver under a tight deadline.","Tell me about a time you pivoted your technical approach due to unexpected constraints.","Tell me about a time you improved a system's latency, cost or accuracy.","Describe a time you took ownership beyond your role.","Tell me about a time you learned a new technology quickly.","Describe how you handled an ethical or data-privacy concern."];
    const draw = () => {
      app.innerHTML = `<h1>STAR story builder</h1>
        <p class="muted">Behavioral rounds reward 4–6 strong stories you can bend to many questions. Aim for 60–120 seconds per story (about 130–260 words), with a number in the Result.</p>
        <div class="grid2"><div class="card"><h3>New story</h3>
          <input id="st" placeholder="Story title, e.g. 'Cut RAG hallucinations for client bot'">
          ${["Situation","Task","Action","Result"].map(k => `<label>${k}<textarea id="s${k[0]}" rows="${k === "Action" ? 5 : 3}" placeholder="${{Situation:"Context: team, project, stakes",Task:"Your specific responsibility or goal",Action:"What YOU did, step by step, and why",Result:"Measured outcome + what you learned"}[k]}"></textarea></label>`).join("")}
          <div class="row between"><span class="muted small" id="wc">0 words · ~0s spoken</span><button class="btn primary" id="ssave">Save story</button></div></div>
        <div class="card"><h3>Common behavioral questions</h3><ul class="bq">${bq.map(q => `<li>${escH(q)}</li>`).join("")}</ul>
          <p class="muted small">For each question, pick which saved story you'd tell. If none fits, that's the next story to write.</p></div></div>
        <h2 class="section-title">Your stories (${S.stories.length})</h2>
        ${S.stories.length ? S.stories.map((s, i) => `<div class="card story"><div class="row between"><h3>${escH(s.title || "Untitled")}</h3><div class="row gap"><button class="btn sm" data-copy="${i}">Copy</button><button class="btn sm ghost" data-del="${i}">Delete</button></div></div>
          ${["S","T","A","R"].map(k => `<p><b>${k}:</b> ${escH(s[k] || "")}</p>`).join("")}</div>`).join("") : `<div class="card empty">No stories yet.</div>`}`;
      const upd = () => { const n = ["S","T","A","R"].map(k => $("#s" + k).value).join(" ").split(/\s+/).filter(Boolean).length; $("#wc").textContent = `${n} words · ~${Math.round(n / 130 * 60)}s spoken`; };
      ["S","T","A","R"].forEach(k => $("#s" + k).oninput = upd);
      $("#ssave").onclick = () => { const s = { title: $("#st").value, S: $("#sS").value, T: $("#sT").value, A: $("#sA").value, R: $("#sR").value }; if (!s.S && !s.A) return toast("Fill in at least Situation and Action"); S.stories.push(s); save(); touchStreak(); draw(); toast("Story saved"); };
      $$("[data-del]").forEach(b => b.onclick = () => { if (b.dataset.armed) { S.stories.splice(+b.dataset.del, 1); save(); draw(); } else { b.dataset.armed = "1"; b.textContent = "Tap again to delete"; setTimeout(() => { delete b.dataset.armed; b.textContent = "Delete"; }, 3000); } });
      $$("[data-copy]").forEach(b => b.onclick = () => { const s = S.stories[+b.dataset.copy]; navigator.clipboard.writeText(`${s.title}\nSituation: ${s.S}\nTask: ${s.T}\nAction: ${s.A}\nResult: ${s.R}`).then(() => toast("Copied"), () => toast("Copy isn't allowed here")); });
    };
    draw();
  };

  // ───────── study plan ─────────
  const PLAN_ORDER = ["llm","rag","prompt","tok","vdb","agents","eval","ft","infer","ops","python","ml","safety","multimodal","behavioral"];
  routes["/plan"] = () => {
    const draw = () => {
      const p = S.plan;
      app.innerHTML = `<h1>Study plan</h1>
        <div class="card row gap wrap"><label>Interview date <input type="date" id="pd" value="${p ? p.date : ""}"></label>
          <label>Hours per day <select id="ph">${[1,2,3,4].map(h => `<option ${p && p.hours == h ? "selected" : ""}>${h}</option>`).join("")}</select></label>
          <button class="btn primary" id="pgo">${p ? "Rebuild plan" : "Build my plan"}</button></div>
        <div id="pl"></div>`;
      $("#pgo").onclick = () => { const d = $("#pd").value; if (!d) return toast("Pick your interview date"); S.plan = { date: d, hours: +$("#ph").value, made: Date.now() }; S.planDone = {}; save(); draw(); };
      if (!p) return;
      const days = Math.max(1, Math.min(30, Math.ceil((new Date(p.date) - new Date(new Date().toDateString())) / 864e5)));
      const plan = buildPlan(days, p.hours);
      const done = Object.values(S.planDone).filter(Boolean).length, total = plan.reduce((a, d) => a + d.tasks.length, 0);
      $("#pl").innerHTML = `<div class="row between"><p><b>${days} day${days > 1 ? "s" : ""}</b> to go · ${p.hours}h/day</p><p class="muted">${done}/${total} tasks done</p></div><div class="bar"><i style="width:${pct(done, total)}%"></i></div>
        <div class="plan">${plan.map((d, i) => { const date = new Date(Date.now() + i * 864e5); return `<div class="card day"><h4>Day ${i + 1} · ${date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</h4>
          ${d.tasks.map((t, j) => { const id = i + "-" + j; return `<label class="check"><input type="checkbox" data-pid="${id}" ${S.planDone[id] ? "checked" : ""}> <span>${t.html}</span></label>`; }).join("")}</div>`; }).join("")}</div>`;
      $$("[data-pid]").forEach(c => c.onchange = () => { S.planDone[c.dataset.pid] = c.checked; save(); touchStreak(); });
    };
    draw();
  };
  function buildPlan(days, hours) {
    const link = (h, t) => `<a href="${h}">${t}</a>`;
    const plan = Array.from({ length: days }, () => ({ tasks: [] }));
    const study = Math.max(1, days - (days > 3 ? 2 : days > 1 ? 1 : 0));
    const perDay = Math.ceil(PLAN_ORDER.length / study) * (hours >= 3 && study < PLAN_ORDER.length ? 1 : 1);
    let ti = 0;
    for (let d = 0; d < study; d++) {
      const n = Math.max(1, Math.min(perDay + (hours >= 3 ? 1 : 0), PLAN_ORDER.length - ti || 1));
      for (let k = 0; k < n && ti < PLAN_ORDER.length; k++, ti++) { const t = TOP[PLAN_ORDER[ti]]; plan[d].tasks.push({ html: `${t.icon} Study ${link("#/questions?topic=" + t.id, t.name)} (${QB.filter(q => q.t === t.id).length} Qs), then ${link("#/flashcards?topic=" + t.id, "flashcards")}` }); }
      if (ti >= PLAN_ORDER.length && d < study) plan[d].tasks.push({ html: `↻ Revise questions you marked ${link("#/questions", "to revise")}` });
    }
    plan[0].tasks.unshift({ html: `📄 Run your resume through the ${link("#/ats", "ATS checker")} against the target JD` });
    plan[Math.min(1, days - 1)].tasks.push({ html: `⭐ Write 2 ${link("#/star", "STAR stories")} from your projects` });
    if (days >= 3) plan[Math.floor(days / 2)].tasks.push({ html: `🏗️ Practise one ${link("#/system-design", "system design")} case on a timer` });
    if (hours >= 2) plan.forEach((d, i) => { if (i % 2 === 1) d.tasks.push({ html: `✅ 10-question ${link("#/quiz", "quiz")}` }); });
    const last = plan[days - 1];
    if (days > 1) plan[days - 2].tasks.push({ html: `🎙️ Full ${link("#/mock", "mock interview")} (8 questions), then revise weak answers` });
    last.tasks.push({ html: `🏢 Read the ${link("#/companies", "company guide")} for your target company` }, { html: `📐 Skim the ${link("#/cheatsheet", "cheat sheet")}` }, { html: `🎙️ Short behavioral ${link("#/mock", "mock")}; rehearse "tell me about yourself"` });
    return plan;
  }

  // ───────── cheat sheet & sources ─────────
  routes["/cheatsheet"] = () => {
    app.innerHTML = `<h1>Cheat sheet</h1><div class="grid2">${CHEATSHEET.map(s => `<div class="card"><h3>${escH(s.h)}</h3><table>${s.rows.map(([a, b]) => `<tr><td>${escH(a)}</td><td><code>${escH(b)}</code></td></tr>`).join("")}</table></div>`).join("")}</div>`;
  };
  routes["/sources"] = () => {
    const groups = { review: "Candidate interview reviews", experience: "First-person interview reports", guide: "Interview guides built from candidate reports", list: "Public question lists and references" };
    app.innerHTML = `<h1>Research sources</h1><p class="muted">Questions were collected from these pages in December 2026. Company tags only appear where a report from that company mentions the question or topic.</p>
      ${Object.entries(groups).map(([k, h]) => `<div class="card"><h3>${h}</h3><ul>${Object.values(SRC).filter(s => s.type === k).map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${escH(s.label)}</a> <span class="muted small">· ${escH(s.site)}</span></li>`).join("")}</ul></div>`).join("")}`;
  };

  // ───────── settings: theme, export/import ─────────
  function applyTheme() { const t = S.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); document.documentElement.dataset.theme = t; $("#theme").textContent = t === "dark" ? "☀️" : "🌙"; }
  $("#theme").onclick = () => { S.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; save(); applyTheme(); };
  $("#export").onclick = () => {
    const json = JSON.stringify(S, null, 2);
    try { const b = new Blob([json], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "genai-prep-progress.json"; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
    if (navigator.clipboard) navigator.clipboard.writeText(json).then(() => toast("Progress downloaded and copied to clipboard"), () => toast("Progress exported"));
  };
  $("#import").onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); S = Object.assign({}, def, d); save(); toast("Progress imported"); go(); } catch { toast("That file isn't a valid progress export"); } };
  $("#menu").onclick = () => document.body.classList.toggle("nav-open");
  document.addEventListener("keydown", e => { if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); location.hash = "#/questions"; setTimeout(() => $("#fq") && $("#fq").focus(), 50); } });

  applyTheme(); go();
})();
