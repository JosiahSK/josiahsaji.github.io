import type { CSSProperties } from 'react';

export type XpIconId =
  | 'projects'
  | 'resume'
  | 'recruiter-mode'
  | 'about'
  | 'contact'
  | 'terminal'
  | 'github'
  | 'game'
  | 'pinball'
  | 'paint'
  | 'accessories'
  | 'my-documents'
  | 'my-computer'
  | 'system-properties'
  | 'system-info'
  | 'sound-properties'
  | 'speaker'
  | 'volume'
  | 'volume-mute'
  | 'sound-play'
  | 'sound-stop'
  | 'standard-html'
  | 'log-off'
  | 'turn-off'
  | 'recycle-bin'
  | 'internet-explorer'
  | 'ie'
  | 'control-panel'
  | 'help-support'
  | 'help'
  | 'run'
  | 'hard-drive'
  | 'cd-drive'
  | 'floppy-drive'
  | 'shared-folder'
  | 'user-folder'
  | 'my-pictures'
  | 'my-music'
  | 'recent-documents'
  | 'network-places'
  | 'show-desktop'
  | 'media-player'
  | 'cp-appearance'
  | 'cp-network'
  | 'cp-programs'
  | 'cp-sounds'
  | 'cp-performance'
  | 'cp-printers'
  | 'cp-users'
  | 'cp-regional'
  | 'cp-accessibility'
  | 'cp-security'
  | 'services'
  | 'products'
  | 'case-studies'
  | 'image-viewer'
  | 'warning'
  | 'padlock'
  | 'printer'
  | 'email'
  | 'thumbtack'
  | 'pin'
  | 'gear'
  | 'search'
  | 'magnifier'
  | 'star'
  | 'globe'
  | 'check'
  | 'tractor'
  | 'quadruped'
  | 'chip'
  | 'embedded'
  | 'mobile-robot'
  | 'camera';

export interface XpAppIconProps {
  id: string;
  size?: number; // 16, 24, 32, 48
  className?: string;
  style?: CSSProperties;
  fallbackGlyph?: string;
  alt?: string;
}

/**
 * Authentic Windows XP Professional Luna Icons
 * Rendered using precision vector graphics modeled after the original shell iconography.
 * Features upper-left illumination, defined outlines, rich gradients, and soft dimensional shadows.
 */
export function XpAppIcon({
  id,
  size = 32,
  className = '',
  style = {},
  fallbackGlyph,
  alt,
}: XpAppIconProps) {
  const normId = id.toLowerCase().trim();

  const baseSvgProps = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: `xp-icon xp-icon-${normId} ${className}`.trim(),
    style: {
      flexShrink: 0,
      display: 'inline-block',
      verticalAlign: 'middle',
      ...style,
    },
    'aria-hidden': alt ? undefined : true,
    'aria-label': alt,
    role: alt ? 'img' : undefined,
  };

  switch (normId) {
    case 'projects':
      // Classic XP Projects / Documents Folder with blueprint sheet
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-proj-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7bc28" />
              <stop offset="100%" stopColor="#c98205" />
            </linearGradient>
            <linearGradient id="xp-proj-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe67a" />
              <stop offset="30%" stopColor="#f5c227" />
              <stop offset="100%" stopColor="#d48a04" />
            </linearGradient>
            <linearGradient id="xp-sheet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e3ecf7" />
            </linearGradient>
          </defs>
          {/* Shadow */}
          <path d="M3 28 C 3 28, 14 30, 29 27 C 30 25, 29 24, 27 24 L 5 24 Z" fill="rgba(0,0,0,0.25)" />
          {/* Back folder tab */}
          <path d="M4 8 L 12 8 L 15 11 L 28 11 C 29 11, 29.5 11.5, 29.5 12.5 L 29.5 24 L 4 24 Z" fill="url(#xp-proj-back)" stroke="#9c6402" strokeWidth="0.75" />
          {/* Blueprint document inside */}
          <rect x="8" y="5" width="16" height="18" rx="1" fill="url(#xp-sheet)" stroke="#2b5e9e" strokeWidth="0.75" />
          <path d="M10 8 L 22 8 M10 11 L 18 11 M10 14 L 22 14 M10 17 L 16 17" stroke="#3d7cc9" strokeWidth="0.75" strokeLinecap="round" />
          <rect x="18" y="15" width="4" height="4" fill="#a4c4f0" stroke="#2b5e9e" strokeWidth="0.5" />
          {/* Front folder flap */}
          <path d="M2 13 C 2 12.5, 2.5 12, 3.5 12 L 13 12 L 15.5 14 L 29 14 C 29.8 14, 30.5 14.5, 30.5 15.5 L 28 27 C 28 27.5, 27.5 28, 26.5 28 L 3.5 28 C 2.5 28, 2 27.5, 2 26.5 Z" fill="url(#xp-front)" stroke="#8f5700" strokeWidth="0.75" />
          {/* Top highlight line */}
          <path d="M3.5 13 L 13 13 L 15.5 15 L 29 15" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" />
        </svg>
      );

    case 'recruiter-mode':
    case 'resume':
      // Classic XP WordPad / Document with folded corner and ruled lines
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-doc-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e8eef5" />
            </linearGradient>
            <linearGradient id="xp-doc-fold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#b8cde3" />
            </linearGradient>
            <linearGradient id="xp-pen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffcc00" />
              <stop offset="100%" stopColor="#cc9900" />
            </linearGradient>
          </defs>
          {/* Shadow */}
          <path d="M6 6 L 22 6 L 27 11 L 27 28 C 27 29, 26 30, 25 30 L 7 30 C 6 30, 5 29, 5 28 L 5 7 Z" fill="rgba(0,0,0,0.22)" transform="translate(1, 1)" />
          {/* Page Body */}
          <path d="M6 4 L 21 4 L 27 10 L 27 27 C 27 28, 26 28.5, 25 28.5 L 7 28.5 C 6 28.5, 5 28, 5 27 L 5 5 C 5 4.5, 5.5 4, 6 4 Z" fill="url(#xp-doc-bg)" stroke="#667788" strokeWidth="0.75" />
          {/* Folded corner */}
          <path d="M21 4 L 21 10 L 27 10 Z" fill="url(#xp-doc-fold)" stroke="#667788" strokeWidth="0.75" />
          {/* Document Content Lines */}
          <rect x="8" y="7" width="9" height="2" fill="#2b5e9e" rx="0.5" />
          <line x1="8" y1="13" x2="23" y2="13" stroke="#8899aa" strokeWidth="1" strokeLinecap="round" />
          <line x1="8" y1="16" x2="23" y2="16" stroke="#8899aa" strokeWidth="1" strokeLinecap="round" />
          <line x1="8" y1="19" x2="23" y2="19" stroke="#8899aa" strokeWidth="1" strokeLinecap="round" />
          <line x1="8" y1="22" x2="19" y2="22" stroke="#8899aa" strokeWidth="1" strokeLinecap="round" />
          <line x1="8" y1="25" x2="15" y2="25" stroke="#8899aa" strokeWidth="1" strokeLinecap="round" />
          {/* Blue WordPad ribbon stamp on bottom-right */}
          <circle cx="21" cy="23" r="3" fill="#0055ea" stroke="#003399" strokeWidth="0.5" />
          <path d="M20 25 L 19 28 L 21 27 L 23 28 L 22 25" fill="#0055ea" stroke="#003399" strokeWidth="0.5" />
        </svg>
      );

    case 'about':
    case 'my-computer':
      // Classic XP CRT Monitor with Blue Desktop & Tower
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-crt-bezel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f5f4ef" />
              <stop offset="50%" stopColor="#ded9cb" />
              <stop offset="100%" stopColor="#bcb4a1" />
            </linearGradient>
            <linearGradient id="xp-crt-screen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a4ebb" />
              <stop offset="60%" stopColor="#2264e2" />
              <stop offset="100%" stopColor="#43a047" />
            </linearGradient>
          </defs>
          {/* Monitor Housing */}
          <rect x="2" y="3" width="22" height="18" rx="2.5" fill="url(#xp-crt-bezel)" stroke="#7a7260" strokeWidth="0.75" />
          {/* Inner Screen Bezel */}
          <rect x="4" y="5" width="18" height="13" rx="1.5" fill="#2d2b28" stroke="#1a1815" strokeWidth="0.5" />
          {/* Blue Screen with Bliss Hill */}
          <rect x="5" y="6" width="16" height="11" rx="0.75" fill="url(#xp-crt-screen)" />
          {/* Mini Window on screen */}
          <rect x="6" y="7" width="7" height="5" fill="#ffffff" stroke="#003399" strokeWidth="0.5" />
          <rect x="6" y="7" width="7" height="1.5" fill="#0055ea" />
          {/* Monitor Power LED */}
          <circle cx="21" cy="19.5" r="0.75" fill="#00ff00" />
          {/* Monitor Stand Base */}
          <path d="M9 21 L 17 21 L 19 25 L 7 25 Z" fill="url(#xp-crt-bezel)" stroke="#7a7260" strokeWidth="0.75" />
          {/* Computer Tower on Right */}
          <rect x="23" y="10" width="8" height="16" rx="1" fill="url(#xp-crt-bezel)" stroke="#7a7260" strokeWidth="0.75" />
          <line x1="24.5" y1="13" x2="29.5" y2="13" stroke="#888" strokeWidth="0.75" />
          <line x1="24.5" y1="15" x2="29.5" y2="15" stroke="#888" strokeWidth="0.75" />
          <circle cx="27" cy="22" r="1" fill="#0055ea" />
          <circle cx="27" cy="24" r="0.6" fill="#00ff00" />
        </svg>
      );

    case 'contact':
      // Classic XP Address Book Rolodex Card
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-book-cover" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e469a" />
              <stop offset="100%" stopColor="#316ac5" />
            </linearGradient>
          </defs>
          {/* Binder Back */}
          <rect x="3" y="4" width="26" height="24" rx="2" fill="url(#xp-book-cover)" stroke="#0e2a68" strokeWidth="0.75" />
          {/* Ring Binding on Left */}
          <rect x="3" y="4" width="5" height="24" rx="1" fill="#0d2459" />
          <circle cx="5.5" cy="8" r="1.2" fill="#ffffff" />
          <circle cx="5.5" cy="16" r="1.2" fill="#ffffff" />
          <circle cx="5.5" cy="24" r="1.2" fill="#ffffff" />
          {/* White Card Surface */}
          <rect x="9" y="6" width="18" height="20" rx="1" fill="#ffffff" stroke="#c0c0c0" strokeWidth="0.5" />
          {/* Person Avatar Silhouette on Card */}
          <circle cx="15" cy="12" r="3" fill="#e67e22" stroke="#b35400" strokeWidth="0.5" />
          <path d="M11 19 C 11 16, 19 16, 19 19 Z" fill="#e67e22" stroke="#b35400" strokeWidth="0.5" />
          {/* Index Tabs along right */}
          <rect x="25" y="7" width="3" height="4" rx="0.5" fill="#e74c3c" />
          <rect x="25" y="12" width="3" height="4" rx="0.5" fill="#2ecc71" />
          <rect x="25" y="17" width="3" height="4" rx="0.5" fill="#3498db" />
          {/* Card Lines */}
          <line x1="20" y1="10" x2="24" y2="10" stroke="#999" strokeWidth="0.75" />
          <line x1="20" y1="13" x2="24" y2="13" stroke="#999" strokeWidth="0.75" />
        </svg>
      );

    case 'terminal':
      // Classic XP Command Prompt (cmd.exe)
      return (
        <svg {...baseSvgProps}>
          {/* Window Shell Shadow */}
          <rect x="4" y="5" width="25" height="22" rx="2" fill="rgba(0,0,0,0.2)" />
          {/* Window Outer Bezel */}
          <rect x="3" y="4" width="26" height="23" rx="2" fill="#ece9d8" stroke="#716f64" strokeWidth="0.75" />
          {/* Blue Titlebar */}
          <path d="M3.5 6 C 3.5 4.8, 4.5 4.5, 5.5 4.5 L 26.5 4.5 C 27.5 4.5, 28.5 4.8, 28.5 6 L 28.5 9 L 3.5 9 Z" fill="#0055ea" />
          <rect x="26" y="5.5" width="2" height="2" fill="#e74c3c" />
          {/* Black Console Screen */}
          <rect x="5" y="10" width="22" height="15" fill="#0c0c0c" stroke="#333333" strokeWidth="0.5" />
          {/* C:\_ Prompt */}
          <text x="7" y="16" fontFamily="Lucida Console, Courier, monospace" fontSize="5" fontWeight="bold" fill="#ffffff">
            C:\&gt;
          </text>
          {/* Blinking cursor */}
          <rect x="18" y="12" width="3" height="4" fill="#ffffff" />
        </svg>
      );

    case 'github':
      // Classic XP Source Repository / Code Disk Folder
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-git-folder" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe67a" />
              <stop offset="100%" stopColor="#d48a04" />
            </linearGradient>
            <linearGradient id="xp-cd-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e8f0fe" />
              <stop offset="50%" stopColor="#d0e2ff" />
              <stop offset="100%" stopColor="#b4cfff" />
            </linearGradient>
          </defs>
          {/* Folder Back */}
          <path d="M4 8 L 12 8 L 15 11 L 28 11 C 29 11, 29.5 11.5, 29.5 12.5 L 29.5 24 L 4 24 Z" fill="#c98205" stroke="#9c6402" strokeWidth="0.75" />
          {/* Silver Optical Disk Protruding */}
          <circle cx="16" cy="13" r="8" fill="url(#xp-cd-grad)" stroke="#7a9cc6" strokeWidth="0.75" />
          <circle cx="16" cy="13" r="3" fill="#ece9d8" stroke="#7a9cc6" strokeWidth="0.75" />
          <circle cx="16" cy="13" r="1.2" fill="#ffffff" />
          {/* Code symbol on disk */}
          <path d="M12 13 L 14 11 M12 13 L 14 15 M20 13 L 18 11 M20 13 L 18 15" stroke="#0055ea" strokeWidth="1" strokeLinecap="round" />
          {/* Front Folder Flap */}
          <path d="M2 14 C 2 13.5, 2.5 13, 3.5 13 L 13 13 L 15.5 15 L 29 15 C 29.8 15, 30.5 15.5, 30.5 16.5 L 28 27 C 28 27.5, 27.5 28, 26.5 28 L 3.5 28 C 2.5 28, 2 27.5, 2 26.5 Z" fill="url(#xp-git-folder)" stroke="#8f5700" strokeWidth="0.75" />
          <path d="M3.5 14 L 13 14 L 15.5 16 L 29 16" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" />
        </svg>
      );

    case 'game':
      // Classic XP Game Controller
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-pad-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a4d52" />
              <stop offset="40%" stopColor="#2e3136" />
              <stop offset="100%" stopColor="#1b1d20" />
            </linearGradient>
          </defs>
          {/* Shadow */}
          <ellipse cx="16" cy="27" rx="12" ry="3" fill="rgba(0,0,0,0.3)" />
          {/* Ergonomic Gamepad Body */}
          <path
            d="M8 9 C 12 8, 20 8, 24 9 C 27 10, 30 14, 29 22 C 28.5 25, 25 26, 23 23 C 21 20, 19 20, 16 20 C 13 20, 11 20, 9 23 C 7 26, 3.5 25, 3 22 C 2 14, 5 10, 8 9 Z"
            fill="url(#xp-pad-body)"
            stroke="#111111"
            strokeWidth="0.75"
          />
          {/* Upper highlight */}
          <path d="M9 10 C 13 9.5, 19 9.5, 23 10" stroke="rgba(255,255,255,0.4)" strokeWidth="0.75" />
          {/* Directional Pad on Left */}
          <path d="M8 12 L 10 12 L 10 14 L 12 14 L 12 16 L 10 16 L 10 18 L 8 18 L 8 16 L 6 16 L 6 14 L 8 14 Z" fill="#111111" stroke="#555" strokeWidth="0.5" />
          {/* 4 Colored Action Buttons on Right */}
          <circle cx="23" cy="12" r="1.4" fill="#e74c3c" stroke="#900" strokeWidth="0.3" /> {/* Red */}
          <circle cx="25" cy="14.5" r="1.4" fill="#3498db" stroke="#0055ea" strokeWidth="0.3" /> {/* Blue */}
          <circle cx="21" cy="14.5" r="1.4" fill="#2ecc71" stroke="#080" strokeWidth="0.3" /> {/* Green */}
          <circle cx="23" cy="17" r="1.4" fill="#f1c40f" stroke="#b7950b" strokeWidth="0.3" /> {/* Yellow */}
          {/* Thumbstick in Center */}
          <circle cx="16" cy="15" r="2.2" fill="#222" stroke="#444" strokeWidth="0.5" />
        </svg>
      );

    case 'pinball':
      // Classic Windows XP Space Cadet Pinball Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-pinball-cabinet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="xp-pinball-ball" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          {/* Tilted arcade playfield frame */}
          <rect
            x="4"
            y="2.5"
            width="24"
            height="27"
            rx="4"
            fill="url(#xp-pinball-cabinet)"
            stroke="#60a5fa"
            strokeWidth="1.2"
          />
          {/* Neon inner rail */}
          <rect
            x="6.5"
            y="5"
            width="19"
            height="22"
            rx="2.5"
            fill="#091436"
            stroke="#38bdf8"
            strokeWidth="0.75"
          />
          {/* Pop bumpers */}
          <circle cx="12" cy="10" r="2.4" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.7" />
          <circle cx="20" cy="10" r="2.4" fill="#ef4444" stroke="#fecaca" strokeWidth="0.7" />
          <circle cx="16" cy="15" r="2.7" fill="#3b82f6" stroke="#bae6fd" strokeWidth="0.8" />
          {/* Steel pinball */}
          <circle cx="18.5" cy="20" r="2.3" fill="url(#xp-pinball-ball)" stroke="#e2e8f0" strokeWidth="0.5" />
          {/* Left & Right Flippers */}
          <line x1="9" y1="22.5" x2="14" y2="24.5" stroke="#f87171" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="23" y1="22.5" x2="18" y2="24.5" stroke="#f87171" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'paint':
      // Original MS Paint Palette and Dual Paintbrushes
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-palette-wood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5dfb8" />
              <stop offset="50%" stopColor="#e4be87" />
              <stop offset="100%" stopColor="#bd9055" />
            </linearGradient>
            <linearGradient id="xp-brush-ferrule" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#c0c0c0" />
              <stop offset="100%" stopColor="#808080" />
            </linearGradient>
          </defs>
          {/* Primary Paintbrush Handle Crossing Behind */}
          <path d="M25 4 L 28 7 L 16 19 L 14 17 Z" fill="#8b4513" stroke="#5c2d0c" strokeWidth="0.5" />
          <path d="M16 19 L 14 17 L 12 20 L 14 21 Z" fill="url(#xp-brush-ferrule)" stroke="#666" strokeWidth="0.5" />
          <path d="M12 20 L 14 21 L 10 24 C 9 24, 9 23, 10 22 Z" fill="#1a1a1a" />
          {/* Artist Palette */}
          <path
            d="M6 9 C 9 3, 23 3, 26 8 C 29 13, 28 21, 23 25 C 19 28, 14 27, 11 25 C 9 23.5, 7 24, 5 22 C 3 19, 3 13, 6 9 Z"
            fill="url(#xp-palette-wood)"
            stroke="#805520"
            strokeWidth="0.75"
          />
          {/* Palette Thumb Hole */}
          <ellipse cx="9" cy="19" rx="2.5" ry="3.5" fill="#ece9d8" stroke="#805520" strokeWidth="0.75" />
          {/* Paint Blobs */}
          <circle cx="10" cy="9" r="2.2" fill="#e74c3c" stroke="#900" strokeWidth="0.4" /> {/* Red */}
          <circle cx="16" cy="6" r="2.2" fill="#0055ea" stroke="#003399" strokeWidth="0.4" /> {/* Blue */}
          <circle cx="22" cy="9" r="2.2" fill="#f1c40f" stroke="#b7950b" strokeWidth="0.4" /> {/* Yellow */}
          <circle cx="24" cy="15" r="2.2" fill="#2ecc71" stroke="#1e8449" strokeWidth="0.4" /> {/* Green */}
          <circle cx="21" cy="21" r="2.0" fill="#9b59b6" stroke="#6c3483" strokeWidth="0.4" /> {/* Purple */}
          {/* Second Foreground Brush Dipped in Blue */}
          <path d="M4 27 L 7 24 L 20 11 L 22 13 Z" fill="#a0522d" stroke="#5c2d0c" strokeWidth="0.5" />
          <path d="M4 27 L 7 24 L 3 28 Z" fill="#0055ea" stroke="#003399" strokeWidth="0.5" />
        </svg>
      );

    case 'accessories':
      // Classic XP Closed Yellow Folder
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-folder-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe67a" />
              <stop offset="40%" stopColor="#f5c227" />
              <stop offset="100%" stopColor="#d48a04" />
            </linearGradient>
          </defs>
          {/* Back tab */}
          <path d="M4 7 L 12 7 L 15 10 L 28 10 C 29 10, 29.5 10.5, 29.5 11.5 L 29.5 23 L 4 23 Z" fill="#c98205" stroke="#9c6402" strokeWidth="0.75" />
          {/* Front folder body */}
          <path d="M2 11 C 2 10.5, 2.5 10, 3.5 10 L 13 10 L 15.5 12 L 29 12 C 29.8 12, 30.5 12.5, 30.5 13.5 L 28 26 C 28 26.5, 27.5 27, 26.5 27 L 3.5 27 C 2.5 27, 2 26.5, 2 25.5 Z" fill="url(#xp-folder-grad)" stroke="#8f5700" strokeWidth="0.75" />
          <path d="M3.5 11 L 13 11 L 15.5 13 L 29 13" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" />
        </svg>
      );

    case 'my-documents':
      // Classic XP My Documents Folder with Paper Inside
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-mydoc-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe67a" />
              <stop offset="100%" stopColor="#d48a04" />
            </linearGradient>
          </defs>
          <path d="M4 7 L 12 7 L 15 10 L 28 10 C 29 10, 29.5 10.5, 29.5 11.5 L 29.5 23 L 4 23 Z" fill="#c98205" stroke="#9c6402" strokeWidth="0.75" />
          {/* White Paper Sheet with text lines */}
          <rect x="7" y="5" width="14" height="16" rx="1" fill="#ffffff" stroke="#667788" strokeWidth="0.6" />
          <line x1="9" y1="8" x2="18" y2="8" stroke="#3d7cc9" strokeWidth="0.8" />
          <line x1="9" y1="11" x2="16" y2="11" stroke="#8899aa" strokeWidth="0.7" />
          <line x1="9" y1="14" x2="18" y2="14" stroke="#8899aa" strokeWidth="0.7" />
          <path d="M2 12 C 2 11.5, 2.5 11, 3.5 11 L 13 11 L 15.5 13 L 29 13 C 29.8 13, 30.5 13.5, 30.5 14.5 L 28 26 C 28 26.5, 27.5 27, 26.5 27 L 3.5 27 C 2.5 27, 2 26.5, 2 25.5 Z" fill="url(#xp-mydoc-grad)" stroke="#8f5700" strokeWidth="0.75" />
          <path d="M3.5 12 L 13 12 L 15.5 14 L 29 14" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" />
        </svg>
      );

    case 'system-info':
    case 'system-properties':
      // System Properties: Monitor with Gear
      return (
        <svg {...baseSvgProps}>
          {/* Monitor */}
          <rect x="3" y="4" width="20" height="16" rx="2" fill="#ded9cb" stroke="#716f64" strokeWidth="0.75" />
          <rect x="5" y="6" width="16" height="11" fill="#0055ea" />
          <path d="M9 20 L 17 20 L 19 23 L 7 23 Z" fill="#bcb4a1" stroke="#716f64" strokeWidth="0.75" />
          {/* Gold / Steel Gear in foreground */}
          <circle cx="23" cy="21" r="6" fill="#e6a800" stroke="#8f5700" strokeWidth="0.75" />
          <circle cx="23" cy="21" r="2.5" fill="#ffffff" stroke="#8f5700" strokeWidth="0.75" />
        </svg>
      );

    case 'standard-html':
      // Classic Internet Explorer Globe with Golden Orbit
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-globe-blue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3878dd" />
              <stop offset="100%" stopColor="#0b3894" />
            </linearGradient>
            <linearGradient id="xp-orbit-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff080" />
              <stop offset="50%" stopColor="#f5b000" />
              <stop offset="100%" stopColor="#b36200" />
            </linearGradient>
          </defs>
          {/* Blue Globe */}
          <circle cx="16" cy="16" r="11" fill="url(#xp-globe-blue)" stroke="#0e2a68" strokeWidth="0.75" />
          {/* Continents in Green */}
          <path d="M12 9 C 14 7, 18 8, 20 11 C 21 14, 19 16, 17 17 C 14 18, 11 15, 12 12 Z" fill="#43a047" opacity="0.9" />
          <path d="M9 16 C 11 15, 14 19, 13 22 C 10 23, 8 20, 9 16 Z" fill="#43a047" opacity="0.9" />
          <path d="M22 17 C 24 16, 26 19, 24 22 C 22 23, 21 19, 22 17 Z" fill="#43a047" opacity="0.9" />
          {/* Golden Orbital Ring */}
          <ellipse cx="16" cy="16" rx="14" ry="5" fill="none" stroke="url(#xp-orbit-gold)" strokeWidth="2" transform="rotate(-25 16 16)" />
        </svg>
      );

    case 'log-off':
      // Classic XP Log Off Golden Key
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-key-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff3a8" />
              <stop offset="40%" stopColor="#f1c40f" />
              <stop offset="100%" stopColor="#b7950b" />
            </linearGradient>
          </defs>
          <path
            d="M12 7 C 8 7, 5 10, 5 14 C 5 17, 7 20, 10 21 L 10 26 L 14 26 L 14 23 L 17 23 L 17 20 L 14 20 C 17 19, 19 17, 19 14 C 19 10, 16 7, 12 7 Z"
            fill="url(#xp-key-gold)"
            stroke="#7d6608"
            strokeWidth="0.75"
            transform="rotate(45 14 16)"
          />
          <circle cx="11" cy="11" r="2.2" fill="#ffffff" stroke="#7d6608" strokeWidth="0.5" />
        </svg>
      );

    case 'turn-off':
      // Classic XP Turn Off Red Button
      return (
        <svg {...baseSvgProps}>
          <defs>
            <radialGradient id="xp-power-red" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#ff6b6b" />
              <stop offset="60%" stopColor="#e74c3c" />
              <stop offset="100%" stopColor="#961b0e" />
            </radialGradient>
          </defs>
          {/* Metallic outer bezel */}
          <circle cx="16" cy="16" r="13" fill="#dcd8cb" stroke="#716f64" strokeWidth="0.75" />
          {/* Red round button */}
          <circle cx="16" cy="16" r="11" fill="url(#xp-power-red)" stroke="#630c04" strokeWidth="0.75" />
          {/* White Power Symbol */}
          <path d="M12 11 A 6 6 0 1 0 20 11" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="7" x2="16" y2="14" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'recycle-bin':
      // Classic XP Recycle Bin
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-bin-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#85a3c2" />
              <stop offset="50%" stopColor="#c2d6eb" />
              <stop offset="100%" stopColor="#6082a6" />
            </linearGradient>
          </defs>
          {/* Bin Basket */}
          <path d="M7 10 L 10 26 C 10 27, 11 28, 12 28 L 20 28 C 21 28, 22 27, 22 26 L 25 10 Z" fill="url(#xp-bin-metal)" stroke="#39587a" strokeWidth="0.75" />
          {/* Rim Top */}
          <ellipse cx="16" cy="10" rx="9" ry="2.5" fill="#d8e5f2" stroke="#39587a" strokeWidth="0.75" />
          {/* Green Recycle Arrows */}
          <circle cx="16" cy="18" r="4.5" fill="none" stroke="#27ae60" strokeWidth="1.2" strokeDasharray="6 3" />
        </svg>
      );

    case 'warning':
      // Classic Windows XP Yellow Alert Triangle
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-warn-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff275" />
              <stop offset="60%" stopColor="#f5bb00" />
              <stop offset="100%" stopColor="#d98200" />
            </linearGradient>
          </defs>
          {/* Shadow */}
          <path d="M16 4 L30 28 L2 28 Z" fill="rgba(0,0,0,0.25)" transform="translate(1, 1)" />
          {/* Triangle Body */}
          <path d="M16 3 L30 27 C 30.5 28, 30 28.5, 29 28.5 L 3 28.5 C 2 28.5, 1.5 28, 2 27 L 16 3 Z" fill="url(#xp-warn-grad)" stroke="#9e5b00" strokeWidth="1" strokeLinejoin="round" />
          {/* Inner Highlight */}
          <path d="M16 6 L27.5 26.5 L4.5 26.5 Z" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" strokeLinejoin="round" />
          {/* Exclamation Bar */}
          <path d="M14.7 11 L17.3 11 L16.8 19 L15.2 19 Z" fill="#000000" />
          {/* Exclamation Dot */}
          <circle cx="16" cy="23" r="1.3" fill="#000000" />
        </svg>
      );

    case 'padlock':
      // Classic Windows XP Security Padlock
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-shackle" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dcdcdc" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#7a7a7a" />
            </linearGradient>
            <linearGradient id="xp-lock-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffd700" />
              <stop offset="40%" stopColor="#f1b500" />
              <stop offset="100%" stopColor="#a76800" />
            </linearGradient>
          </defs>
          {/* Shackle */}
          <path d="M10 14 L 10 9 C 10 5.5, 12.5 3, 16 3 C 19.5 3, 22 5.5, 22 9 L 22 14" fill="none" stroke="url(#xp-shackle)" strokeWidth="3" strokeLinecap="round" />
          <path d="M10 14 L 10 9 C 10 5.5, 12.5 3, 16 3 C 19.5 3, 22 5.5, 22 9 L 22 14" fill="none" stroke="#555555" strokeWidth="0.75" />
          {/* Lock Body */}
          <rect x="7" y="13" width="18" height="15" rx="2" fill="url(#xp-lock-body)" stroke="#7c4800" strokeWidth="0.75" />
          {/* Top Bevel Highlight */}
          <line x1="8" y1="14" x2="24" y2="14" stroke="rgba(255,255,255,0.7)" strokeWidth="0.75" />
          {/* Keyhole */}
          <circle cx="16" cy="19" r="2" fill="#3a2000" />
          <polygon points="15,19 17,19 17.5,24 14.5,24" fill="#3a2000" />
        </svg>
      );

    case 'printer':
      // Classic Windows XP Desktop Printer
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-print-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f3f1e9" />
              <stop offset="100%" stopColor="#cfcbbd" />
            </linearGradient>
          </defs>
          {/* Paper sheet at top */}
          <rect x="9" y="3" width="14" height="10" rx="1" fill="#ffffff" stroke="#716f64" strokeWidth="0.75" />
          <line x1="11" y1="6" x2="21" y2="6" stroke="#999999" strokeWidth="0.75" />
          <line x1="11" y1="8" x2="19" y2="8" stroke="#999999" strokeWidth="0.75" />
          {/* Printer main body */}
          <rect x="4" y="11" width="24" height="12" rx="2" fill="url(#xp-print-body)" stroke="#716f64" strokeWidth="0.75" />
          {/* Front Output slot */}
          <rect x="8" y="17" width="16" height="4" fill="#444444" stroke="#222222" strokeWidth="0.5" />
          {/* Output paper sheet */}
          <rect x="9" y="18" width="14" height="9" rx="1" fill="#ffffff" stroke="#716f64" strokeWidth="0.75" />
          <line x1="11" y1="21" x2="21" y2="21" stroke="#316ac5" strokeWidth="0.75" />
          <line x1="11" y1="23" x2="18" y2="23" stroke="#316ac5" strokeWidth="0.75" />
          {/* Power LED */}
          <circle cx="24" cy="14" r="1" fill="#2ecc71" />
        </svg>
      );

    case 'email':
      // Classic Windows XP Outlook Envelope
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-env-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e8eaed" />
            </linearGradient>
          </defs>
          {/* Envelope Body */}
          <rect x="3" y="7" width="26" height="18" rx="1.5" fill="url(#xp-env-body)" stroke="#716f64" strokeWidth="0.75" />
          {/* Flap fold lines */}
          <polyline points="3,8 16,18 29,8" stroke="#316ac5" strokeWidth="1" fill="none" />
          <line x1="3" y1="25" x2="12" y2="15" stroke="#999999" strokeWidth="0.75" />
          <line x1="29" y1="25" x2="20" y2="15" stroke="#999999" strokeWidth="0.75" />
          {/* Stamp */}
          <rect x="22" y="9" width="4" height="5" fill="#e74c3c" stroke="#c0392b" strokeWidth="0.5" />
        </svg>
      );

    case 'thumbtack':
    case 'pin':
      // Classic Windows XP Red Pushpin
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-pin-head" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff5252" />
              <stop offset="50%" stopColor="#d32f2f" />
              <stop offset="100%" stopColor="#8b0000" />
            </linearGradient>
          </defs>
          {/* Needle shadow */}
          <line x1="16" y1="16" x2="7" y2="27" stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" />
          {/* Needle */}
          <line x1="16" y1="16" x2="6" y2="28" stroke="#aaaaaa" strokeWidth="1.5" strokeLinecap="round" />
          {/* Red Pin Cap */}
          <ellipse cx="18" cy="8" rx="8" ry="4" fill="url(#xp-pin-head)" stroke="#5f0000" strokeWidth="0.75" />
          {/* Red Pin Barrel */}
          <path d="M13 9 L 14 17 L 20 17 L 21 9 Z" fill="url(#xp-pin-head)" stroke="#5f0000" strokeWidth="0.75" />
          {/* Collar ring */}
          <ellipse cx="17" cy="17" rx="3.5" ry="1.5" fill="#ff7979" stroke="#5f0000" strokeWidth="0.5" />
          {/* Specular highlight */}
          <ellipse cx="16" cy="7" rx="4" ry="1.5" fill="rgba(255,255,255,0.7)" />
        </svg>
      );

    case 'gear':
      // Classic Windows XP Metallic Gear
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-gear-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f0f0f0" />
              <stop offset="50%" stopColor="#b8b8b8" />
              <stop offset="100%" stopColor="#6e6e6e" />
            </linearGradient>
          </defs>
          {/* 6 Gear Teeth */}
          <rect x="13" y="3" width="6" height="26" rx="1" fill="url(#xp-gear-metal)" stroke="#444444" strokeWidth="0.75" />
          <rect x="13" y="3" width="6" height="26" rx="1" fill="url(#xp-gear-metal)" stroke="#444444" strokeWidth="0.75" transform="rotate(60 16 16)" />
          <rect x="13" y="3" width="6" height="26" rx="1" fill="url(#xp-gear-metal)" stroke="#444444" strokeWidth="0.75" transform="rotate(120 16 16)" />
          {/* Center Hub */}
          <circle cx="16" cy="16" r="8" fill="url(#xp-gear-metal)" stroke="#444444" strokeWidth="0.75" />
          {/* Center Hole */}
          <circle cx="16" cy="16" r="3.5" fill="#3a3a3a" stroke="#222222" strokeWidth="0.75" />
        </svg>
      );

    case 'search':
    case 'magnifier':
      // Classic Windows XP Magnifier
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-glass-lens" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d9f0ff" />
              <stop offset="70%" stopColor="#8cc8ff" />
              <stop offset="100%" stopColor="#4395e8" />
            </linearGradient>
          </defs>
          {/* Handle */}
          <line x1="19" y1="19" x2="28" y2="28" stroke="#333333" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="19" y1="19" x2="28" y2="28" stroke="#777777" strokeWidth="2" strokeLinecap="round" />
          {/* Lens Outer Rim */}
          <circle cx="13" cy="13" r="9" fill="none" stroke="#2c3e50" strokeWidth="2" />
          {/* Lens Glass */}
          <circle cx="13" cy="13" r="7.5" fill="url(#xp-glass-lens)" opacity="0.85" />
          {/* Specular curved arc */}
          <path d="M8 10 A 5 5 0 0 1 15 7" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'star':
      // Classic Gold Five-Point Star
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-star-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffeb3b" />
              <stop offset="100%" stopColor="#f57f17" />
            </linearGradient>
          </defs>
          <polygon
            points="16,3 19.8,11.5 29,12.5 22,18.8 24,28 16,23.2 8,28 10,18.8 3,12.5 12.2,11.5"
            fill="url(#xp-star-gold)"
            stroke="#b26a00"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'globe':
      // Classic Windows XP Blue Earth Globe
      return (
        <svg {...baseSvgProps}>
          <defs>
            <radialGradient id="xp-globe-sphere" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#60afff" />
              <stop offset="70%" stopColor="#1e6ec8" />
              <stop offset="100%" stopColor="#0d4182" />
            </radialGradient>
          </defs>
          {/* Ocean Sphere */}
          <circle cx="16" cy="16" r="12" fill="url(#xp-globe-sphere)" stroke="#092f61" strokeWidth="0.75" />
          {/* Latitude Lines */}
          <ellipse cx="16" cy="16" rx="11" ry="5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.75" />
          <line x1="4" y1="16" x2="28" y2="16" stroke="rgba(255,255,255,0.6)" strokeWidth="0.75" />
          {/* Longitude Line */}
          <ellipse cx="16" cy="16" rx="5" ry="11" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.75" />
        </svg>
      );

    case 'check':
      // Green Circle Checkmark
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-check-green" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5cd85a" />
              <stop offset="100%" stopColor="#288926" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="12" fill="url(#xp-check-green)" stroke="#1a5a19" strokeWidth="0.75" />
          <polyline points="10,16 14,20 22,11" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'tractor':
      // Agricultural Tractor Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-tractor-green" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4caf50" />
              <stop offset="100%" stopColor="#2e7d32" />
            </linearGradient>
          </defs>
          {/* Cab */}
          <rect x="7" y="8" width="8" height="9" fill="#e8f5e9" stroke="#1b5e20" strokeWidth="0.75" />
          {/* Hood */}
          <path d="M15 11 L 24 11 C 25 11, 26 12, 26 13 L 26 18 L 15 18 Z" fill="url(#xp-tractor-green)" stroke="#1b5e20" strokeWidth="0.75" />
          {/* Exhaust pipe */}
          <line x1="22" y1="6" x2="22" y2="11" stroke="#333333" strokeWidth="1.5" />
          {/* Big Rear Wheel */}
          <circle cx="11" cy="20" r="6" fill="#37474f" stroke="#212121" strokeWidth="1" />
          <circle cx="11" cy="20" r="2.5" fill="#fbc02d" stroke="#f57f17" strokeWidth="0.5" />
          {/* Small Front Wheel */}
          <circle cx="23" cy="21" r="3.5" fill="#37474f" stroke="#212121" strokeWidth="0.75" />
          <circle cx="23" cy="21" r="1.5" fill="#fbc02d" stroke="#f57f17" strokeWidth="0.5" />
        </svg>
      );

    case 'quadruped':
      // 12-DOF Quadruped Legged Robot Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-quad-chassis" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#455a64" />
              <stop offset="100%" stopColor="#263238" />
            </linearGradient>
          </defs>
          {/* Robot Body Chassis */}
          <rect x="8" y="11" width="16" height="7" rx="2" fill="url(#xp-quad-chassis)" stroke="#1a237e" strokeWidth="0.75" />
          {/* Sensor bar */}
          <rect x="20" y="12" width="3" height="3" fill="#00e5ff" />
          {/* Front Legs */}
          <polyline points="20,17 23,22 25,27" fill="none" stroke="#37474f" strokeWidth="2" strokeLinecap="round" />
          <circle cx="25" cy="27" r="1" fill="#ff5252" />
          <polyline points="18,17 19,21 21,26" fill="none" stroke="#78909c" strokeWidth="1.5" strokeLinecap="round" />
          {/* Rear Legs */}
          <polyline points="12,17 9,22 7,27" fill="none" stroke="#37474f" strokeWidth="2" strokeLinecap="round" />
          <circle cx="7" cy="27" r="1" fill="#ff5252" />
          <polyline points="14,17 13,21 11,26" fill="none" stroke="#78909c" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'chip':
    case 'embedded':
      // Microchip / ESP32 Embedded Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-chip-pack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#37474f" />
              <stop offset="100%" stopColor="#212121" />
            </linearGradient>
          </defs>
          {/* Metallic pins left & right */}
          <path d="M4 10 L 8 10 M4 14 L 8 14 M4 18 L 8 18 M4 22 L 8 22" stroke="#b0bec5" strokeWidth="1.5" />
          <path d="M24 10 L 28 10 M24 14 L 28 14 M24 18 L 28 18 M24 22 L 28 22" stroke="#b0bec5" strokeWidth="1.5" />
          {/* IC Package Body */}
          <rect x="7" y="7" width="18" height="18" rx="2" fill="url(#xp-chip-pack)" stroke="#000000" strokeWidth="0.75" />
          {/* Pin 1 dot */}
          <circle cx="10" cy="10" r="1" fill="#78909c" />
          {/* Text/Label */}
          <rect x="11" y="13" width="10" height="6" fill="#1c252a" />
          <line x1="12" y1="15" x2="19" y2="15" stroke="#00e676" strokeWidth="0.75" />
          <line x1="12" y1="17" x2="17" y2="17" stroke="#00e676" strokeWidth="0.75" />
        </svg>
      );

    case 'mobile-robot':
      // 2WD Differential-Drive Robot Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <radialGradient id="xp-bot-chassis" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#3b7dd8" />
              <stop offset="100%" stopColor="#15428a" />
            </radialGradient>
          </defs>
          {/* Left/Right Wheels */}
          <rect x="4" y="11" width="3" height="10" rx="1" fill="#212121" stroke="#000000" strokeWidth="0.5" />
          <rect x="25" y="11" width="3" height="10" rx="1" fill="#212121" stroke="#000000" strokeWidth="0.5" />
          {/* Circular Chassis */}
          <circle cx="16" cy="16" r="10" fill="url(#xp-bot-chassis)" stroke="#0d2b5c" strokeWidth="0.75" />
          {/* LiDAR Puck on Top */}
          <circle cx="16" cy="14" r="4.5" fill="#263238" stroke="#102027" strokeWidth="0.75" />
          <circle cx="16" cy="14" r="2" fill="#00e5ff" />
          {/* Front Caster */}
          <circle cx="16" cy="23" r="1.5" fill="#cfd8dc" stroke="#455a64" strokeWidth="0.5" />
        </svg>
      );

    case 'camera':
      // Windows XP Digital Camera / Photo Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-cam-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="60%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="xp-cam-lens" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          {/* Top Button / Flash */}
          <rect x="20" y="8" width="6" height="3" rx="1" fill="#64748b" stroke="#334155" strokeWidth="0.5" />
          <rect x="7" y="9" width="4" height="2" rx="0.5" fill="#94a3b8" />
          {/* Main Camera Body */}
          <rect x="3" y="10" width="26" height="17" rx="2.5" fill="url(#xp-cam-body)" stroke="#475569" strokeWidth="0.75" />
          {/* Grip Texture on Right */}
          <rect x="25" y="12" width="2.5" height="13" rx="1" fill="#475569" opacity="0.6" />
          {/* Outer Lens Rim */}
          <circle cx="14" cy="18.5" r="7" fill="#64748b" stroke="#334155" strokeWidth="0.75" />
          <circle cx="14" cy="18.5" r="5.5" fill="url(#xp-cam-lens)" stroke="#1e293b" strokeWidth="0.5" />
          {/* Specular Highlight on Glass */}
          <path d="M12 15 A 3.5 3.5 0 0 1 16 15" stroke="#60a5fa" strokeWidth="1" strokeLinecap="round" fill="none" />
          <circle cx="12" cy="16" r="0.8" fill="#ffffff" />
          {/* Red Self-Timer Indicator */}
          <circle cx="6" cy="14" r="1.2" fill="#ef4444" stroke="#991b1b" strokeWidth="0.4" />
          {/* Optical Viewfinder */}
          <rect x="12" y="11.5" width="4" height="2.5" rx="0.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.5" />
        </svg>
      );

    case 'sound-properties':
    case 'sound':
    case 'speaker':
    case 'volume':
      // Windows XP Classic Speaker & Audio Devices Icon
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-speaker-cone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#cfd8dc" />
              <stop offset="60%" stopColor="#90a4ae" />
              <stop offset="100%" stopColor="#546e7a" />
            </linearGradient>
            <linearGradient id="xp-speaker-box" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5f5f5" />
              <stop offset="100%" stopColor="#b0bec5" />
            </linearGradient>
          </defs>
          {/* Speaker magnet base */}
          <rect x="4" y="10" width="6" height="12" rx="1" fill="url(#xp-speaker-box)" stroke="#455a64" strokeWidth="0.75" />
          {/* Cone */}
          <polygon points="10,10 18,5 18,27 10,22" fill="url(#xp-speaker-cone)" stroke="#37474f" strokeWidth="0.75" />
          {/* Sound waves */}
          <path d="M21 11 C 23.5 13.5, 23.5 18.5, 21 21" stroke="#0288d1" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M25 8 C 29 12, 29 20, 25 24" stroke="#0288d1" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'volume-mute':
      // Windows XP Speaker with Red Mute Cross
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="10" width="6" height="12" rx="1" fill="#b0bec5" stroke="#455a64" strokeWidth="0.75" />
          <polygon points="10,10 18,5 18,27 10,22" fill="#78909c" stroke="#37474f" strokeWidth="0.75" />
          {/* Red Mute X */}
          <path d="M21 11 L 29 19 M 29 11 L 21 19" stroke="#d32f2f" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'sound-play':
      // Classic XP Green Play Triangle Preview Button Icon
      return (
        <svg {...baseSvgProps}>
          <polygon points="8,6 26,16 8,26" fill="#4caf50" stroke="#2e7d32" strokeWidth="1" strokeLinejoin="round" />
          <polygon points="10,9 22,16 10,23" fill="#81c784" opacity="0.6" />
        </svg>
      );

    case 'sound-stop':
      // Classic XP Black Stop Square Icon
      return (
        <svg {...baseSvgProps}>
          <rect x="7" y="7" width="18" height="18" rx="1" fill="#212121" stroke="#000000" strokeWidth="1" />
        </svg>
      );

    case 'internet-explorer':
    case 'ie':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-ie-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#41b8f3" />
              <stop offset="40%" stopColor="#0870d8" />
              <stop offset="100%" stopColor="#023b8f" />
            </linearGradient>
            <linearGradient id="xp-ie-gold" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="27" rx="11" ry="3" fill="rgba(0,0,0,0.2)" />
          <path d="M4 14 C 7 7, 22 2, 28 8" stroke="url(#xp-ie-gold)" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M26 15 C 26 9.5 21.5 5 15.5 5 C 9.5 5 5 9.5 5 16 C 5 22.5 9.5 27 16 27 C 21 27 24.5 24.5 26 21 L 21 20 C 20 22 18 23 16 23 C 12.5 23 10 20 9.8 17 L 26 17 C 26 16.3 26 15.7 26 15 Z M 9.8 13.5 C 10.5 10 13 8 15.5 8 C 18.5 8 20.8 10 21.2 13.5 L 9.8 13.5 Z" fill="url(#xp-ie-blue)" stroke="#012b6b" strokeWidth="0.5" />
          <path d="M28 8 C 30 11, 27 18, 17 23 C 7 28, 2 25, 4 21" stroke="url(#xp-ie-gold)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'control-panel':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-cp-panel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#d0dceb" />
            </linearGradient>
            <linearGradient id="xp-cp-head" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0a4bc6" />
              <stop offset="100%" stopColor="#2c7bee" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="27" rx="12" ry="3" fill="rgba(0,0,0,0.2)" />
          <rect x="4" y="5" width="24" height="21" rx="2" fill="url(#xp-cp-panel)" stroke="#316ac5" strokeWidth="1" />
          <rect x="4" y="5" width="24" height="5" rx="1" fill="url(#xp-cp-head)" />
          <rect x="8" y="13" width="7" height="3" fill="#a4c4f0" stroke="#316ac5" strokeWidth="0.5" />
          <circle cx="12" cy="14.5" r="2" fill="#d97706" />
          <rect x="17" y="13" width="7" height="3" fill="#a4c4f0" stroke="#316ac5" strokeWidth="0.5" />
          <circle cx="19" cy="14.5" r="2" fill="#2563eb" />
          <rect x="8" y="19" width="7" height="3" fill="#a4c4f0" stroke="#316ac5" strokeWidth="0.5" />
          <circle cx="9.5" cy="20.5" r="2" fill="#16a34a" />
          <rect x="17" y="19" width="7" height="3" fill="#a4c4f0" stroke="#316ac5" strokeWidth="0.5" />
          <circle cx="22" cy="20.5" r="2" fill="#dc2626" />
        </svg>
      );

    case 'help-support':
    case 'help':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-help-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#55a5f7" />
              <stop offset="100%" stopColor="#0b52c1" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="27" rx="10" ry="3" fill="rgba(0,0,0,0.2)" />
          <circle cx="16" cy="15" r="12" fill="url(#xp-help-grad)" stroke="#093f9c" strokeWidth="0.75" />
          <circle cx="12" cy="10" r="3" fill="#ffffff" opacity="0.4" />
          <text x="16" y="21" fontSize="16" fontWeight="bold" fontFamily="Tahoma, Arial, sans-serif" fill="#ffffff" textAnchor="middle">?</text>
        </svg>
      );

    case 'run':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-run-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ece9d8" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="27" rx="11" ry="3" fill="rgba(0,0,0,0.2)" />
          <rect x="4" y="6" width="24" height="18" rx="2" fill="url(#xp-run-bg)" stroke="#716f64" strokeWidth="0.75" />
          <rect x="4" y="6" width="24" height="4" fill="#0055ea" />
          <path d="M7 16 L 19 16 M 15 12 L 20 16 L 15 20" stroke="#0055ea" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );

    case 'hard-drive':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-hd-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f3f4f6" />
              <stop offset="60%" stopColor="#d1d5db" />
              <stop offset="100%" stopColor="#9ca3af" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="26" rx="12" ry="3" fill="rgba(0,0,0,0.25)" />
          <path d="M4 11 L 28 11 L 28 21 C 28 22.5 26.5 24 24 24 L 8 24 C 5.5 24 4 22.5 4 21 Z" fill="url(#xp-hd-body)" stroke="#4b5563" strokeWidth="0.75" />
          <rect x="6" y="8" width="20" height="4" rx="1" fill="#e5e7eb" stroke="#6b7280" strokeWidth="0.75" />
          <circle cx="24" cy="18" r="1.5" fill="#22c55e" stroke="#15803d" strokeWidth="0.5" />
          <rect x="8" y="15" width="3" height="3" fill="#ef4444" />
          <rect x="12" y="15" width="3" height="3" fill="#22c55e" />
          <rect x="8" y="19" width="3" height="3" fill="#3b82f6" />
          <rect x="12" y="19" width="3" height="3" fill="#eab308" />
        </svg>
      );

    case 'cd-drive':
      return (
        <svg {...baseSvgProps}>
          <ellipse cx="16" cy="26" rx="12" ry="3" fill="rgba(0,0,0,0.25)" />
          <rect x="4" y="13" width="24" height="10" rx="1" fill="#e5e7eb" stroke="#6b7280" strokeWidth="0.75" />
          <line x1="6" y1="18" x2="26" y2="18" stroke="#9ca3af" strokeWidth="0.75" />
          <rect x="22" y="19.5" width="3" height="1.5" fill="#16a34a" />
          <circle cx="16" cy="11" r="7.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.75" />
          <circle cx="16" cy="11" r="2.5" fill="#f8fafc" stroke="#64748b" strokeWidth="0.5" />
          <path d="M11 7 C 13 5, 17 6, 20 9" stroke="#38bdf8" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M12 15 C 15 17, 19 16, 21 13" stroke="#f472b6" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.8" />
        </svg>
      );

    case 'floppy-drive':
      return (
        <svg {...baseSvgProps}>
          <ellipse cx="16" cy="26" rx="12" ry="3" fill="rgba(0,0,0,0.25)" />
          <rect x="4" y="12" width="24" height="11" rx="1.5" fill="#e5e7eb" stroke="#6b7280" strokeWidth="0.75" />
          <rect x="7" y="15" width="18" height="2" fill="#1e293b" />
          <circle cx="21" cy="20" r="1" fill="#22c55e" />
          <rect x="7" y="19" width="3" height="2" fill="#9ca3af" />
        </svg>
      );

    case 'shared-folder':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="8" width="10" height="4" rx="1" fill="#c98205" />
          <rect x="3" y="11" width="26" height="14" rx="1.5" fill="#f5c227" stroke="#9c6402" strokeWidth="0.75" />
          <path d="M7 25 C 9 22, 13 22, 17 23 L 24 23 C 25 23 26 24 26 25 L 26 27 L 7 27 Z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="0.75" />
        </svg>
      );

    case 'user-folder':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="8" width="10" height="4" rx="1" fill="#c98205" />
          <rect x="3" y="11" width="26" height="14" rx="1.5" fill="#f5c227" stroke="#9c6402" strokeWidth="0.75" />
          <circle cx="21" cy="16" r="3" fill="#2563eb" stroke="#ffffff" strokeWidth="0.75" />
          <path d="M16 23 C 16 20, 18 19, 21 19 C 24 19, 26 20, 26 23 Z" fill="#2563eb" stroke="#ffffff" strokeWidth="0.75" />
        </svg>
      );

    case 'my-pictures':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="8" width="10" height="4" rx="1" fill="#c98205" />
          <rect x="3" y="11" width="26" height="15" rx="1.5" fill="#f5c227" stroke="#9c6402" strokeWidth="0.75" />
          <rect x="13" y="13" width="13" height="10" rx="1" fill="#ffffff" stroke="#2563eb" strokeWidth="0.5" />
          <circle cx="16" cy="16" r="1.5" fill="#f59e0b" />
          <polygon points="14,21 17,17 20,20 23,16 25,21" fill="#16a34a" />
        </svg>
      );

    case 'my-music':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="8" width="10" height="4" rx="1" fill="#c98205" />
          <rect x="3" y="11" width="26" height="15" rx="1.5" fill="#f5c227" stroke="#9c6402" strokeWidth="0.75" />
          <path d="M17 19 L 17 14 L 24 12 L 24 17 M 17 15 L 24 13" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <ellipse cx="15.5" cy="19.5" rx="2" ry="1.5" fill="#0284c7" />
          <ellipse cx="22.5" cy="17.5" rx="2" ry="1.5" fill="#0284c7" />
        </svg>
      );

    case 'recent-documents':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="8" width="10" height="4" rx="1" fill="#c98205" />
          <rect x="3" y="11" width="26" height="15" rx="1.5" fill="#f5c227" stroke="#9c6402" strokeWidth="0.75" />
          <circle cx="21" cy="19" r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="0.75" />
          <path d="M21 16 L 21 19 L 23 20" stroke="#ef4444" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 'network-places':
      return (
        <svg {...baseSvgProps}>
          <rect x="13" y="5" width="14" height="10" rx="1" fill="#dbeafe" stroke="#2563eb" strokeWidth="0.75" />
          <rect x="16" y="15" width="8" height="2" fill="#93c5fd" />
          <rect x="5" y="12" width="14" height="10" rx="1" fill="#ffffff" stroke="#1d4ed8" strokeWidth="0.75" />
          <rect x="8" y="22" width="8" height="2" fill="#cbd5e1" />
          <path d="M12 24 L 12 27 L 20 27 L 20 17" stroke="#f59e0b" strokeWidth="1.25" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'show-desktop':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="6" width="24" height="18" rx="2" fill="#3b82f6" stroke="#1e40af" strokeWidth="0.75" />
          <rect x="6" y="8" width="20" height="12" fill="#93c5fd" />
          <rect x="6" y="20" width="20" height="4" fill="#1e3a8a" />
          <line x1="22" y1="9" x2="25" y2="17" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'media-player':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-wmp-outer" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <linearGradient id="xp-wmp-inner" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="12" fill="url(#xp-wmp-outer)" stroke="#075985" strokeWidth="0.75" />
          <circle cx="16" cy="16" r="7" fill="url(#xp-wmp-inner)" stroke="#9a3412" strokeWidth="0.75" />
          <polygon points="14,13 19,16 14,19" fill="#ffffff" />
        </svg>
      );

    case 'cp-appearance':
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="4" width="18" height="14" rx="1.5" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="0.75" />
          <rect x="6" y="6" width="14" height="10" fill="#93c5fd" />
          <ellipse cx="20" cy="20" rx="9" ry="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.75" />
          <circle cx="16" cy="18" r="1.5" fill="#ef4444" />
          <circle cx="19" cy="16" r="1.5" fill="#3b82f6" />
          <circle cx="22" cy="18" r="1.5" fill="#22c55e" />
          <circle cx="23" cy="21" r="1.5" fill="#a855f7" />
          <line x1="13" y1="26" x2="26" y2="14" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'cp-network':
      return (
        <svg {...baseSvgProps}>
          <circle cx="18" cy="13" r="10" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.75" />
          <ellipse cx="18" cy="13" rx="10" ry="4" fill="none" stroke="#ffffff" strokeWidth="0.75" />
          <ellipse cx="18" cy="13" rx="4" ry="10" fill="none" stroke="#ffffff" strokeWidth="0.75" />
          <rect x="4" y="16" width="12" height="9" rx="1" fill="#f8fafc" stroke="#475569" strokeWidth="0.75" />
          <line x1="10" y1="25" x2="18" y2="25" stroke="#f59e0b" strokeWidth="1.5" />
        </svg>
      );

    case 'cp-programs':
      return (
        <svg {...baseSvgProps}>
          <polygon points="5,8 16,3 26,8 15,13" fill="#cbd5e1" stroke="#475569" strokeWidth="0.75" />
          <polygon points="5,8 15,13 15,25 5,20" fill="#94a3b8" stroke="#475569" strokeWidth="0.75" />
          <polygon points="26,8 15,13 15,25 26,20" fill="#64748b" stroke="#475569" strokeWidth="0.75" />
          <circle cx="21" cy="20" r="7" fill="#e2e8f0" stroke="#0284c7" strokeWidth="0.75" />
          <circle cx="21" cy="20" r="2.5" fill="#ffffff" stroke="#0284c7" strokeWidth="0.5" />
        </svg>
      );

    case 'cp-sounds':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-cps-purple" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
            <linearGradient id="xp-cps-cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <path d="M10 5 L 10 17 C 9 16 7 16 5.5 17 C 3.5 18 3 20 4.5 21.5 C 6 23 8.5 22.5 9.5 21 C 10 20 10 19 10 17 L 10 10 L 17 7 L 17 14 C 16 13 14 13 12.5 14 C 10.5 15 10 17 11.5 18.5 C 13 20 15.5 19.5 16.5 18 C 17 17 17 16 17 14 L 17 5 Z" fill="url(#xp-cps-purple)" stroke="#4c1d95" strokeWidth="0.75" />
          <polygon points="14,14 18,10 24,10 24,24 18,24 14,20" fill="url(#xp-cps-cone)" stroke="#334155" strokeWidth="0.75" />
          <rect x="23" y="12" width="2" height="10" rx="0.5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />
          <circle cx="21" cy="17" r="3" fill="#334155" />
        </svg>
      );

    case 'cp-performance':
      return (
        <svg {...baseSvgProps}>
          <circle cx="16" cy="16" r="10" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="0.75" />
          <path d="M16 6 A 10 10 0 0 1 26 16 L 16 16 Z" fill="#22c55e" stroke="#15803d" strokeWidth="0.75" />
          <path d="M26 16 A 10 10 0 0 1 21 24 L 16 16 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="0.75" />
        </svg>
      );

    case 'cp-printers':
      return (
        <svg {...baseSvgProps}>
          <rect x="6" y="10" width="18" height="10" rx="1.5" fill="#f1f5f9" stroke="#64748b" strokeWidth="0.75" />
          <rect x="9" y="5" width="12" height="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.5" />
          <rect x="8" y="18" width="14" height="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.5" />
          <circle cx="20" cy="13" r="1" fill="#22c55e" />
          <ellipse cx="25" cy="22" rx="4" ry="5" fill="#e2e8f0" stroke="#475569" strokeWidth="0.75" />
          <line x1="25" y1="17" x2="25" y2="21" stroke="#64748b" strokeWidth="0.5" />
        </svg>
      );

    case 'cp-users':
      return (
        <svg {...baseSvgProps}>
          <circle cx="12" cy="11" r="4.5" fill="#f97316" stroke="#c2410c" strokeWidth="0.75" />
          <path d="M5 23 C 5 18 8 16 12 16 C 16 16 19 18 19 23 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="0.75" />
          <circle cx="21" cy="12" r="4.5" fill="#22c55e" stroke="#15803d" strokeWidth="0.75" />
          <path d="M15 24 C 15 19 18 17 21 17 C 25 17 28 19 28 24 Z" fill="#16a34a" stroke="#166534" strokeWidth="0.75" />
        </svg>
      );

    case 'cp-regional':
      return (
        <svg {...baseSvgProps}>
          <rect x="5" y="8" width="16" height="16" rx="1.5" fill="#ffffff" stroke="#475569" strokeWidth="0.75" />
          <rect x="5" y="8" width="16" height="4" fill="#ef4444" />
          <rect x="8" y="14" width="2" height="2" fill="#3b82f6" />
          <rect x="12" y="14" width="2" height="2" fill="#3b82f6" />
          <rect x="16" y="14" width="2" height="2" fill="#3b82f6" />
          <circle cx="21" cy="13" r="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.75" />
          <ellipse cx="21" cy="13" rx="6" ry="2.5" fill="none" stroke="#ffffff" strokeWidth="0.5" />
        </svg>
      );

    case 'cp-accessibility':
      return (
        <svg {...baseSvgProps}>
          <circle cx="16" cy="16" r="11" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
          <circle cx="16" cy="10" r="2" fill="#ffffff" />
          <path d="M16 13 L 16 18 M 12 15 L 20 15 M 13 22 L 16 18 L 19 22" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cp-security':
      return (
        <svg {...baseSvgProps}>
          <defs>
            <linearGradient id="xp-sec-border" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <path d="M16 4 L 26 8 L 26 17 C 26 22 16 27 16 27 C 16 27 6 22 6 17 L 6 8 Z" fill="#ffffff" stroke="url(#xp-sec-border)" strokeWidth="1.5" />
          <path d="M16 5.5 L 8 8.5 L 8 15 L 16 15 Z" fill="#ef4444" />
          <path d="M16 5.5 L 24 8.5 L 24 15 L 16 15 Z" fill="#22c55e" />
          <path d="M8 15 L 16 15 L 16 24 C 12 21 8 18 8 15 Z" fill="#3b82f6" />
          <path d="M16 15 L 24 15 C 24 18 20 21 16 24 Z" fill="#eab308" />
        </svg>
      );

    default:
      // Fallback for custom or company apps (Services, Products, Case Studies, etc.)
      if (normId === 'services') {
        return (
          <svg {...baseSvgProps}>
            <circle cx="16" cy="16" r="10" fill="#ded9cb" stroke="#716f64" strokeWidth="1" />
            <circle cx="16" cy="16" r="4" fill="#0055ea" />
          </svg>
        );
      }
      if (normId === 'products') {
        return (
          <svg {...baseSvgProps}>
            <polygon points="16,4 28,10 16,16 4,10" fill="#e6a800" stroke="#8f5700" strokeWidth="0.75" />
            <polygon points="4,10 16,16 16,28 4,22" fill="#c98205" stroke="#8f5700" strokeWidth="0.75" />
            <polygon points="28,10 16,16 16,28 28,22" fill="#ffd440" stroke="#8f5700" strokeWidth="0.75" />
          </svg>
        );
      }
      if (normId === 'case-studies') {
        return (
          <svg {...baseSvgProps}>
            <rect x="5" y="4" width="22" height="24" rx="1.5" fill="#ffffff" stroke="#667788" strokeWidth="0.75" />
            <rect x="8" y="16" width="3" height="9" fill="#e74c3c" />
            <rect x="13" y="12" width="3" height="13" fill="#2ecc71" />
            <rect x="18" y="8" width="3" height="17" fill="#0055ea" />
          </svg>
        );
      }

      // Default Windows XP Application / Document Window
      return (
        <svg {...baseSvgProps}>
          <rect x="4" y="5" width="24" height="22" rx="2" fill="#ffffff" stroke="#716f64" strokeWidth="0.75" />
          <rect x="4" y="5" width="24" height="5" fill="#0055ea" />
          <line x1="7" y1="14" x2="21" y2="14" stroke="#888888" strokeWidth="1" />
          <line x1="7" y1="18" x2="17" y2="18" stroke="#888888" strokeWidth="1" />
        </svg>
      );
  }
}
