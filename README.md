# Electroverse

🌐 **Live Website:** https://electroverse-navy.vercel.app

An educational electronics reference and learning platform built with vanilla JavaScript ES modules, hash-based routing, local Three.js 3D models, a locally hosted CircuitJS1 simulator, structured ECE lessons, and optional Supabase accounts for learning progress.

Everything in the component catalog, 3D viewer, Circuit Lab, CircuitJS1 simulation suite, and Learning Centre works **without signing in**.

---

## Main Features

- **Component Library (`#/components` & `#/component/:slug`)** — 45 electronic component datasheets across 13 categories with live search, category filtering, Grid & Compact List views, pinout SVG diagrams, technical specifications, troubleshooting notes, and related parts.
- **Interactive 3D Viewer Studio** — 45 lazy-loaded Three.js (`0.187.0`) 3D package models with orbit/zoom/reset controls and interactive terminal/band inspection.
- **Guided Circuit Lab (`#/circuit-lab`)** — 6-step beginner LED series-loop walkthrough illustrating switch safety, conventional vs. electron flow, and Ohm's law calculations.
- **CircuitJS1 Simulation (`#/simulation`)** — 7 live electrical experiments running locally inside an embedded CircuitJS1 (`5.0.6ts`) engine with real-time solver measurements:
  1. LED current-limiting circuit
  2. Series and parallel resistor circuit
  3. Voltage divider
  4. RC charging and discharging
  5. Diode bridge rectifier
  6. NPN transistor switching
  7. Op-amp introductory circuit
- **Learning Centre (`#/learn`)** — 6 published subjects (`Circuit Analysis`, `Analog Electronics`, `Digital Electronics`, `Embedded Systems`, `VLSI Fundamentals`, `Practical Electronics`), 30 lessons, 60 worked numerical examples, 120 quiz questions, and 34 accessible inline SVG diagrams.
- **Optional Student Accounts & Dashboard (`#/login`, `#/register`, `#/forgot-password`, `#/reset-password`, `#/dashboard`)** — Supabase Auth (email/password + PKCE OAuth code paths for Google & GitHub), per-user lesson completion tracking, saved self-study quiz attempts, and a personal progress dashboard. *(Guest users remain fully stateless with zero database requests.)*

---
---

## Application Screenshots

### Homepage
![Electroverse Homepage](home.png)

### Component 3D Viewer
![Component 3D Viewer](3d.png)

### Circuit Simulation
![Circuit Simulation](simulation.png)

### Learning Centre
![Learning Centre](learning.png)

## Technology Stack

- **Frontend:** Vanilla HTML5, CSS3 (Precision Bench dark design system), JavaScript ES modules (zero frontend framework, zero bundler).
- **3D Rendering:** Three.js `0.187.0` (bundled locally in `dist/node_modules/three/`).
- **Circuit Simulation:** Locally hosted CircuitJS1 `5.0.6ts` (`vendor/circuitjs1/`).
- **Authentication & Progress (Optional):** `@supabase/supabase-js` `^2.121.0` (lazily loaded browser UMD bundle).
- **Local Server & Build:** Node.js `20+` built-in `http` and `fs/promises` (`server.js`, `scripts/build.js`).

---

## Local Installation & Startup

### Prerequisites
- Node.js `20+` and `npm`

### Install & Run
```bash
npm install
npm start
```
Open `http://localhost:5173`.

Guest features work immediately without configuring Supabase.

---

## Environment Variables (Optional — Required for Accounts)

Copy `.env.example` to `.env.local` (gitignored) and provide **public** client-side values only:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

- **Never** place `SUPABASE_SERVICE_ROLE_KEY`, `sb_secret_*` keys, database passwords, or OAuth client secrets in `.env.local` or frontend code.
- `server.js` (development) and `scripts/build.js` (production) both validate these values and actively block privileged keys.
- Committed `src/services/env.config.js` intentionally remains blank.
- For database setup, review and run `supabase/migrations/202612230001_learning_progress_foundation.sql` in your Supabase SQL Editor. See [`docs/phase-7-3-1-database-foundation.md`](docs/phase-7-3-1-database-foundation.md).

---

## Validation, Build & Production Preview

```bash
# Run syntax checks + all automated validators
npm run check

# Run checks and generate static production output in dist/
npm run build

# Preview the production build locally (default port 5173)
node dist/server.mjs
```

To preview on a different port in PowerShell:
```powershell
$env:PORT=5174; node dist/server.mjs
```

---

## Project Structure

```text
Electroverse/
├── index.html                        # App shell, navigation, footer, import map
├── styles.css                        # Precision Bench design system & responsive styles
├── favicon.svg / favicon.ico         # Brand favicon assets
├── server.js                         # Local static server + dynamic public env injection
├── .env.example                      # Safe placeholder env template
├── THIRD_PARTY_NOTICES.md            # Open-source licenses & attribution
├── docs/
│   ├── phase-7-3-1-database-foundation.md
│   └── PRODUCTION_READINESS.md       # RC1 launch checklist & hosting guidance
├── scripts/
│   ├── build.js                      # Production build script (outputs dist/)
│   ├── validate-catalog.js
│   ├── validate-models.js
│   ├── validate-circuit-lab.js
│   ├── validate-learning.js
│   ├── validate-auth.js
│   ├── validate-progress.js
│   └── validate-dashboard.js
├── src/
│   ├── main.js                       # Hash router, catalog/detail views, header/auth wiring
│   ├── components.js                 # 45 component records across 13 categories
│   ├── assets/components/            # 45 component pinout SVGs
│   ├── viewers/                      # Component3DViewer.js + 45 lazy 3D models
│   ├── circuit-lab/                  # Guided 6-step LED Circuit Lab
│   ├── simulation/                   # CircuitJS1 wrapper & 7 educational experiments
│   ├── learning/                     # Curriculum, 6 subjects (30 lessons), diagrams, quizEngine
│   ├── services/                     # Supabase config, client, auth, redirects, progressService
│   └── account/                      # AuthPages.js & DashboardPage.js
├── supabase/migrations/
│   └── 202612230001_learning_progress_foundation.sql
└── vendor/circuitjs1/                # Pinned local CircuitJS1 distribution (GPL-2.0-or-later)
```

---

## Third-Party Licensing Notices

- **CircuitJS1 (`5.0.6ts`):** Original Java applet by Paul Falstad, JavaScript conversion by Iain Sharp. Redistributed locally under the **GNU General Public License v2 or later (`GPL-2.0-or-later`)**. Full license preserved at `vendor/circuitjs1/COPYING.txt`.
- **Three.js (`0.187.0`):** Distributed under the **MIT License**.
- **Supabase JS (`@supabase/supabase-js` `^2.121.0`):** Distributed under the **MIT License**.

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the exact pinned CircuitJS1 commit, local modifications, and corresponding-source availability.
