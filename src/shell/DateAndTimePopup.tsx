import { useEffect, useRef, useState } from 'react';
import { soundManager } from '../sound/soundManager';

export interface DateAndTimePopupProps {
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement | null>;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

interface CalendarCell {
  day: number;
  isOtherMonth: boolean;
  isToday: boolean;
  key: string;
}

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DateAndTimePopup({ onClose, anchorRef }: DateAndTimePopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => now.getMonth());

  // Keep time ticking every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dismiss on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        popupRef.current &&
        !popupRef.current.contains(target) &&
        (!anchorRef?.current || !anchorRef.current.contains(target))
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        if (anchorRef?.current && 'focus' in anchorRef.current) {
          (anchorRef.current as HTMLElement).focus();
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, anchorRef]);

  const handlePrevMonth = () => {
    soundManager.playSystemSound('click');
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    soundManager.playSystemSound('click');
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleResetToday = () => {
    soundManager.playSystemSound('click');
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  // Month calendar calculations
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const isCurrentMonthView =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();
  const currentDay = now.getDate();

  // Analog Clock Angles
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = (minutes + seconds / 60) * 6;
  const secondAngle = seconds * 6;

  const formattedTime = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Build grid of days
  const calendarCells: CalendarCell[] = [];
  // Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    calendarCells.push({
      day: daysInPrevMonth - i,
      isOtherMonth: true,
      isToday: false,
      key: `prev-${i}`,
    });
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push({
      day: d,
      isOtherMonth: false,
      isToday: isCurrentMonthView && d === currentDay,
      key: `curr-${d}`,
    });
  }
  // Next month leading days (fill row up to 35 or 42 cells)
  const remaining = (7 - (calendarCells.length % 7)) % 7;
  for (let n = 1; n <= remaining; n++) {
    calendarCells.push({
      day: n,
      isOtherMonth: true,
      isToday: false,
      key: `next-${n}`,
    });
  }

  return (
    <div
      ref={popupRef}
      className="xp-tray-date-popup"
      role="dialog"
      aria-label="Date and Time"
      tabIndex={-1}
    >
      <div className="xp-tray-date-titlebar">
        <span className="xp-tray-date-titlebar-text">Date and Time</span>
        <button
          type="button"
          className="xp-tray-date-close-btn"
          onClick={onClose}
          aria-label="Close"
          title="Close"
        >
          ✕
        </button>
      </div>

      <div className="xp-tray-date-body">
        {/* Left Side: Calendar */}
        <div className="xp-tray-date-calendar-pane">
          <div className="xp-calendar-nav">
            <button
              type="button"
              className="xp-calendar-nav-btn"
              onClick={handlePrevMonth}
              title="Previous month"
              aria-label="Previous month"
            >
              ◀
            </button>
            <div className="xp-calendar-month-year">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </div>
            <button
              type="button"
              className="xp-calendar-nav-btn"
              onClick={handleNextMonth}
              title="Next month"
              aria-label="Next month"
            >
              ▶
            </button>
          </div>

          <table className="xp-calendar-table" role="grid" aria-label="Month View">
            <thead>
              <tr>
                {DAY_NAMES.map((d) => (
                  <th key={d} scope="col" className="xp-calendar-th">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.ceil(calendarCells.length / 7) }).map((_, rowIndex) => (
                <tr key={rowIndex}>
                  {calendarCells.slice(rowIndex * 7, rowIndex * 7 + 7).map((cell) => (
                    <td
                      key={cell.key}
                      className={`xp-calendar-td${cell.isOtherMonth ? ' other-month' : ''}${
                        cell.isToday ? ' today' : ''
                      }`}
                    >
                      <span className="xp-calendar-day-num">{cell.day}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="xp-calendar-today-row">
            <button
              type="button"
              className="xp-calendar-today-btn"
              onClick={handleResetToday}
              title="Return to current month"
            >
              Today: {formattedDate}
            </button>
          </div>
        </div>

        {/* Right Side: Analog & Digital Clock */}
        <div className="xp-tray-date-clock-pane">
          <div className="xp-analog-clock-container" aria-hidden="true">
            <svg
              className="xp-analog-clock"
              width="80"
              height="80"
              viewBox="0 0 100 100"
            >
              {/* Outer Beveled Rim */}
              <circle cx="50" cy="50" r="48" fill="#d4d0c8" stroke="#808080" strokeWidth="2" />
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#404040" strokeWidth="1" />

              {/* Hour Tick Marks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 50 + 38 * Math.sin(angle);
                const y1 = 50 - 38 * Math.cos(angle);
                const x2 = 50 + 44 * Math.sin(angle);
                const y2 = 50 - 44 * Math.cos(angle);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#333333"
                    strokeWidth={i % 3 === 0 ? '2.5' : '1.2'}
                  />
                );
              })}

              {/* Hour Hand */}
              <line
                x1="50"
                y1="50"
                x2={50 + 26 * Math.sin((hourAngle * Math.PI) / 180)}
                y2={50 - 26 * Math.cos((hourAngle * Math.PI) / 180)}
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Minute Hand */}
              <line
                x1="50"
                y1="50"
                x2={50 + 36 * Math.sin((minuteAngle * Math.PI) / 180)}
                y2={50 - 36 * Math.cos((minuteAngle * Math.PI) / 180)}
                stroke="#222222"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Second Hand (Red) */}
              <line
                x1="50"
                y1="50"
                x2={50 + 40 * Math.sin((secondAngle * Math.PI) / 180)}
                y2={50 - 40 * Math.cos((secondAngle * Math.PI) / 180)}
                stroke="#cc0000"
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              {/* Center Pivot */}
              <circle cx="50" cy="50" r="3" fill="#cc0000" />
              <circle cx="50" cy="50" r="1" fill="#ffffff" />
            </svg>
          </div>

          <div className="xp-digital-time-display" aria-label={`Current time: ${formattedTime}`}>
            {formattedTime}
          </div>
        </div>
      </div>
    </div>
  );
}
