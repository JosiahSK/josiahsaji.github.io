# System Specification: F-09 Quadruped Simulator & F-10 PointerBot Mascot

**Status:** Implemented & Independently Audited
**Application Environment:** Windows XP-Inspired Portfolio Desktop Shell
**Technology Stack:** React 18, TypeScript (strict), HTML5 Canvas 2D, Zustand 5, Vite 5, XP.css

---

## 1. Executive Summary & Distinction Notice

> [!IMPORTANT]
> **Educational & Conceptual Simulation Disclaimer:**
> The 2D Quadruped Navigation Challenge (F-09) and PointerBot Desktop Mascot (F-10) are educational and illustrative frontend simulations inspired by quadruped robotics concepts (A* pathfinding, cycloidal foot trajectories, planar inverse kinematics, and geometric support polygons).
> **They are NOT live ROS 2 / Nav2 nodes, physical hardware controllers, Gazebo/MuJoCo physics engines, or 3D dynamic simulations.** All displayed joint telemetry, balance indicators, and trajectories are derived from simplified 2D mathematical models.

---

## 2. Feature F-09: 2D Canvas Quadruped Simulator

### 2.1 Objectives and Scope
Replaces the generic placeholder with an interactive 2D simulation called **"Quadruped Nav Challenge"**.
- Grid maze environment with walls, mud terrain, and walkable floor.
- Goal selection via pointer (mouse/touch) and accessible keyboard controls.
- Dynamic route computation using admissible A* pathfinding.
- Visual top-down quadruped with four articulated legs driven by planar two-link inverse kinematics.
- Selectable locomotion gaits: **Crawl** (wave gait, sequential single-leg swing) and **Trot** (diagonal pair coordination).
- Live 12-DOF joint angle telemetry table (FL, FR, BL, BR channels: J1 lateral projection, J2 hip pitch, J3 knee pitch).
- Live 2D geometric stability overlay (support polygon / support-line proximity indicator).
- Score counter and countdown timer operating strictly when the application window is active.

### 2.2 Navigation and A* Pathfinding (`gameLogic.ts`)
- **Grid Representation:** Fixed grid (`15 × 10` cells, `CELL_SIZE = 32px`).
- **Terrain Dynamics:**
  - `floor`: Walkable baseline speed (`crawl: 48 px/s`, `trot: 96 px/s`).
  - `mud`: Slower terrain (`crawl: 40 px/s`, `trot: 20 px/s`). Trot avoids mud when an alternate floor detour is faster; crawl traverses mud if detour penalty is higher.
  - `wall`: Impassable barrier (`speed = 0`).
- **A* Algorithm:**
  - Cost function: $g(n) = \text{accumulated traversal time (seconds)}$.
  - Heuristic function: $h(n) = \frac{\text{ManhattanDistance}(n, \text{goal}) \times \text{CELL\_SIZE}}{\text{MaxFloorSpeed}(\text{gait})}$.
  - Strict admissibility: Manhattan distance is the minimum 4-connected step count; floor speed is the fastest achievable velocity. Therefore $h(n) \le \text{actual time}$, guaranteeing an optimal path.
  - Mathematical optimality independently confirmed against a reference Dijkstra implementation across multiple maps.
- **Edge-Case Handling:**
  - Wall destinations rejected with accessible announcement.
  - Clicking current robot position clears goal without getting trapped.
  - Unreachable targets return `null` and trigger UI notification.
  - Dynamic route re-planning when gait is changed mid-journey.
  - Clamped time-steps ($\Delta t \le 0.05\text{s}$) to prevent waypoint tunneling.

### 2.3 Kinematics & Locomotion (`kinematics.ts`)
- **Planar Two-Link Inverse Kinematics:**
  Uses the law of cosines to calculate hip pitch ($J2$) and knee flexion ($J3$) given hip $(x_h, y_h)$, target $(x_f, y_f)$, upper link $L_1 = 10\text{px}$, lower link $L_2 = 12\text{px}$.
  $$\cos(\theta_{\text{hip}}) = \text{clamp}\left(\frac{L_1^2 + d^2 - L_2^2}{2 L_1 d}, -1, 1\right)$$
  $$\cos(\theta_{\text{knee}}) = \text{clamp}\left(\frac{L_1^2 + L_2^2 - d^2}{2 L_1 L_2}, -1, 1\right)$$
- **Cycloidal Foot Trajectory & Continuity Analysis (Implementation Phase Reference):**
  In the upstream ROS 2 quadruped repository (`gait_generator.py` and `foot_trajectory.py`), per-leg normalized phase $\phi \in [0, 1)$ drives gait sequencing:

  **1. Stance Phase ($\phi \in [0, \text{duty})$):**
  Foot is in ground contact driving the body with linear interpolation:
  $$x(\phi) = x_{\text{start}} + (x_{\text{end}} - x_{\text{start}}) \cdot \frac{\phi}{\text{duty}}, \quad z(\phi) = -h_{\text{stance}}$$
  Phase derivative is constant: $\frac{dx}{d\phi} = \frac{x_{\text{end}} - x_{\text{start}}}{\text{duty}} \ne 0$.

  **2. Liftoff Boundary ($\phi = \text{duty}$):**
  Stance transitions to swing. Swing normalized parameter $s = \frac{\phi - \text{duty}}{1 - \text{duty}} = 0$.

  **3. Swing Phase ($\phi \in [\text{duty}, 1.0)$):**
  Foot lifts and swings forward using cycloidal interpolation with normalized phase $s \in [0, 1)$:
  $$x(s) = x_{\text{start}} + (x_{\text{end}} - x_{\text{start}}) \left(s - \frac{\sin(2\pi s)}{2\pi}\right)$$
  $$z(s) = -h_{\text{stance}} + h_{\text{step}} \cdot \frac{1 - \cos(2\pi s)}{2}$$
  Derivative with respect to swing phase $s$: $\frac{dx}{ds} = (x_{\text{end}} - x_{\text{start}})(1 - \cos(2\pi s))$. At boundaries $s \to 0^+$ and $s \to 1^-$, $\frac{dx}{ds} = 0$.

  **4. Touchdown Boundary ($\phi = 1.0 \to 0.0$ at cycle wrap):**
  Normalized swing parameter reaches $s = 1.0$, and the global modulo clock wraps to $0.0$, transitioning swing back to stance ($s = 1.0 \to \text{stance } 0.0$).

  - **Position Continuity ($C^0$):** Position is strictly continuous across both transitions:
    - At liftoff ($\phi = \text{duty}$): Stance end position matches swing start position ($x = x_{\text{end}}, z = -h_{\text{stance}}$).
    - At touchdown (wrap $1.0 \to 0.0$): Swing end position matches stance start position ($x = x_{\text{start}}, z = -h_{\text{stance}}$).
  - **Lift Continuity:** Vertical lift derivative smoothly reaches zero ($\frac{dz}{d\phi} = 0$) at both liftoff and touchdown.
  - **Horizontal Velocity Step Discontinuity (Robot-Relative Coordinates):**
    - The velocity step occurs in the robot-relative trajectory coordinates generated by the gait software, not as a claim about physical foot velocity relative to the ground.
    - For any nonzero stride vector ($x_{\text{end}} \ne x_{\text{start}}$), linear stance moves with constant relative velocity $\frac{dx_{\text{rel}}}{d\phi} = \frac{x_{\text{end}} - x_{\text{start}}}{\text{duty}} \ne 0$, whereas cycloidal swing starts and ends with zero relative horizontal velocity $\left.\frac{dx_{\text{rel}}}{d\phi}\right|_{\text{liftoff}^+} = 0$ and $\left.\frac{dx_{\text{rel}}}{d\phi}\right|_{\text{touchdown}^-} = 0$.
    - Therefore, for a nonzero stride vector, the horizontal velocity vector generated in robot-relative coordinates exhibits a finite step discontinuity at both liftoff and touchdown transitions:
      $$\Delta\left(\frac{dx_{\text{rel}}}{d\phi}\right) = \frac{x_{\text{end}} - x_{\text{start}}}{\text{duty}} \quad (\text{m/cycle})$$
    - Scaled by stride frequency $f = \frac{d\phi}{dt}$, the relative velocity step is $\Delta v_{\text{rel},x} = \Delta\left(\frac{dx_{\text{rel}}}{d\phi}\right) \cdot f$.
    - Trajectory continuity is strictly $C^0$ (position continuous); it is not $C^1$ continuous across phase seams for nonzero stride.
- **Gait Presets (Upstream Implementation):**
  - **TROT (duty = 0.50):** Diagonal leg pairs (FL+RR vs FR+RL) with offsets FL: 0.00, RR: 0.00, FR: 0.50, RL: 0.50.
  - **WALK (duty = 0.75):** 4-beat walk with offsets FL: 0.00, RR: 0.25, FR: 0.50, RL: 0.75. Guarantees 3-leg stance at all times.
  - **PACE (duty = 0.50):** Lateral pairs (FL+RL vs FR+RR) with offsets FL: 0.00, RL: 0.00, FR: 0.50, RR: 0.50.
  - **CRAWL (duty = 0.80):** High-stability crawl with offsets FL: 0.00, RR: 0.25, FR: 0.50, RL: 0.75. Duty factor 0.80 ensures at least 3 legs and mostly 4 legs are planted.
  - **BOUND (duty = 0.50):** Front pair vs rear pair with offsets FL: 0.00, FR: 0.00, RL: 0.50, RR: 0.50.
- **12-DOF Joint Representation:**
  - $J1$ (Abduction/Adduction): Simplified illustrative 2D lateral projection angle based on lateral stride displacement and foot lift.
  - $J2$ (Hip Pitch): Derived from planar 2-link IK angle.
  - $J3$ (Knee Pitch): Derived from planar 2-link IK knee flexion.
  - Explicitly marked as illustrative simulation values, not 3D encoder positions.

### 2.4 Balance & Geometric Stability
- **Support Polygon (Andrew's Monotone Chain 2D Convex Hull):** Computed using Andrew's Monotone Chain algorithm ($O(n \log n)$) on all currently planted feet (stance phase). The algorithm strictly eliminates interior points, deduplicates points within epsilon, handles collinear points along edges, and returns extremal vertices in counterclockwise order.
  - 4 planted feet: Quadrilateral polygon. Statically stable if CoM is inside polygon.
  - 3 planted feet (during crawl swing): Triangle polygon. Statically stable if CoM is inside triangle.
  - 2 planted feet (during trot): Diagonal line segment. Evaluated using a **simplified support-line proximity indicator** (distance $< 25\text{px}$) for educational visualization only.
  - Degenerate contact configurations ($<2$ feet planted): Correctly classified as unsupported.
- **No Physical Dynamic Balance Claims:** Does NOT claim Zero Moment Point (ZMP), force-based sensor feedback, physical mass distribution, or real robot dynamic balance.

---

## 3. Feature F-10: PointerBot Desktop Mascot

### 3.1 Objectives and Scope
A decorative top-down quadruped mascot mounted directly on the Windows XP desktop canvas.
- Autonomous cursor tracking and pursuit.
- Head articulation tracking nearby pointer when stationary.
- Top-down vector SVG rendering with articulated legs, cycloidal foot lift, and decoupled ground shadows.
- Settles into a stable planted-foot pose when stopping.
- Non-intrusive: strictly `pointer-events: none` and `aria-hidden="true"`.

### 3.2 Motion Dynamics (`walker.ts`)
- **Kinematic Defaults:**
  - Comfort radius: $140\text{px}$ (mascot halts when within this distance).
  - Maximum speed: $110\text{px/s}$.
  - Acceleration: $220\text{px/s}^2$.
  - Turn rate: $3.0\text{rad/s}$.
  - Maximum head pan: $0.9\text{rad}$.
  - Stride length: $22\text{px}$.
  - Duty cycle: $0.6$.
  - Settle speed: $30\text{px/s}$ (finishes ongoing step cycle before halting).
- **Viewport Clamping:**
  Mascot element extent is $120 \times 120\text{px}$ centered at $(x, y)$. Clamped with margin $= 60\text{px}$ and bottom taskbar inset $= 40\text{px}$, preventing any element clipping off-screen across all viewports.

### 3.3 Event-Driven Animation Lifecycle
- **Stationary Idle Stop:** The `requestAnimationFrame` loop cancels itself when the walker settles (distance $\le$ comfort radius, speed $\le 0.5\text{px/s}$, all 4 feet planted, head settled). No continuous idle CPU polling or background timers.
- **Wake on Event:** Wakes on passive `pointermove` and `mousemove` events when pointer is outside comfort radius; restarts animation immediately.
- **Document Visibility:** Pauses loop immediately when document is hidden (`visibilitychange`).
- **Accessibility:** Respects `prefers-reduced-motion: reduce` and coarse pointer devices by rendering a stationary static pose without animation frames.

### 3.4 Desktop Compositor Integration
- Mounted in `Shell.tsx` within `.shell-workspace` before `DesktopIcons`.
- Layering contract:
  - Wallpaper background $\to$ `QuadrupedBot` ($z=0$, `pointer-events: none`) $\to$ `DesktopIcons` ($z=0$, `pointer-events: auto`) $\to$ `Desktop` window canvas ($z=1$) $\to$ `Taskbar` ($z=1000$) $\to$ `StartMenu` ($z=1010$).
  - Never intercepts clicks or obscures active windows.

---

## 4. Performance Budgets & Empirical Measurements

| Metric | Target Budget | Measured Value | Status |
| :--- | :--- | :--- | :--- |
| **Initial JS Entry Chunk** | $< 250\text{ KiB}$ | $170.77\text{ kB}$ (gzip: $54.89\text{ kB}$) | **PASS** |
| **Lazy RobotGame Chunk** | Separately bundled | $15.35\text{ kB}$ (gzip: $6.11\text{ kB}$) | **PASS** |
| **Lazy PointerBot Chunk** | Separately bundled | $6.17\text{ kB}$ (gzip: $2.56\text{ kB}$) | **PASS** |
| **Lazy ProjectsApp Chunk** | Separately bundled | $50.79\text{ kB}$ (gzip: $12.32\text{ kB}$) | **PASS** |
| **Active Heap Memory** | $< 150\text{ MB}$ | Peak: $3.44\text{ MB}$ used ($6.25\text{ MB}$ allocated) | **PASS** |
| **Simulation Rate** | $\le 30\text{ FPS}$ capped | Fixed $33.3\text{ms}$ accumulator timestep | **PASS** |
| **DPI Backing Store** | Capped at $\times 2$ | Implemented via $\min(\text{devicePixelRatio}, 2)$ | **PASS** |

---

## 5. Stages B1 & B2: Evidence-Backed Projects Explorer Application

### 5.1 Objectives & Scope
Replaces the generic placeholder in `APP_REGISTRY` with a lazy-loaded, evidence-governed Windows XP Projects application presenting four authentic robotics projects:
1. **ROS 2 Quadruped Locomotion Framework** (`quadruped-robot`)
2. **ROS 2 Jazzy 2WD Differential-Drive Teaching Repository** (`ros2-mobile-robot`)
3. **ESP32 micro-ROS Wi-Fi Differential-Drive Robot** (`esp32-microros-robot`)
4. **Agricultural Tilling Robot Prototype** (`tilling-robot`)

### 5.2 Evidence Governance & Display Policies (`types.ts`)
Every public claim is linked to an `EvidenceRef` containing:
- Full 40-character hexadecimal Git commit SHA from the target repository.
- Canonical repository identifier (`repoId`) resolved via centralized link-policy function.
- File path and line range.
- Verification state: `verified-in-code`, `documented-in-repo`, `self-reported-test`, `owner-confirmed`, `needs-owner-confirmation`, or `conflicting-evidence`.

Display policies enforced at runtime:
- `verified-in-code`, `documented-in-repo`, `owner-confirmed` $\to$ `normal` rendering.
- `self-reported-test` $\to$ `neutral-recorded-wording` ("The repository's testing notes record...").
- `needs-owner-confirmation`, `conflicting-evidence` $\to$ `omit` (strictly omitted from public UI).

### 5.3 Component Architecture (`src/shell/apps/projects/`)
- **`ProjectsContainer.tsx`:** Suspense and Error Boundary wrapper with code-splitting (`lazy()`).
- **`ProjectsApp.tsx`:** Root controller managing view switching between catalogue and detail, preserving search and category state across back navigation and window minimize/restore cycles.
- **`ProjectsCatalogue.tsx`:** Responsive card grid, toolbar with category filter pills ("All", "Quadruped Robotics", "ROS 2 Systems", "Embedded Robotics", "Agricultural Robotics"), search bar with clear button, and accessible empty-state fallback.
- **`ProjectCard.tsx`:** XP card with title, category badge, status badge, short summary, key parameter tags, and "View Project Details →" action.
- **`ProjectDetail.tsx`:** Full project specification view with back navigation, status alerts, repository action / withheld notice, specifications table, visuals, limitations list, neutral test records, and evidence disclosure.
- **`ParameterTable.tsx`:** Tabular view of verified technical parameters with parameter name, verified value, and claim ID citations.
- **`ProjectImageGallery.tsx`:** Responsive image grid with caption standards (`Figure: [caption] — Illustrative Technical Diagram (generated)`) and click-to-enlarge modal lightbox supporting Escape key and backdrop dismissal.
- **`SchematicBlock.tsx`:** Responsive vector SVG renderer for data-flow schematics, featuring labeled subsystem nodes, directional arrow connectors, and figure captions.
- **`EvidenceDetails.tsx`:** Expandable `<details>` disclosure displaying a complete verification audit table with claim IDs, verification states, 7-character commit SHAs (with full 40-char tooltip), source file locations, and repository links.

### 5.4 Project-Specific Audit Rules
- **Quadruped:** 5 gait presets; closed-form analytical IK; 0 microsecond IK claims; 4 diagrams classified as generated illustrative diagrams; call-to-action withheld notice displayed with zero outbound repository links.
- **ROS 2 2WD Teaching Repository:** Educational simulation & teaching repository; strictly zero mentions of Nav2, autonomous navigation, autonomous robot, or costmaps.
- **ESP32 micro-ROS:** 500 ms failsafe parameter; LEDC PWM channels; strictly zero claims of unverified driver chips (DRV8833/L298N) or battery models (2S 7.4V).
- **Agricultural Tilling Robot:** Autonomy development in progress status alert; self-reported test notes neutrally worded; throttle servo assembly verified (not steering).
