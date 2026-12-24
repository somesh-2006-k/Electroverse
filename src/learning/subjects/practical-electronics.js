export const PRACTICAL_ELECTRONICS = Object.freeze({
  id: 'practical-electronics',
  order: '06',
  title: 'Practical Electronics',
  shortDescription: 'Breadboarding, colour codes, datasheets, safe probing, decoupling, power rails, and debugging.',
  targetPhase: '6.4',
  progression: Object.freeze(['Beginner', 'Intermediate', 'Advanced']),
  plannedTopics: Object.freeze([
    'Electronic measurement instruments',
    'Power supplies and voltage regulators',
    'Transistors and practical amplifier circuits',
    'PCB design, soldering, and troubleshooting',
    'Electronic circuit testing and fault diagnosis',
  ]),
  relatedComponents: Object.freeze(['breadboard', 'pin-header', 'terminal-block', 'usb-c-connector', 'resistor', 'tantalum-capacitor', 'buck-converter', 'boost-converter', 'ferrite-bead']),
  relatedSimulations: Object.freeze(['circuit-lab', 'rc-charging-discharging', 'diode-bridge-rectifier']),
  lessons: Object.freeze([
    Object.freeze({
      id: 'measurement-instruments',
      subjectId: 'practical-electronics',
      order: 1,
      level: 'Beginner',
      title: 'Electronic Measurement Instruments',
      summary: 'Use multimeters, oscilloscopes, and continuity/diode modes accurately and safely — understanding instrument loading, 10× probes, and ground-clip hazards.',
      prerequisites: Object.freeze([]),
      objectives: Object.freeze([
        'Connect voltmeters in parallel and ammeters in series without blowing fuses or shorting supplies.',
        'Explain meter loading error on high-impedance nodes.',
        'Configure a 10× oscilloscope probe safely and distinguish ground-referenced vs. differential measurements.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Multimeter hookup & common fuse-blowing mistake',
          body: 'A digital multimeter (DMM) switches its internal resistance dramatically by mode: ~10 MΩ in voltage mode (minimal load across two nodes) vs. near-zero ohms in current mode (must be inserted in series by breaking the circuit). Placing an ammeter directly across a voltage rail creates a short circuit!',
          callout: 'Safety habit: always return the red probe lead to the V/Ω jack immediately after finishing a current measurement.',
        }),
        Object.freeze({
          heading: 'Oscilloscopes & 10× probes',
          body: 'A DMM reports steady DC or RMS averages; an oscilloscope reveals live waveforms, ringing, power-rail ripple, and switching edges. Always use a 10× passive probe (10 MΩ, low tip capacitance) rather than 1× whenever bandwidth matters — remember to match the scope’s channel attenuation setting to 10× and compensate the probe using the built-in square-wave calibrator.',
        }),
        Object.freeze({
          heading: 'Critical safety — grounded oscilloscope clips',
          body: 'Most benchtop oscilloscopes tie their probe ground clips straight to mains earth! Clipping an earth-referenced ground clip onto a live non-isolated AC node (or the high side of a bridge rectifier) creates a direct short circuit through the scope.',
        }),
        Object.freeze({
          heading: 'Practical component testing (power OFF)',
          body: 'Always remove power and discharge bulk capacitors before checking resistance or continuity — energized circuits skew readings and damage ohmmeters. Use diode-test mode to verify PN junctions (typical ~0.5–0.7 V forward drop, OL reverse) and spot shorted MOSFETs.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'meter-hookup',
          caption: 'Proper multimeter placement: voltmeter in parallel across the load (high Z) vs. ammeter in series inside the broken loop (low R).',
          alt: 'Voltmeter connected in parallel and ammeter connected in series across a resistive load',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Loaded measurement divider',
          formula: 'V_measured = V_in × (R2 ∥ R_meter) / (R1 + R2 ∥ R_meter)',
          variables: 'R_meter: DMM input impedance (~10 MΩ typical)',
          note: 'Loading error is tiny for kΩ nodes, noticeable for MΩ nodes.',
        }),
        Object.freeze({
          label: '10× scope probe scaling',
          formula: 'V_actual = 10 × V_scope_input',
          variables: 'V_scope_input: voltage reaching scope BNC input',
          note: 'Divides signal by 10× while raising impedance to 10 MΩ.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A 10.0 V supply feeds an ultra-high-impedance divider (R1 = 1 MΩ, R2 = 1 MΩ; ideal V_out = 5.00 V). What does a 10 MΩ DMM actually read, and what is the percentage loading error?',
          given: 'V_in = 10.0 V, R1 = R2 = 1 MΩ, R_meter = 10 MΩ',
          steps: Object.freeze([
            'Parallel combination of lower leg and meter: R2 ∥ R_meter = (1 × 10) / (1 + 10) ≈ 0.9091 MΩ.',
            'Measured voltage: V_meas = 10.0 × 0.9091 / (1 + 0.9091) ≈ 4.76 V.',
            'Percentage error: (5.00 − 4.76) / 5.00 ≈ 4.76% low.',
          ]),
          answer: 'V_measured ≈ 4.76 V (−4.76% error caused purely by the meter!).',
          takeaway: 'Never blame a high-impedance sensor divider before accounting for the DMM’s own 10 MΩ input resistance.',
        }),
        Object.freeze({
          prompt: 'An oscilloscope displays 2.40 V peak when connected through a 10× probe whose channel attenuation is accidentally still set to 1×. What is the true signal peak?',
          given: 'Displayed = 2.40 V (at 1× setting), actual probe = 10×',
          steps: Object.freeze([
            'True signal voltage = 2.40 V × 10 = 24.0 V peak.',
          ]),
          answer: '24.0 V peak — always verify scope attenuation matches the probe switch!',
          takeaway: 'Mismatched 1×/10× settings are one of the fastest ways to misread a real bench circuit by a factor of 10.',
        }),
      ]),
      relatedComponents: Object.freeze(['resistor', 'breadboard', 'rectifier-diode', 'ceramic-capacitor']),
      relatedSimulations: Object.freeze(['rc-charging-discharging', 'diode-bridge-rectifier']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'pe1-q1',
          question: 'How must an ammeter be connected to measure current flowing through a load resistor?',
          options: Object.freeze([
            'In parallel across the battery terminals',
            'In series with the load by opening the circuit loop',
            'With power switched off',
          ]),
          correctIndex: 1,
          explanation: 'Ammeters have very low resistance; connecting one in parallel shorts the supply and blows the meter fuse.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe1-q2',
          question: 'Why do you remove power before measuring resistance with a multimeter?',
          options: Object.freeze([
            'External voltages distort the meter’s tiny test current and can damage the ohmmeter circuit',
            'Resistors become infinite when powered',
            'Probes melt at 5 V',
          ]),
          correctIndex: 0,
          explanation: 'Resistance mode injects a known small test current and measures resulting voltage; live circuit voltages invalidate the reading.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe1-q3',
          question: 'Why is clipping a standard benchtop oscilloscope ground lead to a non-isolated AC node dangerous?',
          options: Object.freeze([
            'Most scope ground clips connect directly to mains earth, creating a short circuit',
            'It turns the AC into DC safely',
            'It only reduces contrast',
          ]),
          correctIndex: 0,
          explanation: 'Use a proper differential probe or isolation procedure when measuring voltages not referenced to earth ground.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'pe1-q4',
          question: 'Why does a 10 MΩ DMM read slightly below 5.0 V on a 1 MΩ / 1 MΩ divider powered by 10 V?',
          options: Object.freeze([
            'The meter sits in parallel with the lower 1 MΩ leg, slightly loading the node',
            '1 MΩ resistors cannot drop DC voltage',
            'The battery drains instantly',
          ]),
          correctIndex: 0,
          explanation: '1 MΩ ∥ 10 MΩ ≈ 0.909 MΩ, dropping the measured voltage from 5.00 V to ~4.76 V.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Voltmeter in parallel (high Z); ammeter in series (low R); ohmmeter strictly power-OFF.',
        'Account for 10 MΩ meter loading on high-impedance nodes.',
        'Verify 10× scope probe scaling and respect earth-grounded probe clips.',
      ]),
    }),
    Object.freeze({
      id: 'power-supplies-regulators',
      subjectId: 'practical-electronics',
      order: 2,
      level: 'Intermediate',
      title: 'Power Supplies and Voltage Regulators',
      summary: 'Design clean, safe low-voltage DC power rails using rectification, bulk filtering, linear regulators (7805, LM317), switching buck/boost converters, and local decoupling.',
      prerequisites: Object.freeze(['measurement-instruments']),
      objectives: Object.freeze([
        'Trace every block of a complete regulated DC power supply from AC input to decoupled IC load.',
        'Calculate LM317 adjustable output voltage and compare linear vs. buck converter efficiency.',
        'Select safe fuse, capacitor voltage headroom, and decoupling capacitors.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Complete power supply building blocks',
          body: 'An offline bench supply transforms AC down to safe low voltage, rectifies it with a full-wave bridge, smooths pulses with a bulk electrolytic capacitor, regulates firmly against line/load variation, and decouples high-frequency spikes right at each IC’s power pins with 100 nF ceramic capacitors.',
        }),
        Object.freeze({
          heading: 'Linear (7805 / LM317) vs. switching (buck / boost)',
          body: 'Linear regulators offer ultra-low output noise, simple wiring, and fast transient response — ideal for sensitive analog/audio circuits with small voltage drops. Switching buck converters step down efficiently (often 85–95%) via high-frequency PWM and an inductor, avoiding massive heat loss when dropping 12 V or 24 V down to 5 V or 3.3 V.',
          callout: 'Thermal check: even a TO-220 7805 without a heatsink becomes painfully hot above ~1 W of dissipation. Always compute P_loss = (V_in − V_out) × I_load early in design!',
        }),
        Object.freeze({
          heading: 'Protection & safety fundamentals',
          body: 'Include a properly rated fuse on the input, reverse-polarity protection (series Schottky diode or P-channel MOSFET), bulk capacitor voltage rating at least 1.5× maximum rail voltage, and ferrites/bulk caps for noisy motor/relay rails.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'psu-block-diagram',
          caption: 'End-to-end regulated DC power supply architecture from stepped-down AC input to locally decoupled IC loads.',
          alt: 'Block diagram of AC step-down, bridge rectifier, bulk capacitor, linear or buck regulator, and local decoupling',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'LM317 output voltage (ignoring tiny I_adj)',
          formula: 'V_out ≈ 1.25 × (1 + R2 / R1)',
          variables: 'R1: typically 240 Ω between OUT and ADJ; R2: ADJ to GND (Ω)',
          note: 'Requires ~2–3 V dropout headroom above V_out.',
        }),
        Object.freeze({
          label: 'Switching converter efficiency',
          formula: 'η = (P_out / P_in) × 100%   |   P_loss = P_in − P_out',
          variables: 'P = V × I (W)',
          note: 'High-efficiency buck converters dramatically shrink heatsink needs.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Configure an LM317 adjustable regulator with R1 = 240 Ω and R2 = 720 Ω. Calculate V_out (neglecting tiny I_adj).',
          given: 'R1 = 240 Ω, R2 = 720 Ω, V_ref = 1.25 V',
          steps: Object.freeze([
            'V_out ≈ 1.25 × (1 + 720 / 240) = 1.25 × (1 + 3) = 5.00 V.',
          ]),
          answer: 'V_out ≈ 5.00 V (feed with at least ~7.5–8 V input for dropout margin).',
          takeaway: 'Using 1% metal-film resistors keeps V_out tightly accurate without potentiometers.',
        }),
        Object.freeze({
          prompt: 'A buck converter takes 12.0 V at 0.70 A to deliver 5.0 V at 1.50 A. Compute its efficiency and power wasted as heat.',
          given: 'V_in = 12.0 V, I_in = 0.70 A; V_out = 5.0 V, I_out = 1.50 A',
          steps: Object.freeze([
            'Input power: P_in = 12.0 × 0.70 = 8.40 W.',
            'Output power: P_out = 5.0 × 1.50 = 7.50 W.',
            'Efficiency: η = (7.50 / 8.40) × 100% ≈ 89.3%.',
            'Heat loss: P_loss = 8.40 − 7.50 = 0.90 W (compare: a 7805 at 1.5 A would burn 10.5 W!).',
          ]),
          answer: 'η ≈ 89.3%,  P_loss = 0.90 W.',
          takeaway: 'Switching regulators dominate high-drop, high-current rails in modern embedded hardware.',
        }),
      ]),
      relatedComponents: Object.freeze(['7805-regulator', 'lm317-regulator', 'buck-converter', 'boost-converter', 'bridge-rectifier', 'electrolytic-capacitor', 'tantalum-capacitor', 'usb-c-connector', 'ferrite-bead']),
      relatedSimulations: Object.freeze(['diode-bridge-rectifier']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'pe2-q1',
          question: 'Why does a buck converter stay much cooler than a 7805 linear regulator when stepping 12 V down to 5 V at 1.5 A?',
          options: Object.freeze([
            'It stores and transfers energy using high-frequency switching and an inductor instead of burning excess voltage as heat',
            'It ignores conservation of energy',
            'It lowers load current automatically',
          ]),
          correctIndex: 0,
          explanation: 'A linear regulator drops (12 − 5) × 1.5 = 10.5 W as heat; an ~89% buck wastes under 1 W.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe2-q2',
          question: 'What is the approximate output voltage of an LM317 with R1 = 240 Ω and R2 = 240 Ω?',
          options: Object.freeze(['1.25 V', '2.50 V', '5.00 V']),
          correctIndex: 1,
          explanation: 'V_out ≈ 1.25 × (1 + 240 / 240) = 1.25 × 2 = 2.50 V.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'pe2-q3',
          question: 'Why should an electrolytic bulk capacitor have a voltage rating at least ~1.5× the steady DC rail voltage?',
          options: Object.freeze([
            'To provide safety headroom against peaks, transients, temperature stress, and aging',
            'To double its capacitance in microfarads',
            'So it works on reversed polarity',
          ]),
          correctIndex: 0,
          explanation: 'Running electrolytic capacitors right at their maximum voltage rating sharply reduces lifespan and risks venting.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe2-q4',
          question: 'When is a linear regulator STILL preferred over a switching buck converter?',
          options: Object.freeze([
            'Noise-sensitive analog/audio stages with small voltage drop and modest current',
            'Stepping 24 V down to 3.3 V at 3 A',
            'Mains-voltage AC rectification',
          ]),
          correctIndex: 0,
          explanation: 'Linear regulators generate zero switching ripple/EMI, making them ideal for clean low-current analog rails.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Choose linear regulators for low noise & small drops; buck converters for high efficiency.',
        'Always compute P_loss and leave voltage-rating headroom on filter capacitors.',
        'Place 100 nF ceramic decoupling caps right next to every active IC’s VCC/GND pins.',
      ]),
    }),
    Object.freeze({
      id: 'practical-transistor-amplifiers',
      subjectId: 'practical-electronics',
      order: 3,
      level: 'Intermediate',
      title: 'Transistors and Practical Amplifier Circuits',
      summary: 'Connect biasing, AC coupling capacitors, and emitter degeneration in a practical common-emitter amplifier — and know when to use an op-amp IC instead.',
      prerequisites: Object.freeze(['power-supplies-regulators']),
      objectives: Object.freeze([
        'Explain why voltage-divider bias stabilizes a BJT Q-point against β variation.',
        'Describe the roles of input/output coupling capacitors and the emitter resistor R_E.',
        'Estimate voltage gain A_v ≈ −R_C / R_E and collector DC voltage V_C.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Why practical BJT amps need voltage-divider bias',
          body: 'Simple fixed base-current bias shifts dramatically whenever transistor β varies or temperature rises. Adding R1 and R2 creates a stiff base voltage divider, while emitter resistor R_E introduces local negative feedback (degeneration) that stabilizes both the DC operating point (Q-point) and AC voltage gain.',
        }),
        Object.freeze({
          heading: 'AC coupling capacitors',
          body: 'Input capacitor C_in blocks any DC offset from the signal source so it cannot upset the transistor’s carefully chosen DC bias. Output capacitor C_out blocks the high DC collector voltage from entering the next stage or speaker, passing only the amplified AC waveform.',
        }),
        Object.freeze({
          heading: 'When to pick a discrete transistor vs. an op-amp',
          body: 'For general precision voltage amplification, filters, and sensor conditioning, an op-amp IC (such as LM358) delivers far better linearity, repeatability, and gain accuracy with fewer parts. Discrete BJTs and MOSFETs remain indispensable for RF front-ends, high-voltage stages, and high-current power switching.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'ce-amplifier',
          caption: 'Voltage-divider-biased common-emitter NPN amplifier with DC-blocking coupling capacitors (C_in, C_out) and stabilizing emitter resistor R_E.',
          alt: 'Common-emitter NPN amplifier schematic with voltage divider bias, RC, RE, and coupling capacitors',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Unbypassed CE AC voltage gain (approx.)',
          formula: 'A_v ≈ −R_C / R_E',
          variables: 'R_C: collector resistor (Ω), R_E: emitter resistor (Ω)',
          note: 'Negative sign denotes 180° phase inversion; largely independent of β!',
        }),
        Object.freeze({
          label: 'Quiescent collector DC voltage',
          formula: 'V_C = V_CC − I_C × R_C',
          variables: 'V_CC: supply (V), I_C: bias current (A)',
          note: 'Target V_C near mid-supply for maximum undistorted output swing.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'An unbypassed common-emitter amplifier on V_CC = 12.0 V uses R_C = 4.7 kΩ, R_E = 1.0 kΩ, and quiescent bias current I_C = 1.0 mA. Estimate voltage gain A_v and quiescent collector voltage V_C.',
          given: 'V_CC = 12.0 V, R_C = 4700 Ω, R_E = 1000 Ω, I_C = 0.001 A',
          steps: Object.freeze([
            'Approximate AC gain: A_v ≈ −4700 / 1000 = −4.7 (180° inverted).',
            'Quiescent collector voltage: V_C = 12.0 − (0.001 × 4700) = 12.0 − 4.7 = 7.30 V.',
          ]),
          answer: 'A_v ≈ −4.7  ·  V_C = 7.30 V (healthy headroom both up toward 12 V and down toward V_E ≈ 1.0 V!).',
          takeaway: 'Centering V_C safely between V_E and V_CC prevents premature clipping on either half-cycle.',
        }),
        Object.freeze({
          prompt: 'An audio stage injects 200 mV peak into the amplifier above (A_v ≈ −4.7). What output peak amplitude appears across C_out (unloaded)?',
          given: 'V_in,pk = 0.200 V, A_v ≈ −4.7',
          steps: Object.freeze([
            'Output peak: V_out,pk ≈ 0.200 × 4.7 = 0.94 V peak (inverted 180° relative to input).',
          ]),
          answer: '≈ 0.94 V peak (inverted, centered around 0 V DC after C_out).',
          takeaway: 'Remember that attaching a low-impedance load R_L in parallel with R_C drops actual gain to −(R_C ∥ R_L)/R_E.',
        }),
      ]),
      relatedComponents: Object.freeze(['bjt', 'pnp-transistor', 'op-amp', 'ceramic-capacitor', 'electrolytic-capacitor', 'resistor']),
      relatedSimulations: Object.freeze(['npn-transistor-switching', 'op-amp-intro']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'pe3-q1',
          question: 'What is the purpose of the input coupling capacitor C_in in a common-emitter amplifier?',
          options: Object.freeze([
            'Pass AC signal while blocking DC offset from disturbing the transistor’s bias point',
            'Short the base permanently to ground',
            'Multiply power-supply voltage by 2',
          ]),
          correctIndex: 0,
          explanation: 'Coupling caps act as open circuits at DC and low-impedance paths for AC audio/signal frequencies.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe3-q2',
          question: 'What happens to voltage gain in an unbypassed CE amp when you increase R_E?',
          options: Object.freeze([
            'Gain increases sharply',
            'Gain magnitude drops (|A_v| ≈ R_C / R_E) while stability and linearity improve',
            'The transistor switches permanently off',
          ]),
          correctIndex: 1,
          explanation: 'Emitter degeneration introduces negative feedback, trading raw gain for predictable, β-independent amplification.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'pe3-q3',
          question: 'Why should the quiescent collector voltage V_C sit near the middle of the available swing?',
          options: Object.freeze([
            'To maximize symmetric output swing without clipping on either positive or negative peaks',
            'To maximize idle heat dissipation',
            'Because capacitors fail above 1 V',
          ]),
          correctIndex: 0,
          explanation: 'If V_C sits too close to V_CC or ground, one half of a large AC sine wave clips early.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe3-q4',
          question: 'Why do most bench designs prefer an op-amp IC over a discrete BJT for precision low-frequency voltage amplification?',
          options: Object.freeze([
            'Op-amps offer repeatable gain set solely by resistor ratios, high input impedance, and far lower distortion',
            'Op-amps need no power rails',
            'BJTs cannot amplify AC',
          ]),
          correctIndex: 0,
          explanation: 'Negative-feedback op-amps hide device-to-device parameter drift far better than single-transistor stages.',
          difficulty: 'Beginner',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Voltage-divider bias + emitter resistor R_E keep the Q-point steady across β and temperature.',
        'Coupling caps isolate DC bias points between stages while passing AC signals.',
        'Use op-amps for precision voltage gain; use discrete BJTs/MOSFETs for power/RF/switching.',
      ]),
    }),
    Object.freeze({
      id: 'pcb-design-soldering',
      subjectId: 'practical-electronics',
      order: 4,
      level: 'Intermediate',
      title: 'PCB Design, Soldering and Troubleshooting',
      summary: 'Turn working breadboard prototypes into reliable soldered PCBs with clean ground planes, tight decoupling loops, proper trace sizing, and defect-free joints.',
      prerequisites: Object.freeze(['power-supplies-regulators']),
      objectives: Object.freeze([
        'Place decoupling capacitors, connectors, and high-current traces to minimize inductance and noise.',
        'Calculate voltage drop and heat loss across thin copper PCB traces.',
        'Identify cold solder joints, bridges, lifted pads, and ESD/heat damage habits.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Breadboard vs. soldered PCB reality',
          body: 'Breadboards add ~2–10 pF of stray capacitance between adjacent strips and several ohms of intermittent clip resistance — fine for low-speed labs, unreliable for MHz SPI, switching regulators, or vibration. Moving to a 2-layer PCB with a continuous ground plane dramatically improves signal integrity, noise immunity, and mechanical durability.',
        }),
        Object.freeze({
          heading: 'Top PCB layout habits',
          body: 'Keep high-di/dt switching loops tiny, avoid cutting big slots through your ground plane, place 100 nF decoupling capacitors immediately beside IC VCC/GND pins (before routing to the rail via!), and widen power traces based on peak current.',
        }),
        Object.freeze({
          heading: 'Soldering quality & visual defects',
          body: 'Heat both the pad AND the component lead simultaneously with a clean tinned iron tip (~330–370 °C for lead-free, slightly lower for leaded), feed rosin-core solder until it forms a smooth concave fillet, then remove solder before removing heat.',
          bullets: Object.freeze([
            'Cold joint: dull, grainy, balled-up solder that cracks or reads intermittently.',
            'Solder bridge: unintended short connecting two adjacent pins (fix with flux + solder wick).',
            'Lifted pad: caused by overheating a pad or pulling a component before solder fully melts.',
          ]),
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'pcb-layout-decoupling',
          caption: 'Good vs. poor PCB decoupling capacitor placement highlighting why short, direct loops suppress ringing and EMI.',
          alt: 'Comparison of tight PCB decoupling capacitor layout versus long inductive trace detour',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Trace resistance (1 oz copper ≈ 0.5 mΩ/square)',
          formula: 'R_trace ≈ R_sheet × (L / W)',
          variables: 'L: trace length, W: trace width (same units), R_sheet ≈ 0.5 mΩ/sq at 25 °C for 1 oz Cu',
          note: 'Doubling trace width halves resistance and drop.',
        }),
        Object.freeze({
          label: 'Trace voltage drop & heat',
          formula: 'V_drop = I × R_trace   |   P_trace = I² × R_trace',
          variables: 'I: current (A), R_trace: Ω',
          note: 'Check IPC-2152 trace-width calculators for temperature rise at high currents.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A 1 oz copper PCB trace has length/width aspect ratio L/W = 20 (for example 20 mm long × 1 mm wide) and carries 3.0 A DC. Estimate trace resistance, voltage drop, and heat dissipated (R_sheet ≈ 0.5 mΩ/sq).',
          given: 'L/W = 20 squares, R_sheet = 0.0005 Ω/sq, I = 3.0 A',
          steps: Object.freeze([
            'Trace resistance: R_trace = 0.0005 × 20 = 0.010 Ω (10 mΩ).',
            'Voltage drop: V_drop = 3.0 × 0.010 = 0.030 V = 30 mV.',
            'Power dissipated along trace: P = 3.0² × 0.010 = 0.090 W = 90 mW.',
          ]),
          answer: 'R ≈ 10 mΩ,  V_drop = 30 mV,  P = 90 mW (remember return path doubles loop drop to 60 mV!).',
          takeaway: 'Use wide copper pours or planes for high-current power and ground paths.',
        }),
        Object.freeze({
          prompt: 'If you widen that trace from 1 mm to 2 mm (same 20 mm length, 3.0 A), what happens to V_drop and heat loss?',
          given: 'L/W halves from 20 to 10 squares',
          steps: Object.freeze([
            'Resistance halves: R_trace = 5 mΩ.',
            'Voltage drop halves: 15 mV; heat loss halves: 45 mW.',
          ]),
          answer: 'R = 5 mΩ,  V_drop = 15 mV,  P = 45 mW.',
          takeaway: 'Wide traces and solid ground planes fix both voltage sag and thermal rise together.',
        }),
      ]),
      relatedComponents: Object.freeze(['breadboard', 'pin-header', 'terminal-block', 'ceramic-capacitor', 'ferrite-bead', 'usb-c-connector']),
      relatedSimulations: Object.freeze([]),
      quiz: Object.freeze([
        Object.freeze({
          id: 'pe4-q1',
          question: 'Where should a 100 nF decoupling capacitor be placed relative to an IC’s VCC and GND pins?',
          options: Object.freeze([
            'As close to the pins as possible with short, direct traces',
            'In the opposite corner of the PCB next to the USB connector',
            'Only on boards powered above 48 V',
          ]),
          correctIndex: 0,
          explanation: 'Long traces add parasitic inductance that prevents the capacitor from supplying fast nanosecond current spikes.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe4-q2',
          question: 'What does a dull, lumpy, cracked solder joint usually indicate?',
          options: Object.freeze([
            'An ideal high-strength joint',
            'A cold solder joint caused by insufficient heat or movement while cooling',
            'Excess copper thickness',
          ]),
          correctIndex: 1,
          explanation: 'Reflow the joint with fresh flux until solder wets both pad and lead smoothly.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe4-q3',
          question: 'Which tool combination cleans up an accidental solder bridge between two fine IC pins most safely?',
          options: Object.freeze(['A screwdriver', 'Flux plus braided solder wick (and a temperature-controlled iron)', 'Hammer and chisel']),
          correctIndex: 1,
          explanation: 'Flux lowers surface tension while copper braid wicks away excess molten solder without ripping pads.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe4-q4',
          question: 'Why does a continuous ground plane on a 2-layer PCB outperform skinny daisy-chained ground wires?',
          options: Object.freeze([
            'It provides a low-impedance, low-inductance return path that reduces voltage drop and EMI',
            'It removes the need for resistors',
            'It converts DC to AC',
          ]),
          correctIndex: 0,
          explanation: 'Return currents naturally follow directly underneath signal traces, shrinking loop area and noise.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Place decoupling caps right beside IC pins and keep ground planes unbroken.',
        'Widen high-current traces to cut voltage drop and heat (R ≈ R_sheet × L/W).',
        'Aim for smooth concave solder fillets; inspect for bridges and cold joints before power-up.',
      ]),
    }),
    Object.freeze({
      id: 'circuit-testing-fault-diagnosis',
      subjectId: 'practical-electronics',
      order: 5,
      level: 'Advanced',
      title: 'Electronic Circuit Testing and Fault Diagnosis',
      summary: 'Debug dead or flaky prototypes systematically using visual checks, power-off continuity tests, DC rail audits, half-splitting, and ground-shift diagnosis.',
      prerequisites: Object.freeze(['measurement-instruments', 'pcb-design-soldering']),
      objectives: Object.freeze([
        'Execute a disciplined 5-step fault-diagnosis workflow without making blind guesses.',
        'Use the half-split method to isolate faulty stages in multi-block systems quickly.',
        'Quantify ground-bounce voltage shift and confirm fixes with repeatable retesting.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Why systematic debugging beats random part-swapping',
          body: 'Swapping components at random often introduces new faults (lifted pads, reversed parts) while hiding the real root cause. Follow a strict order from safest/fastest checks to live signal tracing — and ALWAYS change only one variable at a time.',
          bullets: Object.freeze([
            '1. Visual inspection: polarity of electrolytic caps/LEDs/IC notch, solder bridges, missing jumpers, scorch marks.',
            '2. Power-off resistance check: measure between VCC and GND BEFORE plugging in to catch dead shorts.',
            '3. DC rail audit: power on via a current-limited bench supply; verify every rail (5 V, 3.3 V, GND) right at the IC pins.',
            '4. Signal tracing / half-splitting: check the midpoint of the signal chain to eliminate half the circuit in one probe!',
            '5. Fix & verify root cause: confirm no secondary component was stressed and retest under real load.',
          ]),
        }),
        Object.freeze({
          heading: 'Classic hidden fault — ground shift & missing common GND',
          body: 'Whenever a breadboard jumper or motor return shares a thin wire with sensor ground, load current I creates an IR voltage drop along the wire (ground shift). Your MCU sees shifted voltages that look like "mystery sensor drift" until measured directly relative to the MCU’s own GND pin.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'fault-diagnosis-flow',
          caption: 'Five-stage bench troubleshooting sequence: Visual → Power-Off Shorts → DC Rails → Signal Trace → Fix & Retest.',
          alt: 'Five-step electronic circuit troubleshooting flowchart',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Half-split search steps',
          formula: 'Checks ≈ ⌈log₂(N)⌉',
          variables: 'N: number of sequential stages in a signal chain',
          note: 'Testing the midpoint isolates a fault in an 8-stage chain in just 3 checks!',
        }),
        Object.freeze({
          label: 'Ground-shift drop error',
          formula: 'ΔV_GND = I_return × R_wire',
          variables: 'I_return: shared load current (A), R_wire: jumper/trace resistance (Ω)',
          note: 'Causes readings to drift whenever high-current loads switch on.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A 2.0 A actuator shares a single thin breadboard return jumper (R_wire = 0.25 Ω) with an analog sensor referenced to a 5.0 V rail. How much ground shift appears when the actuator switches on, and what effective supply voltage remains across the actuator?',
          given: 'I = 2.0 A, R_wire = 0.25 Ω, V_rail = 5.0 V',
          steps: Object.freeze([
            'Ground voltage drop: ΔV_GND = 2.0 × 0.25 = 0.50 V (500 mV)!',
            'Effective voltage left across load: 5.00 − 0.50 = 4.50 V.',
          ]),
          answer: '500 mV ground shift; only 4.50 V left across the load (and sensor reads falsely offset!).',
          takeaway: 'Use star-grounding or dedicated heavy return wires for actuators so load spikes never pollute analog references.',
        }),
        Object.freeze({
          prompt: 'A linear signal chain has 8 sequential stages (input buffer → filter → amp → ADC, etc.) and produces no output. How many midpoint checks does half-splitting need in the worst case?',
          given: 'N = 8 stages',
          steps: Object.freeze([
            'Checks = ⌈log₂(8)⌉ = 3 checks (check stage 4 → then 2 or 6 → then odd neighbor).',
          ]),
          answer: 'Only 3 measurements (versus up to 8 checking sequentially!).',
          takeaway: 'Always cut the search space in half rather than probing every single node one by one.',
        }),
      ]),
      relatedComponents: Object.freeze(['breadboard', 'terminal-block', 'resistor', 'red-led', 'relay-module', 'usb-c-connector']),
      relatedSimulations: Object.freeze(['circuit-lab', 'led-current-limiting', 'voltage-divider']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'pe5-q1',
          question: 'What is the safest FIRST electrical check to run before applying power to a newly soldered PCB?',
          options: Object.freeze([
            'Measure resistance/continuity between power rails and GND (power OFF) to catch dead shorts',
            'Connect a car battery directly to test max current',
            'Turn up the oscilloscope brightness',
          ]),
          correctIndex: 0,
          explanation: 'A quick power-off short check (followed by a current-limited bench supply) prevents instant smoke and ruined ICs.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe5-q2',
          question: 'How does the half-split method speed up debugging a 16-stage signal path?',
          options: Object.freeze([
            'Probing the midpoint eliminates half the circuit per test, needing at most 4 checks',
            'It replaces half the resistors automatically',
            'It requires no test equipment',
          ]),
          correctIndex: 0,
          explanation: 'log₂(16) = 4 checks — dramatically faster than probing every stage sequentially.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'pe5-q3',
          question: 'A motor turning ON causes nearby analog temperature readings to jump sharply. What is the most likely culprit?',
          options: Object.freeze([
            'Shared ground impedance causing ΔV_GND = I × R ground shift and supply rail dip',
            'The thermometer changed units from °C to °F',
            'Static HTML routing',
          ]),
          correctIndex: 0,
          explanation: 'Separate high-current motor returns back to the supply star point and add local decoupling caps.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'pe5-q4',
          question: 'Why should you change only ONE variable or component at a time while troubleshooting?',
          options: Object.freeze([
            'So you can prove which exact change fixed (or caused) the symptom instead of guessing',
            'Because multimeters cannot work twice in a row',
            'To use more solder',
          ]),
          correctIndex: 0,
          explanation: 'Isolating one change preserves clear cause-and-effect reasoning and prevents creating secondary faults.',
          difficulty: 'Beginner',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Follow Visual → Power-Off Shorts → DC Rails → Signal Trace → Fix & Retest.',
        'Half-splitting finds faults in ⌈log₂(N)⌉ probes; always change one thing at a time.',
        'Separate high-current returns from sensitive analog grounds to prevent ΔV_GND shift.',
      ]),
    }),
  ]),
});
