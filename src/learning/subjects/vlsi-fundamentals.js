export const VLSI_FUNDAMENTALS = Object.freeze({
  id: 'vlsi-fundamentals',
  order: '05',
  title: 'VLSI Fundamentals',
  shortDescription: 'MOS transistor physics, CMOS inverters and logic, RC delay, dynamic power, and design flow.',
  targetPhase: '6.4',
  progression: Object.freeze(['Beginner', 'Intermediate', 'Advanced']),
  plannedTopics: Object.freeze([
    'Introduction to VLSI and IC design',
    'MOSFET physics and CMOS fundamentals',
    'CMOS logic design and circuit operation',
    'VLSI fabrication process and technology',
    'Physical design, timing, power, and area (PPA)',
  ]),
  relatedComponents: Object.freeze(['n-channel-mosfet', 'p-channel-mosfet', 'logic-gate-ic', 'ceramic-capacitor', 'ferrite-bead']),
  relatedSimulations: Object.freeze(['rc-charging-discharging']),
  lessons: Object.freeze([
    Object.freeze({
      id: 'intro-vlsi-ic-design',
      subjectId: 'vlsi-fundamentals',
      order: 1,
      level: 'Beginner',
      title: 'Introduction to VLSI and IC Design',
      summary: 'Explore how millions to billions of transistors fit on a single silicon die, how ASICs differ from FPGAs, and trace the full RTL-to-GDSII flow.',
      prerequisites: Object.freeze([]),
      objectives: Object.freeze([
        'Trace the scale evolution from SSI/MSI/LSI to modern VLSI and SoCs.',
        'Compare full-custom ASIC, standard-cell ASIC, and FPGA implementation trade-offs.',
        'Outline every major stage from specification and RTL coding through GDSII tape-out.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'What VLSI enables',
          body: 'Very-Large-Scale Integration (VLSI) combines millions or billions of transistors on a single semiconductor die to build processors, memories, sensors, and wireless SoCs. Shrinking transistor dimensions cuts capacitance per gate, raises speed, lowers cost per function, and improves energy efficiency.',
        }),
        Object.freeze({
          heading: 'ASIC vs. FPGA vs. discrete circuits',
          body: 'Engineers match integration strategy to volume, flexibility, and cost:',
          bullets: Object.freeze([
            'Discrete / PCB: individual logic ICs and MCUs — zero chip NRE (non-recurring engineering), quick prototyping.',
            'FPGA (Field-Programmable Gate Array): reconfigurable SRAM-based fabric — ideal for low/medium volumes, prototyping, and upgradable hardware.',
            'Standard-cell ASIC: custom-wired pre-designed CMOS logic cells — huge NRE mask cost and multi-month tape-out, yet lowest unit cost, highest speed, and lowest power at high volume.',
          ]),
        }),
        Object.freeze({
          heading: 'Front-end vs. back-end design flow',
          body: 'Front-end engineers write a functional specification, capture behaviour in HDL (Verilog/SystemVerilog/VHDL), and run extensive simulation/verification before synthesis maps RTL to a gate-level netlist. Back-end (physical design) engineers floorplan blocks, place standard cells, build the clock tree, route stacked metal wires, verify DRC/LVS rules, and emit the final GDSII mask layout for the foundry.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'vlsi-design-flow',
          caption: 'Simplified ASIC RTL-to-GDSII flow showing front-end HDL/synthesis, back-end place-and-route, and verification/sign-off checks.',
          alt: 'VLSI ASIC design flow from specification to RTL, synthesis, floorplan, place and route, and GDSII',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Rough gross dies per wafer',
          formula: 'N_dies ≈ A_wafer / A_die = (π · r²) / A_die',
          variables: 'r: wafer radius (mm), A_die: single chip area (mm²)',
          note: 'Upper bound only — ignores edge-loss curvature, scribe lanes, and defect yield.',
        }),
        Object.freeze({
          label: 'Dynamic doubling intuition',
          formula: 'Growth = 2ᵏ',
          variables: 'k: number of doubling generations',
          note: 'Historical scaling trend (Moore’s law) slowed as atomic/thermal limits appeared.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Estimate the rough upper-bound number of 12.5 mm × 12.5 mm dies that fit on a 300 mm diameter silicon wafer (ignoring scribe lanes and edge loss).',
          given: 'Wafer diameter = 300 mm (r = 150 mm), die = 12.5 × 12.5 mm',
          steps: Object.freeze([
            'Die area: A_die = 12.5 × 12.5 = 156.25 mm².',
            'Wafer area: A_wafer = π × 150² ≈ 70,685.8 mm².',
            'Gross die estimate: 70,685.8 / 156.25 ≈ 452.4 → floor = 452 dies (real count is lower after edge loss & kerf).',
          ]),
          answer: '~452 gross dies maximum (fewer usable dies after yield and edge exclusion).',
          takeaway: 'Smaller die area exponentially improves both dies-per-wafer and manufacturing yield.',
        }),
        Object.freeze({
          prompt: 'If a chip generation doubles transistor density 4 consecutive times, by what factor does transistor count increase for the same die area?',
          given: 'k = 4 doublings',
          steps: Object.freeze([
            'Compute factor: 2⁴ = 16×.',
          ]),
          answer: '16× transistor count in the same area.',
          takeaway: 'Exponential growth explains why modern SoCs fit entire computers, GPUs, and radios on one chip.',
        }),
      ]),
      relatedComponents: Object.freeze(['stm32-dev-board', 'esp32-dev-board', 'logic-gate-ic']),
      relatedSimulations: Object.freeze([]),
      quiz: Object.freeze([
        Object.freeze({
          id: 'vl1-q1',
          question: 'Which output file format carries the final geometric mask layers handed to a silicon foundry for fabrication?',
          options: Object.freeze(['PDF', 'GDSII', 'JSON', 'CSV']),
          correctIndex: 1,
          explanation: 'GDSII (or modern OASIS) stores the exact polygon layers used to manufacture lithography masks.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl1-q2',
          question: 'When is an FPGA typically a better choice than a full custom ASIC?',
          options: Object.freeze([
            '100 million identical smartphones per year',
            'Low-to-medium volume systems needing fast turnaround or field reconfigurability',
            'Analog power rectification',
          ]),
          correctIndex: 1,
          explanation: 'FPGAs avoid multi-million-dollar mask NRE costs and allow logic updates after deployment.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl1-q3',
          question: 'What does RTL synthesis convert HDL code into?',
          options: Object.freeze([
            'A gate-level netlist mapped to target standard cells',
            'Raw copper PCB traces',
            'An analog sine wave',
          ]),
          correctIndex: 0,
          explanation: 'Synthesis translates behavioural Verilog/VHDL into connected logic gates and flip-flops from the PDK cell library.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl1-q4',
          question: 'Why does the rough formula A_wafer / A_die always OVERESTIMATE usable chips per wafer?',
          options: Object.freeze([
            'Silicon wafers are square',
            'It ignores circular edge waste, scribe-line spacing, and manufacturing defect yield',
            'Each die stacks three-dimensionally inside the substrate',
          ]),
          correctIndex: 1,
          explanation: 'Rectangular dies cannot tile perfectly to a circular wafer edge, and real defects reduce final good-die yield.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'VLSI integrates billions of transistors onto one die; ASICs optimize PPA at high volume, FPGAs optimize flexibility.',
        'RTL-to-GDSII flows move from functional HDL through synthesis, place-and-route, and DRC/LVS sign-off.',
        'Die area directly drives cost, gross wafer count, and defect yield.',
      ]),
    }),
    Object.freeze({
      id: 'mosfet-physics-cmos',
      subjectId: 'vlsi-fundamentals',
      order: 2,
      level: 'Beginner',
      title: 'MOSFET Physics and CMOS Fundamentals',
      summary: 'Examine planar NMOS and PMOS device structure, channel inversion, overdrive voltage, and why pairing them creates ultra-low-power CMOS.',
      prerequisites: Object.freeze(['intro-vlsi-ic-design']),
      objectives: Object.freeze([
        'Identify substrate, source, drain, gate oxide, and induced channel in a planar NMOS transistor.',
        'Contrast NMOS (turns ON with HIGH gate) and PMOS (turns ON with LOW gate) behaviour.',
        'Calculate overdrive voltage V_ov and square-law drain current estimate in saturation.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'How a planar MOSFET forms a channel',
          body: 'An enhancement-mode NMOS sits in a P-type silicon substrate with two heavily doped n+ regions (source and drain) separated by a thin insulating silicon-dioxide (SiO₂) or high-κ gate dielectric. Applying a positive gate voltage V_GS above threshold V_th attracts electrons to the surface, creating a thin conductive n-channel between source and drain.',
        }),
        Object.freeze({
          heading: 'NMOS vs. PMOS duality',
          body: 'PMOS is the electrical complement inside an n-well: it turns ON when V_GS is sufficiently negative (gate pulled LOW relative to VDD). NMOS conducts a strong logic 0 (pulls cleanly to GND) because electrons have higher mobility than holes; PMOS conducts a strong logic 1 (pulls cleanly to VDD). Pairing them forms CMOS — Complementary MOS!',
        }),
        Object.freeze({
          heading: 'Square-law idealization vs. nanoscale reality',
          body: 'Long-channel textbooks model saturation current as I_D ≈ ½·k\'ₙ·(W/L)·(V_GS − V_th)². Modern sub-100 nm FinFET/GAA transistors exhibit velocity saturation, short-channel effects, drain-induced barrier lowering (DIBL), and subthreshold leakage — so chip designers always verify with foundry SPICE models.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'nmos-cross-section',
          caption: 'Planar enhancement NMOS cross-section showing P-substrate, n+ source/drain wells, gate oxide, gate electrode, and induced n-channel.',
          alt: 'Cross-section diagram of a planar NMOS transistor with substrate, source, drain, oxide, gate, and channel',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Overdrive voltage',
          formula: 'V_ov = V_GS − V_th',
          variables: 'V_GS: gate-to-source voltage (V), V_th: threshold voltage (V)',
          note: 'Device is ON when V_ov > 0 (ignoring subthreshold leakage).',
        }),
        Object.freeze({
          label: 'Long-channel saturation current',
          formula: 'I_D ≈ ½ · k\'ₙ · (W / L) · V_ov²',
          variables: 'k\'ₙ = µₙ·C_ox (A/V²), W/L: channel width-to-length ratio',
          note: 'Idealized model; real nanoscale transistors deviate due to velocity saturation.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'An NMOS transistor has V_th = 0.45 V, k\'ₙ = 200 µA/V², and W/L = 10. With V_GS = 1.80 V (saturation assumed), estimate V_ov and I_D using the ideal square-law model.',
          given: 'V_th = 0.45 V, V_GS = 1.80 V, k\'ₙ = 0.20 mA/V², W/L = 10',
          steps: Object.freeze([
            'Overdrive: V_ov = 1.80 − 0.45 = 1.35 V.',
            'Square V_ov: 1.35² = 1.8225 V².',
            'Drain current: I_D = 0.5 × 0.20 × 10 × 1.8225 ≈ 1.82 mA.',
          ]),
          answer: 'V_ov = 1.35 V,  I_D ≈ 1.82 mA (long-channel estimate).',
          takeaway: 'Sizing W wider boosts drive current linearly at the expense of higher gate capacitance.',
        }),
        Object.freeze({
          prompt: 'If a CMOS library doubles PMOS width W_p relative to NMOS width W_n, why is that done?',
          given: 'Electron mobility µₙ > hole mobility µₚ (typically ~2–3×)',
          steps: Object.freeze([
            'For equal rise and fall resistance (symmetric pull-up/pull-down delay), match µₚ·W_p ≈ µₙ·W_n.',
            'Since µₙ / µₚ ≈ 2, choose W_p ≈ 2 × W_n.',
          ]),
          answer: 'W_p ≈ 2× W_n balances rise and fall switching delays.',
          takeaway: 'Symmetric inverters maximize noise margin and produce clean rising/falling clock edges.',
        }),
      ]),
      relatedComponents: Object.freeze(['n-channel-mosfet', 'p-channel-mosfet']),
      relatedSimulations: Object.freeze([]),
      quiz: Object.freeze([
        Object.freeze({
          id: 'vl2-q1',
          question: 'Why does an NMOS transistor pass a strong logic 0 (GND) while a PMOS passes a strong logic 1 (VDD)?',
          options: Object.freeze([
            'NMOS uses electron conduction to GND cleanly; PMOS uses hole conduction to VDD cleanly',
            'PMOS has no gate oxide',
            'NMOS only works below 0 °C',
          ]),
          correctIndex: 0,
          explanation: 'Using NMOS for pull-down and PMOS for pull-up guarantees full rail-to-rail voltage swings without V_th drop.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl2-q2',
          question: 'In a long-channel MOSFET, what happens to drive strength if you double the W/L ratio at fixed V_ov?',
          options: Object.freeze(['It halves', 'It stays constant', 'It doubles']),
          correctIndex: 2,
          explanation: 'Drain current scales proportionally with W/L (wider channel = more parallel paths for carriers).',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl2-q3',
          question: 'Which insulating layer electrically separates the MOS gate electrode from the silicon channel?',
          options: Object.freeze(['Copper metal', 'Silicon dioxide (SiO₂) or high-κ gate dielectric', 'Solder mask']),
          correctIndex: 1,
          explanation: 'The thin gate dielectric allows the gate electric field to modulate the channel with virtually zero DC gate current.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl2-q4',
          question: 'Why do modern sub-100 nm transistors NOT obey the simple square-law I_D equation accurately?',
          options: Object.freeze([
            'Velocity saturation, short-channel effects, and leakage dominate at tiny channel lengths',
            'They switch using mechanical relays',
            'Silicon ceases to be a semiconductor below 100 nm',
          ]),
          correctIndex: 0,
          explanation: 'High electric fields saturate carrier velocity and cause drain voltage to lower V_th (DIBL), requiring BSIM/foundry SPICE models.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'V_ov = V_GS − V_th drives channel inversion across the thin gate dielectric.',
        'CMOS pairs PMOS pull-up (strong 1) with NMOS pull-down (strong 0) for full rail-to-rail logic.',
        'Real nanoscale devices require foundry models beyond the long-channel square-law equation.',
      ]),
    }),
    Object.freeze({
      id: 'cmos-logic-design',
      subjectId: 'vlsi-fundamentals',
      order: 3,
      level: 'Intermediate',
      title: 'CMOS Logic Design and Circuit Operation',
      summary: 'Design complementary CMOS inverters, NAND, and NOR gates, analyze noise margins, and quantify RC switching propagation delay.',
      prerequisites: Object.freeze(['mosfet-physics-cmos']),
      objectives: Object.freeze([
        'Explain static CMOS inverter operation, VTC switching threshold, and near-zero steady-state current.',
        'Construct pull-up/pull-down duality networks for 2-input CMOS NAND and NOR gates.',
        'Calculate noise margins (NM_H, NM_L) and first-order RC propagation delay t_pd.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Static CMOS inverter — why idle power is tiny',
          body: 'When IN = 0, PMOS is ON and NMOS is OFF, pulling OUT cleanly to VDD with no DC path to GND. When IN = 1, NMOS is ON and PMOS is OFF, pulling OUT to GND. Only during the brief transition moment are both transistors momentarily conducting ("short-circuit current").',
        }),
        Object.freeze({
          heading: 'Building NAND and NOR using network duality',
          body: 'Every static CMOS gate obeys a strict rule: the PMOS pull-up network (PUN) is the exact series–parallel DUAL of the NMOS pull-down network (PDN).',
          bullets: Object.freeze([
            'NAND2 (Y = ¬(A·B)): series NMOS pull-down, parallel PMOS pull-up (only 4 transistors!).',
            'NOR2 (Y = ¬(A+B)): parallel NMOS pull-down, series PMOS pull-up (slower than NAND because lower-mobility PMOS are in series).',
            'Every static CMOS gate is naturally inverting — AND = NAND + INV.',
          ]),
        }),
        Object.freeze({
          heading: 'Noise margins and propagation delay',
          body: 'Noise margins quantify how much stray voltage glitch a gate can tolerate before misreading a logic level: NM_H = V_OH − V_IH and NM_L = V_IL − V_OL. Switching speed is modeled as charging/discharging load capacitance C_L through transistor on-resistance R_on: t_pd ≈ 0.69 · R_on · C_L (the exact 50% crossing of an RC step!).',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'cmos-inverter',
          caption: 'Complementary CMOS inverter connecting PMOS pull-up (to VDD) and NMOS pull-down (to GND) at a shared output node.',
          alt: 'CMOS inverter block diagram with PMOS pull-up and NMOS pull-down transistors',
        }),
        Object.freeze({
          id: 'cmos-nand-nor',
          caption: '2-input static CMOS NAND gate: parallel PMOS pull-up network paired with series NMOS pull-down network.',
          alt: '2-input CMOS NAND gate schematic showing parallel PMOS and series NMOS',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'High & low noise margins',
          formula: 'NM_H = V_OH − V_IH   |   NM_L = V_IL − V_OL',
          variables: 'Output/input threshold voltages (V)',
          note: 'Wider margins improve immunity to crosstalk and supply bounce.',
        }),
        Object.freeze({
          label: 'First-order RC gate delay (50% crossing)',
          formula: 't_pd ≈ 0.69 · R_on · C_L',
          variables: 'R_on: effective channel resistance (Ω), C_L: load capacitance (F)',
          note: 'ln(2) ≈ 0.693 matches the exact midpoint of an RC exponential curve.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A 1.8 V CMOS gate specifies V_OH = 1.8 V, V_OL = 0.0 V, V_IH = 1.1 V, and V_IL = 0.7 V. Calculate NM_H and NM_L.',
          given: 'V_OH = 1.8 V, V_OL = 0 V, V_IH = 1.1 V, V_IL = 0.7 V',
          steps: Object.freeze([
            'High noise margin: NM_H = 1.8 − 1.1 = 0.70 V.',
            'Low noise margin: NM_L = 0.7 − 0.0 = 0.70 V.',
          ]),
          answer: 'NM_H = 0.70 V,  NM_L = 0.70 V (symmetric!).',
          takeaway: 'Symmetric margins give equal protection against ground bounce and supply droop.',
        }),
        Object.freeze({
          prompt: 'An inverter drives a load capacitance C_L = 50 fF through an effective channel resistance R_on = 200 Ω. Estimate single-stage propagation delay t_pd.',
          given: 'R_on = 200 Ω, C_L = 50 fF = 50 × 10⁻¹⁵ F',
          steps: Object.freeze([
            't_pd ≈ 0.69 × 200 × 50 × 10⁻¹⁵ = 6.9 × 10⁻¹² s = 6.9 ps.',
          ]),
          answer: 't_pd ≈ 6.9 ps (ideal single-gate RC estimate before wire resistance).',
          takeaway: 'Notice how directly Circuit Analysis RC transients govern gigahertz VLSI timing!',
        }),
      ]),
      relatedComponents: Object.freeze(['n-channel-mosfet', 'p-channel-mosfet', 'logic-gate-ic', 'ceramic-capacitor']),
      relatedSimulations: Object.freeze(['rc-charging-discharging']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'vl3-q1',
          question: 'How are the two PMOS and two NMOS transistors arranged in a 2-input CMOS NAND gate?',
          options: Object.freeze([
            'Series PMOS pull-up, parallel NMOS pull-down',
            'Parallel PMOS pull-up, series NMOS pull-down',
            'Four NMOS transistors in parallel',
          ]),
          correctIndex: 1,
          explanation: 'Output pulls LOW only when BOTH A and B are HIGH (series NMOS), and pulls HIGH if either input is LOW (parallel PMOS).',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl3-q2',
          question: 'Why do static CMOS gates consume very little DC power when idle (ignoring leakage)?',
          options: Object.freeze([
            'In either stable state, either the pull-up or pull-down network is OFF, blocking a direct VDD→GND path',
            'They operate only when power is disconnected',
            'They use zero capacitance',
          ]),
          correctIndex: 0,
          explanation: 'Because PUN and PDN are complements, no steady-state short exists between supply and ground.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl3-q3',
          question: 'Why are NAND gates usually preferred over NOR gates in standard-cell CMOS libraries?',
          options: Object.freeze([
            'NAND places higher-mobility NMOS devices in series instead of slower PMOS devices',
            'NOR gates cannot invert signals',
            'NAND gates use only 2 transistors',
          ]),
          correctIndex: 0,
          explanation: 'Series PMOS transistors in NOR2 require large widths to match pull-down speed, costing more area and input capacitance.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'vl3-q4',
          question: 'Where does the constant 0.69 come from in t_pd ≈ 0.69 · R_on · C_L?',
          options: Object.freeze([
            'Approximate natural log ln(2), the time fraction to reach 50% of an RC step',
            'Silicon dielectric constant',
            'Standard wafer thickness in mm',
          ]),
          correctIndex: 0,
          explanation: 'For e^(−t/RC) = 0.5, solving gives t = RC · ln(2) ≈ 0.693 · R·C.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'CMOS pull-up and pull-down networks are exact series/parallel duals.',
        'Static CMOS blocks DC current in steady state; switching speed follows t_pd ≈ 0.69·R_on·C_L.',
        'Noise margins NM_H and NM_L quantify immunity to voltage noise.',
      ]),
    }),
    Object.freeze({
      id: 'vlsi-fabrication-process',
      subjectId: 'vlsi-fundamentals',
      order: 4,
      level: 'Intermediate',
      title: 'VLSI Fabrication Process and Technology',
      summary: 'Trace how silicon wafers become finished microchips through oxidation, photolithography, etching, ion implantation, metallization, and layout design rules.',
      prerequisites: Object.freeze(['mosfet-physics-cmos']),
      objectives: Object.freeze([
        'Sequence the core CMOS wafer fabrication steps and their physical purpose.',
        'Apply the Rayleigh resolution equation to explain DUV vs. EUV lithography scaling.',
        'Explain why layout design rules (DRC) and LVS checks are mandatory before manufacturing.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'From pure sand to patterned CMOS layers',
          body: 'High-purity monocrystalline silicon ingots are sliced into polished wafers and processed in ultra-cleanroom fabs. Repeated cycles of thermal oxidation/deposition, photolithography, etching, ion implantation (doping n+ and p+ wells), annealing, chemical-mechanical planarization (CMP), and copper/aluminium metallization build both transistors and stacked metal interconnect layers.',
        }),
        Object.freeze({
          heading: 'Photolithography & the Rayleigh limit',
          body: 'Photolithography projects circuit mask patterns onto light-sensitive photoresist. Minimum printable critical dimension (CD) depends on wavelength λ and numerical aperture NA: CD = k₁ · λ / NA. Pushing to smaller features moved fabs from 193 nm immersion DUV (with multi-patterning) to 13.5 nm EUV lithography.',
        }),
        Object.freeze({
          heading: 'Layout fundamentals — DRC and LVS',
          body: 'Every foundry supplies a Process Design Kit (PDK) with strict geometric design rules:',
          bullets: Object.freeze([
            'Minimum width & spacing rules prevent broken traces or accidental shorts across lithography tolerances.',
            'Enclosure / overlap rules ensure metal contacts land reliably over diffusion and poly layers.',
            'DRC (Design Rule Check) validates geometry; LVS (Layout vs. Schematic) proves extracted layout connectivity matches the intended circuit netlist.',
          ]),
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'cmos-fab-steps',
          caption: 'Five repeating core operations of planar CMOS fabrication from silicon oxidation to stacked copper/aluminium metallization.',
          alt: 'CMOS wafer fabrication sequence: oxidation, lithography, etching, ion implantation, metallization',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Rayleigh resolution criterion',
          formula: 'CD = k₁ · λ / NA',
          variables: 'CD: minimum feature size (nm), λ: light wavelength (nm), NA: numerical aperture, k₁: process factor (~0.25–0.5)',
          note: 'Lower λ or higher NA shrinks printable transistor features.',
        }),
        Object.freeze({
          label: 'Depth of focus',
          formula: 'DOF = k₂ · λ / NA²',
          variables: 'k₂: process constant',
          note: 'Raising NA sharply reduces focus margin — demanding ultra-flat CMP wafer polishing.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Estimate single-exposure critical dimension (CD) with k₁ = 0.30 for (a) 193 nm immersion DUV (NA = 1.35) and (b) 13.5 nm EUV (NA = 0.33).',
          given: 'k₁ = 0.30; DUV: λ = 193 nm, NA = 1.35; EUV: λ = 13.5 nm, NA = 0.33',
          steps: Object.freeze([
            'DUV: CD = (0.30 × 193) / 1.35 ≈ 42.9 nm (requires multi-patterning to reach finer pitches!).',
            'EUV: CD = (0.30 × 13.5) / 0.33 ≈ 12.3 nm in a single exposure.',
          ]),
          answer: '193 nm DUV ≈ 42.9 nm  ·  13.5 nm EUV ≈ 12.3 nm.',
          takeaway: 'Shorter EUV wavelength dramatically simplifies patterning masks despite smaller mirror NA.',
        }),
        Object.freeze({
          prompt: 'A foundry rule specifies minimum Metal-1 width = 0.08 µm and spacing = 0.08 µm. What is the minimum repeating Metal-1 track pitch?',
          given: 'width = 0.08 µm, spacing = 0.08 µm',
          steps: Object.freeze([
            'Minimum center-to-center pitch = width + spacing = 0.08 + 0.08 = 0.16 µm (160 nm).',
          ]),
          answer: 'Minimum pitch = 0.16 µm (160 nm).',
          takeaway: 'Pitch directly sets routing congestion and achievable standard-cell density.',
        }),
      ]),
      relatedComponents: Object.freeze(['n-channel-mosfet', 'p-channel-mosfet', 'logic-gate-ic']),
      relatedSimulations: Object.freeze([]),
      quiz: Object.freeze([
        Object.freeze({
          id: 'vl4-q1',
          question: 'Which fabrication step introduces controlled dopant atoms (forming n+ and p+ regions) into silicon?',
          options: Object.freeze(['Ion implantation', 'Wire bonding', 'Wave soldering']),
          correctIndex: 0,
          explanation: 'Ion implantation accelerates dopant ions precisely into exposed silicon areas, followed by thermal annealing to activate them.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl4-q2',
          question: 'What does LVS (Layout vs. Schematic) verify before tape-out?',
          options: Object.freeze([
            'That the geometric layout implements the exact same electrical connectivity and device sizes as the schematic',
            'That PCB silkscreen font matches company branding',
            'That the enclosure is waterproof',
          ]),
          correctIndex: 0,
          explanation: 'DRC checks geometric spacing/width rules; LVS confirms the extracted circuit netlist matches the intended schematic.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'vl4-q3',
          question: 'In Rayleigh’s equation CD = k₁·λ/NA, why did fabs adopt 13.5 nm EUV lithography?',
          options: Object.freeze([
            'Shorter wavelength λ enables printing much smaller features in a single exposure',
            'Longer wavelengths penetrate copper easier',
            'EUV removes the need for cleanrooms',
          ]),
          correctIndex: 0,
          explanation: 'Lowering λ by more than 14× drastically improves optical resolution.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl4-q4',
          question: 'Why is CMP (Chemical-Mechanical Planarization) critical between stacked metal layers?',
          options: Object.freeze([
            'Short depth of focus (DOF) requires ultra-flat wafer surfaces before the next lithography exposure',
            'To paint transistors green',
            'To insulate the USB connector',
          ]),
          correctIndex: 0,
          explanation: 'Because DOF scales as λ/NA², uneven wafer topography blurs high-resolution mask patterns.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'CMOS fabrication repeats oxidation, lithography, etch, doping, and metallization cycles.',
        'Rayleigh limit CD = k₁λ/NA explains the transition from DUV to EUV.',
        'Both DRC (geometry) and LVS (connectivity) must pass cleanly before tape-out.',
      ]),
    }),
    Object.freeze({
      id: 'physical-design-ppa',
      subjectId: 'vlsi-fundamentals',
      order: 5,
      level: 'Advanced',
      title: 'Physical Design, Timing, Power and Area (PPA)',
      summary: 'Balance competing Power, Performance, and Area goals during place-and-route, static timing analysis (STA), and dynamic power optimization.',
      prerequisites: Object.freeze(['cmos-logic-design', 'vlsi-fabrication-process']),
      objectives: Object.freeze([
        'Explain the three-way Power, Performance, and Area (PPA) engineering trade-off.',
        'Compute dynamic switching power P_dyn = α·C_L·VDD²·f and see why VDD dominates.',
        'Compute setup timing slack and diagnose negative-slack violations.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'What PPA means in real chip design',
          body: 'Improving one metric almost always pushes another: upsizing gates speeds up a critical path (Performance ↑) yet raises gate capacitance and area (Power ↑, Area ↑). Physical design iterates floorplanning, placement, clock tree synthesis (CTS), and routing until timing closes within power and die-size targets.',
        }),
        Object.freeze({
          heading: 'Static Timing Analysis (STA) & slack',
          body: 'STA checks every register-to-register path mathematically without running millions of dynamic vectors. Setup slack = Required Arrival Time − Actual Arrival Time. Positive slack passes with margin; negative slack fails and must be fixed by buffering, logic restructuring, cell upsizing, or pipelining.',
        }),
        Object.freeze({
          heading: 'Dynamic vs. static power dissipation',
          body: 'Total chip power sums dynamic switching power (P_dyn = α·C_L·VDD²·f), brief short-circuit power during transitions, and static leakage power (which grows sharply in advanced low-V_th nodes). Lowering VDD gives quadratic savings in dynamic power — the cornerstone of DVFS (Dynamic Voltage and Frequency Scaling) inside modern phones and MCUs.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'cmos-ppa-timing',
          caption: 'Power–Performance–Area (PPA) trade-off triangle paired with core timing-slack, dynamic-power, and RC-delay relations.',
          alt: 'PPA triangle diagram alongside timing slack, dynamic power, and gate delay equations',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Dynamic switching power',
          formula: 'P_dyn = α · C_L · VDD² · f',
          variables: 'α: switching activity factor (0…1), C_L: capacitance (F), VDD: supply (V), f: clock frequency (Hz)',
          note: 'Quadratic VDD² dependence makes voltage scaling hugely effective.',
        }),
        Object.freeze({
          label: 'Setup timing slack',
          formula: 'Slack_setup = T_required − T_arrival',
          variables: 'T_required = T_clk − t_su − t_skew_margin; T_arrival = t_cq + t_comb',
          note: 'Slack ≥ 0 meets timing; Slack < 0 requires optimization.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A digital block with α = 0.20, C_L = 10 pF, and f = 500 MHz scales its supply voltage from 1.2 V down to 1.0 V. Compute P_dyn at both voltages and the percentage saving.',
          given: 'α = 0.20, C_L = 10 × 10⁻¹² F, f = 500 × 10⁶ Hz; VDD: 1.2 V → 1.0 V',
          steps: Object.freeze([
            'At 1.2 V: P_dyn = 0.20 × 10⁻¹¹ × 1.44 × 5×10⁸ = 1.44 mW.',
            'At 1.0 V: P_dyn = 0.20 × 10⁻¹¹ × 1.00 × 5×10⁸ = 1.00 mW.',
            'Saving: (1.44 − 1.00) / 1.44 ≈ 30.6% reduction from just a 16.7% voltage drop!',
          ]),
          answer: '1.44 mW → 1.00 mW (30.6% dynamic power saved).',
          takeaway: 'Lower VDD cuts dynamic power dramatically, though gate delay rises slightly so frequency must remain within timing slack.',
        }),
        Object.freeze({
          prompt: 'A critical path has clock period T_clk = 2.00 ns, launch t_cq = 0.15 ns, combinational delay t_comb = 1.45 ns, and capture setup time t_su = 0.12 ns (zero skew). Find the setup slack.',
          given: 'T_clk = 2.00 ns, t_cq = 0.15 ns, t_comb = 1.45 ns, t_su = 0.12 ns',
          steps: Object.freeze([
            'Arrival time: 0.15 + 1.45 = 1.60 ns.',
            'Required time: 2.00 − 0.12 = 1.88 ns.',
            'Setup slack: 1.88 − 1.60 = +0.28 ns.',
          ]),
          answer: 'Slack = +0.28 ns (PASS with 280 ps margin).',
          takeaway: 'If routing wire delay adds more than 0.28 ns, slack flips negative and timing fails!',
        }),
      ]),
      relatedComponents: Object.freeze(['ceramic-capacitor', 'ferrite-bead', 'stm32-dev-board']),
      relatedSimulations: Object.freeze([]),
      quiz: Object.freeze([
        Object.freeze({
          id: 'vl5-q1',
          question: 'Which parameter in P_dyn = α·C_L·VDD²·f yields the strongest (quadratic) reduction in dynamic power?',
          options: Object.freeze(['Clock frequency f', 'Supply voltage VDD', 'Activity factor α']),
          correctIndex: 1,
          explanation: 'Because VDD is squared, cutting supply voltage even modestly yields a disproportionately large drop in dynamic power.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'vl5-q2',
          question: 'What does negative setup slack (−0.15 ns) indicate during Static Timing Analysis?',
          options: Object.freeze([
            'Data arrives 0.15 ns TOO LATE to satisfy the receiving flip-flop’s setup time',
            'The chip is running 15% cooler than expected',
            'The power grid is disconnected',
          ]),
          correctIndex: 0,
          explanation: 'Negative slack marks a timing violation that must be fixed via buffering, cell sizing, restructuring, or lowering f_clk.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'vl5-q3',
          question: 'Why does Static Timing Analysis (STA) NOT replace functional HDL simulation?',
          options: Object.freeze([
            'STA checks timing delays across paths, not whether the logical behaviour matches the specification',
            'STA works only on analog op-amps',
            'STA ignores flip-flops',
          ]),
          correctIndex: 0,
          explanation: 'A chip can meet every timing constraint cleanly while still computing the wrong Boolean logic — both verification passes are required.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'vl5-q4',
          question: 'What is the trade-off of blindly upsizing every logic gate to maximize speed?',
          options: Object.freeze([
            'Zero drawbacks',
            'Increased silicon area, higher capacitance, and higher dynamic/leakage power',
            'Elimination of clock tree skew',
          ]),
          correctIndex: 1,
          explanation: 'PPA always trades off: upsize only timing-critical paths, keeping non-critical cells compact and low-power.',
          difficulty: 'Beginner',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Physical design balances Power, Performance, and Area (PPA) across every critical path.',
        'Dynamic power scales as VDD²; timing passes when Slack ≥ 0.',
        'Combine functional simulation, STA, DRC, and LVS before committing to silicon.',
      ]),
    }),
  ]),
});
