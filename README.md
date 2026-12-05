# VERIN — Alternative Credit Infrastructure & Digital Halkhata

**Team:** **3 Idiots**  
**Project:** **VERIN** (*Verified Rin / ঋণ*)  
**Competition:** Aethermind 2026 National Innovation Challenge · Hosted by BRAC University Computer Club (BUCC)  
**Category:** 2.4 Fintech & Financial Inclusion (*No Credit History for Low-Income Workers*)  
**UN SDG Alignment:** **SDG Target 8.10** (*Indicator 8.10.2: Proportion of adults with a financial institution or mobile-money-service account*)  
**License:** MIT License (Open Source)

### Round 1 Submission Links (All Public)
- **Live Frontend Prototype:** [https://verin-self.vercel.app/](https://verin-self.vercel.app/)
- **Interactive Pitch Deck Viewer:** [https://verin-self.vercel.app/pitch-deck](https://verin-self.vercel.app/pitch-deck)
- **Lean Canvas / Pitch Deck PDF (Google Drive):** [https://drive.google.com/file/d/1LpKPch2NBv1N4RQo1dpdL6j1AucpnAw9/view](https://drive.google.com/file/d/1LpKPch2NBv1N4RQo1dpdL6j1AucpnAw9/view)
- **3-Minute Video Pitch (YouTube):** [https://www.youtube.com/watch?v=AZFj_yaHpEw](https://www.youtube.com/watch?v=AZFj_yaHpEw)
- **Public Code Repository (GitHub):** [https://github.com/mahdiebene/VERIN-AetherMind](https://github.com/mahdiebene/VERIN-AetherMind)

> **VERIN** (*Verified Rin* — where **Rin / ঋণ** means *loan* in Bangla) is a B2B2C alternative credit underwriting platform and free bilingual Digital Halkhata that turns everyday micro-merchant cashflows, Mobile Financial Services (MFS) velocity, and utility payment records into auditable, bank-grade credit dossiers for licensed banks and MFIs in Bangladesh.

---

## Round 1 Compliance Notice (Aethermind 2026 Section 3.2 & 5.3)

Prior to **December 11, 2026 at 12:00 PM**, this public repository strictly contains **only the static Round 1 frontend UI prototype and project documentation**.

- **Zero backend server code** is included in this repository during Round 1.
- **Zero database schemas or external API integrations** are included during Round 1.
- **Zero live AI/ML model training or inference code** is included during Round 1.
- All merchant records, ledger transactions, and credit score breakdowns in the Round 1 prototype are **deterministic client-side sample fixtures and pure UI calculation helpers** built solely to demonstrate the core user flows.
- Full backend, database, OCR, anti-gaming, and calibrated ML scoring implementation will begin strictly on **December 11, 2026 after 12:00 PM** during the 10-day Round 3 build window.

---

## The Problem

Bangladesh has **7.2M–7.8M MSMEs** contributing roughly **34% of national GDP** and employing ~19 million people. Yet micro-enterprises (92.6% of all MSMEs) receive only **~14% of formal MSME credit**, leaving an estimated **$2.8 billion financing gap** (IFC / LightCastle Partners). Small shopkeepers (*mudi dokans*), street vendors, and rural micro-merchants operate primarily in cash and Mobile Financial Services without land collateral, formal salary slips, or Credit Information Bureau (CIB) histories—forcing them into predatory informal loans (*dadon*) at 60–120% APR or chronic inventory stockouts.

---

## The VERIN Solution

VERIN operates as **zero-license-friction B2B2C credit infrastructure**:

1. **Merchant Digital Halkhata (`৳0` for merchants, EN / বাংলা):**
   - Simple 3-tap daily logging for Cash Sales (*নগদ বিক্রি*), Customer Credit (*বাকি*), and Credit Collections (*বাকি আদায়*).
   - Consent-based verification feed for MFS receipts (bKash / Nagad) and utility bills (DESCO / DPDC / Palli Bidyut).
   - Transparent **Verin Score (300–900)** with actionable coaching tips and a collateral-free working-capital **Loan Planner**.
2. **Bank & MFI Underwriter Console (B2B SaaS + API):**
   - Searchable, filterable applicant queue across districts and risk bands (Tier A–D).
   - **Explainable Credit Dossier** with factor-by-factor point attributions, anti-gaming data integrity checks, an interactive **What-If Sensitivity Simulator**, and one-click Approve / Request Field Check / Decline workflow.

---

## UN SDG Target 8.10 Alignment

- **Target 8.10:** *Strengthen the capacity of domestic financial institutions to encourage and expand access to banking, insurance and financial services for all.*
- **Indicator 8.10.2:** *Proportion of adults (15 years and older) with an account at a bank or other financial institution or with a mobile-money-service provider* (alongside **Indicator 8.10.1** on physical branch/ATM reach).
- **Measurable Impact:** Per Bangladesh Bank NFIS, 64.5% of adults hold accounts—driven by 45% MFS adoption versus only 28.8% traditional bank accounts—while micro-enterprises (92.6% of MSMEs) receive just ~14% of formal MSME credit. VERIN equips domestic banks and MFIs to underwrite MFS-active, zero-CIB micro-merchants digitally, expanding formal working-capital credit without physical branch overhead.

---

## System Architecture

### Round 1 (Current Static Prototype — Prior to Dec 11)
```
Browser (React 19 + TypeScript + Tailwind CSS + Vite)
 ├── /                → VERIN Dual-Sided Static Prototype
 │                       ├── Bank Underwriter Console (Queue, Credit Dossier, What-If Simulator)
 │                       └── Merchant Digital Halkhata (EN/বাংলা Ledger, Evidence Feed, Loan Planner)
 └── /pitch-deck.html → Standalone 7-Slide Lean Canvas & Pitch Deck (16:9 Print-to-PDF Ready)
```

### Planned Round 3 Architecture (Dec 11 – Dec 20 Build Phase)
- **Frontend:** React, TypeScript, Tailwind CSS (offline-ready PWA for Merchant Halkhata).
- **Backend & Database:** FastAPI (Python) + PostgreSQL with consent-based audit trails.
- **Non-Wrapper AI/ML Engine:**
  - **Tabular ML Scorecard:** Calibrated LightGBM / Regularized Logistic Regression trained on 24 behavioral cashflow features returning Probability of Default (`PD%`) and Verin Score (`300–900`).
  - **Explainability:** TreeSHAP positive/negative factor attributions for regulatory transparency.
  - **Anti-Gaming Integrity Layer:** Benford's Law digit distribution test, entry-burst velocity detection, and MFS/utility cross-source reconciliation.
  - **Document Digitizer:** Bangla/English OCR pipeline (PaddleOCR / Tesseract) for paper khata pages, MFS SMS screenshots, and utility bills.

---

## Running Locally

### Prerequisites
- Node.js `24.x` (compatible with `^20.19.0 || >=22.12.0`)
- npm `>= 10`

### Commands
```bash
# Install dependencies cleanly
npm ci

# Start development server
npm run dev

# Type-check source files
npm run lint

# Run deterministic scoring unit tests
npm test

# Build production static bundle (app + standalone pitch deck)
npm run build
```

### Routes
- **Main Frontend Prototype:** `http://localhost:3000/`
- **Standalone 7-Slide Pitch Deck (Print / Export to PDF):** `http://localhost:3000/pitch-deck.html` (or `/pitch-deck` on Vercel)

---

## B2B2C Business Model & Round 3 Build Roadmap

- **Merchant Cost (`৳0`):** Bilingual Digital Halkhata and credit coaching remain 100% free for shopkeepers.
- **Institutional Revenue (Paid by Licensed Banks & MFIs):** `৳45` per scored dossier API call, `1.25%` origination fee on disbursed working capital, and `৳35,000/month` Underwriter Console SaaS (replacing `৳1,800–৳3,200` manual branch underwriting cost per file).
- **Round 3 Build Window (Dec 11 – Dec 20, 2026):**
  - *Days 1–2 (Dec 11–12):* FastAPI + PostgreSQL schema, consent-token auth, and Digital Halkhata CRUD endpoints.
  - *Days 3–5 (Dec 13–15):* 24-feature pipeline, calibrated LightGBM/Logistic scorecard + TreeSHAP attributions, and Benford's Law + burst-velocity anti-gaming engine.
  - *Days 6–8 (Dec 16–18):* Bangla/English receipt OCR (PaddleOCR / Tesseract) and full frontend-to-API integration.
  - *Days 9–10 (Dec 19–20):* SDG 8.10 institutional impact reporting, mobile QA, and Demo Day staging verification.

---

## Documentation Index

- [`pitch-deck.html`](./pitch-deck.html) — Standalone 7-slide Lean Canvas & Pitch Deck formatted for direct 16:9 PDF export.
- [`vercel.json`](./vercel.json) — Static Vercel rewrite configuration for `/pitch-deck` and `/pitch-deck.html`.
- [`LICENSE`](./LICENSE) — MIT Open-Source License.

---

## AI & Third-Party Tool Disclosure (Section 7.2 Compliance)

In accordance with **Section 7.2 of the Aethermind 2026 Rulebook**, all AI tools, libraries, and third-party resources used in creating this repository are disclosed transparently below:

| Category | Tool / Library | Role & Usage |
|---|---|---|
| **Code & Documentation Assistance** | Google AI Studio / Gemini Coding Assistant | Assisted with frontend UI scaffolding, TypeScript refactoring, unit test boilerplate, and documentation drafting. All product logic, market research, and architectural decisions were reviewed and directed by the team. |
| **UI Framework & Build Tooling** | React 19, TypeScript, Vite, Tailwind CSS v4, Inline SVG Data Visualizations | Static frontend prototype with deterministic client-side SVG charts (SHAP waterfall, score gauges, Benford digit profile, cashflow & loan savings charts) and standalone 7-slide pitch deck build system. |
| **Icons & Typography** | Lucide React, Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `IBM Plex Mono`, `Hind Siliguri`) | Functional UI icons and Latin/Bangla typography. |
| **Pitch Video & Deck AI Visuals & Audio** | Pollinations.ai (`gen.pollinations.ai`) — `google/gemini-3-pro-image`, `elevenlabs/eleven-v4`, `elevenlabs/music-v2.5` | Generated 4 editorial documentary plates for the Round 1 pitch video (3 of which also appear in `public/deck/` for the Pitch Deck and 1 in the social preview banner `public/og-image.jpg`, each visibly badged `AI-Generated Visual` / `AI-Generated Photo` per Section 7.2), scene voiceover narration (`brian`), and custom instrumental underscore. |
| **Pitch Video Composition & Export** | HyperFrames (`0.10.15`), GSAP `3.15`, FFmpeg `9.0.1`, Puppeteer / Chrome Headless Shell | Programmatic HTML-to-MP4 video composition, WCAG/layout validation, static prototype screenshot capture, and 16:9 Pitch Deck PDF export. |
| **Pitch Video Sound Effects & Brand Marks** | Kenney CC0 Audio Assets; Custom Vector Brand & Team Emblems | Minimal UI interaction sound effects (Creative Commons CC0), custom `VERIN` product logo, and `3 Idiots` team logo visuals. |
| **Market & Statistical References** | IFC, LightCastle Partners, Bangladesh Bank (NFIS), MRA, UN SDG Indicators | Cited public macroeconomic and MSME financial inclusion benchmarks in this `README.md` and the 7-slide pitch deck. |
| **Planned Round 3 Open-Source ML Stack** | scikit-learn, LightGBM, SHAP, PaddleOCR / Tesseract, FastAPI, PostgreSQL | Planned open-source libraries to be implemented strictly after December 11, 2026 at 12:00 PM. |

---

## License

This project is licensed under the **MIT License** — see [`LICENSE`](./LICENSE) for full details. Teams retain 100% ownership of their product and code per Section 7.1 of the Aethermind 2026 Rulebook.
