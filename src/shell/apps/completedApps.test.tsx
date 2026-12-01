// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RecycleBinApp } from './RecycleBinApp';
import { ImageViewerApp } from './ImageViewerApp';
import { ServicesApp } from './ServicesApp';
import { ProductsApp } from './ProductsApp';
import { CaseStudiesApp } from './CaseStudiesApp';
import { InternetExplorerApp } from './InternetExplorerApp';

describe('Completed Windows XP Applications', () => {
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

  it('renders RecycleBinApp with files table and empties recycle bin on confirm', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<RecycleBinApp />);
    });

    // Check table headers and rows
    expect(container.textContent).toContain('Recycle Bin');
    expect(container.textContent).toContain('build_gazebo_sim.log');
    expect(container.textContent).toContain('core_dump_quadruped.bin');

    const rows = container.querySelectorAll('.xp-recycle-row');
    expect(rows.length).toBeGreaterThanOrEqual(4);

    // Click "Empty the Recycle Bin" to open confirm dialog
    const emptyBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('.xp-task-link')).find((b) =>
      b.textContent?.includes('Empty the Recycle Bin')
    );
    expect(emptyBtn).toBeDefined();

    await act(async () => {
      emptyBtn?.click();
    });

    expect(container.textContent).toContain('Confirm Multiple File Delete');

    // Click "Yes" to permanently empty
    const yesBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('.xp-dialog-btn')).find((b) =>
      b.textContent?.trim() === 'Yes'
    );
    expect(yesBtn).toBeDefined();

    await act(async () => {
      yesBtn?.click();
    });

    expect(container.textContent).toContain('This folder is empty.');
    expect(container.textContent).toContain('0 object(s)');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders ImageViewerApp and supports zoom and next/previous slide navigation', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<ImageViewerApp />);
    });

    expect(container.textContent).toContain('control_architecture_diagram.png');
    expect(container.textContent).toContain('Quadruped Robot');

    // Click Next slide
    const nextBtn = container.querySelector<HTMLButtonElement>('.xp-iv-btn[title*="Next Image"]');
    expect(nextBtn).not.toBeNull();

    await act(async () => {
      nextBtn?.click();
    });

    expect(container.textContent).toContain('gait_phase_diagram.png');

    // Click Zoom In
    const zoomInBtn = container.querySelector<HTMLButtonElement>('.xp-iv-btn[title*="Zoom In"]');
    expect(zoomInBtn).not.toBeNull();

    await act(async () => {
      zoomInBtn?.click();
    });

    const frame = container.querySelector<HTMLElement>('.xp-iv-image-frame');
    expect(frame?.style.transform).toContain('scale(1.25)');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders ServicesApp with service categories and deliverables', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<ServicesApp />);
    });

    expect(container.textContent).toContain('Robotics Engineering Services');
    expect(container.textContent).toContain('Autonomous Navigation');

    // Switch tab
    const tabs = container.querySelectorAll<HTMLButtonElement>('.xp-company-nav-btn');
    expect(tabs.length).toBeGreaterThanOrEqual(3);

    await act(async () => {
      tabs[1]?.click();
    });

    expect(container.textContent).toContain('micro-ROS');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders ProductsApp with technical specifications and platforms', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<ProductsApp />);
    });

    expect(container.textContent).toContain('Robotics Hardware & Systems Showcase');
    expect(container.textContent).toContain('Autonomous Mobile Robot');
    expect(container.textContent).toContain('Technical Specifications');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders CaseStudiesApp with quantitative metrics and outcomes', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<CaseStudiesApp />);
    });

    expect(container.textContent).toContain('Engineering Case Studies');
    expect(container.textContent).toContain('Agricultural Tilling Robot');
    expect(container.textContent).toContain('23.8V under load');
    expect(container.textContent).toContain('0.3 m/s tested');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders InternetExplorerApp and supports URL navigation and bookmark selection', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<InternetExplorerApp />);
    });

    expect(container.querySelector('.xp-ie-address-input')).not.toBeNull();
    const input = container.querySelector<HTMLInputElement>('.xp-ie-address-input');
    expect(input?.value).toBe('https://github.com/JosiahSK');

    // Click Standard Portfolio bookmark link
    const legacyBookmark = Array.from(container.querySelectorAll<HTMLButtonElement>('.xp-ie-bookmark-link')).find((b) =>
      b.textContent?.includes('Standard Portfolio')
    );
    expect(legacyBookmark).toBeDefined();

    await act(async () => {
      legacyBookmark?.click();
    });

    const iframe = container.querySelector('iframe.xp-ie-iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toContain('legacy/index.html');

    await act(async () => {
      root.unmount();
    });
  });
});
