import React, { useEffect, useState } from 'react';
import { withBasePath } from '../../../app/basePath';
import { XpAppIcon } from '../../icons/XpAppIcon';
import type { ProjectImage } from './data/types';

export interface ProjectImageGalleryProps {
  images: readonly ProjectImage[];
}

export const ProjectImageGallery: React.FC<ProjectImageGalleryProps> = ({ images }) => {
  const [activeImage, setActiveImage] = useState<ProjectImage | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Close modal on Escape key
  useEffect(() => {
    if (!activeImage) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActiveImage(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImage]);

  if (images.length === 0) {
    return null;
  }

  function formatCaption(img: ProjectImage): string {
    const classLabel =
      img.classification === 'generated-illustrative-diagram'
        ? 'Illustrative Technical Diagram (generated)'
        : 'Photograph';
    return `Figure: ${img.caption} — ${classLabel}`;
  }

  return (
    <>
      <div className="project-gallery-grid" role="region" aria-label="Project Visuals & Diagrams">
        {images.map((img) => {
          const src = withBasePath(img.publicPath);
          const fullCaption = formatCaption(img);

          const hasFailed = Boolean(failedImages[img.publicPath]);

          return (
            <figure key={img.publicPath} className="project-figure">
              {hasFailed ? (
                <div className="project-figure-placeholder">
                  <XpAppIcon id="image-viewer" size={28} />
                  <span className="project-figure-placeholder-text">Technical Diagram</span>
                </div>
              ) : (
                <button
                  type="button"
                  className="project-figure-btn"
                  onClick={() => setActiveImage(img)}
                  aria-label={`View enlarged image: ${img.alt}`}
                >
                  <img
                    src={src}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    loading="lazy"
                    onError={() => setFailedImages((prev) => ({ ...prev, [img.publicPath]: true }))}
                    className="project-figure-img"
                  />
                </button>
              )}
              <figcaption className="project-figure-caption">
                <strong>Figure:</strong> {img.caption}{' '}
                <span style={{ color: '#777777', fontSize: '9px' }}>
                  ({img.classification === 'generated-illustrative-diagram' ? 'Illustrative diagram' : 'Photograph'})
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Enlarged Image Lightbox Modal */}
      {activeImage && (
        <div
          className="project-modal-backdrop"
          onClick={() => setActiveImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt}
        >
          <div
            className="project-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-modal-titlebar">
              <span>{activeImage.alt}</span>
              <button
                type="button"
                className="project-modal-close-btn"
                aria-label="Close image modal"
                title="Close"
                onClick={() => setActiveImage(null)}
              >
                &times;
              </button>
            </div>
            <div className="project-modal-body">
              <img
                src={withBasePath(activeImage.publicPath)}
                alt={activeImage.alt}
                className="project-modal-img"
              />
              <p className="project-modal-caption">{formatCaption(activeImage)}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
