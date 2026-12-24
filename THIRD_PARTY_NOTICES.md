# Third-Party Notices

This project includes a locally hosted build of **CircuitJS1** and its bundled assets under `vendor/circuitjs1/`.

## CircuitJS1

- **Project:** CircuitJS1 (TypeScript/Vite build)
- **Authors:** Original Java applet by Paul Falstad (`https://www.falstad.com/`); JavaScript conversion by Iain Sharp (`https://lushprojects.com/`); see `vendor/circuitjs1/circuitjs/about.html` for the full list of contributors.
- **Upstream repository:** https://github.com/pfalstad/circuitjs1
- **Exact pinned commit:** `602b43ac2c3b17ca7afcd6a2649ead84bec6054f` (`5.0.6ts`)
- **Build location & output:** Built from the upstream `ts/` directory (`tsc && vite build`, `base: './'`) into `ts/dist/` and copied unchanged into `vendor/circuitjs1/` except for the local modifications listed below.
- **License:** GNU General Public License, version 2 or (at your option) any later version (GPL-2.0-or-later).
  - Full license text preserved at `vendor/circuitjs1/COPYING.txt`.
  - License and attribution page preserved at `vendor/circuitjs1/circuitjs/about.html`.

### Local Modifications to the Copied Distribution

The following minimal changes were made when copying the build into `vendor/circuitjs1/` (no minified JS or CSS bundles were modified):

1. **`vendor/circuitjs1/circuitjs.html`** (modified on 2026-12-20):
   - Removed the unused external Dropbox SDK `<script>` tag (`https://www.dropbox.com/static/api/2/dropins.js`) and its preceding HTML comment so the simulator makes no external Dropbox request on load.
   - Removed the unused `<link rel="manifest" href="/circuit/manifest.json">` tag, which pointed to a non-existent root path from the upstream deployment.
2. **`vendor/circuitjs1/COPYING.txt`** (added on 2026-12-20):
   - Copied verbatim from the root of the pinned upstream CircuitJS1 commit (`602b43ac2c3b17ca7afcd6a2649ead84bec6054f`) so the full GPLv2 license text accompanies the redistributed simulator files.

Note: Inert UI strings and dialog code referencing Dropbox remain inside the unmodified upstream JavaScript bundles, icon font, and locale files to avoid patching minified outputs.

### Corresponding Source Code Availability

In accordance with the GNU General Public License v2 (Section 3):

- The exact upstream source code corresponding to the bundled CircuitJS1 build is pinned at commit `602b43ac2c3b17ca7afcd6a2649ead84bec6054f` in https://github.com/pfalstad/circuitjs1.
- The only source/entry modification made by Electroverse is the removal of the two unused HTML tags in `vendor/circuitjs1/circuitjs.html` documented above (the upstream `ts/circuitjs.html` source matches those removals verbatim; build configuration is the upstream `ts/vite.config.ts` with `base: './'`).
- Whenever this project distributes the compiled `vendor/circuitjs1/` bundle (including hosted deployments or packaged archives), the corresponding source for this exact commit—or a written offer valid for at least three years to provide it at no more than the cost of distribution—must remain available alongside the distribution. If the upstream repository ever becomes unavailable, Electroverse maintainers will provide the archived source corresponding to `602b43ac2c3b17ca7afcd6a2649ead84bec6054f` upon request via the project contact (`kulkarnisomesh22@gmail.com`).

## Third-Party Components Bundled Inside CircuitJS1

The following notices are preserved directly inside `vendor/circuitjs1/`:

- **Icon & webfont licenses:** `vendor/circuitjs1/circuitjs/font/LICENSE.txt` and `vendor/circuitjs1/circuitjs/font/webfontlicense.html`
  - Font Awesome — Dave Gandy (SIL Open Font License)
  - Entypo — Daniel Bruce (SIL Open Font License)
  - Modern Pictograms — John Caserta (SIL Open Font License)
  - Elusive — Aristeides Stathopoulos (SIL Open Font License)
  - Flaticon icons (Freepik, Creaticca Creative Agency, Pixel perfect — Flaticon License; Google — CC BY 3.0)
- **Additional libraries credited in `vendor/circuitjs1/circuitjs/about.html`:**
  - University of California Regents (SPICE-derived matrix/solver notice, BSD-style disclaimer)
  - `canvas2svg` — Copyright (c) 2014 Gliffy Inc. (MIT-style disclaimer)
  - `LZString` — Copyright (c) 2013 pieroxy
  - AVR8js support credits (Mark McGarry, Uri Shaked)

## Three.js

- **Project:** Three.js (`three` `0.187.0`, installed via npm in `node_modules/three/`)
- **License:** MIT License (see `node_modules/three/LICENSE`)
