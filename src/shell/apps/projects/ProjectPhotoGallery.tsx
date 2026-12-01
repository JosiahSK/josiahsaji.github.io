import React, { useEffect, useState } from 'react';
import { withBasePath } from '../../../app/basePath';
import { XpAppIcon } from '../../icons/XpAppIcon';
import type { ProjectPhoto } from './data/types';

export interface ProjectPhotoGalleryProps {
  photos: readonly ProjectPhoto[];
}

interface PhotoCardProps {
  photo: ProjectPhoto;
  onOpenModal: (photo: ProjectPhoto, resolvedSrc: string) => void;
}

const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onOpenModal }) => {
  const [hasFailed, setHasFailed] = useState(false);
  const imgSrc = withBasePath(photo.publicPath);

  function handleImageError() {
    setHasFailed(true);
  }

  return (
    <figure className="project-photo-figure" data-view={photo.viewType || 'photo'}>
      {hasFailed ? (
        <div
          className="project-photo-placeholder"
          title={`Awaiting photograph: ${photo.publicPath}`}
          role="img"
          aria-label={`Pending photograph: ${photo.alt}`}
        >
          <div className="project-photo-placeholder-icon">
            <XpAppIcon id="camera" size={32} />
          </div>
          <div className="project-photo-placeholder-content">
            <span className="project-photo-view-pill">{photo.viewType || 'Photograph'}</span>
            <span className="project-photo-placeholder-file">{photo.publicPath.split('/').pop()}</span>
            <span className="project-photo-placeholder-hint">Place photo in canonical folder</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="project-photo-btn"
          onClick={() => onOpenModal(photo, imgSrc)}
          aria-label={`View full resolution: ${photo.alt}`}
        >
          <div className="project-photo-img-wrapper">
            <img
              src={imgSrc}
              alt={photo.alt}
              loading="lazy"
              onError={handleImageError}
              className="project-photo-img"
            />
            {photo.viewType && (
              <span className="project-photo-view-badge">{photo.viewType}</span>
            )}
          </div>
        </button>
      )}

      <figcaption className="project-photo-caption">
        <strong>{photo.viewType ? `${photo.viewType}: ` : ''}</strong>
        {photo.caption}
      </figcaption>
    </figure>
  );
};

export const ProjectPhotoGallery: React.FC<ProjectPhotoGalleryProps> = ({ photos }) => {
  const [activePhoto, setActivePhoto] = useState<{ photo: ProjectPhoto; src: string } | null>(null);

  // Close modal on Escape key
  useEffect(() => {
    if (!activePhoto) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActivePhoto(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhoto]);

  if (!photos || photos.length === 0) {
    return null;
  }

  return (
    <>
      <div
        className="project-photo-grid"
        role="region"
        aria-label="Project Photographs and Hardware Views"
      >
        {photos.map((photo) => (
          <PhotoCard
            key={photo.publicPath}
            photo={photo}
            onOpenModal={(p, src) => setActivePhoto({ photo: p, src })}
          />
        ))}
      </div>

      {/* Full-Resolution Lightbox Modal */}
      {activePhoto && (
        <div
          className="project-modal-backdrop"
          onClick={() => setActivePhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.photo.alt}
        >
          <div
            className="project-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-modal-titlebar">
              <span className="project-modal-title">
                {activePhoto.photo.viewType
                  ? `${activePhoto.photo.viewType} — ${activePhoto.photo.alt}`
                  : activePhoto.photo.alt}
              </span>
              <button
                type="button"
                className="project-modal-close-btn"
                aria-label="Close photograph view"
                title="Close"
                onClick={() => setActivePhoto(null)}
              >
                &times;
              </button>
            </div>
            <div className="project-modal-body">
              <div className="project-modal-img-container">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.photo.alt}
                  className="project-modal-img"
                />
              </div>
              <div className="project-modal-info">
                <p className="project-modal-caption">
                  <strong>{activePhoto.photo.viewType ? `${activePhoto.photo.viewType}: ` : ''}</strong>
                  {activePhoto.photo.caption}
                </p>
                <span className="project-modal-path">{activePhoto.photo.publicPath}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
