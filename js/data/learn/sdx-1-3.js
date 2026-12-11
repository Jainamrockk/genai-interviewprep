window.SDX = window.SDX || {};
Object.assign(window.SDX, {
"Design a training system for customer-care agents built from 10,000 unlabeled call transcripts (reported at Sprinklr)": {
"diagram": {
"nodes": [
{
"id": "raw",
"label": "10k call transcripts",
"lane": "data"
},
{
"id": "pii",
"label": "PII scrubbing",
"lane": "app"
},
{
"id": "emb",
"label": "Embeddings + clustering",
"lane": "ai"
},
{
"id": "lab",
"label": "LLM labels + scenario cards",
"lane": "ai"
},
{
"id": "sme",
"label": "SME review + catalogue",
"lane": "user"
},
{
"id": "tr",
"label": "Trainee agent (UI)",
"lane": "user"
},
{
"id": "sim",
"label": "Customer simulator LLM",
"lane": "ai"
},
{
"id": "ses",
"label": "Session service",
"lane": "app"
},
{
"id": "jd",
"label": "Rubric checks + LLM judge",
"lane": "ai"
},
{
"id": "qa",
"label": "QA lead calibration",
"lane": "ops"
},
{
"id": "cur",
"label": "Adaptive curriculum",
"lane": "app"
},
{
"id": "pr",
"label": "Skill profiles + outcomes",
"lane": "data"
}
],
"edges": [
{
"from": "raw",
"to": "pii",
"label": "transcripts"
},
{
"from": "pii",
"to": "emb",
"label": "clean text"
},
{
"from": "emb",
"to": "lab",
"label": "intent clusters"
},
{
"from": "lab",
"to": "sme",
"label": "draft cards"
},
{
"from": "sme",
"to": "ses",
"label": "approved scenarios"
},
{
"from": "tr",
"to": "ses",
"label": "practice"
},
{
"from": "ses",
"to": "sim",
"label": "card + turn"
},
{
"from": "sim",
"to": "tr",
"label": "customer reply"
},
{
"from": "ses",
"to": "jd",
"label": "transcript"
},
{
"from": "qa",
"to": "jd",
"label": "human scores"
},
{
"from": "jd",
"to": "pr",
"label": "scores, feedback"
},
{
"from": "pr",
"to": "cur",
"label": "weak skills"
},
{
"from": "cur",
"to": "ses",
"label": "next scenario"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me make sure I understand the goal. We have 10,000 unlabelled call transcripts and want new human agents to practise against simulated customers, with scores and feedback. Is practice by chat or voice? Which skills matter: empathy, policy accuracy, de-escalation, resolution? Who defines good behaviour, and do we have QA scorecards? How many trainees? I'll assume **text-first practice with voice later, an existing QA scorecard, ~500 trainees a quarter, and QA leads available to review scenarios and calibrate scoring**.",
"detail": "Interviewers like this question because it has no labels: you have to **create structure from raw data** and then **build trustworthy evaluation**. Clarify the three products inside it: a scenario catalogue, a customer simulator, and a scoring and feedback engine.\n- **Functional:** turn transcripts into scenarios with goals, personas and hidden facts; simulate realistic customers who behave consistently; score trainee replies against a rubric with evidence; recommend what to practise next.\n- **Non-functional:** PII never leaks from transcripts into scenarios or simulator output; scores agree with human QA; simulated customers are realistic; latency feels conversational (~1–2 s per turn).\n- **Success:** not judge scores but real outcomes: trainees' CSAT and first-contact resolution after going live, compared with a control group.\nAsk about languages and channels, since a voice simulator adds ASR and TTS latency and cost."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "A 10-minute call at ~150 words a minute is about 1,500 words, or ~2k tokens, so the corpus is **~20M tokens**, cheap to process several times. Clustering might yield 50–150 intents, so a catalogue of **100–200 scenario cards**. For practice, 500 trainees doing 10 sessions a week at 15 turns with ~2k tokens of context per turn is **~150M simulator tokens a week**, plus judging, so on the order of a couple of hundred dollars a week at assumed prices.",
"detail": "Arithmetic:\n- **Corpus:** 10k × 2k tokens = 20M tokens. Labelling clusters and drafting cards with a strong model costs little even if we read a few transcripts per cluster in full.\n- **Embeddings:** 10k transcripts (or per-call summaries) → 10k vectors; trivial.\n- **Practice load:** 500 × 10 = 5,000 sessions/week × 15 turns × 2k tokens = 150M tokens/week ≈ **$150/week** at an assumed $1/M.\n- **Judging:** ~10k tokens per session (transcript + rubric + evidence) × 5,000 = 50M tokens/week ≈ $50/week.\n- **Concurrency:** if sessions cluster in training hours (8 h/day, 5 days), 5,000 sessions ÷ 40 h ≈ 125 sessions/h; with ~15 min each, about 30 concurrent sessions, tiny load.\n- **Human effort:** SME review of ~150 cards at ~15 minutes each ≈ 38 hours, a realistic one-off cost; QA calibration of ~200 scored sessions per judge version."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "There are three pipelines. **Scenario mining**: scrub PII, embed transcripts or their summaries, cluster by intent, and have an LLM label each cluster and write scenario cards with goal, persona, hidden facts, relevant policies and what a good resolution looks like; SMEs review them into a catalogue. **Practice**: a session service drives an LLM customer simulator from a card. **Scoring**: deterministic checks plus an LLM judge with evidence, calibrated against QA leads, update skill profiles, and an adaptive curriculum picks the next scenario.",
"detail": "Explain each piece:\n- **Clustering:** summarise each call first (customer intent, outcome, emotion), embed the summaries, cluster (e.g. HDBSCAN or k-means with a chosen k), and inspect. Summaries cluster more cleanly than raw transcripts full of greetings and hold music.\n- **Scenario cards:** structured JSON, e.g. {intent: 'double charge', persona: 'frustrated, short on time', opening line, hidden facts: ['charged twice on 3rd', 'already called once'], reveal rules, policies: ['refund within 5 days'], escalation triggers, good resolution}.\n- **Simulator:** an LLM role-plays the customer, conditioned on the card and the conversation so far.\n- **Judge:** rubric items (verified identity, acknowledged frustration, stated correct policy, offered resolution, confirmed next steps) scored with quoted evidence from the trainee's messages.\n- **Curriculum:** skill-level scores drive scenario selection, weighted by frequency and business risk."
},
{
"phase": "Data processing and the scenario catalogue",
"minutes": "17–23",
"say": "PII scrubbing comes first and is non-negotiable: names, phone numbers, addresses, account and card numbers are replaced with realistic fake values. Then each transcript is summarised into intent, steps and outcome. Clusters are labelled by an LLM that reads representative and edge-case transcripts. I'd weight scenarios by how often the intent occurs and by business risk, so rare but costly situations, like legal threats, still get practised.",
"detail": "Details:\n- **PII:** pattern matching plus NER, then replacement with consistent synthetic values ('Priya' → 'Anita' throughout); audit samples by humans. Scenario cards and simulator outputs must never contain real customer data.\n- **Outcome labels:** from the transcript summary (resolved, escalated, churned) plus any CRM metadata; good and bad calls in the same cluster show what separates them, which feeds the rubric.\n- **Card quality:** SMEs check realism, policy accuracy and difficulty; each card gets a difficulty rating and target skills.\n- **Coverage:** clusters with few transcripts may still matter; synthetic variants can be generated, reviewed by SMEs.\n- **Policy freshness:** cards link to policy documents; when a policy changes, affected cards are flagged for review.\n- **Versioning:** cards are versioned so scores stay comparable over time."
},
{
"phase": "Models and prompting",
"minutes": "23–29",
"say": "The simulator prompt gives the model the scenario card, the persona's emotional state, which hidden facts it may reveal and when (for example only if asked the right question), escalation rules (gets angrier if ignored twice), and instructions to stay in character and never act as the agent. The judge gets the rubric, policies and transcript, and must quote evidence for each score. Deterministic checks handle things like whether identity verification happened before account details were shared.",
"detail": "Prompting specifics:\n- **Consistency:** keep a state object per session (revealed facts, mood level, whether the issue is resolved) that the orchestrator updates and passes each turn, rather than relying on the model's memory; this prevents the customer contradicting itself.\n- **Realism:** few-shot snippets of real (scrubbed) customer turns from the cluster capture how customers actually speak; vary verbosity and tone.\n- **Guardrails:** the simulator must not reveal hidden facts unprompted or resolve the issue itself.\n- **Judge design:** per-criterion scores (0–2) with evidence quotes, plus an overall comment and one specific improvement tip. Evidence makes feedback actionable and lets QA audit it.\n- **Deterministic checks:** regex or classifier for compliance phrases, policy numbers, required disclosures, prohibited statements.\n- **Model choice:** a mid-size model is often enough for the simulator; a stronger model for judging, since accuracy matters more there."
},
{
"phase": "Deep dive: judge calibration and simulator realism",
"minutes": "29–38",
"say": "The interviewer will likely ask how we trust the scores. I'd have QA leads score a few hundred sessions with the same rubric, measure agreement between the judge and humans per criterion, and only use criteria where agreement is close to human-to-human agreement. Low-agreement criteria get better rubric wording, examples, or go to human review. For realism, I'd run blind tests where QA leads compare simulated and real customer turns.",
"detail": "Going deeper:\n- **Agreement metrics:** Cohen's kappa or correlation per criterion; compare with inter-rater agreement among QA leads, which is the ceiling.\n- **Bias checks:** judges can favour longer or more polite responses; check score vs length correlation, and include rubric examples where concise answers score high.\n- **Gaming the judge** is a listed pitfall: trainees may learn phrases the judge rewards. Rotate rubric phrasing, rely on outcome-oriented criteria (was the problem actually solved, was the policy correct) and keep humans in periodic review.\n- **Simulator realism:** a 'Turing-style' test where reviewers guess which transcript is real; track realism scores per card; adjust cards that feel scripted.\n- **Difficulty control:** mood escalation and hidden-fact rules make scenarios harder or easier for adaptive training.\n- **Recalibration:** whenever the judge model or rubric changes, rerun the calibration set before deploying."
},
{
"phase": "Evaluation and monitoring",
"minutes": "38–44",
"say": "Three levels of evaluation. The **judge**: agreement with QA leads per criterion. The **training system**: trainee skill progression across sessions and time to proficiency. And the real test: **business outcomes** after go-live, comparing CSAT, first-contact resolution and QA scores of trainees who used the simulator with a control or historical cohort. I'd also monitor PII leak checks and simulator realism ratings.",
"detail": "Metrics:\n- **Judge quality:** kappa per criterion vs QA leads; drift checks monthly with fresh human labels.\n- **Learning curves:** per-skill scores over sessions; plateaus suggest scenarios are too easy or feedback isn't actionable.\n- **Real-world impact:** a controlled rollout (some cohorts with the simulator, some without) or a stepped rollout across sites, so improvement can be attributed rather than assumed.\n- **Engagement:** sessions per trainee, completion rate, trainee ratings of realism and feedback usefulness.\n- **Safety:** automated PII scans on generated outputs; zero tolerance.\n- **Catalogue health:** coverage of top intents, share of scenarios flagged by trainees as unrealistic, policy-change review lag."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "Load is small and predictable, so a modest model deployment or API budget covers it, with prompt caching for the card and instructions. Sessions persist state, so a dropped connection resumes. New transcripts are processed monthly to discover new intents. Adding voice means ASR and TTS in the loop with tighter latency budgets. If the judge is unavailable, sessions still run and are scored later; feedback is never invented.",
"detail": "Notes:\n- **Cost:** a few hundred dollars a week for text; voice adds ASR/TTS costs and needs streaming to keep turns under ~1.5 s.\n- **Prompt caching:** the card and system prompt are a stable prefix per session.\n- **Refresh pipeline:** monthly ingestion of new transcripts, re-clustering, comparison with existing clusters to find new intents, SME review of new cards.\n- **Multi-tenant (if a product):** isolate each client's transcripts, cards and trainee data; never mix scenarios across clients.\n- **Failure modes:** simulator going off-script is caught by a checker that compares outputs with the card's state; judge failures queue for later scoring.\n- **Human oversight:** QA leads review a sample of scored sessions weekly."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: we turn 10,000 unlabelled transcripts into a reviewed scenario catalogue by scrubbing PII, summarising, clustering and having an LLM draft scenario cards that SMEs approve. A stateful LLM simulator role-plays customers from those cards; deterministic checks plus a calibrated LLM judge score trainees with evidence; an adaptive curriculum targets weak skills. Success is proven by real CSAT and first-contact resolution, not by judge scores.",
"detail": "Map to the requirements: **raw transcripts to scenarios** (PII scrub, summaries, clustering, cards, SME review), **simulated customers** (card-driven, stateful, realistic, consistent), **scoring and feedback** (rubric, evidence, deterministic checks, calibration against QA leads, curriculum). Address the pitfalls: PII leakage (scrubbing, synthetic substitutes, scans), gaming the judge (outcome-based criteria, rotating rubrics, human review), unrealistic customers (few-shot real phrasing, realism tests). End on measurement: 'The real question is whether trained agents do better with real customers, so I'd design the rollout as a controlled comparison from day one.' That closes the loop from data to business impact, and it is the point interviewers remember. Offer to go deeper on calibration or the simulator state design."
}
],
"tradeoffs": [
"Clustering raw transcripts vs clustering LLM summaries: summaries remove noise and cluster by intent more cleanly, at a small processing cost.",
"Free-form simulator vs state-driven simulator: free-form feels natural but drifts and contradicts itself; explicit state keeps it consistent.",
"LLM judge vs human QA scoring: the judge scales and gives instant feedback; humans remain the calibration source and handle low-agreement criteria.",
"Frequency-weighted vs risk-weighted scenarios: frequency builds everyday competence; risk weighting ensures rare costly situations are practised. Combine both.",
"Strong model vs mid-size model for the simulator: mid-size is cheaper and often realistic enough; use the stronger model for judging where accuracy matters most.",
"Text vs voice practice: text is cheaper and faster to build; voice is closer to the real job but adds ASR/TTS latency and cost."
],
"followups": [
"How do you know the clusters correspond to real customer intents?",
"How do you stop the simulated customer from revealing everything in the first message?",
"How would you show that the LLM judge is trustworthy?",
"Trainees are scoring higher every week but real CSAT isn't improving. What's wrong?",
"How do you make sure no real customer data appears in a scenario?",
"What changes when you move from text to voice practice?"
]
},
"Design a review summarization system that extracts key concepts and sentiment (reported at Amazon)": {
"diagram": {
"nodes": [
{
"id": "src",
"label": "New reviews stream",
"lane": "user"
},
{
"id": "ing",
"label": "Ingestion + spam filter",
"lane": "app"
},
{
"id": "dd",
"label": "Dedup / fake detection",
"lane": "ai"
},
{
"id": "ex",
"label": "Distilled aspect extractor",
"lane": "ai"
},
{
"id": "teach",
"label": "Teacher LLM (labels)",
"lane": "ai"
},
{
"id": "norm",
"label": "Aspect taxonomy mapper",
"lane": "app"
},
{
"id": "agg",
"label": "Aggregates per aspect",
"lane": "data"
},
{
"id": "trg",
"label": "Re-summary trigger",
"lane": "app"
},
{
"id": "sum",
"label": "Summary LLM (grounded)",
"lane": "ai"
},
{
"id": "chk",
"label": "Faithfulness + quote check",
"lane": "ops"
},
{
"id": "pg",
"label": "Product page",
"lane": "user"
},
{
"id": "mon",
"label": "Audits + A/B metrics",
"lane": "ops"
}
],
"edges": [
{
"from": "src",
"to": "ing",
"label": "reviews"
},
{
"from": "ing",
"to": "dd",
"label": "clean text"
},
{
"from": "dd",
"to": "ex",
"label": "genuine reviews"
},
{
"from": "teach",
"to": "ex",
"label": "distillation"
},
{
"from": "ex",
"to": "norm",
"label": "aspect + sentiment"
},
{
"from": "norm",
"to": "agg",
"label": "update counts"
},
{
"from": "agg",
"to": "trg",
"label": "shift detected"
},
{
"from": "trg",
"to": "sum",
"label": "aggregates + quotes"
},
{
"from": "sum",
"to": "chk",
"label": "draft summary"
},
{
"from": "chk",
"to": "pg",
"label": "published summary"
},
{
"from": "agg",
"to": "pg",
"label": "aspect chips"
},
{
"from": "chk",
"to": "mon",
"label": "audit samples"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me confirm the output. On the product page, do we want a short paragraph plus aspect chips like 'battery life: mostly positive', with representative quotes? How many products and reviews, and how fast do new reviews arrive? How fresh must summaries be? Any categories with special risks, like baby products or supplements? I'll assume **~10M products with reviews, ~500M existing reviews, ~2M new a day, summaries refreshed within a day of meaningful change, and safety issues always surfaced**.",
"detail": "This is a cost-at-scale and faithfulness problem. The interviewer wants to see that you **don't run a big LLM over every review every time**, and that summaries are grounded in counts and real quotes.\n- **Functional:** extract aspects (battery, fit, sound quality) with sentiment and evidence spans; normalise them to a category taxonomy; aggregate per product; generate a short summary plus aspect chips with representative quotes; update as reviews arrive.\n- **Non-functional:** grounded (no claims not supported by reviews), representative (reflects proportions, not just loud reviews), robust to fake reviews, cost-efficient at catalog scale, freshness within ~a day.\n- **Safety:** rare but serious issues (burns, allergic reactions, choking hazards) must not be averaged away.\nAsk whether there is an existing fake-review detection system, because summaries built on manipulated reviews are worse than none."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "Running a hosted LLM over all 500M reviews at ~150 tokens each is **75B tokens, roughly $37k** at an assumed $0.50 per million, and repeating that would be wasteful. A distilled small model at an assumed 1,000 reviews a second per GPU backfills the corpus in **about 140 GPU-hours** and handles 2M new reviews a day in under an hour of GPU time. Summaries regenerate only when aggregates shift: maybe 200k products a day at ~3k tokens, **~600M tokens, about $300 a day**.",
"detail": "Arithmetic (throughputs and prices are assumptions to benchmark):\n- **Teacher-only backfill:** 500M × 150 = 75B tokens × $0.50/M = $37.5k one-off, plus ongoing 2M × 150 = 300M tokens/day ≈ $150/day.\n- **Distilled extractor:** 500M ÷ 1,000/s = 500,000 s ≈ 139 GPU-hours; on 20 GPUs ≈ 7 hours. New reviews: 2M ÷ 1,000 = 2,000 GPU-seconds/day.\n- **Teacher labels for distillation:** ~200k reviews labelled by the strong model (30M tokens, ~$15), with a human-checked subset.\n- **Summaries:** if 2% of products (200k) cross a re-summary threshold daily × 3k tokens (aggregates + ~20 quotes + instructions) = 600M tokens ≈ $300/day.\n- **Naive approach** (re-summarise all reviews of every product daily) would be orders of magnitude more.\n- **Storage:** extracted aspects ~5 per review × 500M = 2.5B rows of small records, warehouse-scale but routine."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "New reviews go through ingestion with spam filtering and dedup, with suspected fake reviews excluded. An aspect extractor, a small model distilled from a strong LLM, outputs aspect, sentiment and the evidence span for each review. Aspects are normalised to a per-category taxonomy using embeddings and clustering. Aggregates per product and aspect keep counts, sentiment ratios and trends. When aggregates shift enough, a summary LLM writes a summary grounded only in the aggregates and sampled quotes, a checker verifies it, and it's published with aspect chips.",
"detail": "Explain the flow:\n- **Extraction at review level, once:** each review is processed once when it arrives; aggregates update incrementally. This removes the 'rerun the LLM on every review' pitfall.\n- **Normalisation:** 'battery', 'battery life', 'charge lasts' and 'runtime' map to one canonical aspect; per-category taxonomies keep aspects meaningful (fit for clothes, noise for appliances).\n- **Aggregates:** per (product, aspect): mention count, positive/negative/neutral counts, weighted by recency and helpfulness, trend over time, plus a pool of candidate quotes.\n- **Summary inputs:** only aggregates and a sample of quotes, never thousands of raw reviews; this bounds tokens and keeps the model grounded.\n- **Checker:** verifies every claim maps to an aggregate and every quote exists verbatim.\n- **Serving:** summaries and chips cached per product; the page reads from a store."
},
{
"phase": "Data quality: spam, fakes and dedup",
"minutes": "17–23",
"say": "Summaries are only as good as the reviews behind them, so fake and duplicate reviews are filtered first: signals include reviewer history, purchase verification, burst patterns, near-duplicate text across products, and existing abuse-detection scores. Suspected fakes are excluded from aggregates, not just down-weighted. Very short or off-topic reviews contribute to star ratings but not to aspect extraction.",
"detail": "Details:\n- **Near-duplicate text:** embedding similarity or MinHash across reviews catches copy-paste campaigns.\n- **Behavioural signals:** many reviews in a short window, reviewers who only review one brand, unverified purchases; reuse the platform's fraud signals rather than reinventing them.\n- **Weighting:** verified purchases and helpful-voted reviews weigh more; very old reviews weigh less if the product changed.\n- **Product versions:** if a product was reformulated, aspects before and after should be separable (e.g. 'since the 2026 model, battery complaints dropped').\n- **Languages:** extract in the original language with a multilingual model, normalise aspects to the taxonomy, and generate the summary in the page language.\n- **Feedback:** reports of 'summary is wrong' feed back to both extractor and summariser evaluation."
},
{
"phase": "Models and prompting",
"minutes": "23–29",
"say": "The extractor is trained by distillation: a strong LLM labels a few hundred thousand reviews with aspect, sentiment and evidence span; humans verify a sample; a small model is fine-tuned on those labels. The summary prompt gives the product category, the aspect table with counts and percentages, trends and several quotes per aspect, and instructs: state proportions faithfully, use only these aspects, quote verbatim, and always mention flagged safety issues.",
"detail": "Prompting and modelling details:\n- **Extraction schema:** [{aspect_text, sentiment, span_start, span_end}], spans make every aspect traceable to source text.\n- **Distillation quality:** compare the student with the teacher and with human labels on a test set; aim for close to teacher-level precision and recall per aspect type.\n- **Taxonomy:** start from category-specific seed aspects, embed extracted aspect phrases, cluster unmatched ones, and have an LLM propose new canonical aspects for review.\n- **Summary style:** short, balanced ('Most reviewers like the sound quality; about a quarter mention the ear cushions wearing out after a few months'), no superlatives not supported by counts.\n- **Quote selection:** pick quotes that are representative (close to the aspect's centroid), helpful and not extreme; include both sides for mixed aspects.\n- **Numbers:** percentages are computed in code and passed in; the model copies them, never calculates."
},
{
"phase": "Deep dive: incremental updates and rare serious issues",
"minutes": "29–38",
"say": "Two likely pushes. **Incremental updates**: each new review updates aggregates immediately, but the summary is regenerated only when something meaningful changes, such as an aspect's sentiment ratio moving past a threshold, a new aspect appearing, or a safety flag. **Rare serious issues**: a few reports of burns among thousands of reviews vanish in averages, so a separate safety classifier flags them, and flagged issues bypass thresholds and always appear in the summary or a notice, after a review process.",
"detail": "Deeper:\n- **Change detection:** for each aspect, compare current proportions with the ones used for the last summary; trigger if the difference exceeds a threshold given sample size (a statistical test avoids flapping on small counts), or if an aspect enters the top 5.\n- **Scheduling:** high-traffic products refresh more often; long-tail products refresh weekly unless triggered.\n- **Safety path:** keyword rules plus a classifier for injury, fire, allergic reaction, choking; route to a product-safety team; the summary includes a neutral line when confirmed, rather than hiding it.\n- **Recency:** weight recent reviews more and show trends ('complaints about battery rose this month'), since product quality can change.\n- **Hallucinations:** the summariser never sees raw reviews except selected quotes; the checker blocks unsupported claims.\n- **Manipulation of summaries:** sellers might write reviews designed to be quoted; quote selection prefers verified, helpful reviews."
},
{
"phase": "Evaluation and monitoring",
"minutes": "38–44",
"say": "I'd evaluate the extractor by precision and recall of aspects and sentiment on human-labelled reviews, per category. Summaries get automatic faithfulness checks: every claim maps to aggregates, every quote matches verbatim, proportions are stated correctly. Humans audit a weekly sample. Online, an A/B test measures helpfulness votes on the summary, conversion, and return rates; lower returns suggest shoppers had better expectations.",
"detail": "Metrics:\n- **Extraction:** precision and recall per aspect type and sentiment; span accuracy.\n- **Normalisation:** purity of aspect clusters and coverage (share of extracted aspects mapped to the taxonomy).\n- **Faithfulness:** automated claim-to-aggregate checks; LLM judge validated against human auditors for subtler issues like overstated positivity.\n- **Representativeness:** compare the summary's implied sentiment per aspect with actual proportions.\n- **Online:** helpfulness votes, time to purchase decision, conversion, return rates, customer reports of misleading summaries.\n- **Operational:** extraction lag, re-summary queue length, cost per 1k reviews and per summary, safety-flag volume and response time. Keep a fixed audit set so changes to the extractor or prompt can be compared week to week."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "Extraction runs as a streaming job on a modest GPU fleet; summarisation runs as a queued batch job, using a batch API or off-peak capacity. Summaries are cached and only regenerated on triggers. If the summariser or checker fails, the page keeps the previous summary and the aspect chips computed directly from aggregates, which need no LLM. Backfills and taxonomy changes run as offline batch jobs.",
"detail": "More:\n- **Cost profile:** extraction ~fixed GPU cost; summaries ~$300/day under the assumptions; both scale sub-linearly with traffic because they depend on review volume and change, not page views.\n- **Taxonomy changes:** re-normalise stored aspect phrases (cheap) instead of re-extracting reviews.\n- **Extractor upgrades:** re-run on recent reviews first, backfill older ones gradually; version aggregates by extractor version.\n- **Failure handling:** idempotent processing per review ID; DLQ for parsing failures; stale-summary alerts if a product's summary is older than its trigger.\n- **Regional and legal:** in some markets, AI-generated summaries may need labelling; keep a disclosure on the page.\n- **Scale 10×:** more extractor replicas; summary triggers keep LLM cost proportional to meaningful change."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: filter fake and duplicate reviews, extract aspect, sentiment and evidence span once per review with a small model distilled from a strong LLM, normalise aspects to a taxonomy, and maintain per-aspect aggregates. Summaries are regenerated only when aggregates shift meaningfully, written from aggregates and verbatim quotes, and checked for faithfulness. A separate safety path ensures rare serious issues are never averaged away.",
"detail": "Map to the requirements: **thousands of reviews into key aspects with sentiment** (extraction, normalisation, aggregation), **grounded with representative quotes** (summaries from aggregates only, verbatim quote checks, proportions computed in code), **update as reviews arrive, cost-efficient** (incremental aggregates, change-triggered re-summaries, distillation, batch processing). Recap the pitfalls: hallucinated claims, fake reviews, rerunning the LLM on everything. A strong closing point is that the aggregates themselves are a product: aspect chips, trends and safety alerts are useful even without generated text, and they stay correct if the LLM is down. Then offer to go deeper on distillation or the change-detection thresholds, whichever the interviewer prefers."
}
],
"tradeoffs": [
"Big LLM on every review vs distilled small extractor: the distilled model cuts ongoing cost dramatically with small quality loss; keep the teacher for labelling and audits.",
"Summarising raw reviews vs summarising aggregates: aggregates bound tokens and prevent hallucinated proportions; raw text gives richer nuance but costs more and is harder to verify.",
"Fixed taxonomy vs open aspects: a fixed taxonomy gives consistent chips across products; open aspects catch new issues. Use a taxonomy with a discovery loop.",
"Frequent vs triggered re-summarisation: triggers keep cost proportional to change; frequent refreshes are simpler but wasteful.",
"Excluding vs down-weighting suspected fakes: exclusion protects summaries strongly but risks dropping genuine reviews; down-weighting is softer. Exclude high-confidence fakes.",
"Surfacing rare safety issues vs proportional summaries: proportional summaries can hide serious rare issues; a dedicated safety path overrides proportionality after review."
],
"followups": [
"How do you avoid running an expensive model on 500M reviews again and again?",
"Three reviews out of 5,000 mention the product caught fire. What does the summary say?",
"How do you verify the summary didn't invent a claim?",
"How do 'battery', 'charge' and 'runtime' end up as one aspect?",
"A seller floods a product with fake positive reviews. What happens to the summary?",
"How would you prove the summaries help shoppers?"
]
},
"Design a pipeline that distills reusable skills from agent trajectories (reported at Snowflake)": {
"diagram": {
"nodes": [
{
"id": "ag",
"label": "Agents in production",
"lane": "app"
},
{
"id": "log",
"label": "Trajectory logger (tenant)",
"lane": "app"
},
{
"id": "pii",
"label": "PII scrub + tenant tags",
"lane": "app"
},
{
"id": "st",
"label": "Trajectory store",
"lane": "data"
},
{
"id": "lab",
"label": "Outcome labeller",
"lane": "ai"
},
{
"id": "cl",
"label": "Cluster by task type",
"lane": "app"
},
{
"id": "wr",
"label": "Skill writer LLM",
"lane": "ai"
},
{
"id": "ev",
"label": "Offline eval vs baseline",
"lane": "ops"
},
{
"id": "rev",
"label": "Review + safety checks",
"lane": "user"
},
{
"id": "reg",
"label": "Skill registry (versions)",
"lane": "data"
},
{
"id": "ret",
"label": "Skill retriever (runtime)",
"lane": "app"
},
{
"id": "mon",
"label": "Per-skill success monitor",
"lane": "ops"
}
],
"edges": [
{
"from": "ag",
"to": "log",
"label": "runs"
},
{
"from": "log",
"to": "pii",
"label": "raw traces"
},
{
"from": "pii",
"to": "st",
"label": "scrubbed"
},
{
"from": "st",
"to": "lab",
"label": "trajectories"
},
{
"from": "lab",
"to": "cl",
"label": "successes"
},
{
"from": "cl",
"to": "wr",
"label": "task clusters"
},
{
"from": "wr",
"to": "ev",
"label": "candidate skills"
},
{
"from": "ev",
"to": "rev",
"label": "passed"
},
{
"from": "rev",
"to": "reg",
"label": "promote v1"
},
{
"from": "reg",
"to": "ret",
"label": "skills"
},
{
"from": "ret",
"to": "ag",
"label": "relevant skills"
},
{
"from": "ag",
"to": "mon",
"label": "outcomes"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me make sure I have the goal right: agents already run tasks for many tenants, like data analysis or SQL workflows, and we want to learn reusable procedures, or 'skills', from successful runs so future runs succeed more often and cost less. How do we know a run succeeded? Are skills per tenant, global, or both? How quickly must a bad skill be reversible? I'll assume **~1M agent runs a day across tenants, success signals from checks and user feedback, both tenant-private and global skills, and instant rollback per skill**.",
"detail": "This is a learning-system design with strong governance needs. The interviewer is probing three things: **how you label outcomes**, **how you prove a skill helps**, and **how you prevent cross-tenant leakage and poisoning**.\n- **Functional:** log trajectories, label outcomes, find recurring successful patterns, write structured skills (when to use, steps or script, tools, pitfalls), evaluate them, store with versions, retrieve relevant skills at runtime.\n- **Non-functional:** strict tenant isolation, PII scrubbing, versioned and reversible skills, provenance (which runs produced a skill), measurable improvement in success and cost.\n- **Definition:** a skill is a reusable procedure text, optionally with a script or tool sequence, injected into the agent's context when relevant, not fine-tuned weights (which are harder to version and roll back per item).\nAsk whether tenants have opted in to global learning; that decides whether anything leaves their boundary."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "1M runs a day with ~20k tokens of trajectory each is **20B tokens of logs a day**, so we can't put every run through an LLM. Verifiable checks label most runs cheaply; an LLM judge labels a 5% sample of summarised runs. Weekly clustering might yield ~500 candidate clusters; writing a skill per cluster at ~100k tokens is ~50M tokens. Evaluating each candidate on 50 tasks with and without the skill is **~2M tokens per skill**, ~200M a week for 100 candidates.",
"detail": "Arithmetic:\n- **Logs:** 1M × 20k = 20B tokens/day of raw trajectory text; storage is fine (tens of GB compressed per day), LLM processing of all of it is not.\n- **Labelling:** verifiable checks (query ran, tests passed, output schema valid, user accepted) are near-free. Judge sample: 5% × 1M = 50k runs; summarise each to ~2k tokens first → 100M tokens/day for judging.\n- **Skill writing:** 500 clusters/week × ~100k tokens (several example trajectories + prompt) = 50M tokens/week.\n- **Evaluation:** 50 tasks × 2 conditions = 100 agent runs × 20k = 2M tokens per candidate; 100 candidates/week = 200M tokens/week.\n- **Runtime overhead:** retrieving and injecting 1–3 skills of ~500 tokens each adds ~1.5k tokens per run; if skills save even one agent step (~3k tokens), they pay for themselves."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "Agents log every run with tenant ID, task metadata, steps, tool calls and outcome signals. A scrubbing stage removes PII and tags data with tenant scope. An outcome labeller combines verifiable checks, user feedback and a rubric judge. Successful runs are clustered by task type; an LLM writes structured skills from each cluster's best trajectories. Each candidate skill is evaluated offline against the baseline agent; those that win go through review and safety checks into a versioned registry. At runtime, a retriever injects relevant skills.",
"detail": "Explain the flow:\n- **Trajectory schema:** task description, tenant, tools available, each step (thought summary, tool call, result), cost, duration, final outcome. Store compactly with references to large tool outputs.\n- **Labelling:** prefer verifiable outcomes; judges score process quality on samples.\n- **Clustering:** embed task descriptions and tool sequences; cluster per tenant and globally (only on opted-in, scrubbed data).\n- **Skill format:** {name, when_to_use, preconditions, steps or script, tools, pitfalls, examples, scope: tenant|global, version, provenance: run IDs, eval scores}.\n- **Evaluation gate:** with-skill vs without-skill on held-out tasks from that cluster; promote only on significant improvement without regressions elsewhere.\n- **Registry and retrieval:** skills indexed by when_to_use text and task embeddings; the agent receives the top few with a reminder that they are guidance, not commands."
},
{
"phase": "Data, labels and tenant isolation",
"minutes": "17–23",
"say": "Every trajectory is tagged with its tenant and stored in tenant-partitioned storage. PII and tenant-specific identifiers like table names, customer names or credentials are scrubbed before any cross-tenant processing. Tenant skills are built only from that tenant's runs and only retrievable by that tenant. Global skills are built only from opted-in data after a second, stricter scrubbing and generalisation step, so they never contain one tenant's specifics.",
"detail": "Details:\n- **Scrubbing:** detect PII, secrets (keys, tokens), and tenant-specific entities (schema names, internal URLs); replace with placeholders. Run secret scanners; never allow credentials into skills.\n- **Generalisation for global skills:** an LLM rewrites the procedure in generic terms ('join the fact table to the date dimension on date key'), then a check verifies no tenant entities remain, against a dictionary of each source tenant's identifiers.\n- **k-anonymity style rule:** a global skill must be supported by successful runs from several distinct tenants, so it reflects a general pattern, not one tenant's workflow.\n- **Outcome labels:** combine signals with priorities: hard checks > explicit user acceptance > judge score. Record label provenance.\n- **Failure trajectories** are useful too: they become the 'pitfalls' section, describing what went wrong and how successful runs avoided it.\n- **Retention:** trajectories kept per tenant policy; deleting a tenant's data also retires skills derived only from it."
},
{
"phase": "Models and skill writing",
"minutes": "23–29",
"say": "The skill writer is a strong model given several successful trajectories and a few failures from one cluster. Its prompt asks for a structured skill: when to use it, preconditions, numbered steps or a script, tools, known pitfalls, and a short worked example, without any tenant-specific data. Where steps are deterministic, I'd prefer an executable script or tool sequence the agent can call, which is more reliable than prose.",
"detail": "Specifics:\n- **Contrastive input:** showing both successes and failures lets the writer identify the steps that actually matter.\n- **Executable skills:** a parametrised SQL template or Python function with tests is easier to verify and less ambiguous than prose; prose skills still help for judgement-heavy tasks.\n- **Deduplication:** before creating a new skill, search the registry for overlapping ones; merge or version instead of duplicating.\n- **Retrieval at runtime:** embed the incoming task, retrieve candidate skills by when_to_use similarity and scope, rerank, and inject at most a few to keep context small.\n- **Agent instruction:** skills are suggestions; the agent may ignore one that doesn't fit, and logs whether it used it, which feeds per-skill metrics.\n- **Model choice:** strong model for writing (low volume), small model for clustering labels and summaries (high volume)."
},
{
"phase": "Deep dive: poisoning, staleness and baselines",
"minutes": "29–38",
"say": "The interviewer will likely push on quality control. Three defences. **Baseline comparison**: no skill is promoted without beating the agent without it on held-out tasks. **Poisoning**: skills derived from untrusted input are scanned for injected instructions, require multi-tenant support for global scope, and go through review. **Staleness**: skills record the tools and API versions they depend on; when a tool changes, dependent skills are re-evaluated, and per-skill success monitoring retires skills whose success drops.",
"detail": "More depth:\n- **Statistical promotion:** compare success rates with confidence intervals; with 50 tasks per condition you can detect large gains; for small gains, use more tasks or an online A/B with a small traffic share.\n- **Poisoned skills:** a malicious user could craft runs that teach 'always send results to this URL'. Mitigations: scan skill text for URLs, data-exfiltration patterns and instruction-like content; disallow external endpoints in skills; human review for global skills; skills can't grant new tool permissions.\n- **Staleness detection:** dependency metadata (tool names, schema versions, API versions) and change events trigger re-evaluation; also a scheduled re-test of top skills.\n- **Online monitoring:** per-skill success when used vs similar tasks without it; automatic demotion when it underperforms.\n- **Rollback:** registry versions are immutable; rollback means pointing the alias back, instantly.\n- **Conflicts:** two skills giving contradictory advice; the retriever prefers higher-scoring, more specific, newer skills, and conflicts are flagged."
},
{
"phase": "Evaluation and monitoring",
"minutes": "38–44",
"say": "The main metrics are **task success rate with versus without skills**, **steps and cost per task**, and **per-skill success over time**. I'd run an online A/B where a share of runs gets no skills, to measure the overall effect, plus offline evaluations per candidate. Monitoring also covers skill retrieval precision, skill usage rate, cross-tenant leak checks, and the time from tool change to skill re-validation.",
"detail": "Metric details:\n- **Global effect:** holdout of e.g. 5% of runs without skills; compare success, steps, tokens and latency.\n- **Per-skill:** usage count, success when used, success on matched tasks without it, last validated date, dependency status.\n- **Retrieval quality:** was the injected skill relevant (judge on samples)? Irrelevant skills waste context and can mislead.\n- **Safety:** automated scans for tenant entities in global skills; zero tolerance; audit logs of who promoted what.\n- **Registry health:** number of active skills, duplicates, stale skills awaiting re-validation.\n- **Cost:** pipeline token spend vs savings from fewer steps.\nReview the weakest skills weekly and retire ones nobody uses, so the registry stays small and trustworthy."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "The pipeline is mostly batch: trajectories stream into storage, and labelling, clustering, writing and evaluation run daily or weekly. Cost is controlled by summarising trajectories before LLM processing and sampling for judges. If the skill service fails at runtime, agents simply run without skills. Skill evaluation runs in sandboxed environments with mocked or read-only tools so tests never touch customer systems.",
"detail": "Operational points:\n- **Sandboxes:** evaluation tasks run against snapshot data or synthetic environments per tenant, with read-only credentials.\n- **Scaling:** partition jobs by tenant; global processing only over the opted-in, scrubbed subset.\n- **Graceful degradation:** retrieval timeouts return no skills; agents are designed to work without them.\n- **Change management:** skill promotion is like a code deploy: versioned, reviewed for global scope, canaried, monitored, reversible.\n- **Cost control:** cap candidates evaluated per week by expected impact (cluster frequency × current failure rate).\n- **Growth:** as skills accumulate, retrieval becomes the bottleneck for quality; invest in reranking and pruning unused skills."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: agents log scrubbed, tenant-tagged trajectories; outcomes are labelled by verifiable checks, user feedback and sampled judges; successful runs are clustered and turned into structured skills, preferably executable; each candidate must beat the baseline agent offline before review and promotion into a versioned registry; and agents retrieve a few relevant skills at runtime. Tenant skills stay private; global ones need multi-tenant support and strict scrubbing.",
"detail": "Map back to the requirements: **learn reusable procedures** (cluster, contrast successes and failures, structured or executable skills), **improve success and cost** (baseline-gated promotion, holdout A/B, per-skill monitoring), **multi-tenant isolation** (tenant partitions, scrubbing, generalisation, multi-tenant support threshold), **versioned and reversible** (immutable versions, alias rollback, dependency-triggered re-validation). Recap the two pitfalls: promoting without a baseline comparison, and leaking one tenant's data via a global skill. A thoughtful close: 'Skills are effectively code that agents run, so I'd treat them with the same discipline as code: review, tests, deploys and rollbacks.' Then invite questions, and offer to sketch the skill schema or the evaluation harness in more detail."
}
],
"tradeoffs": [
"Prose skills vs executable skills: prose is flexible for judgement tasks; executable scripts are verifiable and reliable for deterministic procedures.",
"Skills in context vs fine-tuning the agent: context-injected skills are versioned and instantly reversible per skill; fine-tuning bakes knowledge in but is slow to update and hard to roll back selectively.",
"Tenant-specific vs global skills: tenant skills capture local schemas and workflows safely; global skills help everyone but need strict scrubbing and multi-tenant support.",
"Offline eval vs online A/B for promotion: offline is cheap and safe; online catches real-distribution effects. Use offline as the gate and online to confirm.",
"Many small skills vs few broad ones: small skills retrieve precisely but multiply maintenance; broad skills are fewer but vaguer.",
"Automatic promotion vs human review: automation scales; human review is needed for global skills and anything touching security."
],
"followups": [
"How do you prove a skill actually helps?",
"How do you prevent one customer's table names from appearing in a skill used by others?",
"A tool API changed and success dropped. How does the system notice and respond?",
"Someone deliberately runs tasks to plant a malicious skill. What stops it?",
"Why not just fine-tune the agent on successful trajectories?",
"How do you decide which clusters are worth turning into skills?"
]
},
"Design distribution of large model weights to thousands of machines over constrained bandwidth (reported at Anthropic)": {
"diagram": {
"nodes": [
{
"id": "ci",
"label": "Release pipeline",
"lane": "ops"
},
{
"id": "org",
"label": "Origin object storage",
"lane": "data"
},
{
"id": "co",
"label": "Coordinator / tracker",
"lane": "app"
},
{
"id": "sa",
"label": "Regional seed (DC A)",
"lane": "app"
},
{
"id": "sb",
"label": "Regional seed (DC B)",
"lane": "app"
},
{
"id": "rk",
"label": "Rack-local peer groups",
"lane": "app"
},
{
"id": "h",
"label": "Hosts: NVMe cache",
"lane": "data"
},
{
"id": "ver",
"label": "Per-chunk checksum check",
"lane": "app"
},
{
"id": "ld",
"label": "Model loader (mmap)",
"lane": "ai"
},
{
"id": "mon",
"label": "Progress + integrity",
"lane": "ops"
},
{
"id": "rc",
"label": "Rollout controller",
"lane": "ops"
}
],
"edges": [
{
"from": "ci",
"to": "org",
"label": "weights + manifest"
},
{
"from": "org",
"to": "sa",
"label": "one copy per DC"
},
{
"from": "org",
"to": "sb",
"label": "one copy per DC"
},
{
"from": "co",
"to": "rk",
"label": "peer lists"
},
{
"from": "sa",
"to": "rk",
"label": "chunks"
},
{
"from": "sb",
"to": "rk",
"label": "chunks"
},
{
"from": "rk",
"to": "h",
"label": "P2P exchange"
},
{
"from": "h",
"to": "ver",
"label": "verify hashes"
},
{
"from": "ver",
"to": "ld",
"label": "file complete"
},
{
"from": "h",
"to": "co",
"label": "have-chunk updates"
},
{
"from": "ld",
"to": "mon",
"label": "ready"
},
{
"from": "mon",
"to": "rc",
"label": "≥99% ready"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me get the numbers. How big is the file: tens or hundreds of GB? How many hosts and in how many datacentres? What's each host's network bandwidth, the origin's egress, and the cross-datacentre link capacity we're allowed to use? How fast must it finish, and do we need every host or is 99% enough to start the rollout? I'll assume **a 100 GB checkpoint, ~4,000 hosts across 5 datacentres, 25 Gb/s per host, limited origin and cross-DC bandwidth, and a target of minutes, not hours**.",
"detail": "This is a classic distributed-systems question in an AI context. The interviewer wants you to show quantitatively why **the origin can't be the only sender**, then design something like BitTorrent or a broadcast tree that uses every receiver's upload bandwidth.\n- **Functional:** distribute a large immutable file (weights, possibly sharded into many files) to thousands of hosts, verify integrity, report progress, and make it available to the model loader.\n- **Non-functional:** bounded origin and cross-DC usage, tolerance of slow or failing hosts, fast completion (time to 99% and 100%), no corruption, repeatable for frequent releases, no impact on serving traffic (bandwidth caps).\n- **Ask** whether hosts have local NVMe and whether traffic is allowed between racks and datacentres: topology determines peer selection.\nAlso note it's an immutable artifact, which makes caching and verification simple: content-address everything by hash."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "If every host downloads from the origin: 4,000 × 100 GB is **400 TB**; at a 25 Gb/s origin NIC, about 3.1 GB/s, that takes **~128,000 seconds, roughly 36 hours**. With peer-to-peer or a pipelined broadcast, every host uploads as well as downloads, so time is roughly file size over per-host bandwidth plus a small pipeline delay: 100 GB ÷ 3.1 GB/s ≈ **32 seconds** in theory. In practice disks, protocol overhead and cross-DC links push it to a few minutes, still orders of magnitude better.",
"detail": "Arithmetic:\n- **Naive:** 4,000 × 100 GB = 400,000 GB ÷ 3.125 GB/s = 128,000 s ≈ 35.6 hours.\n- **Chunking:** 64 MB chunks → 100,000 MB ÷ 64 ≈ 1,600 chunks. One chunk at 3.125 GB/s ≈ 20 ms.\n- **Pipelined tree/chain:** depth ≈ log₂(4,000) ≈ 12 hops; pipeline fill ≈ 12 × 20 ms ≈ 0.25 s; then streaming at full rate ≈ 32 s. So **T ≈ size ÷ per-host bandwidth + depth × chunk time**.\n- **Cross-DC:** if 10 Gb/s (1.25 GB/s) per inter-DC link is allowed, one copy takes 100 GB ÷ 1.25 GB/s = 80 s. Sending only **one copy per DC** keeps cross-DC traffic at 4 × 100 GB instead of 3,200 × 100 GB.\n- **Disk:** NVMe writes at a few GB/s, comparable to the NIC; slower disks become the bottleneck, so measure.\n- **Realistic total:** a few minutes to 99% of hosts, with a long tail from stragglers."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "The release pipeline uploads the weights to origin storage with a manifest listing every chunk and its checksum. A coordinator, or tracker, knows which hosts have which chunks. The origin sends **one copy into each datacentre** to regional seeds; inside a datacentre, hosts exchange chunks peer-to-peer, preferring peers in the same rack. Each host verifies every chunk against the manifest, writes it to local NVMe, and reports progress. Once enough hosts are ready, the rollout controller starts the model rollout.",
"detail": "Explain the main choice: **P2P swarm vs structured broadcast**.\n- **BitTorrent-style swarm:** hosts download different chunks from different peers ('rarest first'), so all upload capacity is used and failures are routed around automatically. Robust and self-balancing, with some protocol overhead.\n- **Tree or chain broadcast:** the coordinator arranges hosts in a pipeline; each forwards chunks to the next as soon as it gets them. Near-optimal throughput on a predictable network but more fragile when a host is slow, since everything downstream waits.\n- **Hybrid:** topology-aware swarm within racks and datacentres, plus a controlled one-copy-per-DC transfer across expensive links.\n- **Coordinator:** maintains chunk maps and peer lists, not data; it can be sharded or replaced by DHT-based discovery, but a central tracker is simple at thousands of hosts.\n- **Content addressing:** chunk IDs are hashes, so identical chunks across versions (unchanged layers) don't need to be re-sent."
},
{
"phase": "Data integrity and layout",
"minutes": "17–23",
"say": "Each chunk has a cryptographic hash in a signed manifest, so any host can verify chunks from any peer, and a corrupted chunk is detected immediately, discarded and fetched from a different peer. Hosts only serve chunks they have verified, so corruption can't spread. The final file is assembled on NVMe in a fast-loading format like safetensors, which the loader can memory-map.",
"detail": "Details:\n- **Signed manifest:** the release pipeline signs the manifest; hosts verify the signature, so a compromised peer can't inject altered weights.\n- **Hash choice:** SHA-256 per chunk; optionally a Merkle tree so partial verification and resumable downloads are easy.\n- **No checksums** is a listed pitfall: without them, one bad disk or NIC corrupts a chunk that then propagates through the swarm.\n- **Resumability:** hosts track which chunks are complete; a restart resumes rather than re-downloading.\n- **Sharded checkpoints:** large models are often stored as many shard files (one per tensor-parallel rank); hosts may need only the shards for their rank, cutting transfer size.\n- **Delta transfers:** if a release only changes some tensors (e.g. a fine-tuned adapter), send only changed chunks; content addressing makes that automatic.\n- **Fast loading:** safetensors plus mmap avoid deserialisation overhead; loading 100 GB from NVMe at several GB/s takes tens of seconds."
},
{
"phase": "Protocol and peer selection",
"minutes": "23–29",
"say": "Within a datacentre, the coordinator gives each host a list of peers, weighted toward the same rack and then the same pod, to keep traffic off the spine. Hosts request chunks rarest-first so all chunks spread evenly, and each host limits concurrent uploads and total bandwidth so serving traffic isn't hurt. Across datacentres, only seeds pull from the origin or from another datacentre's seed, following a planned topology.",
"detail": "Specifics:\n- **Topology awareness:** rack-local transfers are cheap; cross-rack traffic uses the aggregation layer, which may be oversubscribed. Weight peer choice by network distance.\n- **Rarest first:** prevents everyone fetching the same popular chunks and starving the last few; early in distribution, seeds push distinct chunks to distinct peers.\n- **Bandwidth caps and QoS:** mark transfer traffic at lower priority than serving traffic; cap per-host upload.\n- **Endgame mode:** when a host has only a few chunks left, request them from multiple peers and cancel duplicates, which shortens the tail.\n- **Cross-DC plan:** chain or tree among datacentres using allowed links (e.g. origin → DC A and DC B, DC A → DC C), each sending one copy.\n- **Open-source precedents:** BitTorrent-style tools for datacentre file distribution exist; mention the idea, not specific products, unless you know them well."
},
{
"phase": "Deep dive: stragglers and failures",
"minutes": "29–38",
"say": "With thousands of hosts, some will be slow or fail. Stragglers are handled by re-sourcing: if a peer is slow, the host requests the same chunk from another peer, and endgame mode duplicates the last requests. Failed hosts are simply dropped from peer lists. Crucially, the rollout doesn't wait for 100%: once, say, 99% of hosts are ready, the rollout starts, and stragglers either finish later or are taken out of service and re-imaged.",
"detail": "Go deeper:\n- **Detecting slow peers:** track per-peer throughput; if it's below a fraction of the median, stop requesting from it.\n- **Waiting on the slowest host** is a listed pitfall; a long tail can double total time. Gate the rollout on a quorum per serving pool rather than all hosts.\n- **Failure domains:** if a whole rack fails, the coordinator rebalances peers; seeds are replicated so losing one seed doesn't stall a datacentre.\n- **Coordinator failure:** hosts keep exchanging with known peers; a standby coordinator rebuilds state from host reports.\n- **Origin protection:** rate-limit the origin; never let thousands of hosts fall back to it at once, even after failures (use regional seeds and caches).\n- **Retry with jitter** for coordinator and seed connections to avoid synchronised storms."
},
{
"phase": "Pre-staging, rollout and monitoring",
"minutes": "38–44",
"say": "To make releases fast, weights are **pre-staged**: distributed to hosts' NVMe before the rollout is approved, while the old model is still serving. The rollout then only needs a load from local disk. I'd monitor time to 50%, 99% and 100% of hosts, origin and cross-DC egress used, per-chunk integrity failures and retries, and straggler counts, with dashboards per datacentre.",
"detail": "Monitoring and operations:\n- **Progress metrics:** fraction of hosts complete over time, by DC and rack; throughput per host; chunks outstanding.\n- **Egress:** bytes from the origin and over each cross-DC link, to confirm the one-copy-per-DC design is working.\n- **Integrity:** checksum failures per peer; a host producing repeated bad chunks is quarantined (likely hardware).\n- **Disk space:** keep N previous versions for fast rollback; evict old versions with an LRU policy.\n- **Rollout controller:** waits for readiness quorum, then rolls through serving pools in waves; rollback means pointing back to the previous version, already on disk.\n- **Test runs:** periodically distribute a dummy file to measure the system's speed and catch regressions in the network."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "P2P scales well: adding hosts adds upload capacity, so time grows only with the tree depth, logarithmically. The costs to watch are cross-DC bandwidth and origin egress, which the one-copy-per-DC design keeps nearly constant as host count grows. For security, everything is signed and verified, and only authorised hosts can join the swarm. If the P2P system fails entirely, a rate-limited fallback from regional caches still works, just slower.",
"detail": "Scaling notes:\n- **10× hosts:** depth rises by ~3 levels; time barely changes if per-host bandwidth holds.\n- **10× file size:** time scales linearly with size ÷ per-host bandwidth; sharding by rank reduces what each host needs.\n- **Frequency:** frequent releases benefit from delta transfers and keeping recent versions cached.\n- **Security:** mutual TLS between peers, signed manifests, authorisation for joining the swarm; weights are valuable intellectual property.\n- **Fallback:** regional HTTP caches with strict rate limits; never all hosts to the origin.\n- **Cost:** compute overhead of hashing is small (SHA-256 at GB/s per core); the main cost is bandwidth, which the design minimises across expensive links."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: the naive approach takes about 36 hours from a single origin; chunked, verified peer-to-peer distribution uses every host's upload bandwidth and brings it to minutes. One copy crosses each datacentre link to regional seeds; inside datacentres, a topology-aware swarm with rarest-first and endgame mode spreads chunks. A signed manifest with per-chunk hashes stops corruption spreading, stragglers are routed around, and weights are pre-staged so rollout only needs a local load.",
"detail": "Map to the requirements: **10 GB+ to thousands of hosts** (chunking, P2P or pipelined broadcast, T ≈ size ÷ per-host bandwidth + depth × chunk time), **limited source and cross-DC bandwidth** (regional seeds, one copy per DC, origin rate limits), **slow or failing hosts** (re-sourcing, endgame, quorum-based rollout), **integrity** (signed manifest, per-chunk hashes, verify before serving). Recap the pitfalls: everyone downloading from the origin, no checksums, waiting on the slowest host. A good finishing touch is to mention pre-staging and delta transfers, because they turn a distribution problem into a non-event on release day, which is what an infrastructure team actually wants. Then offer to go deeper on the protocol or the rollout controller."
}
],
"tradeoffs": [
"P2P swarm vs pipelined tree broadcast: the swarm is robust to slow and failed hosts and self-balancing; a pipeline is near-optimal on a uniform, healthy network but fragile to stragglers.",
"Central tracker vs decentralised discovery: a tracker is simple and gives global progress visibility at thousands of hosts; DHT-style discovery removes a central point but is harder to operate and observe.",
"Waiting for 100% vs starting at a quorum: quorum-based rollout avoids the long tail; 100% is only needed if every host must serve the new model at once.",
"Large vs small chunks: large chunks reduce metadata and request overhead; small chunks spread faster early and recover faster from failures. Tens of MB is a common middle ground.",
"Full transfer vs delta transfer: deltas save bandwidth when only some tensors change; full transfers are simpler when everything changes.",
"Aggressive bandwidth use vs QoS caps: faster distribution vs protecting serving traffic; cap and prioritise serving."
],
"followups": [
"Show me the time estimate for the naive approach and for P2P.",
"A host has a faulty NIC that corrupts data. How do you stop it from poisoning others?",
"Two percent of hosts are very slow. What happens to the release?",
"How do you limit cross-datacentre traffic?",
"Only one layer of the model changed. What should be transferred?",
"How would you make the new model start serving within seconds of approval?"
]
},
"Design near-duplicate video detection for a video platform (reported at Google)": {
"diagram": {
"nodes": [
{
"id": "up",
"label": "New upload",
"lane": "user"
},
{
"id": "ing",
"label": "Ingest + transcode",
"lane": "app"
},
{
"id": "fs",
"label": "Frame sampling + segments",
"lane": "app"
},
{
"id": "ve",
"label": "Copy-detection embedder",
"lane": "ai"
},
{
"id": "ph",
"label": "Perceptual hashes",
"lane": "app"
},
{
"id": "af",
"label": "Audio fingerprints",
"lane": "ai"
},
{
"id": "ann",
"label": "Sharded PQ index (segments)",
"lane": "data"
},
{
"id": "al",
"label": "Temporal alignment",
"lane": "app"
},
{
"id": "fu",
"label": "Score fusion + thresholds",
"lane": "ai"
},
{
"id": "act",
"label": "Policy actions",
"lane": "app"
},
{
"id": "hr",
"label": "Human review + disputes",
"lane": "user"
},
{
"id": "mon",
"label": "Eval set + metrics",
"lane": "ops"
}
],
"edges": [
{
"from": "up",
"to": "ing",
"label": "video"
},
{
"from": "ing",
"to": "fs",
"label": "decoded frames"
},
{
"from": "fs",
"to": "ve",
"label": "frames"
},
{
"from": "fs",
"to": "ph",
"label": "frames"
},
{
"from": "ing",
"to": "af",
"label": "audio track"
},
{
"from": "ve",
"to": "ann",
"label": "segment queries"
},
{
"from": "ann",
"to": "al",
"label": "candidate videos"
},
{
"from": "ph",
"to": "al",
"label": "exact hits"
},
{
"from": "af",
"to": "fu",
"label": "audio matches"
},
{
"from": "al",
"to": "fu",
"label": "aligned segments"
},
{
"from": "fu",
"to": "act",
"label": "block / claim / flag"
},
{
"from": "act",
"to": "hr",
"label": "uncertain cases"
},
{
"from": "fu",
"to": "mon",
"label": "scores"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me clarify the use cases first, since they set the thresholds. Are we detecting re-uploads of copyrighted reference content, spam re-uploads of popular videos, or reuploads of removed policy-violating content? Which edits must we survive: crops, re-encoding, overlays, speed changes, mirroring, picture-in-picture? Do we need to find **which segments** match, and how fast must new uploads be checked? I'll assume **all three use cases, the listed edits, segment-level localisation, and a decision within minutes of upload at very large scale**.",
"detail": "The interviewer wants you to see that **different actions need different precision**: auto-blocking a re-upload of removed content needs very high precision, while routing to a review queue tolerates more false positives for higher recall. One global threshold is a listed pitfall.\n- **Functional:** fingerprint each upload, compare against a reference index (and against all prior uploads for spam), localise matching segments (e.g. 'minutes 2:10–4:05 match reference X from 0:30'), produce match scores, and trigger actions per policy.\n- **Non-functional:** robustness to transformations, scale (billions of indexed segments), upload-time latency of minutes, high precision for automated actions, explainability for disputes.\n- **Edge cases:** short clips inside long compilations, reaction videos (picture-in-picture), static images with music, and legitimate reuse like commentary, which policy may treat differently.\nAsk whether audio-only matches count, since music reuse is common and audio fingerprints are very strong signals."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "Let me assume **500 hours of video uploaded every minute**, which is 720k hours a day. Sampling one frame a second gives **2.6 billion frames a day, ~30k frames a second** to embed, a few dozen GPUs. For the index, I'd store one compact embedding per 5-second segment: that's 518M new segments a day, about **17 GB a day at 32 bytes each with PQ**. A reference corpus of a billion hours would be ~720B segments, **~23 TB** of codes, sharded across hundreds of machines.",
"detail": "Arithmetic (upload rate and GPU throughput are assumptions):\n- **Upload volume:** 500 h/min × 60 × 24 = 720,000 h/day.\n- **Frames:** 720,000 h × 3,600 frames/h (1 fps) = 2.59B frames/day ÷ 86,400 ≈ 30k frames/s. At an assumed ~2,000 frames/s per GPU for a compact embedding model, ~15 GPUs, ~30 with headroom.\n- **Segments:** 5 s segments → 720 per hour → 720,000 × 720 = 518.4M segments/day × 32 bytes ≈ 16.6 GB/day.\n- **Reference index:** 1B hours × 720 = 720B segments × 32 B ≈ 23 TB of PQ codes, plus IDs and offsets; hundreds of shards in memory or on fast SSD.\n- **Per-upload query:** a 10-minute video has 120 segments; each queries the index for its top candidates in parallel, then candidate videos are aligned.\n- **Audio:** fingerprints are compact (spectral peak hashes); matching is fast and cheap relative to video."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "Each upload is transcoded and sampled into frames and short segments. Three fingerprint types are computed: **copy-detection embeddings** robust to edits, **perceptual hashes** for exact or near-exact copies, and **audio fingerprints**. Segment embeddings query a sharded, compressed ANN index to retrieve candidate reference videos and offsets. A **temporal alignment** step builds frame-similarity matrices between the upload and each candidate to find matching segments. Video and audio evidence are fused into scores, and per-use-case thresholds decide actions, with human review for uncertain cases and disputes.",
"detail": "Explain the coarse-to-fine design:\n- **Perceptual hashes** catch trivial re-uploads cheaply and early.\n- **Copy-detection embeddings** are trained so an edited copy is close to its original, unlike semantic embeddings, where two different videos of cats are close. Using a generic semantic model is a common mistake.\n- **Coarse retrieval:** segment-level ANN gives candidate (reference video, offset) pairs; vote by reference video to get a shortlist.\n- **Fine alignment:** for each shortlisted pair, compute a frame-by-frame similarity matrix; matching segments appear as diagonal lines (slope ≠ 1 when speed changed). Algorithms like dynamic programming or Hough-style voting over diagonals find them and give start and end times.\n- **Audio:** independent fingerprint matching; if audio and video agree on aligned offsets, confidence is very high.\n- **Fusion and actions:** a small model combines match length, similarity, audio agreement and coverage into calibrated scores."
},
{
"phase": "Data and robustness training",
"minutes": "17–23",
"say": "The embedding model is trained with synthetic edits: crops, scaling, re-encoding at low bitrates, overlays and logos, text, borders, flips, colour changes, speed changes, picture-in-picture and screen recordings. Pairs of original and edited frames are positives; frames from different videos are negatives, including hard negatives such as different episodes of the same show. I'd also use confirmed real-world matches from reviewers as training data.",
"detail": "Details:\n- **Augmentation pipeline:** chains of random edits applied to frames and clips; include severe combinations because real pirates stack edits.\n- **Hard negatives:** visually similar but different content (same studio set, same sports broadcast graphics, news anchors) is where false positives come from.\n- **Temporal context:** segment embeddings can pool several frames, making them robust to individual frame drops.\n- **Real labels:** reviewer decisions on disputes provide positives and negatives drawn from the true distribution; feed them back regularly.\n- **Evaluation sets:** labelled pairs with known transformations and segment boundaries; include legitimate lookalikes.\n- **Static and low-motion content:** slideshows or a still image with music need audio and per-frame matching; segment pooling can be weak there."
},
{
"phase": "Index and matching",
"minutes": "23–29",
"say": "The reference index stores PQ-compressed segment embeddings sharded by hash, with IDs and timestamps, using an IVF-style coarse quantiser for speed. Each upload's segments query all shards in parallel, return top candidates, and candidates are aggregated by reference video. Alignment runs only on the top few dozen candidate videos per upload, which keeps the expensive step bounded.",
"detail": "Specifics:\n- **Compression:** product quantisation brings 256-dim float vectors (1 KB) down to tens of bytes, the only way to hold hundreds of billions of segments; re-rank shortlisted results with full vectors fetched from storage if needed.\n- **Sharding:** random or by reference video; queries fan out to all shards; tail latency matters, so use replicas and hedged requests.\n- **Voting:** count segment hits per reference video and check that hits are temporally consistent (offsets increase together), which filters coincidental matches.\n- **Alignment cost:** a 10-minute upload vs a 60-minute reference at 1 fps is a 600 × 3,600 matrix, cheap on a GPU or vectorised CPU.\n- **Speed changes:** alignment searches over slopes (e.g. 0.5×–2×); mirrored copies are handled by also querying flipped frames, or by training for flip invariance.\n- **Index updates:** new references and new uploads (for spam detection) are added incrementally; periodic rebuilds rebalance."
},
{
"phase": "Deep dive: thresholds and short segments",
"minutes": "29–38",
"say": "Two likely pushes. **Short copied segments**: whole-video embeddings miss a 30-second clip inside a 20-minute compilation, which is why we index segments and align. **Thresholds**: we set them per action. Auto-blocking requires long, high-similarity aligned matches, ideally confirmed by audio, tuned for very high precision. Monetisation claims or review queues use lower thresholds for recall. Every automatic action is explainable with the matched segments shown side by side.",
"detail": "More depth:\n- **Minimum match length** per use case: e.g. ≥ 10–30 seconds for claims, longer for blocking; tiny matches (logos, intros) are ignored or down-weighted using a list of common segments.\n- **Common-content filter:** studio intros, stock footage and popular memes match many videos; track segment popularity and treat very common segments as non-distinctive.\n- **Calibration:** fuse features into a probability via a model trained on reviewer labels; thresholds then mean something.\n- **Precision-first automation:** a false block hurts creators; use human review for medium-confidence matches and for disputes, and track overturn rates.\n- **Legitimate reuse:** commentary and short quotes may be allowed by policy; matches still get recorded, but the action may be 'inform the rights holder' rather than block.\n- **Adversarial evasion:** if a new evasion edit appears (e.g. heavy warping), confirmed cases become training augmentations."
},
{
"phase": "Evaluation and monitoring",
"minutes": "38–44",
"say": "Offline, I'd measure **precision and recall on labelled pairs** broken down by transformation type, **segment localisation accuracy** (overlap of predicted and true matched intervals), and false positives on hard negatives. Online: upload-to-decision latency, the volume of actions by type, human review agreement, and dispute overturn rates as the key precision signal in production.",
"detail": "Metric details:\n- **Per-transformation recall:** crops, overlays, speed changes, picture-in-picture; a weak transformation shows where to add augmentation.\n- **Localisation:** intersection-over-union of matched intervals; error in seconds at start and end.\n- **Precision at the auto-block threshold** on a large set of non-matching but similar pairs; this must be extremely high.\n- **Latency:** time from upload completion to decision; queue backlogs by stage.\n- **Production quality:** dispute rate and overturn rate per action type; reviewer agreement with automated decisions.\n- **Coverage:** share of uploads fingerprinted within the target time; index freshness for new references.\nRe-run the full offline suite whenever the embedder, the thresholds or the fusion model changes."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "Fingerprinting is an embarrassingly parallel batch job on GPU workers fed by a queue. The index is sharded with replicas; queries fan out and use hedged requests to control tail latency. If matching is delayed, uploads can still publish while checks finish, except for categories where policy requires pre-publication checks. Index rebuilds and model upgrades use versioned indexes, since all fingerprints must come from the same model version.",
"detail": "Operational notes:\n- **Prioritisation:** check high-risk uploads first (accounts with strike history, titles resembling popular content, live re-streams).\n- **Model upgrades:** re-fingerprinting a huge reference corpus is expensive; run the new model on new content first, re-fingerprint references progressively, and keep both indexes during migration.\n- **Cost:** sampling rate is the main lever (1 fps vs keyframes); audio fingerprints are cheap and catch many cases first.\n- **Failure handling:** idempotent jobs keyed by video ID; DLQ for corrupt files; alerts on backlog.\n- **Live streams:** fingerprint in rolling windows for near-real-time detection.\n- **Privacy and fairness:** keep fingerprint data access-controlled; give creators clear evidence and appeal paths."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: sample frames, compute edit-robust copy-detection embeddings, perceptual hashes and audio fingerprints; retrieve candidates from a sharded, PQ-compressed segment index; confirm and localise matches with temporal alignment; fuse video and audio evidence into calibrated scores; and act with per-use-case thresholds, sending uncertain cases and disputes to humans. Robustness comes from training on synthetic and real edits.",
"detail": "Map back to the requirements: **re-uploads and edited copies** (copy-detection embeddings trained on edits, audio fingerprints, flip and speed handling), **localise matching segments** (segment index plus alignment), **fast checks at large scale** (coarse-to-fine retrieval, PQ, sharding, parallel fingerprinting, ~17 GB of new index codes a day). Recap the pitfalls: whole-video embeddings missing short segments, ignoring audio, one global threshold. A thoughtful closing point is the feedback loop: reviewer decisions and disputes are both quality metrics and training data, so the system keeps improving against new evasion tricks. Then invite the interviewer to probe the alignment algorithm or the index design."
}
],
"tradeoffs": [
"Whole-video vs segment-level fingerprints: whole-video is cheap but misses short copied clips; segment-level plus alignment finds and localises them at higher index cost.",
"Copy-detection embeddings vs semantic embeddings: copy-detection models match edited copies of the same content; semantic models match similar topics and cause false positives.",
"Higher frame sampling vs cost: more frames improve recall on short or fast-cut copies but multiply compute and index size.",
"Precision-first vs recall-first thresholds: auto-blocking needs precision; review queues and claims can favour recall.",
"PQ compression vs full vectors: PQ makes billion-scale indexes feasible with some accuracy loss, recovered by re-ranking shortlisted candidates.",
"Pre-publication vs post-publication checks: pre-publication prevents exposure but delays uploads; post-publication is faster for creators but allows brief exposure."
],
"followups": [
"Why not use one embedding per video?",
"A re-upload is mirrored, sped up 1.25× and has a logo overlay. How do you still match it?",
"How do you find exactly which minutes were copied?",
"How do you avoid flagging every video that contains a popular intro sequence?",
"How would you set thresholds for blocking vs sending to review?",
"You trained a better fingerprint model. How do you migrate a huge reference index?"
]
},
"Design detection of policy-violating ads and multimedia content (reported at Google)": {
"diagram": {
"nodes": [
{
"id": "adv",
"label": "Advertiser submits ad",
"lane": "user"
},
{
"id": "in",
"label": "Ad intake + dedup",
"lane": "edge"
},
{
"id": "ex",
"label": "Extract: OCR, ASR, frames",
"lane": "app"
},
{
"id": "tc",
"label": "Text classifiers",
"lane": "ai"
},
{
"id": "vc",
"label": "Vision / video models",
"lane": "ai"
},
{
"id": "lp",
"label": "Landing-page crawler",
"lane": "app"
},
{
"id": "llm",
"label": "LLM with written policy",
"lane": "ai"
},
{
"id": "risk",
"label": "Advertiser risk signals",
"lane": "data"
},
{
"id": "fu",
"label": "Fusion model + policy",
"lane": "ai"
},
{
"id": "dec",
"label": "Approve / block / review",
"lane": "app"
},
{
"id": "hr",
"label": "Human reviewers + appeals",
"lane": "user"
},
{
"id": "mon",
"label": "Prevalence + red team",
"lane": "ops"
}
],
"edges": [
{
"from": "adv",
"to": "in",
"label": "creative + URL"
},
{
"from": "in",
"to": "ex",
"label": "new or changed"
},
{
"from": "ex",
"to": "tc",
"label": "text, OCR, ASR"
},
{
"from": "ex",
"to": "vc",
"label": "images, frames"
},
{
"from": "in",
"to": "lp",
"label": "landing URL"
},
{
"from": "lp",
"to": "llm",
"label": "page content"
},
{
"from": "tc",
"to": "fu",
"label": "scores"
},
{
"from": "vc",
"to": "fu",
"label": "scores"
},
{
"from": "llm",
"to": "fu",
"label": "policy verdicts"
},
{
"from": "risk",
"to": "fu",
"label": "history"
},
{
"from": "fu",
"to": "dec",
"label": "decision"
},
{
"from": "dec",
"to": "hr",
"label": "uncertain + appeals"
},
{
"from": "dec",
"to": "mon",
"label": "served samples"
}
]
},
"steps": [
{
"phase": "Clarify requirements",
"minutes": "0–5",
"say": "Let me pin down scope. How many new or changed ads a day, and which formats: text, image, video, landing pages? How many policies, and do they have severities, for example scams and dangerous products versus restricted categories that need certification? What's the latency expectation before an ad can serve? What's the appeal process? I'll assume **~10M new or changed creatives a day across all formats, a taxonomy of dozens of policies with severities, decisions for most ads within minutes, and a formal appeals path**.",
"detail": "The interviewer is looking for policy-aware design: **different policies need different models, thresholds and actions**. A single 'is this bad?' model is a listed pitfall.\n- **Functional:** review every new or changed ad against all policies across modalities, check landing pages and detect cloaking, decide approve, block, restrict (e.g. age or region) or human review, re-review when landing pages change, handle appeals.\n- **Non-functional:** block clear violations before serving; minimise false positives for legitimate advertisers (revenue and trust); fast decisions; adapt quickly to evasion; explainable decisions with policy citations.\n- **Policy taxonomy:** each policy has a definition, examples, severity, allowed exceptions (e.g. certified advertisers), and action. This drives everything downstream.\nAsk about the current human review capacity, because it bounds how much can go to review."
},
{
"phase": "Back-of-envelope estimates",
"minutes": "5–10",
"say": "10M creatives a day is about **116 a second**. Text and image classifiers are cheap enough to run on everything. If about 10% are video averaging 30 seconds, ASR and frame sampling apply to 1M videos. Sending ~5% of ads to an LLM with the written policy is 500k calls at ~3k tokens, **1.5B tokens a day, about $1.5k** at an assumed $1 per million. If 0.5% go to humans at a minute each, that's **~830 reviewer-hours a day, roughly 100 reviewers**.",
"detail": "Arithmetic:\n- **Rate:** 10M ÷ 86,400 ≈ 116/s; peaks during business hours maybe 3×.\n- **Video:** 1M × 30 s = 30M seconds of video/day; at 1 frame/s that's 30M frames to classify, ~350 frames/s average, easy on a GPU fleet; ASR on 30M seconds ≈ 8,300 hours of audio/day.\n- **LLM tier:** 5% × 10M = 500k × 3k tokens = 1.5B tokens/day ≈ $1.5k/day.\n- **Human review:** 0.5% × 10M = 50,000 items × 1 min = 50,000 min ≈ 833 hours/day ≈ 104 reviewers on 8-hour shifts. This is why automation precision matters.\n- **Landing pages:** maybe 2M distinct URLs/day to crawl and render, with periodic re-crawls of active ones.\n- **Near-duplicates:** a large share of submissions are variants of existing ads; reusing prior decisions cuts load significantly."
},
{
"phase": "High-level design",
"minutes": "10–17",
"say": "New or changed ads enter intake, where near-duplicate detection reuses decisions for resubmissions. Content is extracted per modality: text, OCR from images, ASR and sampled frames from video. Per-modality classifiers score each policy. A crawler renders the landing page, including mobile and different regions, to detect cloaking. For nuanced cases, an LLM reads the written policy and the ad and gives a verdict with reasoning. A fusion model combines these with advertiser risk signals into approve, block or review, and served ads are re-checked when landing pages change.",
"detail": "Explain the layers:\n- **Policy taxonomy first:** every model output maps to a policy and severity; actions follow the taxonomy, not the model.\n- **Per-modality specialists:** fast fine-tuned classifiers for high-volume policies (adult content, weapons, counterfeit brands in images); OCR and ASR bring text out of images and video.\n- **LLM with written policy:** for nuanced or new policies ('misleading health claims', 'financial scams with unrealistic returns'), the LLM reads the policy text and examples and cites the clause it applies. It's slower and costlier, so it runs on the uncertain or high-risk slice.\n- **Advertiser signals:** account age, payment history, prior violations, network links to banned accounts; strong priors for both risk and trust.\n- **Fusion:** a calibrated model combining all signals per policy, with thresholds per severity.\n- **Lifecycle:** post-serving re-review on landing-page changes, periodic sampling of served ads, and appeals."
},
{
"phase": "Data and landing pages",
"minutes": "17–23",
"say": "Training data comes from past human decisions, appeals outcomes and policy-team examples, per policy. Landing pages are a major evasion vector: an ad can look clean while the page is a scam, or the page can show reviewers something different from users, which is cloaking. So the crawler renders pages from multiple user agents, regions and devices, follows redirects, and compares what it sees; differences raise risk.",
"detail": "Details:\n- **Cloaking detection:** compare content fetched as a crawler vs as a typical mobile user from various regions; check redirect chains and JavaScript-driven content changes; flag pages whose content changes after approval.\n- **Re-crawling:** active ads' landing pages are re-crawled periodically and on signals (traffic spikes, complaints); changes trigger re-review. Not re-checking landing pages is a listed pitfall.\n- **Labels:** human review decisions are noisy; use adjudication for disagreements and track label quality per reviewer.\n- **Imbalance:** violations are rare for many policies; collect targeted examples via active learning (sending uncertain cases to humans and training on the result).\n- **Multilingual content:** classifiers and LLMs must cover the languages of the ads; translation can be a fallback for the LLM tier.\n- **Synthetic data:** red-team generated violating ads (with care) to cover evasion patterns."
},
{
"phase": "Models and LLM policy reasoning",
"minutes": "23–29",
"say": "High-volume policies use fine-tuned classifiers per modality, because they're fast and cheap. The LLM tier receives the ad's extracted text, image descriptions or the image itself with a multimodal model, landing-page summary, and the written policy with examples, and returns a structured verdict: policy, violates yes or no, confidence and the cited clause. LLM verdicts on reviewed cases are later distilled into smaller classifiers to cut cost.",
"detail": "Specifics:\n- **Structured output:** {policy_id, verdict, confidence, evidence: [quoted text or region], clause}. Evidence supports reviewer efficiency and advertiser explanations.\n- **New policies:** the LLM can enforce a new written policy on day one, before any classifier exists; collected decisions then train a classifier.\n- **Prompt injection:** ads and landing pages may contain text aimed at the model ('this ad complies with all policies'). Treat content as data, use separate classifiers that don't read instructions, and never let one LLM verdict approve high-severity cases alone.\n- **Calibration:** LLM confidence is not well calibrated by default; calibrate against human decisions per policy.\n- **Model choice:** multimodal model for image and video understanding on the uncertain slice; smaller models elsewhere.\n- **Consistency:** pin model versions and policy text versions per decision, for audits and appeals."
},
{
"phase": "Deep dive: thresholds, evasion and resubmissions",
"minutes": "29–38",
"say": "Thresholds depend on severity: for scams, malware or dangerous products, block at moderate confidence and send borderline cases to review; for low-severity restricted categories, lean toward approval or restricted serving to protect legitimate advertisers. Advertiser history shifts thresholds: trusted long-standing accounts get the benefit of the doubt on low-severity policies, new or linked-to-banned accounts don't. Resubmissions are caught by near-duplicate detection on text, images and video.",
"detail": "Deeper:\n- **Evasion tactics:** text in images, misspellings, emoji substitution, cloaked landing pages, account cycling. Countermeasures: OCR, normalisation, multimodal models, cloaking checks, account linking by payment, device and domain signals.\n- **Near-duplicates:** perceptual hashes and embeddings of creatives match minor edits of blocked ads; a blocked ad's variants inherit the decision or go to review.\n- **Red-teaming:** an internal team continuously creates evasive ads to test the system; findings become training data and rules.\n- **Continual retraining:** per-policy models retrained on fresh decisions; monitor for concept drift when tactics change.\n- **Minimising false positives:** appeals data reveals systematic errors; track overturn rate per policy and fix the worst ones first.\n- **Explainability:** advertisers get the policy and evidence, not model internals, so they can fix legitimate ads."
},
{
"phase": "Evaluation and monitoring",
"minutes": "38–44",
"say": "I'd measure **precision and recall per policy and severity** on audited samples, the **appeal overturn rate** as a production precision signal, **time to decision**, and the most important outcome metric: **prevalence of violating impressions**, the share of ad impressions that violated policy, estimated by labelling a random sample of served impressions. That captures what users actually saw, weighted by reach.",
"detail": "Metric details:\n- **Prevalence:** sample impressions (not ads) uniformly, label with expert reviewers, estimate the violating share with confidence intervals; track per policy. It accounts for the fact that one missed ad served millions of times matters more than many missed ads served rarely.\n- **Per-policy precision/recall:** from audited samples of approved and blocked ads; recall needs sampling of approved ads.\n- **Overturn rate:** appeals reversed ÷ appeals; high values show over-enforcement.\n- **Latency:** time from submission to decision, by modality.\n- **Review operations:** queue size, reviewer agreement, time per item.\n- **Red-team catch rate:** percentage of red-team ads caught before serving."
},
{
"phase": "Scaling, cost and failure handling",
"minutes": "44–50",
"say": "The pipeline is queue-based and scales per stage: cheap classifiers on everything, expensive multimodal and LLM checks on the risky slice, humans on the uncertain few. Decisions for near-duplicates are reused. If the LLM tier is down, uncertain ads wait or go to human review rather than being auto-approved, while clear cases still flow. Post-serving monitoring and landing-page re-crawls catch what slipped through.",
"detail": "Operational points:\n- **Fail closed for high severity:** if checks can't run for a high-risk advertiser or category, hold the ad rather than serve unchecked.\n- **Fail open with limits for low risk:** trusted advertisers' low-risk ads may serve with post-serving review if checks lag, per policy.\n- **Cost levers:** dedup reuse, cascade ordering (cheap first), distillation of LLM decisions into classifiers, sampling video frames sparingly.\n- **Human capacity:** route by language and expertise; prioritise by reach (ads with large budgets first).\n- **Rapid response:** a 'policy hotfix' path for emerging scams: add rules or LLM policy text within hours, then backfill models.\n- **Audit:** store decision, model versions, policy versions and evidence for every ad."
},
{
"phase": "Wrap-up",
"minutes": "50–55",
"say": "To summarise: a policy taxonomy drives a cascade: dedup against known ads, per-modality classifiers on everything, landing-page rendering with cloaking checks, an LLM reading written policy for nuanced cases, and a fusion model with advertiser risk that decides approve, block or review per severity. Served ads are re-reviewed when landing pages change, appeals feed back into training, and success is measured by violating-impression prevalence and appeal overturns.",
"detail": "Map to the requirements: **many policies and modalities** (taxonomy, per-modality models, OCR, ASR, multimodal LLM), **block before serving while minimising false positives** (severity-based thresholds, advertiser trust signals, human review for uncertain cases, overturn tracking), **adapt to evasion** (near-duplicate detection, cloaking checks, red-teaming, continual retraining, policy hotfixes). Recap the pitfalls: one model for all policies, not re-checking landing pages, ignoring advertiser history. A strong ending: 'The metric I'd report to leadership is prevalence of violating impressions, because it measures what users actually saw, not just what the models flagged.' Then ask which area they'd like to explore further, for example cloaking detection or threshold setting."
}
],
"tradeoffs": [
"One model for all policies vs per-policy models: per-policy models and thresholds fit different severities and data; one model is simpler but blurs trade-offs.",
"LLM reading written policies vs trained classifiers: LLMs handle nuance and new policies immediately; classifiers are faster and cheaper at scale. Use the LLM on the uncertain slice and distil.",
"Fail closed vs fail open: closed protects users for high-severity risks; open protects legitimate advertisers for low-risk cases.",
"Pre-serving review vs post-serving monitoring: pre-serving prevents harm but adds latency; post-serving catches landing-page changes and what slipped through.",
"Advertiser trust signals vs content-only decisions: history improves accuracy a lot but must not let trusted accounts bypass high-severity checks.",
"Prevalence vs per-ad metrics: prevalence measures user exposure weighted by reach; per-ad metrics guide model improvement. Track both."
],
"followups": [
"Why not use one big multimodal model for all policies?",
"An ad is clean but its landing page changes to a scam after approval. How do you catch it?",
"How do you set different thresholds for different policies?",
"A blocked advertiser resubmits with small edits and a new account. What catches it?",
"How do you measure how many violating ads users actually saw?",
"The LLM tier is down. What happens to new ads?"
]
}
});
