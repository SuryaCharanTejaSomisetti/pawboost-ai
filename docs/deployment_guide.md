# PawBoost AI — Free Deployment & Demo Guide

This guide takes you from the local repo to a live, `$0/month` public deployment ready for **PetFinder.my - AI Fur Good** judging.

## 1. Local Development & Verification

```bash
# Optional: regenerate exported model JSON artifacts from the Kaggle Notebook script
cd ml_notebook
pip install -r requirements.txt
python notebook.py

# Start the web app
cd ../frontend
npm install
npm run dev
```

To verify the production bundle locally:
```bash
cd frontend
npm run build
npm run preview
```

---

## 2. Create a Public GitHub Repository

1. Push the root folder (`frontend/`, `ml_notebook/`, `docs/`) to a new public GitHub repo (e.g. `pawboost-ai-petfinder`).
2. Confirm **zero secrets** are committed (this project requires no `.env` files, API keys, or passwords).
3. Verify `frontend/public/models/adoption_model.json`, `pawpularity_model.json`, and `model_manifest.json` are committed so the deployed app runs the exact trained artifacts.

---

## 3. Free Hosting Options (Pick One)

### Option A: Vercel Free Tier (Fastest — 2 minutes)
1. Sign in to [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** and select your repo.
3. Set **Root Directory** to `frontend`.
4. Build settings (auto-detected):
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Click **Deploy**. You'll get a permanent HTTPS URL (`https://pawboost-ai.vercel.app`) with global CDN caching at `$0/month`.

### Option B: Netlify Free Tier
1. Sign in to [netlify.com](https://netlify.com) → **Add new site → Import from Git**.
2. Set **Base directory**: `frontend`, **Build command**: `npm run build`, **Publish directory**: `frontend/dist`.
3. Deploy — HTTPS and CDN are included free (100 GB/mo bandwidth).

### Option C: GitHub Pages (100% Free Forever)
Because `frontend/vite.config.ts` already sets `base: './'`, the built `frontend/dist` folder runs cleanly under any repo subpath (`https://<user>.github.io/<repo>/`).
1. Run `npm --prefix frontend run build`.
2. Publish `frontend/dist` via a standard GitHub Actions `deploy-pages` workflow.

---

## 4. Refreshing Models With Your Real Kaggle Run

1. Open Kaggle and attach:
   - `petfinder-adoption-prediction`
   - `petfinder-pawpularity-score`
2. Paste `ml_notebook/notebook.py` (or upload via Jupytext as `.ipynb`).
3. Run all cells and download the 3 generated JSON files from `/kaggle/working/exported_models/`:
   - `adoption_model.json`
   - `pawpularity_model.json`
   - `model_manifest.json`
4. Replace the files in `frontend/public/models/` and push. The Hero card automatically displays the updated SHA-backed version and validation metrics.

---

## 5. Pre-Submission Judge Checklist

- [ ] Upload a real **dog or cat photo** → verify MobileNetV2 gate confirms pet + live Pawpularity score + tips appear.
- [ ] Upload a **non-pet image** (e.g., coffee mug or laptop) → verify graceful warning appears.
- [ ] Upload a **>12 MB or non-image file** → verify clean error message without crashing.
- [ ] Unlock a **$2 Furever Share Card** → verify `"SIMULATED FOR DEMO"` label, 92/5/3 split receipt, and downloadable 1080×1350 PNG.
- [ ] Toggle **Duplicate Photo**, **Bot Burst**, and **Honeypot** in Anti-Abuse panel → confirm Sponsor Match button automatically disables and shows risk score.
- [ ] Drag MAU slider on **Economics Dashboard** → confirm cost per 1,000 MAU stays near `$0–$1`.
- [ ] Confirm **zero live PetFinder.my scraping** and **zero hardcoded credentials**.
