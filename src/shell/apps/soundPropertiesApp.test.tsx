// @vitest-environment happy-dom
// @ts-expect-error react act flag
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundPropertiesApp } from './SoundPropertiesApp';
import { SystemTray } from '../Taskbar';
import { soundManager } from '../../sound/soundManager';
import { useWindowStore } from '../../os/windowStore';

describe('Sound Properties & Volume Tray UI', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    soundManager.__resetForTesting();
    useWindowStore.setState({
      windows: [],
      focusedWindowId: null,
    });
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('renders SoundPropertiesApp with tabs, scheme selector, and program events', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<SoundPropertiesApp />);
    });

    // Verify dialog title / region
    const region = container.querySelector('.xp-sound-properties');
    expect(region).not.toBeNull();

    // Verify tabs
    const tabs = container.querySelectorAll('.xp-sound-tab');
    expect(tabs.length).toBe(2);
    expect(tabs[0]?.textContent).toBe('Sounds');
    expect(tabs[1]?.textContent).toBe('Volume');

    // Verify scheme selector defaults to Windows Default (Authentic XP)
    const select = container.querySelector('.xp-scheme-select') as HTMLSelectElement;
    expect(select).not.toBeNull();
    expect(select.value).toBe('windows-original');
    expect(select.options[0]?.textContent).toBe('Windows Default (Authentic XP)');

    // Verify events list
    const eventItems = container.querySelectorAll('.xp-event-item');
    expect(eventItems.length).toBeGreaterThanOrEqual(15);
    expect(eventItems[0]?.textContent).toContain('Windows Logon');

    // Verify preview button exists
    const playBtn = container.querySelector('.xp-play-btn') as HTMLButtonElement;
    expect(playBtn).not.toBeNull();
    expect(playBtn.disabled).toBe(false);

    act(() => {
      root.unmount();
    });
  });

  it('updates scheme to No Sounds and disables preview button', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<SoundPropertiesApp />);
    });

    const select = container.querySelector('.xp-scheme-select') as HTMLSelectElement;
    act(() => {
      select.value = 'no-sounds';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const playBtn = container.querySelector('.xp-play-btn') as HTMLButtonElement;
    expect(playBtn.disabled).toBe(true);

    const soundInput = container.querySelector('.xp-preview-input') as HTMLInputElement;
    expect(soundInput.value).toBe('(None)');

    act(() => {
      root.unmount();
    });
  });

  it('switches to Volume tab and controls master volume & mute', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<SoundPropertiesApp />);
    });

    const tabs = container.querySelectorAll('.xp-sound-tab');
    const volumeTab = tabs[1] as HTMLButtonElement;

    act(() => {
      volumeTab.click();
    });

    // Check volume slider is rendered
    const slider = container.querySelector('.xp-volume-slider') as HTMLInputElement;
    expect(slider).not.toBeNull();
    expect(slider.value).toBe('0.75');

    // Check mute checkbox
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    const muteCheckbox = checkboxes[0] as HTMLInputElement;
    expect(muteCheckbox).not.toBeNull();
    expect(muteCheckbox.checked).toBe(false);

    act(() => {
      muteCheckbox.click();
    });
    expect(muteCheckbox.checked).toBe(true);

    act(() => {
      root.unmount();
    });
  });

  it('toggles Taskbar systray volume popup and opens Sound Properties', () => {
    const root = createRoot(container);
    act(() => {
      root.render(<SystemTray />);
    });

    // Initially popup is closed
    expect(container.querySelector('.xp-tray-volume-popup')).toBeNull();

    // Find volume button in systray
    const volumeBtn = container.querySelector('.tray-btn') as HTMLButtonElement;
    expect(volumeBtn).not.toBeNull();

    // Click to open popup
    act(() => {
      volumeBtn.click();
    });

    const popup = container.querySelector('.xp-tray-volume-popup');
    expect(popup).not.toBeNull();

    // Verify "Audio Properties..." button opens window
    const propsBtn = container.querySelector('.xp-tray-volume-props-btn') as HTMLButtonElement;
    expect(propsBtn).not.toBeNull();

    act(() => {
      propsBtn.click();
    });

    // Verify window opened in windowStore
    const openedWindows = useWindowStore.getState().windows;
    expect(openedWindows.some((w) => w.appId === 'sound-properties')).toBe(true);

    // Popup closed after clicking properties
    expect(container.querySelector('.xp-tray-volume-popup')).toBeNull();

    act(() => {
      root.unmount();
    });
  });
});
