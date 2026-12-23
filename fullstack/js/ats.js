// Client-side ATS checker. Nothing leaves the browser.
// Scoring approach mirrors how ATS tools are described publicly: parse → normalize → keyword match → rank,
// plus checks for standard section headings, contact details and parse-friendly formatting.
(function () {
  // Canonical skill → aliases. Matching is case-insensitive on word boundaries.
  const SKILLS = {
 "React": [
  "react",
  "react.js",
  "reactjs"
 ],
 "Next.js": [
  "next.js",
  "nextjs"
 ],
 "Angular": [
  "angular",
  "angularjs"
 ],
 "Vue": [
  "vue",
  "vue.js",
  "vuejs",
  "nuxt"
 ],
 "JavaScript": [
  "javascript",
  "es6",
  "ecmascript"
 ],
 "TypeScript": [
  "typescript"
 ],
 "HTML": [
  "html",
  "html5"
 ],
 "CSS": [
  "css",
  "css3",
  "sass",
  "scss"
 ],
 "Tailwind / Bootstrap": [
  "tailwind",
  "tailwindcss",
  "bootstrap",
  "material ui",
  "mui"
 ],
 "Redux / State management": [
  "redux",
  "redux toolkit",
  "zustand",
  "mobx",
  "context api"
 ],
 "TanStack Query": [
  "react query",
  "tanstack query",
  "rtk query"
 ],
 "Accessibility": [
  "accessibility",
  "wcag",
  "aria",
  "a11y"
 ],
 "Responsive Design": [
  "responsive design",
  "responsive",
  "mobile-first"
 ],
 "Node.js": [
  "node.js",
  "nodejs",
  "node js"
 ],
 "Express": [
  "express",
  "express.js",
  "expressjs"
 ],
 "NestJS": [
  "nestjs",
  "nest.js"
 ],
 "Java": [
  "java",
  "core java",
  "java 8",
  "java 17",
  "java 21"
 ],
 "Spring Boot": [
  "spring boot",
  "springboot",
  "spring mvc",
  "spring"
 ],
 "Hibernate / JPA": [
  "hibernate",
  "jpa",
  "spring data"
 ],
 "Python": [
  "python"
 ],
 "FastAPI": [
  "fastapi"
 ],
 "Django": [
  "django",
  "drf",
  "django rest framework"
 ],
 "Flask": [
  "flask"
 ],
 ".NET / C#": [
  ".net",
  "asp.net",
  "c#",
  ".net core"
 ],
 "Go": [
  "golang"
 ],
 "PHP / Laravel": [
  "php",
  "laravel"
 ],
 "REST APIs": [
  "rest api",
  "rest apis",
  "restful",
  "rest",
  "api development"
 ],
 "GraphQL": [
  "graphql",
  "apollo"
 ],
 "gRPC": [
  "grpc"
 ],
 "WebSockets": [
  "websocket",
  "websockets",
  "socket.io",
  "server-sent events"
 ],
 "SQL": [
  "sql"
 ],
 "PostgreSQL": [
  "postgresql",
  "postgres"
 ],
 "MySQL": [
  "mysql"
 ],
 "SQL Server / Oracle": [
  "sql server",
  "oracle",
  "mssql"
 ],
 "MongoDB": [
  "mongodb",
  "mongoose",
  "mongo"
 ],
 "NoSQL": [
  "nosql",
  "dynamodb",
  "cassandra",
  "firestore"
 ],
 "Redis / Caching": [
  "redis",
  "caching",
  "memcached"
 ],
 "Elasticsearch": [
  "elasticsearch",
  "opensearch"
 ],
 "ORM": [
  "orm",
  "prisma",
  "sequelize",
  "typeorm",
  "sqlalchemy"
 ],
 "Kafka / Queues": [
  "kafka",
  "rabbitmq",
  "sqs",
  "celery",
  "message queue"
 ],
 "Microservices": [
  "microservices",
  "microservice"
 ],
 "System Design": [
  "system design",
  "distributed systems",
  "scalable"
 ],
 "Authentication": [
  "authentication",
  "authorization",
  "oauth",
  "oauth2",
  "jwt",
  "sso",
  "openid"
 ],
 "Web Security": [
  "owasp",
  "xss",
  "csrf",
  "web security"
 ],
 "Unit Testing": [
  "unit testing",
  "unit tests",
  "jest",
  "vitest",
  "junit",
  "mockito",
  "pytest",
  "testing library",
  "mocha"
 ],
 "E2E Testing": [
  "cypress",
  "playwright",
  "selenium",
  "end-to-end"
 ],
 "Docker": [
  "docker",
  "containerization",
  "containers"
 ],
 "Kubernetes": [
  "kubernetes",
  "k8s",
  "eks",
  "aks",
  "gke"
 ],
 "AWS": [
  "aws",
  "amazon web services",
  "lambda",
  "ec2",
  "s3"
 ],
 "Azure": [
  "azure"
 ],
 "GCP": [
  "gcp",
  "google cloud"
 ],
 "CI/CD": [
  "ci/cd",
  "cicd",
  "github actions",
  "jenkins",
  "gitlab ci",
  "azure devops"
 ],
 "Terraform / IaC": [
  "terraform",
  "cloudformation",
  "cdk"
 ],
 "Git": [
  "git",
  "github",
  "gitlab"
 ],
 "Linux": [
  "linux",
  "bash",
  "shell scripting"
 ],
 "Monitoring": [
  "monitoring",
  "observability",
  "prometheus",
  "grafana",
  "datadog",
  "sentry",
  "opentelemetry"
 ],
 "Performance": [
  "web vitals",
  "performance optimization",
  "performance optimisation",
  "lighthouse"
 ],
 "Webpack / Vite": [
  "webpack",
  "vite",
  "rollup"
 ],
 "Data Structures & Algorithms": [
  "data structures",
  "algorithms",
  "dsa"
 ],
 "Design Patterns": [
  "design patterns",
  "solid principles",
  "solid",
  "oop",
  "oops",
  "object-oriented"
 ],
 "Mobile (React Native)": [
  "react native",
  "flutter"
 ],
 "AI integration": [
  "llm",
  "openai",
  "generative ai",
  "genai",
  "rag"
 ],
 "Agile": [
  "agile",
  "scrum",
  "jira"
 ]
};

  const SECTIONS = {
    "Summary": ["summary","profile","professional summary","objective","about me"],
    "Experience": ["experience","work experience","professional experience","employment","work history"],
    "Education": ["education","academic","qualifications"],
    "Skills": ["skills","technical skills","core skills","skills & tools","technologies","tech stack"],
    "Projects": ["projects","personal projects","key projects","academic projects"],
    "Certifications": ["certifications","certificates","licenses"]
  };

  const ACTION_VERBS = ["built","developed","designed","implemented","deployed","led","architected","optimized","optimised","reduced","improved","increased","automated","launched","created","delivered","scaled","migrated","fine-tuned","integrated","engineered","owned","drove","accelerated","shipped","evaluated","trained","productionized","orchestrated"];
  const WEAK = ["responsible for","worked on","helped with","assisted in","involved in","duties included","various tasks"];

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function has(text, alias) {
    const re = new RegExp("(^|[^a-z0-9+#])" + esc(alias) + "($|[^a-z0-9+#])", "i");
    return re.test(text);
  }
  function count(text, alias) {
    const re = new RegExp("(^|[^a-z0-9+#])" + esc(alias) + "(?=$|[^a-z0-9+#])", "gi");
    return (text.match(re) || []).length;
  }
  // A specific tool implies its category (FAISS implies vector databases experience).
  const IMPLIES = {
    "JavaScript": ["React","Next.js","Angular","Vue","Node.js","Express","NestJS","TypeScript"],
    "React": ["Next.js","TanStack Query"], "Node.js": ["Express","NestJS"], "Java": ["Spring Boot","Hibernate / JPA"], "Python": ["FastAPI","Django","Flask"],
    "SQL": ["PostgreSQL","MySQL","SQL Server / Oracle"], "NoSQL": ["MongoDB"], "HTML": ["React","Angular","Vue"], "Unit Testing": [], "Git": ["CI/CD"]
  };
  function findSkills(text) {
    const out = {};
    for (const [canon, aliases] of Object.entries(SKILLS)) {
      let n = 0;
      for (const a of aliases) n += count(text, a);
      if (n) out[canon] = n;
    }
    return out;
  }
  function withImplied(found) {
    const out = { ...found };
    for (const [cat, tools] of Object.entries(IMPLIES)) if (!out[cat] && tools.some(t => found[t])) out[cat] = 1;
    return out;
  }

  // Generic important words from the JD that aren't in the taxonomy (e.g. domain terms).
  const STOP = new Set("a an the and or of to in on for with by at from as is are be will you we our your their this that these those it its into using use able ability strong good excellent experience years year plus must should can may including such other etc work working team teams role candidate candidates job knowledge understanding skills skill required requirements preferred responsibilities develop development building build design across within about who what when where how all any more most new well also have has had not but if than then them they he she his her i me my us out up down over under per via based like least one two three four five".split(" "));
  function topTerms(text, n) {
    const words = text.toLowerCase().replace(/[^a-z0-9+#.\- ]/g, " ").split(/\s+/).filter(w => w.length > 3 && !STOP.has(w) && !/^\d+$/.test(w));
    const freq = {};
    words.forEach(w => { w = w.replace(/[.\-]+$/, ""); if (w) freq[w] = (freq[w] || 0) + 1; });
    return Object.entries(freq).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([w]) => w);
  }

  function analyze(resume, jd) {
    const R = resume || "", J = jd || "";
    const rl = R.toLowerCase();
    const result = { checks: [], tips: [] };

    // 1. Skill / keyword match (55%)
    const jdSkills = findSkills(J), resSkills = withImplied(findSkills(R));
    const jdList = Object.keys(jdSkills).sort((a, b) => jdSkills[b] - jdSkills[a]);
    const matched = jdList.filter(s => resSkills[s]);
    const missing = jdList.filter(s => !resSkills[s]);
    // weight skills mentioned more often in the JD higher
    let wTot = 0, wHit = 0;
    jdList.forEach(s => { const w = Math.min(3, jdSkills[s]); wTot += w; if (resSkills[s]) wHit += w; });
    const skillScore = jdList.length ? wHit / wTot : (Object.keys(resSkills).length ? 0.6 : 0);

    // 2. Other JD terms (10%)
    const terms = topTerms(J, 25).filter(t => !Object.values(SKILLS).some(al => al.includes(t)));
    const termHit = terms.filter(t => rl.includes(t));
    const termMiss = terms.filter(t => !rl.includes(t));
    const termScore = terms.length ? termHit.length / terms.length : 0.6;

    // 3. Sections (12%)
    const lines = R.split(/\n/).map(l => l.trim());
    const foundSections = [];
    for (const [name, heads] of Object.entries(SECTIONS)) {
      if (lines.some(l => l.length < 40 && heads.some(h => l.toLowerCase().replace(/[:\-–|•#*]/g, "").trim() === h))) foundSections.push(name);
    }
    const need = ["Experience", "Education", "Skills"];
    const secScore = (need.filter(n => foundSections.includes(n)).length / need.length) * 0.75 + (foundSections.includes("Projects") || foundSections.includes("Summary") ? 0.25 : 0);

    // 4. Contact (6%)
    const email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(R);
    const phone = /(\+?\d[\d\s\-()]{8,}\d)/.test(R);
    const linkedin = /linkedin\.com\//i.test(R);
    const github = /github\.com\//i.test(R);
    const contactScore = (email + phone + (linkedin || github)) / 3;

    // 5. Impact & writing (12%)
    const bullets = lines.filter(l => /^[-•*▪●◦]/.test(l) || (l.length > 30 && /^[A-Z][a-z]+ed\b/.test(l)));
    const quantified = lines.filter(l => /\d+(\.\d+)?\s?(%|x|×|ms|s\b|k\b|m\b|cr|lakh|\+|users|requests|docs|documents|hours|days)/i.test(l) || /\$\s?\d|₹\s?\d|inr\s?\d/i.test(l));
    const verbsUsed = ACTION_VERBS.filter(v => has(rl, v));
    const weakUsed = WEAK.filter(w => rl.includes(w));
    const quantRatio = Math.min(1, quantified.length / Math.max(4, bullets.length * 0.5));
    const impactScore = Math.max(0, Math.min(1, quantRatio * 0.6 + Math.min(1, verbsUsed.length / 8) * 0.4 - weakUsed.length * 0.05));

    // 6. Length & formatting (5%)
    const words = R.split(/\s+/).filter(Boolean).length;
    let lenScore = 1;
    if (words < 250) lenScore = 0.4; else if (words < 400) lenScore = 0.75; else if (words > 1100) lenScore = 0.6;
    const oddChars = (R.match(/[│┃┆┊║■◆★✓✔➤►▶]/g) || []).length;
    const tabsHeavy = (R.match(/\t/g) || []).length > 25;
    const fmtScore = Math.max(0, lenScore - (oddChars > 10 ? 0.2 : 0) - (tabsHeavy ? 0.2 : 0));

    const score = Math.round(100 * (0.55 * skillScore + 0.10 * termScore + 0.12 * secScore + 0.06 * contactScore + 0.12 * impactScore + 0.05 * fmtScore));

    result.score = score;
    result.parts = [
      ["Skill keyword match", skillScore, 55],
      ["Other job-description terms", termScore, 10],
      ["Standard sections", secScore, 12],
      ["Contact details", contactScore, 6],
      ["Impact & action verbs", impactScore, 12],
      ["Length & parse-friendly format", fmtScore, 5]
    ];
    result.matched = matched; result.missing = missing;
    result.resumeOnly = Object.keys(resSkills).filter(s => !jdSkills[s]);
    result.termHit = termHit; result.termMiss = termMiss;
    result.foundSections = foundSections;
    result.stats = { words, bullets: bullets.length, quantified: quantified.length, verbs: verbsUsed, weak: weakUsed, email, phone, linkedin, github };

    const t = result.tips;
    if (!J.trim()) t.push("Paste the job description too. ATS ranking is about matching a specific posting, so the score is much more useful with one.");
    if (missing.length) t.push(`Add the missing skills you genuinely have (${missing.slice(0, 6).join(", ")}${missing.length > 6 ? "…" : ""}) in your Skills section and again inside an experience or project bullet that shows you used them.`);
    need.filter(n => !foundSections.includes(n)).forEach(n => t.push(`Add a clearly labelled "${n}" heading. Parsers look for standard section names; creative headings can get your content misfiled.`));
    if (!email || !phone) t.push("Put your email and phone number in the body of the resume (not in a header/footer or image), so the parser can read them.");
    if (!linkedin && !github) t.push("Add your LinkedIn and GitHub URLs; for developer roles a GitHub with real projects helps a lot.");
    if (quantified.length < 4) t.push("Quantify results: page load cut from 4s to 1.2s, 10k daily users, error rate down 60%, cost down 40%. Only " + quantified.length + " lines have numbers right now.");
    if (weakUsed.length) t.push(`Replace weak phrases (${weakUsed.join(", ")}) with strong action verbs: built, deployed, reduced, scaled.`);
    if (words < 400) t.push("The resume looks short (" + words + " words). Add detail on your projects: architecture, tools and measured results.");
    if (words > 1100) t.push("The resume is long (" + words + " words). Keep it to 1–2 pages and cut older or unrelated items.");
    if (oddChars > 10 || tabsHeavy) t.push("Your text has many special symbols or tab-aligned columns, often a sign of a multi-column or graphic template. Use a single-column layout with plain bullets.");
    t.push("Spell out acronyms once, e.g. \"Continuous Integration (CI)\", so both forms match.");
    t.push("Save as .docx or a text-based PDF (you should be able to select the text). Scanned or image PDFs often parse to almost nothing.");
    t.push("Don't hide keywords in white text or stuff them. Recruiters read the parsed text and it backfires.");
    return result;
  }

  window.ATS = { analyze, SKILLS };
})();
