# Desktop Shell QA and Regression Verification Report

**Branch:** `app-rebuild`  
**Base Stack:** Vite 5 + React 18 + TypeScript strict + Zustand 5  
**Test Environment:** Microsoft Edge (Headless, CDP automation via Node.js >= 22 built-in WebSocket)  
**Viewport Emulation:** Real viewport override via CDP `Emulation.setDeviceMetricsOverride` triggering native resize listeners  
**Evidence Package:** `artifacts/qa_desktop_shell_pass.zip` (contains all referenced PNG captures)

---

## 1. Executive Summary

All desktop shell components, window manager mobile transitions, keyboard focus restoration behaviors, and native event lifecycles have been verified through automated browser tests driving Microsoft Edge.

- **Baseline Milestones (Parts A–E):** Verified previously on build and preview servers across mobile/desktop viewports and base-path builds (`PASS`).
- **Focus and Keyboard Activation Regression (Part F & Follow-up):** Verified using native keyboard event injection via CDP `Input.dispatchKeyEvent` (`PASS`).
- **Active Element Guarantees:** Focus never leaves interactive controls or leaks to `document.body` across any window closure or switch.
- **Double Activation Guard:** Native Enter and Space keystrokes invoke window closure exactly once without synthetic duplication.

---

## 2. Desktop Compositor, Window Layering & Responsive Geometry Audit

### A. Defect A — Desktop Icons Overlaying and Intercepting Windows
- **Pre-Fix Condition:**
  In `src/shell/Shell.tsx`, `<Desktop>` was rendered before `<DesktopIcons>`. Because `.desktop` in `src/os/window.css` has `isolation: isolate;` and `z-index: auto;`, while `.shell-desktop-icons` had `position: absolute; inset: 0; z-index: 0;`, the icons layer stacked on top of the `.desktop` stacking context. As a result, desktop icons rendered visually on top of maximized/floating window titlebars and content, and pointer clicks inside window regions were intercepted by icon elements (`SPAN.desktop-icon-glyph`, `BUTTON.desktop-icon-btn`) and the empty `.shell-desktop-icons` container.
- **Architectural Correction:**
  In `src/shell/Shell.tsx`, the DOM child order was swapped: `<DesktopIcons>` is rendered first (base layer `z-index: 0`), followed by `<Desktop className="shell-desktop" apps={appsRecord} />`. In `src/shell/shell.css`, `.shell-desktop` and `.shell-workspace .desktop` were configured with `z-index: 1; pointer-events: none;`. Windows (`.window-shell`) retain `pointer-events: auto; z-index: 1+`.
- **Pre-Fix vs Post-Fix Hit Test Verification:**
  - *Pre-Fix:* Hit tests at `(40, 50)` on a maximized window returned `SPAN.desktop-icon-glyph` (`defectA_iconsAboveWindow: true`). The window was blocked from receiving pointer events.
  - *Post-Fix:* Hit tests across all 5 viewports return `window-shell` / `title-bar` / `title-bar-controls`. `defectA_iconsAboveWindow: false` on all viewports.
- **Icon Interaction Verification (`scripts/qa/test_desktop_icon_interaction.mjs`):**
  1. *Clean desktop hit test:* Topmost element at `(40, 50)` is `SPAN.desktop-icon-glyph`.
  2. *Single click selection:* Projects icon receives `.selected` state (`true`).
  3. *Native double-click launch:* Window opens (`count: 1`).
  4. *Covered hit test:* Topmost element at `(40, 50)` is now `DIV.title-bar` (`isInsideWindow: true`).
  5. *Window Close click:* Real pointer click to Close button closes the window (`count: 0`).
  6. *Empty space click:* Pointer click at empty desktop `(500, 500)` cleanly deselects the icon.
  - *Verdict:* **PASS** (100% verified via Microsoft Edge CDP automation).

---

### B. Defect B — Double Taskbar Inset & Window Clipping
- **Pre-Fix Condition:**
  `.shell-workspace` declares `position: absolute; inset: 0 0 40px 0;`, already reserving 40px for the taskbar. However, `.desktop` in `src/os/window.css` also declared `position: absolute; inset: 0 0 40px;`. Inside `.shell-workspace`, `.desktop` subtracted 40px a second time, reducing its computed height to `viewportHeight - 80px`. Maximized windows (which calculate `height = viewportHeight - 40px`) exceeded the desktop canvas height and were clipped by `.desktop { overflow: hidden; }`. A 40px empty gap appeared between the bottom of `.desktop` and the top of the taskbar.
- **Architectural Correction:**
  In `src/shell/shell.css`, `.shell-workspace .desktop` overrides the baseline inset to `inset: 0;` (in both desktop and `@media (max-width: 767px)` mobile modes). The desktop canvas fills `.shell-workspace` completely, matching `viewportHeight - 40px`.
- **Pre-Fix vs Post-Fix Quantitative Geometry Metrics:**

| Viewport | Mode | Inner Height | Pre-Fix Desktop Bottom / Deficit | Post-Fix Desktop Bottom | Post-Fix Taskbar Top | Deficit | Clipping |
|---|---|---|---|---|---|---|---|
| **390 × 844** | Mobile | 844px | 764px / 40px deficit | 804px | 804px | **0px** | **0px** |
| **320 × 844** | Mobile | 844px | 764px / 40px deficit | 804px | 804px | **0px** | **0px** |
| **767 × 900** | Mobile | 900px | 820px / 40px deficit | 860px | 860px | **0px** | **0px** |
| **768 × 900** | Desktop | 900px | 820px / 40px deficit | 860px | 860px | **0px** | **0px** |
| **1280 × 800** | Desktop | 800px | 720px / 40px deficit | 760px | 760px | **0px** | **0px** |

- *Verdict:* **PASS** (Desktop bottom is perfectly flush with taskbar top across all viewports; 0px gap, 0px window clipping).

---

## 3. Final Regression Closure — Verification Gaps Closed

Executed using Microsoft Edge via CDP (`scripts/qa/run_final_compositor_closure.mjs`). Browser version: `Edg/157.0.4341.46`.

### Item 1: Missing Viewport Verification — 1024 × 768 (Desktop Mode)
- **Viewport:** 1024 × 768 (deviceScaleFactor: 1, mobile: false)
- **Measured Rectangles:**
  - Workspace: `{ x: 0, y: 0, width: 1024, height: 728, top: 0, bottom: 728 }`
  - Desktop: `{ x: 0, y: 0, width: 1024, height: 728, top: 0, bottom: 728 }`
  - Taskbar: `{ x: 0, y: 728, width: 1024, height: 40, top: 728, bottom: 768 }`
  - Maximized Window: `{ x: 0, y: 0, width: 1024, height: 728, top: 0, bottom: 728 }`
- **Window Bottom vs Taskbar Top:** `728 - 728 = 0px` (ends directly above taskbar).
- **Desktop Bottom vs Taskbar Top:** `728 - 728 = 0px` (desktop fills workspace completely).
- **Content Clipping:** `desktopScrollHeight = 728`, `desktopClientHeight = 728` (`isClipped: false`).
- **Hit Test at Window Title Bar (512, 14):** Returns `DIV.title-bar` (`isInsideTitleBar: true`).
- **Verdict:** **PASS**
- **Evidence:** `qa_compositor_1024x768_maximized.png`

---

### Item 2: Mobile Single-Tap Launching — 390 × 844
- **Touch Emulation Verification:**
  - Viewport: 390 × 844 (deviceScaleFactor: 2, mobile: true, touch emulation enabled with `maxTouchPoints: 5`).
  - *Distinction Notice:* Verified via real Edge browser CDP touch events (`Input.dispatchTouchEvent` with `touchStart` / `touchEnd`). Physical handheld device touch is distinguished as manual hardware verification.
  - Step 1: Ensure 0 open windows. Single touch-pointer tap dispatched to 'Projects' icon center `(42, 60)`.
    - Result: Exactly 1 window opens (`title: 'Projects'`).
  - Step 2: Window closed. Single touch-pointer tap dispatched to 'Resume' icon center `(126, 60)`.
    - Result: Exactly 1 window opens (`title: 'Resume'`).
- **Desktop Interaction Invariance:**
  - Mouse Single-Click: Selects icon (`.selected: true`), opens 0 windows (`desktopSingleClickWinCount: 0`).
  - Mouse Double-Click: Launches window (`desktopDoubleClickWinCount: 1`).
  - Keyboard Activation: Enter opens focused icon (`keyboardEnterWinCount: 1`); Space opens focused icon (`keyboardSpaceWinCount: 1`).
- **Verdict:** **PASS**
- **Evidence:** `qa_mobile_390px_touch_tap_projects.png`, `qa_mobile_390px_touch_tap_resume.png`

---

### Item 3: Window Manipulation After Compositor Changes — 1280 × 800
- **Drag Title Bar:** Floating window dragged from `(24, 24)` by dx=80, dy=60 -> bounds moved to `(104, 84, 720, 480)` (`dragPassed: true`).
- **Resize All 8 Edges & Corners:** Verified on handles `e`, `s`, `se`, `w`, `n`, `nw`, `ne`, `sw`. All 8 handles successfully modified bounds (`allEightResizesPassed: true`).
- **Minimum Dimensions Enforcement:** Attempted to crush window beyond minimums; bounds clamped at exactly `{ width: 280, height: 160 }` (`minDimensionsEnforced: true`).
- **Maximize & Restore:**
  - Maximize button clicked -> bounds become `{ x: 0, y: 0, width: 1280, height: 760 }`.
  - Restore button clicked -> bounds restored to `{ x: 44, y: 24, width: 280, height: 160 }`.
- **Minimize & Restore Through Taskbar:**
  - Minimize button clicked -> window marked `hidden=""` (`isMinimized: true`).
  - Corresponding `.taskbar-item` clicked -> window restored and unhidden (`isRestored: true`).
- **Focus & Z-Order Management:**
  - Open Projects and Resume. Resume focused on top at `zIndex = 2`.
  - Click Projects -> Projects receives `.focused` and elevated to `zIndex = 3` (`zOrderSwitchPassed: true`).
- **Window Control Close:** Close button clicked -> window removed from DOM (`winCountAfterControlClose: 1`).
- **Verdict:** **PASS**
- **Evidence:** `qa_compositor_1280x800_window_manipulation.png`

---

### Item 4: System Overlays (StartMenu & Taskbar)
- **StartMenu Stacking:** Evaluated with 2 open windows underneath.
- **Physical Coordinates Hit-Testing:**
  - StartMenu rect: `{ x: 0, y: 535, width: 240, height: 225, top: 535, bottom: 760 }`.
  - Hit test via `document.elementsFromPoint(80, 595)`: Topmost element is `BUTTON.start-menu-item`, inside `DIV.shell-start-menu` (`isStartMenuTopmost: true`).
  - StartMenu paints strictly above the window layer (`z-index: 1010` vs window `z-index: 1..N`).
- **Pointer Clicks:** Clicked 'About' menu item -> window count increased to 3, StartMenu dismissed (`startMenuClosedAfterLaunch: true`).
- **Taskbar Visibility:** Taskbar topmost element at `(640, 780)` is `DIV.taskbar-windows-container` at `z-index: 1000`. Windows cannot cover the taskbar (workspace ends at `top: 760`).
- **Dismissal & Focus:** Reopened StartMenu and pressed Escape -> menu closed (`startMenuClosedAfterEscape: true`), focus returned to `BUTTON.taskbar-start-btn` (`isStartBtn: true`).
- **Verdict:** **PASS**
- **Evidence:** `qa_compositor_system_overlays_start_menu.png`

---

### Item 5: Blank Desktop Interactions
- **Icon Selection:** Single-click uncovered 'Projects' icon at `(40, 50)` -> icon receives `.selected: true`, activeElement is `projects`.
- **Blank Space Deselection:** Pointer click at empty workspace coordinate `(600, 400)` -> 'Projects' icon deselected (`iconSelected: false`).
- **Window Focus Isolation:** Click inside window content area `DIV.window-body` -> window receives and maintains `.focused: true`. Focus is not cleared.
- **Uncovered Workspace Clicks:** Click on uncovered workspace outside active window -> does not steal or produce unintended behavior (`winCountAfterWorkspaceClick: 1`).
- **Verdict:** **PASS**
- **Evidence:** `qa_compositor_blank_desktop_interactions.png`

---

### Item 6: Development vs Production Parity & Base Path Build
- **Dev Server (`npm run dev`):** Compositor metrics at 1024 × 768: `wsHeight = 728`, `dtHeight = 728`, `tbTop = 728` (`PASS`).
- **Preview Server (`npm run build` + `npm run preview`):** Exactly identical metrics: `wsHeight = 728`, `dtHeight = 728`, `tbTop = 728` (`PASS`).
- **Configured Base Path Build (`VITE_BASE_PATH="/josiahsaji.github.io/"`):** Built and previewed under `/josiahsaji.github.io/`. Compositor metrics at 1024 × 768: `wsHeight = 728`, `dtHeight = 728`, `tbTop = 728` (`PASS`).
- **Verdict:** **PASS**

---

## 4. Updated Browser Regression Results (Latest Verification)

The following tests were executed against the production build preview (`http://127.0.0.1:5188/`) using native CDP keyboard event dispatch.

### Test 1: Window Close via Native Enter Key & Container Focus
- **Preconditions:** Two windows open ('Projects' and 'Resume'). 'Resume' is focused on top.
- **Action:** Native keyboard `Enter` (virtual key code 13, code `'Enter'`, `text: '\r'`) dispatched to the Close button of 'Resume'.
- **Observations:**
  - `closeClicks`: **1** (Native Enter triggered button click exactly once; no duplicate activation).
  - Remaining windows count: **1** ('Projects').
  - Focused element tag: `<DIV>`
  - Focused element class: `window-shell window focused`
  - Focused element role: `dialog`
  - Focused element aria-label: `"Projects"`
  - Focused element tabIndex: `"-1"`
  - Focused element data-window-id: `"window-1"`
  - `isWindowContainer`: **true**
  - `isNotCloseBtn`: **true** (Focus never targets a Close button or child control).
  - `isNotDocumentBody`: **true**
- **Verdict:** **PASS**
- **Evidence:** `qa_regression_close_enter_focus_container.png`

---

### Test 2: Window Close via Native Space Key & Originating Desktop Launcher
- **Preconditions:** Exactly one window remaining ('Projects', launched from the desktop icon).
- **Action:** Native keyboard `Space` (virtual key code 32, code `'Space'`, `text: ' '`) dispatched to the Close button of 'Projects'.
- **Observations:**
  - `closeClicks`: **1** (Native Space triggered button click on `keyUp` exactly once).
  - Remaining windows count: **0**.
  - Focused element tag: `<BUTTON>`
  - Focused element class: `desktop-icon-btn`
  - Focused element data-app-id: `"projects"`
  - Focused element aria-label: `"Projects"`
  - `isDesktopLauncher`: **true** (Focus accurately returned to the originating desktop icon).
  - `isNotDocumentBody`: **true**
- **Verdict:** **PASS**
- **Evidence:** `qa_regression_close_space_focus_launcher.png`

---

### Test 3: StartMenu App Launch, Close via Enter & Start Button Recovery
- **Preconditions:** Desktop clean (0 open windows). StartMenu opened via Start button.
- **Action:**
  1. 'About' app launched from StartMenu item.
  2. Window opens with title 'About'. StartMenu automatically dismisses.
  3. Close button of 'About' focused and native `Enter` dispatched.
- **Observations:**
  - `closeClicks`: **1** (Invoked close action exactly once).
  - Remaining windows count: **0**.
  - Focused element tag: `<BUTTON>`
  - Focused element class: `taskbar-start-btn`
  - `isStartButton`: **true** (Focus accurately recovered to the taskbar Start button).
  - `isNotDocumentBody`: **true**
- **Verdict:** **PASS**
- **Evidence:** `qa_regression_close_start_focus_startbtn.png`

---

## 5. Baseline Verification Results (Previously Verified)

### Part A: Dev Server vs Preview Server Parity
- **Dev Server (`npm run dev`):** 7 personal persona desktop icons rendered, taskbar visible, zero console errors.
  - *Evidence:* `qa_dev_desktop_1280.png` (`PASS`)
- **Preview Server (`npm run build` + `npm run preview`):** Full bundle parity with dev mode, 7 desktop icons, taskbar active, zero console errors.
  - *Evidence:* `qa_preview_desktop_1280.png` (`PASS`)

### Part B: GitHub Pages Base Path Isolation (`VITE_BASE_PATH=/josiahsaji.github.io/`)
- Built and previewed with non-root prefix.
- Zero 404 network errors across all CSS, JS chunks, and app assets.
- Desktop (1280px) and Mobile (390px) layouts rendered cleanly under base path.
  - *Evidence:* `qa_basepath_desktop_1280.png`, `qa_basepath_mobile_390.png` (`PASS`)

### Part C: Responsive Breakpoint Geometry (768px Desktop vs 767px Mobile)
- **Desktop (1280px) -> Mobile (767px):** Floating windows ('Projects', 'Resume', 'About') automatically maximized to full usable height (`767x760`).
  - *Evidence:* `qa_breakpoint_768px_desktop.png`, `qa_breakpoint_767px_mobile.png` (`PASS`)
- **Mobile (767px) -> Desktop (768px):** Auto-maximized windows restored their exact pre-mobile floating bounds (`x:24 y:24`, `x:48 y:54`, `x:48 y:84`).
  - *Evidence:* `qa_breakpoint_768px_restored.png` (`PASS`)
- **Windows Opened on Mobile:** Windows first launched below 768px have `restoreBounds = null` and correctly remain maximized when transitioning to desktop.
  - *Evidence:* `qa_breakpoint_reverse_768px.png` (`PASS`)

### Part D: Mobile 390px Density & Start Menu Positioning
- **Taskbar Horizontal Scrolling:** Opened 9 window instances (7 unique persona apps + 2 multi-instance apps). Taskbar container width: 296px, scroll width: 951px (`scrollable: true`). All 9 items reachable.
  - *Evidence:* `qa_mobile_390px_all_apps_taskbar_scroll.png` (`PASS`)
- **Minimization and Sequential Restoration:** Minimized all 9 windows (`hidden=""`). Restored each sequentially from taskbar items with 100% recovery.
  - *Evidence:* `qa_mobile_390px_all_minimized.png`, `qa_mobile_390px_restored_from_taskbar.png` (`PASS`)
- **Start Menu Geometry at 390px:** Start menu measured `height: 239px`, `top: 565px`, `bottom: 804px`, positioning it directly above the 40px taskbar (`top: 804px`) without clipping or occlusion.
  - *Evidence:* `qa_mobile_390px_start_menu.png` (`PASS`)

### Part E: Singleton Application Edge Case
- Launched singleton app ('Projects') via Start menu -> `window-14` created.
- Minimized `window-14`.
- Relaunched 'Projects' via desktop icon double-click.
- Result: Exactly 1 window remained, restored to visible state (`isMinimized: false`) and focused.
  - *Evidence:* `qa_singleton_edge_case_restored.png` (`PASS`)

---

## 6. Complete Evidence Catalog

All visual captures and JSON test records are packaged inside `artifacts/qa_desktop_shell_pass.zip`:

| Filename | Suite Section | Description |
|---|---|---|
| `qa_compositor_1024x768_maximized.png` | Closure Item 1 | 1024×768 desktop viewport maximized window geometry flush with taskbar |
| `qa_mobile_390px_touch_tap_projects.png` | Closure Item 2 | 390×844 mobile viewport single touch-tap launch of Projects |
| `qa_mobile_390px_touch_tap_resume.png` | Closure Item 2 | 390×844 mobile viewport single touch-tap launch of Resume |
| `qa_compositor_1280x800_window_manipulation.png` | Closure Item 3 | 1280×800 window drag, 8-handle resize, clamp, and z-index ordering |
| `qa_compositor_system_overlays_start_menu.png` | Closure Item 4 | System overlays: StartMenu elementsFromPoint hit test above windows |
| `qa_compositor_blank_desktop_interactions.png` | Closure Item 5 | Blank desktop icon selection, deselection, and window focus isolation |
| `qa_compositor_closure_report.json` | Closure Report | Aggregate machine-readable measurements and results for Items 1 through 6 |
| `qa_defect_repro_390x844_mobile.png` | Compositor Audit | 390×844 mobile viewport pre-fix compositor defect verification |
| `qa_defect_repro_320x844_mobile.png` | Compositor Audit | 320×844 narrow mobile viewport pre-fix compositor defect verification |
| `qa_defect_repro_767x900_mobile.png` | Compositor Audit | 767×900 breakpoint mobile viewport pre-fix compositor defect verification |
| `qa_defect_repro_768x900_desktop.png` | Compositor Audit | 768×900 breakpoint desktop viewport pre-fix compositor defect verification |
| `qa_defect_repro_1280x800_desktop.png` | Compositor Audit | 1280×800 standard desktop viewport pre-fix compositor defect verification |
| `qa_defects_reproduction_report.json` | Compositor Audit | Full quantitative hit test and geometry measurements for Defect A & B |
| `qa_regression_close_enter_focus_container.png` | Regression | Window container element (`tabIndex="-1"`) focused after closing top window via Enter |
| `qa_regression_close_space_focus_launcher.png` | Regression | Desktop icon focused after closing last window via Space |
| `qa_regression_close_start_focus_startbtn.png` | Regression | Start button focused after closing window opened via StartMenu |
| `qa_regression_results.json` | Regression | Quantitative report for keyboard activation and focus target recovery |
| `qa_dev_desktop_1280.png` | Part A | Dev server desktop view at 1280px |
| `qa_preview_desktop_1280.png` | Part A | Preview server desktop view at 1280px |
| `qa_basepath_desktop_1280.png` | Part B | Base-path build desktop view at 1280px |
| `qa_basepath_mobile_390.png` | Part B | Base-path build mobile view at 390px |
| `qa_breakpoint_768px_desktop.png` | Part C | Multi-window floating layout at 768px desktop |
| `qa_breakpoint_767px_mobile.png` | Part C | Multi-window auto-maximized layout at 767px mobile |
| `qa_breakpoint_768px_restored.png` | Part C | Windows restored to exact pre-mobile geometry at 768px |
| `qa_breakpoint_reverse_768px.png` | Part C | Mobile-opened window remains maximized on return to desktop |
| `qa_mobile_390px_all_apps_taskbar_scroll.png` | Part D | Taskbar horizontal scrolling with 9 open windows at 390px |
| `qa_mobile_390px_all_minimized.png` | Part D | Desktop with all windows minimized at 390px |
| `qa_mobile_390px_restored_from_taskbar.png` | Part D | Windows restored from mobile taskbar |
| `qa_mobile_390px_start_menu.png` | Part D | Start menu fitting within mobile viewport above taskbar |
| `qa_singleton_edge_case_restored.png` | Part E | Minimized singleton restored without duplicate creation |
| `qa_report.json` | Full QA Pass | Aggregate machine-readable test outputs for Parts A through F |
