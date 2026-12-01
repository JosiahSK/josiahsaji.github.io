import React, { useState } from 'react';
import { withBasePath } from '../../../app/basePath';
import { XpAppIcon } from '../../icons/XpAppIcon';
import {
  getProjectPrimaryThumbnail,
  getRenderableFacts,
  type ProjectRecord,
} from './data/types';
import { getProjectCategory } from './projectCategories';

export interface ProjectCardProps {
  project: ProjectRecord;
  onSelect: (slug: string) => void;
}

interface ThumbnailProps {
  thumbnail: NonNullable<ReturnType<typeof getProjectPrimaryThumbnail>>;
  title: string;
  onSelect: () => void;
}

const ProjectCardThumbnail: React.FC<ThumbnailProps> = ({ thumbnail, title, onSelect }) => {
  const [hasFailed, setHasFailed] = useState(false);
  const src = withBasePath(thumbnail.publicPath);

  function handleError() {
    setHasFailed(true);
  }

  return (
    <div
      className="project-card-thumbnail-container"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-label={`View ${title} preview thumbnail`}
    >
      {hasFailed ? (
        <div className="project-card-thumbnail-placeholder" title={`Awaiting photograph: ${thumbnail.alt}`}>
          <XpAppIcon id="camera" size={24} />
          <span className="placeholder-view-type">{thumbnail.viewType || 'Photograph'}</span>
          <span className="placeholder-file-hint">{thumbnail.publicPath.split('/').pop()}</span>
        </div>
      ) : (
        <div className="project-card-thumbnail-wrapper">
          <img
            src={src}
            alt={thumbnail.alt}
            className="project-card-thumbnail-img"
            loading="lazy"
            onError={handleError}
          />
          {thumbnail.viewType && (
            <span className="project-thumbnail-tag">{thumbnail.viewType}</span>
          )}
        </div>
      )}
    </div>
  );
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const category = getProjectCategory(project.slug);
  const tags = getRenderableFacts(project.tags).slice(0, 3);
  const thumbnail = getProjectPrimaryThumbnail(project);

  const isPrototype =
    project.status.toLowerCase().includes('prototype') ||
    project.status.toLowerCase().includes('in progress');

  return (
    <article
      className="project-card"
      data-slug={project.slug}
      aria-label={`Project: ${project.title}`}
    >
      {thumbnail && (
        <ProjectCardThumbnail
          thumbnail={thumbnail}
          title={project.title}
          onSelect={() => onSelect(project.slug)}
        />
      )}

      <div className="project-card-header">
        <div className="project-card-badges">
          <span className="project-category-badge">{category}</span>
          <span
            className={`project-status-badge ${isPrototype ? 'prototype' : 'verified'}`}
          >
            {project.status}
          </span>
        </div>

        <h2 className="project-card-title">{project.title}</h2>
        <p className="project-card-summary">{project.shortSummary}</p>
      </div>

      {tags.length > 0 && (
        <div className="project-card-tags" aria-label="Key features">
          {tags.map((tag) => (
            <span key={tag.evidence.evidenceId} className="project-tag-chip">
              {tag.label}: {tag.value}
            </span>
          ))}
        </div>
      )}

      <div className="project-card-footer">
        <button
          type="button"
          className="xp-btn xp-btn-primary"
          onClick={() => onSelect(project.slug)}
          aria-label={`View details for ${project.title}`}
        >
          View Project Details →
        </button>
      </div>
    </article>
  );
};
