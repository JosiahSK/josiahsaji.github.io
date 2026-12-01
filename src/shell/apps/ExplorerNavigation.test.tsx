// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MyComputerApp } from './MyComputerApp';
import { RecycleBinApp } from './RecycleBinApp';
import { ControlPanelApp } from './ControlPanelApp';

describe('Explorer Genuine Navigation History & Semantics', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it('1. Initial root state: Back, Forward, and Up are strictly disabled at My Computer', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MyComputerApp />);
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');
    const address = container.querySelector('.xp-address-text');

    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(true);
    expect(address?.textContent).toBe('My Computer');

    await act(async () => {
      root.unmount();
    });
  });

  it('2. Navigating to a child location creates a history entry and enables Back and Up', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MyComputerApp />);
    });

    // Find Local Disk (C:) folder item and double-click to navigate
    const cDriveItem = Array.from(container.querySelectorAll<HTMLElement>('.xp-folder-item, .xp-computer-details-row')).find((el) =>
      el.textContent?.includes('Local Disk (C:)')
    );
    expect(cDriveItem).toBeDefined();

    await act(async () => {
      cDriveItem?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');
    const address = container.querySelector('.xp-address-text');

    expect(backBtn?.disabled).toBe(false);
    expect(fwdBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(false);
    expect(address?.textContent).toBe('C:\\');
    expect(container.textContent).toContain('ros2_ws');
    expect(container.textContent).toContain('Documents and Settings');

    await act(async () => {
      root.unmount();
    });
  });

  it('3. Up button navigates to actual parent location (My Computer)', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MyComputerApp />);
    });

    // Navigate to C:
    const cDriveItem = Array.from(container.querySelectorAll<HTMLElement>('.xp-folder-item')).find((el) =>
      el.textContent?.includes('Local Disk (C:)')
    );
    await act(async () => {
      cDriveItem?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });

    expect(container.querySelector('.xp-address-text')?.textContent).toBe('C:\\');

    // Click Up button
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');
    expect(upBtn?.disabled).toBe(false);

    await act(async () => {
      upBtn?.click();
    });

    expect(container.querySelector('.xp-address-text')?.textContent).toBe('My Computer');
    // At root, Up is now disabled, but Back is enabled
    expect(container.querySelector<HTMLButtonElement>('button[title="Up"]')?.disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('button[title="Back"]')?.disabled).toBe(false);

    await act(async () => {
      root.unmount();
    });
  });

  it('4. Back and Forward history navigation and truncation', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MyComputerApp />);
    });

    // 1. Navigate to C:
    const cDrive = Array.from(container.querySelectorAll<HTMLElement>('.xp-folder-item')).find((el) =>
      el.textContent?.includes('Local Disk (C:)')
    );
    await act(async () => {
      cDrive?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
    expect(container.querySelector('.xp-address-text')?.textContent).toBe('C:\\');

    // 2. Click Back -> should return to My Computer
    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    await act(async () => {
      backBtn?.click();
    });
    expect(container.querySelector('.xp-address-text')?.textContent).toBe('My Computer');
    expect(container.querySelector<HTMLButtonElement>('button[title="Back"]')?.disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('button[title="Forward"]')?.disabled).toBe(false);

    // 3. Click Forward -> should return to C:
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    await act(async () => {
      fwdBtn?.click();
    });
    expect(container.querySelector('.xp-address-text')?.textContent).toBe('C:\\');
    expect(container.querySelector<HTMLButtonElement>('button[title="Forward"]')?.disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('button[title="Back"]')?.disabled).toBe(false);

    // 4. Click Back again to My Computer
    await act(async () => {
      backBtn?.click();
    });
    expect(container.querySelector('.xp-address-text')?.textContent).toBe('My Computer');

    // 5. Navigate to Shared Documents -> should truncate C: from forward history
    const sharedItem = Array.from(container.querySelectorAll<HTMLElement>('.xp-folder-item')).find((el) =>
      el.textContent?.includes('Shared Documents')
    );
    await act(async () => {
      sharedItem?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });

    expect(container.querySelector('.xp-address-text')?.textContent).toBe('C:\\Documents and Settings\\All Users\\Documents');
    expect(container.querySelector<HTMLButtonElement>('button[title="Forward"]')?.disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('button[title="Back"]')?.disabled).toBe(false);

    await act(async () => {
      root.unmount();
    });
  });

  it('5. Search, Folders, and ViewMode changes do NOT pollute navigation history', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MyComputerApp />);
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const searchBtn = container.querySelector<HTMLButtonElement>('button[title="Search"]');
    const foldersBtn = container.querySelector<HTMLButtonElement>('button[title="Folders"]');
    const viewsBtn = container.querySelector<HTMLButtonElement>('button[title="Views"]');

    // Toggle Search
    await act(async () => {
      searchBtn?.click();
    });
    expect(container.querySelector('.xp-search-input')).not.toBeNull();
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);

    // Close Search
    await act(async () => {
      searchBtn?.click();
    });
    expect(container.querySelector('.xp-search-input')).toBeNull();
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);

    // Toggle Folders
    await act(async () => {
      foldersBtn?.click();
    });
    expect(container.querySelector('.xp-folder-tree')).not.toBeNull();
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);

    // Close Folders
    await act(async () => {
      foldersBtn?.click();
    });
    expect(container.querySelector('.xp-folder-tree')).toBeNull();
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);

    // Switch View Mode to Details
    await act(async () => {
      viewsBtn?.click();
    });
    const detItem = Array.from(container.querySelectorAll<HTMLElement>('.xp-toolbar-views-menu-item')).find((el) =>
      el.textContent?.includes('Details')
    );
    await act(async () => {
      detItem?.click();
    });
    expect(container.querySelector('.xp-computer-details-table')).not.toBeNull();
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);

    await act(async () => {
      root.unmount();
    });
  });

  it('6. Recycle Bin: Back, Forward, and Up are strictly disabled at root', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<RecycleBinApp />);
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');

    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(true);

    await act(async () => {
      root.unmount();
    });
  });

  it('7. Control Panel: Up is disabled; switching Category/Classic view does not pollute history', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<ControlPanelApp />);
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const fwdBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');

    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(true);

    // Switch to Classic View via task link
    const switchBtn = container.querySelector<HTMLButtonElement>('.xp-cp-link-btn');
    await act(async () => {
      switchBtn?.click();
    });

    expect(container.querySelector('.xp-cp-classic-grid')).not.toBeNull();
    // Up, Back, Forward remain disabled
    expect(backBtn?.disabled).toBe(true);
    expect(fwdBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(true);

    await act(async () => {
      root.unmount();
    });
  });
});
