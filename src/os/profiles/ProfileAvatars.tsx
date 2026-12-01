import React from 'react';

export interface AvatarProps {
  size?: number;
  className?: string;
}

/**
 * Windows XP Josiah Profile Avatar:
 * Authentic chess pieces (wooden king & dark pawn) on rich ruby red gradient.
 */
export function JosiahChessAvatar({ size = 52, className }: AvatarProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="chess-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ba2323" />
          <stop offset="100%" stopColor="#6e0b0b" />
        </linearGradient>
        <linearGradient id="wood-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8db" />
          <stop offset="30%" stopColor="#f0d59e" />
          <stop offset="100%" stopColor="#b88942" />
        </linearGradient>
        <linearGradient id="dark-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#63452b" />
          <stop offset="100%" stopColor="#2c1a0c" />
        </linearGradient>
        <filter id="piece-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.6" />
        </filter>
      </defs>
      <rect width="48" height="48" fill="url(#chess-bg)" />
      {/* Wooden King */}
      <g filter="url(#piece-shadow)">
        <path d="M22 6h4v3h-4z M20.5 7.5h7v1.5h-7z" fill="url(#wood-grad)" />
        <path d="M19 10c0-1 1.5-1.5 5-1.5s5 .5 5 1.5c-1 2-2 3-2 5h-6c0-2-1-3-2-5z" fill="url(#wood-grad)" />
        <path d="M20 15h8v3c-1 1-2 1.5-4 1.5s-3-.5-4-1.5v-3z" fill="url(#wood-grad)" />
        <path d="M19 20h10l2 15c-3 1-5 1.5-7 1.5s-4-.5-7-1.5l2-15z" fill="url(#wood-grad)" />
        <path d="M15 35h18v3h-18z" fill="url(#wood-grad)" />
        <path d="M13 38h22v4c-3 1-8 1.5-11 1.5s-8-.5-11-1.5v-4z" fill="url(#wood-grad)" />
      </g>
      {/* Dark Pawn */}
      <g filter="url(#piece-shadow)">
        <circle cx="34" cy="22" r="4.5" fill="url(#dark-wood)" stroke="#7a5535" strokeWidth="0.5" />
        <ellipse cx="34" cy="27" rx="3.5" ry="1.2" fill="url(#dark-wood)" />
        <path d="M32 28h4l1.5 10h-7l1.5-10z" fill="url(#dark-wood)" />
        <ellipse cx="34" cy="38" rx="5" ry="1.8" fill="url(#dark-wood)" stroke="#7a5535" strokeWidth="0.5" />
      </g>
    </svg>
  );
}

/**
 * Windows XP Guest Profile Avatar:
 * Authentic red flower with golden pistil center on soft circular gradient.
 */
export function GuestFlowerAvatar({ size = 52, className }: AvatarProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="flower-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="85%" stopColor="#e8edf8" />
          <stop offset="100%" stopColor="#c5d5f5" />
        </radialGradient>
        <linearGradient id="petal-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4444" />
          <stop offset="40%" stopColor="#e01a1a" />
          <stop offset="100%" stopColor="#9e0c0c" />
        </linearGradient>
        <radialGradient id="center-grad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffe855" />
          <stop offset="50%" stopColor="#f5a300" />
          <stop offset="100%" stopColor="#b35a00" />
        </radialGradient>
        <filter id="flower-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.5" dy="1.5" stdDeviation="1.2" floodColor="#000000" floodOpacity="0.35" />
        </filter>
      </defs>
      <rect width="48" height="48" fill="url(#flower-bg)" />
      <g transform="translate(24, 24)" filter="url(#flower-shadow)">
        <g id="petals">
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(36)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(72)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(108)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(144)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(180)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(216)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(252)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(288)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(324)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(18)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(54)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(90)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(126)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(162)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(198)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(234)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(270)" />
          <path d="M-3.5 -7 C-6 -14, -4 -20, 0 -22 C4 -20, 6 -14, 3.5 -7 Z" fill="url(#petal-grad)" transform="rotate(306)" />
        </g>
        <circle cx="0" cy="0" r="7" fill="url(#center-grad)" stroke="#9e4c00" strokeWidth="0.75" />
        <circle cx="-1.5" cy="-2" r="1.5" fill="#fff" opacity="0.45" />
      </g>
    </svg>
  );
}

/**
 * Windows XP Standard Profile Avatar:
 * Authentic Earth / World globe with continents, latitude/longitude graticule,
 * specular reflection, and celestial deep-blue background.
 */
export function LegacyWorldAvatar({ size = 52, className }: AvatarProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="world-space-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0c2340" />
          <stop offset="70%" stopColor="#051024" />
          <stop offset="100%" stopColor="#020814" />
        </radialGradient>
        <radialGradient id="globe-ocean" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#4aa8f8" />
          <stop offset="35%" stopColor="#1a73e8" />
          <stop offset="75%" stopColor="#0b45a6" />
          <stop offset="100%" stopColor="#04276b" />
        </radialGradient>
        <linearGradient id="continent-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7ad840" />
          <stop offset="60%" stopColor="#3d9e20" />
          <stop offset="100%" stopColor="#1e6b10" />
        </linearGradient>
        <linearGradient id="atmosphere-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="40%" stopColor="#a3d5ff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#1a73e8" stopOpacity="0" />
        </linearGradient>
        <filter id="globe-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.6" />
        </filter>
        <clipPath id="globe-clip">
          <circle cx="24" cy="24" r="17" />
        </clipPath>
      </defs>
      {/* Deep Space Background */}
      <rect width="48" height="48" fill="url(#world-space-bg)" />
      {/* Faint Stars */}
      <circle cx="8" cy="9" r="0.75" fill="#ffffff" opacity="0.7" />
      <circle cx="41" cy="7" r="0.6" fill="#ffffff" opacity="0.6" />
      <circle cx="6" cy="38" r="0.5" fill="#ffffff" opacity="0.5" />
      <circle cx="42" cy="40" r="0.75" fill="#ffffff" opacity="0.75" />
      <circle cx="38" cy="18" r="0.4" fill="#ffffff" opacity="0.4" />

      {/* 3D Earth Sphere */}
      <g filter="url(#globe-shadow)">
        <circle cx="24" cy="24" r="17" fill="url(#globe-ocean)" />
      </g>

      {/* Clipped Continents and Graticule */}
      <g clipPath="url(#globe-clip)">
        {/* Graticule Latitude lines */}
        <ellipse cx="24" cy="24" rx="16.5" ry="6" fill="none" stroke="#68b4f8" strokeWidth="0.5" opacity="0.4" />
        <ellipse cx="24" cy="24" rx="16.5" ry="11.5" fill="none" stroke="#68b4f8" strokeWidth="0.5" opacity="0.4" />
        <line x1="7" y1="24" x2="41" y2="24" stroke="#68b4f8" strokeWidth="0.6" opacity="0.5" />
        {/* Graticule Longitude lines */}
        <ellipse cx="24" cy="24" rx="7" ry="16.5" fill="none" stroke="#68b4f8" strokeWidth="0.5" opacity="0.4" />
        <line x1="24" y1="7" x2="24" y2="41" stroke="#68b4f8" strokeWidth="0.6" opacity="0.5" />

        {/* Continents (Stylized North America & South America & Europe/Africa) */}
        <path
          d="M13 14c1-2 4-2 6-1 2 1 3 3 1 5-2 1-3 4-5 3-2-1-3-5-2-7z"
          fill="url(#continent-green)"
        />
        <path
          d="M16 23c2 0 4 2 3 5-1 3-3 6-5 6-1-1 0-3 1-5 1-2 0-5 1-6z"
          fill="url(#continent-green)"
        />
        <path
          d="M26 12c3-1 7 1 9 4 1 2 0 4-2 4-2 0-3 2-4 1-2-1-3-6-3-9z"
          fill="url(#continent-green)"
        />
        <path
          d="M27 21c3-1 6 1 7 4 1 4-1 9-3 10-2 1-4-2-4-5 0-3-1-7 0-9z"
          fill="url(#continent-green)"
        />

        {/* Cloud swirls */}
        <path
          d="M10 18c3-1 6 0 9 2s6-1 8 0c-4 2-9 1-17-2z"
          fill="#ffffff"
          opacity="0.35"
        />
        <path
          d="M18 31c3 1 7 0 11-1 3-1 5 1 7 2-4 0-9 1-18-1z"
          fill="#ffffff"
          opacity="0.35"
        />

        {/* Specular highlight */}
        <ellipse cx="18" cy="17" rx="8" ry="5" fill="url(#atmosphere-glow)" transform="rotate(-25 18 17)" />
      </g>

      {/* Atmospheric Rim Glow */}
      <circle
        cx="24"
        cy="24"
        r="17"
        fill="none"
        stroke="#8dc8ff"
        strokeWidth="0.75"
        opacity="0.6"
      />
    </svg>
  );
}
