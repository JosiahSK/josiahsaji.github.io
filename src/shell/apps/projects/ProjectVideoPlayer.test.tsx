// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ProjectVideo } from './data/types';
import { ProjectVideoPlayer } from './ProjectVideoPlayer';

describe('ProjectVideoPlayer Component', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root!.unmount();
      });
      root = null;
    }
    container.remove();
  });

  function renderPlayer(videos: readonly ProjectVideo[]) {
    act(() => {
      root = createRoot(container);
      root.render(<ProjectVideoPlayer videos={videos} />);
    });
  }

  const sampleVideos: ProjectVideo[] = [
    {
      url: 'https://raw.githubusercontent.com/JosiahSK/josiahsaji.github.io/main/assets/projects/tilling-robot/images/test.mp4',
      title: 'Tilling Robot Field Operation Test',
      caption: 'Field testing recording demonstrating the agricultural tilling robot traversing agricultural soil terrain.',
      duration: '0:15',
      evidence: {
        evidenceId: 'CLM-TILL-TEST-07',
        repoId: 'tilling',
        commitHash: '19fe9cc2f644f2947d716eead1e7bef3d797993c',
        filePath: 'docs/testing.md',
        lineRange: '18',
        verificationState: 'self-reported-test',
      },
    },
  ];

  it('renders video element with controls, metadata preload, and no autoplay', () => {
    renderPlayer(sampleVideos);
    const video = container.querySelector('video') as HTMLVideoElement;

    expect(video).not.toBeNull();
    expect(video.hasAttribute('controls')).toBe(true);
    expect(video.getAttribute('preload')).toBe('metadata');
    expect(video.autoplay).toBe(false);
    expect(video.getAttribute('playsinline')).not.toBeNull();
  });

  it('renders video title, duration badge, caption, and evidence metadata', () => {
    renderPlayer(sampleVideos);

    expect(container.textContent).toContain('Tilling Robot Field Operation Test');
    expect(container.textContent).toContain('0:15');
    expect(container.textContent).toContain('traversing agricultural soil terrain');
    expect(container.textContent).toContain('CLM-TILL-TEST-07');
    expect(container.textContent).toContain('(docs/testing.md)');
  });

  it('displays fallback notice with direct external link on video error', () => {
    renderPlayer(sampleVideos);
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).not.toBeNull();

    act(() => {
      video.dispatchEvent(new Event('error'));
    });

    expect(container.textContent).toContain('Playback Notice');
    expect(container.textContent).toContain('Direct video stream preview could not be initialized');
    const link = container.querySelector('.project-video-fallback-link') as HTMLAnchorElement;
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe(sampleVideos[0]!.url);
  });

  it('returns null when videos array is empty', () => {
    renderPlayer([]);
    expect(container.children.length).toBe(0);
  });
});
