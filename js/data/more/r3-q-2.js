window.QB = window.QB || [];
window.QB.push(...[
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "In SFT, why do you mask the prompt tokens in the loss, and what other formatting details matter?",
"a": "In SFT you usually compute the loss **only on the assistant's response tokens**; prompt/system/user tokens get label `-100` (ignored).\nWhy:\n- The goal is to learn to **produce responses**, not to model user questions or repeated system prompts.\n- Long, repeated system prompts would otherwise dominate the loss and waste capacity.\n- Some studies show training on prompts can help in very small-data settings, so treat it as a tunable choice, but completion-only loss is the standard default.\nOther details:\n- Use the model's exact **chat template** and include the **EOS** token at the end of each response so the model learns to stop.\n- In multi-turn data, train on all assistant turns (each masked appropriately).\n- With **sample packing**, prevent cross-example attention or at least reset position IDs, and keep masks correct.\n- Normalise the loss per token consistently across variable-length batches.\n- Check a few tokenized examples by decoding them, since template bugs are the most common silent failure.",
"k": [
"Labels -100 on prompt tokens",
"Learn to respond, not to ask",
"Exact chat template + EOS",
"Packing masks and loss normalisation"
],
"f": [
"How does TRL implement completion-only loss?",
"What symptom shows a missing EOS in training data?"
],
"s": []
},
{
"t": "ft",
"d": "H",
"r": [
"mle",
"arch",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "How would you serve many fine-tuned variants (e.g. one LoRA per customer) efficiently?",
"a": "Merging each adapter into a full model copy wastes GPU memory. Instead **keep one base model and swap adapters**:\n- **Multi-LoRA serving:** engines like vLLM, LoRAX, TGI and S-LoRA load many adapters next to one base model and batch requests that use **different adapters** together, applying each request's low-rank update with specialised kernels (e.g. SGMV/Punica).\n- **Adapter caching:** hot adapters in GPU memory, warm in CPU RAM, cold on disk or object storage, loaded on demand with LRU eviction.\n- **Routing:** the request carries an adapter ID (tenant/customer); the gateway routes to replicas where it's already loaded.\n- **Constraints:** keep ranks and target modules consistent for efficient batching; limit max rank; monitor per-adapter latency.\n- **Isolation and governance:** version adapters, tie them to the exact base version, keep per-tenant evaluation.\nTrade-off: slight overhead versus a merged model, but thousands of variants can share a few GPUs. Merge only for a single, very high-traffic variant.",
"k": [
"One base + many adapters",
"Heterogeneous batching (S-LoRA/Punica)",
"Tiered adapter cache",
"Routing by adapter ID, versioning"
],
"f": [
"What happens when two requests use different ranks?",
"When would you merge instead?"
],
"s": []
},
{
"t": "ft",
"d": "H",
"r": [
"mle",
"research",
"ops"
],
"x": [
"mid",
"sr"
],
"q": "Why does quantization often barely reduce LLM accuracy, and when does it hurt? Compare GPTQ, AWQ and quantization-aware training.",
"a": "**Why it often works:** LLM weights are over-parameterised and roughly Gaussian, so 8-bit and good 4-bit schemes preserve the information that matters; errors in individual weights average out across large matrix multiplies.\n**When it hurts:**\n- **Outliers:** a few activation channels have huge values; naive per-tensor quantisation destroys them.\n- **Very low bits** (≤3-bit) and **small models** (less redundancy).\n- **Sensitive tasks:** long-context retrieval, maths/code, multilingual and long reasoning chains, where small errors compound; perplexity can hide these drops.\n**Methods:**\n- **GPTQ:** post-training, layer-by-layer, uses second-order (Hessian) information from calibration data to adjust remaining weights and compensate rounding errors.\n- **AWQ:** finds the ~1% salient weight channels via activation magnitudes and rescales them before quantisation; no back-propagation, robust across tasks.\n- **SmoothQuant:** shifts activation outliers into weights for W8A8.\n- **QAT:** simulates quantisation during training so the model learns to tolerate it; best quality at low bits, but needs training compute.\nAlways evaluate quantised models on your own tasks, including long-context cases, and keep a calibration set representative of your data.",
"k": [
"Redundancy averages out rounding",
"Outliers, low bits, small models hurt",
"GPTQ = Hessian compensation; AWQ = salient channels",
"QAT for best low-bit quality"
],
"f": [
"Why did INT4 hurt long-context accuracy in your case?",
"What calibration data would you use?"
],
"s": [
"R3_GH_LLMGENAI",
"R3_DI_LLM"
]
},
{
"t": "ft",
"d": "M",
"r": [
"mle",
"genai",
"ds"
],
"x": [
"jr",
"mid"
],
"q": "How do you generate synthetic data to fine-tune a model, and what are the risks?",
"a": "**Approaches:**\n- **Distillation from a stronger model:** prompt a frontier model with real or seed inputs and use its outputs as targets.\n- **Self-Instruct / Evol-Instruct:** start from seed tasks, have the model create new instructions and make them harder or more diverse.\n- **Document-grounded Q&A:** generate questions and answers from your own documents for domain SFT or embedding training.\n- **Rejection sampling:** generate many candidates and keep only those passing verifiers (unit tests, answer checks, judge scores).\n- **Persona or attribute conditioning** to increase diversity.\n**Risks and controls:**\n- **Errors and hallucinations** in targets → verify with rules, judges and human spot checks.\n- **Low diversity / mode collapse** → deduplicate, measure topic and style coverage.\n- **Model collapse** from repeatedly training on synthetic output → keep real data in the mix.\n- **Bias amplification** and **benchmark contamination**.\n- **Licensing:** some providers' terms restrict using outputs to train competing models; check them.",
"k": [
"Distillation, Self-Instruct, doc-grounded Q&A",
"Verify and filter (rejection sampling)",
"Diversity and dedup",
"Licensing and model collapse risks"
],
"f": [
"How would you measure diversity of a synthetic dataset?",
"What is rejection sampling fine-tuning?"
],
"s": []
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher"
],
"q": "What are supervised, unsupervised, semi-supervised, self-supervised and reinforcement learning?",
"a": "- **Supervised:** learn from labelled pairs (x, y): classification, regression. Example: spam detection.\n- **Unsupervised:** no labels; find structure such as clusters, low-dimensional representations or anomalies (k-means, PCA).\n- **Semi-supervised:** a small labelled set plus a large unlabelled one; e.g. pseudo-labelling, consistency regularisation.\n- **Self-supervised:** labels are created automatically from the data itself (predict the next token, a masked word, the rotation of an image, match two augmentations). It is technically supervised training without human labels and powers LLM pre-training, BERT and CLIP.\n- **Reinforcement learning:** an agent acts in an environment and learns from rewards over time, balancing exploration and exploitation. Used in games, robotics and RLHF/RL fine-tuning of LLMs.\nLLMs combine them: self-supervised pre-training, supervised fine-tuning, then reinforcement learning from preferences or verifiable rewards.",
"k": [
"Labels vs no labels",
"Self-supervised = labels from data",
"RL = rewards from interaction",
"How LLM training uses each"
],
"f": [
"Give an example of semi-supervised learning in NLP.",
"Why is RLHF considered reinforcement learning?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher"
],
"q": "What is the difference between classification and regression? Give examples and typical metrics.",
"a": "- **Classification** predicts a **discrete label**: spam/not spam, sentiment class, disease type. Output is a class or class probabilities. Models: logistic regression, decision trees, gradient boosting, neural networks with softmax. Metrics: accuracy, precision, recall, F1, ROC-AUC, PR-AUC, log loss.\n- **Regression** predicts a **continuous value**: house price, delivery time, demand. Models: linear regression, gradient boosting regressors, neural networks with a linear output. Metrics: MAE, MSE, RMSE, R², MAPE.\nLoss functions differ: cross-entropy for classification, squared or absolute error (or Huber) for regression.\nSome problems can be framed either way, e.g. rating prediction (1–5 stars) as regression or 5-class classification, or ordinal regression. LLM next-token prediction is a very large classification problem over the vocabulary.",
"k": [
"Discrete vs continuous target",
"Different losses",
"Different metrics",
"Framing choices (ordinal)"
],
"f": [
"When would you treat star ratings as regression?",
"Why is logistic regression a classifier?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "Compare L1 and L2 regularization, and L1 vs L2 loss.",
"a": "**Regularization** (penalty on weights added to the loss):\n- **L1 (Lasso):** `λ Σ|w|`. Pushes many weights to **exactly zero** → sparse models and built-in feature selection. Non-differentiable at 0 (use subgradients/coordinate descent).\n- **L2 (Ridge / weight decay):** `λ Σw²`. Shrinks weights smoothly toward zero but rarely to zero; handles correlated features by spreading weight; equivalent to a Gaussian prior (L1 ↔ Laplace prior).\n- **Elastic Net** mixes both.\n**Loss functions** (error on predictions):\n- **L1 loss (MAE):** `|y − ŷ|`. Robust to outliers; predicts the conditional median; constant gradient magnitude.\n- **L2 loss (MSE):** `(y − ŷ)²`. Penalises large errors heavily, sensitive to outliers; predicts the conditional mean; smooth gradients.\n- **Huber loss** is quadratic near zero and linear for large errors.\nIn deep learning, \"weight decay\" (AdamW) is the common L2-style regulariser.",
"k": [
"L1 → sparsity, L2 → shrinkage",
"Laplace vs Gaussian prior",
"MAE robust (median), MSE mean",
"Huber compromise"
],
"f": [
"Why does L1 produce exact zeros geometrically?",
"Why is weight decay not identical to L2 in Adam?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is dropout, how is it applied during training versus inference, and why does it work?",
"a": "**Dropout** randomly sets each neuron's activation to zero with probability p (e.g. 0.1–0.5) during training.\n- **Training:** a fresh random mask each forward pass; surviving activations are scaled by `1/(1−p)` (**inverted dropout**) so the expected value stays the same. Backward pass: gradients flow only through kept units (multiply by the same mask).\n- **Inference:** dropout is off (`model.eval()`), all units used, no scaling needed because of inverted dropout.\nWhy it works:\n- Prevents **co-adaptation**: neurons cannot rely on specific partners, so they learn more robust features.\n- Acts like training an **ensemble** of exponentially many thinned networks and averaging at test time.\n- Adds noise → regularisation, reducing overfitting.\nTrade-offs: slows convergence; less useful with huge data (large LLM pre-training often uses dropout 0); interacts with BatchNorm (variance shift) so placement matters. Monte Carlo dropout keeps it on at inference to estimate uncertainty.",
"k": [
"Random zeroing with prob p",
"Inverted scaling 1/(1-p)",
"Off at inference",
"Ensemble / co-adaptation intuition"
],
"f": [
"Implement dropout's forward and backward pass.",
"What is MC dropout?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML",
"R3_SL_DL"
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
"q": "What is batch normalization, why does it help, and can you use it together with dropout?",
"a": "**BatchNorm** normalises each feature over the mini-batch: `x̂ = (x − μ_B)/sqrt(σ²_B + ε)`, then applies learnable scale γ and shift β.\n- **Training:** uses batch statistics and updates running averages of mean/variance.\n- **Inference:** uses the running averages, so outputs don't depend on the batch.\nWhy it helps: smoother loss landscape, allows higher learning rates, less sensitivity to initialisation, mild regularisation from batch noise. (The original \"internal covariate shift\" explanation is debated.)\nLimitations: depends on batch size (bad for small batches), awkward for variable-length sequences and RNNs, and train/inference discrepancy. Transformers therefore use **LayerNorm/RMSNorm**, which normalise per example.\n**With dropout:** usable together, but dropout before BN changes activation variance between training and inference (\"variance shift\"), hurting accuracy. Common practice: put dropout after BN layers or near the end of the network, or rely on BN and skip dropout in conv layers.\nTunable: momentum for running stats, ε, and whether γ/β are learned.",
"k": [
"Normalise over batch, learn γ/β",
"Running stats at inference",
"Higher LR, smoother optimisation",
"Batch-size dependence; variance shift with dropout"
],
"f": [
"Why don't Transformers use BatchNorm?",
"What goes wrong if you forget model.eval()?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_SL_DL"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What causes vanishing and exploding gradients, and how do you detect and fix them?",
"a": "Backprop multiplies many Jacobians layer by layer (or time step by step in RNNs). If their magnitudes are mostly < 1, gradients shrink exponentially (**vanishing**); if > 1, they grow exponentially (**exploding**).\nCauses: deep stacks, saturating activations (sigmoid/tanh derivatives ≤ 0.25 / ≤ 1), poor initialisation, long RNN unrolls, high learning rates.\n**Detect:** log per-layer gradient norms; vanishing → early layers barely change, loss plateaus; exploding → loss spikes, NaN/Inf, huge weight updates.\n**Fixes:**\n- ReLU/GELU-family activations instead of sigmoid/tanh in hidden layers.\n- Proper initialisation (Xavier/Glorot, He/Kaiming).\n- Normalisation layers (BatchNorm, LayerNorm).\n- Residual connections (ResNets, Transformers).\n- Gated recurrent units (LSTM/GRU) or attention instead of plain RNNs.\n- **Gradient clipping** by global norm for exploding gradients.\n- Lower learning rate, warmup.",
"k": [
"Repeated multiplication of Jacobians",
"Sigmoid/tanh saturation, bad init",
"Monitor gradient norms",
"ReLU, init, normalisation, residuals, clipping"
],
"f": [
"Why don't feed-forward nets suffer as much as RNNs?",
"Explain gradient clipping by norm vs by value."
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML",
"R3_SL_DL"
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
"q": "Compare SGD with momentum, RMSprop, Adam and AdamW.",
"a": "- **SGD:** `w -= lr · g`. Simple, noisy; with good tuning generalises well (common in vision).\n- **Momentum:** keeps a velocity `v = βv + g` and steps along it, smoothing oscillations and speeding progress in consistent directions.\n- **RMSprop:** divides the step by a running root-mean-square of recent gradients, giving each parameter its own adaptive learning rate; good for non-stationary objectives and RNNs.\n- **Adam:** combines momentum (first moment m) and RMSprop (second moment v) with bias correction: `w -= lr · m̂/(sqrt(v̂)+ε)`. Fast convergence, little tuning; default for Transformers. Costs two extra state values per parameter (memory).\n- **AdamW:** applies weight decay **directly to the weights** rather than adding L2 to the gradient. In Adam, L2-in-gradient gets rescaled by the adaptive denominator, so decay is uneven; decoupling fixes this and generalises better. Standard for LLMs (β1 = 0.9, β2 ≈ 0.95, wd ≈ 0.1).\nNewer options include Lion, Adafactor (lower memory) and Muon for some LLM training.",
"k": [
"Momentum smooths updates",
"RMSprop per-parameter scaling",
"Adam = momentum + RMS + bias correction",
"AdamW decoupled weight decay"
],
"f": [
"Why does Adam need bias correction?",
"How much memory do Adam states add for a 7B model?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_GH_SROY"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What are logits, softmax and cross-entropy loss, and how do they fit together in classification?",
"a": "- **Logits:** the raw, unnormalised scores a model outputs for each class (any real number).\n- **Softmax:** converts logits into probabilities: `p_i = exp(z_i) / Σ_j exp(z_j)`. Outputs are positive and sum to 1; larger logits get disproportionately more probability.\n- **Cross-entropy loss:** for true class y, `L = −log p_y`. It heavily penalises confident wrong predictions and equals the negative log-likelihood.\nTogether: logits → softmax → cross-entropy. The gradient with respect to logits is simply `p − one_hot(y)`, which makes training efficient.\nImplementation notes: use the fused, numerically stable version (`CrossEntropyLoss` in PyTorch takes logits directly and uses log-sum-exp); subtract the max logit before exponentiating. For binary/multi-label tasks, use sigmoid with binary cross-entropy instead of softmax.\nTemperature in LLM decoding divides logits before softmax.",
"k": [
"Logits = raw scores",
"Softmax → probabilities",
"CE = −log p(true)",
"Gradient p − y, numerical stability"
],
"f": [
"Derive the gradient of softmax cross-entropy.",
"When do you use sigmoid instead of softmax?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_GH_SROY"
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
"q": "How do you handle a highly imbalanced dataset?",
"a": "1. **Pick the right metric:** precision, recall, F1, PR-AUC, cost-weighted metrics; accuracy is misleading (99% by predicting the majority).\n2. **Resample data:** undersample the majority, oversample the minority, or synthesise (SMOTE, ADASYN); do it **only on the training split** after splitting.\n3. **Re-weight the loss:** class weights inversely proportional to frequency, or focal loss to focus on hard examples.\n4. **Adjust the decision threshold** using a validation PR curve and business costs, instead of 0.5.\n5. **Model choices:** gradient boosting with `scale_pos_weight`, anomaly-detection framing when positives are extremely rare, ensembles of balanced bags.\n6. **Get more minority data:** targeted labelling, active learning, data augmentation, LLM-generated synthetic examples (validated).\n7. **Stratified splits and cross-validation** so each fold contains positives.\n8. **Calibrate probabilities** after resampling or weighting, since they distort predicted probabilities.",
"k": [
"Use PR-AUC/F1, not accuracy",
"Resample only training data",
"Class weights / focal loss",
"Threshold tuning and calibration"
],
"f": [
"Why can SMOTE cause leakage?",
"How does focal loss work?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_GD_MS_DAS",
"R3_DC_NLP"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is cross-validation? Describe its types and when to use each.",
"a": "Cross-validation estimates generalisation by training and evaluating on several different splits instead of one.\n- **k-fold:** split data into k folds (5 or 10); train on k−1, validate on the remaining one; repeat k times and average. Standard choice for moderate datasets.\n- **Stratified k-fold:** keeps the class ratio in every fold; use for classification, especially imbalanced data.\n- **Leave-one-out (LOOCV):** k = n; nearly unbiased but expensive and high-variance; only for tiny datasets.\n- **Group k-fold:** keeps all samples from one group (user, patient, document) in the same fold to prevent leakage.\n- **Time-series split (rolling/expanding window):** always train on the past and validate on the future; never shuffle temporal data.\n- **Nested CV:** an inner loop for hyperparameter tuning and an outer loop for an unbiased performance estimate.\n- **Repeated k-fold** reduces variance of the estimate.\nFor large deep-learning datasets, a single fixed train/validation/test split is usually enough because CV is expensive.",
"k": [
"k-fold average",
"Stratified for classes",
"Group and time-series splits prevent leakage",
"Nested CV for tuning + estimate"
],
"f": [
"Why is shuffling wrong for time series?",
"How does leakage happen with patient data?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML"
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
"q": "What is the difference between bagging and boosting? How does Random Forest compare with Gradient Boosting?",
"a": "- **Bagging** (bootstrap aggregating): train many models **independently** on bootstrap samples and average/vote. Mainly reduces **variance**; works best with high-variance learners like deep trees.\n- **Boosting:** train models **sequentially**, each focusing on the errors of the current ensemble (AdaBoost reweights samples; gradient boosting fits the negative gradient/residuals). Mainly reduces **bias**; can overfit if run too long.\n**Random Forest** = bagging of decision trees plus random feature subsets at each split, which decorrelates trees. Robust, little tuning, parallel training, good baseline.\n**Gradient Boosting** (XGBoost, LightGBM, CatBoost) = boosted shallow trees with shrinkage (learning rate), regularisation and early stopping. Usually higher accuracy on tabular data but needs more tuning and is sequential to train.\nRule of thumb: RF for a quick, robust baseline; GBM when you need the best tabular performance and can tune.",
"k": [
"Bagging = parallel, reduces variance",
"Boosting = sequential, reduces bias",
"RF: bootstrap + feature subsampling",
"GBM: more accurate, more tuning"
],
"f": [
"Why does feature subsampling help Random Forest?",
"How does a learning rate help boosting?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "How does XGBoost work, and what are its key hyperparameters?",
"a": "XGBoost is a regularised gradient-boosted decision tree system.\n- Each new tree fits the gradient of the loss with respect to current predictions; it uses a **second-order Taylor expansion** (gradients and Hessians) to compute optimal leaf values and split gains.\n- The objective includes **regularisation** on the number of leaves (γ) and leaf weights (λ L2, α L1).\n- Engineering: histogram-based split finding, sparsity-aware handling of missing values (learns a default direction), column/row subsampling, parallel split search, GPU support.\n**Key hyperparameters:**\n- `n_estimators` with `learning_rate` (eta): more trees with a smaller eta, tuned with early stopping.\n- `max_depth` / `min_child_weight`: tree complexity.\n- `subsample`, `colsample_bytree`: randomness against overfitting.\n- `gamma`, `lambda`, `alpha`: regularisation.\n- `scale_pos_weight` for imbalance; `objective` and `eval_metric` for the task.\nTune depth and learning rate first, then sampling and regularisation; always use a validation set with early stopping.",
"k": [
"Gradient + Hessian (second-order)",
"Regularised objective",
"Missing-value handling, histograms",
"eta + n_estimators + early stopping"
],
"f": [
"How does XGBoost handle missing values?",
"XGBoost vs LightGBM?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "How does a decision tree choose its splits? Explain Gini impurity and entropy.",
"a": "A decision tree greedily picks, at each node, the feature and threshold that make the child nodes **purest**.\n- **Gini impurity:** `G = 1 − Σ p_k²`. 0 for a pure node; 0.5 max for two balanced classes.\n- **Entropy:** `H = −Σ p_k log₂ p_k`. 0 for pure; 1 bit max for two balanced classes. **Information gain** = parent entropy − weighted child entropy.\n- For regression trees, splits minimise variance (MSE) in the children.\nAlgorithm: for each feature, sort values, evaluate candidate thresholds, pick the split with the largest impurity reduction; recurse until a stopping rule (max depth, min samples per leaf, no gain).\nGini and entropy usually give similar trees; Gini is slightly cheaper (no log).\nTrees overfit easily, so control them with depth limits, minimum leaf size, pruning, or use them in ensembles. Categorical features are handled by one-hot encoding or native category splits (LightGBM, CatBoost).",
"k": [
"Greedy purity-maximising splits",
"Gini vs entropy formulas",
"Variance reduction for regression",
"Overfitting control: depth, pruning, ensembles"
],
"f": [
"Compute Gini for a node with 30 positives and 10 negatives.",
"Why are trees unstable to small data changes?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "How does logistic regression work, and how does it differ from linear regression?",
"a": "**Linear regression** predicts a continuous value `ŷ = wᵀx + b`, trained by minimising mean squared error (closed form or gradient descent).\n**Logistic regression** is a classifier: it computes the same linear score `z = wᵀx + b` but passes it through the **sigmoid** `σ(z) = 1/(1+e^−z)` to get a probability between 0 and 1. It is trained by minimising **binary cross-entropy (log loss)**, equivalent to maximum likelihood under a Bernoulli model; there is no closed form, so gradient-based optimisation is used.\nKey points:\n- The model is linear in the **log-odds**: `log(p/(1−p)) = wᵀx + b`; coefficients are interpretable as changes in log-odds.\n- The decision boundary is linear; a threshold (default 0.5) turns probabilities into classes.\n- Multiclass via softmax (multinomial) or one-vs-rest.\n- Regularise with L1/L2. Using MSE for classification gives a non-convex problem with poor gradients, which is why log loss is used.",
"k": [
"Sigmoid of a linear score",
"Log loss / maximum likelihood",
"Linear in log-odds",
"Threshold → classes"
],
"f": [
"Why not use MSE for logistic regression?",
"Derive the gradient of log loss."
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "Explain Support Vector Machines and the kernel trick.",
"a": "An **SVM** finds the hyperplane that separates classes with the **maximum margin**, the largest distance to the nearest training points (the support vectors). A wider margin tends to generalise better.\n- **Soft margin:** the hyperparameter C trades margin width against training errors using hinge loss; small C = wider margin, more tolerance.\n- **Kernel trick:** for non-linearly separable data, map inputs to a higher-dimensional space where they become separable. SVM optimisation only needs dot products between points, so we replace `xᵢ·xⱼ` with a kernel `K(xᵢ, xⱼ)` that equals a dot product in that space **without computing the mapping**. Common kernels: linear, polynomial, RBF/Gaussian (`exp(−γ‖x−x'‖²)`).\n- **γ** in RBF controls how local each point's influence is; large γ → wiggly boundary, overfitting.\nPros: strong with clear margins and high-dimensional sparse data (text). Cons: training scales poorly beyond ~100K samples, needs feature scaling, no native probabilities (Platt scaling).",
"k": [
"Maximum-margin hyperplane",
"Support vectors, hinge loss, C",
"Kernel = implicit dot product",
"RBF γ, scaling, scalability limits"
],
"f": [
"What happens with very large C?",
"Why must features be scaled for SVM?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "Explain Naive Bayes and Bayes' theorem. Why is it called naive?",
"a": "**Bayes' theorem:** `P(y | x) = P(x | y) · P(y) / P(x)`: posterior = likelihood × prior / evidence.\n**Naive Bayes** classifies by choosing the class with the highest posterior, assuming features are **conditionally independent given the class**:\n`P(y | x₁..xₙ) ∝ P(y) · Π P(xᵢ | y)`.\nThe independence assumption is \"naive\" because it's rarely true (words in a sentence are correlated), yet the classifier often ranks classes correctly anyway.\nVariants: **Multinomial** (word counts, text classification), **Bernoulli** (binary features), **Gaussian** (continuous features).\nPractical points: use **Laplace (add-one) smoothing** so unseen words don't zero out probabilities; compute in log space to avoid underflow.\nPros: very fast, works with little data, strong baseline for spam and sentiment. Cons: probability estimates are poorly calibrated; correlated features get double-counted.",
"k": [
"Posterior ∝ likelihood × prior",
"Conditional independence assumption",
"Laplace smoothing, log space",
"Fast text baseline, poor calibration"
],
"f": [
"Compute a spam probability with given word counts.",
"Why are Naive Bayes probabilities overconfident?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is the curse of dimensionality, and how do you address it?",
"a": "As the number of features grows:\n- Data becomes **sparse**: the volume grows exponentially, so you need exponentially more samples to cover the space.\n- **Distances concentrate**: the nearest and farthest neighbours end up at similar distances, which weakens kNN, clustering and distance-based methods.\n- Models get more parameters and **overfit** more easily; computation and storage grow.\nRemedies:\n- **Feature selection:** filter (mutual information, correlation), wrapper, or embedded methods (L1, tree importance).\n- **Dimensionality reduction:** PCA, autoencoders, UMAP/t-SNE for visualisation, random projections.\n- **Regularisation** and simpler models.\n- **Domain knowledge** to engineer fewer, more meaningful features.\n- **Learned embeddings** that put data on a lower-dimensional manifold (real data rarely fills the full space).\nFor vector search with high-dimensional embeddings, approximate nearest-neighbour indexes and cosine similarity on normalised vectors still work well because embeddings have structure.",
"k": [
"Sparsity, exponential data needs",
"Distance concentration",
"Overfitting",
"Selection, reduction, regularisation"
],
"f": [
"Why does kNN degrade in high dimensions?",
"PCA vs feature selection?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "H",
"r": [
"ds",
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What is Maximum Likelihood Estimation versus MAP? Show how MSE and cross-entropy follow from MLE.",
"a": "**MLE:** choose parameters θ that maximise the probability of the observed data: `θ* = argmax Σ log p(yᵢ | xᵢ; θ)`. Logs turn products into sums and help numerically.\n**MAP:** add a prior: `θ* = argmax [Σ log p(yᵢ | xᵢ; θ) + log p(θ)]`. A Gaussian prior gives an **L2 penalty**; a Laplace prior gives **L1**. With a flat prior, MAP = MLE.\n**MSE from MLE:** assume `y = f(x;θ) + ε` with `ε ~ N(0, σ²)`. Then\n`log p(y|x) = −(y − f(x))²/(2σ²) + const`,\nso maximising likelihood = minimising Σ(y − f(x))², i.e. MSE.\n**Cross-entropy from MLE:** for classification, `p(y|x)` is categorical with probabilities from softmax; the log-likelihood of the true class is `log p_y`, so maximising it = minimising cross-entropy `−Σ log p_yᵢ`.\nMLE is consistent and efficient under regularity conditions, but overfits with little data, which MAP's prior (regularisation) helps.",
"k": [
"MLE = argmax likelihood",
"MAP = MLE + log prior",
"Gaussian noise → MSE",
"Categorical → cross-entropy; priors → L1/L2"
],
"f": [
"What prior corresponds to L1?",
"When is MLE biased?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What are p-values, hypothesis tests, and Type I and Type II errors?",
"a": "**Hypothesis test:** state a null hypothesis H₀ (e.g. \"new model's accuracy equals old model's\") and an alternative H₁, choose a test statistic and a significance level α (often 0.05).\n**p-value:** the probability of observing data at least as extreme as yours **if H₀ were true**. Small p (< α) → reject H₀. It is **not** the probability that H₀ is true, and it says nothing about effect size.\n- **Type I error (false positive):** rejecting a true H₀; rate = α.\n- **Type II error (false negative):** failing to reject a false H₀; rate = β; **power** = 1 − β, increased by larger samples or larger effects.\nPitfalls: multiple comparisons (use Bonferroni/FDR), p-hacking, peeking during A/B tests, confusing statistical with practical significance. Report confidence intervals and effect sizes.\nFor comparing two ML models on the same test set: McNemar's test (classification), paired t-test or bootstrap on per-example scores.",
"k": [
"p-value definition and misreading",
"Type I = α, Type II = β, power",
"Multiple comparisons",
"Effect size, CIs, paired tests for models"
],
"f": [
"How would you test whether model B is really better than A?",
"What increases statistical power?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is the Central Limit Theorem, and why does it matter in ML and A/B testing?",
"a": "The **CLT** says that the distribution of the **mean of n independent, identically distributed samples** approaches a normal distribution as n grows, whatever the original distribution (as long as it has finite variance). The standard error of the mean is `σ / sqrt(n)`.\nWhy it matters:\n- Justifies **confidence intervals** and z/t-tests on averages: conversion rates, average latency, mean accuracy across examples.\n- **A/B testing:** the difference in mean metrics between variants is approximately normal, so you can compute p-values and required sample sizes.\n- Explains why averaging reduces noise (mini-batch gradients are less noisy with larger batches; error shrinks as 1/sqrt(n)).\n- Underpins bootstrap intuition.\nCaveats: needs independence and enough samples; heavy-tailed metrics (revenue, latency p99) converge slowly, so use larger n, transformations or bootstrap. Percentiles are not means, so CLT doesn't directly apply to them.",
"k": [
"Sample means → normal",
"SE = σ/√n",
"Basis for CIs and A/B tests",
"Independence and heavy tails caveats"
],
"f": [
"How many samples do you need to detect a 1% lift?",
"Why doesn't the CLT apply to p99 latency directly?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds"
],
"x": [
"fresher",
"jr"
],
"q": "What is the difference between covariance, correlation and causation?",
"a": "- **Covariance:** `cov(X,Y) = E[(X−μx)(Y−μy)]`. Sign shows whether variables move together; magnitude depends on units, so it's hard to compare.\n- **Correlation (Pearson):** covariance divided by both standard deviations, ranging −1 to +1. +1 perfect positive linear relation, 0 no **linear** relation (there may still be a non-linear one), −1 perfect negative. Spearman correlation uses ranks for monotonic relations.\n- **Causation:** changing X actually changes Y. Correlation can arise from confounders (ice-cream sales and drownings both driven by summer), reverse causation, selection bias or chance.\nEstablishing causation needs randomised experiments (A/B tests) or causal inference methods (instrumental variables, difference-in-differences, propensity matching, causal graphs).\nIn ML: features correlated with the label can be **spurious** and break under distribution shift; feature importance is not causal effect.",
"k": [
"Covariance unit-dependent",
"Correlation −1..+1, linear only",
"Confounders, reverse causation",
"Experiments for causation"
],
"f": [
"Give an example of zero correlation with strong dependence.",
"How would you estimate a causal effect without an experiment?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is feature scaling? Compare normalization and standardization, and say which models need it.",
"a": "**Feature scaling** puts features on comparable ranges so no feature dominates because of its units.\n- **Min-max normalisation:** `(x − min)/(max − min)` → [0, 1]. Sensitive to outliers; useful for bounded inputs (pixels) and neural nets.\n- **Standardisation (z-score):** `(x − μ)/σ` → mean 0, std 1. Default for most models; less affected by outliers than min-max.\n- **Robust scaling:** subtract median, divide by IQR, for heavy outliers. Log transforms for skewed data.\n**Needs scaling:** distance- and gradient-based methods: kNN, k-means, SVM, PCA, linear/logistic regression with regularisation, neural networks (faster, stabler convergence).\n**Doesn't need it:** tree-based models (decision trees, random forests, gradient boosting) since splits are threshold-based.\nAlways **fit the scaler on training data only** and apply the same transform to validation, test and production data to avoid leakage; store it with the model (e.g. in an sklearn Pipeline).",
"k": [
"Min-max vs z-score vs robust",
"Distance/gradient models need it",
"Trees don't",
"Fit on train only, ship with model"
],
"f": [
"Why does PCA require standardisation?",
"What leakage happens if you scale before splitting?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "How do you encode categorical features? Compare one-hot, label, target and embedding encodings.",
"a": "- **One-hot:** a binary column per category. No false ordering; great for linear models with low cardinality. High cardinality → many sparse columns.\n- **Label / ordinal encoding:** map categories to integers. Fine for **ordinal** data (low < medium < high) and for tree models; misleading for linear models with nominal data because it implies order and distance.\n- **Target (mean) encoding:** replace a category with the mean target value for that category. Powerful for high cardinality (zip codes, product IDs) but **leaks** the label unless done with out-of-fold (K-fold) computation and smoothing toward the global mean.\n- **Frequency/count encoding:** category → its frequency.\n- **Hashing:** fixed number of columns via a hash function; handles unseen categories, with collisions.\n- **Learned embeddings:** dense vectors trained inside a neural net; good for very high cardinality and capturing similarity.\nCatBoost and LightGBM can handle categories natively. Plan for **unseen categories** at inference (an \"other\" bucket).",
"k": [
"One-hot for nominal, low cardinality",
"Label encoding implies order",
"Target encoding needs K-fold + smoothing",
"Embeddings/hashing for high cardinality"
],
"f": [
"How does target encoding leak?",
"How would you encode 50,000 product IDs?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "Compare grid search, random search and Bayesian optimization for hyperparameter tuning.",
"a": "- **Grid search:** evaluate every combination of preset values. Exhaustive and easy to parallelise, but cost grows exponentially with the number of hyperparameters and wastes trials on unimportant ones.\n- **Random search:** sample combinations from distributions. With a fixed budget it explores more distinct values of the important hyperparameters, so it usually beats grid search (Bergstra & Bengio). Use log-uniform for learning rates.\n- **Bayesian optimisation:** fit a surrogate model of score vs hyperparameters (Gaussian process or TPE as in Optuna/Hyperopt) and choose the next trial with an acquisition function (expected improvement), balancing exploration and exploitation. More sample-efficient for expensive training runs; sequential by nature.\n- **Early-stopping schedulers:** Hyperband / ASHA stop poor trials early, saving compute; often combined with random or Bayesian search.\nPractice: tune the most important parameters (learning rate, regularisation, model size) first; use cross-validation or a fixed validation set; keep a final untouched test set.",
"k": [
"Grid = exhaustive, exponential",
"Random > grid for same budget",
"Bayesian/TPE = surrogate + acquisition",
"Hyperband/ASHA early stopping"
],
"f": [
"How does TPE work?",
"Which hyperparameters matter most for a neural net?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_GH_SROY"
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
"q": "Your neural network's training loss is not decreasing (stays constant). How do you debug it?",
"a": "1. **Overfit a tiny batch** (e.g. 10 examples). If loss can't go near zero, there is a bug, not a capacity issue.\n2. **Check the data pipeline:** labels aligned with inputs, correct normalisation, no all-zero or NaN inputs, shuffling, correct label format for the loss (class indices vs one-hot).\n3. **Check the loss function and output layer:** e.g. applying softmax before `CrossEntropyLoss` (which expects logits), sigmoid on regression outputs, wrong reduction.\n4. **Learning rate:** too high (loss jumps/NaN) or too low (flat). Run an LR range test.\n5. **Gradients:** verify `optimizer.zero_grad()`, `loss.backward()` and `optimizer.step()` are called; check parameters have `requires_grad` and are passed to the optimizer; log gradient norms for vanishing/exploding.\n6. **Activations:** dead ReLUs (all zeros), saturated sigmoids; check initialisation.\n7. **Model mode:** `model.train()` vs `eval()`; frozen layers by mistake.\n8. **Simplify:** start with a known-good architecture and add complexity back.",
"k": [
"Overfit a tiny batch first",
"Data/label pipeline bugs",
"Loss/output mismatch",
"LR, gradient flow, optimizer wiring"
],
"f": [
"What symptom indicates dead ReLUs?",
"How does an LR range test work?"
],
"s": [
"R3_GH_SROY"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher"
],
"q": "What is a perceptron, and how does a multilayer perceptron (MLP) work?",
"a": "A **perceptron** is a single artificial neuron: it computes a weighted sum of inputs plus a bias and applies a step function: output 1 if `wᵀx + b > 0`, else 0. The perceptron learning rule updates weights on mistakes. It can only learn **linearly separable** functions, so it cannot learn XOR.\nAn **MLP** stacks layers of neurons: input layer → one or more hidden layers → output layer, each fully connected, with **non-linear activations** (ReLU, GELU, tanh) between them.\n- **Forward pass:** `h = act(W₁x + b₁)`, `y = W₂h + b₂` (plus softmax for classification).\n- **Training:** compute the loss, back-propagate gradients through layers with the chain rule, update weights with gradient descent.\n- Non-linearity is essential; without it, stacked layers collapse into a single linear map.\n- The **universal approximation theorem** says one hidden layer with enough units can approximate any continuous function, though deeper networks do so more efficiently.\nThe FFN inside each Transformer block is an MLP.",
"k": [
"Weighted sum + step function",
"Linear separability limit (XOR)",
"Hidden layers + non-linearities",
"Backprop training, universal approximation"
],
"f": [
"Show how an MLP solves XOR.",
"Why does depth help beyond universal approximation?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_SL_DL"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "Explain convolutional neural networks: filters, stride, padding and pooling.",
"a": "CNNs process grid data (images) with **local, shared filters**.\n- **Filter / kernel:** a small weight matrix (e.g. 3×3×C) slid across the input; at each location it computes a dot product, producing a feature map. Early layers detect edges and textures, deeper layers detect parts and objects.\n- **Weight sharing and locality:** the same filter is applied everywhere, so far fewer parameters than a fully connected layer and translation equivariance.\n- **Stride:** step size of the slide; stride 2 halves spatial resolution.\n- **Padding:** add zeros around the border; \"same\" padding keeps output size equal to input, \"valid\" means none. Output size = `(W − K + 2P)/S + 1`.\n- **Pooling:** downsample by taking max or average over small windows (e.g. 2×2), adding some translation invariance and reducing computation. Modern nets often use strided convolutions or global average pooling instead.\n- **Fully connected / classification head** at the end.\nUses: image classification, detection, segmentation; also 1D CNNs for audio and text. Vision Transformers now compete, but CNNs remain efficient for edge devices.",
"k": [
"Local shared filters, feature maps",
"Stride and padding, output size formula",
"Pooling downsampling",
"Fewer params than dense layers"
],
"f": [
"Compute the output size of a 32×32 input with 5×5 kernel, stride 1, padding 2.",
"Why do ViTs need more data than CNNs?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_SL_DL",
"R3_DC_DL"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is an autoencoder, and how does it compare with PCA?",
"a": "An **autoencoder** is a network trained to reconstruct its input through a bottleneck: encoder `z = f(x)`, decoder `x̂ = g(z)`, loss = reconstruction error (MSE or cross-entropy).\n- **Undercomplete** (small z) forces it to learn a compressed representation.\n- Variants: **denoising** (reconstruct clean input from corrupted input), **sparse** (sparsity penalty on z), **contractive**, and **variational** (VAE, a generative model).\n**Versus PCA:**\n- A **linear** autoencoder with MSE loss learns the same subspace as PCA (though not necessarily orthogonal, ordered components).\n- Non-linear autoencoders can capture curved manifolds that PCA misses, so they reconstruct complex data better.\n- PCA is closed-form, deterministic, fast, interpretable (variance explained) and needs no tuning; autoencoders need training, tuning and more data, and can overfit.\nUses: dimensionality reduction, anomaly detection (high reconstruction error = anomaly), denoising, pre-training, and latent spaces for latent diffusion (Stable Diffusion's VAE).",
"k": [
"Encoder-bottleneck-decoder, reconstruction loss",
"Linear AE ≈ PCA",
"Non-linear captures manifolds",
"Anomaly detection, denoising, latent diffusion"
],
"f": [
"Why can a plain autoencoder not generate new samples?",
"How do you pick the bottleneck size?"
],
"s": [
"R3_GH_SROY",
"R3_GH_AMIT_ML"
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
"q": "Why does weight initialization matter? Explain Xavier and He initialization.",
"a": "Initial weights set the scale of activations and gradients. Too small → signals shrink layer by layer (vanishing); too large → they explode or saturate activations. All-equal weights → neurons stay identical (**symmetry**), so weights must be random.\n- **Xavier / Glorot:** variance `2/(fan_in + fan_out)` (or uniform equivalent). Keeps activation and gradient variance roughly constant for **tanh/sigmoid**-like activations.\n- **He / Kaiming:** variance `2/fan_in`. Accounts for ReLU zeroing half the inputs, so it's the default for **ReLU-family** networks.\n- **Transformers:** small normal init (std ≈ 0.02) and often scaling output projections of residual branches by `1/sqrt(2·n_layers)` (GPT-2) so the residual stream doesn't grow with depth; muP-style schemes make hyperparameters transfer across widths.\n- Biases are usually initialised to zero; LayerNorm gains to one.\nGood initialisation plus normalisation and residual connections is what makes very deep networks trainable.",
"k": [
"Keep activation/gradient variance stable",
"Break symmetry",
"Xavier for tanh, He for ReLU",
"Scaled residual init in Transformers"
],
"f": [
"Derive why He uses 2/fan_in.",
"What happens if you initialise all weights to zero?"
],
"s": []
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "How do you choose the number of training epochs, and what is early stopping?",
"a": "An **epoch** is one full pass over the training data. Too few epochs → underfitting; too many → overfitting (training loss keeps falling while validation loss rises).\n**Early stopping:**\n1. Evaluate on a validation set after each epoch (or every N steps).\n2. Track the best validation metric and save that checkpoint.\n3. If there's no improvement for a set number of evaluations (**patience**, e.g. 3–5), stop and restore the best checkpoint.\nIt acts as a regulariser and saves compute. Choose the monitored metric that matters (F1, accuracy) rather than loss only, and add a minimum improvement delta to ignore noise.\nContext: classic models train for tens or hundreds of epochs; LLM pre-training often uses about one epoch over huge data; LLM fine-tuning typically uses 1–3 epochs.\nCombine with learning-rate schedules (reduce on plateau) and ensure the validation set is representative and untouched by training decisions as much as possible.",
"k": [
"Epoch definition",
"Under/overfitting curve",
"Patience, best checkpoint",
"Monitor the business metric"
],
"f": [
"Why can early stopping be seen as regularisation?",
"How many epochs for LLM fine-tuning?"
],
"s": [
"R3_SL_DL"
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
"q": "What are MAE, MSE, RMSE and R²? When would you prefer each?",
"a": "- **MAE** = mean |y − ŷ|. Same unit as the target, easy to explain, robust to outliers; optimal prediction is the median.\n- **MSE** = mean (y − ŷ)². Penalises large errors heavily; differentiable, common as a training loss; unit is squared.\n- **RMSE** = sqrt(MSE). Back to the target's unit, still emphasises large errors. Use when big misses are especially costly (e.g. demand spikes).\n- **R²** = 1 − SS_res/SS_tot: share of variance explained relative to predicting the mean. 1 is perfect, 0 equals the mean baseline, negative is worse than the mean. Scale-free, good for comparing across targets, but can rise just by adding features; **adjusted R²** penalises extra predictors.\n- **MAPE** (percentage error) for relative accuracy but breaks near zero; sMAPE or WAPE as alternatives.\nChoose based on the cost of errors in the business problem and report more than one.",
"k": [
"MAE robust, median",
"MSE/RMSE punish large errors",
"R² variance explained, adjusted R²",
"MAPE caveats"
],
"f": [
"Why can R² be negative?",
"Which metric for delivery-time prediction?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "How do you evaluate a clustering algorithm when there are no labels?",
"a": "**Internal metrics** (no labels):\n- **Silhouette score:** for each point, `(b − a)/max(a, b)` where a = mean distance to its own cluster, b = mean distance to the nearest other cluster. Ranges −1..1; higher is better.\n- **Davies-Bouldin index:** average similarity between each cluster and its most similar one; lower is better.\n- **Calinski-Harabasz:** ratio of between- to within-cluster dispersion; higher is better.\n- **Inertia / within-cluster SSE** with the **elbow method** to choose k.\n**External metrics** (if some labels exist): Adjusted Rand Index, Normalised Mutual Information, purity.\n**Practical checks:**\n- Stability: do clusters persist across random seeds and bootstrap samples?\n- Interpretability: inspect samples, top features, or LLM-generated cluster summaries.\n- Downstream usefulness: do clusters improve the business task (segmentation, routing)?\nInternal metrics favour convex, similarly sized clusters, so they can mislead for density-based methods like DBSCAN/HDBSCAN.",
"k": [
"Silhouette, DB, CH indices",
"Elbow method for k",
"ARI/NMI with labels",
"Stability and usefulness checks"
],
"f": [
"How would you cluster embeddings of support tickets?",
"When does silhouette mislead?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "What is the difference between an LSTM and a GRU, and when would you choose each?",
"a": "Both are gated RNNs that fix the vanishing-gradient problem of vanilla RNNs.\n- **LSTM:** separate **cell state** and hidden state, with three gates: **forget** (what to discard from the cell), **input** (what new information to write), **output** (what to expose as the hidden state). The additive cell-state update lets gradients flow across long spans.\n- **GRU:** merges cell and hidden state and uses two gates: **update** (how much past to keep vs new candidate) and **reset** (how much past to use when computing the candidate). Fewer parameters (~25% less), faster to train.\n**Choosing:** performance is often similar. GRU for smaller datasets, faster training or limited compute; LSTM when sequences are long and you want extra capacity and control. Try both if it matters.\nBoth process tokens sequentially, so they can't parallelise over time like Transformers, which have replaced them for most NLP; they remain useful for streaming, small on-device models and some time-series tasks.",
"k": [
"LSTM: cell state, 3 gates",
"GRU: 2 gates, fewer params",
"Similar accuracy, GRU faster",
"Sequential, replaced by Transformers"
],
"f": [
"Write the LSTM equations.",
"Why does the additive cell update help gradients?"
],
"s": [
"R3_GH_SROY",
"R3_SL_DL",
"R3_GH_AMIT_ML"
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
"q": "How would you approach a project with very limited labeled data?",
"a": "1. **Start from pre-trained models:** transfer learning or fine-tune a pre-trained encoder; for text, try zero-/few-shot prompting with an LLM as a baseline.\n2. **Use LLMs to label:** generate weak labels with an LLM, validate on a small human-labelled set, then train a smaller model (distillation).\n3. **Weak supervision:** combine heuristic labelling functions (Snorkel-style).\n4. **Semi-supervised learning:** pseudo-labelling of confident predictions, consistency training.\n5. **Active learning:** have the model pick the most uncertain or diverse examples for humans to label, maximising value per label.\n6. **Data augmentation:** back-translation and paraphrasing for text, transforms for images, synthetic data.\n7. **Self-supervised pre-training** on unlabelled in-domain data.\n8. **Simpler models and strong regularisation**; cross-validation for reliable estimates.\n9. **Few-shot methods:** SetFit, embedding + kNN/logistic regression.\nSpend the first labelling budget on a clean, representative evaluation set.",
"k": [
"Transfer learning / LLM few-shot baseline",
"LLM or weak labelling + validation",
"Active learning",
"Augmentation, semi-supervised, eval set first"
],
"f": [
"How does active learning choose samples?",
"How would you check LLM-generated labels?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_DC_DL"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "When should you choose deep learning over classical machine learning?",
"a": "**Prefer deep learning when:**\n- Data is **unstructured**: text, images, audio, video, where learned representations beat hand-made features.\n- You have **large datasets** (or can use pre-trained models and transfer learning).\n- The problem has complex, non-linear patterns (translation, speech recognition, generation).\n- You can afford GPUs and longer development cycles.\n**Prefer classical ML (linear models, gradient-boosted trees) when:**\n- Data is **tabular** with meaningful features; gradient boosting often matches or beats neural nets here.\n- Data is small, or interpretability and auditability are required.\n- Latency and cost must be minimal, or deployment is simple.\n- You need a strong baseline quickly.\nToday, many text tasks start with a pre-trained Transformer or LLM even with little data, because transfer learning removes the large-dataset requirement. Always benchmark a simple baseline first.",
"k": [
"Unstructured data → DL",
"Tabular → gradient boosting",
"Data size, compute, interpretability",
"Pre-trained models change the calculus"
],
"f": [
"Why do trees still win on tabular data?",
"How do you justify DL cost to a stakeholder?"
],
"s": [
"R3_DC_DL"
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
"q": "What is data leakage? Give examples and how to prevent it.",
"a": "**Data leakage** is when information unavailable at prediction time sneaks into training or evaluation, producing optimistic metrics that collapse in production.\nExamples:\n- **Target leakage:** features derived from the label or recorded after the outcome (\"refund_issued\" when predicting fraud).\n- **Preprocessing before splitting:** fitting scalers, imputers, PCA, SMOTE or target encoding on the full dataset.\n- **Duplicates or near-duplicates** across train and test (common with scraped text, paraphrased LLM data).\n- **Group leakage:** the same patient, user or document in both train and test.\n- **Temporal leakage:** random splits on time-series, using future data to predict the past.\n- **Benchmark contamination** in LLMs: test questions present in pre-training data.\nPrevention: split first (by time or group where relevant); put all preprocessing in a pipeline fitted on training folds only; deduplicate across splits; audit features for availability at prediction time; be suspicious of unusually high scores.",
"k": [
"Information unavailable at inference",
"Fit preprocessing on train only",
"Group/time-aware splits, dedup",
"Suspicious scores = check"
],
"f": [
"How does SMOTE before splitting leak?",
"How do you detect leakage after the fact?"
],
"s": []
},
{
"t": "ml",
"d": "H",
"r": [
"ds",
"mle",
"research"
],
"x": [
"mid",
"sr"
],
"q": "What is model calibration, how do you measure it, and how do you fix a miscalibrated model?",
"a": "A model is **calibrated** if, among predictions with confidence 0.8, about 80% are correct. Many models (deep nets, boosted trees, LLMs after RLHF, Naive Bayes) are over- or under-confident.\n**Measure:**\n- **Reliability diagram:** bin predictions by confidence, plot accuracy vs confidence.\n- **Expected Calibration Error (ECE):** weighted average of |accuracy − confidence| across bins.\n- **Brier score** and log loss (proper scoring rules).\n**Fix (post-hoc, on a held-out calibration set):**\n- **Temperature scaling:** divide logits by a learned T; one parameter, preserves ranking; standard for neural nets.\n- **Platt scaling:** logistic regression on the score.\n- **Isotonic regression:** non-parametric, needs more data.\n- Training-time: label smoothing, focal loss, ensembles, mixup.\nWhy it matters: thresholding for human review, risk-based decisions, combining models, and abstaining when unsure. Re-check calibration after distribution shift.",
"k": [
"Confidence matches accuracy",
"Reliability diagram, ECE, Brier",
"Temperature/Platt/isotonic",
"Needed for thresholds and abstention"
],
"f": [
"Why does resampling for imbalance hurt calibration?",
"Does temperature scaling change accuracy?"
],
"s": []
},
{
"t": "ml",
"d": "M",
"r": [
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What is the bootstrap method, and how would you use it to compare two models?",
"a": "The **bootstrap** estimates the sampling distribution of a statistic by **resampling the data with replacement** many times (e.g. 1,000–10,000) and recomputing the statistic on each resample.\nUses: confidence intervals for metrics without distributional assumptions (F1, AUC, median latency), standard errors, and bagging in ensembles.\n**Comparing models A and B on the same test set (paired bootstrap):**\n1. For each iteration, sample n test examples with replacement.\n2. Compute metric_A and metric_B on that same sample; record the difference.\n3. The 2.5th–97.5th percentiles of the differences give a 95% CI. If it excludes 0, the difference is significant; the share of resamples where B ≤ A approximates a p-value.\nPairing matters because both models see the same examples, removing example-difficulty noise.\nCaveats: assumes examples are independent; use block bootstrap for time series or cluster bootstrap for grouped data; small test sets give wide intervals, which itself is useful information for LLM eval sets.",
"k": [
"Resample with replacement",
"CIs without assumptions",
"Paired bootstrap for model comparison",
"Independence; block/cluster variants"
],
"f": [
"How large should an eval set be to detect a 2-point accuracy change?",
"Why is pairing important?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What are entropy, cross-entropy and KL divergence, and where do they appear in ML and LLMs?",
"a": "- **Entropy** `H(p) = −Σ p(x) log p(x)`: the average uncertainty (in bits or nats) of a distribution. Uniform distributions have maximum entropy.\n- **Cross-entropy** `H(p, q) = −Σ p(x) log q(x)`: the average cost of encoding samples from p using a code optimised for q. With one-hot targets it reduces to `−log q(true class)`, the classification loss.\n- **KL divergence** `D_KL(p‖q) = H(p, q) − H(p) = Σ p log(p/q)`: how much q differs from p. Always ≥ 0, zero only if p = q, and **asymmetric** (not a true distance).\nWhere they appear:\n- Training classifiers and LLMs (cross-entropy; perplexity = exp of it).\n- **Knowledge distillation:** KL between teacher and student output distributions.\n- **RLHF/DPO:** KL penalty keeping the policy close to the reference model.\n- **VAEs:** KL term pulling the latent posterior toward the prior.\n- Monitoring **data drift** between distributions (or symmetric variants like Jensen-Shannon).",
"k": [
"Entropy = uncertainty",
"Cross-entropy = classification loss",
"KL ≥ 0, asymmetric",
"Distillation, RLHF KL penalty, VAEs"
],
"f": [
"Forward vs reverse KL: what behaviour does each encourage?",
"Why is minimising cross-entropy equal to minimising KL here?"
],
"s": [
"R3_GH_SROY"
]
},
{
"t": "ml",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "How do you detect and handle outliers?",
"a": "**Detect:**\n- Visual: box plots, histograms, scatter plots.\n- Statistical: z-score (|z| > 3), IQR rule (below Q1 − 1.5·IQR or above Q3 + 1.5·IQR), robust z-score using the median and MAD.\n- Model-based: Isolation Forest, Local Outlier Factor, autoencoder reconstruction error for multivariate outliers.\n**Decide what they are:** data-entry errors, sensor glitches, or real rare events (fraud, VIP customers). Never delete blindly; real extremes may be exactly what you need to model.\n**Handle:**\n- Fix or remove clear errors.\n- **Cap/winsorise** at percentiles, or transform (log, Box-Cox) skewed features.\n- Use **robust models and losses**: tree-based models, MAE or Huber loss, robust scaling.\n- Model them separately or as an anomaly-detection problem if they matter.\nApply the same rules in training and production, and fit thresholds on training data only.",
"k": [
"Z-score, IQR, robust stats",
"Isolation Forest/LOF for multivariate",
"Error vs genuine rare event",
"Cap, transform, robust losses"
],
"f": [
"When would you keep outliers?",
"How does Isolation Forest work?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds"
],
"x": [
"jr",
"mid"
],
"q": "What is multicollinearity, how do you detect it, and why does it matter?",
"a": "**Multicollinearity** is when two or more features are highly correlated (or one is nearly a linear combination of others).\nWhy it matters:\n- In linear/logistic regression, coefficient estimates become **unstable** (large variance, sign flips with small data changes) and **hard to interpret**, even though overall predictions may still be fine.\n- Feature importance gets split arbitrarily among correlated features (also in tree models).\n**Detect:**\n- Correlation matrix / heatmap for pairs.\n- **Variance Inflation Factor (VIF):** `1/(1 − R²_j)` from regressing feature j on the others; VIF > 5–10 signals a problem.\n- Condition number of the feature matrix.\n**Handle:**\n- Drop or combine redundant features (domain knowledge).\n- **Ridge (L2)** regularisation stabilises coefficients; Lasso picks one of a correlated group.\n- PCA to create uncorrelated components.\n- If you only care about prediction, it may be acceptable; if you need interpretation, address it.",
"k": [
"Correlated predictors",
"Unstable, uninterpretable coefficients",
"VIF > 5–10",
"Drop/combine, ridge, PCA"
],
"f": [
"Does multicollinearity hurt prediction accuracy?",
"How would you explain VIF?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "Implement logistic regression from scratch with gradient descent.",
"a": "Key steps: sigmoid of a linear score, binary cross-entropy loss, gradient `Xᵀ(p − y)/n`, update weights.\n```python\nimport numpy as np\ndef sigmoid(z):\n    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))\ndef train_logreg(X, y, lr=0.1, epochs=1000, l2=0.0):\n    n, d = X.shape\n    w, b = np.zeros(d), 0.0\n    for _ in range(epochs):\n        p = sigmoid(X @ w + b)\n        grad_w = X.T @ (p - y) / n + l2 * w\n        grad_b = np.mean(p - y)\n        w -= lr * grad_w\n        b -= lr * grad_b\n    return w, b\ndef predict_proba(X, w, b):\n    return sigmoid(X @ w + b)\ndef log_loss(y, p, eps=1e-12):\n    p = np.clip(p, eps, 1 - eps)\n    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))\n```\nTalking points: standardise features first; clip to avoid overflow; the loss is convex so gradient descent finds the global minimum; add L2 for regularisation; vectorise instead of looping over samples; use a threshold (tuned on validation) to convert probabilities to labels.",
"k": [
"Sigmoid + BCE",
"Gradient Xᵀ(p−y)/n",
"Numerical stability (clip)",
"Vectorised, feature scaling, L2"
],
"f": [
"Extend it to multiclass with softmax.",
"How would you add mini-batches?"
],
"s": [
"R3_GH_AMIT_ML"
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
"q": "How would you run an A/B test to decide whether a new ML model should replace the current one?",
"a": "1. **Offline first:** the new model must beat the current one on held-out data and pass checks (latency, fairness, error slices).\n2. **Define the decision metric** before starting: a business metric (conversion, resolution rate, revenue per user) plus **guardrail metrics** (latency, complaints, cost, errors).\n3. **Randomise** at the right unit (user, session, account) to avoid contamination; keep assignment sticky.\n4. **Power analysis:** estimate the sample size needed to detect the minimum effect you care about at α = 0.05 and power 0.8; set the duration (cover weekly cycles).\n5. **Run** with a small initial ramp (canary) to catch bugs, then the planned split; don't stop early on a lucky p-value (or use sequential testing methods).\n6. **Analyse:** difference in means with confidence intervals, check segment effects and guardrails, novelty effects.\n7. **Decide and roll out** gradually, keeping monitoring.\nAlternatives: interleaving for ranking systems; multi-armed bandits when you want to minimise regret rather than measure precisely.",
"k": [
"Offline gate first",
"Pre-registered primary + guardrail metrics",
"Randomisation unit, power analysis",
"No peeking; CIs; gradual rollout"
],
"f": [
"What is a novelty effect?",
"When are bandits better than A/B tests?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "ml",
"d": "M",
"r": [
"ds",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What are eigenvalues and eigenvectors, and where are they used in machine learning?",
"a": "For a square matrix A, an **eigenvector** v is a non-zero vector whose direction doesn't change under A: `Av = λv`. The scalar **λ** is its eigenvalue: how much v is stretched (negative means flipped).\nFor a symmetric matrix (like a covariance matrix), eigenvectors are orthogonal and eigenvalues are real.\nUses in ML:\n- **PCA:** eigenvectors of the covariance matrix are the principal directions; eigenvalues are the variance along each, so sorting them tells how many components to keep (explained variance ratio). In practice computed via SVD.\n- **Spectral clustering** and graph methods: eigenvectors of the graph Laplacian.\n- **Stability and optimisation:** eigenvalues of the Hessian describe curvature; a large condition number (ratio of largest to smallest) means slow gradient descent; RNN gradient explosion/vanishing relates to the recurrent matrix's largest eigenvalue magnitude.\n- **PageRank:** the stationary distribution is the dominant eigenvector.\n- **LoRA intuition:** low-rank updates relate to how few singular values carry most of the change.",
"k": [
"Av = λv",
"Covariance eigenvectors = PCA directions",
"Hessian curvature, conditioning",
"Spectral methods, PageRank"
],
"f": [
"How are SVD and eigendecomposition related?",
"How do you choose the number of PCA components?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher"
],
"q": "What is the difference between stemming and lemmatization?",
"a": "Both reduce words to a base form so variants are treated alike.\n- **Stemming** chops affixes with heuristic rules: \"running\" → \"run\", \"studies\" → \"studi\", \"better\" → \"better\". Fast and simple (Porter, Snowball, Lancaster stemmers), but often produces non-words and can over- or under-stem.\n- **Lemmatization** uses vocabulary and morphological analysis, often with the part of speech, to return the dictionary form (**lemma**): \"studies\" → \"study\", \"better\" (adjective) → \"good\", \"was\" → \"be\". More accurate but slower and needs language resources (WordNet, spaCy models).\nWhen to use: stemming for quick search indexing or bag-of-words features where speed matters; lemmatization when meaning and readability matter (information extraction, topic models).\nWith modern subword-based Transformers and LLMs, neither is usually needed because the model handles morphology itself; they remain useful for keyword search (BM25) and classical pipelines.",
"k": [
"Rule-based chopping vs dictionary form",
"Stems may be non-words",
"Lemmatization uses POS",
"Rarely needed for Transformers"
],
"f": [
"Which would you use for a BM25 index?",
"Why does POS matter for lemmatization?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher"
],
"q": "What are stop words, and should you always remove them?",
"a": "**Stop words** are very frequent function words (\"the\", \"is\", \"and\", \"of\") that carry little topical meaning.\nRemoving them:\n- Shrinks vocabulary and feature size for bag-of-words/TF-IDF models.\n- Can improve keyword search and topic modelling by focusing on content words.\n**But don't remove them blindly:**\n- **Negations** (\"not\", \"no\") are often in stop-word lists and flip sentiment: \"not good\".\n- Phrases and named entities (\"The Who\", \"to be or not to be\") lose meaning.\n- Question answering and intent detection depend on words like \"how\", \"when\", \"where\".\n- **Transformers and LLMs** need full, natural text; removing stop words harms their understanding.\n- TF-IDF already down-weights very common words.\nDecide by task and validate: compare model performance with and without removal, and customise the list for your domain.",
"k": [
"Frequent low-information words",
"Helps sparse/BoW models",
"Breaks negation and phrases",
"Don't remove for Transformers"
],
"f": [
"How does TF-IDF reduce the need for stop-word removal?",
"Build a domain-specific stop list: how?"
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is the Bag-of-Words model, and what are its limitations?",
"a": "**Bag-of-Words (BoW)** represents a document as a vector of word counts (or binary presence) over a fixed vocabulary, ignoring grammar and word order.\nExample with vocab [cat, dog, sat, mat]: \"the cat sat on the mat\" → [1, 0, 1, 1].\nSteps: tokenise, normalise (lowercase, maybe stem/lemmatise), build vocabulary, count. Usually implemented as sparse matrices (sklearn `CountVectorizer`).\n**Strengths:** simple, fast, interpretable; with logistic regression or Naive Bayes it's a strong baseline for spam or topic classification.\n**Limitations:**\n- **No word order:** \"dog bites man\" = \"man bites dog\". N-grams partly help.\n- **No semantics:** synonyms (\"car\"/\"automobile\") are unrelated dimensions.\n- **High-dimensional and sparse**; vocabulary grows with data; out-of-vocabulary words ignored.\n- Frequent words dominate raw counts, which TF-IDF weighting addresses.\nDense embeddings and Transformers overcome most of these.",
"k": [
"Counts over vocabulary, no order",
"Sparse, high-dimensional",
"Strong simple baseline",
"No semantics; n-grams/TF-IDF/embeddings help"
],
"f": [
"How do n-grams extend BoW?",
"When would you still use BoW today?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What is TF-IDF, and how does it improve on raw word counts?",
"a": "**TF-IDF** weights a term by how important it is to a document relative to the whole corpus:\n- **Term frequency (TF):** how often term t appears in document d (raw count, or normalised/log-scaled).\n- **Inverse document frequency (IDF):** `log(N / df_t)` (often smoothed), where N = number of documents and df_t = documents containing t. Rare terms get high IDF; words in every document get IDF near 0.\n- **TF-IDF = TF × IDF.**\nSo \"the\" (everywhere) gets a low weight, while \"refund\" frequent in one complaint but rare overall gets a high weight. Vectors are usually L2-normalised and compared with cosine similarity.\nUses: document classification features, keyword extraction, search ranking (BM25 is a refined TF-IDF with term-frequency saturation and length normalisation), and the sparse half of hybrid RAG retrieval.\nLimits: still bag-of-words (no order, no synonyms); vocabulary mismatch between query and documents. Dense embeddings capture meaning; hybrid search combines both.",
"k": [
"TF × log(N/df)",
"Down-weights common words",
"Cosine on normalised vectors",
"BM25 relation, no semantics"
],
"f": [
"How does BM25 differ from TF-IDF?",
"Compute TF-IDF for a small example."
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is an n-gram language model, and how do smoothing methods handle unseen n-grams?",
"a": "An **n-gram LM** estimates the probability of a word from the previous n−1 words (Markov assumption): `P(w_t | w_{t−n+1..t−1}) ≈ count(context, w_t) / count(context)`. A bigram model uses one previous word; a trigram uses two.\n**Problem:** most possible n-grams never appear in training, so their probability would be 0, making whole sentences impossible (infinite perplexity). Data sparsity grows quickly with n.\n**Smoothing:**\n- **Laplace (add-one / add-k):** add k to every count; simple but steals too much mass from seen events.\n- **Good-Turing:** re-estimate counts using how many n-grams were seen once, twice, etc.\n- **Backoff (Katz):** if the trigram is unseen, back off to the bigram, then unigram.\n- **Interpolation:** mix trigram, bigram and unigram estimates with weights.\n- **Kneser-Ney:** the best classical method; uses how many different contexts a word appears in for lower-order estimates.\nTrade-offs vs neural LMs: n-grams are fast and interpretable, but can't generalise across similar contexts or capture long-range dependencies.",
"k": [
"Markov assumption, count ratios",
"Sparsity → zero probabilities",
"Laplace, backoff, interpolation, Kneser-Ney",
"Neural LMs generalise better"
],
"f": [
"Why is Kneser-Ney better than Laplace?",
"How do you evaluate an n-gram LM?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is perplexity, and what are its limitations as an evaluation metric?",
"a": "**Perplexity** measures how well a language model predicts held-out text: `PPL = exp(−(1/N) Σ log p(w_i | w_<i))`, the exponentiated average negative log-likelihood per token. Intuitively, it's the effective number of equally likely choices the model is \"confused\" between at each step; lower is better.\nUses: comparing language models on the same data, tracking pre-training progress, detecting domain shift (high perplexity on new text), data filtering.\n**Limitations:**\n- Comparable only with the **same tokenizer and test set**; character-level and word-level perplexities aren't comparable (use bits per byte instead).\n- Doesn't measure **task quality**: factuality, helpfulness, instruction following, reasoning, safety. RLHF-tuned models can have worse perplexity yet be far more useful.\n- Not defined for closed API models that don't expose log-probabilities.\n- Sensitive to rare tokens and formatting; can be gamed by memorisation or contamination.\nUse it alongside task-specific benchmarks and human or LLM-judge evaluation.",
"k": [
"exp(mean NLL)",
"Lower = better prediction",
"Tokenizer/dataset dependent",
"Not a task-quality metric"
],
"f": [
"Why can an RLHF model have higher perplexity but be better?",
"What is bits-per-byte?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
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
"q": "Explain Word2Vec: CBOW vs skip-gram, and negative sampling.",
"a": "**Word2Vec** learns dense word vectors from co-occurrence with a shallow neural network, based on the distributional idea that words in similar contexts have similar meanings.\n- **CBOW (continuous bag of words):** predict the centre word from the average of surrounding context words. Faster, smooths over context, better for frequent words.\n- **Skip-gram:** predict each context word from the centre word. Slower but better for rare words and small datasets.\n**Negative sampling:** a full softmax over the vocabulary is expensive. Instead, for each true (word, context) pair, sample k random \"negative\" words (from a unigram^0.75 distribution) and train a logistic classifier to tell the true pair from the negatives. Hierarchical softmax is an alternative.\nOther details: subsampling of very frequent words, window size (small → syntactic, large → topical similarity).\nResults: vectors with linear regularities (`king − man + woman ≈ queen`). Limitation: **one static vector per word**, so \"bank\" (river vs money) is a single point, and no handling of unseen words.",
"k": [
"Distributional hypothesis",
"CBOW vs skip-gram trade-offs",
"Negative sampling replaces full softmax",
"Static vectors, polysemy limit"
],
"f": [
"Why the 0.75 power in negative sampling?",
"How do you evaluate word embeddings?"
],
"s": [
"R3_GH_AMIT_ML",
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What is the difference between Word2Vec, GloVe and FastText?",
"a": "- **Word2Vec:** predictive model trained on local context windows (CBOW or skip-gram with negative sampling). Learns from co-occurrences one window at a time.\n- **GloVe (Global Vectors):** count-based; builds a global word-word co-occurrence matrix and fits vectors so that their dot product approximates the log co-occurrence count, with a weighting that limits very frequent pairs. Combines global statistics with the linear structure of Word2Vec.\n- **FastText:** extends skip-gram by representing each word as the sum of its **character n-grams** (e.g. 3–6 grams). It can build vectors for **unseen or misspelled words** and works well for morphologically rich languages; also offers a fast text classifier.\nAll three produce **static** embeddings: one vector per word regardless of context. Contextual models (ELMo, BERT, LLM embeddings) replaced them for most tasks, though they remain cheap, useful features for small models and resource-limited settings.",
"k": [
"Word2Vec predictive, local windows",
"GloVe global co-occurrence matrix",
"FastText subword n-grams → OOV",
"All static, unlike contextual embeddings"
],
"f": [
"Which would you pick for noisy social-media text?",
"How does FastText handle 'unbelievableee'?"
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What is part-of-speech (POS) tagging, and how is it done?",
"a": "**POS tagging** labels each token with its grammatical category: noun, verb, adjective, determiner, etc. (tag sets like Penn Treebank `NN, VBZ, JJ` or Universal Dependencies `NOUN, VERB`).\nExample: \"Time flies like an arrow\" → Time/NOUN flies/VERB like/ADP an/DET arrow/NOUN.\nThe challenge is ambiguity: \"book\" can be a noun or verb; \"like\" a verb or preposition. Context decides.\nApproaches:\n- **Rule-based** taggers with dictionaries and handcrafted rules.\n- **Statistical sequence models:** Hidden Markov Models (Viterbi decoding), Maximum Entropy, **Conditional Random Fields**.\n- **Neural:** BiLSTM-CRF, then fine-tuned Transformers (BERT) with a token-classification head, reaching ~97–98% accuracy on English.\nUses: lemmatization, parsing, information extraction (noun phrases), keyword extraction, text-to-speech pronunciation, and features for classical NLP pipelines. Libraries: spaCy, NLTK, Stanza.",
"k": [
"Grammatical category per token",
"Ambiguity resolved by context",
"HMM/CRF → BiLSTM-CRF → Transformers",
"Feeds lemmatization, parsing, IE"
],
"f": [
"How does the Viterbi algorithm work for HMM tagging?",
"Why does a CRF layer help on top of BiLSTM?"
],
"s": [
"R3_IB_NLP"
]
},
{
"t": "nlp",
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
"q": "What is Named Entity Recognition (NER), how is it framed, and how would you build one today?",
"a": "**NER** finds spans of text that name entities and classifies them: PERSON, ORG, LOCATION, DATE, MONEY, or domain types (drug, gene, part number).\n**Framing:** token classification with **BIO tags** (B-ORG, I-ORG, O) so multi-token spans can be decoded; nested entities need span-based models.\n**Approaches:**\n- Rules, regex and gazetteers (lists) for well-structured entities like emails or IDs.\n- CRFs with handcrafted features; BiLSTM-CRF.\n- **Fine-tuned Transformers** (BERT/RoBERTa/DeBERTa token classification), the standard for high accuracy with labelled data; spaCy pipelines for production.\n- **LLMs:** zero-/few-shot extraction to JSON, or GLiNER-style models for arbitrary entity types; good with little data, but costlier and need validation.\n**Today:** start with an LLM to bootstrap labels, have humans correct a sample, then fine-tune a small Transformer for cost and latency. Evaluate with **entity-level precision, recall and F1** (exact span and type match), and handle tokenisation alignment (sub-word tokens to word labels).",
"k": [
"BIO tagging, token classification",
"CRF → fine-tuned Transformers",
"LLM extraction for low data",
"Entity-level P/R/F1"
],
"f": [
"How do you align BIO labels with WordPiece tokens?",
"How would you handle nested entities?"
],
"s": [
"R3_IB_NLP"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is dependency parsing, and how does it differ from constituency parsing?",
"a": "**Dependency parsing** represents a sentence as a tree of directed head → dependent relations between words, each labelled with a grammatical relation: in \"She ate the apple\", ate → She (nsubj), ate → apple (obj), apple → the (det). The root is usually the main verb.\n**Constituency parsing** groups words into nested phrases (NP, VP, PP) following a phrase-structure grammar: [S [NP She] [VP ate [NP the apple]]].\nDifferences: dependency trees are flatter, directly show who did what to whom, and work well for languages with free word order; constituency trees show phrase structure.\nParsers: transition-based (shift-reduce with a classifier, fast) and graph-based (score all arcs, find a maximum spanning tree); modern ones use BiLSTM or Transformer encoders (spaCy, Stanza).\nUses: relation and information extraction (subject-verb-object triples), question answering, aspect-based sentiment (\"battery\" → \"terrible\"), grammar checking, building knowledge graphs. LLMs reduce the need for explicit parsing in many applications, but parses remain useful as cheap, interpretable features.",
"k": [
"Head-dependent labelled arcs",
"Constituency = nested phrases",
"Transition vs graph-based parsers",
"Relation extraction uses"
],
"f": [
"How would you extract subject-verb-object triples?",
"Why are dependency parses good for free word-order languages?"
],
"s": [
"R3_IB_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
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
"q": "Walk through the steps to build a text classification system.",
"a": "1. **Define the problem:** labels, multi-class vs multi-label, the cost of each error type, latency and volume.\n2. **Collect and label data:** representative samples, clear labelling guidelines, inter-annotator agreement checks; LLM-assisted labelling with human review.\n3. **Split** into train/validation/test (stratified; by time or source if relevant; deduplicate).\n4. **Baselines:** TF-IDF + logistic regression, and zero-/few-shot LLM prompting.\n5. **Stronger model:** fine-tune a pre-trained encoder (DeBERTa, ModernBERT), or embeddings + classifier (SetFit), or a fine-tuned small LLM.\n6. **Handle imbalance:** class weights, resampling, threshold tuning.\n7. **Evaluate:** per-class precision/recall/F1, macro-F1, confusion matrix, error analysis on misclassified examples, calibration.\n8. **Deploy:** batch or real-time serving, monitoring for drift and confidence, a human-review path for low-confidence cases.\n9. **Iterate:** use production errors and active learning to add data.",
"k": [
"Define labels and error costs",
"Baselines: TF-IDF+LR and LLM zero-shot",
"Fine-tuned encoder",
"Per-class metrics, error analysis, monitoring"
],
"f": [
"When would you pick an LLM over a fine-tuned BERT?",
"How do you handle multi-label outputs?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP"
]
},
{
"t": "nlp",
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
"q": "What is masked language modelling in BERT, and why does BERT use the 80/10/10 masking scheme?",
"a": "BERT's main pre-training task is **masked language modelling (MLM)**: select ~15% of input tokens and train the model to predict the original tokens using context from **both sides**. This produces deeply bidirectional representations.\nOf the selected tokens:\n- **80%** are replaced with `[MASK]`,\n- **10%** with a random token,\n- **10%** are left unchanged.\nWhy: the `[MASK]` token never appears during fine-tuning or inference, so masking every selected token would create a train/test mismatch. Random and unchanged tokens force the model to keep a good representation of every input token, since it can't know which ones are corrupted.\nBERT also used **Next Sentence Prediction (NSP)**, later found unhelpful (RoBERTa dropped it, and also used dynamic masking and more data). Other refinements: whole-word masking, span masking (SpanBERT), replaced-token detection (ELECTRA, more sample-efficient because every token gets a signal).\nDownside of MLM: only ~15% of tokens provide loss, and it's not a natural text generator.",
"k": [
"15% tokens predicted with bidirectional context",
"80/10/10 avoids [MASK] mismatch",
"NSP dropped by RoBERTa",
"ELECTRA more efficient"
],
"f": [
"Why is BERT not used for text generation?",
"What does ELECTRA do differently?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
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
"q": "How do you fine-tune a pre-trained model like BERT for text classification?",
"a": "1. **Choose a checkpoint** suited to the domain and language (bert-base, RoBERTa, DeBERTa-v3, ModernBERT, domain models like BioBERT).\n2. **Tokenise** with the model's tokenizer; set max length (e.g. 128–512), padding and truncation; keep attention masks.\n3. **Add a classification head:** a linear layer on the `[CLS]` (or pooled) representation, `AutoModelForSequenceClassification` with `num_labels`.\n4. **Train end to end** with cross-entropy (or BCE with sigmoid for multi-label): AdamW, LR ~2e-5 to 5e-5, warmup ~6–10%, 2–4 epochs, batch 16–32, weight decay 0.01.\n5. **Handle imbalance** with class weights or resampling.\n6. **Evaluate** on validation each epoch with F1/accuracy; early stop; pick the best checkpoint.\n7. **Optimise for serving:** distil to a smaller model (DistilBERT), quantise, export to ONNX.\nTips: unstable runs on small data → try several seeds, lower LR, or layer-wise LR decay; for long documents use chunking or long-context encoders.",
"k": [
"Pick domain-appropriate checkpoint",
"Head on [CLS]/pooled output",
"LR 2e-5–5e-5, 2–4 epochs, warmup",
"Evaluate, early stop, distil/quantise"
],
"f": [
"Why is fine-tuning BERT unstable on small datasets?",
"How do you handle 2,000-token documents?"
],
"s": [
"R3_DC_NLP",
"R3_DC_DL"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "Explain sequence-to-sequence models with attention (pre-Transformer).",
"a": "**Seq2seq** maps an input sequence to an output sequence of possibly different length (translation, summarisation).\n- **Encoder:** an RNN/LSTM reads the input and produces hidden states.\n- **Decoder:** another RNN generates the output token by token, conditioned on the previous token and its hidden state.\n- Original version passed only the encoder's **final hidden state** as a fixed-size \"context vector\", a **bottleneck** that hurt long sentences.\n**Attention (Bahdanau 2014, Luong 2015):** at each decoding step, compute alignment scores between the decoder state and **every** encoder hidden state, softmax them into weights, and take a weighted sum as a dynamic context vector. The decoder can \"look back\" at relevant source words, fixing the bottleneck and giving interpretable alignments.\n- Bahdanau: additive scoring with a small feed-forward net; Luong: multiplicative (dot-product) scoring.\nTraining uses teacher forcing and cross-entropy; decoding uses beam search. Transformers (2017) kept attention but dropped recurrence entirely, allowing parallel training.",
"k": [
"Encoder-decoder RNNs",
"Fixed context vector bottleneck",
"Attention = dynamic weighted context",
"Led to Transformers"
],
"f": [
"Additive vs multiplicative attention?",
"What is teacher forcing?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is teacher forcing, and what is exposure bias?",
"a": "**Teacher forcing** trains a sequence generator by feeding the **ground-truth previous token** as input at each step, rather than the model's own prediction.\nBenefits: fast, stable convergence; in Transformers it allows all positions to be trained **in parallel** with a causal mask.\n**Exposure bias:** at inference the model must condition on **its own** previous outputs, which it never saw during training. An early mistake leads to unfamiliar contexts, and errors compound, producing drift or degenerate text.\nMitigations:\n- **Scheduled sampling:** gradually replace ground-truth inputs with model predictions during training (works for RNNs; awkward for parallel Transformers).\n- **Sequence-level training:** minimum risk training, reinforcement learning on whole sequences (as in RLHF), professor forcing.\n- **Better decoding:** beam search, sampling strategies, repetition penalties.\n- Large-scale pre-training reduces the practical impact, but long-generation drift and hallucination cascades still relate to it.",
"k": [
"Feed ground truth during training",
"Parallel training in Transformers",
"Train/inference mismatch = exposure bias",
"Scheduled sampling, sequence-level RL"
],
"f": [
"Why is scheduled sampling hard with Transformers?",
"How does RLHF relate to exposure bias?"
],
"s": [
"R3_GH_SROY"
]
},
{
"t": "nlp",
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
"q": "What are the approaches to text summarization? Compare extractive and abstractive methods.",
"a": "**Extractive summarisation** selects the most important sentences from the source.\n- Methods: TF-IDF or embedding-based sentence scoring, graph ranking (TextRank, LexRank), supervised sentence classifiers (BERTSum).\n- Pros: faithful (uses original wording), cheap. Cons: can be choppy, redundant, can't paraphrase or compress within sentences.\n**Abstractive summarisation** generates new text that paraphrases and condenses.\n- Methods: seq2seq Transformers (BART, T5, PEGASUS) fine-tuned on summary data, and now LLMs via prompting.\n- Pros: fluent, concise, can merge information. Cons: risk of **hallucinated** or distorted facts; costlier.\n**Hybrid:** extract key passages first, then abstract (also how long documents are handled: map-reduce).\n**Evaluation:** ROUGE against reference summaries (weak for abstractive), BERTScore, factual consistency checks (QA-based or NLI-based), LLM-as-judge with a rubric for coverage, faithfulness and concision, plus human review.",
"k": [
"Extractive = select sentences",
"Abstractive = generate",
"Faithfulness vs fluency trade-off",
"ROUGE limits, factual consistency checks"
],
"f": [
"How would you detect hallucinations in summaries?",
"How do you summarise a 300-page report?"
],
"s": [
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"research"
],
"x": [
"jr",
"mid"
],
"q": "What is Latent Semantic Indexing / Latent Semantic Analysis?",
"a": "**LSI/LSA** finds hidden \"concept\" dimensions in a corpus using linear algebra.\n1. Build a term-document matrix (often TF-IDF weighted).\n2. Apply **truncated SVD**: `X ≈ U_k Σ_k V_kᵀ`, keeping the top k singular values (e.g. 100–300).\n3. Documents and terms are now represented in a k-dimensional latent space, where co-occurring words map close together.\nBenefits: captures **synonymy** to a degree (\"car\" and \"automobile\" appear in similar documents, so they end up near each other), reduces noise and dimensionality, enables concept-based search and document similarity.\nLimitations: linear, struggles with polysemy (one vector per word), dimensions are hard to interpret and can have negative values, expensive to update with new documents, and needs a choice of k.\nSuccessors: probabilistic topic models (pLSA, LDA), then neural embeddings. LSA is a historical ancestor of dense retrieval and useful to mention when explaining why embeddings help search.",
"k": [
"TF-IDF matrix + truncated SVD",
"Latent concept space",
"Handles synonymy, not polysemy",
"LDA and embeddings as successors"
],
"f": [
"How does LSA differ from LDA?",
"How would you choose k?"
],
"s": [
"R3_IB_NLP",
"R3_GH_AMIT_ML"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"mle"
],
"x": [
"fresher",
"jr"
],
"q": "What are the typical text preprocessing and normalization steps in an NLP pipeline?",
"a": "Common steps (choose per task and model):\n1. **Cleaning:** strip HTML, boilerplate, URLs or replace them with placeholders, fix encoding issues, remove duplicates.\n2. **Unicode normalisation** (NFKC), consistent quotes and whitespace.\n3. **Case folding** (lowercasing), unless case carries meaning (NER, acronyms).\n4. **Tokenisation:** words/sentences for classical pipelines; model tokenizer for Transformers.\n5. **Handling numbers, emojis, slang, contractions:** normalise (\"can't\" → \"can not\"), map emojis to text, or keep them as signals for sentiment.\n6. **Spelling correction** for noisy user text.\n7. **Stop-word removal and stemming/lemmatization** for bag-of-words models.\n8. **PII masking** (emails, phone numbers) for privacy.\n9. **Language detection** and routing.\nKey rule: apply the **same preprocessing at training and inference**. For Transformers/LLMs, keep text close to raw; heavy normalisation removes information they can use.",
"k": [
"Clean, normalise unicode",
"Case and tokenisation choices",
"Task-dependent steps (stop words, stemming)",
"Same pipeline at train and inference"
],
"f": [
"Which steps would you skip for an LLM?",
"How do you handle emojis in sentiment analysis?"
],
"s": [
"R3_IB_NLP",
"R3_DC_NLP"
]
},
{
"t": "nlp",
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
"q": "What data augmentation techniques can you use for NLP tasks?",
"a": "- **Synonym replacement, random insertion/swap/deletion** (EDA): cheap, but can change meaning.\n- **Back-translation:** translate to another language and back to get paraphrases.\n- **LLM paraphrasing and generation:** create new examples per label, vary style, length, typos and dialects; filter with a classifier or judge to keep label-consistent samples.\n- **Contextual word replacement:** use a masked LM to substitute words in context.\n- **Noise injection:** typos, casing changes, OCR-like errors to improve robustness on user text.\n- **Entity swapping** for NER (replace names/locations with others of the same type).\n- **Mixup** in embedding space.\n- **Counterfactual augmentation:** change sensitive attributes (gender, names) to reduce bias.\nCautions: augmentation must preserve labels; don't augment validation/test sets; deduplicate so near-copies don't leak across splits; measure gains against a non-augmented baseline.",
"k": [
"EDA, back-translation",
"LLM-generated examples with filtering",
"Noise and entity swaps for robustness",
"Preserve labels; never augment test"
],
"f": [
"How would you verify label consistency of augmented data?",
"Which augmentation helps class imbalance most?"
],
"s": [
"R3_IB_NLP"
]
},
{
"t": "nlp",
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
"q": "Your sentiment model performs poorly on slang-heavy social media text. What do you do?",
"a": "1. **Error analysis:** sample failures; find patterns (slang, emojis, sarcasm, misspellings, code-mixing, hashtags, new memes).\n2. **Get in-domain data:** label social-media posts; use active learning to pick informative examples; LLM-assisted labelling with human checks.\n3. **Use a domain model:** start from a model pre-trained on social text (e.g. Twitter-RoBERTa / BERTweet) or continue pre-training on unlabelled posts.\n4. **Keep signal in preprocessing:** don't strip emojis, elongations (\"sooo good\") or casing; normalise usernames and URLs to placeholders.\n5. **Subword/character robustness:** tokenizers that handle misspellings; augmentation with typos and slang paraphrases.\n6. **Handle sarcasm and context:** include thread context; consider an LLM for ambiguous cases or as a second-stage classifier.\n7. **Evaluate on a slice-based test set** (slang, emoji, sarcasm) and monitor drift; retrain regularly because slang changes.",
"k": [
"Error analysis by slice",
"In-domain labelled data, domain-pretrained model",
"Keep emojis/elongations",
"Monitor drift, retrain"
],
"f": [
"How would you detect sarcasm?",
"What is code-mixing and how do you handle it?"
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"genai"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you handle a multilingual dataset in an NLP project?",
"a": "1. **Detect languages** (fastText lid, CLD3) and measure the distribution, including code-mixed text and scripts.\n2. **Choose the model strategy:**\n   - Multilingual encoders (XLM-R, mBERT, multilingual E5/BGE embeddings) or multilingual LLMs, enabling **cross-lingual transfer**: train on high-resource languages, apply to low-resource ones.\n   - Translate-train (translate training data into target languages) or translate-test (translate inputs into English), using MT; cheaper but adds error and latency.\n   - Separate per-language models only for very high-volume languages.\n3. **Tokenizer efficiency:** check tokens-per-word per language; some scripts are expensive with English-centric tokenizers.\n4. **Data balance:** low-resource languages need upsampling, extra labelling or synthetic data.\n5. **Preprocessing:** language-specific normalisation (diacritics, segmentation for Chinese/Japanese, transliteration for Hinglish).\n6. **Evaluate per language,** not just overall; involve native speakers in error analysis.",
"k": [
"Language ID and distribution",
"Multilingual models, cross-lingual transfer",
"Translate-train / translate-test",
"Per-language evaluation and tokenizer cost"
],
"f": [
"How would you handle Hinglish (romanised Hindi-English)?",
"When is translate-test good enough?"
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"genai",
"arch"
],
"x": [
"jr",
"mid",
"sr"
],
"q": "How do you decide between a classical ML approach and a Transformer or LLM for a text task?",
"a": "Consider:\n- **Data:** with thousands of labelled examples and simple patterns (keywords, topics), TF-IDF + logistic regression can be close to a Transformer. Little labelled data → pre-trained models or LLM few-shot win.\n- **Task complexity:** semantics, context, negation, long-range reasoning or generation → Transformers/LLMs.\n- **Latency and cost:** classical models run in microseconds on CPU; fine-tuned small encoders run in milliseconds; LLM APIs take hundreds of ms and cost per call. At millions of requests per day, this dominates.\n- **Interpretability and compliance:** linear models are easy to explain.\n- **Maintenance:** LLM prompts are fast to change; fine-tuned models need retraining pipelines.\n- **Privacy:** on-prem constraints may rule out APIs.\nPractical approach: build a fast baseline (TF-IDF + LR) and an LLM zero-shot baseline, compare on a real test set, then pick the cheapest model that meets quality, often distilling LLM labels into a small fine-tuned encoder for production.",
"k": [
"Data size and task complexity",
"Latency/cost at volume",
"Interpretability, privacy",
"Baselines then cheapest adequate model"
],
"f": [
"How would you distil an LLM classifier into a small model?",
"What accuracy gap justifies 100× cost?"
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle",
"research"
],
"x": [
"fresher",
"jr",
"mid"
],
"q": "Design a model to identify the language of customer reviews.",
"a": "**Requirements:** number of languages, short and noisy texts (reviews can be one word or emoji), code-mixed text, latency and volume.\n**Approach:**\n1. **Baseline:** pre-trained language-ID models (fastText `lid.176`, CLD3, or newer models covering 200+ languages); evaluate on a labelled sample of your reviews.\n2. **Custom model if needed:** character n-gram features (1–5 grams) with a linear classifier (logistic regression / Naive Bayes) or fastText; character n-grams capture script and spelling patterns and are robust to short text.\n3. **Data:** labelled multilingual corpora (Wikipedia, Tatoeba, OPUS) plus in-domain reviews; balance languages; include romanised text (e.g. Hindi in Latin script) and code-mixing labels if relevant.\n4. **Handle hard cases:** very short texts → return \"unknown\" below a confidence threshold, use metadata (user locale, marketplace) as priors; distinguish close languages (Spanish/Portuguese, Hindi/Urdu by script).\n5. **Evaluate** per-language precision/recall and by text length; confusion matrix for similar languages.\n6. **Serve** on CPU (microseconds), monitor drift and unknown rate.",
"k": [
"Character n-grams, fastText baseline",
"Short/noisy text, confidence threshold",
"Similar languages, romanised text",
"Per-language and per-length evaluation"
],
"f": [
"How do you handle reviews that mix two languages?",
"How do you use marketplace metadata as a prior?"
],
"s": [
"R3_GD_AMZ_AS"
]
},
{
"t": "nlp",
"d": "M",
"r": [
"ds",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What is topic modeling, and how does LDA work? What would you use today?",
"a": "**Topic modelling** discovers themes in a document collection without labels.\n**LDA (Latent Dirichlet Allocation):** a generative model where each document is a mixture of topics and each topic is a distribution over words. Dirichlet priors (α for document-topic, β for topic-word) encourage sparse mixtures. Inference (collapsed Gibbs sampling or variational Bayes) recovers per-topic top words and per-document topic proportions. You choose the number of topics k and evaluate with **topic coherence** and human inspection.\nLimitations: bag-of-words, needs careful preprocessing (stop words, lemmatization), struggles with short texts, topics can be incoherent.\n**Today:** embedding-based approaches such as **BERTopic**: embed documents with a sentence-transformer, reduce dimensions (UMAP), cluster (HDBSCAN), and describe clusters with class-based TF-IDF or an LLM-generated label. Works better on short texts like tweets or tickets. LLMs can also summarise and name clusters, or directly classify into a discovered taxonomy.",
"k": [
"Docs = topic mixtures, topics = word distributions",
"Dirichlet priors, Gibbs/VB inference",
"Coherence evaluation, choose k",
"BERTopic: embed + cluster + label"
],
"f": [
"How would you choose the number of topics?",
"How would you label clusters with an LLM reliably?"
],
"s": []
},
{
"t": "nlp",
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
"q": "How do you do error analysis on an NLP model?",
"a": "1. **Collect errors** from a representative validation set (and production samples), with model confidence.\n2. **Look at the confusion matrix** to find which classes get confused.\n3. **Read examples** manually (50–100) and tag each error with a cause: label noise, ambiguous input, negation, sarcasm, rare entities, long text truncation, domain shift, preprocessing bug.\n4. **Slice metrics** by attributes: text length, language, source, time, customer segment, presence of numbers or emojis. Find where performance drops.\n5. **Check data issues:** mislabeled training examples (high-loss training samples, confident learning methods), duplicates, class imbalance.\n6. **Prioritise** by frequency × business impact, then act: relabel, add targeted data, augment, change preprocessing or model.\n7. **Track** those slices as regression tests so fixes stay fixed.\nFor LLM-based systems, the same applies to outputs: cluster failures (format, hallucination, refusal) and fix the biggest cluster first.",
"k": [
"Confusion matrix + manual reading",
"Tag error causes",
"Slice-based metrics",
"Prioritise by frequency × impact; regression tests"
],
"f": [
"How do you find mislabeled training data?",
"Give an example of a slice that revealed a problem."
],
"s": [
"R3_DC_NLP"
]
},
{
"t": "nlp",
"d": "E",
"r": [
"ds",
"genai"
],
"x": [
"fresher"
],
"q": "What is the difference between NLP, NLU and NLG?",
"a": "- **NLP (Natural Language Processing)** is the umbrella field: any computational processing of human language, from tokenisation and tagging to translation and chatbots.\n- **NLU (Natural Language Understanding)** is the part focused on extracting **meaning**: intent detection, entity extraction, sentiment, semantic parsing, question understanding, coreference. Input: text; output: structured meaning.\n- **NLG (Natural Language Generation)** goes the other way: producing fluent text from data or meaning representations: summaries, reports, answers, dialogue responses.\nA classic chatbot pipeline uses NLU to parse the user's message into intent and slots, dialogue management to decide what to do, and NLG to phrase the reply.\nLLMs blur these boundaries: one model does understanding and generation end to end, but the distinction is still useful for designing evaluations (did it understand the request? is the generated text correct and fluent?).",
"k": [
"NLP = umbrella",
"NLU = meaning extraction",
"NLG = text generation",
"Chatbot pipeline NLU → DM → NLG"
],
"f": [
"What tasks count as NLU?",
"How do LLMs change the classic chatbot pipeline?"
],
"s": [
"R3_IB_NLP"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "How does a Variational Autoencoder (VAE) work, and how is it different from a regular autoencoder?",
"a": "A regular autoencoder maps each input to a single latent point; its latent space has gaps, so decoding random points gives garbage, and it is not a generative model.\nA **VAE** makes the latent space probabilistic:\n- **Encoder** outputs the parameters of a distribution `q(z|x) = N(μ(x), σ²(x))`.\n- Sample `z` with the **reparameterisation trick** and **decode** to reconstruct x.\n- **Loss = reconstruction loss + KL(q(z|x) ‖ p(z))**, where the prior p(z) is a standard normal. This is the negative **ELBO**.\nThe KL term pulls all encodings toward the prior, producing a smooth, continuous latent space; to generate, sample z ~ N(0, I) and decode. Interpolating between latents gives meaningful transitions.\nTrade-offs: stable training and an explicit (approximate) likelihood, but samples tend to be blurrier than GANs or diffusion. VAEs are central today as the **image compressor** in latent diffusion (Stable Diffusion's VAE), and VQ-VAEs as image/audio tokenizers.",
"k": [
"Encoder outputs μ, σ",
"Reparameterisation trick",
"Reconstruction + KL = −ELBO",
"Smooth latent space; used in latent diffusion"
],
"f": [
"Why are VAE samples blurry?",
"What is posterior collapse?"
],
"s": [
"R3_DC_GENAI",
"R3_GH_AMIT_ML",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What is the reparameterization trick, and why is it needed?",
"a": "In a VAE, the encoder outputs μ and σ, and we sample `z ~ N(μ, σ²)`. Sampling is a random operation, so gradients can't flow back through it to the encoder's parameters.\n**Trick:** write the sample as a deterministic function of the parameters plus independent noise:\n`z = μ + σ ⊙ ε`, with `ε ~ N(0, I)`.\nNow randomness comes only from ε, which doesn't depend on the parameters, and z is a differentiable function of μ and σ. Back-propagation works normally, giving low-variance gradient estimates.\nIn code:\n```python\nstd = torch.exp(0.5 * logvar)\neps = torch.randn_like(std)\nz = mu + std * eps\n```\n(Predicting log-variance keeps σ positive and training stable.) The trick applies to other location-scale distributions; for discrete variables you use alternatives like Gumbel-softmax or straight-through estimators (as in VQ-VAE). Without it, you'd need high-variance score-function (REINFORCE) estimators.",
"k": [
"Sampling blocks gradients",
"z = μ + σ·ε",
"Low-variance pathwise gradients",
"Gumbel-softmax/straight-through for discrete"
],
"f": [
"Why predict log-variance instead of σ?",
"How does VQ-VAE pass gradients through quantisation?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research"
],
"x": [
"mid",
"sr"
],
"q": "Derive the Evidence Lower Bound (ELBO) used to train VAEs.",
"a": "We want to maximise `log p(x) = log ∫ p(x|z) p(z) dz`, which is intractable because the integral over z has no closed form for a neural decoder.\nIntroduce an approximate posterior `q(z|x)`:\n`log p(x) = log E_q[ p(x,z) / q(z|x) ]`\nBy **Jensen's inequality** (log is concave):\n`log p(x) ≥ E_q[ log p(x,z) − log q(z|x) ] = E_q[ log p(x|z) ] − KL( q(z|x) ‖ p(z) )` = **ELBO**.\n- First term: expected reconstruction log-likelihood (e.g. MSE for Gaussian decoders, BCE for Bernoulli).\n- Second term: keeps the posterior close to the prior; for Gaussian q and standard normal p it has the closed form `−½ Σ (1 + log σ² − μ² − σ²)`.\nThe gap is exactly `log p(x) − ELBO = KL( q(z|x) ‖ p(z|x) )`, so maximising the ELBO both fits the data and makes q approximate the true posterior. Training maximises the ELBO with reparameterised samples.",
"k": [
"log p(x) intractable",
"Jensen's inequality",
"Reconstruction − KL",
"Gap = KL to true posterior"
],
"f": [
"Write the closed-form KL for a diagonal Gaussian.",
"What does β-VAE change?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "Why do standard Gaussian VAEs produce blurry images?",
"a": "Several reasons combine:\n1. **Pixel-wise Gaussian likelihood ≈ MSE loss:** when several sharp outputs are plausible for a latent, the MSE-optimal output is their **average**, which looks blurry. MSE does not reward perceptually sharp detail.\n2. **KL regularisation and a limited latent:** the KL term pushes posteriors to overlap with the prior, so each latent code corresponds to a spread of images; the decoder hedges.\n3. **Factorised decoder:** pixels are modelled as independent given z, so the decoder can't represent correlated fine textures.\n4. **Mode-covering objective:** maximum likelihood (forward KL) spreads probability mass to cover all modes rather than committing to one.\nFixes: perceptual and adversarial losses (VQGAN), more expressive decoders (autoregressive or diffusion decoders), hierarchical VAEs (NVAE), discrete latents (VQ-VAE), or using the VAE only as a compressor with a diffusion model in latent space, as Stable Diffusion does.",
"k": [
"MSE averages plausible outputs",
"KL forces overlap",
"Independent pixel likelihood",
"Perceptual/adversarial losses, latent diffusion"
],
"f": [
"How does VQGAN fix blurriness?",
"What is mode covering vs mode seeking?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What is posterior collapse in VAEs, and how do KL annealing and other techniques mitigate it?",
"a": "**Posterior collapse** happens when the encoder's posterior q(z|x) becomes equal to the prior for all x, so the latent carries **no information** and the KL term is ~0. The decoder ignores z and models the data on its own. It's common with powerful autoregressive decoders (LSTM or Transformer text VAEs, PixelCNN decoders) that can model x without help.\nMitigations:\n- **KL annealing:** start with KL weight β ≈ 0 and increase it gradually (linear or cyclical schedule), so the model first learns to use z for reconstruction before the KL pressure kicks in.\n- **Free bits:** don't penalise KL below a minimum number of nats per dimension, guaranteeing some information flow.\n- **Weaken the decoder:** word dropout in text VAEs, limited receptive field.\n- **Different objectives/architectures:** δ-VAE, aggressive encoder training, or **VQ-VAE** (discrete latents with no KL to a fixed prior).\nMonitor KL per latent dimension and mutual information between x and z to detect collapse.",
"k": [
"Latent ignored, KL → 0",
"Powerful decoders cause it",
"KL annealing, free bits",
"Weaken decoder, VQ-VAE"
],
"f": [
"Why are text VAEs especially prone?",
"What is cyclical annealing?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "How does a VQ-VAE work, and why are discrete image/audio tokenizers important for multimodal models?",
"a": "**VQ-VAE** replaces the continuous Gaussian latent with a **learned codebook** of K vectors.\n1. Encoder produces a grid of continuous vectors.\n2. Each vector is replaced by its **nearest codebook entry** (quantisation) → a grid of discrete indices.\n3. Decoder reconstructs from the quantised vectors.\nTraining: quantisation isn't differentiable, so gradients are copied from decoder input to encoder output (**straight-through estimator**). Loss = reconstruction + **codebook loss** (move code vectors toward encoder outputs, or use EMA updates) + **commitment loss** (keep encoder outputs near their chosen codes). Codebook collapse (few codes used) is handled with resets, EMA and lower-dimensional lookups.\n**Why it matters:** images and audio become **sequences of tokens**, so a Transformer can model them autoregressively like text: VQGAN + Transformer, DALL-E 1, neural audio codecs (EnCodec, SoundStream) behind speech and music generation, and unified multimodal LLMs that read and emit image or audio tokens.",
"k": [
"Nearest-codebook quantisation",
"Straight-through gradients",
"Codebook + commitment loss",
"Images/audio as tokens for Transformers"
],
"f": [
"What causes codebook collapse?",
"What does VQGAN add?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "What is mode collapse in GANs, and how do you address it?",
"a": "**Mode collapse** happens when the generator produces only a few kinds of outputs (e.g. the same face with small variations) instead of covering the full data distribution. The generator finds outputs that currently fool the discriminator and keeps producing them; the discriminator adapts, the generator jumps to another mode, and diversity never emerges.\nFixes:\n- **Better objectives:** Wasserstein GAN (WGAN-GP) gives smoother gradients related to distribution distance; hinge loss.\n- **Minibatch discrimination / minibatch standard deviation:** let the discriminator see statistics across a batch, so identical samples are easy to detect.\n- **Unrolled GANs:** generator optimises against future discriminator updates.\n- **Regularisation:** spectral normalisation, gradient penalties (R1), two time-scale learning rates (TTUR).\n- **Architecture/training tricks:** progressive growing, StyleGAN's design, larger batches, data augmentation (ADA).\n- **Conditional inputs** (class labels) spread outputs across modes.\nMeasure diversity with FID, precision/recall for generative models, or visual inspection across many seeds.",
"k": [
"Generator covers few modes",
"Cat-and-mouse dynamics",
"WGAN-GP, minibatch statistics, spectral norm",
"Measure with FID / recall"
],
"f": [
"Why does WGAN reduce mode collapse?",
"How do precision and recall for generative models work?"
],
"s": [
"R3_DC_GENAI",
"R3_GH_AMIT_ML",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What techniques improve the stability and convergence of GAN training? Explain WGAN and the gradient penalty.",
"a": "GAN training is a two-player minimax game; problems include vanishing generator gradients (discriminator too strong), oscillation and mode collapse.\n**Objective-level fixes:**\n- **Non-saturating generator loss:** maximise log D(G(z)) instead of minimising log(1 − D(G(z))), giving strong gradients early.\n- **WGAN:** the critic estimates the **Wasserstein-1 (Earth Mover's) distance**, which gives meaningful gradients even when distributions don't overlap. It requires the critic to be **1-Lipschitz**. The original used weight clipping, which limits capacity and causes poor optimisation.\n- **WGAN-GP:** instead adds a penalty `λ (‖∇D(x̂)‖₂ − 1)²` on random interpolations between real and fake samples, enforcing the Lipschitz constraint softly.\n**Other techniques:** spectral normalisation, R1 penalty on real data, TTUR (different learning rates for G and D), Adam with low β1, label smoothing, adaptive data augmentation, EMA of generator weights for sampling, careful architecture (no pooling, normalisation choices).\nMonitor FID over training rather than losses, which are not reliable progress indicators in GANs.",
"k": [
"Non-saturating loss",
"Wasserstein distance, 1-Lipschitz critic",
"Gradient penalty vs weight clipping",
"Spectral norm, TTUR, R1, EMA"
],
"f": [
"Why don't GAN losses show progress?",
"What divergence does the original GAN minimise?"
],
"s": [
"R3_DC_GENAI",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle",
"genai"
],
"x": [
"jr",
"mid"
],
"q": "What is conditional generation? Explain conditional GANs and how conditioning works in generative models.",
"a": "**Conditional generation** produces outputs given extra information c: a class label, text prompt, image, pose, or audio.\n**Conditional GAN (cGAN):** both generator and discriminator receive c. The generator models `p(x|c)` from noise z and c; the discriminator judges whether (x, c) is a real matching pair. So it must produce realistic **and** consistent samples (e.g. a \"7\" when asked for 7).\nConditioning mechanisms across models:\n- Concatenate a label embedding to the input or latent (early cGANs).\n- **Projection discriminator**, conditional batch norm / AdaIN (StyleGAN-like style injection).\n- **Cross-attention** to text embeddings (Stable Diffusion's U-Net/DiT).\n- **Spatial conditioning:** concatenating maps or ControlNet branches (edges, depth, pose).\n- **Classifier-free guidance** to strengthen adherence in diffusion.\n- Paired image-to-image: Pix2Pix (cGAN with L1 loss).\nApplications: class-conditional synthesis, text-to-image, super-resolution, inpainting, style transfer, controllable voice synthesis.",
"k": [
"Model p(x|c)",
"cGAN: G and D both see c",
"Cross-attention, AdaIN, ControlNet",
"Guidance strengthens conditioning"
],
"f": [
"How does Pix2Pix use conditioning?",
"How is text conditioning done in Stable Diffusion?"
],
"s": [
"R3_DC_GENAI"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "Compare Pix2Pix and CycleGAN. Why does CycleGAN need a cycle-consistency loss?",
"a": "Both translate images from domain A to domain B (sketch → photo, day → night).\n**Pix2Pix** needs **paired** data (each input image has its exact target). It's a conditional GAN with:\n- A U-Net generator.\n- A **PatchGAN** discriminator that judges realism of local patches (sharp textures).\n- An **L1 loss** to the ground-truth target for overall correctness.\n**CycleGAN** works with **unpaired** data (a set of horses and a set of zebras). With only adversarial losses, the generator could map any horse to *any* realistic zebra, ignoring the input's content; many mappings fool the discriminator.\n**Cycle consistency:** two generators G: A→B and F: B→A, with loss `‖F(G(a)) − a‖₁ + ‖G(F(b)) − b‖₁`. Translating and translating back must recover the original, which forces G to preserve content and structure. An optional identity loss preserves colours.\nLimitations: CycleGAN struggles with large geometric changes (cat → dog shape). Diffusion-based image editing now handles many of these tasks.",
"k": [
"Pix2Pix: paired, L1 + PatchGAN",
"CycleGAN: unpaired, two generators",
"Cycle loss preserves content",
"Struggles with geometric changes"
],
"f": [
"What is a PatchGAN?",
"When would you choose diffusion editing instead?"
],
"s": [
"R3_TP_GENMODELS",
"R3_GH_AMIT_ML"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What innovations made StyleGAN produce high-quality, controllable images?",
"a": "1. **Mapping network:** an 8-layer MLP maps the input noise z to an intermediate latent **w**. The w space is less entangled than z, because it doesn't have to follow a fixed Gaussian shape, so directions in w correspond better to attributes (age, pose, lighting).\n2. **Style injection via AdaIN** (StyleGAN1): at each resolution, w is transformed into per-channel scale and bias that modulate normalised feature maps. Coarse layers control pose and shape, middle layers features, fine layers colour and texture. StyleGAN2 replaced AdaIN with **weight demodulation** to remove \"droplet\" artefacts.\n3. **Constant learned input** instead of feeding z at the bottom.\n4. **Per-layer noise inputs** for stochastic detail (hair, freckles).\n5. **Style mixing regularisation:** using different w's at different layers improves disentanglement and allows mixing.\n6. **Truncation trick:** sampling w closer to the average trades diversity for quality.\n7. StyleGAN2/3: path-length regularisation, no progressive growing, alias-free design (StyleGAN3).\nUses include face generation, editing via latent directions and GAN inversion.",
"k": [
"Mapping network to w space",
"AdaIN / modulation per layer",
"Noise inputs, style mixing",
"Truncation trick"
],
"f": [
"What is GAN inversion?",
"Why is w less entangled than z?"
],
"s": [
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "E",
"r": [
"research",
"mle",
"genai"
],
"x": [
"fresher",
"jr"
],
"q": "What is the latent space in generative models, and why is it important?",
"a": "A **latent space** is a lower-dimensional space of hidden variables from which a model generates data. Each point is a compressed representation; the decoder or generator maps it to an output (image, audio, text).\nWhy it matters:\n- **Generation:** sample a latent point and decode it to get a new example (VAEs, GANs).\n- **Smoothness:** in a well-structured space, nearby points give similar outputs and interpolation gives meaningful blends (morphing faces).\n- **Semantic directions:** moving along certain directions changes attributes (smile, age), enabling editing; vector arithmetic works like word embeddings.\n- **Efficiency:** latent diffusion (Stable Diffusion) runs the expensive diffusion process in a compressed latent (e.g. 64×64×4 instead of 512×512×3), making it much faster.\n- **Representation learning:** latents serve as features for search, clustering and anomaly detection.\nQuality depends on the training objective: VAE KL regularisation and StyleGAN's mapping network aim to make the space continuous and disentangled.",
"k": [
"Compressed hidden representation",
"Sample → decode",
"Interpolation and semantic directions",
"Latent diffusion efficiency"
],
"f": [
"How would you find a 'smile' direction?",
"Why does diffusion in latent space save compute?"
],
"s": [
"R3_DC_GENAI",
"R3_GH_AMIT_ML",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
"r": [
"research",
"mle"
],
"x": [
"jr",
"mid"
],
"q": "What is the noise schedule in diffusion models? Compare linear and cosine schedules.",
"a": "The **noise schedule** defines how much noise is added at each forward step t, through `β_t` (per-step variance) or equivalently the cumulative signal level `ᾱ_t = Π(1 − β_s)`. Thanks to Gaussian properties, `x_t = sqrt(ᾱ_t)·x_0 + sqrt(1 − ᾱ_t)·ε`, so any step can be sampled directly in closed form.\n- **Linear schedule** (original DDPM): β grows linearly, e.g. from 1e-4 to 0.02 over 1,000 steps. For low-resolution images, it destroys information too quickly: the last many steps are almost pure noise and contribute little to learning.\n- **Cosine schedule** (Improved DDPM): defines ᾱ_t with a cosine curve so signal decays more gradually, spending more steps at intermediate noise levels; improves likelihood and sample quality, especially at low resolution.\nOther considerations: higher-resolution images need schedules shifted toward more noise (since neighbouring pixels are correlated); zero terminal SNR fixes brightness bias; samplers can use fewer steps than training with a respaced schedule. The schedule is often described by the **signal-to-noise ratio** `SNR(t) = ᾱ_t / (1 − ᾱ_t)`.",
"k": [
"β_t / ᾱ_t define noise per step",
"Closed-form x_t sampling",
"Linear destroys info too fast",
"Cosine more gradual; SNR view"
],
"f": [
"Why do high-resolution images need shifted schedules?",
"What is zero terminal SNR?"
],
"s": [
"R3_AV_GENAI50",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "M",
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
"q": "Explain the architecture of Stable Diffusion (latent diffusion). How does the text prompt control the image?",
"a": "Latent diffusion has three main parts:\n1. **VAE (autoencoder):** compresses a 512×512×3 image to a latent of about 64×64×4 (8× downsampling) and decodes latents back to pixels. Diffusion runs in this latent space, cutting compute by ~48× versus pixel space while keeping perceptual detail.\n2. **Denoising network:** a U-Net (SD 1.x/2.x/XL) or a **Diffusion Transformer / MM-DiT** (SD3, FLUX) that predicts the noise (or velocity) in the latent at timestep t; timestep is injected via embeddings.\n3. **Text encoder:** CLIP text encoder (SD 1.x), OpenCLIP/two encoders (SDXL), plus T5 in SD3/FLUX. It turns the prompt into token embeddings.\n**Text control:** the denoiser's layers use **cross-attention** where image latent features are queries and text embeddings are keys/values (MM-DiT instead runs joint attention over text and image tokens). **Classifier-free guidance** amplifies the difference between conditional and unconditional predictions to follow the prompt more strongly.\n**Generation:** start from random latent noise, run the sampler (DDIM, DPM-Solver, Euler) for 20–50 steps, decode with the VAE.",
"k": [
"VAE latent compression",
"U-Net/DiT denoiser with timestep",
"Cross-attention to text embeddings",
"CFG + sampler steps"
],
"f": [
"Why is latent diffusion cheaper?",
"What changed in SD3/FLUX?"
],
"s": [
"R3_AV_GENAI50",
"R3_TP_GENMODELS"
]
},
{
"t": "multimodal",
"d": "H",
"r": [
"research",
"mle"
],
"x": [
"mid",
"sr"
],
"q": "What is classifier-free guidance, how is it trained, and what does the guidance scale trade off?",
"a": "**Classifier guidance** (earlier) steered sampling with gradients from a separate classifier trained on noisy images: extra model, extra cost.\n**Classifier-free guidance (CFG):**\n- **Training:** train one denoiser on both conditional and unconditional inputs by randomly **dropping the condition** (replacing the text with an empty/null embedding) for ~10–20% of examples.\n- **Sampling:** at each step compute both predictions and extrapolate:\n  `ε̂ = ε_uncond + w · (ε_cond − ε_uncond)`\n  (w = 1 is plain conditional; typical w = 5–9 for SD 1.x.)\n**Guidance scale trade-off:** higher w → images match the prompt more closely and look sharper, but **less diverse**, oversaturated and with artefacts at very high values; lower w → more diversity and naturalness, weaker prompt adherence. It's essentially a fidelity/diversity (precision/recall) knob.\nCosts: two forward passes per step (batched together). Negative prompts replace the unconditional embedding with an embedding of unwanted content. Guidance-distilled models (e.g. some FLUX variants) bake CFG in to save compute.",
"k": [
"Drop condition during training",
"Extrapolate cond vs uncond",
"Scale = fidelity vs diversity",
"Negative prompts, 2× compute"
],
"f": [
"How do negative prompts work under CFG?",
"Why must classifier guidance use a noise-aware classifier?"
],
"s": [
"R3_TP_GENMODELS"
]
}
]);
