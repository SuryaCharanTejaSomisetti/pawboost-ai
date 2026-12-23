# PawBoost AI — 3-Minute YouTube Walkthrough Script
*Structured for the PetFinder.my – AI Fur Good Top-100 video screening rubric.*

- **Target length:** `2:50 – 3:00` (180 seconds max)
- **Format:** Clean screen recording (1080p) + crisp voiceover + one real pet photo ready on Desktop + one non-pet photo (e.g., mug or car) for the edge-case proof.

---

### [0:00 – 0:20] Hook & Problem
**Visual:** Open the live PawBoost AI landing page showing the Hero, live simulated counter, and 92/5/3 split bar.
**Voiceover:**
> "Thousands of rescued dogs and cats on PetFinder.my wait weeks simply because rushed shelter photos and short bios don’t grab attention — and shelters don’t have budgets for physical merch or pricey AI APIs. Meet **PawBoost AI**: a browser-side fundraising studio that turns everyday pet photos into verified micro-donations at near-zero operating cost."

### [0:20 – 1:05] Core ML Hook on Fresh Inputs (30% ML + 20% Fresh Inputs)
**Visual:** Scroll to **AI Analyzer Studio**. Click upload and drop a **fresh real dog or cat photo** (not a preset). Briefly show the MobileNetV2 pet gate badge, Adoption Readiness & Pawpularity gauges, top log-odds drivers, and plain-English tips.
**Voiceover:**
> "Every photo stays 100% in the browser — zero server uploads and zero live PetFinder.my scraping. Under the hood, two lightweight models trained in our public Kaggle Notebook — a calibrated Logistic Regression for Adoption Readiness and a Ridge model on 14 Canvas-parity photo descriptors for Pawpularity — run in milliseconds as under 6 kilobytes of pure JSON. A lazy-loaded MobileNetV2 gate confirms this is really a pet. Next, PawBoost translates the model’s actual weights into plain-English tips and drafts a warm story with a smart micro-goal tier — no expensive LLM calls."

**Visual (Quick edge-case proof, ~8s):** Drop a non-pet photo (e.g., coffee mug) to show the amber MobileNetV2 warning, then switch back to the pet photo.
**Voiceover:**
> "If someone uploads a non-pet photo or oversized file, it catches it gracefully instead of breaking or generating nonsense."

### [1:05 – 1:50] Digital Fundraising Flow & Simulated Receipt (30% Fundraising)
**Visual:** Click **Unlock “Furever Share Card” ($1–$5 Simulated)** → pick `$2` → type a supporter name → click **Simulate $2.00 Payment & Generate Card** → show the rendered 1080×1350 PNG poster, exact 92/5/3 receipt, and download button. Close modal and click **Verify Share & Trigger $1.00 Sponsor Match**.
**Voiceover:**
> "There are no shirts, shipping, or logistics. Supporters pick a $1 to $5 simulated gift to unlock a custom, downloadable 1080-by-1350 Furever Share Card — clearly labeled Simulated for Demo — with an exact receipt showing 92% to shelters, 5% hosting reserve, and 3% estimated gateway fee. Passing our integrity check also lets a verified share unlock a simulated $1 sponsor match."

### [1:50 – 2:20] Bot & Abuse Safeguards
**Visual:** Scroll to **Bot & Abuse Safeguard Sandbox**. Toggle **Simulate Duplicate Photo (dHash Match)** and **Simulate Bot Share-Spam Burst** — show risk score jump to `BLOCKED` and scroll briefly up to confirm the Sponsor Match button paused automatically.
**Voiceover:**
> "To protect sponsor funds from spam, PawBoost combines a hidden honeypot field, 64-bit Canvas perceptual image hashing to block duplicate photos, a sliding-window velocity limiter, and the AI pet gate. Toggle a duplicate photo or bot burst here and you can watch sponsor matching lock automatically."

### [2:20 – 2:45] Unit Economics & Kaggle Notebook Parity (10% Cost)
**Visual:** Scroll to **Economics Dashboard**. Slide MAU from `1,000` to `10,000`, highlighting Cost per 1,000 MAU vs. typical LLM API apps. Briefly flash `ml_notebook/notebook.py` export summary.
**Voiceover:**
> "Because inference runs client-side and hosting fits on free static CDNs, operating cost per 1,000 active users stays near $0 to $1 per month — over 98% cheaper than a chained Vision-LLM pipeline. And our public Kaggle Notebook trains, benchmarks, and exports the exact JSON weights running on this page."

### [2:45 – 3:00] Closing
**Visual:** Show the **Transparency Ledger** and Hero summary.
**Voiceover:**
> "Low cost, honest ML, zero scraping, real anti-abuse protection — PawBoost AI helps every pet get seen and funded. Thank you for watching!"
