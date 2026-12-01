// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExplorerToolbar } from './ExplorerToolbar';
import type { ExplorerViewMode } from './ExplorerToolbar';

describe('ExplorerToolbar Component & Actions', () => {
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

  it('renders standard Explorer toolbar with 3 logical groups and authentic buttons', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ExplorerToolbar
          canGoBack={false}
          canGoForward={false}
          canGoUp={true}
          isSearchOpen={false}
          isFoldersOpen={false}
          viewMode="details"
        />
      );
    });

    const toolbar = container.querySelector('.xp-explorer-toolbar');
    expect(toolbar).not.toBeNull();
    expect(toolbar?.getAttribute('role')).toBe('toolbar');

    // 3 groups
    const groups = container.querySelectorAll('.xp-toolbar-group');
    expect(groups.length).toBe(3);

    // Group 1: Navigation (Back, Forward, Up)
    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const forwardBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');
    expect(backBtn).not.toBeNull();
    expect(forwardBtn).not.toBeNull();
    expect(upBtn).not.toBeNull();

    expect(backBtn?.disabled).toBe(true);
    expect(forwardBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(false);

    // Group 2: Tools (Search, Folders)
    const searchBtn = container.querySelector<HTMLButtonElement>('button[title="Search"]');
    const foldersBtn = container.querySelector<HTMLButtonElement>('button[title="Folders"]');
    expect(searchBtn).not.toBeNull();
    expect(foldersBtn).not.toBeNull();

    // Group 3: Views
    const viewsBtn = container.querySelector<HTMLButtonElement>('button[title="Views"]');
    expect(viewsBtn).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('handles navigation actions (Back, Forward, Up) when enabled', async () => {
    const onBack = vi.fn();
    const onForward = vi.fn();
    const onUp = vi.fn();

    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ExplorerToolbar
          canGoBack={true}
          canGoForward={true}
          canGoUp={true}
          onBack={onBack}
          onForward={onForward}
          onUp={onUp}
        />
      );
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const forwardBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');

    expect(backBtn?.disabled).toBe(false);
    expect(forwardBtn?.disabled).toBe(false);

    await act(async () => {
      backBtn?.click();
    });
    expect(onBack).toHaveBeenCalledTimes(1);

    await act(async () => {
      forwardBtn?.click();
    });
    expect(onForward).toHaveBeenCalledTimes(1);

    await act(async () => {
      upBtn?.click();
    });
    expect(onUp).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('toggles Search and Folders active states', async () => {
    const onToggleSearch = vi.fn();
    const onToggleFolders = vi.fn();

    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ExplorerToolbar
          isSearchOpen={true}
          isFoldersOpen={false}
          onToggleSearch={onToggleSearch}
          onToggleFolders={onToggleFolders}
        />
      );
    });

    const searchBtn = container.querySelector<HTMLButtonElement>('button[title="Search"]');
    const foldersBtn = container.querySelector<HTMLButtonElement>('button[title="Folders"]');

    expect(searchBtn?.classList.contains('active')).toBe(true);
    expect(foldersBtn?.classList.contains('active')).toBe(false);

    await act(async () => {
      searchBtn?.click();
    });
    expect(onToggleSearch).toHaveBeenCalledTimes(1);

    await act(async () => {
      foldersBtn?.click();
    });
    expect(onToggleFolders).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('opens Views menu and triggers onChangeViewMode', async () => {
    const onChangeViewMode = vi.fn();

    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ExplorerToolbar
          viewMode="details"
          onChangeViewMode={onChangeViewMode}
          supportedViewModes={['tiles', 'icons', 'list', 'details']}
        />
      );
    });

    const viewsBtn = container.querySelector<HTMLButtonElement>('button[title="Views"]');
    expect(container.querySelector('.xp-toolbar-views-menu')).toBeNull();

    // Click views button to open dropdown
    await act(async () => {
      viewsBtn?.click();
    });

    const menu = container.querySelector('.xp-toolbar-views-menu');
    expect(menu).not.toBeNull();

    const menuItems = container.querySelectorAll('.xp-toolbar-views-menu-item');
    expect(menuItems.length).toBe(4);

    // Select Icons view
    const iconsItem = Array.from(menuItems).find((el) => el.textContent?.includes('Icons'));
    expect(iconsItem).toBeDefined();

    await act(async () => {
      (iconsItem as HTMLElement)?.click();
    });

    expect(onChangeViewMode).toHaveBeenCalledWith('icons');
    // Menu should close
    expect(container.querySelector('.xp-toolbar-views-menu')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('enforces genuine navigation semantics: disables Back, Forward, Up by default without history', async () => {
    const onBack = vi.fn();
    const onForward = vi.fn();
    const onUp = vi.fn();

    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ExplorerToolbar
          onBack={onBack}
          onForward={onForward}
          onUp={onUp}
        />
      );
    });

    const backBtn = container.querySelector<HTMLButtonElement>('button[title="Back"]');
    const forwardBtn = container.querySelector<HTMLButtonElement>('button[title="Forward"]');
    const upBtn = container.querySelector<HTMLButtonElement>('button[title="Up"]');

    expect(backBtn?.disabled).toBe(true);
    expect(forwardBtn?.disabled).toBe(true);
    expect(upBtn?.disabled).toBe(true);

    expect(backBtn?.classList.contains('disabled')).toBe(true);
    expect(forwardBtn?.classList.contains('disabled')).toBe(true);
    expect(upBtn?.classList.contains('disabled')).toBe(true);

    // Clicking disabled buttons does not fire handlers
    await act(async () => {
      backBtn?.click();
      forwardBtn?.click();
      upBtn?.click();
    });

    expect(onBack).not.toHaveBeenCalled();
    expect(onForward).not.toHaveBeenCalled();
    expect(onUp).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
  });
});
