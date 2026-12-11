// Client-side ATS checker. Nothing leaves the browser.
// Scoring approach mirrors how ATS tools are described publicly: parse → normalize → keyword match → rank,
// plus checks for standard section headings, contact details and parse-friendly formatting.
(function () {
  // Canonical skill → aliases. Matching is case-insensitive on word boundaries.
  const SKILLS = {
    // GenAI / LLM
    "LLM": ["llm","llms","large language model","large language models"],
    "Generative AI": ["generative ai","genai","gen ai"],
    "RAG": ["rag","retrieval augmented generation","retrieval-augmented generation"],
    "Prompt Engineering": ["prompt engineering","prompting","prompt design"],
    "Fine-tuning": ["fine-tuning","fine tuning","finetuning","fine-tuned","fine tuned","fine-tune","fine tune"],
    "LoRA / QLoRA": ["lora","qlora","peft"],
    "RLHF / DPO": ["rlhf","dpo","preference optimization","reinforcement learning from human feedback"],
    "Transformers": ["transformer","transformers","attention mechanism","self-attention"],
    "Hugging Face": ["hugging face","huggingface"],
    "LangChain": ["langchain"],
    "LangGraph": ["langgraph"],
    "LlamaIndex": ["llamaindex","llama index","llama-index"],
    "CrewAI": ["crewai"],
    "AutoGen": ["autogen"],
    "AI Agents": ["ai agent","ai agents","agentic","agentic ai","multi-agent","multi agent","autonomous agents"],
    "MCP": ["mcp","model context protocol"],
    "Function Calling": ["function calling","tool calling","tool use"],
    "OpenAI API": ["openai","gpt-4","gpt-4o","gpt 4","chatgpt"],
    "Anthropic / Claude": ["anthropic","claude"],
    "Gemini / Vertex AI": ["gemini","vertex ai","vertexai"],
    "Azure OpenAI": ["azure openai","azure ai foundry","azure ai studio"],
    "AWS Bedrock": ["bedrock","aws bedrock","amazon bedrock"],
    "Llama / Open-source LLMs": ["llama","mistral","mixtral","qwen","gemma","phi-3","open-source llm","open source llm"],
    "Embeddings": ["embedding","embeddings","sentence transformers","sentence-transformers"],
    "Vector Databases": ["vector database","vector databases","vector db","vector store","vector search"],
    "Pinecone": ["pinecone"], "FAISS": ["faiss"], "ChromaDB": ["chroma","chromadb"], "Qdrant": ["qdrant"],
    "Weaviate": ["weaviate"], "Milvus": ["milvus"], "pgvector": ["pgvector"],
    "Elasticsearch / OpenSearch": ["elasticsearch","opensearch","elastic search"],
    "Hybrid Search / BM25": ["hybrid search","bm25"],
    "Reranking": ["rerank","reranker","reranking","re-ranking","cross-encoder"],
    "LLM Evaluation": ["llm evaluation","ragas","deepeval","trulens","llm-as-a-judge","llm as a judge","evals"],
    "Guardrails": ["guardrails","nemo guardrails","llama guard"],
    "Observability (LangSmith/Langfuse)": ["langsmith","langfuse","arize","phoenix","helicone","weights & biases","wandb"],
    "vLLM / Model Serving": ["vllm","tgi","text generation inference","tensorrt","triton","sglang","model serving"],
    "Quantization": ["quantization","quantized","gptq","awq","gguf","bitsandbytes"],
    "Ollama": ["ollama","llama.cpp"],
    "NLP": ["nlp","natural language processing","named entity recognition","ner","text classification"],
    "Computer Vision": ["computer vision","opencv","image classification","object detection","yolo"],
    "Diffusion / Image Gen": ["diffusion","stable diffusion","image generation","dall-e","midjourney"],
    "Multimodal": ["multimodal","multi-modal","vision language","vlm"],
    "Speech": ["speech-to-text","speech to text","whisper","tts","text-to-speech"],
    "OCR / Document AI": ["ocr","document intelligence","textract","document ai","unstructured","docling"],
    "Knowledge Graphs": ["knowledge graph","graphrag","neo4j"],
    // ML / DL
    "Machine Learning": ["machine learning","ml"],
    "Deep Learning": ["deep learning","neural network","neural networks"],
    "PyTorch": ["pytorch","torch"], "TensorFlow": ["tensorflow","keras"],
    "scikit-learn": ["scikit-learn","sklearn","scikit learn"],
    "XGBoost / LightGBM": ["xgboost","lightgbm","catboost"],
    "Pandas / NumPy": ["pandas","numpy"],
    "Statistics": ["statistics","statistical","hypothesis testing","a/b testing","ab testing"],
    "MLOps": ["mlops","llmops","ml ops","model monitoring","model deployment"],
    "MLflow": ["mlflow"],
    // Engineering
    "Python": ["python"], "SQL": ["sql","postgresql","postgres","mysql"], "Java": ["java"], "JavaScript / TypeScript": ["javascript","typescript","node.js","nodejs"],
    "FastAPI": ["fastapi"], "Flask / Django": ["flask","django"], "REST APIs": ["rest api","rest apis","restful","api development"],
    "Streamlit / Gradio": ["streamlit","gradio"], "React": ["react","react.js","reactjs","next.js"],
    "Docker": ["docker","containerization","containers"], "Kubernetes": ["kubernetes","k8s","aks","eks","gke"],
    "AWS": ["aws","amazon web services","sagemaker","lambda","ec2","s3"], "Azure": ["azure","azure ml","azure machine learning"], "GCP": ["gcp","google cloud"],
    "CI/CD": ["ci/cd","cicd","github actions","jenkins","gitlab ci","azure devops"], "Git": ["git","github","gitlab"],
    "Redis / Caching": ["redis","caching","semantic cache"], "Kafka / Queues": ["kafka","rabbitmq","sqs","celery"],
    "Microservices": ["microservices","microservice"], "System Design": ["system design","architecture","scalable"],
    "Linux": ["linux","bash","shell scripting"], "Spark / Big Data": ["spark","pyspark","databricks","hadoop"],
    "Agile": ["agile","scrum","jira"]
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
    "Vector Databases": ["Pinecone","FAISS","ChromaDB","Qdrant","Weaviate","Milvus","pgvector"],
    "AI Agents": ["LangGraph","CrewAI","AutoGen","MCP"],
    "LLM": ["OpenAI API","Anthropic / Claude","Gemini / Vertex AI","Azure OpenAI","AWS Bedrock","Llama / Open-source LLMs","RAG","LangChain","LlamaIndex"],
    "Machine Learning": ["Deep Learning","PyTorch","TensorFlow","scikit-learn","XGBoost / LightGBM"],
    "Deep Learning": ["PyTorch","TensorFlow","Transformers"]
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
    if (!linkedin && !github) t.push("Add your LinkedIn and GitHub URLs; for GenAI roles a GitHub with real projects helps a lot.");
    if (quantified.length < 4) t.push("Quantify results: latency cut from 4s to 1.2s, 92% answer accuracy, 10k docs indexed, cost down 40%. Only " + quantified.length + " lines have numbers right now.");
    if (weakUsed.length) t.push(`Replace weak phrases (${weakUsed.join(", ")}) with strong action verbs: built, deployed, reduced, scaled.`);
    if (words < 400) t.push("The resume looks short (" + words + " words). Add detail on your GenAI projects: architecture, tools and measured results.");
    if (words > 1100) t.push("The resume is long (" + words + " words). Keep it to 1–2 pages and cut older or unrelated items.");
    if (oddChars > 10 || tabsHeavy) t.push("Your text has many special symbols or tab-aligned columns, often a sign of a multi-column or graphic template. Use a single-column layout with plain bullets.");
    t.push("Spell out acronyms once, e.g. \"Retrieval-Augmented Generation (RAG)\", so both forms match.");
    t.push("Save as .docx or a text-based PDF (you should be able to select the text). Scanned or image PDFs often parse to almost nothing.");
    t.push("Don't hide keywords in white text or stuff them. Recruiters read the parsed text and it backfires.");
    return result;
  }

  window.ATS = { analyze, SKILLS };
})();
