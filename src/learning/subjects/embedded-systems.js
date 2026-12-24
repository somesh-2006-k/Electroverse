export const EMBEDDED_SYSTEMS = Object.freeze({
  id: 'embedded-systems',
  order: '04',
  title: 'Embedded Systems',
  shortDescription: 'Microcontroller GPIO, pull-ups, ADC/PWM sensor interfacing, serial buses, and power budgets.',
  targetPhase: '6.3',
  progression: Object.freeze(['Beginner', 'Intermediate', 'Advanced']),
  plannedTopics: Object.freeze([
    'Introduction to embedded systems and microcontrollers',
    'Arduino and ESP32 architecture',
    'GPIO, digital and analog interfacing',
    'Sensors, actuators, and communication protocols',
    'Embedded system design and real-time applications',
  ]),
  relatedComponents: Object.freeze(['arduino-uno', 'esp32-dev-board', 'esp8266-dev-board', 'stm32-dev-board', 'dht11', 'dht22', 'hc-sr04', 'pir-sensor', 'mpu6050', 'hall-effect-sensor', 'hc05-bluetooth-module', 'gps-module', 'rfid-module', 'relay-module']),
  relatedSimulations: Object.freeze(['led-current-limiting', 'voltage-divider', 'npn-transistor-switching']),
  lessons: Object.freeze([
    Object.freeze({
      id: 'intro-embedded-microcontrollers',
      subjectId: 'embedded-systems',
      order: 1,
      level: 'Beginner',
      title: 'Introduction to Embedded Systems and Microcontrollers',
      summary: 'Understand what distinguishes dedicated embedded hardware from general-purpose computers, explore the inside of a microcontroller, and budget battery power accurately.',
      prerequisites: Object.freeze([]),
      objectives: Object.freeze([
        'Contrast a single-chip microcontroller (MCU) with a microprocessor (MPU) system.',
        'Identify core MCU subsystems: CPU, Flash, SRAM, clock, timers, ADC, GPIO, and serial peripherals.',
        'Calculate average current draw and estimated battery runtime across sleep and active duty cycles.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'What makes a system “embedded”',
          body: 'An embedded system is a dedicated computer built inside a larger physical product — a thermostat, drone flight controller, microwave oven, or wearable heart-rate monitor. Unlike a laptop running arbitrary apps, embedded firmware executes a tightly scoped sense → compute → actuate loop reliably under strict cost, power, size, and timing constraints.',
        }),
        Object.freeze({
          heading: 'MCU vs. MPU (one chip vs. multi-chip)',
          body: 'A microprocessor (MPU) houses mainly the CPU core and relies on external DRAM, storage, and I/O chips — ideal for Linux SBCs like Raspberry Pi. A microcontroller (MCU) packs CPU, non-volatile Flash program memory, SRAM data memory, clock oscillator, timers, ADC, GPIO, and serial buses onto a single silicon die so it boots in milliseconds and draws milliwatts (or microwatts in sleep).',
        }),
        Object.freeze({
          heading: 'Key constraint — energy & battery budgeting',
          body: 'Many embedded nodes run on batteries for months. Keeping the MCU awake continuously drains cells rapidly; duty-cycling between low-power sleep and brief active bursts multiplies battery life dramatically. Theoretical runtime estimates assume ideal cell capacity — real batteries derate at low temperature, high pulse current, and regulator conversion losses.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'mcu-block',
          caption: 'Internal block diagram of a typical single-chip microcontroller integrating CPU, Flash, SRAM, clocking, and analog/digital I/O peripherals.',
          alt: 'Microcontroller internal architecture showing CPU, Flash, SRAM, clock, GPIO, ADC, timers, and serial buses',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Duty-cycled average current',
          formula: 'I_avg = (D · I_active) + ((1 − D) · I_sleep)',
          variables: 'D: active time fraction (0…1), I_active/I_sleep: amps (A)',
          note: 'Even brief Wi-Fi or radio transmit bursts can dominate I_avg.',
        }),
        Object.freeze({
          label: 'Ideal battery runtime estimate',
          formula: 't_hours ≈ C_mAh / I_avg,mA',
          variables: 'C_mAh: battery capacity (mAh), I_avg,mA: average draw (mA)',
          note: 'Always apply real-world derating (typically 70–85% usable capacity).',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'A sensor node powered by a 2000 mAh battery draws 110 mA while active (10% of the time) and 10 mA while sleeping (90% of the time). Calculate I_avg and ideal runtime, and compare against staying always active.',
          given: 'C = 2000 mAh, I_active = 110 mA (D = 0.10), I_sleep = 10 mA (1 − D = 0.90)',
          steps: Object.freeze([
            'Average current: I_avg = (0.10 × 110) + (0.90 × 10) = 11 + 9 = 20.0 mA.',
            'Duty-cycled runtime: t ≈ 2000 / 20.0 = 100 hours.',
            'Always-active runtime: t ≈ 2000 / 110 ≈ 18.2 hours.',
          ]),
          answer: 'I_avg = 20.0 mA → ~100 h (vs. ~18.2 h always on — 5.5× longer!).',
          takeaway: 'Sleep-mode engineering saves more energy than shaving a few milliamps off active code.',
        }),
        Object.freeze({
          prompt: 'Why does a real prototype with a 2000 mAh battery rarely achieve the full 100 h ideal estimate above?',
          given: 'Theoretical t = 100 h',
          steps: Object.freeze([
            'Apply typical 80% usable capacity derating (cutoff voltage, aging, temperature): 2000 × 0.80 = 1600 mAh.',
            'Estimate practical runtime: 1600 / 20.0 = 80 hours (less if regulator quiescent current or LEDs add load).',
          ]),
          answer: '~80 hours practical estimate (before quiescent/indicator LED draws).',
          takeaway: 'Always separate ideal datasheet estimates from measured bench current draw.',
        }),
      ]),
      relatedComponents: Object.freeze(['arduino-uno', 'esp32-dev-board', 'esp8266-dev-board', 'stm32-dev-board', 'buck-converter']),
      relatedSimulations: Object.freeze(['led-current-limiting']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'es1-q1',
          question: 'Which statement best distinguishes a microcontroller (MCU) from a general-purpose microprocessor (MPU)?',
          options: Object.freeze([
            'An MCU integrates CPU, Flash, SRAM, and peripherals on one chip',
            'An MCU cannot run loops or read sensors',
            'An MPU never needs external memory',
          ]),
          correctIndex: 0,
          explanation: 'MCUs are self-contained single-chip devices optimized for control, low power, and real-time I/O.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es1-q2',
          question: 'Where does an embedded microcontroller store your compiled firmware so it survives power loss?',
          options: Object.freeze(['SRAM', 'Non-volatile Flash memory', 'ALU registers']),
          correctIndex: 1,
          explanation: 'Flash retains program code when powered off; SRAM holds volatile runtime variables and stack data.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es1-q3',
          question: 'A 1000 mAh battery powers a node drawing 25 mA continuously. What is its ideal runtime?',
          options: Object.freeze(['20 hours', '40 hours', '250 hours']),
          correctIndex: 1,
          explanation: 't ≈ 1000 mAh / 25 mA = 40 hours (before derating for real-world losses).',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es1-q4',
          question: 'Why are status LEDs often removed or dimmed on battery-powered sensor nodes?',
          options: Object.freeze([
            'LEDs block Wi-Fi antennas',
            'Even a 5 mA indicator LED can easily exceed deep-sleep MCU current by orders of magnitude',
            'LEDs corrupt Flash memory',
          ]),
          correctIndex: 1,
          explanation: 'A microcontroller sleeping at 50 µA with a 5 mA power LED wastes 100× more current on the LED than on the MCU itself.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'MCUs bundle CPU, Flash, SRAM, timers, ADC, and serial buses on a single low-power die.',
        'Duty-cycling between sleep and active bursts dramatically extends battery life.',
        'Always derate ideal battery capacity estimates against actual bench current.',
      ]),
    }),
    Object.freeze({
      id: 'arduino-esp32-architecture',
      subjectId: 'embedded-systems',
      order: 2,
      level: 'Beginner',
      title: 'Arduino and ESP32 Architecture',
      summary: 'Compare the 8-bit 5 V Arduino Uno (ATmega328P) against the 32-bit 3.3 V dual-core ESP32 so you pick the right board — and avoid lethal 5 V logic mistakes.',
      prerequisites: Object.freeze(['intro-embedded-microcontrollers']),
      objectives: Object.freeze([
        'Compare clock speed, word width, memory, ADC resolution, and wireless capabilities of Arduino Uno and ESP32.',
        'Explain why connecting 5 V signals directly to ESP32 3.3 V GPIOs risks permanent damage.',
        'Calculate ADC quantization step size (mV/LSB) and digital code values for both 10-bit and 12-bit ADCs.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Choosing between Arduino Uno and ESP32',
          body: 'Arduino Uno (ATmega328P) excels for clean 5 V bench labs, ultra-predictable timing, and simple sensor learning because it has no background radio OS. ESP32 brings 32-bit dual-core speed (up to 240 MHz), hundreds of kilobytes of SRAM, megabytes of Flash, built-in Wi-Fi/BLE, and FreeRTOS multitasking — making it ideal for connected IoT nodes.',
        }),
        Object.freeze({
          heading: 'Critical hardware warning — 5 V vs. 3.3 V logic',
          body: 'Arduino Uno runs at 5.0 V logic; ESP32 (and ESP8266 / STM32) run at 3.3 V logic and are generally NOT 5 V tolerant on GPIO pins.',
          callout: 'Always step a 5 V sensor output (such as an HC-SR04 ECHO pin) down to 3.3 V using a resistive voltage divider or logic-level shifter before feeding an ESP32 input!',
        }),
        Object.freeze({
          heading: 'Theoretical ADC resolution vs. real accuracy',
          body: 'An N-bit ADC divides its reference voltage V_ref into 2ᴺ discrete steps (codes 0 to 2ᴺ − 1). Theoretical step size is V_ref / (2ᴺ − 1). Practically, real ADCs suffer offset, gain error, noise, and non-linearity — the ESP32’s internal ADC in particular is famously non-linear near the top and bottom rails unless calibrated.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'arduino-esp32-compare',
          caption: 'Side-by-side comparison of Arduino Uno (ATmega328P, 5 V, 10-bit ADC) and ESP32 (3.3 V, 12-bit ADC, Wi-Fi/BLE).',
          alt: 'Comparison card diagram contrasting Arduino Uno ATmega328P and ESP32 specifications',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'ADC quantization step size',
          formula: 'ΔV = V_ref / (2ᴺ − 1)',
          variables: 'V_ref: reference voltage (V), N: ADC bit depth',
          note: 'Smaller ΔV means finer theoretical voltage resolution.',
        }),
        Object.freeze({
          label: 'ADC raw code conversion',
          formula: 'Code = round((V_in / V_ref) × (2ᴺ − 1))',
          variables: '0 ≤ V_in ≤ V_ref, integer Code ∈ [0, 2ᴺ − 1]',
          note: 'Assumes ideal linear ADC without offset/noise.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Compare theoretical ADC step sizes (mV per step) for an Arduino Uno (10-bit, V_ref = 5.0 V) and an ESP32 (12-bit, V_ref = 3.3 V), and find the Uno reading for V_in = 2.50 V.',
          given: 'Uno: N = 10, V_ref = 5.0 V; ESP32: N = 12, V_ref = 3.3 V',
          steps: Object.freeze([
            'Uno step size: ΔV = 5.0 / (1024 − 1) = 5.0 / 1023 ≈ 0.004888 V = 4.89 mV/step.',
            'ESP32 step size: ΔV = 3.3 / (4096 − 1) = 3.3 / 4095 ≈ 0.000806 V = 0.81 mV/step.',
            'Uno code at 2.50 V: round((2.50 / 5.0) × 1023) = round(511.5) = 512.',
          ]),
          answer: 'Uno: ~4.89 mV/step (code 512 at 2.50 V)  ·  ESP32: ~0.81 mV/step.',
          takeaway: 'Finer theoretical resolution does not eliminate noise — averaging or an external precision ADC may still be needed on ESP32.',
        }),
        Object.freeze({
          prompt: 'You need to connect a 5.0 V HC-SR04 ultrasonic sensor ECHO signal into a 3.3 V ESP32 GPIO input. Design a quick voltage divider using R1 = 1 kΩ (top) and R2 = 2 kΩ (bottom) and verify the resulting voltage.',
          given: 'V_in = 5.0 V, R1 = 1 kΩ, R2 = 2 kΩ',
          steps: Object.freeze([
            'V_out = 5.0 × 2000 / (1000 + 2000) = 10,000 / 3000 ≈ 3.33 V (if using 1 kΩ + 1.8 kΩ → 3.21 V for extra safety margin!).',
          ]),
          answer: 'With 1 kΩ / 2 kΩ: ~3.33 V (or 1 kΩ / 1.8 kΩ → ~3.21 V, safely under 3.3 V).',
          takeaway: 'Reuse the voltage-divider equation from Circuit Analysis directly inside mixed-voltage embedded builds.',
        }),
      ]),
      relatedComponents: Object.freeze(['arduino-uno', 'esp32-dev-board', 'esp8266-dev-board', 'stm32-dev-board', 'hc-sr04', 'resistor']),
      relatedSimulations: Object.freeze(['voltage-divider']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'es2-q1',
          question: 'What is the maximum raw integer code of a 10-bit ADC like the one on Arduino Uno?',
          options: Object.freeze(['255', '512', '1023', '4095']),
          correctIndex: 2,
          explanation: '2¹⁰ = 1024 codes numbered 0 through 1023.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es2-q2',
          question: 'What happens if you wire a 5.0 V digital output directly into a non-5V-tolerant 3.3 V ESP32 GPIO input?',
          options: Object.freeze([
            'It safely boosts ESP32 clock speed',
            'It risks over-voltage damage to the input protection diodes and GPIO pin',
            'It automatically converts the signal to I²C',
          ]),
          correctIndex: 1,
          explanation: 'Always use a voltage divider or logic-level shifter when interfacing 5 V outputs to 3.3 V microcontrollers.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es2-q3',
          question: 'Which advantage makes ESP32 a stronger fit than Arduino Uno for a Wi-Fi telemetry logger?',
          options: Object.freeze([
            'Integrated Wi-Fi/BLE, far larger SRAM/Flash, and dual 32-bit cores',
            '5 V tolerant GPIOs',
            'Lower clock frequency',
          ]),
          correctIndex: 0,
          explanation: 'ESP32 includes radios and ample memory on-chip; Uno requires external shields and has only 2 KB SRAM.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es2-q4',
          question: 'Why might an ESP32 ADC reading deviate noticeably from ΔV = 3.3 / 4095 near 0 V or 3.3 V?',
          options: Object.freeze([
            'Real internal ADCs have non-linearity, offset, and noise near the rails',
            'Binary numbers lose precision above 1000',
            'PWM disables the ADC permanently',
          ]),
          correctIndex: 0,
          explanation: 'Ideal quantization assumes perfect linearity; real MCU ADCs require calibration or external references for precision measurement.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Uno (ATmega328P) is 5 V / 8-bit / 10-bit ADC; ESP32 is 3.3 V / 32-bit / 12-bit ADC + Wi-Fi/BLE.',
        'Protect 3.3 V GPIOs from 5 V outputs with dividers or level shifters.',
        'Check datasheet ADC accuracy — theoretical LSB resolution is not guaranteed accuracy.',
      ]),
    }),
    Object.freeze({
      id: 'gpio-digital-analog-interfacing',
      subjectId: 'embedded-systems',
      order: 3,
      level: 'Intermediate',
      title: 'GPIO, Digital and Analog Interfacing',
      summary: 'Design rock-solid digital inputs with pull-ups and debouncing, protect output pins with current limiting, and generate analog-like control with PWM.',
      prerequisites: Object.freeze(['arduino-esp32-architecture']),
      objectives: Object.freeze([
        'Eliminate floating digital inputs using pull-up or pull-down resistors.',
        'Debounce mechanical tactile switches in hardware (RC) or software.',
        'Size LED series resistors within MCU pin current limits and calculate PWM average voltage.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Digital outputs & pin current limits',
          body: 'GPIO pins are NOT power supplies! Typical ATmega328P pins should stay near ≤ 20 mA continuous (40 mA absolute max); ESP32 pins are even lower (typically ≤ 12 mA recommended). Driving an LED always needs a series resistor; driving a motor, relay coil, or high-power LED strip needs an NPN BJT, N-channel MOSFET, or relay module.',
        }),
        Object.freeze({
          heading: 'Floating inputs, pull-ups, and switch bounce',
          body: 'An unconnected CMOS input floats unpredictably between HIGH and LOW from stray electric fields. Enabling internal INPUT_PULLUP connects a weak resistor (~20–50 kΩ) from GPIO to VCC so idle reads HIGH and pressing the grounded switch reads LOW.',
          callout: 'Mechanical bounce: real push-buttons physically chatter open/closed for ~1–20 ms on every press, producing dozens of false counts unless debounced via an RC filter or non-blocking timestamp check in firmware.',
        }),
        Object.freeze({
          heading: 'PWM — digital approximation of analog output',
          body: 'Most MCUs lack true multi-channel DACs, so they switch a digital pin rapidly between 0 V and VCC at fixed frequency while varying duty cycle D = t_on / T. Average voltage is V_avg = D × VCC. An LED appears smoothly dimmed by human persistence of vision; motors and RC low-pass filters average PWM directly into torque or DC voltage.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'gpio-pullup-pwm',
          caption: 'Active-LOW button wired with a pull-up resistor (left) and PWM waveforms showing 25%, 50%, and 75% duty cycles (right).',
          alt: 'GPIO input pull-up button schematic next to PWM duty cycle waveforms at 25%, 50%, and 75%',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'PWM average voltage',
          formula: 'V_avg = D × V_CC   (where D = t_on / T)',
          variables: 'D: duty cycle fraction (0…1), V_CC: logic high voltage (V)',
          note: 'Effective DC value after averaging/low-pass filtering.',
        }),
        Object.freeze({
          label: 'RC hardware debounce constant',
          formula: 'τ = R × C',
          variables: 'R: series/pull-up resistor (Ω), C: debounce capacitor (F)',
          note: 'Pair with a Schmitt-trigger input so slow edges switch crisply.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Calculate the average PWM voltage for (a) a 5.0 V Arduino pin at 60% duty cycle, and (b) a 3.3 V ESP32 pin at 25% duty cycle.',
          given: '(a) V_CC = 5.0 V, D = 0.60; (b) V_CC = 3.3 V, D = 0.25',
          steps: Object.freeze([
            '(a) V_avg = 0.60 × 5.0 V = 3.00 V.',
            '(b) V_avg = 0.25 × 3.3 V = 0.825 V.',
          ]),
          answer: '(a) 3.00 V  ·  (b) 0.825 V.',
          takeaway: 'Remember that the raw pin still swings all the way between 0 V and V_CC — an oscilloscope sees square waves, not steady DC!',
        }),
        Object.freeze({
          prompt: 'A tactile switch uses a 10 kΩ pull-up resistor and a 100 nF debounce capacitor across the switch. Find τ and the approximate 5τ settling window.',
          given: 'R = 10 kΩ (10,000 Ω), C = 100 nF (10⁻⁷ F)',
          steps: Object.freeze([
            'Time constant: τ = 10,000 × 10⁻⁷ = 0.001 s = 1.0 ms.',
            '5τ settling time: 5 × 1.0 ms = 5.0 ms (covers brief contact chatter; larger C like 1 µF gives 10 ms τ).',
          ]),
          answer: 'τ = 1.0 ms,  5τ = 5.0 ms.',
          takeaway: 'Software debouncing (ignoring transitions within 20–50 ms using millis()) avoids adding extra capacitors on crowded PCBs.',
        }),
      ]),
      relatedComponents: Object.freeze(['tactile-switch', 'resistor', 'red-led', 'ceramic-capacitor', 'potentiometer', 'ldr']),
      relatedSimulations: Object.freeze(['led-current-limiting', 'npn-transistor-switching']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'es3-q1',
          question: 'When a button is wired between a GPIO pin and GND with INPUT_PULLUP enabled, what does the pin read while NOT pressed?',
          options: Object.freeze(['LOW', 'HIGH', 'Undefined / random']),
          correctIndex: 1,
          explanation: 'The internal pull-up resistor holds the idle pin cleanly at VCC (HIGH); pressing the button shorts it to GND (LOW).',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es3-q2',
          question: 'Why does pressing a mechanical push-button once sometimes increment a counter 5 times?',
          options: Object.freeze([
            'The MCU clock runs too slowly',
            'Contact bounce causes rapid open/close chatter for several milliseconds',
            'Pull-up resistors oscillate at 1 MHz',
          ]),
          correctIndex: 1,
          explanation: 'Mechanical contacts bounce physically; hardware RC filtering or software debouncing suppresses false edges.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es3-q3',
          question: 'What is the average voltage of a 5 V PWM signal at 40% duty cycle?',
          options: Object.freeze(['1.25 V', '2.0 V', '3.0 V', '4.0 V']),
          correctIndex: 1,
          explanation: 'V_avg = 0.40 × 5.0 V = 2.0 V.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es3-q4',
          question: 'Why should you drive a 12 V solenoid or relay coil through a transistor instead of directly from a GPIO pin?',
          options: Object.freeze([
            'GPIO pins are limited to 3.3 V / 5 V and only ~12–20 mA, and inductive coils generate damaging flyback spikes',
            'Transistors turn DC into Wi-Fi signals',
            'Relays only accept analog voltages',
          ]),
          correctIndex: 0,
          explanation: 'Use a BJT/MOSFET stage plus a flyback diode to isolate voltage, current, and inductive transients from the MCU.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Never leave digital inputs floating — use pull-up or pull-down resistors.',
        'Debounce mechanical buttons in hardware (RC) or non-blocking firmware timers.',
        'PWM varies duty cycle to approximate analog control while switching strictly between 0 V and VCC.',
      ]),
    }),
    Object.freeze({
      id: 'sensors-actuators-protocols',
      subjectId: 'embedded-systems',
      order: 4,
      level: 'Intermediate',
      title: 'Sensors, Actuators and Communication Protocols',
      summary: 'Interface real-world sensors and actuators reliably, and choose cleanly among UART, I²C, and SPI serial buses.',
      prerequisites: Object.freeze(['gpio-digital-analog-interfacing']),
      objectives: Object.freeze([
        'Match sensor types (analog, digital pulse, I²C/SPI modules) to the correct MCU interface.',
        'Compare UART, I²C, and SPI by wire count, speed, addressing, and typical use cases.',
        'Calculate ultrasonic time-of-flight distance and UART byte throughput.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Sensors & actuators across the stack',
          body: 'Analog sensors (LDR, NTC thermistor, Hall-effect) feed an ADC through conditioning dividers. Smart digital modules do conversion internally and stream readings over protocols: HC-SR04 outputs an echo pulse width, DHT11/DHT22 use a custom 1-wire protocol, MPU6050 uses I²C, GPS and HC-05 Bluetooth modules use UART, and RFID readers commonly use SPI or I²C.',
        }),
        Object.freeze({
          heading: 'UART vs. I²C vs. SPI',
          body: 'All three require a SHARED GROUND reference between devices, yet optimize for different constraints:',
          bullets: Object.freeze([
            'UART (TX, RX — async): point-to-point between two devices, configurable baud rate (e.g. 9600 or 115200 bps). Cross TX→RX and RX←TX.',
            'I²C (SDA, SCL — open-drain): multi-device bus using 7-bit addresses over just 2 wires; REQUIRES pull-up resistors (typically 2.2 kΩ–4.7 kΩ) to VCC.',
            'SPI (SCLK, MOSI, MISO, CS): highest speed, full-duplex, push-pull signals; requires one dedicated CS (chip-select) wire per slave device.',
          ]),
        }),
        Object.freeze({
          heading: 'Practical wiring & noise tips',
          body: 'Keep I²C and SPI wires short on breadboards to avoid stray capacitance rounding off clock edges. Remember inductive actuators (relays, solenoids, DC motors) can inject huge ground bounce and reset your MCU unless powered from a separate rail with a flyback diode and decoupling capacitors.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'serial-protocols',
          caption: 'Pin-level comparison of UART (TX/RX), I²C (SCL/SDA open-drain bus), and SPI (SCLK/MOSI/MISO/CS) — all sharing a common GND.',
          alt: 'Wiring diagram comparing UART, I2C, and SPI embedded serial protocols',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Ultrasonic round-trip distance (HC-SR04)',
          formula: 'd = (t_echo × v_sound) / 2',
          variables: 't_echo: pulse width (µs), v_sound ≈ 0.0343 cm/µs at ~20 °C',
          note: 'Divide by 2 because sound travels to the target AND back.',
        }),
        Object.freeze({
          label: 'UART 8N1 byte throughput',
          formula: 'Bytes/sec = Baud / 10',
          variables: '10 bits/frame = 1 start + 8 data + 1 stop bit',
          note: 'Actual payload rate is lower if protocol headers/delays are added.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'An HC-SR04 ultrasonic sensor returns an echo pulse of 1176 µs in room-temperature air (v_sound ≈ 0.0343 cm/µs). Compute the target distance.',
          given: 't_echo = 1176 µs, v_sound = 0.0343 cm/µs',
          steps: Object.freeze([
            'Round-trip path length: 1176 × 0.0343 ≈ 40.34 cm.',
            'Divide by 2 for one-way distance: d = 40.34 / 2 ≈ 20.17 cm.',
          ]),
          answer: 'd ≈ 20.2 cm (speed of sound shifts slightly with air temperature!).',
          takeaway: 'Precision ultrasonic systems also measure air temperature (for example with a DHT22) to compensate v_sound.',
        }),
        Object.freeze({
          prompt: 'A GPS module streams standard 8N1 UART sentences at 115,200 baud. Calculate the maximum theoretical byte rate.',
          given: 'Baud = 115,200 bps, framing = 8N1 (10 bits per byte)',
          steps: Object.freeze([
            'Bytes/sec = 115,200 / 10 = 11,520 bytes/sec (≈ 11.25 KiB/s).',
          ]),
          answer: '11,520 bytes/second maximum.',
          takeaway: 'If your firmware blocks too long printing debug strings, UART receive buffers overflow and drop characters.',
        }),
      ]),
      relatedComponents: Object.freeze(['hc-sr04', 'dht11', 'dht22', 'pir-sensor', 'mpu6050', 'hc05-bluetooth-module', 'gps-module', 'rfid-module', 'relay-module', 'hall-effect-sensor']),
      relatedSimulations: Object.freeze(['voltage-divider', 'npn-transistor-switching']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'es4-q1',
          question: 'Why does an I²C bus require pull-up resistors on both SDA and SCL?',
          options: Object.freeze([
            'I²C drivers are open-drain — they can only pull lines LOW and rely on pull-ups to return HIGH',
            'To step 3.3 V up to 12 V',
            'To block DC signals',
          ]),
          correctIndex: 0,
          explanation: 'Open-drain sharing lets multiple devices drive the bus safely without shorting VCC to GND; pull-up resistors restore idle HIGH.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'es4-q2',
          question: 'Which wire connection is required between two UART devices communicating directly?',
          options: Object.freeze(['TX → TX and RX → RX', 'TX → RX, RX → TX, plus shared GND', 'Only SDA and SCL']),
          correctIndex: 1,
          explanation: 'One device’s transmitter drives the other’s receiver, referenced to a common ground.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es4-q3',
          question: 'Which serial protocol is generally fastest for talking to an SD card or colour TFT display?',
          options: Object.freeze(['I²C', 'SPI', '1-wire DHT protocol']),
          correctIndex: 1,
          explanation: 'SPI uses push-pull full-duplex lines running at tens of MHz, far faster than typical I²C or UART rates.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es4-q4',
          question: 'Why do you divide (t_echo × v_sound) by 2 when computing ultrasonic distance?',
          options: Object.freeze([
            'Sound travels twice as fast underwater',
            'The measured time covers both the outgoing ping and the returning echo',
            'The sensor halves its clock frequency',
          ]),
          correctIndex: 1,
          explanation: 'Dividing by 2 converts total round-trip path length into one-way target distance.',
          difficulty: 'Beginner',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'UART = point-to-point async; I²C = 2-wire addressed + pull-ups; SPI = fast push-pull + CS per slave.',
        'Every multi-board protocol requires a shared GND reference.',
        'Isolate inductive actuators on clean power rails with flyback protection.',
      ]),
    }),
    Object.freeze({
      id: 'embedded-design-realtime',
      subjectId: 'embedded-systems',
      order: 5,
      level: 'Advanced',
      title: 'Embedded System Design and Real-Time Applications',
      summary: 'Move beyond blocking delay() sketches into deterministic non-blocking firmware using interrupts, timers, watchdogs, CPU utilization budgets, and SRAM safety.',
      prerequisites: Object.freeze(['sensors-actuators-protocols']),
      objectives: Object.freeze([
        'Explain why blocking delay() breaks responsive multi-tasking embedded systems.',
        'Structure safe, short interrupt service routines (ISRs) paired with main-loop processing.',
        'Calculate periodic CPU utilization and SRAM memory budgets before deployment.',
      ]),
      sections: Object.freeze([
        Object.freeze({
          heading: 'Real-time means deterministic, not necessarily fast',
          body: 'A real-time system guarantees that critical responses happen BEFORE a defined deadline. Airbag deployment is hard real-time (missing a deadline is catastrophic); updating a weather display every second is soft real-time (an occasional late frame is harmless).',
        }),
        Object.freeze({
          heading: 'Non-blocking superloops, ISRs, and RTOS tasks',
          body: 'Calling delay(1000) freezes the CPU so buttons, safety limits, and serial packets are ignored. Replace delays with non-blocking elapsed-time checks (millis()/hardware timers) or an RTOS (like FreeRTOS on ESP32) with prioritized tasks.',
          callout: 'ISR golden rules: keep interrupt handlers microsecond-short! Set a volatile flag or push a small event into a queue — never call Serial.print(), blocking I²C reads, or dynamic memory allocation inside an ISR.',
        }),
        Object.freeze({
          heading: 'Reliability engineering — watchdogs, brown-out & memory',
          body: 'Field-deployed electronics operate unattended for years. Enable a hardware watchdog timer (WDT) to automatically reboot hung firmware, enable brown-out detection so falling battery voltage cannot corrupt Flash, avoid dynamic heap fragmentation (String concatenation on 2 KB SRAM Arduinos), and add decoupling caps right next to every MCU VCC pin.',
        }),
      ]),
      diagrams: Object.freeze([
        Object.freeze({
          id: 'embedded-rt-loop',
          caption: 'Event-driven firmware timeline: a fast timer ISR sets a flag without blocking while main tasks finish before their deadlines.',
          alt: 'Real-time embedded firmware timeline with main loop tasks and brief timer ISR',
        }),
      ]),
      equations: Object.freeze([
        Object.freeze({
          label: 'Periodic CPU utilization',
          formula: 'U = Σ (Cᵢ / Tᵢ)',
          variables: 'Cᵢ: execution time of task i, Tᵢ: task period (same time unit)',
          note: 'U must remain comfortably below 100% to absorb jitter and interrupts.',
        }),
        Object.freeze({
          label: 'SRAM headroom check',
          formula: 'SRAM_free = SRAM_total − (Static + Buffers + Stack)',
          variables: 'All terms in bytes (B)',
          note: 'Running out of stack silently overwrites global variables and crashes firmware.',
        }),
      ]),
      solvedProblems: Object.freeze([
        Object.freeze({
          prompt: 'Three periodic tasks run on one MCU core: Task A (2 ms every 10 ms), Task B (1 ms every 20 ms), and Task C (4 ms every 50 ms). Calculate total CPU utilization U and remaining headroom.',
          given: 'A: (2, 10 ms), B: (1, 20 ms), C: (4, 50 ms)',
          steps: Object.freeze([
            'U = (2/10) + (1/20) + (4/50) = 0.20 + 0.05 + 0.08 = 0.33 (33%).',
            'Idle headroom = 100% − 33% = 67%.',
          ]),
          answer: 'U = 33% (67% headroom — plenty of margin for interrupts and sleep!).',
          takeaway: 'Knowing U lets you lower clock speed or enter sleep between cycles to save battery power.',
        }),
        Object.freeze({
          prompt: 'An Arduino Uno has 2048 bytes of SRAM. Static globals use 480 B, sensor/serial buffers use 640 B, and worst-case call stack reserves 256 B. How much free SRAM margin remains?',
          given: 'SRAM_total = 2048 B; used = 480 + 640 + 256 B',
          steps: Object.freeze([
            'Total reserved SRAM = 480 + 640 + 256 = 1376 B.',
            'Remaining free margin = 2048 − 1376 = 672 B.',
          ]),
          answer: '672 bytes free margin (healthy — avoid heap fragmentation or giant local arrays!).',
          takeaway: 'On tiny MCUs, move constant text strings into Flash (PROGMEM / F() macro) instead of wasting SRAM.',
        }),
      ]),
      relatedComponents: Object.freeze(['arduino-uno', 'esp32-dev-board', 'stm32-dev-board', 'ceramic-capacitor', 'buck-converter', 'usb-c-connector']),
      relatedSimulations: Object.freeze(['led-current-limiting', 'npn-transistor-switching']),
      quiz: Object.freeze([
        Object.freeze({
          id: 'es5-q1',
          question: 'What does “real-time” strictly mean in embedded systems?',
          options: Object.freeze([
            'Running at least 1 GHz',
            'Meeting defined timing deadlines deterministically',
            'Having a Wi-Fi connection',
          ]),
          correctIndex: 1,
          explanation: 'A slow 8 MHz MCU can be hard real-time as long as every task reliably completes before its deadline.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es5-q2',
          question: 'Why should you avoid calling Serial.print() or long delay() inside an Interrupt Service Routine (ISR)?',
          options: Object.freeze([
            'ISRs block lower-priority interrupts and can deadlock or blow timing deadlines',
            'Serial ports only work during sleep mode',
            'ISRs cannot modify volatile variables',
          ]),
          correctIndex: 0,
          explanation: 'Keep ISRs ultra-short: record a timestamp or set a volatile flag and let the main loop/task do slow work.',
          difficulty: 'Intermediate',
        }),
        Object.freeze({
          id: 'es5-q3',
          question: 'What is the job of a hardware watchdog timer (WDT)?',
          options: Object.freeze([
            'Boost battery voltage to 5 V',
            'Automatically reset the MCU if firmware freezes and stops “kicking” the timer',
            'Measure ambient temperature',
          ]),
          correctIndex: 1,
          explanation: 'A watchdog provides fail-safe recovery if EMI, software bugs, or deadlocks hang unattended firmware.',
          difficulty: 'Beginner',
        }),
        Object.freeze({
          id: 'es5-q4',
          question: 'If Task A needs 3 ms every 10 ms and Task B needs 4 ms every 20 ms, what is total CPU utilization U?',
          options: Object.freeze(['35%', '50%', '70%', '90%']),
          correctIndex: 1,
          explanation: 'U = (3/10) + (4/20) = 0.30 + 0.20 = 0.50 = 50%.',
          difficulty: 'Intermediate',
        }),
      ]),
      summaryTakeaways: Object.freeze([
        'Real-time means deterministic deadlines — avoid blocking delay() loops.',
        'Keep ISRs tiny using volatile flags or RTOS queues.',
        'Protect field systems with watchdogs, brown-out detection, decoupling, and SRAM budgets.',
      ]),
    }),
  ]),
});
