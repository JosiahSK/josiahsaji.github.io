import { useId, useState } from 'react';
import type { Persona } from '../../app/appState';
import { getProfileItem, setProfileItem } from '../../os/profiles/profileStorage';
import { GadgetContextMenu } from './GadgetContextMenu';
import type { ContextMenuItem } from './GadgetContextMenu';

export interface CalendarWidgetProps {
  persona: Persona;
  onHide?: () => void;
  onOpenSettings?: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function CalendarWidget({ persona, onHide, onOpenSettings }: CalendarWidgetProps) {
  const noteInputId = useId();
  const [today] = useState(() => new Date());
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => today.getDate());
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    getProfileItem<Record<string, string>>(persona, 'calendar_notes', {})
  );
  const [activeNoteText, setActiveNoteText] = useState('');

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const monthName = MONTH_NAMES[currentMonth] ?? 'November';
  const todayDate = today.getDate();
  const isCurrentMonth = today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  // Selected date key: YYYY-MM-DD
  const selectedDateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  const currentNote = notes[selectedDateKey] || '';

  // Calculate calendar grid for current viewDate
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
  const totalCells = firstDayOfWeek + daysInMonth;
  const nextMonthDaysCount = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

  const handlePrevMonth = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleTodayClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const now = new Date();
    setViewDate(now);
    setSelectedDay(now.getDate());
  };

  const handleSelectDay = (day: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDay(day);
    const key = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setActiveNoteText(notes[key] || '');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...notes };
    if (activeNoteText.trim()) {
      updated[selectedDateKey] = activeNoteText.trim();
    } else {
      delete updated[selectedDateKey];
    }
    setNotes(updated);
    setProfileItem(persona, 'calendar_notes', updated);
    setShowNoteEditor(false);
  };

  const handleDeleteNote = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = { ...notes };
    delete updated[selectedDateKey];
    setNotes(updated);
    setActiveNoteText('');
    setProfileItem(persona, 'calendar_notes', updated);
  };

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
      id: 'go-today',
      label: 'Go to Today',
      onClick: () => handleTodayClick(),
    },
    {
      id: 'prev-month',
      label: 'Previous Month',
      onClick: () => handlePrevMonth(),
    },
    {
      id: 'next-month',
      label: 'Next Month',
      onClick: () => handleNextMonth(),
    },
    {
      id: 'toggle-note',
      label: showNoteEditor ? 'Close Note Editor' : 'Add / View Note',
      onClick: () => setShowNoteEditor((prev) => !prev),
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
      onClick: () => onHide?.(),
    },
    {
      id: 'gadget-settings',
      label: 'Gadget Settings',
      onClick: () => onOpenSettings?.(),
    },
  ];

  return (
    <div
      className="xp-calendar-widget-root"
      onContextMenu={handleContextMenu}
      role="region"
      aria-label={`Calendar: ${monthName} ${currentYear}`}
    >
      <button
        type="button"
        className="xp-gadget-more-btn"
        onClick={handleOptionsClick}
        title="Calendar Options"
        aria-label="Calendar Options"
      >
        ⋮
      </button>

      {/* Physical Orange Desk-Pad Container */}
      <div className="xp-calendar-pad">
        {/* Exactly 11 Metallic Silver Spiral Rings */}
        <div className="xp-calendar-binding" aria-hidden="true">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className="xp-calendar-ring">
              <div className="ring-shadow" />
              <div className="ring-body" />
              <div className="ring-hole" />
            </div>
          ))}
        </div>

        {/* Orange Tear-Off Desk-Pad Header */}
        <div className="xp-calendar-header">
          <button
            type="button"
            className="xp-cal-header-nav-btn"
            onClick={handlePrevMonth}
            title="Previous Month"
            aria-label="Previous Month"
          >
            ◀
          </button>

          <button
            type="button"
            className="xp-calendar-header-title"
            onClick={handleTodayClick}
            title={isCurrentMonth ? `Current Month: ${monthName} ${currentYear}` : `Return to Today (${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()})`}
          >
            {monthName} {currentYear}
          </button>

          <button
            type="button"
            className="xp-cal-header-nav-btn"
            onClick={handleNextMonth}
            title="Next Month"
            aria-label="Next Month"
          >
            ▶
          </button>
        </div>

        {/* Calendar Desk-Pad Paper Face with Month Grid */}
        <div className="xp-calendar-paper">
          {/* Weekday Column Headers (Sunday First) */}
          <div className="xp-cal-weekdays" aria-hidden="true">
            {WEEKDAY_NAMES.map((d, index) => (
              <span key={d} className={`xp-cal-wd-col${index === 0 ? ' xp-cal-wd-sun' : ''}`}>
                {d}
              </span>
            ))}
          </div>

          {/* Full Monthly Date Grid */}
          <div className="xp-cal-grid" role="grid" aria-label={`${monthName} ${currentYear} Date Grid`}>
            {/* Previous month padding dates */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => {
              const dayNum = prevMonthDays - firstDayOfWeek + i + 1;
              return (
                <div key={`prev-${i}`} className="xp-cal-day out-of-month" aria-hidden="true">
                  {dayNum}
                </div>
              );
            })}

            {/* In-month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isToday = isCurrentMonth && day === todayDate;
              const isSelected = day === selectedDay;
              const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasNote = !!notes[dateKey];

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  className={`xp-cal-day in-month xp-cal-day-cell${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}`}
                  onClick={(e) => handleSelectDay(day, e)}
                  aria-label={`${monthName} ${day}, ${currentYear}${isToday ? ' (Today)' : ''}${hasNote ? ' (Has reminder note)' : ''}`}
                >
                  <span className="cal-day-text">{day}</span>
                  {hasNote && <span className="cal-note-dot" aria-hidden="true" />}
                </button>
              );
            })}

            {/* Next month padding dates */}
            {Array.from({ length: nextMonthDaysCount }).map((_, i) => {
              const dayNum = i + 1;
              return (
                <div key={`next-${i}`} className="xp-cal-day out-of-month" aria-hidden="true">
                  {dayNum}
                </div>
              );
            })}
          </div>

          {/* Note Status / Quick Editor Bar */}
          <div className="xp-cal-footer-note">
            {currentNote ? (
              <div className="xp-cal-note-preview">
                <span className="xp-cal-note-text" title={currentNote}>
                  <strong>{selectedDay}th:</strong> {currentNote}
                </span>
                <button
                  type="button"
                  className="xp-cal-note-icon-btn"
                  onClick={handleDeleteNote}
                  title="Delete note"
                  aria-label="Delete note"
                >
                  &times;
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="xp-cal-add-note-btn"
                onClick={() => setShowNoteEditor((prev) => !prev)}
              >
                {showNoteEditor ? 'Hide Note' : `+ Note for ${monthName.slice(0, 3)} ${selectedDay}`}
              </button>
            )}

            {showNoteEditor && (
              <form onSubmit={handleSaveNote} className="xp-cal-inline-note-form">
                <label htmlFor={noteInputId} className="sr-only">
                  Note text for {monthName} {selectedDay}
                </label>
                <input
                  id={noteInputId}
                  type="text"
                  className="xp-cal-inline-input"
                  value={activeNoteText || currentNote}
                  placeholder={`Note for ${monthName.slice(0, 3)} ${selectedDay}...`}
                  onChange={(e) => setActiveNoteText(e.target.value)}
                />
                <button type="submit" className="xp-cal-inline-save">
                  Save
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <GadgetContextMenu
        isOpen={menuPos !== null}
        position={menuPos || { x: 0, y: 0 }}
        items={contextMenuItems}
        onClose={() => setMenuPos(null)}
        title="Orange Calendar"
      />
    </div>
  );
}
