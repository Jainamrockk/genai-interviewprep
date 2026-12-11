// Research sources. Every company tag in the question bank points to one of these.
// type: "review" = a candidate's own interview review; "guide" = an interview guide that aggregates candidate reports;
// "experience" = a first-person interview write-up; "list" = a public question list (no company attribution).
window.SOURCES = {
  GD_INFY_25: { label: "Infosys · GenAI Engineer · Bengaluru (Dec 2025)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.ca/Interview/Infosys-Interview-E7927-RVW103314750.htm" },
  GD_INFY_MULTI: { label: "Infosys · Gen AI Engineer · Bengaluru (2024–2026 reviews)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.co.in/Interview/Infosys-Interview-E7927-RVW92710225.htm" },
  GD_ACN_AIML: { label: "Accenture · AI/ML Engineer · Pune, Gurgaon, Bengaluru (2025–2026)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.ca/Interview/Accenture-Interview-E4138-RVW95514171.htm" },
  GD_ACN_AIE: { label: "Accenture · AI Engineer · Chennai, Dublin (2025–2026)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.ca/Interview/Accenture-Interview-E4138-RVW100009957.htm" },
  GD_ACN_ANALYST: { label: "Accenture · Gen AI Analyst · Bengaluru", type: "review", site: "Glassdoor", url: "https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW98362369.htm" },
  GD_CAP: { label: "Capgemini · GenAI Engineer (2025–2026 reviews)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.ca/Interview/Capgemini-Interview-E3803-RVW99746333.htm" },
  IQ_CAP: { label: "Capgemini · AI Engineer interview guide", type: "guide", site: "Interview Query", url: "https://www.interviewquery.com/guides/capgemini-ai-engineer" },
  IQ_DEL: { label: "Deloitte · AI Engineer interview guide", type: "guide", site: "Interview Query", url: "https://www.interviewquery.com/guides/deloitte-ai-engineer" },
  GD_DEL: { label: "Deloitte · Gen AI Engineer (2026 reviews)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.co.uk/Interview/Deloitte-Gen-AI-Engineer-Interview-Questions-EI_IE2763.0,8_KO9,24.htm" },
  DF_LTIM: { label: "LTIMindtree · GenAI Engineer interview guide", type: "guide", site: "Dataford", url: "https://dataford.io/interview-guides/ltimindtree/genai-engineer" },
  DF_EY: { label: "EY · GenAI Engineer interview guide", type: "guide", site: "Dataford", url: "https://dataford.io/interview-guides/ey/genai-engineer" },
  DF_FRAC: { label: "Fractal · GenAI Engineer interview guide", type: "guide", site: "Dataford", url: "https://dataford.io/interview-guides/fractal/genai-engineer" },
  DF_KPMG: { label: "KPMG · GenAI Engineer interview guide", type: "guide", site: "Dataford", url: "https://dataford.io/interview-guides/kpmg/genai-engineer" },
  GD_TECHO: { label: "Techolution · Generative AI Engineer (2024–2025 reviews)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.co.in/Interview/Techolution-Interview-E1397522-RVW93222370.htm" },
  GD_SEARCH: { label: "Generative AI Developer questions (Cognizant, Nextiva, others)", type: "review", site: "Glassdoor", url: "https://www.glassdoor.ca/Interview/generative-ai-developer-interview-questions-SRCH_KO0,23.htm" },
  RD_JOBS: { label: "Reddit r/MachineLearningJobs · Gen AI Python Developer + Qualcomm Data Scientist", type: "experience", site: "Reddit", url: "https://reddit.birdcat.cafe/r/MachineLearningJobs/comments/1m9vpld/interview_experiences_for_llm_ai_engineer_roles" },
  PH_OPENAI: { label: "OpenAI · ML Engineer technical screen", type: "experience", site: "PracHub", url: "https://prachub.com/interview-experiences/openai-machine-learning-engineer-interview-experience-transformer-bug-hunt-with-kv-cache-from-scratch-and-a-five-part-plant-infection-problem" },
  PH_TAGGED_A: { label: "Company-tagged ML questions (Netflix, Apple, Mistral AI, OpenAI)", type: "list", site: "PracHub", url: "https://prachub.com/topic/machine-learning-interview/llm?page=4" },
  PH_TAGGED_B: { label: "Company-tagged ML questions (Siemens, ByteDance, Microsoft, Meta)", type: "list", site: "PracHub", url: "https://prachub.com/topic/machine-learning-interview/llm?page=31" },
  BLIND_NV: { label: "Blind thread · NVIDIA final round: implement a transformer", type: "experience", site: "Blind", url: "https://www.teamblind.com/post/recent-ml-interview-loops-at-openai-anthropic-databricks-mercor-what-i-learned-xl3yizf4" },
  DEV_RAGTASK: { label: "LLM Engineer take-home: design a RAG support chatbot", type: "experience", site: "DEV Community", url: "https://dev.to/mrzaizai2k/how-i-aced-my-llm-interview-building-a-rag-chatbot-2p6f" },
  TAI_40: { label: "40 GenAI questions that actually get asked (2026)", type: "list", site: "Towards AI", url: "https://towardsai.com/p/machine-learning/40-generative-ai-interview-questions-that-actually-get-asked-in-2026-with-answers" },
  AEI_100: { label: "Cracking the GenAI Engineering Interview 2026 (100 questions, round structure)", type: "list", site: "AI Engineering Insider", url: "https://aiengineeringinsider.substack.com/p/cracking-the-generative-ai-engineering" },
  GH_AMIT: { label: "AI Engineering Interview Questions (~500 questions, 15 sections)", type: "list", site: "GitHub", url: "https://github.com/amitshekhariitbhu/ai-engineering-interview-questions" },
  ATS_HOW: { label: "How ATS systems actually work (technical breakdown)", type: "list", site: "ATS guide", url: "https://hugounoclaw.github.io/ats-checker/guides/how-ats-works.html" }
};
