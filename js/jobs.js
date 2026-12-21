/* Jobs page: Gen AI / LLM / ML openings worldwide, refreshed by a GitHub Action (scripts/fetch_jobs.py). */
(function () {
  "use strict";
  const RAW = "https://raw.githubusercontent.com/Jainamrockk/genai-interviewprep/main/data/jobs.json";
  const LOCAL = "data/jobs.json";
  const KEY = "gaiprep.jobs.v1";
  const ROLE = { genai: "GenAI / LLM engineer", mle: "ML engineer", research: "Research / applied scientist", ops: "MLOps / ML infra", ds: "Data scientist", arch: "AI architect / solutions" };
  const LEVEL = { fresher: "Intern / new grad", jr: "Junior / entry", mid: "Mid-level", sr: "Senior", lead: "Staff / lead / manager", na: "Not stated" };
  const POSTED = [["", "Any time"], ["1", "Last 24 hours"], ["3", "Last 3 days"], ["7", "Last 7 days"], ["14", "Last 14 days"], ["30", "Last 30 days"]];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^https:\/\//i.test(u || "") ? u : "#";
  let DATA = null, loading = null;
  let ST;
  try { ST = Object.assign({ saved: {}, applied: {}, lastVisit: null, prevVisit: null, f: {} }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { ST = { saved: {}, applied: {}, lastVisit: null, prevVisit: null, f: {} }; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(ST));

  // Same-site copy first (GitHub Pages republishes it after every refresh); the raw GitHub copy is a fallback.
  // Each request gives up after 20 seconds, so a blocked or slow host can't leave the page stuck on "Loading".
  function getJSON(url, ms) {
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), ms);
    return fetch(url, ctl ? { signal: ctl.signal, cache: "no-cache" } : { cache: "no-cache" })
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(d => { if (!d || !Array.isArray(d.jobs) || !d.jobs.length) throw new Error("empty"); return d; })
      .finally(() => clearTimeout(t));
  }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (loading) return loading;
    const bust = "?t=" + Math.floor(Date.now() / 3e5);
    loading = getJSON(LOCAL + bust, 20000)
      .catch(() => getJSON(RAW + bust, 20000))
      .then(d => (DATA = d))
      .finally(() => { loading = null; });
    return loading;
  }
  function ago(iso) {
    if (!iso) return "";
    const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + " min ago";
    if (s < 86400) return Math.round(s / 3600) + " h ago";
    const d = Math.round(s / 86400);
    return d === 1 ? "1 day ago" : d < 60 ? d + " days ago" : new Date(iso).toLocaleDateString();
  }
  const dateOf = j => j.posted || j.first_seen;
  const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Searches on sites that don't allow automated reading: we open their own search with your keywords.
  function platformLinks(k, l) {
    const q = encodeURIComponent(k), lq = encodeURIComponent(l || ""), sl = slug(k), ll = slug(l || "");
    return [
      ["Job sites", [
        ["LinkedIn", `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${encodeURIComponent(l || "Worldwide")}&f_TPR=r604800`],
        ["Naukri", `https://www.naukri.com/${sl}-jobs${ll ? "-in-" + ll : ""}?jobAge=7`],
        ["Indeed (global)", `https://www.indeed.com/jobs?q=${q}&l=${lq}&fromage=7`],
        ["Indeed India", `https://in.indeed.com/jobs?q=${q}&l=${lq}&fromage=7`],
        ["Glassdoor", `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${q}`],
        ["Google Jobs", `https://www.google.com/search?q=${encodeURIComponent(k + " jobs " + (l || ""))}&ibp=htl;jobs`],
        ["foundit (Monster India)", `https://www.foundit.in/srp/results?query=${q}${l ? "&locations=" + lq : ""}`],
        ["Wellfound (startups)", `https://wellfound.com/jobs`],
        ["Instahyre", `https://www.instahyre.com/`],
        ["Hirist", `https://www.hirist.tech/`],
        ["Cutshort", `https://cutshort.io/jobs`],
        ["Y Combinator jobs", `https://www.ycombinator.com/jobs`],
        ["Dice (US)", `https://www.dice.com/jobs?q=${q}&location=${lq}`],
        ["SimplyHired", `https://www.simplyhired.com/search?q=${q}&l=${lq}`],
        ["Reed (UK)", `https://www.reed.co.uk/jobs/${sl}-jobs`],
        ["Seek (Australia)", `https://www.seek.com.au/${sl}-jobs`],
        ["Bayt (Middle East)", `https://www.bayt.com/en/international/jobs/${sl}-jobs/`],
      ]],
      ["Big tech career sites", [
        ["Google", `https://www.google.com/about/careers/applications/jobs/results/?q=${q}${l ? "&location=" + lq : ""}`],
        ["Microsoft", `https://jobs.careers.microsoft.com/global/en/search?q=${q}${l ? "&lc=" + lq : ""}`],
        ["Amazon", `https://www.amazon.jobs/en/search?base_query=${q}${l ? "&loc_query=" + lq : ""}`],
        ["Meta", `https://www.metacareers.com/jobs?q=${q}`],
        ["Apple", `https://jobs.apple.com/en-us/search?search=${q}`],
        ["NVIDIA", `https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite?q=${q}`],
        ["IBM", `https://www.ibm.com/careers/search?q=${q}`],
        ["Adobe", `https://careers.adobe.com/us/en/search-results?keywords=${q}`],
        ["Salesforce", `https://careers.salesforce.com/en/jobs/?search=${q}`],
        ["Uber", `https://www.uber.com/global/en/careers/list/?query=${q}`],
        ["Intel", `https://intel.wd1.myworkdayjobs.com/External?q=${q}`],
        ["Oracle", `https://careers.oracle.com/`],
      ]],
      ["Indian IT and consulting", [
        ["Accenture", `https://www.accenture.com/in-en/careers/jobsearch?jk=${q}`],
        ["TCS", `https://ibegin.tcs.com/iBegin/`],
        ["Infosys", `https://career.infosys.com/joblist`],
        ["Wipro", `https://careers.wipro.com/`],
        ["HCLTech", `https://www.hcltech.com/careers`],
        ["Deloitte India", `https://www2.deloitte.com/in/en/careers.html`],
      ]],
    ];
  }

  window.renderJobs = function (app, params) {
    if (!ST.lastVisit || Date.now() - new Date(ST.lastVisit) > 30 * 60e3) { ST.prevVisit = ST.lastVisit; }
    ST.lastVisit = new Date().toISOString(); save();
    app.innerHTML = `<div class="row between wrap"><h1>Gen AI jobs worldwide</h1><span class="muted small" id="jmeta">Loading jobs…</span></div>
      <p class="muted">Gen AI, LLM and ML engineering openings collected from company career pages and public job boards, refreshed every 2 hours. Apply links open the original posting. LinkedIn, Naukri and similar sites don't allow automated collection, so use the ready-made searches at the bottom for those.</p>
      <div id="jbody"><div class="card empty">Loading jobs…</div></div>`;
    load().then(d => {
      try { draw(app, d, params); }
      catch (e) { ST.f = {}; save(); draw(app, d, {}); }   // a stale saved filter should never blank the page
    }).catch(() => {
      app.querySelector("#jbody").innerHTML = `<div class="card empty">The jobs list couldn't load just now. Check your connection and try again.<div class="row center" style="margin-top:12px"><button class="btn" id="jretry">Try again</button></div></div>`;
      app.querySelector("#jmeta").textContent = "";
      app.querySelector("#jretry").onclick = () => window.renderJobs(app, params);
      drawLinks(app.querySelector("#jbody"), "Generative AI Engineer", "");
    });
  };

  function drawLinks(host, k, l) {
    const box = document.createElement("section");
    box.className = "card"; box.id = "jlinks";
    host.appendChild(box);
    const paint = () => {
      const kk = box.querySelector("#lk") ? box.querySelector("#lk").value : k, ll = box.querySelector("#ll") ? box.querySelector("#ll").value : l;
      const groups = platformLinks(kk || "Generative AI Engineer", ll);
      box.querySelector("#lgroups").innerHTML = groups.map(([h, links]) => `<h4>${esc(h)}</h4><div class="row gap wrap">${links.map(([n, u]) =>
        `<a class="chip chip-co" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}</div>`).join("");
    };
    box.innerHTML = `<h3>Search on LinkedIn, Naukri, Indeed and company career sites</h3>
      <p class="muted small">These sites don't allow automated collection, so each button opens that site's own search with your keywords. Links marked as a home page need you to type the search there.</p>
      <div class="jlinkform"><input id="lk" value="${esc(k)}" placeholder="Keywords"><input id="ll" value="${esc(l)}" placeholder="Location (optional), e.g. Bangalore"></div>
      <div id="lgroups"></div>`;
    box.querySelector("#lk").oninput = paint; box.querySelector("#ll").oninput = paint;
    paint();
  }

  function draw(app, d, params) {
    const jobs = d.jobs || [];
    const meta = app.querySelector("#jmeta");
    const live = (d.sources || []).filter(s => s.count > 0);
    meta.innerHTML = `${jobs.length.toLocaleString()} jobs from ${live.length} sources · updated ${esc(ago(d.updated))}`;
    const countries = {}, regions = {}, companies = {}, srcs = {};
    jobs.forEach(j => { (j.countries || []).forEach(c => countries[c] = (countries[c] || 0) + 1); (j.regions || []).forEach(r => regions[r] = (regions[r] || 0) + 1);
      companies[j.company] = (companies[j.company] || 0) + 1; });
    (d.sources || []).forEach(s => { if (s.count) srcs[s.kind === "company" ? "__company" : s.name] = 1; });
    const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}" ${v === k ? "selected" : ""}>${esc(n)}</option>`).join("");
    const byCount = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    const f = Object.assign({ q: "", region: "", country: "", wp: "", role: "", level: "", days: "", src: "", company: "", only: "", sort: "posted" }, ST.f, params.q ? { q: params.q } : {});
    const boards = (d.sources || []).filter(s => s.kind === "board" && s.count).map(s => s.name);
    const body = app.querySelector("#jbody");
    body.innerHTML = `
      <div class="card jfilters">
        <input id="jq" placeholder="Search title, company, location or skill (e.g. RAG, Bangalore, Anthropic)" value="${esc(f.q)}">
        <select id="jregion"><option value="">Any region</option>${byCount(regions).map(([r, n]) => `<option value="${esc(r)}" ${f.region === r ? "selected" : ""}>${esc(r)} (${n})</option>`).join("")}</select>
        <select id="jcountry"><option value="">Any country</option>${byCount(countries).map(([c, n]) => `<option value="${esc(c)}" ${f.country === c ? "selected" : ""}>${esc(c)} (${n})</option>`).join("")}</select>
        <select id="jwp"><option value="">Remote, hybrid or office</option>${opt({ Remote: "Remote", Hybrid: "Hybrid", "On-site": "On-site", notremote: "Not remote" }, f.wp)}</select>
        <select id="jrole"><option value="">Any role type</option>${opt(ROLE, f.role)}</select>
        <select id="jlevel"><option value="">Any experience</option>${opt(LEVEL, f.level)}</select>
        <select id="jdays">${POSTED.map(([v, n]) => `<option value="${v}" ${f.days === v ? "selected" : ""}>${n}</option>`).join("")}</select>
        <select id="jsrc"><option value="">All sources</option><option value="__company" ${f.src === "__company" ? "selected" : ""}>Company career pages</option>${boards.map(b => `<option ${f.src === b ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>
        <input id="jco" list="jcolist" placeholder="Company" value="${esc(f.company)}"><datalist id="jcolist">${byCount(companies).map(([c]) => `<option value="${esc(c)}">`).join("")}</datalist>
        <select id="jonly">${opt({ "": "All jobs", new: "New since my last visit", saved: "Saved", hideapplied: "Hide applied", applied: "Applied" }, f.only)}</select>
        <select id="jsort">${opt({ posted: "Newest posted", found: "Newest found", company: "Company A–Z" }, f.sort)}</select>
        <button class="btn sm ghost" id="jreset">Clear filters</button>
      </div>
      <div class="row between wrap"><span class="muted small" id="jcount"></span><span class="muted small">★ save · ✓ mark applied (kept in this browser)</span></div>
      <div id="jlist"></div>
      <div class="row center"><button class="btn" id="jmore" hidden>Show more</button></div>`;
    let shown = 50, list = [];
    const $ = s => body.querySelector(s);
    const prev = ST.prevVisit ? new Date(ST.prevVisit) : null;
    const isNew = j => prev && new Date(j.first_seen) > prev;
    const companyKinds = new Set((d.sources || []).filter(s => s.kind === "company").map(s => s.name));
    function read() {
      Object.assign(f, { q: $("#jq").value.trim(), region: $("#jregion").value, country: $("#jcountry").value, wp: $("#jwp").value, role: $("#jrole").value,
        level: $("#jlevel").value, days: $("#jdays").value, src: $("#jsrc").value, company: $("#jco").value.trim(), only: $("#jonly").value, sort: $("#jsort").value });
      ST.f = { ...f }; save();
    }
    function apply() {
      const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
      const cutoff = f.days ? Date.now() - (+f.days) * 864e5 : 0;
      const co = f.company.toLowerCase();
      list = jobs.filter(j => {
        if (f.region && !(j.regions || []).includes(f.region)) return false;
        if (f.country && !(j.countries || []).includes(f.country)) return false;
        if (f.wp === "notremote" ? j.workplace === "Remote" : f.wp && j.workplace !== f.wp) return false;
        if (f.role && j.role !== f.role) return false;
        if (f.level && j.level !== f.level) return false;
        if (cutoff && new Date(dateOf(j)) < cutoff) return false;
        if (f.src === "__company" ? !companyKinds.has(j.source) : f.src && j.source !== f.src) return false;
        if (co && !j.company.toLowerCase().includes(co)) return false;
        if (f.only === "new" && !isNew(j)) return false;
        if (f.only === "saved" && !ST.saved[j.id]) return false;
        if (f.only === "applied" && !ST.applied[j.id]) return false;
        if (f.only === "hideapplied" && ST.applied[j.id]) return false;
        if (terms.length) { const h = `${j.title} ${j.company} ${j.location} ${(j.countries || []).join(" ")} ${(j.tags || []).join(" ")}`.toLowerCase();
          if (!terms.every(t => h.includes(t))) return false; }
        return true;
      });
      if (f.sort === "company") list.sort((a, b) => a.company.localeCompare(b.company) || a.title.localeCompare(b.title));
      else if (f.sort === "found") list.sort((a, b) => (b.first_seen || "").localeCompare(a.first_seen || ""));
      else list.sort((a, b) => (dateOf(b) || "").localeCompare(dateOf(a) || ""));
      shown = 50; paint();
    }
    function card(j) {
      const via = companyKinds.has(j.source) ? `${esc(j.company)} careers${j.via ? " (" + esc(j.via) + ")" : ""}` : esc(j.source);
      const where = j.location || (j.countries || []).join(", ") || (j.regions || []).join(", ");
      return `<article class="card job${ST.applied[j.id] ? " applied" : ""}">
        <div class="jhead"><div><a class="jtitle" href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener">${esc(j.title)}</a>
          <div class="jco">${esc(j.company)}${where ? ` · <span class="muted">${esc(where)}</span>` : ""}</div></div>
          <div class="jbtns"><button class="icon jsave${ST.saved[j.id] ? " on" : ""}" data-id="${esc(j.id)}" title="Save">★</button><button class="icon japp${ST.applied[j.id] ? " on" : ""}" data-id="${esc(j.id)}" title="Mark applied">✓</button></div></div>
        <div class="row gap wrap">
          ${isNew(j) ? `<span class="chip chip-ok">New</span>` : ""}
          ${j.workplace ? `<span class="pill">${esc(j.workplace)}</span>` : ""}
          <span class="pill">${esc(ROLE[j.role] || j.role)}</span>
          ${j.level && j.level !== "na" ? `<span class="pill">${esc(LEVEL[j.level])}</span>` : ""}
          ${j.salary ? `<span class="pill">${esc(j.salary)}</span>` : ""}
          <span class="muted small">${j.posted ? "Posted " + esc(ago(j.posted)) : "Found " + esc(ago(j.first_seen))} · via ${via}${j.also && j.also.length ? " · also on " + esc(j.also.join(", ")) : ""}</span>
        </div>
        <div class="row gap"><a class="btn sm primary" href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener">Apply ↗</a><a class="btn sm ghost" href="#/questions?company=${encodeURIComponent(j.company)}">Prep questions</a></div>
      </article>`;
    }
    function paint() {
      const on = ["q","region","country","wp","role","level","days","src","company","only"].filter(k => f[k]).length;
      $("#jcount").textContent = `${list.length.toLocaleString()} of ${jobs.length.toLocaleString()} jobs` + (on ? ` · ${on} filter${on > 1 ? "s" : ""} on` : "");
      $("#jlist").innerHTML = list.slice(0, shown).map(card).join("") || `<div class="card empty">No jobs match these filters.<div class="row center" style="margin-top:12px"><button class="btn" id="jclear2">Clear filters and show all ${jobs.length.toLocaleString()} jobs</button></div></div>`;
      const c2 = $("#jclear2"); if (c2) c2.onclick = () => $("#jreset").click();
      moreBtn();
      bind($("#jlist"));
    }
    function moreBtn() {
      const left = list.length - shown, b = $("#jmore");
      b.hidden = left <= 0;
      b.style.display = left > 0 ? "" : "none";
      b.textContent = `Show ${Math.min(50, left)} more (${left} left)`;
    }
    function more() {
      const start = shown; shown += 50;
      const tmp = document.createElement("div");
      tmp.innerHTML = list.slice(start, shown).map(card).join("");
      bind(tmp);
      const box = $("#jlist");
      while (tmp.firstChild) box.appendChild(tmp.firstChild);
      moreBtn();
    }
    function bind(root) {
      root.querySelectorAll(".jsave").forEach(b => b.onclick = () => { const id = b.dataset.id; ST.saved[id] ? delete ST.saved[id] : (ST.saved[id] = 1); save(); b.classList.toggle("on"); });
      root.querySelectorAll(".japp").forEach(b => b.onclick = () => { const id = b.dataset.id; ST.applied[id] ? delete ST.applied[id] : (ST.applied[id] = new Date().toISOString().slice(0, 10)); save(); b.classList.toggle("on"); b.closest(".job").classList.toggle("applied"); });
    }
    let timer;
    body.querySelectorAll(".jfilters select").forEach(el => el.onchange = () => { read(); apply(); });
    body.querySelectorAll("#jq, #jco").forEach(el => el.oninput = () => { clearTimeout(timer); timer = setTimeout(() => { read(); apply(); }, 200); });
    $("#jmore").onclick = more;
    $("#jreset").onclick = () => { ST.f = {}; save(); draw(app, d, {}); };
    read(); apply();

    drawLinks(body, f.q && f.q.length < 40 ? f.q : "Generative AI Engineer", f.country === "India" ? "India" : "");
    const src = document.createElement("section"); src.className = "card";
    const boardsInfo = (d.sources || []).filter(s => s.kind === "board");
    const comp = (d.sources || []).filter(s => s.kind === "company" && s.count);
    src.innerHTML = `<h3>Where these jobs come from</h3>
      <p class="muted small">Refreshed automatically every 2 hours. Postings older than ${d.max_age_days || 120} days and duplicates are dropped; when a job appears on several sites, the company's own page is kept.</p>
      <h4>Job boards</h4><div class="row gap wrap">${boardsInfo.map(s => `<a class="chip ${s.count ? "chip-co" : "chip-muted"}" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener" title="${esc(s.error || "")}">${esc(s.name)} · ${s.count}</a>`).join("")}</div>
      <h4>Company career pages (${comp.length} with openings)</h4><div class="row gap wrap">${comp.map(s => `<span class="chip">${esc(s.name)} · ${s.count}</span>`).join("")}</div>
      <p class="muted small">Job listings belong to their original sites: Remotive, Remote OK, Jobicy, Himalayas, Arbeitnow, Working Nomads, We Work Remotely, The Muse and Hacker News, linked above, and each company's own careers page.</p>`;
    body.appendChild(src);
  }
})();
