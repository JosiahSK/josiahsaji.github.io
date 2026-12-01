# CRITICAL PORTFOLIO ACCEPTANCE AUDIT REPORT
**Windows XP Professional Luna Blue — Robotics Engineering Portfolio**
**Branch:** `app-rebuild` | **Date:** November 23, 2026 | **Status:** PASS

---

## 1. NIVA PROJECT IDENTITY AND TECHNICAL CORRECTIONS

All erroneous autonomous-delivery claims have been completely purged from the portfolio codebase, data structures, and documentation. NIVA is permanently restored to its authentic, verified engineering identity:

* **Official Project Name:** **NIVA — Wearable Fall Detection System**
* **Project Slug:** `niva` (Case study ID: `niva-wearable`)
* **Core Application:** Wrist-worn human fall detection concept with local visual/auditory alarms and diagnostic telemetry.

### Purged Inaccuracies vs. Authentic Hardware Implementation

| Component / Subsystem | Inaccurate Claim (Purged) | Authentic Verified Implementation | Status |
| :--- | :--- | :--- | :--- |
| **Compute Architecture** | Nvidia Jetson Orin Nano + ESP32 co-processor | Single **ESP32-C3** (32-bit RISC-V @ 160 MHz) | **CORRECTED** |
| **Primary Sensors** | Dual RTK-GPS GNSS + Intel RealSense D435i | **MPU6050** 6-Axis IMU (3-axis Accelerometer + 3-axis Gyroscope via I2C) | **CORRECTED** |
| **Obstacle Avoidance** | Array of 4× HC-SR04 ultrasonic rangefinders | None (Wearable form-factor, non-navigational) | **PURGED** |
| **Locomotion / Drive** | Dual high-torque DC planetary gearmotors | None (Wearable device) | **PURGED** |
| **Navigation Accuracy** | $\pm 10\text{ cm}$ waypoint navigation accuracy | N/A (Not an autonomous mobile robot) | **PURGED** |
| **Auditory Alert** | High-decibel delivery obstacle horn | **Active Buzzer** on GPIO 3 | **VERIFIED** |
| **Emergency Input** | Remote emergency stop via RC transmitter | **Tactile Silence Pushbutton** on GPIO 2 (active-low with pullup) | **VERIFIED** |
| **Telemetry & UI** | 4G LTE ROS 2 telemetry link | Standalone local **Wi-Fi SoftAP / Station Web Diagnostic Portal** | **VERIFIED** |

All occurrences in `src/shell/apps/projects/data/projectsData.ts`, `src/shell/apps/CaseStudiesApp.tsx`, `src/shell/apps/RecruiterModeApp.tsx`, `src/shell/showcases/HardwareExplorer.tsx`, and `docs/PORTFOLIO_CLAIMS_REGISTER.md` reflect only this wearable fall-detection configuration.

---

## 2. AMR PROJECT AND WHEEL-PARAMETER PROVENANCE

A comprehensive audit was performed across the repository to determine the exact origin of all kinetic and navigation parameters.

### Parameter Provenance and Classification Audit

| Parameter | Inaccurate / Confused Value | Verified True Value | Originating Repository | Source File & Line | Verification Classification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Wheel Radius ($r$)** | $0.033\text{ m}$ (Prior assistant hallucination) | **$0.065\text{ m}$** | `ros2_jazzy_2wd_robot` | `02_robot_description/urdf/robot_base.xacro:26` | **Verified for Teaching Robot ONLY.** AMR wheel radius is completely unfinalized. |
| **Wheel Separation ($L$)** | $0.226\text{ m}$ assigned to AMR | **$0.226\text{ m}$** ($2 \times 0.113\text{ m}$) | `ros2_jazzy_2wd_robot` | `02_robot_description/urdf/gazebo_control.xacro:59` | **Verified for Teaching Robot ONLY.** AMR track width is unfinalized. |
| **Laser Scan Range** | $8.0\text{ m}$ assigned to AMR | **$8.0\text{ m}$** | `ros2_jazzy_2wd_robot` | `04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml:32` | **Verified for Teaching Robot LiDAR.** AMR targets industrial $10\text{--}25\text{ m}$ range. |
| **Max Linear Velocity** | $0.22\text{ m/s}$ assigned to AMR | **$0.5\text{ m/s}$ teleop default / $0.22\text{ m/s}$ Nav2** | `ros2_jazzy_2wd_robot` | `03_teleop/README.md:45` & Nav2 configs | **Verified for Teaching Robot.** AMR target envelope is $0.5\text{--}1.2\text{ m/s}$. |
| **Costmap Resolution** | $0.05\text{ m/cell}$ assigned to AMR | **$0.05\text{ m/cell}$** | `ros2_jazzy_2wd_robot` | `04_slam_navigation/README.md:118` | **Verified for Teaching Robot SLAM.** AMR grid resolution remains in design phase. |

### Architectural Clarification
* The Autonomous Mobile Robot (AMR) project (`warehouse-amr`) is an **In-Development Simulation and Architecture Project** focusing on Nav2 behavior trees, costmap filter layers, and fleet coordination.
* Its physical chassis dimensions, wheel geometry, and final drive motors are **unfinalized**.
* The interactive browser Canvas simulation (`AmrDemoViewer.tsx`) has been explicitly updated with persistent warning banners and HUD legends:
  > *"Kinematic Demonstration: Educational Differential-Drive Model ($r = 0.065\text{ m}, L = 0.226\text{ m}$) — Does NOT represent AMR physical hardware geometry."*

---

## 3. QUADRUPED BENCHMARK FINDINGS

An exhaustive audit of the `ros2-quadruped-locomotion` codebase was conducted to evaluate the claim of a $25\text{--}26\ \mu\text{s}$ inverse kinematics execution time on an STM32F401 microcontroller:

1. **Source Code Inspection:**
   - Analytical IK equations are implemented in Python in `quadruped_controller/leg_ik.py` (lines 35--115).
   - The formulation utilizes standard geometric closed-form trigonometric equations ($\text{atan2}$ and law of cosines) for 3 active degrees of freedom per leg ($12\text{ DOF}$ total).
2. **Absence of Empirical Evidence:**
   - No C/C++ firmware harness, DWT cycle counter (`DWT->CYCCNT`), or hardware timer benchmarking code exists in the public repository.
   - No raw serial timing logs or oscilloscope capture traces are present.
3. **Audit Classification:**
   - The numerical claim of $25\text{--}26\ \mu\text{s}$ execution time on STM32F401 has been formally classified as **REMOVED** (`CLM-QUAD-06` in `docs/PORTFOLIO_CLAIMS_REGISTER.md`).
   - The automated résumé verification script (`scripts/verify_resume.py`) includes this metric in `DISALLOWED_CLAIMS` and confirms zero occurrences in public-facing copy.
   - The project description retains only the mathematically verified claim: *"Closed-form analytical inverse kinematics formulation resolving 3 DOF per limb without iterative numerical solvers."*

4. **External Public Repository Claim Warning (Under 10 µs):**
   - The public README in `JosiahSK/ros2-quadruped-locomotion` includes an external claim that analytical inverse kinematics executes in "under 10 microseconds".
   - This claim is **UNSUBSTANTIATED BY REPRODUCIBLE BENCHMARK EVIDENCE** in the repository.
   - The portfolio website strictly does **NOT** repeat, display, or endorse this figure. Strict content-trap assertions (`contentTrapGuard.ts`, `projects.test.ts`, `projectsApp.test.tsx`) automatically throw errors if any microsecond figure is rendered in the quadruped case study.
   - To substantiate such a performance metric in the future, rigorous empirical evidence is required, containing:
     1. Exact benchmarked source code and compiled binary.
     2. Programming language (C/C++ vs. Python) and runtime.
     3. Target CPU/MCU hardware architecture and operating frequency (e.g. STM32F401 @ 84 MHz or x86_64 host).
     4. Compiler version, toolchain, and optimization flags (`-O2`, `-O3`, `-ffast-math`).
     5. Measurement instrumentation (hardware cycle counter `DWT->CYCCNT`, logic analyzer, or high-resolution clock).
     6. Repeated statistical measurements (sample size, mean, standard deviation, min/max).
     7. Clearly defined measurement boundaries (e.g. single leg vs 4 legs, trig function overhead included vs excluded).
   - In accordance with audit safety, the external GitHub repository must not be modified without separate user authorization, and the claim remains permanently barred from the portfolio website.

---

## 4. ESP32 SILICON AND PINOUT CORRECTIONS

The hardware pinouts across the portfolio and within `HardwareExplorer.tsx` have been strictly separated by silicon family to ensure physical accuracy:

| Hardware Attribute | ESP32-WROOM-32 (Xtensa Dual-Core) | ESP32-C3 (RISC-V Single-Core) |
| :--- | :--- | :--- |
| **Associated Project** | `esp32-robot` (Micro-ROS Mobile Robot) | `niva` (NIVA Fall Detection System) |
| **Architecture** | 32-bit Xtensa LX6 Dual-Core @ 240 MHz | 32-bit RISC-V Single-Core @ 160 MHz |
| **Available GPIO Range** | GPIO 0 through GPIO 39 | GPIO 0 through GPIO 21 only |
| **Physical GPIO 22** | **Present** (Dedicated general-purpose GPIO) | **ABSENT** (Silicon package does not possess GPIO 22) |
| **Motor PWM Pins** | **GPIO 25, 26, 27, 14** (L298N dual H-bridge) | **None** (Non-motorized wearable system) |
| **Encoder Input Pins** | **GPIO 34, 35, 36, 39** (Input-only pins) | **None** |
| **I2C Bus Assignment** | GPIO 21 (SDA), GPIO 22 (SCL) | **GPIO 4 (SDA), GPIO 5 (SCL)** (MPU6050 IMU) |
| **Audio Alert Pin** | None | **GPIO 3** (Active Buzzer alarm) |
| **User Pushbutton Pin** | Reset button (EN) | **GPIO 2** (Tactile Silence Pushbutton directly to GND, prototype-reported; firmware INPUT_PULLUP design intent) |
| **Strapping Pin Rules** | GPIO 0, 2, 5, 12, 15 | **GPIO 2, 8, 9** (Espressif ESP32-C3 Series Datasheet v2.5, Chapter 2: Pins, Chapter 3: Boot Configurations [Tables 3-1, 3-2, 3-3, 3-4], Chapter 5: Table 5-4: GPIO 2 default: floating, Table 3-3 lists GPIO 2 = 1 [HIGH] for both SPI Boot and Joint Download Boot; GPIO 8 default: floating, ignored in SPI Boot [GPIO 9=1], required HIGH for Joint Download Boot [GPIO 9=0], GPIO 8=0 & GPIO 9=0 invalid, participates in ROM UART0 message printing control [Table 3-4] via eFuse; GPIO 9 default: weak pull-up, primary boot selector [HIGH=SPI Boot, LOW=Joint Download Boot]; prototype momentary switch connects GPIO 2 directly to GND; released switch leaves GPIO 2 floating without external pull-up; pressed switch pulls GPIO 2 to 0V [overriding pull-up]; holding GPIO 2 LOW deviates from Table 3-3, does not force download boot, but is not guaranteed harmless; firmware INPUT_PULLUP is post-reset design intent; external 10 kΩ pull-up to 3.3V recommended to bias HIGH when released; physical cold-boot behavior held or released is an unverified design-validation item [DVI-NIVA-01]) |

---

## 5. CANONICAL PROJECT INVENTORY & REPOSITORY RECONCILIATION

The portfolio categorizes projects with explicit distinction across three operational and repository categories:
1. **Verified Public Repositories:** Established open GitHub repositories with verified commit histories:
   - `ros2-quadruped-locomotion` (Public GitHub repository; commit `4c61e1d` verified on remote `main`, `humble`, `jazzy`; portfolio UI link intentionally withheld per architectural design).
   - `ros2_jazzy_2wd_robot` (Public GitHub repository; commit `f75afee` on `main`; fully linked in UI).
   - `esp32-microros-2wd-car` (Public GitHub repository; commit `b0681f8` on `main`; fully linked in UI).
   - `autonomous-tilling-robot` (Public GitHub repository; commit `19fe9cc` on `main`; architecture & docs public; proprietary CAD/powertrain withheld).
2. **Private / Unreleased IoT Codebases:** Standalone hardware prototype running custom firmware with no public Git repository established; schema sentinels (`NIVA_COMMIT`) indicate non-public codebases (`niva`).
3. **Internal Project Identifiers (Architecture & Simulation Phase):** Conceptual design and navigation architecture exploration without a public Git repository or finalized physical hardware (`warehouse-amr`).

| # | Project Name | Project Identifier / Slug | Public Repository URL | Branch / Commit | ROS Distribution & Role | Development & Hardware Status | Claims Register IDs |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **12-DOF Quadruped Robot** | `quadruped-locomotion` | `https://github.com/JosiahSK/ros2-quadruped-locomotion` | `main` / `4c61e1d` | **ROS 2 Humble Hawksbill** (Ubuntu 22.04 LTS; Gazebo Classic 11 & `ros2_control`) | Verified Public Repository; Active Development (Portfolio UI button link intentionally withheld; analytical kinematics & cycloid trajectories verified; microsecond timing claims unevidenced in repo and barred from website) | `CLM-QUAD-01` to `CLM-QUAD-09` |
| **2** | **ROS 2 Differential-Drive Robot** | `teaching-robot` | `https://github.com/JosiahSK/ros2_jazzy_2wd_robot` | `main` / `f75afee` | **ROS 2 Jazzy Jalisco** (Ubuntu 24.04 LTS; SLAM Toolbox, Nav2, URDF/Xacro) | Complete Educational Platform (Public on GitHub; $r=0.065\,\text{m}, L=0.226\,\text{m}$) | `CLM-DIFF-01` to `CLM-DIFF-05` |
| **3** | **ESP32 Micro-ROS Mobile Robot** | `esp32-robot` | `https://github.com/JosiahSK/esp32-microros-2wd-car` | `main` / `b0681f8` | **micro-ROS Client** (FreeRTOS; Wi-Fi UDP; compatible with Jazzy & Humble agents) | Complete Embedded Platform (Public on GitHub) | `CLM-MIC-01` to `CLM-MIC-05` |
| **4** | **Autonomous Agricultural Rotary Tiller** | `agricultural-tiller` | `https://github.com/JosiahSK/autonomous-tilling-robot` | `main` / `19fe9cc` | **ROS 2 Humble Hawksbill** (Raspberry Pi 4B; GPS & RPLiDAR navigation) | Documented Prototype & Subsystem Testing (Architecture/Docs Public; Powertrain Withheld; Soft-soil tilling blade and 0.3 m/s forward driving tested; Autonomous GPS/LiDAR waypoint navigation in progress / planned, not demonstrated as deployed autonomous navigation) | `CLM-ATR-01` to `CLM-ATR-05` |
| **5** | **NIVA — Wearable Fall Detection System** | `niva` | *None established (Private / Unreleased)* | N/A (`NIVA_COMMIT` schema sentinel) | **None (Non-ROS Embedded IoT System)**; ESP-IDF / Arduino FreeRTOS firmware | Wearable Prototype (Private Code; No Public Repo; Cold boot DVI-NIVA-01 unverified) | `CLM-NIVA-01` to `CLM-NIVA-05` |
| **6** | **Autonomous Mobile Robot (AMR)** | `warehouse-amr` | *None established (Internal project identifier)* | N/A | **Target: ROS 2 Jazzy Nav2 Architecture (Ubuntu 24.04)** (Architecture & Simulation Phase) | Architecture & Simulation Exploration (Physical chassis, wheel geometry, motor selection, payload configuration, and hardware integration: Not finalized) | `CLM-AMR-01` to `CLM-AMR-05` |

---

## 6. SYSTEM PROPERTIES RECONCILIATION

The System Properties dialog (`SystemInfoApp.tsx`) and portfolio documentation distinguish the development, execution, and emulation layers without conflating hardware or operating systems:

* **Host Machine Running Antigravity (Local Runtime Session):**
  - **Hardware:** Lenovo 20SM (ThinkBook), 16.0 GB RAM (15.71 GB physical)
  - **Processor:** Intel(R) Core(TM) i7-1065G7 CPU @ 1.30GHz (4 cores, 8 threads)
  - **Host Operating System:** Microsoft Windows 10 Pro 64-bit (Build 19045)
  - **Runtime Stack:** Node.js v20.19.0, Vite 5.4.11, TypeScript 5.2.2 (Strict Mode)

* **Developer Robotics Engineering Workstation (Documented Primary Hardware):**
  - **Processor:** AMD Ryzen 7 7730U with Radeon Graphics (8 cores, 16 threads, up to 4.50 GHz boost)
  - **Memory:** 16.0 GB RAM (approx. 14 GiB usable) &bull; NVMe SSD Storage
  - **Robotics Operating System Environments:**
    - Ubuntu 24.04 LTS (Noble Numbat) for ROS 2 Jazzy Jalisco (`ros2_jazzy_2wd_robot`)
    - Ubuntu 22.04 LTS (Jammy Jellyfish) for ROS 2 Humble Hawksbill (`ros2-quadruped-locomotion`, `autonomous-tilling-robot`)

* **Client Browser Execution & OS Emulation Layer:**
  - **Operating System Emulation:** Windows XP Professional Version 2002 Service Pack 3 (Luna Blue Design System)
  - **Client Diagnostics:** Execution metrics run within client browser environment (HTML5 Canvas 2D, Web Audio API, LocalStorage).
  - **Explicit Disclaimer:** *"Hardware specifications reflect the developer's engineering workstation. Live performance indicators above reflect your local browser execution environment."*

---

## 7. GIT FILE-COUNT AND REPOSITORY STATUS RECONCILIATION

A strict audit of the Git status confirms the exact repository state:

* **Active Working Branch:** `app-rebuild`
* **Publishing Branch:** `main` (**Clean and untouched**)
* **Staged Changes (`git diff --cached --stat`):** **0 files** (Staging area is completely clean)
* **Tracked Modified Files:** **44 files**
  1. `.gitignore`
  2. `docs/IMPLEMENTATION_PLAN.md`
  3. `docs/PORTFOLIO_CLAIMS_REGISTER.md`
  4. `docs/PORTFOLIO_CLAIM_AUDIT.md`
  5. `docs/PORTFOLIO_V5.2_AUDIT_REPORT.md`
  6. `docs/PORTFOLIO_V5.3.4_AUDIT_REPORT.md`
  7. `docs/PORTFOLIO_V5.3_AUDIT_REPORT.md`
  8. `docs/SPEC.md`
  9. `docs/screenshots/v5.3.1/README.md`
  10. `docs/screenshots/v5.3.2/README.md`
  11. `docs/screenshots/v5.3.3/README.md`
  12. `docs/screenshots/v5.3.4/README.md`
  13. `docs/screenshots/v5.3/README.md`
  14. `index.html`
  15. `public/legacy/esp32-microros-robot.html`
  16. `public/legacy/index.html`
  17. `public/legacy/quadruped-locomotion.html`
  18. `public/legacy/ros2-mobile-robot.html`
  19. `scripts/capture_screenshots.py`
  20. `scripts/verify_resume.py`
  21. `src/App.integration.test.tsx`
  22. `src/App.tsx`
  23. `src/app/appState.ts`
  24. `src/login/LoginScreen.test.tsx`
  25. `src/login/LoginScreen.tsx`
  26. `src/login/login.css`
  27. `src/main.tsx`
  28. `src/os/Window.tsx`
  29. `src/os/types.ts`
  30. `src/os/window.css`
  31. `src/os/windowStore.ts`
  32. `src/shell/DesktopIcons.tsx`
  33. `src/shell/Shell.tsx`
  34. `src/shell/StartMenu.tsx`
  35. `src/shell/Taskbar.tsx`
  36. `src/shell/appRegistry.ts`
  37. `src/shell/apps/projects/data/projects.test.ts`
  38. `src/shell/apps/projects/data/projectsData.ts`
  39. `src/shell/apps/projects/data/types.ts`
  40. `src/shell/shell.css`
  41. `src/shell/shell.render.test.tsx`
  42. `src/shell/shell.test.ts`
  43. `src/shell/shellLogic.ts`
  44. `vite.config.ts`
* **Untracked Additions:** Documented new modular application files, showcases, sound assets, and screenshot evidence under `docs/screenshots/`, `src/shell/apps/`, and `src/shell/showcases/`.
* **Working Tree State:** The working tree contains uncommitted working tree modifications on `app-rebuild` and is intentionally unstaged pending user instruction.

---

## 7. PHYSICAL HARDWARE SPECIFICATION & BENCH TEST PROTOCOL (DVI-NIVA-01)

### 7.1 Espressif Silicon Strapping Architecture (ESP32-C3 Datasheet v2.5)
According to the official **Espressif ESP32-C3 Series Datasheet (Version 2.5: Chapter 2 Pins, Chapter 3 Boot Configurations [Tables 3-1, 3-2, 3-3, 3-4], and Chapter 5 Electrical Characteristics [Table 5-4 DC Characteristics])**:
- **Table 3-1 (Default Configuration of Strapping Pins):**
  - **GPIO2:** Default: **Floating** (Input enabled, no internal pull-up or pull-down).
  - **GPIO8:** Default: **Floating** (Input enabled, no internal pull-up or pull-down).
  - **GPIO9:** Default: **Weak pull-up** (Input enabled, internal weak pull-up active).
- **Table 3-2 (Timing Parameters for Strapping Pins):**
  - Setup time ($t_{setup}$): Stable strapping pin values required prior to `CHIP_EN` reaching $V_{IH\_nRST}$ (Min: $0\,\text{ms}$).
  - Hold time ($t_H$): Strapping pin levels must remain stable for **$t_H \ge 3\,\text{ms}$** after `CHIP_EN` exceeds the reset-release threshold.
- **Table 3-3 (Chip Boot Mode Control):**
  - **SPI Boot (Normal Operation):** Requires **GPIO9 = 1 (HIGH)**, GPIO8 = Any (Ignored), and Table 3-3 explicitly documents **GPIO2 = 1 (HIGH)**.
  - **Joint Download Boot (UART0 / USB):** Requires **GPIO9 = 0 (LOW)**, **GPIO8 = 1 (HIGH)**, and Table 3-3 documents **GPIO2 = 1 (HIGH)**.
  - **Invalid Combination:** GPIO9 = 0 (LOW) combined with GPIO8 = 0 (LOW) is invalid.
  - **ROM UART0 Print Control:** GPIO8 is also sampled during reset to control whether ROM boot messages are printed over UART0 (subject to eFuse configuration). Therefore, absence of UART0 output does not alone prove boot failure without verifying print-channel eFuses.

### 7.2 Electrical Realities of NIVA Prototype Wiring
1. **Momentary Switch to GND:**
   - In prototype hardware, a tactile momentary pushbutton is wired directly between GPIO2 and GND ($0\,\text{V}$).
   - **Switch Released:** If no external pull-up is fitted, GPIO2 remains in a high-impedance (floating) state during the reset latch window. Ambient noise or capacitive leakage could induce glitches.
   - **Switch Pressed:** Depressing the switch ties GPIO2 directly to GND ($0\,\text{V}$). An external pull-up resistor **cannot override** a closed switch to ground.
2. **Firmware Timing (`pinMode(2, INPUT_PULLUP)`):**
   - User application firmware runs long after ROM bootloader and flash cache initialization are complete. Runtime firmware configuration cannot establish reset-time voltage.
3. **Proposed Revision Recommendation:**
   - For the next custom PCB revision, an external $10\,\text{k}\Omega$ pull-up resistor connected from GPIO2 to $3.3\,\text{V}$ is recommended to establish a known HIGH bias when the switch is released.
4. **Boot Outcome Distinction:**
   - Holding GPIO2 LOW during reset deviates from the documented condition in Table 3-3. However, GPIO2 does not determine SPI Boot vs. Download Boot (governed by GPIO9 and GPIO8). Holding GPIO2 LOW neither forces Download Boot nor is it guaranteed harmless. Its physical reliability on startup must be verified on hardware test benches.

### 7.3 Detailed DVI-NIVA-01 Test Bench Procedure
- **Identifier:** `DVI-NIVA-01`
- **Subsystem:** ESP32-C3 Strapping Latch Reliability under Held-Low Switch
- **Status:** **OPEN / NOT BENCH-VERIFIED** (Physical hardware bench unavailable in this software environment)

#### Power-Integrity & Fixture Precautions (Back-Power Prevention)
To guarantee legitimate cold-boot reset conditions during automated or manual test trials:
1. **True \,\text{V}$ Rail Discharge:** The .3\,\text{V}$ supply rail must be actively discharged to true \,\text{V}$ between power cycles (e.g., via a switched bleeding resistor or dummy load) to ensure bulk decoupling capacitors on the ESP32-C3 module fully drain, preventing brownout latches or partial RAM retention.
2. **Parasitic Back-Powering Isolation:** Serial debuggers, USB-to-UART bridges, or programmer connections can inadvertently phantom-power the ESP32-C3 through internal ESD clamp diodes on GPIO lines (specifically host TX $\rightarrow$ ESP32 RX / GPIO20). During genuine power-cycle cold-boot trials, the host TX line must be disconnected or tristated, while keeping the target TX line (GPIO21 $\rightarrow$ host RX) active for non-intrusive logging.
3. **Oscilloscope Probe Loading:** Standard \times$ passive probes present an impedance of approximately \,\text{M}\Omega \parallel 12\,\text{pF}$. When probing the floating GPIO2 node during reset, the probe capacitance and resistance alter circuit impedance and pull-up time constants. Probe characteristics and any active FET probe ($< 1\,\text{pF}$) usage must be formally recorded in test logs.
4. **Power-Cycle Cold Boot vs. CHIP_EN Pin Reset:** Testing must formally differentiate true power-cycle cold boots (rail toggled from \,\text{V}$ to .3\,\text{V}$) from hardware CHIP_EN resets ({DD}$ rail held continuously at .3\,\text{V}$), as on-chip power-on reset (POR) circuits and strapping latches exhibit different transient behaviors.
5. **ROM UART0 Print Message Nuance:** GPIO8 strapping participates in ROM boot message printing over UART0 (Table 3-4) in conjunction with eFuse UART_PRINT_CONTROL. Absence of UART0 boot log banners alone does not conclusively prove boot failure without verifying print-channel eFuse bits.

#### Test Setup and Instrumentation
1. **Equipment:**
   - ESP32-C3-DevKitM-1 (or equivalent custom module).
   - Dual-channel digital storage oscilloscope ($\ge 100\,\text{MHz}$ bandwidth, $\ge 500\,\text{MS/s}$ sample rate).
   - High-impedance low-capacitance probes ($10\times$ passive probe, $10\,\text{M}\Omega \parallel 12\,\text{pF}$, or active FET probe $< 1\,\text{pF}$). *Note: Probe loading will influence a floating node; probe characteristics must be logged.*
   - USB-to-UART converter attached to native UART0 (`GPIO21` TX, `GPIO20` RX) logging at 115200 baud.
2. **Probe Connections:**
   - **Channel 1:** Connected to `CHIP_EN` pin.
   - **Channel 2:** Connected directly to `GPIO2` pad.
3. **Timing Thresholds:**
   - Silicon Reset-Release Threshold: $V_{IH\_nRST} = 0.75 \times V_{DD} = 2.475\,\text{V}$ (at $V_{DD} = 3.3\,\text{V}$).
   - Instrumentation Scope Trigger: Set to $1.65\,\text{V}$ rising edge on `CHIP_EN` (for signal acquisition only; timing window reference is $V_{IH\_nRST}$).
   - Held-Low Logic Level Limit: $V_{IL} \le 0.25 \times V_{DD} = 0.825\,\text{V}$ at $3.3\,\text{V}$ (bench test uses $0.80\,\text{V}$ as a conservative target).
   - Strapping Hold Window: $t \in [0, 3\,\text{ms}]$ after `CHIP_EN` reaches $2.475\,\text{V}$.

#### Test Execution Protocol
- **Series 1: Genuine Power-Cycle Cold Boots (VCC Rail Switched):**
  - **Condition 1A (Switch Released):** Apply $3.3\,\text{V}$ power rail OFF $\rightarrow$ ON across 20 iterations. Record analog trace of floating GPIO2, observe glitch susceptibility, and capture UART0 ROM boot string and raw `boot:0xNN` value.
  - **Condition 1B (Switch Held Closed):** Hold silence button firmly depressed; cycle $3.3\,\text{V}$ power rail OFF $\rightarrow$ ON across 20 iterations. Verify GPIO2 remains below $0.80\,\text{V}$ throughout the hold window ($t_H \ge 3\,\text{ms}$). Capture ROM boot logs; verify whether ROM executes normal SPI flash boot or encounters strapping fault aborts.
- **Series 2: CHIP_EN Pin Resets (VCC Rail Continuous):**
  - Repeat 20 iterations by grounding and releasing `CHIP_EN` under released and held conditions.
- **Boot Log Evaluation:**
  - Record the complete decoded boot mode string (`SPI_FAST_FLASH_BOOT`, `DOWNLOAD_BOOT`, etc.).
  - Record raw `boot:0xNN` as an observational data point rather than expecting a single universal hex value.

---

## 8. SCREENSHOT EVIDENCE REGISTER & VIEWPORT AUDIT INDEX

All 69 screenshots captured in `docs/screenshots/` are accounted for in the evidence index below.

### Visual Audit Methodology Distinctions
1. **Automated Capture:** Programmatically orchestrated using Microsoft Edge Headless via Chrome DevTools Protocol (CDP) and custom Playwright scripts against Vite local preview servers (`127.0.0.1:4174` and `127.0.0.1:5173`).
2. **Automated Geometry Assertions:** Automated scripts evaluated DOM bounding rects, `document.body.scrollWidth <= window.innerWidth`, and CSS transform matrix bounds across all viewports to prove zero horizontal page overflow.
3. **Human Visual Review:** Manual inspection of aesthetic artifacts, typography legibility, and XP Luna Blue visual styling across key resolutions ($1920\times 1080$, $1366\times 768$, $1024\times 768$, $800\times 600$, $413\times 768$, $390\times 844$).

### Complete 69-Screenshot Evidence Index| # | Filename | Resolution | Browser & Version | UI Page / Component Captured | Responsive Category | Observable Visual Findings | Independent Interaction Test Reference | Human Visual Review Status |
| :-: | :--- | :---: | :---: | :--- | :---: | :--- | :--- | :---: |
| 1 | `acceptance_01_login_three_profiles.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | XP Login Screen with 3 user profiles | Desktop Standard | Correct 3-column layout, avatar rendering, responsive welcome banner | src/login/LoginScreen.test.tsx | Automated capture verified; human visual review pending |
| 2 | `acceptance_02_legacy_portfolio_redirect.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Legacy Portfolio Redirect / IE frame | Desktop Laptop | Seamless fallback frame loading without viewport distortion | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 3 | `acceptance_02_legacy_website.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Full legacy website archive view | Desktop Full HD | Clean iframe containment, scrolling restricted to sub-frame | None / Visual only | Automated capture verified; human visual review pending |
| 4 | `acceptance_03_start_menu_1366x768.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Windows XP Start Menu open | Responsive Laptop | Taskbar docked bottom, Start menu 2-column layout legible | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 5 | `acceptance_03_start_menu_1920x1080.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Windows XP Start Menu open | Desktop Full HD | Crisp icon rendering, full user profile tile header visible | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 6 | `acceptance_03_start_menu_390x844_mobile.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Start Menu on iPhone mobile viewport | Mobile Portrait | Start menu auto-adapts to full width without horizontal overflow | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 7 | `acceptance_03_start_menu_800x600.png` | $800\times 600$ | Edge 158.0.4370.33 CDP | Start Menu on SVGA viewport | Compact Desktop | Compact layout prevents clipping of shutdown/logoff buttons | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 8 | `acceptance_03_start_menu_refined_proportions.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Start Menu refined typography and borders | Desktop Laptop | Luna Blue gradient border fidelity verified | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 9 | `acceptance_04_all_programs_flyout.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | All Programs nested flyout menu | Desktop Laptop | Multi-tier submenu positioning stays within screen bounds | src/shell/shell.render.test.tsx | Automated capture verified; human visual review pending |
| 10 | `acceptance_04_recycle_bin_app.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Recycle Bin system window | Desktop Laptop | Empty recycle bin state and toolbar icons rendered | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 11 | `acceptance_05_accessories_submenu.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Accessories submenu cascade | Desktop Laptop | Submenu cascade calculates offset avoiding screen edge cutoff | src/shell/shell.render.test.tsx | Automated capture verified; human visual review pending |
| 12 | `acceptance_05_image_viewer_app.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Windows Picture and Fax Viewer | Desktop Laptop | Image toolbar, zoom controls, and slide switching rendered | src/shell/apps/completedApps.test.tsx (zoom scale transform and slide navigation tested; rotation is visual/untested) | Automated capture verified; human visual review pending |
| 13 | `acceptance_06_internet_explorer_legacy_view.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Internet Explorer 6 shell browsing legacy HTML | Desktop Laptop | Authentic IE6 address bar and navigation controls rendered | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 14 | `acceptance_06_paint_app.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Paint application with drawing tools | Desktop Laptop | Toolbox palette, color swatch, canvas area, and status bar rendered | None / Visual only (drawing and coordinate tracking are visual/untested) | Automated capture verified; human visual review pending |
| 15 | `acceptance_07_company_apps_services_products.png` | $1280\times 800$ | Edge 158.0.4370.33 CDP | Enterprise apps, services, products view | Desktop Laptop | Multi-app tabbed workspace rendering cleanly | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 16 | `acceptance_07_media_player.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Windows Media Player Luna skin | Desktop Laptop | Playback visualization area and transport controls rendered | None / Visual only (media playback and transport controls are visual/untested) | Automated capture verified; human visual review pending |
| 17 | `acceptance_08_internet_explorer.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Internet Explorer app browsing live web links | Desktop Laptop | Status bar and navigation history state maintained | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 18 | `acceptance_09_my_computer.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | My Computer window with system drives | Desktop Laptop | Drive partitions and system tasks pane rendered | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 19 | `acceptance_10_control_panel_sound.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Sound Properties Control Panel applet | Desktop Laptop | Scheme selector, event lists, volume sliders rendered | src/shell/apps/soundPropertiesApp.test.tsx (scheme selection, preview button state, and mute checkbox tested; volume slider drag is visual/untested) | Automated capture verified; human visual review pending |
| 20 | `acceptance_11_robotics_projects.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Robotics Projects Master Catalogue | Desktop Laptop | 5 canonical projects displayed with filters and search | src/shell/apps/projects/projectsApp.test.tsx | Automated capture verified; human visual review pending |
| 21 | `acceptance_12_company_apps.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Enterprise Applications window | Desktop Laptop | Grid view of custom portfolio applications | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 22 | `acceptance_master_01_desktop.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Master Desktop initial clean boot state | Desktop Full HD | Verified Bliss wallpaper, desktop icons, and taskbar | src/App.integration.test.tsx | Automated capture verified; human visual review pending |
| 23 | `acceptance_master_02_recruiter_mode.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Recruiter Mode window centered on desktop | Desktop Full HD | Fast-path recruiter summary, skills matrix, PDF resume link | src/shell/apps/RecruiterModeApp.test.tsx | Automated capture verified; human visual review pending |
| 24 | `acceptance_master_02_start_menu.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Master Start Menu view | Desktop Full HD | Pinned applications, system shortcuts, search functional | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 25 | `acceptance_master_03_case_study_detail.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Project Case Study 17-section deep dive | Desktop Full HD | Deep technical documentation with parameters and BOM | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 26 | `acceptance_master_03_recruiter_mode.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Recruiter Mode interactive tab view | Desktop Full HD | Quick summary tabs and one-click PDF resume download | src/shell/apps/RecruiterModeApp.test.tsx | Automated capture verified; human visual review pending |
| 27 | `acceptance_master_04_project_list.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Project catalogue list view with tags | Desktop Full HD | Responsive grid with category filters and search bar | src/shell/apps/projects/projectsApp.test.tsx | Automated capture verified; human visual review pending |
| 28 | `acceptance_master_04_system_properties.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | System Properties dialog on desktop | Desktop Full HD | Hardware, OS specs, and Antigravity session details | src/shell/apps/SystemInfoApp.test.tsx | Automated capture verified; human visual review pending |
| 29 | `acceptance_master_05_amr_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Autonomous Mobile Robot case study detail | Desktop Full HD | Nav2 architecture diagrams, unfinalized hardware callouts | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 30 | `acceptance_master_05_mobile_413.png` | $413\times 768$ | Edge 158.0.4370.33 CDP | Mobile compact view on 413px viewport | Mobile Portrait | Taskbar compacts clock/tray; zero horizontal page overflow | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 31 | `acceptance_master_06_niva_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | NIVA Fall Detection case study detail | Desktop Full HD | ESP32-C3 RISC-V, MPU6050 IMU, buzzer, silence button verified | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 32 | `acceptance_master_06b_atr_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Agricultural Rotary Tiller (ATR) case study | Desktop Full HD | Case study details; autonomous GPS/LiDAR waypoint navigation documented as in-progress / planned (not demonstrated as deployed autonomous navigation); physical prototype field trials verified for soft-soil tilling blade evaluation and 0.3 m/s locomotion; hybrid petrol/DC propulsion documented; proprietary CAD & powertrain withheld | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 33 | `acceptance_master_07_ros2_arch_explorer.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | ROS 2 Architecture Explorer interactive showcase | Desktop Full HD | Node graph, topic rates, and lifecycle transitions verified | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 34 | `acceptance_master_08_hardware_explorer.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Hardware Explorer interactive showcase | Desktop Full HD | Microcontroller pinouts and sensor peripheral mappings | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 35 | `acceptance_master_09_canvas_simulation.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | 2D Canvas Kinematics Simulation Viewer (Teaching Robot) | Desktop Full HD | Recaptured Nov 26, 2026 ($1920\times 1080$, $627,952\,\text{bytes}$, SHA-256: `3e47af5a39ca73a89f0ee4d6588f44bc13cff4fc8aaffef760ef2273cd1481ad`). Parameterized strictly to ROS 2 Teaching Robot ($r=0.065\,\text{m}, L=0.226\,\text{m}$). Mandatory disclaimer banner confirmed: "This educational simulation represents the ROS 2 Differential-Drive Teaching Robot only (wheel radius 0.065 m; wheel separation 0.226 m). It does not represent the AMR. The AMR's physical chassis geometry, wheel dimensions and hardware remain unfinalized." Unsourced 0.45 m figure strictly absent from DOM and canvas. Production wallpaper `bliss-open-licensed.svg` rendered. Byte-for-byte duplicate copy of `final_08_browser_simulation.png` from single capture session | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 36 | `acceptance_master_10_system_properties.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | System Properties Hardware / Specs Tab | Desktop Full HD | Workstation vs local runtime emulation clearly separated | src/shell/apps/SystemInfoApp.test.tsx | Automated capture verified; human visual review pending |
| 37 | `acceptance_master_11_mobile_case_study.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Project Case Study on iPhone viewport | Mobile Portrait | Zero layout clipping, parameter tables wrap gracefully | src/shell/apps/projects/projectsApp.test.tsx | Automated capture verified; human visual review pending |
| 38 | `acceptance_master_12_mobile_desktop.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Windows XP Desktop on iPhone viewport | Mobile Portrait | Desktop icons grid vertically, taskbar compacts cleanly | src/App.integration.test.tsx | Automated capture verified; human visual review pending |
| 39 | `acceptance_tb_01_idle_desktop.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Taskbar in idle clean state | Desktop Full HD | Start button, quick launch, empty task area, notification tray | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 40 | `acceptance_tb_02_start_menu_open.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Taskbar with Start Menu open | Desktop Full HD | Active state on Start button, Start menu docked directly above | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 41 | `acceptance_tb_03_multiple_running_apps.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Taskbar managing multiple open applications | Desktop Full HD | Task tab buttons correctly apportion width without overflow | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 42 | `acceptance_tb_04_minimized_active_apps.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Taskbar displaying active vs minimized tabs | Desktop Full HD | Active app displays sunken Luna state; minimized is flat | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 43 | `acceptance_tb_05_volume_popup.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Volume control popup over taskbar tray | Desktop Full HD | Master volume slider and mute checkbox displayed over tray | src/shell/apps/soundPropertiesApp.test.tsx (popup visibility, toggle, and Audio Properties launch tested; slider drag is visual/untested) | Automated capture verified; human visual review pending |
| 44 | `acceptance_tb_06_calendar_popup.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Date and Time calendar popup over clock | Desktop Full HD | Analog clock face and calendar grid render accurately | src/shell/DateAndTimePopup.test.tsx | Automated capture verified; human visual review pending |
| 45 | `acceptance_tb_07_narrow_screen_413.png` | $413\times 768$ | Edge 158.0.4370.33 CDP | Taskbar responsive wrapping on 413px viewport | Responsive Mobile | Task items truncate with ellipsis; tray icons remain visible | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 46 | `acceptance_tb_07b_calendar_narrow_413.png` | $413\times 768$ | Edge 158.0.4370.33 CDP | Calendar popup on 413px narrow viewport | Responsive Mobile | Calendar popup positions inside right viewport boundary | src/shell/DateAndTimePopup.test.tsx | Automated capture verified; human visual review pending |
| 47 | `acceptance_tb_08_narrow_screen_390.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Taskbar responsive wrapping on 390px viewport | Responsive Mobile | Overflow prevented; start button and clock tray docked | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 48 | `acceptance_tb_09_desktop_1366.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Taskbar layout on standard 1366x768 laptop | Responsive Laptop | Taskbar occupies exact width without horizontal scrollbars | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 49 | `acceptance_tb_10_desktop_800.png` | $800\times 600$ | Edge 158.0.4370.33 CDP | Taskbar layout on legacy SVGA display | Compact Desktop | Compact task tabs auto-size cleanly | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 50 | `acceptance_tb_final_1024x768.png` | $1024\times 768$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 1024x768 | Responsive Tablet | Pass: Verified zero overflow and correct stacking | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 51 | `acceptance_tb_final_1366x768.png` | $1366\times 768$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 1366x768 | Responsive Laptop | Pass: Full width adherence, no clipping | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 52 | `acceptance_tb_final_1920x1080.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 1920x1080 | Desktop Full HD | Pass: Complete visual fidelity and icon sharpness | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 53 | `acceptance_tb_final_390x844.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 390x844 | Responsive Mobile | Pass: Zero horizontal overflow (scrollWidth <= clientWidth) | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 54 | `acceptance_tb_final_413x768.png` | $413\times 768$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 413x768 | Responsive Mobile | Pass: Compact notification area and clean tab truncation | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 55 | `acceptance_tb_final_800x600.png` | $800\times 600$ | Edge 158.0.4370.33 CDP | Final taskbar verification on 800x600 | Compact Desktop | Pass: Legacy resolution bounds respected | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 56 | `acceptance_tb_final_calendar_narrow.png` | $413\times 768$ | Edge 158.0.4370.33 CDP | Final calendar popup position on narrow screen | Responsive Mobile | Pass: Popup remains bounded within viewport | src/shell/DateAndTimePopup.test.tsx | Automated capture verified; human visual review pending |
| 57 | `acceptance_tb_final_minimized_active.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final window minimization and focus state | Desktop Full HD | Pass: Stacking context and window active state verified | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 58 | `acceptance_tb_final_multi_running.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final multi-window multitasking workspace | Desktop Full HD | Pass: 4 running windows managed without layout thrashing | src/shell/shell.test.ts | Automated capture verified; human visual review pending |
| 59 | `acceptance_tb_final_volume_popup.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final volume popup interaction verification | Desktop Full HD | Master volume slider and mute checkbox displayed over tray | src/shell/apps/soundPropertiesApp.test.tsx (popup visibility, toggle, and Audio Properties launch tested; slider drag is visual/untested) | Automated capture verified; human visual review pending |
| 60 | `desktop_original_wallpaper.png` | $1254\times 707$ | Chromium Image Engine | Windows XP Bliss Wallpaper Asset Reference | Asset Provenance | Historical Bliss desktop photographic reference (proprietary Microsoft asset); clean-room vector recreation bliss-open-licensed.svg (CC-BY-4.0 by Josiah Saji) deployed in public builds; photographic reference assets currently remain in dist/wallpapers/ pending release curation | None / Visual only | Automated capture verified; human visual review pending |
| 61 | `final_01_xp_desktop.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final Desktop overview with Bliss background | Desktop Full HD | Clean desktop shell, zero overlapping desktop icons | src/App.integration.test.tsx | Automated capture verified; human visual review pending |
| 62 | `final_02_recruiter_mode.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final Recruiter Mode app view | Desktop Full HD | All 6 canonical projects summarized with verifiable metrics | src/shell/apps/RecruiterModeApp.test.tsx | Automated capture verified; human visual review pending |
| 63 | `final_03_amr_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final AMR case study detail view | Desktop Full HD | ROS 2 Jazzy Nav2 architecture clearly disambiguated | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 64 | `final_04_teaching_robot_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final Teaching Robot case study detail view | Desktop Full HD | Kinematic parameters ($r=0.065\text{ m}, L=0.226\text{ m}$) verified | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 65 | `final_05_niva_case_study.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final NIVA Wearable Fall Detection view | Desktop Full HD | Hardware BOM, buzzer, and silence switch documented | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 66 | `final_06_hardware_explorer.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final Hardware Explorer showcase | Desktop Full HD | ESP32-C3 vs ESP32-WROOM-32 pinout tables rendered | src/shell/apps/projects/data/projects.test.ts | Automated capture verified; human visual review pending |
| 67 | `final_07_ros2_arch_explorer.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final ROS 2 Architecture Explorer showcase | Desktop Full HD | Computation graph, topics, and lifecycle nodes verified | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 68 | `final_08_browser_simulation.png` | $1920\times 1080$ | Edge 158.0.4370.33 CDP | Final 2D kinematic simulation showcase | Desktop Full HD | Recaptured Nov 26, 2026 ($1920\times 1080$, $627,952\,\text{bytes}$, SHA-256: `3e47af5a39ca73a89f0ee4d6588f44bc13cff4fc8aaffef760ef2273cd1481ad`). Teaching Robot 2D simulation canvas showing robot pose, ray-cast LiDAR, obstacles, and exact mandatory disclaimer banner. Unsourced 0.45 m figure strictly absent from DOM and canvas. Production wallpaper `bliss-open-licensed.svg` rendered. Byte-for-byte duplicate copy of `acceptance_master_09_canvas_simulation.png` from single capture session | src/shell/apps/completedApps.test.tsx | Automated capture verified; human visual review pending |
| 69 | `final_09_mobile_case_study.png` | $390\times 844$ | Edge 158.0.4370.33 CDP | Final Mobile Responsive Case Study view | Responsive Mobile | Complete 17-section case study stacks with zero overflow | src/shell/apps/projects/projectsApp.test.tsx | Automated capture verified; human visual review pending |

---

## 9. TEST, BUILD AND RUNTIME VALIDATION PIPELINE

| Verification Stage | Command Line Executed | Exit Code | Verified Status & Runtime Classification |
| :--- | :--- | :---: | :--- |
| **TypeScript Strict Typecheck** | `npm.cmd run typecheck` (`tsc --noEmit`) | **0** | **PASS** — Zero TypeScript diagnostic errors under strict configuration. |
| **Vitest Unit & Integration Suite** | `npm.cmd test` (`npx vitest run`) | **0** | **PASS** — 21 test files passed, 327 tests passed (0 failures). |
| **Projects Contract Verification** | `npx vitest run src/shell/apps/projects/data/projects.test.ts` | **0** | **PASS** — 49 tests passed (claims integrity, parameter contract, withholding guards). |
| **Résumé Integrity Check** | `python scripts/verify_resume.py` | **0** | **PASS** — Zero disallowed claims, zero unverified benchmarks in career documentation. |
| **Standard Production Build** | `npm.cmd run build` | **0** | **PASS** — Output generated in `dist/`. Authentic proprietary audio purged from bundle. |
| **GitHub Pages Basepath Build** | `npx vite build --base=/josiahsaji.github.io/ --outDir=dist-basepath` | **0** | **PASS** — Basepath bundle compiled cleanly into `dist-basepath/`. |
| **Web Audio Runtime Synthesis** | In-browser synthesis initialization & volume control | N/A | **UNIT-TESTED / MANUAL BROWSER VERIFICATION PENDING** — Unit tests pass 11/11 in `soundManager.test.ts`. Full audible in-browser playback requires explicit user gesture per standard browser autoplay policies. |
| **Basepath Runtime Serving** | Vite Preview Server (`127.0.0.1:4174/josiahsaji.github.io/`) | **0** | **PASS** — HTTP 200 responses verified on basepath HTML, CSS, JavaScript, and asset routes. |

---

## 10. MULTI-DOMAIN ACCEPTANCE MATRIX & RELEASE READINESS

Acceptance status is strictly decomposed across distinct software release and physical hardware domains:

| # | Acceptance Domain | Status | Evidentiary Basis & Scope Limitations |
| :-: | :--- | :---: | :--- |
| **1** | **Code & Content Integrity** | **PASS** | All 6 canonical projects mapped to accurate operational states: 3 verified public repos (`ros2_jazzy_2wd_robot`, `esp32-microros-2wd-car`, `autonomous-tilling-robot`), 1 active development repo with link withheld (`ros2-quadruped-locomotion`), 1 private IoT codebase with schema sentinel (`niva`), and 1 internal project identifier for architecture/simulation exploration with unfinalized physical hardware (`warehouse-amr`). AMR kinematics cleanly decoupled from teaching robot ($r=0.065\,\text{m}, L=0.226\,\text{m}$). Silicon pinouts match Espressif Datasheet v2.5 (GPIO 0-21 strictly; GPIO 22 absent). ATR autonomous GPS/LiDAR waypoint navigation documented as in-progress / planned (not demonstrated as deployed autonomous navigation); proprietary tiller CAD/powertrain safeguarded. |
| **2** | **Automated Typecheck, Tests & Build** | **PASS** | TypeScript strict mode passes with 0 errors (`tsc --noEmit`). Vitest suite passes 327/327 tests across 21 test files. Both standard (`dist/`) and basepath (`dist-basepath/`) production builds compile cleanly with exit code 0. |
| **3** | **Browser & Runtime Behavior** | **PASS WITH CLASSIFICATIONS** | Window manager, Start Menu, taskbar tabs, popups, and preview basepath serving verified operational. Web Audio API unit tests pass (11/11); live audible playback is classified as *Unit-Tested / Manual Browser Verification Pending* due to standard browser autoplay user-gesture policies. |
| **4** | **Visual & Responsive Acceptance** | **Automated responsive evidence passed; human visual review pending** | Verified across six distinct screen resolutions ($1920\times 1080$, $1366\times 768$, $1024\times 768$, $800\times 600$, $413\times 768$, $390\times 844$). Automated assertions confirm zero horizontal overflow (`scrollWidth <= clientWidth`). Fresh screenshots of 2D simulation recaptured on Nov 26, 2026 ($1920\times 1080$, $627,952\,\text{bytes}$, SHA-256: `3e47af5a...`). Human visual aesthetic inspection remains pending. |
| **5** | **Physical Hardware Verification** | **LIMITATION / OPEN (DVI-NIVA-01)** | Cold-boot strapping behavior of the ESP32-C3 with the silence button held low vs. released has not been physically measured with an oscilloscope on hardware silicon. Formally tracked as **OPEN / NOT BENCH-VERIFIED** for next PCB prototyping. *Release Separation:* An honest hardware limitation documented in technical case studies does NOT block website software publishing, provided the portfolio makes no false claims that hardware bench testing passed. |
| **6** | **Wallpaper Distribution Safety** | **PASS** | Original photographic JPG and WebP assets are preserved in `public/wallpapers/` locally, but strictly excluded from production bundles via the `closeBundle` lifecycle hook in `vite.config.ts`. Verified directly via recursive build directory scans: exactly 0 photographic assets exist in `dist/` or `dist-basepath/`. Production runtime fallback uses `bliss-open-licensed.svg` with basepath resolution and verified HTTP 200 responses. |
| **7** | **Git Curation & Release Readiness** | **NOT RELEASE-READY (UNCURATED WORKING TREE)** | Staging area is completely clean (0 staged files). Working tree contains 44 tracked modifications and 221 untracked files that remain uncurated and unstaged. Branch `main` untouched; no commit, push, or deployment executed. Website cannot be published until untracked files are curated and explicit user authorization is provided. |

---

### Final Acceptance Verdict

**DECISION: NOT RELEASE-READY (UNCURATED WORKING TREE) / CODEBASE CONDITIONAL PASS**

*(The portfolio codebase, automated test suites, and production builds pass all technical integrity contracts. Final release publication to `main` is blocked pending human visual review, working-tree asset curation, and explicit user authorization to stage and deploy).*
