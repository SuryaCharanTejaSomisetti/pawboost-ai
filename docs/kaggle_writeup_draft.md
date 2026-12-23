# PawBoost AI: Browser-Side Micro-Fundraising Studio for PetFinder.my

**Hackathon:** PetFinder.my – AI Fur Good  
**Category:** Digital Fundraising · Applied ML · Near-Zero Cost Deployment  

---

## 1. Problem & Motivation

Every day, animal shelters and independent rescuers across Malaysia upload listings of rescued dogs and cats hoping to reach adopters and cover basic intake costs — food, deworming, starter vaccinations, and urgent vet care. Two practical bottlenecks hold back small rescuers:

1. **Visibility Inequality:** Well-lit, close-up portraits paired with detailed temperament stories attract disproportionately faster adoption inquiries, while hurried shelter snapshots and sparse bios linger for months.
2. **Unsustainable Fundraising Mechanics:** Physical merchandise (t-shirts, stickers, mugs) introduces inventory risk, packaging waste, and shipping overhead that eats up micro-gifts. Meanwhile, modern AI fundraising prototypes often chain cloud GPUs and multi-step LLM API calls that cost dollars per hundred visitors — draining the very margins meant for animals.

**PawBoost AI** solves both problems in one standalone, mobile-friendly web app. Any pet lover or rescuer can upload a fresh photo, receive an honest **Adoption Readiness** and **Pawpularity Boost** analysis directly in the browser, get plain-English improvement tips, and convert that moment into a **100% digital, verified micro-donation** via a downloadable **Furever Share Card** or **sponsor-matched verified share** — all while operating at **~$0–$1 per 1,000 monthly active users**.

---

## 2. Strict Compliance & Zero-Scraping Design

- **Zero Live Scraping:** PawBoost AI never scrapes, queries, or automates requests against the live PetFinder.my website or mobile app. All sample presets are static synthetic illustrations, and all live scoring runs solely on fresh user-supplied inputs.
- **Privacy First:** Uploaded pet photos are processed exclusively inside the user’s browser via HTML5 Canvas. No images or personal data leave the device.
- **Simulated Money Clearly Labeled:** All checkout flows, sponsor hooks, and ledger receipts are explicitly marked **`SIMULATED FOR DEMO`** with no real payment credentials or hardcoded secrets anywhere in the codebase.

---

## 3. Method & Machine Learning Architecture

Instead of wrapping an expensive black-box LLM prompt, we engineered a **two-model, exact-parity browser inference pipeline** paired with a lazy-loaded vision gate:

### Model A — Adoption Readiness Classifier (`adoption_model.json`, 2.6 KB)
- **Dataset:** Designed for the public **PetFinder.my Adoption Prediction** schema (`train.csv`, 14,993 rows; binary target `AdoptionSpeed <= 2` representing fast adoption within 30 days). A deterministic PetFinder-schema synthetic generator inside `ml_notebook/notebook.py` provides an offline fallback when Kaggle datasets aren't mounted locally.
- **Features (20 tabular + description signals):** Species, log age, puppy/kitten and senior indicators, mixed-breed status, gender, maturity size, fur length, vaccination/deworming/sterilization flags, health severity, coat color count, photo count, zero-fee flag, log fee, log description length, named flag, and regex-counted positive temperament and urgency keyword totals.
- **Exported Model:** `StandardScaler` + calibrated `LogisticRegression` exported as exact JSON weights. Using an interpretable linear classifier provides **exact additive log-odds feature attributions** right in TypeScript — allowing the UI to explain *why* a pet scored high or low rather than guessing with hallucinated text.

### Model B — Pawpularity Photo-Quality Regressor (`pawpularity_model.json`, 2.4 KB)
- **Dataset:** Designed for the public **PetFinder.my – Pawpularity Contest** image dataset (`train.csv` + JPG images, 9,912 rows, target 1–100), with a deterministic parity fallback for local runs.
- **Exact Python ↔ Canvas Feature Parity (14 descriptors):** Both `notebook.py` (PIL/NumPy) and `frontend/src/lib/ml/imageFeatures.ts` (HTML5 Canvas) resize images bilinearly to `128×128` RGB and compute identical descriptors: Rec.709 luminance mean and contrast std, log discrete 4-neighbor Laplacian sharpness variance, HSV saturation mean, gradient edge density, center-vs-border contrast ratio, color warmth balance, clamped aspect ratio, log megapixel resolution, center-vs-border brightness delta, highlight/shadow clipping fraction, species context, close-up framing flag, and social-feed square crop indicator.
- **Exported Model:** `StandardScaler` + regularized `Ridge(alpha=25.0)` regression exported directly as JSON weights plus training ideal ranges for each photo metric.

### Lazy Client-Side Vision Gate (`petGate.ts`)
To handle arbitrary fresh uploads honestly, the app lazily loads quantized **MobileNetV2 (`@tensorflow/tfjs` + `@tensorflow-models/mobilenet`, alpha `0.5`)** *only when a real photo is uploaded*. It verifies whether the image actually depicts a dog, cat, or small pet — flagging non-pet uploads (cars, mugs, screenshots) with a clear warning — and gracefully falls back to deterministic Canvas heuristics if offline or CDN-blocked.

### Deterministic Story & Smart Micro-Goal Engine
Zero LLM tokens are spent drafting copy. Using calibrated Adoption Readiness, health status, and missing medical checkboxes, the deterministic engine selects a concrete micro-goal tier (`$3` 2 days of meals, `$15` deworming & checkup, `$25` starter vaccination pack, or `$40` urgent vet recovery fund) and composes a warm, accurate rescue story directly from user facts and model attributions.

---

## 4. Validation, Baselines & Honest Error Analysis

All training runs use fixed seeds (`SEED = 42`), stratified splits (`80/20` holdout) plus `5-fold StratifiedKFold` cross-validation on Adoption Readiness, and honest dummy baselines. On the reproducible local verification run bundled in `frontend/public/models/`:

| Task | Model | Holdout Metric(s) | Baseline Comparison |
| :--- | :--- | :--- | :--- |
| **Adoption Readiness** | Dummy Prior Baseline | ROC-AUC `0.5000` · PR-AUC `0.7256` · Brier `0.1991` | Reference |
| **Adoption Readiness** | **LogisticRegression (Exported)** | **ROC-AUC `0.7384`** · PR-AUC `0.8749` · F1 `0.8495` · Brier `0.1692` | +0.2384 AUC over dummy (5-fold CV: `0.7273 ± 0.0195`) |
| **Adoption Readiness** | GradientBoosting (Benchmark) | ROC-AUC `0.7283` · PR-AUC `0.8725` · Brier `0.1735` | Linear model generalizes cleanly with exact attribution |
| **Pawpularity Score** | Dummy Mean Baseline | RMSE `15.0948` · MAE `12.0796` | Reference |
| **Pawpularity Score** | **Ridge Parity (Exported)** | **RMSE `13.6371`** · MAE `10.8808` | −1.46 RMSE vs mean predictor |
| **Pawpularity Score** | GradientBoosting (Benchmark) | RMSE `13.8840` · MAE `11.0264` | Ridge wins on bias-variance + size (`2.4 KB`) |

**Honest Error Analysis & Real-World Note:**
- Because the local repo ships with **deterministic synthetic fallback exports** (`data_source` explicitly marked inside `model_manifest.json`), judges can run the full app immediately without Kaggle credentials. When executed on Kaggle with the real PetFinder.my datasets attached, the script swaps automatically to the real CSVs and images and updates `model_manifest.json` with SHA-256 checksums.
- Subgroup error inspection reveals higher uncertainty on **senior pets (≥7 yrs)**, **injured/medical cases**, and **zero-photo listings** (mean `|error| ~0.41–0.44` vs `0.27` for puppies/kittens). Rather than hiding that variance, PawBoost turns high-uncertainty/urgent pets into **higher-impact micro-goal tiers** (`$15–$40`).
- On real Pawpularity images, pure lighting/sharpness descriptors capture ~5–10% less visual signal than large vision transformers or fine-tuned MobileNetV2 embeddings (an expected `~0.5–1.2` RMSE gap). We deliberately trade a small offline accuracy gap for **5 KB model weight, sub-10 ms mobile inference, and `$0` GPU cost**.

---

## 5. Digital Fundraising Flow & Transparency Split

PawBoost eliminates physical logistics completely with two digital micro-fundraising loops:
1. **Premium Digital “Furever Share Card” (`$1–$5` Simulated):** Supporters pick an amount, preview the exact fund split, and unlock a downloadable **1080×1350 PNG rescue poster** generated via HTML5 Canvas — ready for WhatsApp, Instagram Stories, or community groups.
2. **Sponsor-Matched Verified Shares (`$1.00` Simulated):** Completing a share on a listing that passes integrity verification unlocks a demo sponsor-pool bonus match.

Every simulated receipt shows the exact split:
- **92%** earmarked directly for Shelter / Rescuer care
- **5%** Platform & hosting sustainability reserve
- **3%** Estimated payment gateway processing fee

---

## 6. Practical Bot & Abuse Safeguards

Public micro-donation and sponsor-match campaigns are magnets for click farms and duplicate-photo abuse. PawBoost implements four zero-cost, auditable safeguards directly in the demo:
1. **Perceptual Image Hashing (`64-bit dHash`):** Computes a 9×8 grayscale difference hash on Canvas and measures Hamming distance against previously submitted hashes (`<=2` flags exact/near-exact duplicates; `<=7` flags minor crops/re-compressions).
2. **Sliding-Window Velocity & Rate Limiter:** Tracks action cadence in a 60-second window, flagging rapid bursts (`>=5` actions or `<1.8s` average interval) and pausing actions at `>=8`.
3. **Hidden Honeypot Trap Field:** An invisible form input ignored by human users catches automated autofill bots immediately.
4. **AI Pet Content Gate:** Excludes non-pet images (screenshots, objects, memes) from automatic sponsor matching.

Judges can test all three attack vectors interactively inside the **Bot & Abuse Safeguard Sandbox** panel and verify that the Sponsor Match button locks automatically when risk crosses the threshold.

---

## 7. Unit Economics: Cost per 1,000 Active Users

| Line Item (Monthly, 1,000 MAU) | PawBoost AI (Browser-Side) | Typical Chained Vision-LLM App |
| :--- | :---: | :---: |
| Static Hosting & CDN (Vercel / Netlify / GH Pages free tier) | `$0.00` | `$18.00` (small VM / API server) |
| Amortized Custom Domain (~$12/yr) | `$1.00` | `$1.00` |
| ML / AI Inference (`2.5` analyses/user = `2,500` runs) | **`$0.00`** | `$30.00` (`$0.012`/chained call) |
| **Total Monthly Cost / 1,000 MAU** | **`~$1.00`** (`$0.00` on subdomain) | **`~$49.00`** |

At a conservative **4.5% conversion** (`45` Share Card unlocks × `$2.50` avg = `$112.50` gross) plus **8% verified sponsor matches** (`$80.00`), the interactive Economics Dashboard projects **~$183.50 delivered to shelters** and **+$4.63 platform net margin** even at just 1,000 monthly active users — sustainable from day one without burning donor dollars on cloud GPUs.

---

## 8. Limitations & Production Roadmap

- **Simulated Persistence:** The hackathon build uses browser `localStorage` for zero-setup judging. Production would pair the exact same frontend with a free-tier backend (e.g., Supabase Postgres + server-side rate limiting/Turnstile) so dHash deduplication, sponsor caps, and receipts are globally enforced across devices.
- **Payment Rails:** Live Malaysia deployment would integrate FPX/DuitNow QR and Stripe webhooks with KYC-verified shelter payout accounts (explicitly keeping zero money handled before legal compliance).
- **Model Retraining:** Real Kaggle-run artifacts can be dropped straight into `frontend/public/models/` without changing a single line of frontend code.

---

*Built with care for **PetFinder.my – AI Fur Good**. Zero live scraping. Zero hardcoded secrets. Near-zero cost.*
