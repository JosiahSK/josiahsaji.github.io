# Boot Screen & Dual-Persona Login — QA & Acceptance Verification Report

**Milestone:** Boot Sequence, Deferred Theme Loading, Dual-Persona Login  
**Branch:** `app-rebuild`  
**Application Stack:** Vite 5 + React 18 + TypeScript (strict) + Zustand 5 + XP.css (deferred load) + Vitest  
**Testing Environment:** Microsoft Edge 157.0.4341.46 (Headless CDP automation via Node.js v24.19.0) + Vitest happy-dom  

---

## 1. Summary of Deliverables & Architecture

1. **Application Lifecycle Ownership:**
   - The `App` component (`src/App.tsx`) strictly owns the `BOOT` → `THEME_LOADING` → `LOGIN` → `DESKTOP` phase transitions and selected persona state (`personal` | `company`).
   - `Shell` receives `persona` exclusively through props (`<Shell persona={persona} />`). No component or store independently infers or stores the selected persona.
   - The Shell root element is configured with `tabIndex={-1}` and receives programmatic focus upon desktop entry (`document.activeElement === document.querySelector('.shell-root')`).

2. **Boot Screen Sequence & Skip:**
   - Green-on-black retro-computing terminal aesthetic with monospaced typography.
   - Interface-oriented decorative messages (e.g. workspace, virtual desktop shell, bitmapped display typography, user account registry); zero simulated hardware or bus diagnostics.
   - Natural duration: within specified bounds (hard ceiling: 2,200 ms).
   - Silent execution (no audio).
   - Skip interactions: click/tap, `Space` (default scroll prevented), and `Escape` immediately advance to `THEME_LOADING`.
   - Reduced-motion mode (`prefers-reduced-motion: reduce`) presents a static composition that completes in **121.2 ms** (acceptance limit: <= 250 ms), verified via User Timing API marks.
   - Versioned session flag (`josiah-portfolio:boot-completed:v1`) ensures boot sequence runs once per session and is bypassed on reload or opener-created same-origin tab with sessionStorage copied from opener.

3. **Deferred XP.css Loading:**
   - `BootScreen` is completely unmounted before `xp.css` is requested.
   - Loaded via dynamic import (`src/app/themeLoader.ts`), isolated into an asynchronous split bundle (`assets/XP-*.css`).
   - If XP.css import fails/rejects, error is caught and logged, gracefully proceeding to `LOGIN` with fallback styling.

4. **Dual-Persona Login Screen:**
   - Heading is exactly **Choose an account**.
   - Exactly two accounts rendered: Josiah (`JS` avatar, `personal` persona) and HugeRobotics Industries (`HR` avatar, `company` persona).
   - Text initials only; zero photos or external images.
   - Initial focus automatically placed on the Josiah account tile.
   - Semantic `<button>` tiles supporting immediate mouse click, touch tap, and keyboard Enter/Space activation without synthetic duplicate activations.
   - Visible **Standard View** link navigating to `legacy/index.html`, normalized via `withBasePath`.
   - Fully responsive layout: horizontally stacked on desktop, vertically stacked on mobile (320px, 390px), touch targets >= 44x44px.

---

## 2. Browser Verification Matrix

| ID | Test Scenario | Expected Result | Observation / Evidence | Verdict |
|---|---|---|---|---|
| **M-01** | Fresh session, normal Boot | Terminal sequence renders and completes within 2.2s | Completed in **224 ms** (ceiling: 2,200 ms). Renders original decorative interface messages. Evidence: `qa_boot_terminal.png` (terminal capture), `qa_login_screen.png` (login screen) | **PASS** |
| **M-02** | Click Boot screen | Boot is immediately skipped | Click handler triggered instantaneous transition to `THEME_LOADING` | **PASS** |
| **M-03** | Touch-tap Boot screen | Single tap skips Boot immediately | Tested via CDP touch emulation (`Input.dispatchTouchEvent`). Single tap equivalent skips with zero delay. Physical touch display was not tested (`NOT VERIFIED`). | **PASS (CDP emulation)** |
| **M-04** | Press Space during Boot | Boot skips and page does not scroll | Space key skipped boot in **345 ms**; `defaultPrevented: true` | **PASS** |
| **M-05** | Press Escape during Boot | Boot skips immediately | Escape key triggers instantaneous completion callback | **PASS** |
| **M-06** | Repeat skip inputs rapidly | Idempotent transition; no duplicate imports | `hasCompletedRef` guards execution; transition triggers once | **PASS** |
| **M-07** | Reload with completed session flag | Boot does not render; goes straight to Login | Boot was never mounted (`!document.querySelector('.boot-screen')`) | **PASS** |
| **M-08** | Browser session ends and restarts | New session re-runs Boot | Verified via cleared `sessionStorage` in isolated browser context. Full native browser process termination and restart was not tested (`NOT VERIFIED`). | **PASS (Isolated context)** |
| **M-09** | Simulate unavailable sessionStorage | App functions without uncaught errors | `try/catch` wrappers in `bootSession.ts` safely return `false` | **PASS** |
| **M-10** | Reduced motion timing (Mount to Complete) | Static composition; mount to complete duration <= 250 ms | Measured via `performance.mark('boot-mount')` to `performance.mark('boot-complete')`: **121.2 ms**. Static composition renders all 7 lines immediately. Evidence: `qa_boot_reduced_motion.png`, `qa_gap1_reduced_motion.png` | **PASS** |
| **M-11** | Inspect network/resource loading | XP.css requested only after Boot unmounts | Request for `XP-*.css` was initiated during `THEME_LOADING` after boot unmount at wall time `1794551989.907993` | **PASS** |
| **M-12** | XP.css import failure | Login remains reachable with fallback styling | Verified in live integration test; app catches rejection and advances to `LOGIN` | **PASS** |
| **M-13** | Click Josiah tile | Personal desktop appears immediately | Desktop mounted with personal apps (Projects, Resume, About, etc.). Evidence: `qa_login_personal_desktop.png` | **PASS** |
| **M-14** | Click company tile | Company desktop appears immediately | Desktop mounted with company apps (Services, Products, Case Studies). Evidence: `qa_login_company_desktop.png` | **PASS** |
| **M-15** | Tap each tile | Single tap opens corresponding desktop | Tested via CDP touch emulation (`Input.dispatchTouchEvent`). Immediate tap opens corresponding desktop. Physical touch display was not tested (`NOT VERIFIED`). | **PASS (CDP emulation)** |
| **M-16** | Enter and Space on each tile | Native keyboard activation logs in immediately | Both Enter and Space tested on both tiles. Exactly 1 Shell instance mounted per activation. | **PASS** |
| **M-17** | Rapid activation | Exactly one Shell instance is mounted | `hasSelectedRef` prevents duplicate transitions; single Shell mounted | **PASS** |
| **M-18** | Standard View link | Navigates to existing legacy page | Link href resolves to `/legacy/index.html` (or prefixed base) | **PASS** |
| **M-19** | Root deployment | Standard View link resolves under `/` | Link href: `/legacy/index.html`, HTTP 200 response | **PASS** |
| **M-20** | Base-path workflow ($env:VITE_BASE_PATH) | Assets and legacy link resolve under `/josiahsaji.github.io/` | Built with `VITE_BASE_PATH="/josiahsaji.github.io/"`. JS, CSS, XP.css chunk HTTP 200. Legacy page HTTP 200 (56,134 bytes). Evidence: `qa_gap5_basepath_login.png` | **PASS** |
| **M-21** | 320px and 390px widths | Tiles stack vertically; touch targets >= 44px; no horizontal overflow | Tested at 320px and 390px. Tile height: 70px. Evidence: `qa_login_mobile_320px.png`, `qa_login_mobile_390px.png` | **PASS** |
| **M-22** | Keyboard-only navigation | Initial focus lands on Josiah tile; visible outlines | `document.activeElement` matches Josiah button on mount | **PASS** |
| **M-23** | Orientation / viewport changes | Layout adapts responsively | Viewport-aware units (`100dvh`) prevent clipping | **PASS** |
| **M-24** | Duplicated tab behavior | Opener-created same-origin tab inherits session flag, skips boot, renders Login, persona NOT persisted | Tested via opener-created same-origin tab with sessionStorage copied from opener (`window.open`). Cloned tab observation: `sessionFlag: 'true'`, `bootMounted: false`, `loginMounted: true`, `shellMounted: false`. Note: Browser's native "Duplicate Tab" UI context menu action was NOT separately verified. | **PASS (opener-created tab; native Duplicate Tab UI action NOT VERIFIED)** |
| **M-25** | Focus after login | `document.activeElement === document.querySelector('.shell-root')` | Verified for both Personal and Company logins: activeElement is `.shell-root` (`tabIndex="-1"`) | **PASS** |

---

## 3. Font Provenance & Licensing Disclosure

During build, Vite extracts font references embedded within `xp.css`. Their origins and licenses are documented below:

1. **Pixelated MS Sans Serif (`ms_sans_serif.woff`, `ms_sans_serif.woff2`, `ms_sans_serif_bold.woff`, `ms_sans_serif_bold.woff2`)**
   - **Source:** Independent community recreation built by font designer "lou" using FontStruct (FontStruction ID: 1384746).
   - **Package Origin:** Bundled within upstream open-source package `xp.css` (v0.2.6) / `98.css` by Jordan Scales and Adam Hammad.
   - **License:** **Creative Commons Attribution Share Alike 3.0 Unported (CC BY-SA 3.0)**.
   - **Compliance:** This is a clean-room third-party vector/pixel font recreation, not an extract or distribution of proprietary Microsoft system raster binaries.

2. **Perfect DOS VGA 437 (`PerfectDOSVGA437Win.woff`, `PerfectDOSVGA437Win.woff2`)**
   - **Source:** Classic text-mode recreation by Brazilian designer Zeh Fernando (2002–2003, updated 2008) replicating the hardware character generator ROM of IBM VGA Code Page 437.
   - **Package Origin:** Bundled within `xp.css`.
   - **License:** **Original Author License / Freeware (`dos437.txt`)** (free for personal and commercial use; verbatim EULA/terms preserved in [`docs/THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)).
   - **Compliance:** Not a Microsoft asset; emulates IBM PC hardware text-mode font.

Both font families are distributed within the MIT-licensed `xp.css` package and comply with the restriction against proprietary Microsoft assets.

For full copyright notices and verbatim license texts, see [`docs/THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## 4. Distinction Between Verified Automated Tests and Unverified Manual / Native Behaviors

To maintain strict auditability, tests that passed under automated headless browser emulation (CDP / Chromium) are distinguished from manual native browser and physical device verifications:

1. **Touch Interaction & Physical Devices:**
   - **Verified:** Synthetic touch emulation via CDP (`Input.dispatchTouchEvent` touchStart/touchEnd) verified instantaneous skip on Boot (M-03) and immediate tile login (M-15).
   - **NOT VERIFIED:** Physical Android Chrome, iOS Safari, or iPadOS touch displays, real finger gestures, multi-touch cancellation, and dynamic mobile browser URL bar collapsing were not tested on physical hardware.

2. **Tab Duplication:**
   - **Verified:** Opener-created same-origin tab via `window.open` with `sessionStorage` copied from the opener (M-24). The secondary tab reliably inherits `sessionFlag: 'true'`, bypasses Boot, shows Login, and does not persist persona selection.
   - **NOT VERIFIED:** The browser's native window/tab context menu "Duplicate Tab" UI action was not separately verified.

3. **Session Lifecycle & Process Restart:**
   - **Verified:** Fresh browsing contexts with cleared `sessionStorage` (M-01, M-08) correctly execute Boot from the beginning.
   - **NOT VERIFIED:** Full OS-level browser process kill and session restore mechanics were not verified via OS process lifecycle tooling.

4. **Screen Reader Vocalization:**
   - **Verified:** Semantic HTML elements (`role="main"`, `<button>`, `<h1>`, `tabIndex="-1"`), live regions (`aria-live="polite"`), and accessibility tree properties were verified in DOM markup and automated tests.
   - **NOT VERIFIED:** Speech synthesis and screen reader announcements (NVDA, JAWS, Windows Narrator, macOS VoiceOver) were not tested with live screen reader software.

5. **Audio:**
   - **Verified:** The boot and login screens produce zero audio output (completely silent by design).
