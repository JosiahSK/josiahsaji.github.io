// @vitest-environment happy-dom
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withBasePath } from '../../../app/basePath';
import { ProjectCard } from './ProjectCard';
import { ProjectImageGallery } from './ProjectImageGallery';
import { ProjectPhotoGallery } from './ProjectPhotoGallery';
import { PROJECTS_DATA } from './data/projectsData';
import { getProjectPrimaryThumbnail } from './data/types';

const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');

function resolvePublicFile(publicPath: string): string {
  return path.resolve(PUBLIC_ROOT, publicPath);
}

describe('Project Image Asset Management & Integration', () => {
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

  describe('Data Mapping, Existence & Deduplication Integrity', () => {
    it('ensures every referenced project photo and image file exists under public/', () => {
      for (const project of PROJECTS_DATA) {
        for (const photo of project.photos ?? []) {
          const fullPath = resolvePublicFile(photo.publicPath);
          expect(fs.existsSync(fullPath), `Missing public photo: ${photo.publicPath}`).toBe(true);
          expect(photo.publicPath).toMatch(/^images\/projects\/[a-z0-9\-_]+\/[a-z0-9\-_.]+\.(jpg|jpeg|png|webp|gif)$/);
          expect(photo.alt.trim().length).toBeGreaterThan(10);
          expect(photo.caption.trim().length).toBeGreaterThan(15);
          expect(photo.viewType).toBeDefined();
        }
        for (const img of project.images) {
          const fullPath = resolvePublicFile(img.publicPath);
          expect(fs.existsSync(fullPath), `Missing public image: ${img.publicPath}`).toBe(true);
          expect(img.alt.trim().length).toBeGreaterThan(10);
          expect(img.caption.trim().length).toBeGreaterThan(15);
        }
      }
    });

    it('contains zero duplicate SHA-256 image files within any project gallery', () => {
      for (const project of PROJECTS_DATA) {
        const seenHashes = new Map<string, string>();
        const allPaths = [
          ...(project.photos ?? []).map((p) => p.publicPath),
          ...project.images.map((i) => i.publicPath),
        ];
        for (const rel of allPaths) {
          const buf = fs.readFileSync(resolvePublicFile(rel));
          const sha = createHash('sha256').update(buf).digest('hex');
          expect(
            seenHashes.has(sha),
            `Duplicate image bytes in ${project.slug}: ${rel} duplicates ${seenHashes.get(sha)}`,
          ).toBe(false);
          seenHashes.set(sha, rel);
        }
      }
    });

    it('selects real photo, technical fallback, or clean null preview per project', () => {
      const quad = PROJECTS_DATA.find((p) => p.slug === 'quadruped-robot')!;
      const ros2 = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;
      const esp = PROJECTS_DATA.find((p) => p.slug === 'esp32-microros-robot')!;
      const till = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;
      const niva = PROJECTS_DATA.find((p) => p.slug === 'niva')!;
      const amr = PROJECTS_DATA.find((p) => p.slug === 'warehouse-amr')!;

      expect(getProjectPrimaryThumbnail(quad)?.publicPath).toBe('images/projects/quadruped-robot/overview.jpg');
      expect(getProjectPrimaryThumbnail(quad)?.isTechnicalVisual).toBe(false);

      expect(getProjectPrimaryThumbnail(till)?.publicPath).toBe('images/projects/tilling-robot/overview.jpg');
      expect(getProjectPrimaryThumbnail(till)?.isTechnicalVisual).toBe(false);

      expect(getProjectPrimaryThumbnail(ros2)?.publicPath).toBe('images/projects/ros2-mobile-robot/slam-mapping.png');
      expect(getProjectPrimaryThumbnail(ros2)?.isTechnicalVisual).toBe(true);
      expect(getProjectPrimaryThumbnail(ros2)?.viewType).toBe('Technical Visual');

      expect(getProjectPrimaryThumbnail(esp)).toBeNull();
      expect(getProjectPrimaryThumbnail(niva)).toBeNull();
      expect(getProjectPrimaryThumbnail(amr)).toBeNull();
    });

    it('resolves correct base path under GitHub Pages subpath for all gallery assets', () => {
      for (const project of PROJECTS_DATA) {
        const allPaths = [
          ...(project.photos ?? []).map((p) => p.publicPath),
          ...project.images.map((i) => i.publicPath),
        ];
        for (const p of allPaths) {
          expect(withBasePath(p, '/josiahsaji.github.io/')).toBe(`/josiahsaji.github.io/${p}`);
          expect(withBasePath(p, '/')).toBe(`/${p}`);
        }
      }
    });

    it('enforces strict directory separation across projects', () => {
      const quad = PROJECTS_DATA.find((p) => p.slug === 'quadruped-robot')!;
      const ros2 = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;
      const till = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;

      for (const p of quad.photos!) {
        expect(p.publicPath).toMatch(/^images\/projects\/quadruped-robot\//);
      }
      for (const i of ros2.images) {
        expect(i.publicPath).toMatch(/^images\/projects\/ros2-mobile-robot\//);
      }
      for (const p of till.photos!) {
        expect(p.publicPath).toMatch(/^images\/projects\/tilling-robot\//);
      }
    });
  });

  describe('ProjectCard Thumbnail Integration', () => {
    it('renders project thumbnail image for projects with genuine visuals', async () => {
      const project = PROJECTS_DATA.find((p) => p.slug === 'quadruped-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={project} onSelect={() => {}} />);
      });

      const img = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('src')).toBe(withBasePath(project.photos![0]!.publicPath));
      expect(img?.getAttribute('alt')).toBe(project.photos![0]!.alt);

      await act(async () => {
        root.unmount();
      });
    });

    it('renders technical fallback thumbnail with contain framing for ROS 2 2WD', async () => {
      const ros2 = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={ros2} onSelect={() => {}} />);
      });

      const img = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img--contain');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('src')).toBe(withBasePath(ros2.images[0]!.publicPath));

      await act(async () => {
        root.unmount();
      });
    });

    it('renders clean neutral preview with zero img requests when no photos or visuals exist', async () => {
      const esp = PROJECTS_DATA.find((p) => p.slug === 'esp32-microros-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={esp} onSelect={() => {}} />);
      });

      expect(container.querySelector('.project-card-thumbnail-neutral')).not.toBeNull();
      expect(container.querySelector('img')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('gracefully transitions to placeholder when thumbnail image fails without broken icon', async () => {
      const project = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={project} onSelect={() => {}} />);
      });

      const img = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img');
      expect(img).not.toBeNull();

      await act(async () => {
        img?.dispatchEvent(new Event('error'));
      });

      const placeholder = container.querySelector('.project-card-thumbnail-placeholder');
      expect(placeholder).not.toBeNull();
      expect(placeholder?.textContent).toContain('Overview');
      expect(container.querySelector('.project-card-thumbnail-img')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('triggers onSelect when neutral preview is clicked', async () => {
      let selectedSlug = '';
      const project = PROJECTS_DATA.find((p) => p.slug === 'esp32-microros-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={project} onSelect={(s) => { selectedSlug = s; }} />);
      });

      const thumbContainer = container.querySelector<HTMLDivElement>('.project-card-thumbnail-container');
      await act(async () => {
        thumbContainer?.click();
      });

      expect(selectedSlug).toBe(project.slug);

      await act(async () => {
        root.unmount();
      });
    });
  });

  describe('ProjectPhotoGallery & ProjectImageGallery Lightbox Modals', () => {
    it('renders all genuine photographs in the gallery grid and opens/closes modal', async () => {
      const project = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={project.photos!} />);
      });

      const figures = container.querySelectorAll('.project-photo-figure');
      expect(figures).toHaveLength(project.photos!.length);

      const photoBtn = container.querySelector<HTMLButtonElement>('.project-photo-btn');
      expect(photoBtn).not.toBeNull();

      await act(async () => {
        photoBtn?.click();
      });

      expect(container.querySelector('.project-modal-backdrop')).not.toBeNull();
      expect(container.querySelector('.project-modal-title')?.textContent).toContain('Overview');

      const closeBtn = container.querySelector<HTMLButtonElement>('.project-modal-close-btn');
      await act(async () => {
        closeBtn?.click();
      });

      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('renders technical visuals gallery for ROS 2 2WD and closes modal on Escape', async () => {
      const ros2 = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectImageGallery images={ros2.images} />);
      });

      expect(container.querySelectorAll('.project-figure')).toHaveLength(4);

      const figBtn = container.querySelector<HTMLButtonElement>('.project-figure-btn');
      await act(async () => {
        figBtn?.click();
      });

      expect(container.querySelector('.project-modal-backdrop')).not.toBeNull();

      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });

      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('renders fallback placeholder in photo gallery when an image fails to load at runtime', async () => {
      const tilling = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={tilling.photos!} />);
      });

      const firstImg = container.querySelector<HTMLImageElement>('.project-photo-img');
      expect(firstImg).not.toBeNull();

      await act(async () => {
        firstImg?.dispatchEvent(new Event('error'));
      });

      const placeholder = container.querySelector('.project-photo-placeholder');
      expect(placeholder).not.toBeNull();
      expect(placeholder?.textContent).toContain('Place photo in canonical folder');

      await act(async () => {
        root.unmount();
      });
    });
  });
});
