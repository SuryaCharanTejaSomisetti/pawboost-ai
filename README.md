# PawBoost AI

**Low-cost, ML-powered digital fundraising web app built for the [PetFinder.my - AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good) Kaggle hackathon.**

PawBoost AI turns everyday pet-lover moments into verified micro-donations for PetFinder.my, animal shelters, and individual rescuers—with **zero physical merchandise**, **zero live scraping**, and **near-zero running costs**.

---

## Live Demo
- **Web App:** https://pawboost-ai.vercel.app
- **Repository:** https://github.com/SuryaCharanTejaSomisetti/pawboost-ai

---

## Key Features
- **Client-Side ML Scoring:** Upload a fresh pet photo and profile details to get an instant **Adoption Readiness & Pawpularity Boost Score**, plain-English improvement tips, and smart micro-fundraising goals.
- **Digital-Only Fundraising:** Unlock a downloadable **Furever Share Card** / rescue poster via a simulated micro-donation ($1–$5), with transparent receipt splits (e.g., 92% to Shelter/Rescuer). *(All payments and sponsor hooks are clearly labeled as SIMULATED FOR DEMO.)*
- **Bot & Abuse Safeguards:** Built-in checks (duplicate-image hashing / dHash and spam-burst detection) protect sponsor-matched donation budgets from abuse.
- **Unit Economics Dashboard:** Interactive calculator comparing monthly hosting + inference cost per 1,000 active users against expected funds raised.

---

## Repository Structure
- `frontend/` — React + Vite + Tailwind CSS web app (deployed on Vercel)
- `ml_notebook/` — Reproducible data analysis, model validation, baseline comparisons, error analysis, and model export code for Kaggle
- `docs/` — Supporting documentation, writeup draft, and demo notes

---

## Run Locally
```bash
cd frontend
npm install
npm run dev
