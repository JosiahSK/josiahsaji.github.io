import { useEffect, useState } from 'react';
import { withBasePath } from '../../app/basePath';
import { XpAppIcon } from '../icons/XpAppIcon';
import type { PhotoItem } from './widgetTypes';
import { GadgetContextMenu } from './GadgetContextMenu';
import type { ContextMenuItem } from './GadgetContextMenu';

export interface PhotoFrameWidgetProps {
  className?: string;
  onHide?: () => void;
  onOpenSettings?: () => void;
}

const ROBOTICS_COLLECTION: PhotoItem[] = [
  {
    id: 'quad-kinematics',
    title: '12-DOF Analytical Kinematics',
    category: 'ROS 2 Quadruped Framework',
    src: 'assets/projects/quadruped-robot/quadruped_kinematics_diagram.png',
    caption: 'Kinematic coordinate frames & analytical inverse kinematics geometry for 3-DOF leg linkages.',
    type: 'diagram',
  },
  {
    id: 'quad-control-arch',
    title: 'Control Node Architecture',
    category: 'ROS 2 Quadruped Framework',
    src: 'assets/projects/quadruped-robot/control_architecture_diagram.png',
    caption: 'Hierarchical node dataflow connecting high-level gait planner to low-level actuator interfaces.',
    type: 'diagram',
  },
  {
    id: 'quad-gait-phase',
    title: 'Gait Phase Timing & C0 Trajectory',
    category: 'Locomotion Engine',
    src: 'assets/projects/quadruped-robot/gait_phase_diagram.png',
    caption: 'Stance and swing phase sequence with C0 position continuity for trot and crawl gaits.',
    type: 'diagram',
  },
  {
    id: 'quad-support-polygon',
    title: 'Dynamic Support Polygon',
    category: 'Locomotion Engine',
    src: 'assets/projects/quadruped-robot/support_polygon_diagram.png',
    caption: 'Center of Mass ground projection inside tripodal and diagonal support polygons.',
    type: 'diagram',
  },
];

export function PhotoFrameWidget({
  className = '',
  onHide,
  onOpenSettings,
}: PhotoFrameWidgetProps) {
  const [collection, setCollection] = useState<'robotics' | 'personal'>('robotics');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  const items = collection === 'robotics' ? ROBOTICS_COLLECTION : [];
  const hasItems = items.length > 0;
  const currentPhoto = hasItems ? items[currentIndex % items.length] : null;

  // Auto-play slideshow timer (every 6 seconds)
  useEffect(() => {
    if (!isPlaying || !hasItems) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPlaying, hasItems, items.length]);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasItems) return;
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasItems) return;
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsPlaying((prev) => !prev);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleOptionsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ x: rect.left, y: rect.bottom + 4 });
  };

  const contextMenuItems: ContextMenuItem[] = [
    {
      id: 'next-photo',
      label: 'Next Photo',
      disabled: !hasItems,
      onClick: () => handleNext(),
    },
    {
      id: 'prev-photo',
      label: 'Previous Photo',
      disabled: !hasItems,
      onClick: () => handlePrev(),
    },
    {
      id: 'col-robotics',
      label: 'Robotics Projects Collection',
      checked: collection === 'robotics',
      onClick: () => {
        setCollection('robotics');
        setCurrentIndex(0);
      },
    },
    {
      id: 'col-personal',
      label: 'My Life Collection',
      checked: collection === 'personal',
      onClick: () => {
        setCollection('personal');
        setCurrentIndex(0);
      },
    },
    {
      id: 'slideshow-settings',
      label: isPlaying ? 'Pause Slideshow' : 'Resume Slideshow',
      onClick: () => togglePlay(),
    },
    {
      id: 'sep-1',
      label: '',
      separator: true,
      onClick: () => {},
    },
    {
      id: 'hide-gadget',
      label: 'Hide Gadget',
      onClick: () => onHide?.(),
    },
    {
      id: 'gadget-settings',
      label: 'Gadget Settings',
      onClick: () => onOpenSettings?.(),
    },
  ];

  return (
    <div
      className={`xp-photo-frame-root ${className}`}
      onContextMenu={handleContextMenu}
    >
      <button
        type="button"
        className="xp-gadget-more-btn"
        onClick={handleOptionsClick}
        title="Photo Frame Options"
        aria-label="Photo Frame Options"
      >
        ⋮
      </button>

      {/* Outer Metallic Beveled Frame */}
      <div className="xp-photo-frame-border">
        {/* Header toolbar */}
        <div className="xp-photo-frame-top">
          <div className="xp-photo-tabs">
            <button
              type="button"
              className={`xp-photo-tab${collection === 'robotics' ? ' active' : ''}`}
              onClick={() => {
                setCollection('robotics');
                setCurrentIndex(0);
              }}
            >
              Robotics
            </button>
            <button
              type="button"
              className={`xp-photo-tab${collection === 'personal' ? ' active' : ''}`}
              onClick={() => {
                setCollection('personal');
                setCurrentIndex(0);
              }}
            >
              My Life
            </button>
          </div>

          {hasItems && (
            <div className="xp-photo-counter">
              {currentIndex + 1} / {items.length}
            </div>
          )}
        </div>

        {/* Frame Picture Display Surface */}
        <div
          className="xp-photo-matte"
          onClick={() => {
            if (hasItems) setLightboxOpen(true);
          }}
          title={hasItems ? 'Click to enlarge image' : undefined}
          role={hasItems ? 'button' : undefined}
          tabIndex={hasItems ? 0 : undefined}
          onKeyDown={(e) => {
            if (hasItems && (e.key === 'Enter' || e.key === ' ')) {
              setLightboxOpen(true);
            }
          }}
        >
          {hasItems && currentPhoto ? (
            <div className="xp-photo-content">
              <img
                src={withBasePath(currentPhoto.src)}
                alt={currentPhoto.title}
                className="xp-photo-img"
              />
              <span className="xp-photo-badge">{currentPhoto.type.toUpperCase()}</span>
            </div>
          ) : (
            <div className="xp-photo-empty-state">
              <span className="empty-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <XpAppIcon id="photos" size={32} />
              </span>
              <strong>Personal Photo Collection is Empty</strong>
              <p>Place your JPG or PNG memories in:</p>
              <code>public/photos/personal/</code>
              <small>They will automatically appear in your desktop slideshow.</small>
            </div>
          )}
        </div>

        {/* Caption & Navigation Controls */}
        {hasItems && currentPhoto && (
          <div className="xp-photo-footer">
            <div className="xp-photo-caption-col">
              <span className="xp-photo-title">{currentPhoto.title}</span>
              <span className="xp-photo-cat">{currentPhoto.category}</span>
            </div>
            <div className="xp-photo-controls">
              <button
                type="button"
                className="xp-photo-btn"
                onClick={handlePrev}
                title="Previous diagram"
                aria-label="Previous diagram"
              >
                ◀
              </button>
              <button
                type="button"
                className="xp-photo-btn play-btn"
                onClick={togglePlay}
                title={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              >
                {isPlaying ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                    <rect x="1.5" y="1.5" width="2.5" height="7" rx="0.5" />
                    <rect x="6" y="1.5" width="2.5" height="7" rx="0.5" />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                    <polygon points="2,1.5 9,5 2,8.5" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="xp-photo-btn"
                onClick={handleNext}
                title="Next diagram"
                aria-label="Next diagram"
              >
                ▶
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Zoom Dialog */}
      {lightboxOpen && currentPhoto && (
        <div
          className="xp-photo-lightbox"
          role="dialog"
          aria-label={currentPhoto.title}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="xp-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="xp-lightbox-titlebar">
              <span className="xp-lightbox-title">{currentPhoto.title}</span>
              <button
                type="button"
                className="xp-lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image viewer"
              >
                &times;
              </button>
            </div>
            <div className="xp-lightbox-body">
              <img
                src={withBasePath(currentPhoto.src)}
                alt={currentPhoto.title}
                className="xp-lightbox-img"
              />
              <p className="xp-lightbox-caption">{currentPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}

      <GadgetContextMenu
        isOpen={menuPos !== null}
        position={menuPos || { x: 0, y: 0 }}
        items={contextMenuItems}
        onClose={() => setMenuPos(null)}
        title="Photo Frame"
      />
    </div>
  );
}
