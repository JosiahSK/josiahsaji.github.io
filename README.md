# Josiah Saji Kuriakose — Robotics & Automation Engineering Portfolio

<div align="center">

[![Status: Active Development](https://img.shields.io/badge/Status-Active%20Development-0055ea?style=flat-square)](https://github.com/JosiahSK/josiahsaji.github.io)
[![React 18.3.1](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict%205.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zustand 5.0](https://img.shields.io/badge/State-Zustand%205.0-433e38?style=flat-square)](https://github.com/pmndrs/zustand)
[![Vite 5.4](https://img.shields.io/badge/Bundler-Vite%205.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest: 366 Passed](https://img.shields.io/badge/Tests-366%20Passed-2ea44f?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Robotics: ROS 2](https://img.shields.io/badge/Robotics-ROS%202%20%28Jazzy%20%7C%20Humble%29-22314E?style=flat-square&logo=ros&logoColor=white)](https://docs.ros.org/)
[![Deploy: GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white)](https://josiahsk.github.io/josiahsaji.github.io/)

<p align="center">
  <strong>A high-fidelity Windows XP Professional (Luna Blue) desktop environment built with modern React 18, TypeScript, and Zustand to showcase real-world robotics systems, analytical kinematics, micro-ROS firmware, and embedded engineering projects.</strong>
</p>

<p align="center">
  <a href="#project-overview">Overview</a> •
  <a href="#system-architecture">Architecture</a> •
  <a href="#key-features">Features</a> •
  <a href="#featured-projects">Projects</a> •
  <a href="#technology-stack">Tech Stack</a> •
  <a href="#repository-structure">Structure</a> •
  <a href="#local-setup">Local Setup</a> •
  <a href="#quality-assurance">Quality</a> •
  <a href="#contact">Contact</a>
</p>

</div>

---

<div align="center">
  <img src="docs/screenshots/final_01_xp_desktop.png" alt="Windows XP Luna Desktop Robotics Portfolio" width="95%" />
  <p><em>Windows XP Professional Luna Blue Desktop Interface with Photographic Bliss Wallpaper and Active Robotics Workstation</em></p>
</div>

---

<a id="project-overview"></a>
## 📋 Project Overview

This repository houses the personal engineering portfolio of **Josiah Saji Kuriakose**, a Robotics and Automation Systems Engineer. Rather than a conventional static CV website, the portfolio is engineered as an authentic, interactive recreation of the classic **Windows XP Professional (Luna Blue)** operating system interface.

Through native desktop windows, visitors, engineering recruiters, and technical collaborators can interactively inspect:
- **Kinematics & Multi-Body Dynamics:** Analytical inverse kinematics and cycloidal swing trajectories for multi-legged quadrupeds and differential-drive platforms.
- **Embedded Firmware & micro-ROS:** Hardware-level PWM control, LEDC timers, Micro-XRCE-DDS communications, and fail-safe command timeout routines on ESP32 microcontrollers.
- **ROS 2 Navigation & SLAM:** Jazzy and Humble packages, URDF robot descriptions, Gazebo simulations, online asynchronous SLAM Toolbox mapping, and Nav2 costmap configurations.
- **Interactive Technical Demonstrations:** In-browser 2D kinematics simulation, interactive ROS 2 node/topic architecture graph, hardware pinout explorer, and dedicated Recruiter Mode.

### 🌐 Live Demo & Branch Publication Status

| Property | Value / Status |
| :--- | :--- |
| **Published Production URL** | [https://josiahsk.github.io/josiahsaji.github.io/](https://josiahsk.github.io/josiahsaji.github.io/) |
| **Publishing Branch (`main`)** | Currently hosts the static HTML/CSS/JS portfolio version previously deployed to GitHub Pages. |
| **Development Branch (`app-rebuild`)** | Hosts the interactive React 18 / TypeScript / Vite Windows XP desktop application documented in this README. |
| **Status Disclosure** | The new interactive React desktop experience is actively developed and validated on `app-rebuild` and has not yet replaced the live `main` branch deployment. |

---

<a id="system-architecture"></a>
## 🏛️ System Architecture

The application is structured into decoupled architectural layers: OS window management, visual shell rendering, an application registry, and evidence-backed project domain data.

```mermaid
flowchart TD
    subgraph UI_Shell [Desktop Shell Layer]
        LoginScreen["LoginScreen (Persona Selection)"]
        Shell["Shell (Workspace, Bliss Wallpaper, Widgets)"]
        Taskbar["Taskbar (Start Button, Window Buttons, System Tray)"]
        StartMenu["StartMenu (All Programs, Pinned Apps, Log Off)"]
        DesktopIcons["DesktopIcons (Marquee Selection, Grid)"]
    end

    subgraph OS_Core [Operating System & Window Manager]
        WindowStore["Zustand WindowStore (Bounds, Focus, Z-Index, Minimize/Maximize)"]
        WindowComponent["Window Component (useDragResize, Titlebar, Frame)"]
        SoundManager["SoundManager (Synthesized & Audio Effects)"]
    end

    subgraph App_Registry [Application Registry Layer]
        Registry["appRegistry.ts (21 Registered Applications)"]
    end

    subgraph Domain_Apps [Specialized Applications]
        RecruiterApp["RecruiterModeApp (Executive Dossier)"]
        ProjectsApp["ProjectsApp (Catalogue, Detail, Showcases)"]
        CaseStudiesApp["CaseStudiesApp (Industrial Deployments)"]
        ExplorerApps["Explorer Windows (My Computer, Recycle Bin, Control Panel)"]
        Utilities["Utilities (Paint, Terminal, ImageViewer, About)"]
    end

    subgraph Data_Layer [Evidence-Backed Data Foundation]
        ProjectsData["projectsData.ts (Pinned Git SHAs & Hardware Proof)"]
        ShowcaseKinematics["Kinematics Simulation (HTML5 Canvas)"]
        ShowcaseROS["ROS 2 Architecture Node Explorer"]
        ShowcaseHW["Hardware & Pinout Explorer"]
    end

    LoginScreen -->|Authenticated Persona| Shell
    Shell --> Taskbar
    Shell --> StartMenu
    Shell --> DesktopIcons
    DesktopIcons -->|Launch Request| WindowStore
    StartMenu -->|Launch Request| WindowStore
    Taskbar -->|Focus / Minimize| WindowStore
    WindowStore --> WindowComponent
    WindowComponent --> Registry
    Registry --> Domain_Apps
    Domain_Apps --> Data_Layer
    ExplorerApps --> SoundManager
    Utilities --> SoundManager
```

### Architectural Highlights

1. **Window Management State Machine ([`src/os/windowStore.ts`](src/os/windowStore.ts)):**  
   Powered by Zustand, maintaining immutable state for open windows, active focus, spatial bounds $(x, y, \text{width}, \text{height})$, z-index stacking order, minimization, and maximization across all viewports.
2. **Unified Application Registry ([`src/shell/appRegistry.ts`](src/shell/appRegistry.ts)):**  
   Declares 21 distinct system applications with metadata, personas (Personal vs. Company), default window boundaries, desktop icons, and singleton policies.
3. **Evidence-Backed Projects Foundation ([`src/shell/apps/projects/data/projectsData.ts`](src/shell/apps/projects/data/projectsData.ts)):**  
   Every engineering claim, technical parameter, pin mapping, and kinematic formula is linked to traceable evidence records containing full 40-character Git commit SHAs, repository paths, and verification states.
4. **Shared Windows XP Explorer Toolbar ([`src/shell/apps/ExplorerToolbar.tsx`](src/shell/apps/ExplorerToolbar.tsx)):**  
   A centralized, reusable toolbar replicating authentic Windows XP Explorer Standard Buttons (Navigation with circular gradient disks, etched separators, Search Companion, Folders directory tree, and Views dropdown) used consistently across Recycle Bin, My Computer, and Control Panel.

---

<a id="key-features"></a>
## ✨ Key Features

<div align="center">

| Feature | Description | Verified Status |
| :--- | :--- | :---: |
| **Authentic Luna Blue Theme** | Windows XP Luna Blue color palette, window frames, classic taskbar, and photographic Bliss wallpapers (desktop & portrait). | ✅ Verified |
| **Multi-Profile Login Screen** | Selectable personas: **Josiah Saji** (primary workstation), **Guest** (restricted profile), and **Standard HTML** (legacy redirect). | ✅ Verified |
| **Window Dragging & Resizing** | Direct pointer manipulation supporting spatial boundary clamping, window dragging, double-click maximization, and snapping. | ✅ Verified |
| **Start Menu & Cascading Programs** | Two-column XP Start menu with recent applications, system links, and an expandable All Programs flyout menu with Accessories submenu. | ✅ Verified |
| **Shared Explorer Toolbar** | Standardized navigation (Back/Forward history, Up to parent), Search Companion, Folders tree, and Views mode switching (Tiles, Icons, List, Details). | ✅ Verified |
| **Recruiter Mode Dossier** | Purpose-built fast-access window providing executive summaries, technical competencies, verified metrics, and direct resume PDF download. | ✅ Verified |
| **Kinematics Simulation** | Interactive HTML5 Canvas simulator rendering analytical forward/inverse kinematic leg trajectories and differential-drive locomotion. | ✅ Verified |
| **ROS 2 Architecture Explorer** | Visual node graph detailing publishers, subscribers, services, and topics for teaching platforms and autonomous mobile robots. | ✅ Verified |
| **Hardware & Pinout Explorer** | Interactive schematic and pin mapping explorer for ESP32-WROOM-32, ESP32-C3, L298N drivers, and sensor breakout buses. | ✅ Verified |
| **Desktop Utilities & Accessories** | Functional MS Paint canvas with drawing tools, Command Prompt Terminal with virtual command processing, and System Information properties. | ✅ Verified |
| **Responsive Shell Layout** | Adaptive layout accommodating viewports from 1920x1080 desktop monitors down to 390x844 mobile viewports. | ✅ Verified |

</div>

---

<a id="interface-preview"></a>
## 📸 Interface Preview

<div align="center">
  <table>
    <tr>
      <td width="50%">
        <img src="docs/screenshots/final_02_recruiter_mode.png" alt="Recruiter Mode Engineering Dossier" />
        <p align="center"><strong>Recruiter Mode — Engineering Dossier & Competencies</strong></p>
      </td>
      <td width="50%">
        <img src="docs/screenshots/final_08_browser_simulation.png" alt="Interactive Kinematics Simulation" />
        <p align="center"><strong>Interactive 2D Analytical Kinematics Simulation</strong></p>
      </td>
    </tr>
    <tr>
      <td width="50%">
        <img src="docs/screenshots/final_04_teaching_robot_case_study.png" alt="ROS 2 Teaching Robot Case Study" />
        <p align="center"><strong>ROS 2 Jazzy Teaching Robot Case Study</strong></p>
      </td>
      <td width="50%">
        <img src="docs/screenshots/toolbar_01_recycle_bin_fixed.png" alt="Recycle Bin Explorer Toolbar" />
        <p align="center"><strong>Recycle Bin — Windows XP Explorer Toolbar & Tasks</strong></p>
      </td>
    </tr>
  </table>
</div>

---

<a id="featured-projects"></a>
## 🤖 Featured Robotics Engineering Projects

All technical claims and hardware configurations presented in this portfolio are governed by verified documentation and benchtop records:

### 1. ROS 2 Quadruped Locomotion Framework
- **Domain:** Legged Robotics & Multi-Body Kinematics
- **Framework:** ROS 2 Humble, Gazebo Classic/Harmonic simulation launch configurations, RViz2.
- **Kinematics:** Analytical 3-DOF inverse kinematics per leg with closed-form trigonometric solutions.
- **Trajectory Generation:** Cycloidal foot swing trajectory generating continuous foot lift and touchdown profiles with zero impact acceleration.
- **Locomotion Presets:** 5 gait presets including crawl, trot, pace, and standing pose adjustments.
- **Evidence Status:** ROS 2 node architecture and simulation configurations implemented. *(Hardware microsecond benchmark claim is treated as unverified pending physical target instrumentation).*

### 2. ROS 2 Jazzy 2WD Differential-Drive Teaching Repository
- **Domain:** Mobile Robotics Education & Autonomous Navigation
- **Framework:** ROS 2 Jazzy (Ubuntu 24.04 LTS), Gazebo simulation, URDF/Xacro descriptions.
- **Physical Kinematics:** Wheel radius $r = 0.065\text{ m}$, track gauge (wheel separation) $L = 0.226\text{ m}$.
- **SLAM & Mapping:** SLAM Toolbox online asynchronous mapping with an 8.0 m maximum laser range threshold.
- **Coordinate Transforms:** 50 Hz TF2 transform tree publishing `map` $\to$ `odom` $\to$ `base_link` $\to$ `laser_frame`.
- **Repository:** [`JosiahSK/ros2_jazzy_2wd_robot`](https://github.com/JosiahSK/ros2_jazzy_2wd_robot) (Commit: `f75afeedf97c43e075f2749b891c0eab83fdc980`).

### 3. ESP32 micro-ROS Wi-Fi Differential-Drive Robot
- **Domain:** Embedded Systems & Real-Time Edge Control
- **Microcontroller:** ESP32-WROOM-32 running FreeRTOS with micro-ROS client stack over Micro-XRCE-DDS Wi-Fi UDP.
- **Motor Control Interface:** L298N dual H-bridge motor driver controlled via 4 dedicated hardware PWM channels.
- **Pin Assignment:** GPIO 25, GPIO 26, GPIO 27, and GPIO 14.
- **PWM Configuration:** 1 kHz frequency, 8-bit resolution (0–255 duty cycle) using the hardware LEDC peripheral.
- **Safety Fail-Safe:** 500 ms main-loop command timeout immediately zeroing all PWM outputs upon packet loss or connection drop.
- **Repository:** [`JosiahSK/esp32-microros-2wd-car`](https://github.com/JosiahSK/esp32-microros-2wd-car) (Commit: `b0681f8451b0f0e3c3174c99dca2820333a66763`).

### 4. Agricultural Tilling Robot (ATR) Prototype
- **Domain:** Agricultural Automation & Hybrid Powertrains
- **Powertrain Architecture:** Front-mounted two-stroke petrol cultivator engine dedicated to active soil tilling paired with rear-wheel electric propulsion.
- **Electrical Storage:** 24V-class LiFePO4 battery pack operating at 23.8V under field load.
- **Operational Metrics:** Forward velocity benchmarked at 0.3 m/s; ultrasonic obstacle cutoff stopping motor drive at 50 cm threshold; GPS logging with ~3 m drift observed.
- **Documentation:** Architecture and subsystem tests submitted to Kerala Startup Mission Young Innovators Programme (YIP 7.0). *(Autonomous waypoint navigation documented as ongoing research, not deployed autonomous operation).*
- **Repository:** [`JosiahSK/autonomous-tilling-robot`](https://github.com/JosiahSK/autonomous-tilling-robot) (Commit: `19fe9cc2f644f2947d716eead1e7bef3d797993c`).

### 5. NIVA — Standalone Wearable Fall Detection System
- **Domain:** Biomedical Instrumentation & Edge Sensing
- **Microcontroller:** ESP32-C3 RISC-V microcontroller running at 160 MHz.
- **Sensing Suite:** MPU6050 6-axis inertial measurement unit (3-axis accelerometer + 3-axis gyroscope) over I2C.
- **Detection Algorithm:** Vector magnitude acceleration thresholding coupled with angular velocity threshold verification.
- **Alerting & Interface:** Onboard active acoustic buzzer alarm and standalone local Wi-Fi web configuration portal hosted directly by the micro-server.
- **Evidence Status:** Functional benchtop engineering prototype verifying sensor fusion and web telemetry. *(Strictly an engineering prototype; carries no medical validation or clinical diagnostic certification).*

### 6. Warehouse Autonomous Mobile Robot (AMR) Architecture
- **Domain:** Industrial Logistics & Fleet Navigation
- **Software Architecture:** Formulated around ROS 2 Jazzy Nav2 costmap layers, dynamic obstacle avoidance, and destination scheduling.
- **Perception Pipeline:** Planned YOLO-based visual object detection for target docking and pallet recognition.
- **Development Stage:** System architecture and simulation exploration. *(Physical chassis fabrication and hardware specifications remain unfinalized).*

---

<a id="technology-stack"></a>
## 🛠️ Technology Stack

| Category | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | React 18.3.1, TypeScript 5.6 (Strict Mode), HTML5 Canvas, SVG Iconography |
| **State Management** | Zustand 5.0.1 (Window & Shell State) |
| **CSS & Design System** | XP.css 0.2.6, Custom Windows XP Luna Blue CSS Architecture |
| **Build & Tooling** | Vite 5.4.10, `@vitejs/plugin-react` 4.3.3 |
| **Testing & Reliability** | Vitest 2.1.4, Happy DOM 21.0.4, Node.js Test Harnesses |
| **Robotics Middleware** | ROS 2 (Jazzy Jalisco, Humble Hawksbill), micro-ROS, Micro-XRCE-DDS |
| **Navigation & Kinematics** | Nav2, SLAM Toolbox, TF2 Transform Library, URDF, Xacro, Analytical Kinematics |
| **Simulation & Tooling** | Gazebo Classic, Gazebo Harmonic, RViz2, Foxglove Studio |
| **Embedded & Microcontrollers** | ESP32-WROOM-32, ESP32-C3 (RISC-V), FreeRTOS, Arduino Core |
| **Hardware Protocols** | I2C, SPI, UART, PWM (LEDC), Wi-Fi UDP Telemetry, GPIO |

---

<a id="repository-structure"></a>
## 📁 Repository Structure

```text
josiahsaji.github.io/
├── .github/
│   └── workflows/
│       └── quality-gate.yml         # CI pipeline for code integrity
├── docs/
│   ├── PORTFOLIO_MASTER_FUNCTIONAL_QA_AUDIT.md  # Comprehensive 102-point QA report
│   ├── QA_EVIDENCE_RECONCILIATION.md            # Evidence reconciliation matrix
│   ├── SPEC.md                                  # Functional design specifications
│   └── screenshots/                             # Verified high-resolution screenshots
├── public/
│   ├── assets/                      # Curated resume PDF & downloadable assets
│   ├── legacy/                      # Standard static HTML portfolio mirror
│   ├── photos/                      # Engineering project photography
│   └── wallpapers/                  # Photographic Windows XP Bliss wallpapers
├── src/
│   ├── app/                         # App entry, session state, and base path utils
│   ├── boot/                        # Authentic Windows XP decorative boot sequence
│   ├── login/                       # Multi-persona Windows XP login screen
│   ├── os/                          # Window manager, useDragResize, and Zustand store
│   ├── shell/                       # Luna Blue shell, taskbar, start menu, tray
│   │   ├── apps/                    # 21 desktop applications (Paint, IE, Terminal, etc.)
│   │   │   ├── projects/            # Evidence-backed projects catalogue & showcases
│   │   │   ├── ExplorerToolbar.tsx  # Shared Explorer toolbar component
│   │   │   ├── ExplorerToolbar.css  # Shared Explorer toolbar styling
│   │   │   └── RecycleBinApp.tsx    # Recycle Bin with tasks & view modes
│   │   ├── icons/                   # Vector Windows XP shell iconography
│   │   ├── showcases/               # 2D Kinematics, ROS 2 node, and HW explorers
│   │   └── widgets/                 # Desktop clock, photo frame, and sticky notes
│   ├── sound/                       # Web Audio API sound synthesis and effects
│   ├── App.tsx                      # Root desktop compositor
│   └── main.tsx                     # Vite application bootstrap
├── index.html                       # HTML5 template
├── package.json                     # NPM dependencies, metadata, and scripts
├── tsconfig.json                    # Strict TypeScript configuration
└── vite.config.ts                   # Vite configuration with base-path protection
```

### Directory Reference Table

| Path | Description |
| :--- | :--- |
| [`src/os/`](src/os/) | Operating system core: `windowStore.ts` handles window state, focus stacking, and spatial boundaries; `useDragResize.ts` handles pointer dragging and edge resizing. |
| [`src/shell/`](src/shell/) | Desktop visual shell: `Shell.tsx`, `Taskbar.tsx`, `StartMenu.tsx`, and `DesktopIcons.tsx` implementing authentic Windows XP Luna Blue desktop interactions. |
| [`src/shell/apps/`](src/shell/apps/) | Application implementations including `RecruiterModeApp`, `MyComputerApp`, `RecycleBinApp`, `ControlPanelApp`, `TerminalApp`, `PaintApp`, and `InternetExplorerApp`. |
| [`src/shell/apps/projects/data/`](src/shell/apps/projects/data/) | Traceable project records, commit SHA references, and hardware evidence tables backing all portfolio engineering claims. |
| [`src/shell/showcases/`](src/shell/showcases/) | Interactive technical showcases: `KinematicsSimulationShowcase.tsx`, `RosArchShowcase.tsx`, and `HardwareExplorerShowcase.tsx`. |
| [`docs/screenshots/`](docs/screenshots/) | High-resolution visual proof and QA acceptance screenshots captured across various viewports. |
| [`public/legacy/`](public/legacy/) | Static HTML version of the portfolio accessible for accessibility, standard web crawling, and legacy browsing. |

---

<a id="local-setup"></a>
## 💻 Local Setup & Development

### Prerequisites
- **Node.js:** `v20.x` or later (LTS recommended)
- **Package Manager:** `npm` (`v10.x` or later)
- **Git:** `v2.40` or later

### Step-by-Step Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/JosiahSK/josiahsaji.github.io.git
   cd josiahsaji.github.io
   ```

2. **Switch to the interactive development branch:**
   ```bash
   git checkout app-rebuild
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the local development server:**
   ```bash
   npm run dev
   ```

5. **Open in your browser:**  
   Navigate to [http://127.0.0.1:5173/](http://127.0.0.1:5173/) or [http://localhost:5173/](http://localhost:5173/).

### Quality & Verification Commands

- **Run Automated Test Suite (Vitest):**
  ```bash
  npm test
  ```
  Executes all 25 test files covering window management, application rendering, evidence guards, navigation history, login/logout transitions, and native media player audio playback (366 passing tests).

- **Execute Strict TypeScript Typecheck:**
  ```bash
  npm run typecheck
  ```
  Runs `tsc --noEmit` across all `.ts` and `.tsx` sources with strict type safety.

- **Build for Production:**
  ```bash
  npm run build
  ```
  Generates optimized production assets in `dist/` with asset protection guards.

- **Build with GitHub Pages Base Path:**
  ```bash
  npm run build -- --base=/josiahsaji.github.io/
  ```

---

<a id="quality-assurance"></a>
## 🧪 Validation & Quality Assurance

The codebase is governed by automated tests and documented QA reports:

- **Vitest Test Suite:** **25 Test Files** | **366 Passing Tests** (0 failures, 100% test pass rate).
- **TypeScript Integrity:** Strict compilation with zero `any` evasions on core domain logic.
- **Responsive Layout Verification:** Verified across standard desktop resolutions (1920x1080, 1440x900, 1366x768, 1024x768), legacy 800x600, and mobile viewports (413x768, 390x844).
- **Visual Design Preservation:** Certified preservation of the photographic Windows XP Bliss wallpaper and Luna Blue Start Menu proportions.
- **Detailed QA Documentation:**
  - [`docs/PORTFOLIO_MASTER_FUNCTIONAL_QA_AUDIT.md`](docs/PORTFOLIO_MASTER_FUNCTIONAL_QA_AUDIT.md): 102-point canonical inventory audit covering 21 applications, 47 tabs/showcase sections, and 34 controls.
  - [`docs/QA_EVIDENCE_RECONCILIATION.md`](docs/QA_EVIDENCE_RECONCILIATION.md): Evidence reconciliation tracking project metrics, commit SHAs, and hardware disclosures.

> [!NOTE]
> **Windows XP Login & Logout Experience:**  
> Authentic Windows XP Welcome and Logging Off screens with complete sound playback. When logging off, the logout sound plays in full to audio completion (~2.04s) before the desktop unmounts and returns to the Welcome Screen, with safety fallback timeouts, duplicate click suppression, and `prefers-reduced-motion` compliance.

> [!NOTE]
> **Media Player Local Audio Engine:**  
> Real local audio decoding and playback are supported via the browser's native `HTMLAudioElement` and Web Audio API `AnalyserNode`. Users can open local audio files (.mp3, .wav, .ogg, .flac, .m4a) for in-browser playback with real-time frequency visualization; external media streaming and CD ripping remain unsupported.

---

<a id="contact"></a>
## 📬 Contact & Professional Links

- **Engineer:** Josiah Saji Kuriakose
- **Specialization:** Robotics Systems Engineering, ROS 2, Analytical Kinematics, micro-ROS Firmware
- **Location:** Kerala, India
- **GitHub:** [https://github.com/JosiahSK](https://github.com/JosiahSK)
- **LinkedIn:** [https://www.linkedin.com/in/josiah-saji-aa5080232/](https://www.linkedin.com/in/josiah-saji-aa5080232/)
- **Live Portfolio (Legacy Mirror):** [https://josiahsk.github.io/josiahsaji.github.io/](https://josiahsk.github.io/josiahsaji.github.io/)

---

<a id="license-attribution"></a>
## 📄 License & Attribution

- **Source Code & Engineering Content:** Copyright &copy; Josiah Saji Kuriakose. All rights reserved. Code, architecture, firmware, and project documentation are authored for professional demonstration and evaluation.
- **Design Inspiration:** Windows XP, Luna Blue theme, Bliss wallpaper concept, and related visual assets are trademarks or registered trademarks of Microsoft Corporation. This project is an independent engineering portfolio and educational tribute created for personal and professional presentation.
