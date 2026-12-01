import { useState } from 'react';
import type { Persona } from '../../app/appState';
import { getProfileItem, setProfileItem } from '../../os/profiles/profileStorage';
import { XpAppIcon } from '../icons/XpAppIcon';
import { soundManager } from '../../sound/soundManager';
import type { StickyNoteItem } from './widgetTypes';
import { GadgetContextMenu } from './GadgetContextMenu';
import type { ContextMenuItem } from './GadgetContextMenu';

export interface StickyNotesWidgetProps {
  persona: Persona;
  onHide?: () => void;
  onOpenSettings?: () => void;
}

export function StickyNotesWidget({
  persona,
  onHide,
  onOpenSettings,
}: StickyNotesWidgetProps) {
  const defaultNotes: StickyNoteItem[] = persona === 'personal' || persona === 'josiah'
    ? [
        {
          id: 'note-1',
          text: 'Workstation Status: 12-DOF kinematics verified with C0 continuity. Tilling 24V power bus nominal.',
          color: 'yellow',
          collapsed: false,
          createdAt: Date.now(),
        },
      ]
    : [
        {
          id: 'note-guest',
          text: 'Welcome Guest! Explore robotics projects, system properties, and interactive terminal.',
          color: 'yellow',
          collapsed: false,
          createdAt: Date.now(),
        },
      ];

  const [notes, setNotes] = useState<StickyNoteItem[]>(() =>
    getProfileItem<StickyNoteItem[]>(persona, 'stickies', defaultNotes)
  );
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  const saveNotes = (updated: StickyNoteItem[]) => {
    setNotes(updated);
    setProfileItem(persona, 'stickies', updated);
  };

  const handleAddNote = () => {
    const newNote: StickyNoteItem = {
      id: `note-${Date.now()}`,
      text: '',
      color: 'yellow',
      collapsed: false,
      createdAt: Date.now(),
    };
    saveNotes([newNote, ...notes]);
  };

  const handleUpdateText = (id: string, text: string) => {
    const updated = notes.map((n) => (n.id === id ? { ...n, text } : n));
    saveNotes(updated);
  };

  const handleToggleCollapse = (id: string) => {
    const updated = notes.map((n) => (n.id === id ? { ...n, collapsed: !n.collapsed } : n));
    saveNotes(updated);
  };

  const handleToggleAllCollapse = () => {
    const allCollapsed = notes.every((n) => n.collapsed);
    const updated = notes.map((n) => ({ ...n, collapsed: !allCollapsed }));
    saveNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const target = notes.find((n) => n.id === id);
    if (!target) return;
    if (target.text.trim()) {
      const confirmed = window.confirm('Are you sure you want to delete this note?');
      if (!confirmed) return;
    }
    const updated = notes.filter((n) => n.id !== id);
    soundManager.playSystemSound('recycle');
    saveNotes(updated);
  };

  const handleContextMenu = (e: React.MouseEvent, noteId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (noteId) setActiveNoteId(noteId);
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleOptionsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ x: rect.left, y: rect.bottom + 4 });
  };

  const targetNote = activeNoteId ? notes.find((n) => n.id === activeNoteId) : notes[0];

  const contextMenuItems: ContextMenuItem[] = [
    {
      id: 'new-note',
      label: 'New Note',
      onClick: () => handleAddNote(),
    },
    {
      id: 'collapse-expand',
      label: 'Collapse / Expand All',
      onClick: () => handleToggleAllCollapse(),
    },
    {
      id: 'delete-note',
      label: 'Delete This Note',
      danger: true,
      disabled: notes.length === 0,
      onClick: () => {
        if (targetNote) {
          handleDeleteNote(targetNote.id);
        }
      },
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
      className="xp-sticky-widget-root"
      onContextMenu={(e) => handleContextMenu(e)}
    >
      <div className="xp-sticky-toolbar">
        <span className="xp-sticky-title">Sticky Notes</span>
        <div className="xp-sticky-toolbar-actions">
          <button
            type="button"
            className="xp-sticky-add-btn"
            onClick={handleAddNote}
            title="Add new sticky note"
            aria-label="Add new sticky note"
          >
            + New Note
          </button>
          <button
            type="button"
            className="xp-gadget-more-btn-inline"
            onClick={handleOptionsClick}
            title="Sticky Note Options"
            aria-label="Sticky Note Options"
          >
            ⋮
          </button>
        </div>
      </div>

      <div className="xp-sticky-list">
        {notes.map((note) => (
          <div
            key={note.id}
            className={`xp-sticky-card ${note.color || 'yellow'}${note.collapsed ? ' collapsed' : ''}`}
            onContextMenu={(e) => handleContextMenu(e, note.id)}
          >
            {/* Top Adhesive Bar */}
            <div className="xp-sticky-header">
              <span className="xp-sticky-pin" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <XpAppIcon id="thumbtack" size={14} />
              </span>
              <div className="xp-sticky-actions">
                <button
                  type="button"
                  className="xp-sticky-action-btn"
                  onClick={() => handleToggleCollapse(note.id)}
                  title={note.collapsed ? 'Expand note' : 'Collapse note'}
                  aria-label={note.collapsed ? 'Expand note' : 'Collapse note'}
                >
                  {note.collapsed ? '▼' : '▲'}
                </button>
                <button
                  type="button"
                  className="xp-sticky-action-btn close-btn"
                  onClick={() => handleDeleteNote(note.id)}
                  title="Delete note"
                  aria-label="Delete note"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Note Textarea Body */}
            {!note.collapsed && (
              <textarea
                className="xp-sticky-textarea"
                value={note.text}
                placeholder="Type note here..."
                onChange={(e) => handleUpdateText(note.id, e.target.value)}
                aria-label="Sticky note content"
              />
            )}
          </div>
        ))}
      </div>

      <GadgetContextMenu
        isOpen={menuPos !== null}
        position={menuPos || { x: 0, y: 0 }}
        items={contextMenuItems}
        onClose={() => setMenuPos(null)}
        title="Sticky Notes"
      />
    </div>
  );
}
