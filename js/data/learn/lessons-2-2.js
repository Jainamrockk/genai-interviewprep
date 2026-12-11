// Teaching lessons (round 2): multimodal, behavioral, coding.
window.LESSONS = window.LESSONS || [];
window.LESSONS.push(...[
 {
  "t": "multimodal",
  "title": "Multimodal & Generative Models: VAEs, GANs, Diffusion, CLIP, VLMs and Speech",
  "minutes": 40,
  "intro": "GenAI is not only text. Interviewers ask how images are generated (diffusion, latent diffusion, classifier-free guidance), how a model can \"see\" (ViT, CLIP, vision-language models), how speech works (Whisper-style ASR, modern TTS, voice agents), and how the older families (VAEs, GANs) compare.\n\nFor a GenAI engineer the goal is not to derive every equation but to explain each family's **core idea, training objective and trade-offs**, and to design systems around them: an OCR-versus-VLM decision for invoices, a visual product search, a sub-second voice assistant. This lesson builds the map first, then each model family, then the multimodal LLMs that connect them, and finally evaluation.",
  "sections": [
   {
    "h": "1. The map of generative models",
    "md": "A generative model learns the data distribution p(x) so it can produce new samples. The families differ in *how* they represent and sample that distribution.\n\n- **Autoregressive models**: factor p(x) as a product of next-element probabilities (next token, next pixel, next audio token). Exact likelihood, very flexible, but generation is sequential and slow for large outputs. LLMs are the famous example; images can also be generated as sequences of discrete image tokens.\n- **Variational autoencoders (VAEs)**: encode to a latent distribution, decode back; trained on a lower bound of the likelihood. Fast sampling, smooth latent space, but classic VAEs produce blurry images.\n- **GANs**: a generator and a discriminator play a game. Sharp samples and one-step generation, but unstable training and **mode collapse** (low diversity).\n- **Diffusion models**: learn to reverse a gradual noising process. High quality and diversity, stable training, but many denoising steps at inference (slow, though distillation shrinks this to a few steps).\n- **Flow matching / rectified flow**: learn a velocity field that transports noise to data along (nearly) straight paths; a close relative of diffusion used in many recent image and video models.\n- **Normalizing flows**: invertible networks with exact likelihood; the invertibility constraint limits architecture, which is why they have not dominated image generation.\n\nThe **generative learning trilemma** summarises the trade-off between three wants: high sample quality, mode coverage (diversity), and fast sampling. GANs give quality and speed but weaker coverage; VAEs and flows give coverage and speed but weaker quality; diffusion gives quality and coverage but is slow, which is exactly why so much research targets few-step diffusion.\n\n**Latent space**: a compressed representation where nearby points decode to similar outputs. Working in latent space (instead of raw pixels) is what makes modern image and video generation affordable, and interpolation or arithmetic in latent space enables editing.\n\nInterview opener for \"Compare GANs, VAEs and diffusion\": give the one-line mechanism of each, then the trilemma, then where each is used today (diffusion and flow models for image and video, VAEs as the compressor inside latent diffusion, GANs for fast specialised tasks and as an extra loss in decoders and vocoders)."
   },
   {
    "h": "2. Autoencoders and VAEs",
    "md": "A plain **autoencoder** compresses x into a code z with an encoder and reconstructs it with a decoder, trained on reconstruction loss. Its latent space has holes: random points do not decode to sensible images, so it is not a good generator.\n\nA **VAE** makes the encoder output a *distribution* q(z | x) = N(μ, σ²) and pushes it toward a simple prior p(z) = N(0, I). Training maximises the **ELBO** (evidence lower bound):\n\nlog p(x) ≥ E over q(z|x) of [log p(x | z)] − KL( q(z | x) ‖ p(z) )\n\n- First term: **reconstruction** (decode z back to x).\n- Second term: **regularisation** (keep the latent distribution close to the prior so the space is smooth and sample-able).\n\n**Where the bound comes from** (short version): write log p(x) = ELBO + KL(q(z|x) ‖ p(z|x)). The last KL is never negative, so the ELBO is a lower bound, and maximising it both fits the data and makes q approximate the true posterior.\n\n**Reparameterization trick**: sampling z ~ N(μ, σ²) is not differentiable with respect to μ and σ. Rewrite it as z = μ + σ ⊙ ε with ε ~ N(0, I). Randomness moves into ε, and gradients flow through μ and σ by ordinary backprop.\n\n**Why VAEs are blurry**: with a Gaussian decoder, the reconstruction term is effectively mean squared error. When many sharp images are plausible for one latent, MSE is minimised by their average, which is blurry. The KL term also limits how much detail the latent can carry.\n\n**Posterior collapse**: a powerful decoder (for example an autoregressive one) learns to ignore z, the KL term drops to zero and the latent carries no information. Mitigations: **KL annealing** (start the KL weight at zero and ramp up), free bits (allow a minimum KL per dimension), weakening the decoder, or β-VAE tuning.\n\n**VQ-VAE** replaces the continuous latent with a **codebook** of learned vectors: each encoder output is snapped to its nearest code (gradients pass through with a straight-through estimator, plus commitment and codebook losses). The result is a grid of **discrete tokens**. This matters a lot today: discrete image and audio tokenizers let a transformer model images and speech as token sequences, which is how many multimodal and speech-generation models work. Neural audio codecs follow the same idea with residual vector quantisation."
   },
   {
    "h": "3. GANs: the adversarial game",
    "md": "A **generator** G maps random noise z to a fake sample; a **discriminator** D outputs the probability that its input is real. They play a minimax game:\n\nmin over G, max over D of: E[log D(x)] + E[log(1 − D(G(z)))]\n\nD learns to tell real from fake; G learns to fool D. At the theoretical optimum G reproduces the data distribution and D outputs 0.5 everywhere. In practice G is trained with the **non-saturating** loss (maximise log D(G(z))) because the original objective gives weak gradients early when D easily wins.\n\n**Mode collapse**: G finds a few outputs that fool D and produces only those (low diversity). Remedies: minibatch discrimination or minibatch statistics, unrolled GANs, better objectives (WGAN), and conditioning.\n\n**Training instability** comes from two networks chasing each other. Stabilisers:\n- **WGAN**: replace the discriminator with a critic that estimates the Wasserstein (earth mover's) distance, which gives useful gradients even when distributions do not overlap. The critic must be 1-Lipschitz.\n- **WGAN-GP**: enforce that with a **gradient penalty**, λ·(‖∇D(x̂)‖₂ − 1)² on points x̂ interpolated between real and fake samples.\n- Spectral normalisation, two time-scale learning rates (TTUR), careful architectures.\n\n**Conditional GANs** feed a label or other input (class, text, an image) to both G and D so you control what is generated.\n- **Pix2Pix**: paired image-to-image translation (sketch → photo) with a conditional GAN plus an L1 loss to the target image.\n- **CycleGAN**: unpaired translation (horses ↔ zebras). With no paired target, it adds a **cycle-consistency loss**: translating A → B → A must give back the original, which stops the generator from producing any random image of the target domain.\n\n**StyleGAN** innovations: a mapping network turns z into an intermediate latent w; w controls each layer's style through modulation, noise inputs add stochastic detail, and progressive or multi-resolution design gives high-quality, controllable faces and style mixing.\n\nWhere GANs still matter: fast one-step generation, super-resolution, neural vocoders, and as an adversarial loss that sharpens the decoders of VAEs used by latent diffusion models."
   },
   {
    "h": "4. Diffusion models from scratch",
    "md": "**Idea**: destroying data with noise is easy; learn to undo it step by step.\n\n**Forward process** (fixed, no learning): over T steps add Gaussian noise according to a **noise schedule** β₁…β_T. Thanks to Gaussian algebra you can jump straight to any step:\n\nx_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε, with ε ~ N(0, I) and ᾱ_t the product of (1 − β_s) up to t.\n\nAt t = T the image is essentially pure noise.\n\n**Training** (DDPM): pick a real image x₀, a random step t and noise ε; build x_t; train a network ε_θ(x_t, t) to predict the noise with a simple mean squared error, ‖ε − ε_θ(x_t, t)‖². That is the whole training loop, which is why diffusion training is stable compared with GANs. (Variants predict x₀ or a \"velocity\" instead of ε; they are equivalent reparameterisations.)\n\n**Sampling**: start from pure noise x_T, repeatedly use the network's noise estimate to compute a slightly cleaner x_(t−1), until x₀. DDPM used around 1,000 steps.\n\n**Noise schedules**: a **linear** β schedule destroys information too quickly for small images (the last many steps are nearly pure noise and wasted). The **cosine** schedule makes ᾱ_t fall more gently, spreading useful learning across steps. Schedules and how timesteps are sampled during training noticeably affect quality.\n\n**Fewer steps** (a favourite follow-up):\n- Better samplers: **DDIM** (deterministic, can skip steps), DPM-Solver and other ODE solvers reach good quality in roughly 20–50 steps.\n- **Distillation**: progressive distillation halves steps repeatedly; **consistency models** and latent consistency models map any noisy point directly toward the clean result in 1–4 steps; adversarial diffusion distillation (as in SDXL Turbo) adds a GAN loss for one-step generation.\n- Work in a smaller **latent space** (next section) and use caching and efficient attention.\n\n**Flow matching / rectified flow**: instead of a noise-prediction target, train a network to predict the velocity along a path that interpolates between noise and data (often a straight line x_t = (1 − t)·x₀ + t·ε). Sampling integrates this velocity field with an ODE solver. Straighter paths need fewer steps. Stable Diffusion 3 and FLUX-family models use rectified-flow transformers."
   },
   {
    "h": "5. Latent diffusion, guidance and control",
    "md": "**Stable Diffusion (latent diffusion)** has three parts:\n1. A **VAE** compresses a 512×512×3 image to a 64×64×4 latent (8× downsampling per side). Diffusion runs in this latent space, which is far cheaper than pixels.\n2. A **denoiser** in latent space: originally a **U-Net** (convolutional encoder–decoder with skip connections) with attention layers; newer models use **diffusion transformers (DiT)** that operate on latent patches.\n3. A **text encoder** (CLIP's text encoder in early versions; later models add T5) turns the prompt into embeddings. The denoiser attends to them through **cross-attention**: queries come from image latents, keys and values from text tokens. That is how words steer specific regions.\n\n**U-Net skip connections** carry high-resolution detail from the downsampling path to the upsampling path. A shape mismatch at a skip connection (a common debugging question) usually comes from input sizes not divisible by the total downsampling factor, or odd sizes rounding differently; fix by padding or resizing to a multiple, or cropping before concatenation.\n\n**Classifier-free guidance (CFG)**: train one model both with and without the condition (randomly drop the text prompt during training, commonly around 10% of the time). At sampling, run both and extrapolate:\n\nε̂ = ε_uncond + w · (ε_cond − ε_uncond)\n\nThe guidance scale w trades **prompt adherence and sharpness** (high w) against **diversity and naturalness** (high w causes over-saturated, artifact-heavy images). Typical values for SD-style models are in single digits. Negative prompts replace the unconditional branch with an \"avoid this\" prompt. Cost: two forward passes per step unless guidance is distilled.\n\n**ControlNet** adds spatial control (edges, depth, pose, segmentation): copy the denoiser's encoder blocks into a trainable branch that reads the control image, connect it to the frozen base model through **zero-initialised convolutions** (so training starts as a no-op and cannot damage the base), and train only the copy.\n\n**Personalisation**\n- **Textual inversion**: learn only a new token embedding for your subject; tiny, but limited fidelity.\n- **DreamBooth**: fine-tune the model on 3–5 subject images bound to a rare identifier token, with a **prior-preservation loss** on generated class images so the model does not forget what a generic \"dog\" looks like. Highest fidelity, heavier.\n- **LoRA**: train low-rank adapters on attention weights; small files, composable, the most common practical choice, and often combined with DreamBooth-style data."
   },
   {
    "h": "6. Seeing: Vision Transformers and CLIP",
    "md": "**Vision Transformer (ViT)**: cut an image into fixed patches (for example 16×16 pixels), flatten each and project it linearly to an embedding, add position embeddings, prepend a [CLS] token, and run a standard transformer encoder. The [CLS] output (or pooled patches) represents the image.\n- Versus CNNs: CNNs build in locality and translation equivariance, so they learn well from less data. ViTs have weaker built-in biases, need more data or pre-training, but scale better and share architecture with language models, which makes multimodal fusion easy.\n- Compute grows quadratically with the number of patches, which is why high-resolution input is expensive.\n\n**CLIP** (contrastive language–image pre-training) trains an image encoder and a text encoder together on a very large set of image–caption pairs collected from the web. For a batch of N pairs, compute the N×N matrix of cosine similarities; the loss is a symmetric cross-entropy that pushes each image toward its own caption (the diagonal) and away from the other N − 1 captions, with a learned temperature. This is the **InfoNCE** contrastive objective.\n\nWhat you get: a **shared embedding space** for images and text.\n- **Zero-shot classification**: embed prompts like \"a photo of a {label}\" for each class and pick the label whose embedding is closest to the image.\n- **Text-to-image and image-to-image search**: embed the catalogue once, search with a text or photo.\n- **Conditioning** for diffusion models and **vision encoders** for VLMs.\n\n**SigLIP** replaces the batch-wide softmax with a per-pair **sigmoid** loss, which removes the need for a global normalisation across the batch and works well at smaller batch sizes; SigLIP encoders are common in recent open VLMs.\n\n**Limitations of CLIP-style models**: weak at counting, spatial relations (\"cup left of plate\"), negation and compositional binding (which attribute goes with which object), since the contrastive objective rewards bag-of-concepts matching; also limited fine-grained text reading at low resolution and biases inherited from web captions.\n\n**Siamese networks and triplet loss** are the older relatives: two weight-sharing encoders; triplet loss = max(0, d(a, p) − d(a, n) + margin) pulls an anchor toward a positive and away from a negative. Still used for face verification and near-duplicate detection. For near-duplicate product images, **perceptual hashing** (pHash, dHash) is cheap and great for exact or lightly edited copies, while deep embeddings handle crops, re-shoots, shear and other distortions; a production system often uses hashing first, then embeddings."
   },
   {
    "h": "7. Vision-language models: how LLMs see",
    "md": "A **VLM** connects a vision encoder to a language model. Three main designs:\n\n1. **Encoder + projector + LLM** (LLaVA style): a pre-trained vision encoder (CLIP or SigLIP ViT) produces patch embeddings; a small MLP **projector** maps them into the LLM's token-embedding space; the LLM reads them like extra tokens before the text. Training usually goes (a) align the projector on image–caption pairs with the encoder and LLM frozen, then (b) **visual instruction tuning** on image + question + answer data, often unfreezing the LLM.\n2. **Query-based bridge** (BLIP-2's **Q-Former**): a small transformer with a fixed set of learnable query vectors (32 in BLIP-2) cross-attends to the frozen image encoder's features and outputs a fixed number of visual tokens for a frozen LLM. Benefits: few visual tokens, cheap training of the bridge only. (BLIP, the predecessor, combined contrastive, matching and captioning objectives and bootstrapped cleaner captions from noisy web data.)\n3. **Cross-attention into the LLM** (Flamingo style): insert gated cross-attention layers into a frozen LM so text tokens attend to visual features; a resampler compresses visual features first.\n\n**Early versus late fusion**\n- **Late fusion**: separate encoders per modality joined later (adapters, projectors). Reuses strong pre-trained components, cheaper.\n- **Early fusion / natively multimodal**: images (often as discrete or continuous tokens) and text go into one transformer trained jointly from the start. Better cross-modal reasoning and can *generate* images too, at much higher training cost.\n\n**High-resolution images and documents** are the practical pain point: a 224 or 336 pixel encoder cannot read small print. Solutions: **dynamic tiling** (split the page into crops plus a downscaled overview, encode each), native-resolution encoders with variable patch counts, and token compression. The cost: many more visual tokens, so latency and price rise with resolution.\n\n**OCR pipeline versus VLM for 100k invoices a month**: a specialised OCR or document-AI service gives exact text, bounding boxes and confidence scores, is cheap per page and is deterministic; a VLM handles messy layouts, handwriting and reasoning (\"which total is the final one?\") but costs more, can hallucinate digits and gives weaker confidence signals. A strong answer is hybrid: OCR or layout extraction first, an LLM or VLM to map fields into a schema, validation rules (totals add up, dates parse, vendor exists), and human review for low-confidence cases, with field-level accuracy measured on a labelled sample.\n\n**Video VLMs** sample frames (uniformly or by scene change), encode them, compress tokens across time, and add temporal position information; long videos need aggressive token reduction or retrieval over clips."
   },
   {
    "h": "8. Speech: ASR, TTS and real-time voice agents",
    "md": "**Automatic speech recognition (ASR)**\n- Audio is converted to a **log-Mel spectrogram** (energy in perceptually spaced frequency bands over short time frames).\n- **Whisper-style** models are encoder–decoder transformers: the encoder reads up to 30-second spectrogram windows; the decoder generates text tokens autoregressively, with special tokens for language, task (transcribe or translate) and timestamps. Trained on a very large amount of weakly supervised multilingual audio, which makes them robust to accents and noise.\n- **CTC** (connectionist temporal classification) is the alignment-free alternative: the encoder outputs a distribution over characters plus a **blank** symbol for every frame; decoding merges repeats and removes blanks. CTC and transducer (RNN-T) models are naturally **streaming**, which matters for live captions and voice agents.\n- Metric: **word error rate** = (substitutions + deletions + insertions) / number of reference words.\n\n**Text-to-speech (TTS)**\n- Classic neural pipeline: text normalisation (\"Dr.\" → \"doctor\", numbers to words) → phonemes → an acoustic model that predicts a mel spectrogram → a **neural vocoder** (for example HiFi-GAN) that turns it into a waveform.\n- Newer systems treat speech as **discrete codec tokens** (from a neural audio codec) and generate them with a language model, or use diffusion and flow-matching decoders. These enable zero-shot voice cloning from a few seconds of audio, which also raises consent and misuse issues.\n- Metrics: MOS (mean opinion score from listeners), intelligibility via ASR word error rate, speaker similarity, and real-time factor.\n\n**Designing a voice assistant with under ~500 ms response latency**\n- **Cascaded pipeline**: voice activity detection and endpointing → streaming ASR → LLM → streaming TTS. Latency hides by **streaming every stage**: start the LLM as soon as the user stops, start TTS on the first sentence fragment, play audio while the rest generates.\n- Budget the pieces: endpointing delay (often the biggest hidden cost), ASR finalisation, LLM time-to-first-token, TTS time-to-first-audio, network.\n- Speed-ups: small or quantised models, co-locating services, persistent WebRTC or WebSocket connections, prompt caching, pre-generating filler phrases, supporting **barge-in** (stop TTS when the user interrupts).\n- **Speech-to-speech models** (one model listens and speaks) cut latency and keep tone and emotion, at the cost of less control and harder guardrails than a text pipeline.\n\n**Quantising ASR and TTS**: INT8 usually keeps quality close to the original for ASR encoders; aggressive quantisation can raise word error rate on accented or noisy speech and add artifacts in TTS, so evaluate on your own audio slices."
   },
   {
    "h": "9. Evaluating generative and multimodal systems",
    "md": "**Image generation metrics**\n- **FID** (Fréchet Inception Distance): embed real and generated images with an Inception network, fit a Gaussian to each set of features, and compute the Fréchet distance between the two Gaussians (compares means and covariances). Lower is better. Captures both quality and diversity, but depends on the feature network, sample size and preprocessing, and can disagree with human judgment.\n- **Inception Score**: high when each image is confidently classified (sharp) and the classes are diverse overall: exp(E[KL(p(y|x) ‖ p(y))]). Ignores the real data distribution entirely, so it is weaker than FID.\n- **CLIPScore**: cosine similarity between CLIP embeddings of the image and the prompt; measures prompt alignment, not realism, and inherits CLIP's blind spots (counting, relations).\n- **Human preference** evaluations and learned preference models remain the gold standard for products; also test text rendering, compositional prompts and safety.\n\n**VLM evaluation**: task benchmarks (visual question answering, chart and document understanding, OCR-heavy sets), but for a product, build your own labelled set: field-level exact match for extraction, hallucination checks (\"does the answer mention objects not in the image?\"), and slices by image quality.\n\n**System design patterns you should be able to sketch**\n- **Visual search for e-commerce**: offline, embed catalogue images (and text) with a CLIP-style encoder, store in a vector index with metadata; online, embed the query photo (optionally detect and crop the main product first), retrieve top-k with metadata filters (category, in stock), rerank with a stronger model or business signals, show results. Fine-tune the encoder on your catalogue with contrastive learning on click or purchase pairs.\n- **Text-to-image service at scale**: request queue, GPU worker pools with batching, prompt and output safety classifiers, a few-step distilled model for previews and a full model for final renders, caching of popular prompts, watermarking or provenance metadata on outputs, and cost tracking per image.\n- **Near-duplicate video detection**: sample keyframes, compute perceptual hashes and embeddings, index them, match at frame level, then verify temporal alignment between candidate videos.\n\n**Challenges in high-resolution and long video generation**: compute grows with pixels and frames, temporal consistency (objects must not flicker or morph), long-range coherence, and data. Common answers: latent video compression in space and time, diffusion transformers over spacetime patches, generating at low resolution then upscaling, and generating in overlapping chunks. **World models** go further: learn to predict how an environment evolves given actions, useful for simulation, robotics and agents."
   }
  ],
  "diagram": {
   "title": "Text-to-image with latent diffusion",
   "nodes": [
    {
     "id": "u",
     "label": "User prompt",
     "lane": "user"
    },
    {
     "id": "gw",
     "label": "API + rate limit",
     "lane": "edge"
    },
    {
     "id": "pg",
     "label": "Prompt safety check",
     "lane": "ai"
    },
    {
     "id": "q",
     "label": "GPU job queue",
     "lane": "app"
    },
    {
     "id": "te",
     "label": "Text encoder (CLIP/T5)",
     "lane": "ai"
    },
    {
     "id": "noise",
     "label": "Random latent noise",
     "lane": "data"
    },
    {
     "id": "den",
     "label": "Denoiser U-Net / DiT",
     "lane": "ai"
    },
    {
     "id": "cfg",
     "label": "Sampler + CFG loop",
     "lane": "app"
    },
    {
     "id": "vae",
     "label": "VAE decoder",
     "lane": "ai"
    },
    {
     "id": "og",
     "label": "Image safety + watermark",
     "lane": "ai"
    },
    {
     "id": "store",
     "label": "Object storage / CDN",
     "lane": "data"
    },
    {
     "id": "mon",
     "label": "FID / CLIPScore / cost",
     "lane": "ops"
    }
   ],
   "edges": [
    {
     "from": "u",
     "to": "gw"
    },
    {
     "from": "gw",
     "to": "pg"
    },
    {
     "from": "pg",
     "to": "q",
     "label": "if allowed"
    },
    {
     "from": "q",
     "to": "te"
    },
    {
     "from": "te",
     "to": "den",
     "label": "cross-attention"
    },
    {
     "from": "noise",
     "to": "den"
    },
    {
     "from": "den",
     "to": "cfg",
     "label": "noise estimate"
    },
    {
     "from": "cfg",
     "to": "den",
     "label": "next step"
    },
    {
     "from": "cfg",
     "to": "vae",
     "label": "clean latent"
    },
    {
     "from": "vae",
     "to": "og",
     "label": "pixels"
    },
    {
     "from": "og",
     "to": "store"
    },
    {
     "from": "store",
     "to": "u",
     "label": "image URL"
    },
    {
     "from": "og",
     "to": "mon"
    }
   ]
  },
  "approach": [
   "Start every model question with the one-sentence core idea (for diffusion: learn to undo gradual noising), then the training objective, then how sampling works.",
   "Place the model on the map: name the family and its position in the quality–diversity–speed trilemma before going into details.",
   "Write the one formula that matters for that topic (the ELBO, the GAN minimax, x_t = √ᾱ_t·x₀ + √(1 − ᾱ_t)·ε, the CFG extrapolation) and explain every term in words.",
   "For architecture questions (Stable Diffusion, VLMs), draw the blocks left to right: encoder, bridge or cross-attention, denoiser or LLM, decoder, and say which parts are frozen and which are trained.",
   "For system design (visual search, voice assistant, invoice processing), state the latency or cost budget first, then design the pipeline and say where you would stream, cache, batch or use a smaller model.",
   "Always mention evaluation and its limits: FID versus human preference, word error rate slices, field-level accuracy for documents.",
   "Close with risks (deepfakes, voice cloning consent, copyright, safety filters, watermarking) and a project example if you have one."
  ],
  "mistakes": [
   "Describing diffusion as 'adding noise to generate images' without explaining that the model is trained to predict the noise and generation runs the process in reverse.",
   "Confusing CLIP (contrastive embeddings, no generation) with a generator, or saying CLIP is trained with captions as next-token targets.",
   "Claiming classifier-free guidance needs a separate classifier, or not knowing what raising the guidance scale costs.",
   "Forgetting that Stable Diffusion runs in a VAE latent space, which is the main reason it is affordable.",
   "Saying VLMs 'read pixels directly' without explaining the vision encoder, projector or Q-Former and the token cost of high resolution.",
   "Treating FID or CLIPScore as complete measures of quality.",
   "Designing a voice assistant without streaming, endpointing or barge-in, so the latency budget cannot be met."
  ],
  "checklist": [
   "The generative model map and the quality–diversity–speed trilemma",
   "VAE: ELBO terms, reparameterization trick, why outputs blur, posterior collapse fixes",
   "VQ-VAE and why discrete image and audio tokens matter for multimodal LLMs",
   "GAN minimax game, mode collapse, WGAN and gradient penalty",
   "Pix2Pix versus CycleGAN and the cycle-consistency loss",
   "Diffusion forward process, noise-prediction training loss and sampling",
   "Linear versus cosine noise schedules and ways to sample in fewer steps",
   "Flow matching / rectified flow at a conceptual level",
   "Stable Diffusion's VAE, U-Net or DiT denoiser, text encoder and cross-attention",
   "Classifier-free guidance formula and the guidance-scale trade-off",
   "ControlNet, DreamBooth, LoRA and textual inversion",
   "ViT patches and CLIP's contrastive loss, zero-shot classification and limitations",
   "VLM designs: projector (LLaVA), Q-Former (BLIP-2), cross-attention (Flamingo), early fusion",
   "Whisper-style ASR, CTC, word error rate, TTS pipeline and codec-token TTS",
   "FID, Inception Score, CLIPScore and their limits"
  ]
 },
 {
  "t": "behavioral",
  "title": "Behavioral, Project Deep-Dives and the HR Round",
  "minutes": 35,
  "intro": "Many GenAI candidates clear the technical rounds and lose the offer in the behavioral, project deep-dive or HR conversation. These rounds decide your **level** (fresher, mid or senior), whether the team trusts you with ambiguity and stakeholders, and what you get paid.\n\nInterviewers are not looking for perfect stories. They want evidence: what *you* did, why, what happened, and what you learned, told clearly in two or three minutes. This lesson teaches the STAR structure and its variants, how to build a story bank, how to answer \"tell me about yourself\", how to survive a 45-minute drill into your own project, GenAI-specific behavioral themes, and how to handle notice period, salary and counter-offer questions without losing money or goodwill.",
  "sections": [
   {
    "h": "1. What these rounds actually measure",
    "md": "Behavioral questions test **past behaviour as a predictor of future behaviour**. Behind every question is a competency:\n\n- **Ownership**: did you drive the outcome or wait for instructions?\n- **Impact**: did your work change a metric that the business cares about?\n- **Judgment**: how did you choose between options under uncertainty?\n- **Communication**: can you explain technical trade-offs to non-technical people?\n- **Collaboration and conflict**: can you disagree without damage?\n- **Learning**: do you reflect and improve after failures?\n- **Leadership** (mid and senior): mentoring, setting direction, influencing without authority.\n\n**How the bar changes with experience**\n- **Fresher (0–1 year)**: college projects, internships, hackathons are fine. They look for curiosity, fundamentals, learning speed and honesty about what you did versus the team.\n- **1–3 years**: features you owned end to end, a bug or incident you handled, working with a senior.\n- **3–6 years**: ambiguous problems you scoped yourself, decisions with trade-offs, cross-team work, mentoring, measurable business impact, and things you *chose not to build*.\n- **6+ years**: setting technical direction, multi-team influence, hiring, risk and cost ownership.\n\nSome companies formalise this. Amazon's interviews are built around its **Leadership Principles** (Customer Obsession, Ownership, Dive Deep, Have Backbone; Disagree and Commit, and others), and a \"bar raiser\" interviewer from another team checks you would raise the average. Many product companies run a dedicated \"values\" or \"culture\" round; consulting and services firms weigh client handling and communication heavily.\n\n**What gets you rejected**: vague \"we\" stories with no personal action, no numbers, blaming others, stories with no conflict or difficulty, rambling past five minutes, and not knowing details of a project on your own resume.\n\nKey mindset: every answer is a small piece of evidence. Make the evidence specific, personal and measurable."
   },
   {
    "h": "2. STAR and its variants, with timing",
    "md": "**STAR** = Situation, Task, Action, Result.\n\n- **Situation** (2–3 sentences): context. Team, product, scale, the problem.\n- **Task** (1–2 sentences): what *you* were responsible for, and why it was hard.\n- **Action** (most of the time): what *you* did, step by step, including decisions and why you chose them over alternatives.\n- **Result**: quantified outcome, plus what you learned or would do differently.\n\n**Time split for a 2–3 minute answer**: Situation + Task about 20%, Action about 60%, Result and reflection about 20%. The most common failure is spending a minute and a half on context and twenty seconds on actions.\n\n**Variants**: STAR-L (add Learning), CARL (Context, Action, Result, Learning), SOAR (Situation, Obstacle, Action, Result: useful when the obstacle is the interesting part). They are the same idea; use whichever helps you remember to include a lesson.\n\n**Rules that make STAR work**\n1. Say **\"I\"** for your actions and \"we\" only for team results. Interviewers will ask \"what did *you* do?\" if you do not.\n2. **Quantify**: latency 4.2 s → 1.6 s, cost per 1,000 queries down 38%, hallucination rate on the eval set from 11% to 3%, 120 support agents onboarded. If you do not have exact numbers, give honest approximate ones and say so.\n3. Name the **alternatives** you rejected and why. This is what separates mid-level answers from junior ones.\n4. Include a **difficulty**: a constraint, a disagreement, a mistake. Stories where everything went smoothly carry no evidence.\n5. End with **reflection**: \"What I'd do differently is set up the eval set before building, not after.\"\n\n**Worked example: \"Tell me about a time an LLM app hallucinated in production.\"**\n- S: \"Our internal HR policy assistant served about 3,000 employees. Two weeks after launch, a user reported it cited a leave policy that didn't exist.\"\n- T: \"I owned the RAG pipeline, so I led the investigation and the fix.\"\n- A: \"I pulled traces for similar questions and found retrieval returned an outdated policy chunk and the prompt let the model fill gaps. I built a 150-question eval set from real queries, added a citation requirement and an 'I don't know' path when retrieval scores were low, re-chunked policies by section headings and added document-version metadata so old policies were filtered out. I also added a groundedness check on outputs.\"\n- R: \"Unsupported answers on the eval set dropped from about 12% to 2%, the escalation path got used for the rest, and we made the eval set a release gate. Learning: ship the eval harness with the first version.\""
   },
   {
    "h": "3. Build a story bank before the interview",
    "md": "You cannot improvise good stories under pressure. Prepare **8–10 stories** and map each to several themes, so one story can answer many questions.\n\n**Themes that come up again and again**\n1. A project you are proudest of (impact).\n2. A failure or mistake.\n3. Conflict or disagreement with a colleague or manager.\n4. Pushing back on a stakeholder or client (\"they wanted an AI chatbot for everything\").\n5. A tight deadline or competing priorities.\n6. Ambiguity: an unclear problem you had to scope.\n7. Learning something new fast (a new framework, a domain).\n8. Leading or mentoring someone.\n9. An incident or production issue (hallucination, outage, data leak, cost spike).\n10. Explaining something technical to a non-technical audience.\n11. Going beyond your role.\n12. An ethical concern or a decision to delay a launch.\n\n**How to build the bank**\n- List your last 2–3 years of work: projects, incidents, launches, migrations, conflicts.\n- For each, write a 5-line STAR summary with numbers.\n- Make a grid: stories as rows, themes as columns; tick which theme each story can serve. Aim for every theme to have at least two stories, so you do not reuse one story three times with the same interviewer panel.\n- Rehearse out loud and time yourself. Two to three minutes per story; have a 30-second version too.\n\n**GenAI-specific stories worth having**, because interviewers in this field ask for them directly:\n- Taking a proof of concept to production (what changed: evals, latency, cost, guardrails, monitoring).\n- A hallucination or quality incident and how you measured the fix.\n- A cost overrun and how you cut it (model routing, caching, prompt trimming, batching).\n- Choosing RAG versus fine-tuning, or open versus closed models, with the reasoning.\n- A non-GenAI project (classic ML, backend, data pipeline) that shows fundamentals. \"Walk me through a project that doesn't use GenAI\" is a real question that tests whether you can solve problems without an LLM hammer.\n- How you use AI tools in daily work, and a time you disagreed with how AI-generated code was used (code review, testing, ownership).\n\n**Freshers**: use academic projects, internships, competitions, open-source contributions, and team assignments. Same structure, smaller scale. Honesty about scope is valued more than inflated claims."
   },
   {
    "h": "4. Tell me about yourself",
    "md": "This is usually the first question, and it frames the entire interview. Treat it as a 60–90 second pitch, not your life story and not a resume reading.\n\n**Present → Past → Future formula**\n1. **Present** (who you are now): role, domain, what you work on, one headline achievement.\n2. **Past** (how you got here): two or three relevant steps, each with a skill or result that matters for *this* job.\n3. **Future** (why this role): what you want to do next and why this company or team fits. Keep it about growth and the work, not about escaping your current employer.\n\n**Example for a GenAI engineer with about two years of experience**\n\n\"I'm a Generative AI engineer working on enterprise RAG and agent systems. For the last two years I've built LLM applications end to end: ingestion and chunking pipelines, retrieval with hybrid search and reranking, evaluation harnesses, and FastAPI services deployed on the cloud. One recent example is a document assistant where I reduced unsupported answers on our eval set from roughly 12% to 2% by adding reranking and a groundedness check.\n\nBefore that I worked on Python backend and classic ML projects, which is where I picked up the habits that matter in production: testing, monitoring, and measuring before optimising.\n\nI'm now looking for a role where I can own GenAI systems at larger scale, especially agentic workflows and evaluation, and your team's work on [their product area] is exactly that.\"\n\nReplace the numbers with your own real ones. Never invent metrics; interviewers will drill into them.\n\n**Tailor it**\n- Product company: emphasise scale, metrics and ownership.\n- Consulting or services: emphasise client delivery, variety of domains, communication.\n- Research-leaning role: emphasise experiments, papers read or written, rigour.\n\n**Do not**: start with your school grades (unless you are a fresher, and even then, briefly), list every technology, include personal details unrelated to the job, or go past two minutes. End with a hook the interviewer will want to ask about, such as your strongest project. You are choosing the next question."
   },
   {
    "h": "5. Project deep-dives: structure and survival",
    "md": "In a deep-dive, an interviewer spends 20–45 minutes on one project from your resume. They go deeper and deeper until they find the edge of your knowledge. Prepare **two projects** in full depth.\n\n**Structure to present (about 5 minutes before questions)**\n1. **Problem and business context**: who uses it, what pain it solves, why it mattered (cost, revenue, time saved).\n2. **Constraints**: data size, latency target, budget, privacy, team size, deadline.\n3. **Architecture**: draw it. Boxes for ingestion, storage, retrieval, model, orchestration, guardrails, serving, monitoring. Show data flow left to right.\n4. **Key decisions and alternatives**: chunking strategy, embedding model, vector DB, RAG versus fine-tuning, model choice, framework or not. For each, one sentence on why and what you rejected.\n5. **Evaluation**: offline metrics (retrieval recall@k, faithfulness, answer correctness, precision and recall for classifiers, latency, cost), how the eval set was built, online metrics (thumbs-down rate, escalation rate, task completion).\n6. **Results**: numbers, adoption, business outcome.\n7. **What you would do differently**: shows maturity.\n\n**Know your numbers**: dataset size, number of documents and chunks, chunk size and overlap, embedding dimension, top-k, latency (p50 and p95), tokens per request, cost per request or per month, eval set size, scores before and after, number of users. If you cannot remember, say an honest approximation.\n\n**Expect these follow-ups**\n- \"Why that and not X?\" (why pgvector and not Pinecone, why not fine-tune)\n- \"What was the hardest bug?\"\n- \"How did you know it worked?\" (precision, recall, confusion matrix for your classifier; faithfulness for RAG)\n- \"What happens at 10× the traffic or data?\"\n- \"What would break first?\"\n- \"What was *your* part versus the team's?\"\n\n**When you hit the edge of your knowledge**: say what you know, what you don't, and how you would find out. \"I didn't own the Kubernetes setup, but my understanding is… and I'd confirm with…\" Bluffing is detected quickly and costs more than an honest gap.\n\n**Confidential work**: describe the problem and architecture generically (\"a large insurance client\", \"a few hundred thousand documents\") without names or secrets. Saying \"I can't share the client name, but the setup was…\" is professional."
   },
   {
    "h": "6. GenAI-specific behavioral and judgment questions",
    "md": "GenAI interviews add scenario questions that mix behaviour and judgment. Prepare a principle-based answer for each.\n\n**\"A stakeholder wants GenAI everywhere. How do you push back?\"**\nStart from the problem, not the technology: what decision or task are we improving, how will we measure it, and is an LLM the simplest tool? Propose a small, measurable pilot with success criteria and a cost estimate. Pushing back with data (\"a rules engine handles 80% of these cases at near-zero cost; let's use the LLM for the long tail\") is persuasive; refusing is not.\n\n**\"What would make you delay a launch under executive pressure?\"**\nSafety or privacy issues (data leakage, harmful outputs in a sensitive domain), failing agreed quality gates on the eval set, legal or compliance blockers, no way to monitor or roll back. Explain how you would communicate it: the risk in business terms, options (limited beta, human review, reduced scope), and a date for re-evaluation.\n\n**\"A customer says the AI bot feels dumb. What do you change first?\"**\nDo not guess. Pull conversation logs, categorise failures (retrieval misses, wrong tone, refusals, not understanding follow-ups, slow responses), measure each bucket, fix the biggest. Often it is retrieval or missing context from chat history, not the model.\n\n**\"Tell me about a cost overrun.\"**\nShow the measurement first (cost per request by feature, token breakdown), then levers: smaller model for simple queries (routing), prompt trimming, caching, batching, limiting retries, and capping output length, plus the result.\n\n**\"PoC to production: what changed?\"**\nEvaluation sets and quality gates, latency and cost budgets, error handling and retries, guardrails, authentication and data access control, observability, and a feedback loop. The demo is 20% of the work.\n\n**\"How do you use AI tools in your daily work?\"** Be specific and responsible: coding assistants for scaffolding and tests, always reviewing and testing generated code, never pasting confidential data into unapproved tools, and owning the result. \"Some teams want you to code without AI; how comfortable are you?\" Say you can, and show it in the coding round.\n\n**Ethics and AI safety concerns**: name real concerns calmly (hallucination in high-stakes domains, privacy, bias, over-reliance) and what you did about them.\n\n**Defining success metrics for an AI feature**: a business outcome metric (resolution rate, time saved), quality metrics (faithfulness, task success), guardrail metrics (latency, cost, safety incidents), and adoption metrics (active users, retention)."
   },
   {
    "h": "7. Failure, conflict and weakness questions",
    "md": "These are the questions candidates fear most, and they are the easiest to prepare.\n\n**\"Tell me about a time you failed.\"**\n- Choose a **real** failure with real consequences, but not a catastrophic one or one that shows a character flaw (dishonesty, carelessness with data).\n- Own it: \"I underestimated…\", not \"the team…\".\n- Spend most of the time on what you did to recover and what you changed afterwards (a process, a check, a habit).\n- Good GenAI examples: shipping without an eval set and discovering regressions late; underestimating PDF parsing complexity; picking a model on benchmark scores that failed on domain data.\n\n**\"Tell me about a conflict with a colleague or manager.\"**\n- Describe the disagreement neutrally, without villains.\n- Show how you understood their goal (\"they cared about the launch date; I cared about the hallucination rate\").\n- Show how you resolved it with data or a compromise (a time-boxed experiment, a limited launch).\n- If you lost the argument, show you **disagreed and committed** and supported the decision professionally.\n\n**\"Tell me about a time you pushed back on a stakeholder or client.\"** Same structure: their goal, your concern in their terms, options you proposed, outcome, relationship afterwards.\n\n**\"Tell me about a time you missed (or were about to miss) a deadline.\"** Early communication is the key behaviour. Show when you noticed, who you told, what options you gave (cut scope, add help, move date), and what you changed in estimation.\n\n**\"What is your greatest weakness?\"**\nPick a real, non-fatal weakness relevant to growth, and show active work on it. For example: \"I used to go deep on technical problems and update stakeholders late. I now send a short written update twice a week and flag risks the day I see them.\" Avoid fake weaknesses (\"I'm a perfectionist\") and core-skill gaps for the role.\n\n**\"Tell me about a time you built something you thought was a bad idea\"** tests integrity and professionalism: show that you raised concerns through the right channels with evidence, committed once a decision was made, and escalated only for ethical or legal issues.\n\n**Red flags to avoid in all of these**: badmouthing a current or previous employer, sharing confidential details, blaming individuals, and stories with no learning."
   },
   {
    "h": "8. The HR round: notice period, salary, offers",
    "md": "The HR round is a negotiation as much as an interview. Prepare as seriously as for the technical rounds.\n\n**\"Why do you want to leave your current job?\"**\nFrame it as moving **toward** something: bigger scope, a specific technical area (agents, evaluation, scale), product ownership, learning. Never criticise your employer or manager. Keep it to two or three sentences.\n\n**\"What is your notice period? Can you join earlier?\"**\nKnow your contract exactly. Notice norms vary a lot by country: in India 60–90 days is common in IT services and many product companies, and some employers allow a **buyout** (paying for the unserved period, sometimes reimbursed by the new employer) or early release on manager approval. In the US at-will employment usually means about two weeks' notice by convention; much of Europe has contractual or statutory notice of one to three months. Answer honestly: \"My notice is 90 days. I've checked, and early release is possible after handover; realistically I could join in 45–60 days.\" Do not promise a date you cannot keep.\n\n**\"What are your salary expectations?\"**\n1. **Research first**: market ranges for the role, level and city from salary sites, recruiters, peers, and the job posting if it lists a range (several jurisdictions require posted ranges).\n2. If you can, let them share the band first: \"I'd like to understand the full scope and the band for this role; I'm confident we can find a number that works.\"\n3. If pressed, give a **range** based on market data, with your target near the bottom of it, and anchor on the value you bring, not on your current salary.\n4. Understand the structure: in India **CTC** (cost to company) includes fixed pay, variable bonus, employer provident fund contribution, insurance and sometimes one-time items, so in-hand pay is lower than CTC divided by twelve. Elsewhere, compare base, bonus, equity (RSUs or options, vesting schedule, cliff), sign-on bonus, benefits and remote policy.\n5. Negotiate politely and with reasons: a competing offer, scope of the role, a market data point. Ask about the components that are flexible (joining bonus to cover a buyout, earlier review cycle).\n\n**\"You have another offer or a counter-offer. How do you handle it?\"**\nBe honest that you have other processes without inventing offers. Say what matters to you beyond money. On counter-offers from your current employer, think about why you started looking; if the reasons were not only salary, a counter-offer rarely fixes them.\n\n**Other HR questions**: relocation, shifts, background verification (be truthful about dates and titles), employment gaps (state the reason briefly), and \"where do you see yourself in five years?\" (growth in scope aligned with the company's direction)."
   },
   {
    "h": "9. Questions to ask, and closing strong",
    "md": "\"Do you have any questions for us?\" is part of the evaluation. \"No\" signals low interest. Prepare 3–5 questions and pick based on who is interviewing.\n\n**For engineers and hiring managers**\n- \"What does the GenAI stack look like today: which models, how do you evaluate, what's in production versus pilot?\"\n- \"What is the biggest technical challenge the team faces in the next six months?\"\n- \"How do you decide between building in-house and using a vendor or managed service?\"\n- \"What would success look like for this role after 90 days and after a year?\"\n- \"How do you measure quality and handle incidents for LLM features?\"\n\n**For leadership**\n- \"How is GenAI tied to the company's strategy, and how is the team's impact measured?\"\n- \"How do product, legal and engineering work together on AI risk?\"\n\n**For HR**\n- \"What does the onboarding look like?\" \"How do performance reviews and promotions work?\" \"What is the learning budget?\"\n\n**Avoid** asking questions answered on the company's homepage, or leading with leave and perks in a technical round.\n\n**Closing well**\n- Summarise your fit in one or two sentences: \"From what you described, the challenge is moving pilots to reliable production; that's exactly what I've done with our document assistant.\"\n- Ask about next steps and timeline.\n- If you stumbled on a question, you can briefly add a better answer at the end: \"On the earlier question about KV cache size, I'd like to correct my estimate…\". It shows self-awareness.\n\n**After the interview**: write down every question you were asked and how you answered, while it is fresh. Update your story bank. A short thank-you note to the recruiter is a nice touch in many regions but rarely decisive.\n\n**Remote and video interview hygiene**: stable internet, a quiet room, camera at eye level, a whiteboard tool ready for diagrams, the job description and your resume open, and water nearby. Look at the camera when making key points."
   }
  ],
  "diagram": {
   "title": "Answering a behavioral question with STAR",
   "nodes": [
    {
     "id": "q",
     "label": "Interviewer question",
     "lane": "user"
    },
    {
     "id": "map",
     "label": "Spot the competency",
     "lane": "app"
    },
    {
     "id": "bank",
     "label": "Pick story from bank",
     "lane": "data"
    },
    {
     "id": "st",
     "label": "Situation + Task (20%)",
     "lane": "app"
    },
    {
     "id": "a",
     "label": "Actions with 'I' (60%)",
     "lane": "app"
    },
    {
     "id": "alt",
     "label": "Alternatives rejected",
     "lane": "ai"
    },
    {
     "id": "r",
     "label": "Result with numbers",
     "lane": "app"
    },
    {
     "id": "l",
     "label": "Learning / redo",
     "lane": "ops"
    },
    {
     "id": "f",
     "label": "Follow-up drill-down",
     "lane": "user"
    }
   ],
   "edges": [
    {
     "from": "q",
     "to": "map"
    },
    {
     "from": "map",
     "to": "bank",
     "label": "theme"
    },
    {
     "from": "bank",
     "to": "st"
    },
    {
     "from": "st",
     "to": "a"
    },
    {
     "from": "a",
     "to": "alt",
     "label": "why this way"
    },
    {
     "from": "alt",
     "to": "r"
    },
    {
     "from": "a",
     "to": "r"
    },
    {
     "from": "r",
     "to": "l"
    },
    {
     "from": "l",
     "to": "f",
     "label": "invites depth"
    }
   ]
  },
  "approach": [
   "Pause for two seconds and identify the competency behind the question (ownership, conflict, failure, judgment) before choosing a story.",
   "Pick a story from your prepared bank that fits that competency and your target level; for 3–6 years, choose stories with ambiguity, trade-offs and cross-team work.",
   "Tell it with STAR: context in about 20% of the time, actions in about 60% using 'I', results with numbers, then one sentence of learning.",
   "Name the alternatives you considered and why you rejected them; this is where seniority shows.",
   "Stop at two to three minutes and let the interviewer steer; offer depth ('I can go deeper into the evaluation setup if useful').",
   "For project deep-dives, present problem, constraints, architecture drawing, decisions, evaluation, results and lessons, and know every number on your resume.",
   "For HR questions, research market ranges and your notice terms beforehand, answer honestly, frame reasons for leaving positively, and negotiate with data rather than emotion.",
   "End every round with two or three thoughtful questions and a one-line summary of your fit."
  ],
  "mistakes": [
   "Telling 'we' stories where your personal contribution is unclear.",
   "Spending most of the answer on background and almost none on actions and results.",
   "Giving no numbers, or inventing numbers you cannot defend under follow-up.",
   "Choosing failure stories with no real failure, or weaknesses like 'I'm a perfectionist'.",
   "Criticising a current employer, manager or teammate, or revealing confidential client details.",
   "Not knowing the details of a project listed on your own resume, or bluffing when you reach the edge of your knowledge.",
   "Naming a single salary number based on your current pay without researching the market or understanding the offer structure.",
   "Promising a joining date that your notice period does not allow."
  ],
  "checklist": [
   "The competencies behavioral rounds measure and how the bar changes by experience level",
   "STAR, STAR-L and CARL, with the 20/60/20 time split",
   "A story bank of 8–10 stories mapped to at least ten common themes",
   "A 60–90 second 'tell me about yourself' using Present → Past → Future",
   "Two projects prepared for a full deep-dive, with an architecture you can draw",
   "Every number on your resume: data sizes, latency, cost, eval scores, users",
   "A hallucination or quality incident story with before-and-after metrics",
   "A PoC-to-production story and a cost-reduction story",
   "A real failure story and a real weakness with what you are doing about it",
   "A conflict or pushback story that ends with disagree-and-commit or a data-driven resolution",
   "Your notice period, buyout or early-release options and a realistic joining date",
   "Market salary ranges for your role, level and city, and how CTC or total compensation is structured",
   "How to answer 'why are you leaving' positively",
   "Three to five questions to ask each type of interviewer"
  ]
 },
 {
  "t": "coding",
  "title": "Hands-on Coding Rounds for ML/LLM Engineers",
  "minutes": 40,
  "intro": "GenAI coding rounds come in four flavours: classic data-structures-and-algorithms problems, **ML from scratch** in NumPy or PyTorch (attention, softmax, LayerNorm, logistic regression), **LLM building blocks** (sampling, KV cache, chunkers, BM25, retrieval metrics, rate limiters, retry logic), and practical app tasks (a minimal RAG pipeline, a streaming FastAPI endpoint).\n\nInterviewers grade more than the final code. They watch how you clarify the problem, choose an approach, explain complexity, handle edge cases, test, and talk while you work. This lesson teaches a repeatable 45-minute plan, the exact way to think aloud, and the dozen implementations that appear again and again, each with short, correct reference code you should be able to rewrite from memory.",
  "sections": [
   {
    "h": "1. The shape of the round and a 45-minute plan",
    "md": "**Know which round you are in**\n- **DSA round**: LeetCode-style problems, usually easy-medium to medium (hash maps, sliding window, heaps, graphs, DP). Graded on correctness, complexity and clarity.\n- **ML-from-scratch round**: implement a model piece in NumPy or PyTorch: attention, softmax and cross-entropy, LayerNorm, k-means, logistic regression with gradient descent. Graded on shapes, numerical stability and understanding.\n- **LLM-systems round**: sampling, KV cache, a chunker, BM25, recall@k, a token-bucket limiter, a batching queue, an agent loop with a step limit. Graded on correctness plus production sense.\n- **Practical or take-home**: build a small RAG service or debug an existing repo. Graded on structure, tests, and README-level communication.\n\n**A plan for 45 minutes**\n1. **Clarify (3–5 min)**: restate the problem, ask about input sizes, types, edge cases (empty input, duplicates, unicode, ties), and what to return. Write one or two examples, including an edge case.\n2. **Approach (5 min)**: say the brute force and its complexity first, then the better idea. Get a nod before coding. If the interviewer pushes another direction, follow it.\n3. **Code (20–25 min)**: write clean code with good names; small helper functions; no premature micro-optimisation.\n4. **Test (5–8 min)**: walk through your example line by line, then the edge cases. Fix bugs calmly, out loud.\n5. **Wrap up (2–3 min)**: time and space complexity, what you would change for production (streaming, batching, thread safety, GPU), and follow-up extensions.\n\n**Signals that move you from \"hire\" to \"strong hire\"**: you spot edge cases before being asked, you state invariants, you test without being prompted, and you discuss trade-offs (memory versus speed, exact versus approximate).\n\n**Practise the right things**: re-implement the components in this lesson without notes until they take under 10 minutes each; do 60–100 well-chosen DSA problems grouped by pattern rather than 400 random ones; and practise in a plain editor without autocomplete, because many interviews use one."
   },
   {
    "h": "2. How to talk while coding",
    "md": "Silence is the most common reason good coders get weak feedback. The interviewer cannot grade thinking they cannot hear. Use a narration rhythm: **intent → code → check**.\n\n**Phrases that work**\n- Clarifying: \"Can I assume the input fits in memory?\" \"Should ties be broken by index?\" \"Is the logits array 1-D for a single position, or batched?\"\n- Approach: \"The brute force compares every pair, O(n²). Since we only need membership, a hash set gets us to O(n).\"\n- Writing: \"I'll write the helper for the stable softmax first, because both functions need it.\" \"This loop maintains the invariant that the window has no repeated characters.\"\n- Shapes (for ML code): \"q is (heads, T, head_dim); after transposing k, scores are (heads, T, T).\" Say shapes aloud after every matrix operation; it catches most bugs.\n- Checking: \"Let me trace the example: left = 0, right = 2, the set is {a, b}…\"\n- When stuck: \"I'm not sure about the boundary here. Let me try the smallest case, n = 1.\" Asking for a hint after a few minutes is fine and much better than freezing.\n- Trade-offs: \"This keeps everything in memory. For a 100-million-row file I'd switch to external sorting: sort chunks, write them out, then k-way merge with a heap.\"\n\n**Habits**\n- Write the function signature and a docstring with input and output shapes first.\n- Use asserts for assumptions (`assert overlap < size`).\n- Keep functions short; name variables after what they mean (`window_start`, not `i2`).\n- If you make a mistake, say so and fix it. Recovering well is a positive signal.\n\n**When using an AI assistant is allowed**, interviewers watch whether you read and verify what it writes. Say what you asked for, review the output line by line, run tests, and explain the code as if you wrote it. When it is not allowed, do not reach for it.\n\n**At the end** summarise: \"Time O(n log k) because each of n items costs a heap operation on a heap of size k; space O(k). Edge cases handled: empty list and k larger than n.\""
   },
   {
    "h": "3. Attention from scratch (with causal mask and multiple heads)",
    "md": "The single most-asked ML implementation. Know the formula: Attention(Q, K, V) = softmax(QKᵀ / √d_k + mask) · V.\n\n```python\nimport numpy as np\n\ndef softmax(x, axis=-1):\n    x = x - x.max(axis=axis, keepdims=True)    # numerical stability\n    e = np.exp(x)\n    return e / e.sum(axis=axis, keepdims=True)\n\ndef causal_mha(x, Wq, Wk, Wv, Wo, n_heads):\n    # x: (T, d); each W: (d, d); returns (T, d)\n    T, d = x.shape\n    hd = d // n_heads\n    def split(m):                               # (T, d) -> (h, T, hd)\n        return m.reshape(T, n_heads, hd).transpose(1, 0, 2)\n    q, k, v = split(x @ Wq), split(x @ Wk), split(x @ Wv)\n    scores = q @ k.transpose(0, 2, 1) / np.sqrt(hd)       # (h, T, T)\n    future = np.triu(np.ones((T, T), dtype=bool), k=1)   # True above diagonal\n    scores = np.where(future, -np.inf, scores)\n    out = softmax(scores) @ v                             # (h, T, hd)\n    out = out.transpose(1, 0, 2).reshape(T, d)            # merge heads\n    return out @ Wo\n```\n\n**What to say while writing it**\n- Why divide by √d_k: dot products of random vectors grow with dimension; large scores saturate softmax and kill gradients.\n- Why −inf in the mask: after exp it becomes exactly 0, so future tokens get zero weight. The diagonal stays unmasked, so every row has at least one finite value and no NaNs appear.\n- Why subtract the max in softmax: avoids overflow in exp without changing the result.\n- Complexity: O(T²·d) time and O(T²) memory per head for the score matrix, which is why FlashAttention computes it in tiles without materialising the full matrix.\n\n**Follow-ups to be ready for**\n- **Batching**: add a leading batch dimension; use `np.swapaxes(k, -1, -2)`.\n- **Padding mask**: also mask key positions that are padding.\n- **Grouped-query attention (GQA)**: use fewer key/value heads (n_kv) than query heads; each group of n_heads / n_kv query heads shares one K/V head. In code, project K and V to n_kv heads, then `k = np.repeat(k, n_heads // n_kv, axis=0)` before the score computation. Multi-query attention is the extreme n_kv = 1. Benefit: a much smaller KV cache.\n- **Sliding-window mask**: token i may attend to j only if i − W < j ≤ i; build it with `j <= i` and `j > i - W` using broadcasted index arrays.\n- **Cross-attention**: queries from one sequence, keys and values from another; no causal mask."
   },
   {
    "h": "4. Sampling: greedy, temperature, top-k and top-p",
    "md": "Decoding turns logits into the next token. Implement all strategies in one function.\n\n```python\nimport numpy as np\n\ndef sample_next(logits, temperature=1.0, top_k=None, top_p=None, rng=None):\n    rng = rng or np.random.default_rng()\n    if temperature == 0:                        # greedy\n        return int(np.argmax(logits))\n    z = logits.astype(np.float64) / temperature\n    if top_k is not None and top_k < len(z):\n        kth = np.partition(z, -top_k)[-top_k]   # k-th largest value\n        z = np.where(z < kth, -np.inf, z)\n    p = np.exp(z - z.max())\n    p /= p.sum()\n    if top_p is not None and top_p < 1.0:\n        order = np.argsort(-p)\n        sorted_p = p[order]\n        before = np.cumsum(sorted_p) - sorted_p   # mass before each token\n        keep = order[before < top_p]              # always keeps the top token\n        mask = np.zeros_like(p, dtype=bool)\n        mask[keep] = True\n        p = np.where(mask, p, 0.0)\n        p /= p.sum()\n    return int(rng.choice(len(p), p=p))\n```\n\n**Explain each knob**\n- **Temperature** divides logits: below 1 sharpens the distribution (more deterministic), above 1 flattens it (more diverse, more errors). Zero means greedy.\n- **Top-k** keeps the k most likely tokens. Simple, but a fixed k is too many when the model is confident and too few when it is not. (Ties at the k-th value may keep slightly more than k tokens; mention it.)\n- **Top-p (nucleus)** keeps the **smallest set of tokens whose cumulative probability reaches p**, so the candidate set adapts to the model's confidence. The `before < top_p` trick is a clean way to include the token that crosses the threshold.\n- Order commonly used: temperature, then top-k, then top-p, then renormalise and sample. Libraries differ slightly; say so.\n\n**Other strategies to mention**\n- **Beam search** keeps the B best partial sequences by total log-probability; good for translation and short constrained outputs, poor for open-ended chat (bland, repetitive).\n- **Repetition and frequency penalties** lower logits of tokens already generated.\n- **Min-p** keeps tokens whose probability is at least a fraction of the top token's probability.\n- **Structured or constrained decoding** masks tokens that would break a JSON schema or grammar.\n\n**Testing it**: with temperature 0 you must always get the argmax; with top_k = 1 likewise; with top_p very small only the top token survives; sampling many times from a fixed distribution should match the probabilities roughly (use a seeded generator)."
   },
   {
    "h": "5. KV cache, paged KV and the generation loop",
    "md": "During decoding, each new token needs attention over all previous tokens' keys and values. Recomputing them every step is wasteful; the **KV cache** stores them per layer.\n\n```python\nimport numpy as np\n\nclass KVCache:\n    # Preallocated cache; per layer: (n_kv_heads, max_len, head_dim)\n    def __init__(self, n_layers, n_kv_heads, max_len, head_dim):\n        shape = (n_layers, n_kv_heads, max_len, head_dim)\n        self.k = np.zeros(shape, dtype=np.float32)\n        self.v = np.zeros(shape, dtype=np.float32)\n        self.length = 0\n\n    def append(self, layer, k_new, v_new):      # k_new: (h, t_new, hd)\n        t = k_new.shape[1]\n        end = self.length + t\n        if end > self.k.shape[2]:\n            raise ValueError(\"cache full\")\n        self.k[layer, :, self.length:end] = k_new\n        self.v[layer, :, self.length:end] = v_new\n        return self.k[layer, :, :end], self.v[layer, :, :end]\n\n    def advance(self, t):                       # call once per step, after all layers\n        self.length += t\n```\n\nTalking points: preallocate instead of concatenating (concatenation copies the whole cache every step, making decoding quadratic in copying); the first call is the **prefill** with the whole prompt, then each **decode** step adds one token; the new token's query attends to all cached keys, so no causal mask is needed for a single query.\n\n**Memory formula**: bytes per token = 2 (K and V) × layers × KV heads × head_dim × bytes per value. For a model with 80 layers, 8 KV heads, head_dim 128 in FP16: 2 × 80 × 8 × 128 × 2 = 327,680 bytes, about 320 KB per token, so a 32k-token sequence needs about 10 GB.\n\n**Paged KV cache** (the idea behind vLLM's PagedAttention): split the cache into fixed-size **blocks** (say 16 tokens). Each sequence has a **page table** mapping logical block numbers to physical blocks in a shared pool. Token position t lives in physical block `table[t // B]` at offset `t % B`. Benefits: no large contiguous reservation per request, almost no fragmentation, and sequences can share prefix blocks (copy-on-write for beam search or shared system prompts). Implementation pieces: a free-list allocator, `append_token` that allocates a new block when the last one is full, and `free(seq)` that returns blocks.\n\n**The generation loop**\n\n```python\ndef generate(model, tok, prompt, max_new=256, stop=(), **sampling):\n    ids = tok.encode(prompt)\n    logits, cache = model.prefill(ids)\n    text = \"\"\n    for _ in range(max_new):\n        nxt = sample_next(logits, **sampling)\n        if nxt == tok.eos_id:\n            break\n        piece = tok.decode([nxt])\n        text += piece\n        yield piece                                   # stream to the client\n        if any(text.endswith(s) for s in stop):\n            break\n        logits, cache = model.decode_step(nxt, cache)\n```\n\nMention: a stop sequence can span several tokens, so in production you hold back streamed text that could be the start of a stop string; decoding token by token can split multi-byte characters, so detokenise incrementally."
   },
   {
    "h": "6. Chunkers and vector top-k",
    "md": "RAG coding tasks almost always start with splitting text and searching vectors.\n\n**Fixed-size token window with overlap**\n\n```python\ndef chunk_tokens(tokens, size=512, overlap=64):\n    assert 0 <= overlap < size, \"overlap must be smaller than size\"\n    if not tokens:\n        return []\n    step = size - overlap\n    return [tokens[s:s + size]\n            for s in range(0, max(len(tokens) - overlap, 1), step)]\n```\n\nCheck it aloud: 1,000 tokens, size 512, overlap 64 → starts 0, 448, 896 → chunks of 512, 512 and 104 tokens. The `len - overlap` bound avoids a final chunk made only of overlap.\n\n**Recursive splitter** (split on the most meaningful separator that keeps pieces under the limit, fall back to finer separators):\n\n```python\ndef split_recursive(text, max_len, seps=(\"\\n\\n\", \"\\n\", \". \", \" \")):\n    if len(text) <= max_len:\n        return [text]\n    if not seps:                                  # last resort: hard cut\n        return [text[i:i + max_len] for i in range(0, len(text), max_len)]\n    sep, rest = seps[0], seps[1:]\n    out, cur = [], \"\"\n    for part in text.split(sep):\n        cand = part if not cur else cur + sep + part\n        if cur and len(cand) > max_len:\n            out.append(cur)\n            cur = part\n        else:\n            cur = cand\n    out.append(cur)\n    return [c for piece in out for c in split_recursive(piece, max_len, rest)]\n```\n\nWhy it terminates: each recursion uses a shorter separator list. This compact version drops the separator at chunk boundaries; production splitters keep it. Discuss: measure length in tokens, not characters, for real use; keep metadata (document ID, page, heading path) with each chunk; for structured documents split by headings or sections first.\n\n**Cosine top-k with NumPy**\n\n```python\ndef top_k_cosine(query, matrix, k=5):\n    q = query / np.linalg.norm(query)\n    m = matrix / np.linalg.norm(matrix, axis=1, keepdims=True)\n    scores = m @ q\n    k = min(k, len(scores))\n    idx = np.argpartition(-scores, k - 1)[:k]     # O(n), unordered\n    return idx[np.argsort(-scores[idx])]          # sort only the k winners\n```\n\nSay: normalise once at index time in real systems so search is a plain dot product; `argpartition` is O(n) versus O(n log n) for a full sort; beyond a few million vectors, switch to an approximate index (HNSW, IVF) in FAISS or a vector DB. Guard against zero vectors (division by zero)."
   },
   {
    "h": "7. BM25 and retrieval metrics",
    "md": "**BM25** is the keyword-scoring baseline every RAG engineer should be able to write. For a query Q and document D:\n\nscore(D, Q) = Σ over terms q of IDF(q) · f(q, D) · (k₁ + 1) / ( f(q, D) + k₁ · (1 − b + b · |D| / avgdl) )\n\nwith IDF(q) = ln( (N − n(q) + 0.5) / (n(q) + 0.5) + 1 ). Here f is term frequency in D, |D| the document length, avgdl the average length, N the number of documents, n(q) the number of documents containing q. Typical k₁ between 1.2 and 2.0 (term-frequency saturation) and b = 0.75 (length normalisation).\n\n```python\nimport math\nfrom collections import Counter\n\nclass BM25:\n    def __init__(self, docs, k1=1.5, b=0.75):\n        self.docs = [d.lower().split() for d in docs]\n        self.N = len(self.docs)\n        self.avgdl = sum(len(d) for d in self.docs) / self.N\n        self.tf = [Counter(d) for d in self.docs]\n        df = Counter(t for d in self.docs for t in set(d))\n        self.idf = {t: math.log((self.N - n + 0.5) / (n + 0.5) + 1) for t, n in df.items()}\n        self.k1, self.b = k1, b\n\n    def score(self, query, i):\n        tf, dl, s = self.tf[i], len(self.docs[i]), 0.0\n        norm = self.k1 * (1 - self.b + self.b * dl / self.avgdl)\n        for t in query.lower().split():\n            f = tf.get(t, 0)\n            if f:\n                s += self.idf[t] * f * (self.k1 + 1) / (f + norm)\n        return s\n```\n\n**Retrieval metrics** (asked constantly in RAG rounds):\n\n```python\ndef recall_at_k(ranked, relevant, k):\n    return len(set(ranked[:k]) & relevant) / len(relevant) if relevant else 0.0\n\ndef precision_at_k(ranked, relevant, k):\n    return len(set(ranked[:k]) & relevant) / k\n\ndef reciprocal_rank(ranked, relevant):\n    for rank, doc in enumerate(ranked, start=1):\n        if doc in relevant:\n            return 1.0 / rank\n    return 0.0          # MRR = mean of this over all queries\n\ndef ndcg_at_k(ranked, gains, k):          # gains: {doc: graded relevance}\n    dcg = sum(gains.get(d, 0) / math.log2(i + 2) for i, d in enumerate(ranked[:k]))\n    ideal = sorted(gains.values(), reverse=True)[:k]\n    idcg = sum(g / math.log2(i + 2) for i, g in enumerate(ideal))\n    return dcg / idcg if idcg else 0.0\n```\n\nExplain when to use each: **recall@k** for \"did the answer's evidence make it into the context window\", **MRR** when only the first relevant hit matters, **nDCG** for graded relevance and order, **hit rate@k** (any relevant in top k) as a simple dashboard metric. Combine BM25 and vector results with **reciprocal rank fusion**: score = Σ 1 / (k + rank), commonly k = 60."
   },
   {
    "h": "8. LLM-systems utilities: limiters, caches, batching, agent loops",
    "md": "These test production thinking. Write the simple correct version, then discuss concurrency and scale.\n\n**Token-bucket rate limiter with lazy refill**\n\n```python\nimport threading, time\n\nclass TokenBucket:\n    def __init__(self, rate_per_s, capacity):\n        self.rate, self.capacity = rate_per_s, capacity\n        self.tokens, self.last = float(capacity), time.monotonic()\n        self.lock = threading.Lock()\n\n    def allow(self, cost=1.0):\n        with self.lock:\n            now = time.monotonic()\n            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)\n            self.last = now\n            if self.tokens >= cost:\n                self.tokens -= cost\n                return True\n            return False\n```\n\nPoints: refill is computed on demand (no background thread); use `time.monotonic` not wall-clock; `cost` can be the request's token count to limit LLM tokens per minute; one bucket per user in a dict; across many servers, keep state in Redis with an atomic script.\n\n**LRU cache** for embeddings or responses:\n\n```python\nfrom collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.capacity, self.data = capacity, OrderedDict()\n    def get(self, key):\n        if key not in self.data:\n            return None\n        self.data.move_to_end(key)\n        return self.data[key]\n    def put(self, key, value):\n        self.data[key] = value\n        self.data.move_to_end(key)\n        if len(self.data) > self.capacity:\n            self.data.popitem(last=False)          # evict least recently used\n```\n\nBoth operations O(1). The interview version without OrderedDict uses a dict plus a doubly linked list.\n\n**Dynamic batching queue**: callers put (request, future) on a queue; a worker collects items until `max_batch` or `max_wait_ms` passes, runs one batched model call, and sets each future's result (or exception). Discuss the latency–throughput trade-off of the wait time, a bounded queue for back-pressure, and per-item error handling.\n\n**Agent tool-calling loop with a step limit**: loop up to `max_steps`; each step calls the LLM with the message history; if it returns tool calls, validate the tool name against an allow-list and the arguments against a schema, execute with a timeout, append results, and continue; stop on a final answer, on the step limit, on repeated identical tool calls (loop detection), or on a token or cost budget; always return a graceful message on limit. The retry-with-backoff decorator (see the Python lesson) and conversation memory with summarisation round out this group."
   },
   {
    "h": "9. DSA patterns that show up in AI engineering interviews",
    "md": "You do not need 500 problems. Learn the patterns and recognise them from the wording.\n\n- **Hash map / set** (\"find duplicates\", \"two numbers that sum to\", \"group anagrams\", \"first unique\"): O(n) time by trading memory. Duplicate files: group by size, then by hash of the first bytes, then by full hash.\n- **Two pointers** (\"sorted array\", \"palindrome\", \"remove in place\"): move from both ends or at two speeds.\n- **Sliding window** (\"longest substring without repeating characters\", \"minimum window substring\", \"max sum of k consecutive\"): expand the right edge, shrink the left while the window is invalid; keep counts in a dict. Minimum window substring tracks how many required characters are satisfied.\n- **Heap** (\"top k\", \"k closest points\", \"merge k sorted lists\", \"meeting rooms\"): a size-k heap gives O(n log k). Meeting Rooms III uses two heaps: free rooms by number, busy rooms by (end time, room). External sort of a 100-million-row file is chunk-sort plus a k-way heap merge.\n- **Intervals** (\"merge overlapping\", \"insert interval\"): sort by start, then sweep.\n- **Binary search** (\"sorted\", \"minimum capacity such that\", \"first position\"): also binary search on the answer.\n- **BFS / DFS** (\"grid\", \"connected components\", \"shortest path in unweighted graph\"). **Topological sort** for dependency ordering, such as executing an agent's task graph or a data pipeline DAG; detect cycles.\n- **Dijkstra** (weighted shortest path, non-negative weights) with a heap: O((V + E) log V). **A-star search** adds a heuristic estimate of remaining distance; with an admissible heuristic it stays optimal and explores fewer nodes.\n- **Dynamic programming** (\"number of ways\", \"minimum cost\", \"longest common\"): define the state, the transition, the base case. LCS is a 2-D table, which can be reduced to two rows for O(min(m, n)) space; edit distance is the same shape. LIS in O(n log n) keeps the smallest tail for each length and binary-searches it.\n- **Trie** (\"prefix\", \"autocomplete\", \"tokenizer vocabulary lookup\").\n- **Stack** (\"valid parentheses\", \"next greater element\", an editable text buffer with undo: keep an undo stack of inverse operations).\n- **Design problems** (\"LRU cache\", \"rate limiter\", \"serialize a list of strings\"): for serialization use length-prefix encoding (`\"5#hello\"`), which survives any characters, unlike a delimiter.\n\n**Recognition trick**: read the constraints. n up to 10⁵ means O(n log n) or better; n up to 20 allows exponential search; \"sorted\" hints at binary search or two pointers; \"k largest\" hints at a heap; \"all subsets\" hints at backtracking.\n\nAlways state the complexity and one alternative, even if you implement only one."
   },
   {
    "h": "10. More from-scratch classics and how to test your code",
    "md": "**Normalisation layers**\n\n```python\ndef layer_norm(x, gamma, beta, eps=1e-5):\n    mu = x.mean(axis=-1, keepdims=True)\n    var = x.var(axis=-1, keepdims=True)\n    return gamma * (x - mu) / np.sqrt(var + eps) + beta\n\ndef rms_norm(x, gamma, eps=1e-6):\n    return gamma * x / np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)\n```\n\nLayerNorm centres and scales each token's features; RMSNorm only rescales (cheaper, used in Llama-family models). Both normalise over the last axis, not the batch.\n\n**Sinusoidal positional encoding**: PE(pos, 2i) = sin(pos / 10000^(2i/d)) and PE(pos, 2i+1) = cos(pos / 10000^(2i/d)). Build `pos` as a column and the frequency term as a row, then fill even and odd columns with broadcasting.\n\n**Logistic regression with gradient descent**: initialise w and b to zero (fine here, unlike deep nets, because the loss is convex), loop: p = sigmoid(Xw + b), grad_w = Xᵀ(p − y) / n, grad_b = mean(p − y), update with a learning rate; clip the sigmoid input or use a stable formulation to avoid overflow; `predict` thresholds `predict_proba` at 0.5.\n\n**Other frequent asks**: k-means (assign, update, stop when assignments stop changing, handle empty clusters), INT8 per-channel weight quantisation (scale = max|w| / 127 per output row, q = round(w / scale) clipped to [−127, 127], dequantise and measure error), a data loader that shuffles with a seed per epoch, batches, and can resume from a saved (epoch, position) state.\n\n**Testing during the interview**\n1. The example from the prompt, traced by hand.\n2. Edge cases: empty input, one element, all equal, duplicates, negative numbers, k = 0 or k larger than n, very long input.\n3. **Invariants** for ML code: softmax rows sum to 1; masked attention weights are exactly zero above the diagonal; LayerNorm output has mean about 0 and variance about 1 per row; greedy sampling equals argmax.\n4. **Numerical checks**: compare with a library (`torch.nn.functional.scaled_dot_product_attention`, `scipy.special.softmax`) using `np.allclose`; use gradient checking with finite differences for hand-written backprop.\n5. For non-deterministic code, fix the random seed.\n\nWrite two or three `assert` lines at the bottom of your solution. Interviewers notice, and it often catches the bug before they do."
   }
  ],
  "diagram": {
   "title": "How to run a 45-minute coding round",
   "nodes": [
    {
     "id": "p",
     "label": "Interviewer prompt",
     "lane": "user"
    },
    {
     "id": "c",
     "label": "Clarify + edge cases",
     "lane": "app"
    },
    {
     "id": "ex",
     "label": "Write 2 examples",
     "lane": "data"
    },
    {
     "id": "bf",
     "label": "Brute force + Big-O",
     "lane": "app"
    },
    {
     "id": "pat",
     "label": "Recognise the pattern",
     "lane": "ai"
    },
    {
     "id": "opt",
     "label": "Agree optimal approach",
     "lane": "app"
    },
    {
     "id": "code",
     "label": "Code while narrating",
     "lane": "app"
    },
    {
     "id": "t",
     "label": "Trace + edge-case tests",
     "lane": "ops"
    },
    {
     "id": "cx",
     "label": "State complexity",
     "lane": "ops"
    },
    {
     "id": "fu",
     "label": "Follow-ups / prod changes",
     "lane": "user"
    }
   ],
   "edges": [
    {
     "from": "p",
     "to": "c"
    },
    {
     "from": "c",
     "to": "ex"
    },
    {
     "from": "ex",
     "to": "bf"
    },
    {
     "from": "bf",
     "to": "pat",
     "label": "what's slow?"
    },
    {
     "from": "pat",
     "to": "opt"
    },
    {
     "from": "opt",
     "to": "code",
     "label": "get a nod"
    },
    {
     "from": "code",
     "to": "t"
    },
    {
     "from": "t",
     "to": "code",
     "label": "fix bugs"
    },
    {
     "from": "t",
     "to": "cx"
    },
    {
     "from": "cx",
     "to": "fu"
    }
   ]
  },
  "approach": [
   "Restate the problem in your own words and ask two or three clarifying questions about input size, types, edge cases and the exact output format before writing anything.",
   "Write one normal and one edge-case example, then state the brute-force solution with its complexity so the interviewer knows you have a working baseline.",
   "Name the pattern (sliding window, heap, DP, stable softmax plus mask) and the better complexity, and get agreement before coding.",
   "Code in small helper functions while narrating intent, shapes for every tensor operation, and the invariant each loop maintains.",
   "Trace your example by hand, then test edge cases and invariants (softmax rows sum to 1, masked weights are zero, greedy equals argmax), adding asserts.",
   "Finish with time and space complexity and what you would change for production: batching, streaming, thread safety, approximate indexes, GPU execution.",
   "If stuck for more than a few minutes, say what you have tried and ask for a hint; recovering well counts in your favour."
  ],
  "mistakes": [
   "Starting to code immediately without clarifying inputs, edge cases or the expected output.",
   "Coding in silence, so the interviewer cannot credit your reasoning.",
   "Forgetting the √d_k scaling, the causal mask, or the max-subtraction in softmax, or getting head reshapes wrong because shapes were never stated.",
   "Implementing top-p as 'tokens with probability ≥ p' instead of the smallest set whose cumulative probability reaches p.",
   "Growing a KV cache by concatenation every step without mentioning the copying cost, or being unable to compute KV memory per token.",
   "Writing a chunker with overlap ≥ size (infinite loop) or ignoring that chunk length should be measured in tokens.",
   "Not testing at all, or testing only the happy path.",
   "Never stating time and space complexity, or stating it wrongly for heap and sort-based solutions."
  ],
  "checklist": [
   "The four types of coding rounds and a 45-minute plan",
   "Narration phrases for clarifying, approach, shapes, checking and getting unstuck",
   "Multi-head causal self-attention in NumPy with stable softmax, from memory",
   "GQA, sliding-window and padding masks as modifications of attention",
   "Temperature, top-k and top-p sampling in one function, with tests",
   "A preallocated KV cache, the KV memory formula, and how a paged KV cache maps positions to blocks",
   "A streaming generation loop with stop sequences and EOS handling",
   "A token-window chunker with overlap and a recursive separator-based splitter",
   "Cosine top-k with argpartition, and when to switch to an ANN index",
   "BM25 formula and implementation, and reciprocal rank fusion",
   "recall@k, precision@k, MRR and nDCG implementations",
   "Token-bucket rate limiter, LRU cache, dynamic batching queue and a safe agent loop",
   "The main DSA patterns and how to recognise them from problem wording and constraints",
   "LayerNorm, RMSNorm, sinusoidal positional encoding and logistic regression from scratch",
   "How to test ML code with invariants, edge cases and np.allclose against a library"
  ]
 }
]);
