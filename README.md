# ISMS-to-AIMS Bridge (ISO/IEC 27001 ↔ ISO/IEC 42001)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://isms-to-aims-bridge.netlify.app/)
![Category](https://img.shields.io/badge/Category-AI%20Governance%20%26%20ISO-1E3A5F?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

> **Interactive standards-mapping workbench bridging Information Security Management Systems (ISO/IEC 27001:2022) and AI Management Systems (ISO/IEC 42001:2023), highlighting shared High-Level Structure clauses, control parallels, and AI-specific governance deltas.**

**Tags:** `ISO 27001` · `ISO 42001` · `Harmonized GRC` · `AIMS`

🔗 **Live Application:** [https://isms-to-aims-bridge.netlify.app/](https://isms-to-aims-bridge.netlify.app/)

---

## Screenshots

### Clauses 4–10 Harmonized Structure Bridge
![Clauses 4-10 Bridge](docs/screenshots/clauses-bridge.png)

### Annex A Crosswalk (ISO 42001 A.2–A.10 ↔ ISO 27001)
![Annex A Crosswalk](docs/screenshots/annex-crosswalk.png)

---

## Key Capabilities

| Module | What It Covers |
| --- | --- |
| **Clauses 4–10 Bridge** | Side-by-side comparison across all 27 subclauses of the Harmonized Structure, showing ISMS reuse percentage (`High Reuse`, `Moderate Adaptation`, `Net-New Requirement` like `6.1.4` & `8.4`), exact ISO/IEC 42001 additions, and Auditor Bridge Tips. |
| **Annex A Crosswalk** | Interactive crosswalk of all 38 ISO/IEC 42001 Annex A controls (`A.2`–`A.10`) mapped to ISO/IEC 27001:2022 counterparts (`Direct Parallel`, `Extended Scope`, `Net-New in 42001`), with Annex B reference pointers and domain/theme filtering. |
| **Net-New AIMS Deltas** | Focused breakdown of the 5 core paradigm shifts when extending an existing ISMS to an AI Management System. |
| **Readiness & SoA Estimator** | Interactive AIMS readiness estimator with a 30-60-90 day implementation roadmap and exportable summary. |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React
- **Reference Data:** Structured JSON standards datasets in [`src/data/`](src/data/) (offline-ready, no external API key required)

---

## Project Structure

```text
├── docs/screenshots/
├── src/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── ClausesBridgeView.tsx
│   │   ├── AnnexCrosswalkView.tsx
│   │   ├── NetNewDeltasView.tsx
│   │   └── ReadinessEstimatorView.tsx
│   ├── data/
│   │   ├── clausesBridge.json
│   │   ├── annexCrosswalk.json
│   │   ├── netNewDeltas.json
│   │   └── readinessAssessment.json
│   ├── types/
│   │   └── bridge.ts
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Build for production
npm run build
```
