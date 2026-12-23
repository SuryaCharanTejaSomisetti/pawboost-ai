# PawBoost AI — Kaggle Notebook Blueprint

This directory contains the reproducible training and evaluation script (`notebook.py`) for **PawBoost AI**, designed for the **PetFinder.my - AI Fur Good** hackathon.

## Zero Scraping & Zero Credentials
- **Never** scrapes or calls the live PetFinder.my website or API.
- **No hardcoded secrets** or Kaggle API keys anywhere in this folder.
- When run inside Kaggle with the public datasets attached, it automatically loads:
  - `/kaggle/input/petfinder-adoption-prediction/train/train.csv`
  - `/kaggle/input/petfinder-pawpularity-score/train.csv` and `train/*.jpg`
- When run locally without Kaggle datasets attached, it transparently switches to a **deterministic synthetic PetFinder-schema fallback** so the entire pipeline (training, CV, error analysis, and exact JSON artifact export) executes end-to-end.

## Quick Start (Local)
```bash
pip install -r requirements.txt
python notebook.py
```

By default, running `notebook.py` exports exact browser-ready JSON artifacts to:
- `../frontend/public/models/adoption_model.json`
- `../frontend/public/models/pawpularity_model.json`
- `../frontend/public/models/model_manifest.json`

## Running on Kaggle
1. Create a new public Kaggle Notebook.
2. Attach the two public datasets (if available in your competition workspace):
   - **PetFinder.my Adoption Prediction**
   - **PetFinder.my - Pawpularity Contest**
3. Convert `notebook.py` to `.ipynb` using Jupytext (`jupytext --to notebook notebook.py`) or paste each `# %%` cell into Kaggle.
4. Run all cells and download the generated JSON files from `/kaggle/working/exported_models/` into `frontend/public/models/`.
5. Commit and push — the website will display the updated validation metrics, training source, and version hash from `model_manifest.json`.
