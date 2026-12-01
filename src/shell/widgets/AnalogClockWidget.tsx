import { useEffect, useState } from 'react';
import { GadgetContextMenu } from './GadgetContextMenu';
import type { ContextMenuItem } from './GadgetContextMenu';

export interface AnalogClockWidgetProps {
  size?: number;
  onHide?: () => void;
  onOpenSettings?: () => void;
}

export function AnalogClockWidget({
  size = 150,
  onHide,
  onOpenSettings,
}: AnalogClockWidgetProps) {
  const [time, setTime] = useState(() => new Date());
  const [is24Hour, setIs24Hour] = useState(false);
  const [showDateBadge, setShowDateBadge] = useState(false);
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // Hand angles (in degrees)
  const secAngle = seconds * 6; // 360 / 60
  const minAngle = minutes * 6 + seconds * 0.1;
  const hrAngle = (hours % 12) * 30 + minutes * 0.5;

  const dateTooltip = time.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const timeString = is24Hour
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });

  // Generate 60 minute marks around circumference
  const marks = Array.from({ length: 60 }, (_, i) => {
    const isHour = i % 5 === 0;
    const angle = i * 6 * (Math.PI / 180);
    const outerR = 48;
    const innerR = isHour ? 42 : 45;
    const x1 = 50 + outerR * Math.sin(angle);
    const y1 = 50 - outerR * Math.cos(angle);
    const x2 = 50 + innerR * Math.sin(angle);
    const y2 = 50 - innerR * Math.cos(angle);
    return { id: i, x1, y1, x2, y2, isHour };
  });

  // Numerals 1 to 12
  const numerals = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1;
    const angle = num * 30 * (Math.PI / 180);
    const r = 36;
    const x = 50 + r * Math.sin(angle);
    const y = 50 - r * Math.cos(angle) + 2.5; // slight font vertical optical centering
    return { num, x, y };
  });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleOptionsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ x: rect.left, y: rect.bottom + 4 });
  };

  const contextMenuItems: ContextMenuItem[] = [
    {
      id: 'show-date',
      label: 'Show Date',
      checked: showDateBadge,
      onClick: () => setShowDateBadge((prev) => !prev),
    },
    {
      id: 'toggle-24h',
      label: is24Hour ? '12-Hour Format' : '24-Hour Format',
      checked: is24Hour,
      onClick: () => setIs24Hour((prev) => !prev),
    },
    {
      id: 'always-on-top',
      label: 'Always on Top',
      checked: isAlwaysOnTop,
      onClick: () => setIsAlwaysOnTop((prev) => !prev),
    },
    {
      id: 'sep-1',
      label: '',
      separator: true,
      onClick: () => {},
    },
    {
      id: 'hide-gadget',
      label: 'Hide Gadget',
      onClick: () => {
        onHide?.();
      },
    },
    {
      id: 'gadget-settings',
      label: 'Gadget Settings',
      onClick: () => {
        onOpenSettings?.();
      },
    },
  ];

  return (
    <div
      className={`xp-analog-clock-container${isAlwaysOnTop ? ' always-on-top' : ''}`}
      title={`${dateTooltip} • ${timeString} (Right-click for options)`}
      onClick={() => setIs24Hour((prev) => !prev)}
      onContextMenu={handleContextMenu}
      role="region"
      aria-label={`Analog Clock: ${timeString}, ${dateTooltip}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          setIs24Hour((prev) => !prev);
        }
      }}
    >
      <button
        type="button"
        className="xp-gadget-more-btn"
        onClick={handleOptionsClick}
        title="Clock Options"
        aria-label="Clock Options"
      >
        ⋮
      </button>

      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="xp-analog-clock-svg"
      >
        <defs>
          {/* Beveled Metallic Bezel Gradient */}
          <radialGradient id="clock-bezel" cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#4a4d52" />
            <stop offset="65%" stopColor="#22252a" />
            <stop offset="88%" stopColor="#111316" />
            <stop offset="100%" stopColor="#2c3036" />
          </radialGradient>

          {/* Dial Face Soft Radial Gradient */}
          <radialGradient id="clock-face" cx="48%" cy="45%" r="52%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#f5f4ef" />
            <stop offset="100%" stopColor="#e5e3dc" />
          </radialGradient>

          {/* Metallic Inner Rim Shadow */}
          <radialGradient id="clock-inner-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="85%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
          </radialGradient>

          {/* Drop Shadow for Hands */}
          <filter id="hand-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="1" dy="1.5" stdDeviation="1.2" floodColor="#000000" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Outer Bezel */}
        <circle cx="50" cy="50" r="49" fill="url(#clock-bezel)" stroke="#0e1013" strokeWidth="1" />
        <circle cx="50" cy="50" r="47.5" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.75" />

        {/* Dial Face */}
        <circle cx="50" cy="50" r="46" fill="url(#clock-face)" />
        <circle cx="50" cy="50" r="46" fill="url(#clock-inner-shadow)" />

        {/* Minute & Hour Marks */}
        {marks.map((m) => (
          <line
            key={m.id}
            x1={m.x1}
            y1={m.y1}
            x2={m.x2}
            y2={m.y2}
            stroke={m.isHour ? '#1a1a1a' : '#777777'}
            strokeWidth={m.isHour ? 1.5 : 0.75}
            strokeLinecap="round"
          />
        ))}

        {/* Clock Numerals (1 to 12) */}
        {numerals.map((n) => (
          <text
            key={n.num}
            x={n.x}
            y={n.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#111111"
            fontSize="7"
            fontFamily="'Franklin Gothic Medium', Arial, sans-serif"
            fontWeight="bold"
          >
            {n.num}
          </text>
        ))}

        {/* Sub-label */}
        <text
          x="50"
          y="66"
          textAnchor="middle"
          fill="#666666"
          fontSize="4"
          fontFamily="Tahoma, sans-serif"
          fontWeight="bold"
          letterSpacing="0.4"
        >
          XP
        </text>

        {/* Hour Hand */}
        <g transform={`rotate(${hrAngle} 50 50)`} filter="url(#hand-shadow)">
          <path
            d="M48.2 52 L48.8 24 L50 20 L51.2 24 L51.8 52 Z"
            fill="#181818"
            stroke="#0a0a0a"
            strokeWidth="0.5"
          />
        </g>

        {/* Minute Hand */}
        <g transform={`rotate(${minAngle} 50 50)`} filter="url(#hand-shadow)">
          <path
            d="M48.6 54 L49.2 14 L50 10 L50.8 14 L51.4 54 Z"
            fill="#181818"
            stroke="#0a0a0a"
            strokeWidth="0.5"
          />
        </g>

        {/* Second Hand (Classic red/orange needle with counterweight) */}
        <g transform={`rotate(${secAngle} 50 50)`} filter="url(#hand-shadow)">
          <line x1="50" y1="58" x2="50" y2="8" stroke="#d82000" strokeWidth="1" strokeLinecap="round" />
          <circle cx="50" cy="55" r="1.5" fill="#d82000" />
        </g>

        {/* Center Cap Nut */}
        <circle cx="50" cy="50" r="2.8" fill="#181818" stroke="#000000" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="1.2" fill="#d82000" />
      </svg>

      {showDateBadge && (
        <div className="xp-clock-date-badge" aria-label={`Current date: ${dateTooltip}`}>
          {dateTooltip}
        </div>
      )}

      <GadgetContextMenu
        isOpen={menuPos !== null}
        position={menuPos || { x: 0, y: 0 }}
        items={contextMenuItems}
        onClose={() => setMenuPos(null)}
        title="Analog Clock"
      />
    </div>
  );
}
