# Windows XP Authentic Audio Manifest & Redistribution Safety Audit

**Date of Manifest:** November 21, 2026  
**Operating System Reference:** Microsoft Windows XP Professional Service Pack 2 / 3 (Build 2600)  
**Reference Video:** [Martin Nobel - Windows XP Login Screen Sounds! (YouTube 1pd3-FVPjUc)](https://www.youtube.com/watch?v=1pd3-FVPjUc)  
**Distribution Safety Classification:** **LOCAL PROPRIETARY ONLY — STRICTLY PROHIBITED FROM PUBLIC REDISTRIBUTION**

---

## 1. Executive Summary & Legal Provenance

This directory (`public/sounds/authentic/`) contains 16 authentic, bit-for-bit uncompressed audio recordings (`.wav`) matching the sound scheme of Microsoft Windows XP Professional.

### 1.1 Exact Download Origin & Retrieval History
- **Source Repository:** Community audio archive repository hosted on GitHub at `https://raw.githubusercontent.com/MCPlayer2015/all-windows-sounds/main/(2001)%20Windows%20XP/`.
- **Retrieval Mechanism:** Downloaded via automated HTTP script during local workstation sound scheme integration.
- **Third-Party Status:** The source repository `MCPlayer2015/all-windows-sounds` is an unofficial community repository and is **NOT** an official Microsoft release, vendor, or authorized licensing channel. Third-party repository copies must never be described or construed as officially licensed Microsoft assets.

### 1.2 Distinction Between Acoustic Authenticity and Legal Redistribution Rights
- **Acoustic Authenticity:** Acoustic verification confirms that all 16 WAV files possess the exact acoustic characteristics (22,050 Hz, 16-bit PCM, identical waveforms and durations) of original Windows XP Professional Build 2600 system audio, directly matching the audio in the reference video.
- **Copyright & Redistribution Rights:** The audio files remain proprietary binary assets copyrighted by **© Microsoft Corporation**. Acoustic fidelity does **NOT** grant any legal authorization, license, or right to redistribute these files publicly on GitHub, GitHub Pages, or any public hosting platform.
- **Strict Prohibition on Additional Downloads:** No additional copyrighted sound files may be downloaded or introduced to this project.

### 1.3 Local-Only Isolation Architecture & Enforcements
To guarantee total legal compliance and prevent accidental public exposure:
1. **Git Working Tree Exclusion:** `public/sounds/authentic/` is declared in `.gitignore` and is permanently ignored by Git. No authentic audio asset may ever be staged, committed, or pushed.
2. **Unconditional Build Purge:** In `vite.config.ts`, the `exclude-proprietary-audio-from-public-build` plugin unconditionally purges `sounds/authentic/` from **ALL** production build outputs (`dist/`, `dist-basepath/`, or custom `--outDir`). It further performs a hardened verification check asserting that zero proprietary WAV files exist in the build output.
3. **Fail-Closed Public Scheme Behavior:**
   - In public builds where authentic WAV files are absent, requests to authentic sound URLs fail safely (HTTP 404 or SPA HTML response).
   - `SoundManager` intercepts 404/non-audio responses, marks the files as unavailable, and **remains completely silent**. It strictly adheres to a fail-closed architecture and **never silently falls back** from authentic sounds to procedural synthesis.
   - The user interface in `SoundPropertiesApp` explicitly marks unavailable authentic files as `(Unavailable in Public Build)` and displays a clear compliance notice.
   - The procedural synthesized sound scheme is explicitly labeled as `Windows XP (Synthesized Approximation)` to eliminate any confusion or misattribution.
   - The `No Sounds` scheme and master volume/mute controls remain fully operational across all environments.

---

## 2. Authentic Windows XP Sound Event Matrix

| System Event Identifier | Authentic Windows XP WAV Filename | System Event / Action Description | Audio Format / Specs | File Size | Duration | Authenticity Status | Public Distribution Safe? |
|---|---|---|---|---|---|---|---|
| `logon` | `Windows XP Logon Sound.wav` | User Profile Selection / Logon Screen Entry | 22,050 Hz, 16-bit Stereo | 190,208 B | 2.16s | **Authentic Windows XP** | **NO (Proprietary)** |
| `logoff` | `Windows XP Logoff Sound.wav` | User Logoff / Return to Welcome Screen | 22,050 Hz, 16-bit Stereo | 179,704 B | 2.04s | **Authentic Windows XP** | **NO (Proprietary)** |
| `startup` | `Windows XP Startup.wav` | Windows Initial System Boot / Startup Chime | 22,050 Hz, 16-bit Stereo | 424,644 B | 4.81s | **Authentic Windows XP** | **NO (Proprietary)** |
| `shutdown` | `Windows XP Shutdown.wav` | Start Menu -> Turn Off Computer / Exit Windows | 22,050 Hz, 16-bit Stereo | 282,608 B | 3.20s | **Authentic Windows XP** | **NO (Proprietary)** |
| `chord` / `error` | `Windows XP Critical Stop.wav` | Critical Error / System Stop Alert Dialog | 22,050 Hz, 16-bit Mono | 39,382 B | 0.89s | **Authentic Windows XP** | **NO (Proprietary)** |
| `exclamation` / `warning` | `Windows XP Exclamation.wav` | Warning Dialog / Exclamation Notification | 22,050 Hz, 16-bit Mono | 42,576 B | 0.96s | **Authentic Windows XP** | **NO (Proprietary)** |
| `error-dialog` | `Windows XP Error.wav` | Non-fatal Program / Application Error | 22,050 Hz, 16-bit Mono | 44,136 B | 1.00s | **Authentic Windows XP** | **NO (Proprietary)** |
| `notify` / `information` | `Windows XP Notify.wav` | System Information / Generic Notification | 22,050 Hz, 16-bit Mono | 48,988 B | 1.11s | **Authentic Windows XP** | **NO (Proprietary)** |
| `balloon` | `Windows XP Balloon.wav` | System Tray Balloon Notification Popup | 22,050 Hz, 16-bit Mono | 6,400 B | 0.14s | **Authentic Windows XP** | **NO (Proprietary)** |
| `ding` / `default-sound` | `Windows XP Ding.wav` | Default Sound / Ding Attention Prompt | 22,050 Hz, 16-bit Mono | 17,132 B | 0.39s | **Authentic Windows XP** | **NO (Proprietary)** |
| `recycle` | `Windows XP Recycle.wav` | Empty Recycle Bin (Paper Crumple) | 22,050 Hz, 16-bit Mono | 22,816 B | 0.52s | **Authentic Windows XP** | **NO (Proprietary)** |
| `menu-command` / `click` | `Windows XP Menu Command.wav` | Menu Item Execution / Click Confirmation | 22,050 Hz, 16-bit Mono | 1,404 B | 0.03s | **Authentic Windows XP** | **NO (Proprietary)** |
| `window-minimize` | `Windows XP Minimize.wav` | Window Minimize to Taskbar | 22,050 Hz, 16-bit Mono | 22,580 B | 0.51s | **Authentic Windows XP** | **NO (Proprietary)** |
| `window-restore` | `Windows XP Restore.wav` | Window Restore Down / Maximize | 22,050 Hz, 16-bit Mono | 19,458 B | 0.44s | **Authentic Windows XP** | **NO (Proprietary)** |
| `menu-navigate` | `Windows XP Start.wav` | Start Navigation / Hyperlink Click | 22,050 Hz, 16-bit Mono | 2,202 B | 0.05s | **Authentic Windows XP** | **NO (Proprietary)** |
| `beep` / `default-beep` | `Windows XP Default.wav` | Standard Default System Beep | 22,050 Hz, 16-bit Mono | 24,530 B | 0.56s | **Authentic Windows XP** | **NO (Proprietary)** |

---

## 3. Events Without Default Audio in Authentic Windows XP

To preserve 100% authenticity to the Windows XP Professional Luna environment, the following shell events are mapped to `(None)` by default under the `windows-original` scheme:
- **Open Program (`window-open`):** `(None)` (Windows XP did not play audio on window open)
- **Close Program (`window-close`):** `(None)` (Windows XP did not play audio on window close)
- **Menu Popup (`menu-open` / `menu-close`):** `(None)` (Opening the Start Menu was silent)
- **Question (`question`):** `(None)` (No question sound existed in default XP scheme)

---

## 4. Alternative Schemes

1. **Windows XP (Synthesized) (`xp-synthesized`):**
   - Retained for offline, zero-asset, or self-contained deployments.
   - Synthesized in real-time via Web Audio API.
   - Safe for public distribution.
2. **No Sounds (`no-sounds`):**
   - Complete system silence across all shell interactions.
