import React, { useState } from 'react';
import { withBasePath } from '../../../app/basePath';
import { XpAppIcon } from '../../icons/XpAppIcon';
import type { ProjectVideo } from './data/types';

export interface ProjectVideoPlayerProps {
  videos: readonly ProjectVideo[];
}

interface VideoCardProps {
  video: ProjectVideo;
  index: number;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, index }) => {
  const [loadError, setLoadError] = useState(false);
  const resolvedUrl = withBasePath(video.url);

  return (
    <div className="project-video-card" data-video-index={index}>
      <div className="project-video-header">
        <div className="project-video-header-left">
          <XpAppIcon id="media-player" size={16} />
          <span className="project-video-title">{video.title}</span>
        </div>
        {video.duration && (
          <span className="project-video-duration-badge" title="Recorded duration">
            ⏱ {video.duration}
          </span>
        )}
      </div>

      <div className="project-video-media-container">
        {loadError ? (
          <div className="project-video-error-fallback" role="alert">
            <XpAppIcon id="warning" size={24} />
            <div className="project-video-error-text">
              <strong>Playback Notice</strong>
              <p>Direct video stream preview could not be initialized.</p>
            </div>
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="xp-button-classic project-video-fallback-link"
            >
              Open Original Video on GitHub ↗
            </a>
          </div>
        ) : (
          <video
            className="project-video-element"
            controls
            preload="metadata"
            autoPlay={false}
            playsInline
            poster={video.poster ? withBasePath(video.poster) : undefined}
            onError={() => setLoadError(true)}
            aria-label={video.title}
          >
            <source src={resolvedUrl} type="video/mp4" />
            <p>
              Your browser does not support HTML5 video.{' '}
              <a href={resolvedUrl} target="_blank" rel="noopener noreferrer">
                Download the video
              </a>
              .
            </p>
          </video>
        )}
      </div>

      <div className="project-video-footer">
        <p className="project-video-caption">{video.caption}</p>
        {video.evidence && (
          <div className="project-video-evidence-tag">
            <span className="project-video-evidence-label">Evidence:</span>{' '}
            <code>{video.evidence.evidenceId}</code> ({video.evidence.filePath})
          </div>
        )}
      </div>
    </div>
  );
};

export const ProjectVideoPlayer: React.FC<ProjectVideoPlayerProps> = ({ videos }) => {
  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <div
      className="project-videos-section"
      role="region"
      aria-label="Recorded Engineering Video Demonstrations"
    >
      <div className="project-videos-grid">
        {videos.map((video, idx) => (
          <VideoCard key={video.url || idx} video={video} index={idx} />
        ))}
      </div>
    </div>
  );
};
