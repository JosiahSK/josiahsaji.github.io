// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DateAndTimePopup } from './DateAndTimePopup';
import { SystemTray, Taskbar } from './Taskbar';
import { useWindowStore } from '../os/windowStore';
import { resetTestStore } from './testUtils';

describe('DateAndTimePopup Component & SystemTray Integration', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    resetTestStore();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      document.body.removeChild(container);
    }
    vi.restoreAllMocks();
  });

  it('renders DateAndTimePopup with calendar grid, month nav, and clock displays', () => {
    const handleClose = vi.fn();
    const root = createRoot(container);
    act(() => {
      root.render(<DateAndTimePopup onClose={handleClose} />);
    });

    const popup = container.querySelector('.xp-tray-date-popup');
    expect(popup).not.toBeNull();

    // Check titlebar
    expect(popup?.textContent).toContain('Date and Time');

    // Check month nav and calendar table
    const table = container.querySelector('.xp-calendar-table');
    expect(table).not.toBeNull();

    // Check days of week headers
    const ths = container.querySelectorAll('.xp-calendar-th');
    expect(ths.length).toBe(7);

    // Check analog clock and digital display
    const analogClock = container.querySelector('.xp-analog-clock');
    expect(analogClock).not.toBeNull();

    const digitalDisplay = container.querySelector('.xp-digital-time-display');
    expect(digitalDisplay).not.toBeNull();

    act(() => {
      root.unmount();
    });
  });

  it('navigates months backward and forward', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<DateAndTimePopup onClose={() => {}} />);
    });

    const monthYearEl = container.querySelector('.xp-calendar-month-year');
    const initialText = monthYearEl?.textContent;
    expect(initialText).toBeDefined();

    const prevBtn = container.querySelector('button[title="Previous month"]') as HTMLButtonElement;
    const nextBtn = container.querySelector('button[title="Next month"]') as HTMLButtonElement;
    expect(prevBtn).not.toBeNull();
    expect(nextBtn).not.toBeNull();

    // Navigate to previous month
    act(() => {
      prevBtn.click();
    });
    expect(monthYearEl?.textContent).not.toBe(initialText);

    // Navigate back to next month
    act(() => {
      nextBtn.click();
    });
    expect(monthYearEl?.textContent).toBe(initialText);

    act(() => {
      root.unmount();
    });
  });

  it('triggers onClose when close button is clicked', () => {
    const handleClose = vi.fn();
    const root = createRoot(container);
    act(() => {
      root.render(<DateAndTimePopup onClose={handleClose} />);
    });

    const closeBtn = container.querySelector('.xp-tray-date-close-btn') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();

    act(() => {
      closeBtn.click();
    });
    expect(handleClose).toHaveBeenCalledTimes(1);

    act(() => {
      root.unmount();
    });
  });

  it('toggles DateAndTimePopup from SystemTray clock button', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<SystemTray />);
    });

    // Initially calendar popup is closed
    expect(container.querySelector('.xp-tray-date-popup')).toBeNull();

    // Find clock button
    const clockBtn = container.querySelector('.taskbar-clock-btn') as HTMLButtonElement;
    expect(clockBtn).not.toBeNull();

    // Click clock button to open popup
    act(() => {
      clockBtn.click();
    });

    expect(container.querySelector('.xp-tray-date-popup')).not.toBeNull();

    // Click clock button again to close popup
    act(() => {
      clockBtn.click();
    });

    expect(container.querySelector('.xp-tray-date-popup')).toBeNull();

    act(() => {
      root.unmount();
    });
  });
});

describe('Taskbar Interactive Window Button Behaviors', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    resetTestStore();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      document.body.removeChild(container);
    }
    vi.restoreAllMocks();
  });

  it('clicking active focused window button minimizes it, clicking minimized restores and focuses', () => {
    const { openWindow, focusWindow } = useWindowStore.getState();
    const id1 = openWindow('projects', 'Projects');
    const id2 = openWindow('resume', 'Resume');
    focusWindow(id2);

    const root = createRoot(container);
    act(() => {
      root.render(<Taskbar apps={{}} isStartOpen={false} onToggleStart={() => {}} />);
    });

    // We have 2 taskbar items: Projects and Resume (currently focused)
    const taskbarItems = container.querySelectorAll('.taskbar-item');
    expect(taskbarItems.length).toBe(2);

    const resumeBtn = container.querySelector(`button[data-window-id="${id2}"]`) as HTMLButtonElement;
    expect(resumeBtn).not.toBeNull();
    expect(resumeBtn.classList.contains('active')).toBe(true);

    // 1. Click active window button -> it minimizes
    act(() => {
      resumeBtn.click();
    });

    expect(useWindowStore.getState().windows.find((w) => w.id === id2)?.isMinimized).toBe(true);

    // 2. Click minimized window button -> it restores and focuses
    act(() => {
      resumeBtn.click();
    });

    const restoredWin = useWindowStore.getState().windows.find((w) => w.id === id2);
    expect(restoredWin?.isMinimized).toBe(false);
    expect(useWindowStore.getState().focusedWindowId).toBe(id2);

    // 3. Click inactive visible window button (Projects) -> it focuses Projects
    const projectsBtn = container.querySelector(`button[data-window-id="${id1}"]`) as HTMLButtonElement;
    expect(projectsBtn).not.toBeNull();

    act(() => {
      projectsBtn.click();
    });

    expect(useWindowStore.getState().focusedWindowId).toBe(id1);

    act(() => {
      root.unmount();
    });
  });
});
