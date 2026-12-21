# Gen AI Interview Prep

A free, no-login web app for preparing for Generative AI / LLM engineer interviews.

## What's inside
- **Learning path**: 19 topic lessons, in order. For each topic you learn the concept first (teaching-style explanation, diagram, how to approach questions on it, common mistakes, a checklist), then read that topic's interview questions, then take a quiz on it.
- **Question bank**: 1,049 questions across 19 topics, filterable by topic, difficulty, company, role (GenAI engineer, LLM/ML engineer, architect, data scientist, MLOps, research, prompt/AI product) and experience level (fresher to 6+ years). Every question has an answer written the way you would say it in the interview, plus detailed notes, key points and likely follow-ups. Each question links to the public interview reports it was drawn from; questions without a company source are marked "Commonly asked".
- **Interview round guides**: 14 guides (recruiter screen, ML/LLM fundamentals, coding, RAG and agents deep dives, system design, project deep dive, behavioral, HR and negotiation and more), each with what to say first and next, a worked example, and do's and don'ts. Includes a 2/4/8-week prep plan.
- **System design**: 43 Gen AI case studies, each with an architecture diagram, a step-by-step walkthrough of what to say, trade-offs and follow-ups, plus requirements, architecture, metrics and pitfalls.
- **Mock interview**: timed questions by topic, company, role and level, with optional voice dictation and a key-point checklist.
- **Quiz**: 298 multiple-choice questions with explanations, per topic or mixed. **Flashcards** with spaced repetition.
- **Company guides**: 78 companies worldwide (Indian IT services and consulting, product companies, big tech, AI labs), with process and focus areas from public reports.
- **Portfolio projects**: 36 projects by role and level, each with what it proves, build order, stack, stretch goals, how to talk about it and a resume line.
- **Gen AI jobs**: Gen AI, LLM and ML engineering openings worldwide, collected every 2 hours by a GitHub Action from company career pages (Greenhouse, Lever, Ashby, Workable, Recruitee and SmartRecruiters boards of 170+ AI labs, big tech and Indian product companies) and public job boards (Remotive, Remote OK, Jobicy, Himalayas, Arbeitnow, Working Nomads, We Work Remotely, The Muse, Hacker News "Who is hiring"). Filter by region, country, remote, role type, experience, date posted, source and company; save jobs and mark the ones you applied to. For LinkedIn, Naukri, Indeed and company sites that don't allow automated collection, the page opens their own searches with your keywords.
- **ATS resume checker**, **STAR story builder**, **study plan generator**, **cheat sheet** and a **sources** page (294 sources).

Progress is saved in your browser (localStorage); export/import it as JSON from the header.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Notes
Company attributions come only from public interview reports (Glassdoor, Interview Query, Dataford, Reddit, Blind, PracHub and others); see the Sources page. Interview processes change, so treat them as a guide.

## Jobs refresh
`scripts/fetch_jobs.py` (Python standard library only) writes `data/jobs.json`; `.github/workflows/jobs.yml` runs it every 2 hours and commits the result. Edit `scripts/jobs_config.json` to add companies. Optional extra coverage: add free keys from Adzuna (`ADZUNA_APP_ID`, `ADZUNA_APP_KEY`) or Jooble (`JOOBLE_KEY`) as repository secrets.
