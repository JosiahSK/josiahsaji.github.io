// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withBasePath } from '../../../app/basePath';
import { ProjectCard } from './ProjectCard';
import { ProjectPhotoGallery } from './ProjectPhotoGallery';
import { PROJECTS_DATA } from './data/projectsData';
import { getProjectPrimaryThumbnail } from './data/types';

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

  describe('Data Mapping & Canonical Storage Integrity', () => {
    it('defines dedicated project photographs for all canonical projects', () => {
      for (const project of PROJECTS_DATA) {
        expect(project.photos).toBeDefined();
        expect(project.photos!.length).toBeGreaterThan(0);
      }
    });

    it('uses canonical public/images/projects/ storage paths', () => {
      for (const project of PROJECTS_DATA) {
        for (const photo of project.photos!) {
          expect(photo.publicPath).toMatch(/^images\/projects\/[a-z0-9\-_]+\/[a-z0-9\-_.]+\.(jpg|jpeg|png|webp|gif)$/);
          expect(photo.alt.trim().length).toBeGreaterThan(10);
          expect(photo.caption.trim().length).toBeGreaterThan(15);
          expect(photo.viewType).toBeDefined();
        }
      }
    });

    it('resolves primary card thumbnail for each project', () => {
      for (const project of PROJECTS_DATA) {
        const thumb = getProjectPrimaryThumbnail(project);
        expect(thumb).not.toBeNull();
        expect(thumb?.publicPath).toBe(project.photos![0]?.publicPath);
        expect(thumb?.viewType).toBe(project.photos![0]?.viewType);
        expect(thumb?.alt).toBe(project.photos![0]?.alt);
      }
    });

    it('maps AMR views to overview, front view, chassis, gazebo simulation, navigation, electronics, testing', () => {
      const diff2wd = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;
      const views = diff2wd.photos!.map((p) => p.viewType);
      expect(views).toContain('Overview');
      expect(views).toContain('Front view');
      expect(views).toContain('Chassis');
      expect(views).toContain('Gazebo simulation');
      expect(views).toContain('Navigation and RViz');
      expect(views).toContain('Electronics');
      expect(views).toContain('Testing');
    });

    it('resolves correct base path under GitHub Pages subpath', () => {
      const amrPhoto = 'images/projects/amr/overview.jpg';
      const resolvedCustom = withBasePath(amrPhoto, '/josiahsaji.github.io/');
      expect(resolvedCustom).toBe('/josiahsaji.github.io/images/projects/amr/overview.jpg');

      const resolvedRoot = withBasePath(amrPhoto, '/');
      expect(resolvedRoot).toBe('/images/projects/amr/overview.jpg');
    });

    it('enforces strict canonical separation between NIVA and Agricultural Tilling Robot', () => {
      const niva = PROJECTS_DATA.find((p) => p.slug === 'niva')!;
      const tilling = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;

      for (const photo of niva.photos!) {
        expect(photo.publicPath).toMatch(/^images\/projects\/niva\//);
        expect(photo.publicPath).not.toContain('tilling');
      }

      for (const photo of tilling.photos!) {
        expect(photo.publicPath).toMatch(/^images\/projects\/tilling-robot\//);
        expect(photo.publicPath).not.toContain('niva');
      }
    });

    it('enforces strict canonical separation between AMR and ROS 2 2WD Teaching Robot', () => {
      const diff2wd = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;

      for (const photo of diff2wd.photos!) {
        expect(photo.publicPath).toMatch(/^images\/projects\/ros2-mobile-robot\//);
        expect(photo.publicPath).not.toContain('images/projects/amr/');
      }
    });
  });

  describe('ProjectCard Thumbnail Integration', () => {
    it('renders project thumbnail container and image element', async () => {
      const project = PROJECTS_DATA[0]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={project} onSelect={() => {}} />);
      });

      const thumbContainer = container.querySelector('.project-card-thumbnail-container');
      expect(thumbContainer).not.toBeNull();

      const img = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('src')).toBe(withBasePath(project.photos![0]!.publicPath));
      expect(img?.getAttribute('alt')).toBe(project.photos![0]!.alt);

      await act(async () => {
        root.unmount();
      });
    });

    it('gracefully transitions to placeholder when thumbnail image fails without broken icon', async () => {
      const project = PROJECTS_DATA[1]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectCard project={project} onSelect={() => {}} />);
      });

      const img = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img');
      expect(img).not.toBeNull();

      // Trigger error to simulate missing image file (404)
      await act(async () => {
        img?.dispatchEvent(new Event('error'));
      });

      // If fallback path exists, it will try fallback; trigger error again on fallback
      const fallbackImg = container.querySelector<HTMLImageElement>('.project-card-thumbnail-img');
      if (fallbackImg) {
        await act(async () => {
          fallbackImg.dispatchEvent(new Event('error'));
        });
      }

      // Should now render the graceful XP placeholder
      const placeholder = container.querySelector('.project-card-thumbnail-placeholder');
      expect(placeholder).not.toBeNull();
      expect(placeholder?.textContent).toContain('Overview');

      // The broken img is removed
      expect(container.querySelector('.project-card-thumbnail-img')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('triggers onSelect when thumbnail is clicked', async () => {
      let selectedSlug = '';
      const project = PROJECTS_DATA[2]!;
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

  describe('ProjectPhotoGallery & Lightbox Modal', () => {
    it('renders all photographs in the gallery grid', async () => {
      const project = PROJECTS_DATA[0]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={project.photos!} />);
      });

      const figures = container.querySelectorAll('.project-photo-figure');
      expect(figures).toHaveLength(project.photos!.length);

      const badges = container.querySelectorAll('.project-photo-view-badge');
      expect(badges.length).toBeGreaterThan(0);

      await act(async () => {
        root.unmount();
      });
    });

    it('opens full-resolution lightbox modal when photo is clicked and closes on close button', async () => {
      const project = PROJECTS_DATA[1]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={project.photos!} />);
      });

      // Initially no modal
      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      // Click first photo button
      const photoBtn = container.querySelector<HTMLButtonElement>('.project-photo-btn');
      expect(photoBtn).not.toBeNull();

      await act(async () => {
        photoBtn?.click();
      });

      // Modal is open
      const modal = container.querySelector('.project-modal-backdrop');
      expect(modal).not.toBeNull();

      const modalTitle = container.querySelector('.project-modal-title');
      expect(modalTitle?.textContent).toContain('Overview');

      const modalImg = container.querySelector<HTMLImageElement>('.project-modal-img');
      expect(modalImg).not.toBeNull();

      // Click close button
      const closeBtn = container.querySelector<HTMLButtonElement>('.project-modal-close-btn');
      await act(async () => {
        closeBtn?.click();
      });

      // Modal is closed
      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('closes lightbox modal on Escape key press', async () => {
      const project = PROJECTS_DATA[0]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={project.photos!} />);
      });

      const photoBtn = container.querySelector<HTMLButtonElement>('.project-photo-btn');
      await act(async () => {
        photoBtn?.click();
      });

      expect(container.querySelector('.project-modal-backdrop')).not.toBeNull();

      // Press Escape
      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });

      expect(container.querySelector('.project-modal-backdrop')).toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('handles missing images in photo gallery gracefully with placeholder', async () => {
      const project = PROJECTS_DATA[3]!;
      const root = createRoot(container);

      await act(async () => {
        root.render(<ProjectPhotoGallery photos={project.photos!} />);
      });

      const imgs = container.querySelectorAll<HTMLImageElement>('.project-photo-img');
      expect(imgs.length).toBeGreaterThan(0);

      // Trigger error on first image
      await act(async () => {
        imgs[0]?.dispatchEvent(new Event('error'));
      });

      // If it tried fallback, trigger error on fallback
      const fallbackImgs = container.querySelectorAll<HTMLImageElement>('.project-photo-img');
      if (fallbackImgs[0]) {
        await act(async () => {
          fallbackImgs[0]?.dispatchEvent(new Event('error'));
        });
      }

      // Placeholder is rendered
      const placeholder = container.querySelector('.project-photo-placeholder');
      expect(placeholder).not.toBeNull();
      expect(placeholder?.textContent).toContain('Place photo in canonical folder');

      await act(async () => {
        root.unmount();
      });
    });
  });
});
