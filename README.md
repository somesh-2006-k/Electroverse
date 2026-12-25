# Electroverse

🌐 **Live Website:** [https://electroverse-navy.vercel.app](https://electroverse-navy.vercel.app)

An educational electronics reference and learning platform built with vanilla JavaScript ES modules, hash-based routing, local Three.js 3D models, a locally hosted CircuitJS1 simulator, structured ECE lessons, and optional Supabase accounts for learning progress.

Everything in the component catalog, 3D viewer, Circuit Lab, CircuitJS1 simulation suite, and Learning Centre works **without signing in**.

---

## Main Features

- **Component Library (`#/components` & `#/component/:slug`)** — 45 electronic component datasheets across 13 categories with live search, category filtering, Grid and Compact List views, pinout SVG diagrams, technical specifications, troubleshooting notes, and related parts.
- **Interactive 3D Viewer Studio** — 45 lazy-loaded Three.js (`0.187.0`) 3D package models with orbit, zoom, and reset controls, plus interactive terminal and band inspection.
- **Guided Circuit Lab (`#/circuit-lab`)** — 6-step beginner LED series-loop walkthrough illustrating switch safety, conventional versus electron flow, and Ohm's law calculations.
- **CircuitJS1 Simulation (`#/simulation`)** — 7 live electrical experiments running locally inside an embedded CircuitJS1 (`5.0.6ts`) engine with real-time solver measurements:
  1. LED current-limiting circuit
  2. Series and parallel resistor circuit
  3. Voltage divider
  4. RC charging and discharging
  5. Diode bridge rectifier
  6. NPN transistor switching
  7. Op-amp introductory circuit
- **Learning Centre (`#/learn`)** — 6 published subjects (`Circuit Analysis`, `Analog Electronics`, `Digital Electronics`, `Embedded Systems`, `VLSI Fundamentals`, and `Practical Electronics`), 30 lessons, 60 worked numerical examples, 120 quiz questions, and 34 accessible inline SVG diagrams.
- **Optional Student Accounts & Dashboard (`#/login`, `#/register`, `#/forgot-password`, `#/reset-password`, `#/dashboard`)** — Supabase Auth with email/password authentication and optional Google and GitHub OAuth flows using PKCE (requires the respective providers to be configured in Supabase). Includes per-user lesson completion tracking, saved self-study quiz attempts, and a personal progress dashboard. Guest users remain fully stateless with zero database requests.

---

## Application Screenshots

### Homepage

The main Electroverse interface for exploring electronics components, simulations, and learning resources.

![Electroverse Homepage](electroverse-screenshots/home.png)

### Component 3D Viewer

Interactive 3D electronic component models with inspection and navigation controls.

![Component 3D Viewer](electroverse-screenshots/3d.png)

### Circuit Simulation

Interactive electrical experiments powered by the locally hosted CircuitJS1 engine.

![Circuit Simulation](electroverse-screenshots/simulation.png)

### Learning Centre

Structured ECE subjects, lessons, worked examples, and quizzes.

![Learning Centre](electroverse-screenshots/learning.png)

---

## Technology Stack

- **Frontend:** Vanilla HTML5, CSS3 (Precision Bench dark design system), and JavaScript ES modules (zero frontend framework, zero bundler).
- **3D Rendering:** Three.js `0.187.0` (bundled locally in `dist/node_modules/three/`).
- **Circuit Simulation:** Locally hosted CircuitJS1 `5.0.6ts` (`vendor/circuitjs1/`).
- **Authentication & Progress (Optional):** `@supabase/supabase-js` `^2.121.0` (lazily loaded browser UMD bundle).
- **Local Server & Build:** Node.js `20+` built-in `http` and `fs/promises` (`server.js`, `scripts/build.js`).

---

## Local Installation & Startup

### Prerequisites

- Node.js `20+`
- npm

### Install & Run

Clone the repository:

```bash
git clone https://github.com/somesh-2006-k/Electroverse.git
```

Navigate into the project folder:

```bash
cd Electroverse
```

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm start
```

Open the application in your browser:

https://electroverse-navy.vercel.app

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
- Google and GitHub OAuth require their respective providers and redirect settings to be configured in Supabase.
- For database setup, review and run `supabase/migrations/202612230001_learning_progress_foundation.sql` in your Supabase SQL Editor. See [`docs/phase-7-3-1-database-foundation.md`](docs/phase-7-3-1-database-foundation.md).

---

## Validation, Build & Production Preview

Run syntax checks and all automated validators:

```bash
npm run check
```

Generate the static production output in `dist/`:

```bash
npm run build
```

Preview the production build locally (default port 5173):

```bash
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

## Project Status

- Production website deployed on Vercel.
- Component library with 45 electronic components and interactive 3D models.
- Guided Circuit Lab and 7 CircuitJS1 simulation experiments.
- Learning Centre with 6 subjects and 30 lessons.
- Optional Supabase authentication and learning progress tracking.
- Automated validation and production build scripts.

---

## Third-Party Licensing Notices

- **CircuitJS1 (`5.0.6ts`):** Original Java applet by Paul Falstad, JavaScript conversion by Iain Sharp. Redistributed locally under the **GNU General Public License v2 or later (`GPL-2.0-or-later`)**. Full license preserved at `vendor/circuitjs1/COPYING.txt`.
- **Three.js (`0.187.0`):** Distributed under the **MIT License**.
- **Supabase JS (`@supabase/supabase-js` `^2.121.0`):** Distributed under the **MIT License**.

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the exact pinned CircuitJS1 commit, local modifications, and corresponding-source availability.
