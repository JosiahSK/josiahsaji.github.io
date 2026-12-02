interface SpaceCadetPanelArtProps {
  ballNumber: number;
  ballsRemaining: number;
  totalBalls: number;
}

function hashUnit(seed: number): number {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

const ART_STARS: readonly { x: number; y: number; r: number; c: string }[] = Array.from(
  { length: 48 },
  (_, idx) => ({
    x: 4 + hashUnit(idx * 2 + 1) * 192,
    y: 4 + hashUnit(idx * 2 + 2) * 164,
    r: idx % 8 === 0 ? 1.25 : 0.75,
    c: idx % 11 === 0 ? '#60a5fa' : idx % 13 === 0 ? '#f87171' : '#e2e8f0',
  }),
);

/**
 * Original SVG recreation of the upper-right 3D Pinball Space Cadet scoreboard artwork:
 * starry black space, arched title treatment, pilot in saucer pod, olive planet,
 * and red BALL frame with dot-matrix ball digit.
 */
export function SpaceCadetPanelArt({
  ballNumber,
  ballsRemaining,
  totalBalls,
}: SpaceCadetPanelArtProps) {
  return (
    <div
      className="sc-art-box"
      aria-label={`Balls remaining: ${ballsRemaining} of ${totalBalls}`}
    >
      <svg
        viewBox="0 0 200 172"
        className="sc-art-svg"
        role="img"
        aria-label="3D Pinball Space Cadet illustration"
      >
        <defs>
          <radialGradient id="scPlanetGrad" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#9aa82d" />
            <stop offset="55%" stopColor="#626e15" />
            <stop offset="100%" stopColor="#262c07" />
          </radialGradient>
          <linearGradient id="scHullGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e4e4e7" />
            <stop offset="48%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#52525b" />
          </linearGradient>
          <linearGradient id="scCanopyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.28" />
          </linearGradient>
          <path id="scTitleArc" d="M 30 62 Q 112 20 192 50" />
        </defs>

        {/* Starry black space backdrop */}
        <rect x="0" y="0" width="200" height="172" fill="#000000" />
        {ART_STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity="0.88" />
        ))}

        {/* Small cratered olive planet bottom-left */}
        <circle cx="30" cy="144" r="20" fill="url(#scPlanetGrad)" />
        <ellipse cx="23" cy="138" rx="4.5" ry="3.2" fill="#3f470c" opacity="0.65" />
        <ellipse cx="35" cy="150" rx="5.5" ry="3.5" fill="#3f470c" opacity="0.6" />
        <ellipse cx="37" cy="135" rx="2.6" ry="2" fill="#84942b" opacity="0.55" />

        {/* Stylized '3D Pinball' + arched 'Space Cadet' title */}
        <text
          x="104"
          y="21"
          textAnchor="middle"
          fill="#c4b5fd"
          fontSize="12"
          fontWeight="800"
          fontFamily="Comic Sans MS, Trebuchet MS, Arial, sans-serif"
          letterSpacing="0.4"
        >
          3D Pinball
        </text>
        <text
          x="6"
          y="64"
          fill="#a78bfa"
          fontSize="36"
          fontWeight="900"
          fontFamily="Trebuchet MS, Arial Black, sans-serif"
        >
          S
        </text>
        <text
          fill="#c4b5fd"
          fontSize="23"
          fontWeight="900"
          fontFamily="Trebuchet MS, Arial Black, sans-serif"
        >
          <textPath href="#scTitleArc" startOffset="1%">
            pace Cadet
          </textPath>
        </text>

        {/* Rear rocket thruster exhaust flame */}
        <polygon points="180,86 198,74 191,87 199,93 183,98" fill="#ef4444" />
        <polygon points="181,88 193,81 189,90 194,94 182,95" fill="#facc15" />

        {/* Pilot inside silver space pod */}
        {/* Glass bubble dome (back) */}
        <ellipse
          cx="128"
          cy="76"
          rx="31"
          ry="24"
          fill="url(#scCanopyGrad)"
          stroke="#e2e8f0"
          strokeWidth="1.3"
        />

        {/* Cadet torso & arms */}
        <path d="M 103 94 Q 128 80 156 94 L 152 104 L 106 104 Z" fill="#7e22ce" />
        <ellipse cx="115" cy="94" rx="8" ry="6" fill="#9333ea" />

        {/* Thumbs-up & steering hand */}
        <circle cx="101" cy="87" r="4.2" fill="#fdba74" stroke="#7c2d12" strokeWidth="0.9" />
        <path d="M 99 84 L 99 79" stroke="#fdba74" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="117" cy="91" r="4.2" fill="#fdba74" stroke="#7c2d12" strokeWidth="0.9" />

        {/* Cadet helmet & smiling face */}
        <circle cx="129" cy="70" r="14" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
        <ellipse cx="127" cy="73" rx="9.5" ry="9" fill="#fed7aa" />
        {/* Hair/helmet crest */}
        <path d="M 118 66 Q 129 58 139 67 Q 128 65 118 66 Z" fill="#0369a1" />
        {/* Eyes & big cheerful grin */}
        <circle cx="124" cy="70" r="1.4" fill="#0f172a" />
        <circle cx="130" cy="70" r="1.4" fill="#0f172a" />
        <path d="M 123 76 Q 127 81 132 76" fill="#ffffff" stroke="#7c2d12" strokeWidth="1" />

        {/* Silver rounded cruiser hull */}
        <ellipse
          cx="128"
          cy="104"
          rx="55"
          ry="18"
          fill="url(#scHullGrad)"
          stroke="#d4d4d8"
          strokeWidth="1.2"
        />
        <ellipse cx="128" cy="97" rx="45" ry="8" fill="#27272a" />
        {/* Cruiser nose trim & bumper vents */}
        <ellipse cx="83" cy="109" rx="6" ry="3.5" fill="#ef4444" opacity="0.85" />
        <rect
          x="90"
          y="107"
          width="17"
          height="7"
          rx="2"
          fill="#f8fafc"
          stroke="#52525b"
          strokeWidth="0.8"
        />
        <text
          x="98.5"
          y="112.5"
          textAnchor="middle"
          fill="#991b1b"
          fontSize="5.5"
          fontWeight="900"
          fontFamily="monospace"
        >
          2001
        </text>
        <ellipse cx="128" cy="116" rx="9" ry="4" fill="#3f3f46" />
        <ellipse cx="163" cy="112" rx="7" ry="3" fill="#3f3f46" />

        {/* Bottom-right red BALL label + red-bordered black ball digit frame */}
        <text
          x="122"
          y="156"
          fill="#dc2626"
          fontSize="14"
          fontWeight="700"
          fontFamily="Arial, Helvetica, sans-serif"
          letterSpacing="0.5"
        >
          BALL
        </text>
        <rect
          x="166"
          y="134"
          width="28"
          height="32"
          fill="#000000"
          stroke="#b91c1c"
          strokeWidth="1.5"
        />
        <text
          x="180"
          y="158"
          textAnchor="middle"
          fill="#93a8ff"
          fontSize="24"
          fontWeight="700"
          fontFamily="'Lucida Console', Consolas, monospace"
        >
          {ballNumber}
        </text>
      </svg>
    </div>
  );
}
