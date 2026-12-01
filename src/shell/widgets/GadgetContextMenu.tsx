import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { soundManager } from '../../sound/soundManager';

export interface ContextMenuItem {
  id: string;
  label: string;
  glyph?: string;
  disabled?: boolean;
  separator?: boolean;
  checked?: boolean;
  danger?: boolean;
  onClick: () => void;
}

export interface GadgetContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  items: ContextMenuItem[];
  onClose: () => void;
  title?: string;
}

export function GadgetContextMenu({
  isOpen,
  position,
  items,
  onClose,
  title,
}: GadgetContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [adjustedPos, setAdjustedPos] = useState(position);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  // Reposition inside viewport bounds
  useEffect(() => {
    if (!isOpen || !menuRef.current) return;
    soundManager.playSystemSound('menu-open');
    const rect = menuRef.current.getBoundingClientRect();
    const padding = 8;
    let x = position.x;
    let y = position.y;

    if (x + rect.width > window.innerWidth - padding) {
      x = Math.max(padding, window.innerWidth - rect.width - padding);
    }
    if (y + rect.height > window.innerHeight - padding) {
      y = Math.max(padding, window.innerHeight - rect.height - padding);
    }

    setAdjustedPos({ x, y });
    setFocusedIndex(0);
  }, [isOpen, position]);

  // Focus active item when focusedIndex changes
  useEffect(() => {
    if (isOpen && focusedIndex >= 0) {
      itemsRef.current[focusedIndex]?.focus();
    }
  }, [isOpen, focusedIndex]);

  // Outside click and window blur dismissal
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleWindowBlur = () => {
      onClose();
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectableItems = items.filter((item) => !item.separator && !item.disabled);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      setFocusedIndex((prev) => (prev + 1) % selectableItems.length);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      setFocusedIndex((prev) => (prev - 1 + selectableItems.length) % selectableItems.length);
      return;
    }
  };

  let selectableCounter = 0;

  return (
    <div
      ref={menuRef}
      className="xp-gadget-context-menu"
      role="menu"
      aria-label={title || 'Gadget options'}
      style={{
        left: `${adjustedPos.x}px`,
        top: `${adjustedPos.y}px`,
      }}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {title && (
        <div className="xp-gadget-menu-header">
          <span>{title}</span>
        </div>
      )}

      <div className="xp-gadget-menu-list">
        {items.map((item, index) => {
          if (item.separator) {
            return <div key={`sep-${index}`} className="xp-gadget-menu-separator" role="separator" />;
          }

          const currentIndex = selectableCounter++;
          const isFocused = currentIndex === focusedIndex;

          return (
            <button
              key={item.id}
              ref={(el) => {
                itemsRef.current[currentIndex] = el;
              }}
              type="button"
              role="menuitem"
              tabIndex={isFocused ? 0 : -1}
              disabled={item.disabled}
              className={`xp-gadget-menu-item${item.danger ? ' danger' : ''}${isFocused ? ' active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                soundManager.playSystemSound('menu-navigate');
                item.onClick();
                onClose();
              }}
              onMouseEnter={() => setFocusedIndex(currentIndex)}
            >
              <span className="xp-gadget-menu-gutter" aria-hidden="true">
                {item.checked ? '✓' : (item.glyph || '')}
              </span>
              <span className="xp-gadget-menu-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
