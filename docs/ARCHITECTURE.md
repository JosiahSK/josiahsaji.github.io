# System Architecture

## 1. Overview and Technology Stack

The application is an interactive desktop portfolio environment built using modern web standards.

- **Build Tool:** Vite 5
- **UI Library:** React 18
- **Language:** TypeScript (strict mode enabled, `noUncheckedIndexedAccess: true`)
- **State Management:** Zustand 5
- **Test Framework:** Vitest
- **Deployment Target:** GitHub Pages with dynamic base path support via `VITE_BASE_PATH`

---

## 2. Directory Structure

```text
├── docs/
│   ├── ARCHITECTURE.md          # Architectural baseline and system design
│   ├── QA_REPORT_DESKTOP_SHELL.md # Desktop shell & regression verification report
│   └── QA_REPORT_BOOT_LOGIN.md  # Boot sequence & dual-persona login QA report
├── public/
│   └── legacy/                  # Static portfolio fallback site
├── src/
│   ├── app/                     # Core application state, theme loader, session, base path
│   │   ├── appState.ts          # State-machine types and transition helpers
│   │   ├── appState.test.ts     # State-machine transition tests
│   │   ├── bootSession.ts       # Safe sessionStorage read/write helpers
│   │   ├── bootSession.test.ts  # Session storage failure tests
│   │   ├── themeLoader.ts       # Deferred XP.css dynamic importer
│   │   ├── basePath.ts          # Normalized base URL link resolution
│   │   └── basePath.test.ts     # Base path unit tests
│   ├── boot/                    # Retro-computing terminal boot sequence
│   │   ├── BootScreen.tsx       # Boot screen component
│   │   ├── boot.css             # Terminal styling rules
│   │   └── BootScreen.test.tsx  # Boot timing and skip interaction tests
│   ├── login/                   # Dual-persona login screen
│   │   ├── LoginScreen.tsx      # Dual-persona login component
│   │   ├── login.css            # Responsive login styles
│   │   └── LoginScreen.test.tsx # Account selection and focus tests
│   ├── os/                      # Core window manager (read-only baseline)
│   │   ├── constants.ts         # Geometry constants and breakpoints
│   │   ├── types.ts             # WindowInstance, AppDefinition, Viewport, bounds
│   │   ├── windowStore.ts       # Zustand window manager store
│   │   ├── useDragResize.ts     # Pointer capture drag and resize mechanics
│   │   ├── Window.tsx           # Window chrome, title bar, controls, and content
│   │   ├── Desktop.tsx          # Connected Desktop wrapper
│   │   ├── DesktopView.tsx      # Presentational desktop view
│   │   ├── window.css           # Window manager layout rules
│   │   └── windowStore.test.ts  # Window manager test suite
│   ├── shell/                   # Application registry and desktop shell
│   │   ├── appRegistry.ts       # Application registry and launchApp handler
│   │   ├── PlaceholderApp.tsx   # Generic placeholder app view
│   │   ├── shellLogic.ts        # Pure shell decision helpers
│   │   ├── Taskbar.tsx          # TaskbarView and connected Taskbar
│   │   ├── StartMenu.tsx        # Accessible start menu
│   │   ├── DesktopIcons.tsx     # Desktop icon launcher grid
│   │   ├── Shell.tsx            # Composite shell coordinator
│   │   ├── shell.css            # Structural layout and focus styles
│   │   ├── testUtils.ts         # Shared test state isolation utilities
│   │   ├── shell.test.ts        # Pure logic and registry tests
│   │   └── shell.render.test.tsx# Static markup and ARIA tests
│   ├── App.tsx                  # Lifecycle and persona state coordinator
│   ├── App.integration.test.tsx # Live integration test for theme failure fallback
│   ├── main.tsx                 # Application entry point mounting App
│   └── vite-env.d.ts            # Client environment types
├── index.html                   # HTML entry point
├── package.json                 # Project dependencies and scripts
├── tsconfig.json                # TypeScript compiler configuration
└── vite.config.ts               # Vite configuration with trailing-slash base path
```

---

## 3. Core Window Manager (`src/os`)

The core window manager is frozen and read-only.

### Types and Data Structures
- **`WindowInstance`**:
  ```ts
  export interface WindowInstance extends WindowBounds {
    id: WindowId;
    appId: string;
    title: string;
    zIndex: number;
    isMinimized: boolean;
    isMaximized: boolean;
    restoreBounds: WindowBounds | null;
    /** Set to true only by setViewport when it auto-maximizes a floating window for mobile.
     *  Cleared to false by any manual maximizeWindow call.
     *  On return to desktop, only windows marked true are auto-restored from restoreBounds. */
    autoMaximizedByMobile?: boolean;
  }
  ```
- **`AppDefinition`**:
  ```ts
  export interface AppDefinition {
    id: string;
    title: string;
    component: WindowAppComponent;
    singleton?: boolean;
  }
  ```
- **`OpenWindowOptions`**:
  ```ts
  export interface OpenWindowOptions {
    singleton?: boolean;
    bounds?: Partial<WindowBounds>;
  }
  ```
- **Constants**:
  - `TASKBAR_HEIGHT = 40`
  - `MOBILE_BREAKPOINT = 768`
  - `MIN_WIDTH = 280`, `MIN_HEIGHT = 160`
  - `CASCADE_ORIGIN = 24`, `CASCADE_OFFSET = 30`
  - `DEFAULT_WINDOW_WIDTH = 720`, `DEFAULT_WINDOW_HEIGHT = 480`

### Window Store API (`useWindowStore`)
Exported as a singleton hook created via Zustand's `create`:
- `openWindow(appId: string, title?: string, options?: OpenWindowOptions): WindowId`
- `closeWindow(id: WindowId): void`
- `minimizeWindow(id: WindowId): void`
- `maximizeWindow(id: WindowId): void`
- `restoreWindow(id: WindowId): void`
- `focusWindow(id: WindowId): void`
- `setViewport(viewport: Viewport): void`
- `commitWindowBounds(id: WindowId, bounds: WindowBounds): void`
- `resetWindowIdSequence(): void` (resets sequence counter for deterministic testing)

### Current Mobile Behavior in Code
- In `openWindow`, if `viewport.width < MOBILE_BREAKPOINT` (768px), windows automatically open maximized (`isMaximized: true`, bounds set to full viewport minus taskbar height). `restoreBounds` is `null` and `autoMaximizedByMobile` is `false` for these windows (they were never floating, so they remain maximized on return to desktop).
- In `setViewport`, when the viewport width is resized below 768px, existing non-maximized windows are automatically maximized. These windows receive `autoMaximizedByMobile: true` and their previous floating bounds are saved in `restoreBounds`.
- When `setViewport` returns to 768px or above, only windows with `autoMaximizedByMobile === true` are restored to their saved `restoreBounds` (clamped to the new viewport). Windows that were manually maximized before entering mobile mode (marked `autoMaximizedByMobile: false`) remain maximized. Windows first opened on mobile (`restoreBounds: null`, `autoMaximizedByMobile: false`) also remain maximized.
- `maximizeWindow` always sets `autoMaximizedByMobile: false`, preventing manual maximize/restore from being accidentally overridden by a later viewport transition.
- Repeated resizing across the breakpoint does not overwrite the original `restoreBounds` (the mobile branch only saves bounds for non-maximized windows), preventing geometry drift.
- In `useDragResize`, pointer interaction (dragging and edge resizing) and double-click maximizing are disabled when `viewport.width < 768`.
- In `Window.tsx`, the maximize button and resize handles are omitted from the DOM when `isMobile` is true.
- In `window.css`, on screens below 768px, `.desktop` preserves a 40px bottom inset for the taskbar, and windows receive full-width layout without resize handles.

---

## 4. Desktop Shell and Application Registry (`src/shell`)

### Application Registry (`src/shell/appRegistry.ts`)
- Extends `AppDefinition` with metadata:
  - `personas: ('personal' | 'company')[]`
  - `onDesktop: boolean`
  - `inStartMenu: boolean`
  - `glyph: string`
- Apps defined:
  - **Personal Persona:** `projects`, `resume`, `about`, `contact`, `terminal`, `github`, `game`.
  - **Company Persona:** `services`, `products`, `case-studies`, `contact`.
  - **Shared Hidden:** `image-viewer` (`onDesktop: false`, `inStartMenu: false`).
- Components render a generic placeholder (`PlaceholderApp`) displaying the app title and status.
- Functions:
  - `getAppsForPersona(persona: Persona): RegisteredApp[]`
  - `getRegisteredApp(appId: string): RegisteredApp | undefined`
  - `launchApp(appId: string, persona: Persona, store = useWindowStore): WindowId | null`
  - `launchApp` is the sole entry point for creating or focusing windows, enforces persona permissions, and forwards singleton options.

### Taskbar (`src/shell/Taskbar.tsx`)
- Split into a presentational `TaskbarView` and a connected `Taskbar` wrapper.
- Contains the Start button (`aria-haspopup="true"`, `aria-expanded`).
- Renders one item per window instance in `useWindowStore`.
- Minimized entries trigger `restoreWindow`; visible entries trigger `focusWindow`.
- Currently focused window item receives `aria-pressed="true"`.
- Clicking an active window item does not minimize it.
- **Taskbar Mobile Behavior:** The taskbar remains permanently pinned at the bottom (`z-index: 1000`) with horizontal scrolling on mobile viewports so minimized windows can always be recovered.

### Start Menu (`src/shell/StartMenu.tsx`)
- Displays apps belonging to the active persona that have `inStartMenu: true`.
- Accessible navigation: `ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`.
- Closes on `Escape` (returning focus to Start button) or on outside pointer clicks.

### Desktop Icons (`src/shell/DesktopIcons.tsx`)
- Grid of desktop buttons with accessible labels.
- Mouse click selects an icon; double-click launches the application.
- Touch tap (pointerType `touch`) launches immediately on single tap.
- Keyboard `Enter` or `Space` launches the focused icon.
- Arrow keys move focus between desktop icons.
- Clicking empty desktop space deselects the active icon.

### Shell Integration (`src/shell/Shell.tsx`)
- Coordinates `Desktop`, `DesktopIcons`, `StartMenu`, and `Taskbar`.
- Tracks which launcher (desktop icon or Start menu) opened each window; on close, `useLayoutEffect` resolves and executes focus recovery: focus moves to the highest visible window's container element (`tabIndex={-1}`), or falls back to the originating desktop icon, then the Start button.
- HTML `<button>` elements natively fire `click` on both Enter and Space key; no supplemental global keydown listener is required or present.
- Layering hierarchy and compositor contract:
  - `.shell-workspace`: Established as the desktop viewport canvas container (`position: absolute; inset: 0 0 40px 0; overflow: hidden;`), accounting for the 40px taskbar at the bottom.
  - Desktop Icons Layer (`.shell-desktop-icons`): First child in `.shell-workspace` DOM order (`position: absolute; inset: 0; z-index: 0; pointer-events: auto;`). Renders below the window canvas.
  - Window Manager Layer (`.shell-desktop`, wrapping `.desktop`): Second child in `.shell-workspace` DOM order (`position: absolute; inset: 0; z-index: 1; pointer-events: none;`). In `src/shell/shell.css`, `.shell-workspace .desktop` overrides the baseline `inset: 0 0 40px;` from `src/os/window.css` to `inset: 0;`.
    - **Defect A Prevention:** Because `<DesktopIcons>` precedes `<Desktop>` in DOM order and `.shell-desktop` has `z-index: 1`, windows stack strictly above desktop icons. Windows never suffer visual overlay or pointer interception from desktop icons.
    - **Defect B Prevention:** Resetting `.shell-workspace .desktop` inset to `0` eliminates the double 40px taskbar inset deduction. Usable desktop height is exactly `viewportHeight - 40px`, ending flush at the top edge of the taskbar. Maximized windows (`height = viewportHeight - 40px`) fill the workspace completely without 40px bottom clipping.
    - **Event Dispatch Model:** `pointer-events: none` on `.shell-desktop` and `.desktop` allows pointer interactions on empty desktop space to pass transparently to `.shell-desktop-icons` (enabling single-click selection and double-click launching). Active `.window-shell` instances declare `pointer-events: auto;` with `z-index: 1+`, fully capturing clicks, drag events, and close actions within their boundaries.
  - Taskbar (`.shell-taskbar`): Sibling of `.shell-workspace` (`position: fixed; z-index: 1000; bottom: 0; height: 40px; pointer-events: auto;`).
  - Start Menu (`.start-menu`): Sibling of `.shell-workspace` (`position: fixed; z-index: 1010; bottom: 40px; pointer-events: auto;`).

---

## 5. Styling and Focus Rules

- `src/shell/shell.css` contains structural layout, layering, positioning, and focus indicator rules only.
- No theme colors or window manager overrides.
- Visible `:focus-visible` outlines applied across all interactive controls (Start button, taskbar items, start menu items, desktop icons).

---

## 6. Testing Conventions

- Store isolation in unit tests is achieved via a dedicated helper `resetTestStore()` that calls `useWindowStore.setState({ windows: [], focusedWindowId: null })` and `resetWindowIdSequence()`.
- Pure business logic in `shellLogic.ts` and registry filtering in `appRegistry.ts` are tested without DOM dependencies.
- Component accessibility and ARIA attribute contracts are tested deterministically using `renderToStaticMarkup`.
- All window manager tests and shell tests pass under `npm test`.
