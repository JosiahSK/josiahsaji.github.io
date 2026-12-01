// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RecruiterModeApp } from './RecruiterModeApp';

describe('RecruiterModeApp Component', () => {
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

  it('renders executive identity, education, and current employer', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<RecruiterModeApp />);
    });

    expect(container.textContent).toContain('Josiah Saji');
    expect(container.textContent).toContain('Saintgits College of Engineering');
    expect(container.textContent).toContain('Robotics & Automation');
    expect(container.textContent).toContain('2025');
    expect(container.textContent).toContain('Evolve Robotics');
    expect(container.textContent).toContain('Download Résumé (PDF)');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders verified skills and project cards', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<RecruiterModeApp />);
    });

    expect(container.textContent).toContain('ROS 2');
    expect(container.textContent).toContain('micro-ROS');
    expect(container.textContent).toContain('ESP32');
    expect(container.textContent).toContain('RPLIDAR A1');
    expect(container.textContent).toContain('Agricultural Tilling Robot');
    expect(container.textContent).toContain('NIVA');

    const downloadLink = container.querySelector<HTMLAnchorElement>('a[download]');
    expect(downloadLink).not.toBeNull();
    expect(downloadLink?.getAttribute('href')).toContain('assets/resume/resume.pdf');

    await act(async () => {
      root.unmount();
    });
  });
});
