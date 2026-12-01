// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useWindowStore } from '../../os/windowStore';
import { SystemInfoApp } from './SystemInfoApp';

describe('SystemInfoApp Component', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it('renders General tab with candidate name, education, and OS info', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<SystemInfoApp />);
    });

    expect(container.textContent).toContain('Microsoft Windows XP Professional');
    expect(container.textContent).toContain('Josiah Saji');
    expect(container.textContent).toContain('Saintgits College of Engineering');
    expect(container.textContent).toContain('Robotics & Automation (2025)');
    expect(container.textContent).toContain('Evolve Robotics');

    await act(async () => {
      root.unmount();
    });
  });

  it('switches to Device Manager tab and displays verified hardware', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<SystemInfoApp />);
    });

    const hwTab = Array.from(container.querySelectorAll<HTMLButtonElement>('.system-info-tab-btn'))
      .find((b) => b.textContent?.includes('Device Manager'));
    expect(hwTab).toBeDefined();

    await act(async () => {
      hwTab?.click();
    });

    expect(container.textContent).toContain('ESP32 Dual-Core');
    expect(container.textContent).toContain('Slamtec RPLIDAR A1');
    expect(container.textContent).toContain('MPU6050');
    expect(container.textContent).toContain('24V-Class LiFePO4');

    await act(async () => {
      root.unmount();
    });
  });

  it('switches to Robotics Environment tab and displays ROS 2 variables', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<SystemInfoApp />);
    });

    const rosTab = Array.from(container.querySelectorAll<HTMLButtonElement>('.system-info-tab-btn'))
      .find((b) => b.textContent?.includes('Robotics Environment'));
    expect(rosTab).toBeDefined();

    await act(async () => {
      rosTab?.click();
    });

    expect(container.textContent).toContain('ROS_DISTRO');
    expect(container.textContent).toContain('jazzy');
    expect(container.textContent).toContain('rmw_cyclonedds_cpp');
    expect(container.textContent).toContain('500');

    await act(async () => {
      root.unmount();
    });
  });

  it('closes the System Properties window by window.id when OK is clicked', async () => {
    useWindowStore.setState({ windows: [], focusedWindowId: null });
    useWindowStore.getState().openWindow('system-info', 'System Properties');
    expect(useWindowStore.getState().windows).toHaveLength(1);

    const root = createRoot(container);
    await act(async () => {
      root.render(<SystemInfoApp />);
    });

    const okBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'OK',
    );
    expect(okBtn).toBeDefined();

    await act(async () => {
      okBtn?.click();
    });

    expect(useWindowStore.getState().windows).toHaveLength(0);

    await act(async () => {
      root.unmount();
    });
  });
});
