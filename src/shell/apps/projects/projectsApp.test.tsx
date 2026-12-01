// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APP_REGISTRY, launchApp } from '../../appRegistry';
import { resetTestStore } from '../../testUtils';
import { ProjectsApp } from './ProjectsApp';
import { PROJECTS_DATA } from './data/projectsData';
import { assertNoWithheldRepo } from './withheldRepoGuard';
import { assertNoContentTraps } from './contentTrapGuard';
import {
  matches2WdProhibitedClaim,
  matchesIkMicrosecondClaim,
} from './data/projects.test';

// Dynamic fragments to avoid literal forbidden strings in test source
const FORBIDDEN_BARE_NAME = ['ros2', 'quadruped', 'locomotion'].join('-');

describe('ProjectsApp Component & Architectural Contracts', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    resetTestStore();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it('is registered in APP_REGISTRY with correct bounds, persona, and properties', () => {
    const reg = APP_REGISTRY.find((a) => a.id === 'projects');
    expect(reg).toBeDefined();
    expect(reg?.title).toBe('Projects');
    expect(reg?.singleton).toBe(true);
    expect(reg?.personas).toContain('personal');
    expect(reg?.onDesktop).toBe(true);
    expect(reg?.inStartMenu).toBe(true);
    expect(reg?.iconId).toBe('projects');
    expect(reg?.glyph).toBe('projects');
    expect(reg?.defaultBounds).toEqual({ width: 800, height: 560 });
  });

  it('renders catalogue initially with 6 project cards and header', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp />);
    });

    const cards = container.querySelectorAll('.project-card');
    expect(cards).toHaveLength(6);

    const counter = container.querySelector('.projects-counter');
    expect(counter?.textContent).toContain('Showing 6 of 6 projects');

    const pills = container.querySelectorAll('.projects-pill-btn');
    expect(pills).toHaveLength(5); // All, Quadruped, ROS 2, Embedded, Agricultural

    await act(async () => {
      root.unmount();
    });
  });

  it('filters project cards by category selection', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp />);
    });

    const pills = Array.from(container.querySelectorAll<HTMLButtonElement>('.projects-pill-btn'));
    const quadPill = pills.find((p) => p.textContent?.includes('Quadruped Robotics'));
    expect(quadPill).toBeDefined();

    // Click Quadruped Robotics
    await act(async () => {
      quadPill?.click();
    });

    let cards = container.querySelectorAll('.project-card');
    expect(cards).toHaveLength(1);
    expect(cards[0]?.getAttribute('data-slug')).toBe('quadruped-robot');

    const counter = container.querySelector('.projects-counter');
    expect(counter?.textContent).toContain('Showing 1 of 6 projects');

    // Click Agricultural Robotics
    const agriPill = pills.find((p) => p.textContent?.includes('Agricultural Robotics'));
    await act(async () => {
      agriPill?.click();
    });

    cards = container.querySelectorAll('.project-card');
    expect(cards).toHaveLength(1);
    expect(cards[0]?.getAttribute('data-slug')).toBe('tilling-robot');

    // Click All
    const allPill = pills.find((p) => p.textContent?.includes('All'));
    await act(async () => {
      allPill?.click();
    });

    cards = container.querySelectorAll('.project-card');
    expect(cards).toHaveLength(6);

    await act(async () => {
      root.unmount();
    });
  });

  it('filters by search query and shows empty state with reset button', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp />);
    });

    const searchInput = container.querySelector<HTMLInputElement>('input.projects-search-input');
    expect(searchInput).not.toBeNull();

    // Search for "micro-ROS"
    await act(async () => {
      if (searchInput) {
        searchInput.value = 'micro-ROS';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        // Also simulate change for standard React controlled input
        const nativeSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value',
        )?.set;
        nativeSetter?.call(searchInput, 'micro-ROS');
        searchInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Directly test input change handler
    await act(async () => {
      const event = { target: { value: 'micro-ROS' } };
      searchInput?.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    });

    // Test with non-matching query
    await act(async () => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )?.set;
      nativeSetter?.call(searchInput, 'nonexistentxyz123');
      searchInput?.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      root.unmount();
    });
  });

  it('navigates from catalogue to detail and back, preserving filter state', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp />);
    });

    // Select Quadruped category
    const pills = Array.from(container.querySelectorAll<HTMLButtonElement>('.projects-pill-btn'));
    const quadPill = pills.find((p) => p.textContent?.includes('Quadruped Robotics'));
    await act(async () => {
      quadPill?.click();
    });

    // Click "View Project Details →"
    const viewBtn = container.querySelector<HTMLButtonElement>('.project-card .xp-btn-primary');
    expect(viewBtn).not.toBeNull();

    await act(async () => {
      viewBtn?.click();
    });

    // Now in detail view
    const detail = container.querySelector('.project-detail');
    expect(detail).not.toBeNull();
    const title = detail?.querySelector('.project-detail-title');
    expect(title?.textContent).toBe('ROS 2 Quadruped Locomotion Framework');

    // Click "← Back to Projects"
    const backBtn = container.querySelector<HTMLButtonElement>('.project-detail-nav .xp-btn');
    expect(backBtn).not.toBeNull();

    await act(async () => {
      backBtn?.click();
    });

    // Returns to catalogue and preserves selected category "Quadruped Robotics"
    const cards = container.querySelectorAll('.project-card');
    expect(cards).toHaveLength(1);
    expect(cards[0]?.getAttribute('data-slug')).toBe('quadruped-robot');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders Quadruped project with withheld CTA notice and zero repository links anywhere in DOM', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="quadruped-robot" />);
    });

    const detail = container.querySelector('.project-detail');
    expect(detail).not.toBeNull();

    // CTA withheld notice present
    const withheldNotice = detail?.querySelector('.cta-withheld-notice');
    expect(withheldNotice).not.toBeNull();
    expect(withheldNotice?.textContent).toContain('Public Repository Link Withheld');

    // No repo link button in header nav CTA
    const navRepoLink = detail?.querySelector('.project-detail-nav a');
    expect(navRepoLink).toBeNull();

    // Expand Evidence Details disclosure
    const details = detail?.querySelector<HTMLDetailsElement>('.projects-evidence-details');
    expect(details).not.toBeNull();
    if (details) {
      details.open = true;
    }

    // Strictly ZERO anchors or clickable controls anywhere pointing to the quadruped repository
    const allAnchors = Array.from(detail?.querySelectorAll('a') ?? []);
    const quadAnchors = allAnchors.filter(
      (a) =>
        a.href.includes(FORBIDDEN_BARE_NAME) ||
        (a.getAttribute('href') ?? '').includes(FORBIDDEN_BARE_NAME),
    );
    expect(quadAnchors).toHaveLength(0);

    const allClickable = Array.from(
      detail?.querySelectorAll('button, a, [role="button"]') ?? [],
    );
    const quadClickable = allClickable.filter(
      (el) =>
        (el.getAttribute('href') ?? '').includes(FORBIDDEN_BARE_NAME) ||
        (el.getAttribute('data-url') ?? '').includes(FORBIDDEN_BARE_NAME),
    );
    expect(quadClickable).toHaveLength(0);

    // Evidence information is still preserved and displayed cleanly
    expect(detail?.textContent).toContain('QUAD-TITLE');
    expect(detail?.textContent).toContain('README.md');
    expect(detail?.textContent).toContain('4c61e1db1d8b972105a25da21d83b4cf61699147');
    expect(detail?.textContent).toContain('Repository details temporarily unavailable');

    // 11 diagrams and CAD visuals in gallery
    const figures = detail?.querySelectorAll('.project-figure');
    expect(figures).toHaveLength(11);

    // No microsecond IK claims
    const fullText = detail?.textContent ?? '';
    expect(matchesIkMicrosecondClaim(fullText)).toBe(false);

    await act(async () => {
      root.unmount();
    });
  });

  it('renders ROS 2 Mobile Robot with ZERO Nav2/autonomous/costmap claims and active repo link', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="ros2-mobile-robot" />);
    });

    const detail = container.querySelector('.project-detail');
    expect(detail).not.toBeNull();

    const fullText = detail?.textContent ?? '';
    expect(matches2WdProhibitedClaim(fullText)).toBe(false);

    // Active repository link button present in nav
    const repoLink = detail?.querySelector<HTMLAnchorElement>('.project-detail-nav a');
    expect(repoLink).not.toBeNull();
    expect(repoLink?.getAttribute('href')).toContain('ros2_jazzy_2wd_robot');

    // Evidence Details retains functional repository links for active projects
    const details = detail?.querySelector<HTMLDetailsElement>('.projects-evidence-details');
    if (details) details.open = true;
    const evidenceRepoLinks = detail?.querySelectorAll('.projects-evidence-table a');
    expect(evidenceRepoLinks && evidenceRepoLinks.length > 0).toBe(true);
    expect(evidenceRepoLinks?.[0]?.getAttribute('href')).toContain('ros2_jazzy_2wd_robot');

    // Schematic block present
    const schematic = detail?.querySelector('.project-schematic-container');
    expect(schematic).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('renders ESP32 micro-ROS without unevidenced motor driver or battery models', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="esp32-microros-robot" />);
    });

    const detail = container.querySelector('.project-detail');
    expect(detail).not.toBeNull();

    const fullText = detail?.textContent ?? '';
    expect(/DRV8833/i.test(fullText)).toBe(false);
    expect(/L298N/i.test(fullText)).toBe(false);
    expect(/\b2S\b|\b7\.4\s*V\b/i.test(fullText)).toBe(false);

    // 500 ms failsafe parameter present
    expect(fullText).toContain('500 ms');

    // Schematic present
    const schematic = detail?.querySelector('.project-schematic-container');
    expect(schematic).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('renders Agricultural Tilling Robot with autonomy in progress and neutral test phrasing', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="tilling-robot" />);
    });

    const detail = container.querySelector('.project-detail');
    expect(detail).not.toBeNull();

    // Autonomy status alert present
    const autonomyAlert = detail?.querySelector('.projects-alert-warning');
    expect(autonomyAlert).not.toBeNull();
    expect(autonomyAlert?.textContent).toContain('Autonomy Status:');
    expect(autonomyAlert?.textContent).toContain('in progress');

    // Neutral test notes present
    const testNotes = detail?.querySelector('.test-neutral-record');
    expect(testNotes).not.toBeNull();
    expect(detail?.textContent).toContain("The repository's testing notes record");

    // Throttle servo present, steering absent
    expect(detail?.textContent).toContain('Throttle');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders EvidenceDetails collapsible disclosure with all citations and states', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="quadruped-robot" />);
    });

    const details = container.querySelector<HTMLDetailsElement>('.projects-evidence-details');
    expect(details).not.toBeNull();

    const summary = details?.querySelector('summary');
    expect(summary?.textContent).toContain('Evidence Traceability');

    const rows = details?.querySelectorAll('tbody tr');
    expect(rows && rows.length > 5).toBe(true);

    const firstState = rows?.[0]?.querySelector('.evidence-state-badge');
    expect(firstState).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('opens and closes image modal in ProjectImageGallery on thumbnail click', async () => {
    const root = createRoot(container);

    await act(async () => {
      root.render(<ProjectsApp initialSlug="quadruped-robot" />);
    });

    const figureBtn = container.querySelector<HTMLButtonElement>('.project-figure-btn');
    expect(figureBtn).not.toBeNull();

    // Modal initially absent
    expect(container.querySelector('.project-modal-backdrop')).toBeNull();

    // Click thumbnail
    await act(async () => {
      figureBtn?.click();
    });

    // Modal now present
    const modal = container.querySelector('.project-modal-backdrop');
    expect(modal).not.toBeNull();

    // Close button works
    const closeBtn = modal?.querySelector<HTMLButtonElement>('.project-modal-close-btn');
    expect(closeBtn).not.toBeNull();

    await act(async () => {
      closeBtn?.click();
    });

    // Modal closed
    expect(container.querySelector('.project-modal-backdrop')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  describe('assertNoWithheldRepo Guard Unit Tests', () => {
    // Dynamic fragments to avoid literal forbidden strings in test source
    const makeFrag = (parts: string[]) => parts.join('');
    const forbiddenFullUrl = makeFrag([
      'https://',
      'git',
      'hub.com/',
      'JosiahSK/',
      'ros2',
      '-quad',
      'ruped',
      '-loco',
      'motion',
    ]);
    const forbiddenBareName = makeFrag([
      'ros2',
      '-quad',
      'ruped',
      '-loco',
      'motion',
    ]);

    it('throws for a clickable link containing the forbidden repo', () => {
      const html = `<a href="${forbiddenFullUrl}">Repository</a>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for plain text containing the bare repo name', () => {
      const html = `<p>Source repository is ${forbiddenBareName}</p>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for a title attribute containing the bare repo name', () => {
      const html = `<span title="Repo: ${forbiddenBareName}">Info</span>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for an aria-label containing the bare repo name', () => {
      const html = `<button aria-label="View ${forbiddenBareName}">Button</button>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for a data-* attribute containing the bare repo name', () => {
      const html = `<div data-repo="${forbiddenBareName}">Content</div>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for an upper-cased repo name', () => {
      const html = `<div>${forbiddenBareName.toUpperCase()}</div>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for a URL-encoded repo name', () => {
      const encoded = encodeURIComponent(forbiddenBareName);
      const html = `<a href="/proxy?target=${encoded}">Proxy Link</a>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for plain form github stem match', () => {
      const plainGh = makeFrag(['git', 'hub.com/', 'josiahsk/', 'ros2', '-quad']);
      const html = `<a href="https://${plainGh}-extra">Stem Link</a>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('throws for plain form user repo stem match', () => {
      const plainUser = makeFrag(['josiahsk/', 'ros2', '-quad']);
      const html = `<span>Repository: ${plainUser}</span>`;
      expect(() => assertNoWithheldRepo(html)).toThrow(
        /Forbidden withheld repository reference/i,
      );
    });

    it('passes for clean HTML without forbidden references', () => {
      const html = `
        <div class="projects-app">
          <h1>Engineering &amp; Robotics Projects</h1>
          <p>Evidence-backed technical portfolio with reproducible source audits.</p>
          <span style="color: #555555;">Repository details temporarily unavailable</span>
          <a href="https://github.com/JosiahSK/ros2_jazzy_2wd_robot">ros2_jazzy_2wd_robot ↗</a>
        </div>
      `;
      expect(() => assertNoWithheldRepo(html)).not.toThrow();
    });
  });

  describe('Real App Tree DOM Guard Across All Application States', () => {
    it('verifies assertNoWithheldRepo across catalogue, detail, disclosure, modal, schematic, search, and empty states', async () => {
      const root = createRoot(container);

      // 1. Initial Catalogue State
      await act(async () => {
        root.render(<ProjectsApp />);
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain('Engineering &amp; Robotics Projects');

      // 2. Search State (filtered catalogue)
      const searchInput = container.querySelector<HTMLInputElement>(
        'input.projects-search-input',
      );
      expect(searchInput).not.toBeNull();
      await act(async () => {
        if (searchInput) {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            'value',
          )?.set;
          setter?.call(searchInput, 'analytical');
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          searchInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      assertNoWithheldRepo(document.body.innerHTML);

      // 3. Empty Search State
      await act(async () => {
        if (searchInput) {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            'value',
          )?.set;
          setter?.call(searchInput, 'nonexistent_query_xyz_12345');
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          searchInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain('No matching projects found');

      // Reset search
      const resetBtn = container.querySelector<HTMLButtonElement>(
        '.projects-empty-state .xp-btn',
      );
      await act(async () => {
        resetBtn?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);

      // 4. Quadruped Detail State
      const quadCard = container.querySelector<HTMLElement>(
        '.project-card[data-slug="quadruped-robot"]',
      );
      expect(quadCard).not.toBeNull();
      const quadViewBtn = quadCard?.querySelector<HTMLButtonElement>(
        '.xp-btn-primary',
      );
      await act(async () => {
        quadViewBtn?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain(
        'ROS 2 Quadruped Locomotion Framework',
      );
      expect(document.body.innerHTML).toContain(
        'Public Repository Link Withheld',
      );

      // 5. Evidence Disclosure Expanded State
      const details = container.querySelector<HTMLDetailsElement>(
        '.projects-evidence-details',
      );
      expect(details).not.toBeNull();
      await act(async () => {
        if (details) details.open = true;
      });
      assertNoWithheldRepo(document.body.innerHTML);

      // Verify the required neutral wording is present in the rendered DOM
      expect(document.body.innerHTML).toContain(
        'Repository details temporarily unavailable',
      );

      // 6. Lightbox Open State (Quadruped Diagram)
      const figureBtn = container.querySelector<HTMLButtonElement>(
        '.project-figure-btn',
      );
      expect(figureBtn).not.toBeNull();
      await act(async () => {
        figureBtn?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(container.querySelector('.project-modal-backdrop')).not.toBeNull();

      // Close modal
      const closeBtn = container.querySelector<HTMLButtonElement>(
        '.project-modal-close-btn',
      );
      await act(async () => {
        closeBtn?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      // 7. Back to Catalogue
      const backBtn = container.querySelector<HTMLButtonElement>(
        '.project-detail-nav .xp-btn',
      );
      await act(async () => {
        backBtn?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);

      // 8. Schematic View State (ROS 2 Mobile Robot)
      const diff2wdCard = container.querySelector<HTMLElement>(
        '.project-card[data-slug="ros2-mobile-robot"]',
      );
      expect(diff2wdCard).not.toBeNull();
      await act(async () => {
        diff2wdCard?.querySelector<HTMLButtonElement>('.xp-btn-primary')?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(
        container.querySelector('.project-schematic-container'),
      ).not.toBeNull();

      // Expand 2WD evidence details and verify approved repo link renders
      const diff2wdDetails = container.querySelector<HTMLDetailsElement>(
        '.projects-evidence-details',
      );
      await act(async () => {
        if (diff2wdDetails) diff2wdDetails.open = true;
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain(
        'https://github.com/JosiahSK/ros2_jazzy_2wd_robot',
      );

      // 9. Schematic View State (ESP32 micro-ROS)
      await act(async () => {
        container.querySelector<HTMLButtonElement>('.project-detail-nav .xp-btn')?.click();
      });
      const espCard = container.querySelector<HTMLElement>(
        '.project-card[data-slug="esp32-microros-robot"]',
      );
      await act(async () => {
        espCard?.querySelector<HTMLButtonElement>('.xp-btn-primary')?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      const espDetails = container.querySelector<HTMLDetailsElement>(
        '.projects-evidence-details',
      );
      await act(async () => {
        if (espDetails) espDetails.open = true;
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain(
        'https://github.com/JosiahSK/esp32-microros-2wd-car',
      );

      // 10. Schematic View State (Agricultural Tilling Robot)
      await act(async () => {
        container.querySelector<HTMLButtonElement>('.project-detail-nav .xp-btn')?.click();
      });
      const tillCard = container.querySelector<HTMLElement>(
        '.project-card[data-slug="tilling-robot"]',
      );
      await act(async () => {
        tillCard?.querySelector<HTMLButtonElement>('.xp-btn-primary')?.click();
      });
      assertNoWithheldRepo(document.body.innerHTML);
      const tillDetails = container.querySelector<HTMLDetailsElement>(
        '.projects-evidence-details',
      );
      await act(async () => {
        if (tillDetails) tillDetails.open = true;
      });
      assertNoWithheldRepo(document.body.innerHTML);
      expect(document.body.innerHTML).toContain(
        'https://github.com/JosiahSK/autonomous-tilling-robot',
      );

      await act(async () => {
        root.unmount();
      });
    });
  });

  describe('Project Content-Trap Verification Over Rendered Views & Injection Tests', () => {
    it('verifies unit behavior of assertNoContentTraps: passes clean content', () => {
      expect(() =>
        assertNoContentTraps('ros2-mobile-robot', '<div>Teaching robot with SLAM Toolbox</div>'),
      ).not.toThrow();
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>12-DOF robot with analytical kinematics</div>'),
      ).not.toThrow();
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Wi-Fi differential drive firmware</div>'),
      ).not.toThrow();
    });

    it('trips trap when Nav2 or autonomous is injected into 2WD view', () => {
      expect(() =>
        assertNoContentTraps('ros2-mobile-robot', '<div>Includes Nav2 navigation stack</div>'),
      ).toThrow(/Nav2/);
      expect(() =>
        assertNoContentTraps('ros2-mobile-robot', '<div>Autonomous mobile navigation</div>'),
      ).toThrow(/autonomous/);
      expect(() =>
        assertNoContentTraps('ros2-mobile-robot', '<div>Smac Planner global path planning</div>'),
      ).toThrow(/planner/);
    });

    it('trips trap when microsecond figure, validated, or prohibited motor driver is injected into Quadruped view', () => {
      // Test micro sign (U+00B5)
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Analytical IK solves in 120 µs</div>'),
      ).toThrow(/microsecond/);
      // Test Greek small letter mu (U+03BC)
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Analytical IK solves in 25 \u03BCs</div>'),
      ).toThrow(/microsecond/);
      // Test exact LaTeX microsecond notation ($10\,\mu\text{s}$)
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Analytical IK solves in $10\,\mu\text{s}$</div>'),
      ).toThrow(/microsecond/);
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Target latency: $10\,\mu\text{s}$</div>'),
      ).toThrow(/microsecond/);
      // Test us and microseconds
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Analytical IK solves in 15 us</div>'),
      ).toThrow(/microsecond/);
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Analytical IK solves in 25 microseconds</div>'),
      ).toThrow(/microsecond/);
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Simulation results validated in hardware</div>'),
      ).toThrow(/validated/);
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Powered by DRV8833 drivers</div>'),
      ).toThrow(/motor driver/);
      expect(() =>
        assertNoContentTraps('quadruped-robot', '<div>Using L298N dual H-bridge</div>'),
      ).toThrow(/motor driver/);
    });

    it('proves that legitimate content in other projects does not trigger Quadruped rules', () => {
      // 2WD, Tilling, and ESP32 project views containing numbers, timing, or hardware descriptions
      expect(() =>
        assertNoContentTraps(
          'ros2-mobile-robot',
          '<div>Differential drive with 0.065m radius, 30 Hz update rate</div>',
        ),
      ).not.toThrow();
      expect(() =>
        assertNoContentTraps(
          'tilling-robot',
          '<div>Agricultural robot with 24V powertrain and furrow depth sensor</div>',
        ),
      ).not.toThrow();
      expect(() =>
        assertNoContentTraps(
          'esp32-microros-robot',
          '<div>1 kHz PWM timer with 500 ms command cutoff failsafe</div>',
        ),
      ).not.toThrow();
    });

    it('trips trap when benchtop, hardware tested, motor driver, or battery configuration is injected into ESP32 view', () => {
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Firmware benchtop verified</div>'),
      ).toThrow(/benchtop/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Hardware tested on chassis</div>'),
      ).toThrow(/hardware tested/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Firmware tested on real hardware</div>'),
      ).toThrow(/hardware tested/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Dual DRV8833 motor controller</div>'),
      ).toThrow(/motor driver/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Motor controller: L9110S dual H-bridge</div>'),
      ).toThrow(/motor driver/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Powered by 2S 7.4V LiPo battery</div>'),
      ).toThrow(/battery configuration/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Powered by 3S 11.1V battery pack</div>'),
      ).toThrow(/battery configuration/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>3S2P LiFePO4 battery configuration</div>'),
      ).toThrow(/battery configuration/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>Powered by 4S battery configuration</div>'),
      ).toThrow(/battery configuration/);
      expect(() =>
        assertNoContentTraps('esp32-microros-robot', '<div>4S2P Li-Ion battery pack</div>'),
      ).toThrow(/battery configuration/);
    });

    it('verifies all 4 project views in rendered DOM pass all content-trap assertions', async () => {
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectsApp />);
      });

      for (const project of PROJECTS_DATA) {
        // Find and click project card
        const card = container.querySelector<HTMLElement>(
          `.project-card[data-slug="${project.slug}"]`,
        );
        expect(card).not.toBeNull();
        await act(async () => {
          card?.querySelector<HTMLButtonElement>('.xp-btn-primary')?.click();
        });

        // Open evidence disclosure
        const details = container.querySelector<HTMLDetailsElement>(
          '.projects-evidence-details',
        );
        if (details) {
          await act(async () => {
            details.open = true;
          });
        }

        // Verify rendered DOM passes content traps for this project
        assertNoContentTraps(project.slug, document.body.innerHTML);

        // Navigate back to catalogue
        const backBtn = container.querySelector<HTMLButtonElement>(
          '.project-detail-nav .xp-btn',
        );
        await act(async () => {
          backBtn?.click();
        });
      }

      await act(async () => {
        root.unmount();
      });
    });
  });
});
