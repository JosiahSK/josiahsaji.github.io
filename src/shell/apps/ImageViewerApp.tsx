/**
 * Windows XP Professional Luna — Windows Picture and Fax Viewer Application
 * Features authentic bottom toolbar with zoom, rotation, slide navigation,
 * and high-resolution robotics engineering schematics & project assets.
 */

import { useState } from 'react';
import { withBasePath } from '../../app/basePath';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './ImageViewerApp.css';

interface GalleryItem {
  id: string;
  title: string;
  src: string;
  category: string;
  description: string;
  specs: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'quad-control',
    title: 'control_architecture_diagram.png',
    src: 'assets/projects/quadruped-robot/control_architecture_diagram.png',
    category: 'Quadruped Robot',
    description: 'Hierarchical ROS 2 locomotion control architecture with analytical inverse kinematics',
    specs: '1920 × 1080 • PNG image',
  },
  {
    id: 'quad-gait',
    title: 'gait_phase_diagram.png',
    src: 'assets/projects/quadruped-robot/gait_phase_diagram.png',
    category: 'Quadruped Robot',
    description: 'Dynamic trot and crawl phase timing diagram across 12 DOF leg coordination',
    specs: '1600 × 900 • PNG image',
  },
  {
    id: 'quad-kinematics',
    title: 'quadruped_kinematics_diagram.png',
    src: 'assets/projects/quadruped-robot/quadruped_kinematics_diagram.png',
    category: 'Quadruped Robot',
    description: '3-link spatial manipulator kinematic chain and Denavit-Hartenberg frames',
    specs: '1920 × 1080 • PNG image',
  },
  {
    id: 'quad-polygon',
    title: 'support_polygon_diagram.png',
    src: 'assets/projects/quadruped-robot/support_polygon_diagram.png',
    category: 'Quadruped Robot',
    description: 'Static and dynamic stability margin calculations using Center of Mass projection',
    specs: '1440 × 900 • PNG image',
  },
  {
    id: 'amr-overview',
    title: 'amr_nav2_architecture.png',
    src: 'assets/projects/quadruped-robot/control_architecture_diagram.png', // Fallback to tracked asset
    category: 'Autonomous Mobile Robot',
    description: 'Nav2 Costmap2D and DWB local planner pipeline on differential drive chassis',
    specs: '1920 × 1080 • Schematic',
  },
];

export function ImageViewerApp() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const currentItem = GALLERY_ITEMS[currentIndex] ?? GALLERY_ITEMS[0];
  if (!currentItem) return null;

  const handleNext = () => {
    soundManager.playSystemSound('click');
    setCurrentIndex((prev) => (prev + 1) % GALLERY_ITEMS.length);
    setZoom(1);
    setRotation(0);
  };

  const handlePrev = () => {
    soundManager.playSystemSound('click');
    setCurrentIndex((prev) => (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    setZoom(1);
    setRotation(0);
  };

  const handleZoomIn = () => {
    soundManager.playSystemSound('click');
    setZoom((prev) => Math.min(prev + 0.25, 3.0));
  };

  const handleZoomOut = () => {
    soundManager.playSystemSound('click');
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleBestFit = () => {
    soundManager.playSystemSound('click');
    setZoom(1);
    setRotation(0);
  };

  const handleRotateCW = () => {
    soundManager.playSystemSound('click');
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleRotateCCW = () => {
    soundManager.playSystemSound('click');
    setRotation((prev) => (prev - 90 + 360) % 360);
  };

  return (
    <div className="xp-image-viewer" role="region" aria-label="Windows Picture and Fax Viewer">
      {/* Top Header Bar */}
      <div className="xp-iv-header">
        <span className="xp-iv-title">
          {currentItem.title} - {currentItem.category} ({currentIndex + 1} of {GALLERY_ITEMS.length})
        </span>
        <span style={{ fontSize: 10, color: '#666' }}>{currentItem.specs}</span>
      </div>

      {/* Main Viewport */}
      <div className="xp-iv-viewport">
        <div
          className="xp-iv-image-frame"
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
          }}
        >
          <img
            src={withBasePath(currentItem.src)}
            alt={currentItem.description}
            className="xp-iv-img"
            onError={(e) => {
              // Graceful fallback if image file is not present locally
              const target = e.currentTarget;
              target.style.display = 'none';
            }}
          />
        </div>
      </div>

      {/* Bottom Toolbar — Classic Windows Picture and Fax Viewer Pill */}
      <div className="xp-iv-toolbar-container">
        <div className="xp-iv-toolbar-pill">
          {/* Zoom In */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Zoom In (+)"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
          >
            <span style={{ fontSize: 14, fontWeight: 'bold' }}>🔍+</span>
          </button>

          {/* Zoom Out */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Zoom Out (-)"
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
          >
            <span style={{ fontSize: 14, fontWeight: 'bold' }}>🔍-</span>
          </button>

          {/* 1:1 Actual Size */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Actual Size (1:1)"
            onClick={() => {
              soundManager.playSystemSound('click');
              setZoom(1);
            }}
          >
            <span style={{ fontSize: 10, fontWeight: 'bold' }}>1:1</span>
          </button>

          {/* Best Fit */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Best Fit"
            onClick={handleBestFit}
          >
            <span style={{ fontSize: 12 }}>⛶</span>
          </button>

          <div className="xp-iv-separator" />

          {/* Previous Image */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Previous Image (Left Arrow)"
            onClick={handlePrev}
          >
            <span style={{ fontSize: 12, fontWeight: 'bold', color: '#0055ea' }}>◀</span>
          </button>

          {/* Next Image */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Next Image (Right Arrow)"
            onClick={handleNext}
          >
            <span style={{ fontSize: 12, fontWeight: 'bold', color: '#0055ea' }}>▶</span>
          </button>

          <div className="xp-iv-separator" />

          {/* Rotate Counter-Clockwise */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Rotate Counterclockwise"
            onClick={handleRotateCCW}
          >
            <span style={{ fontSize: 12 }}>↺</span>
          </button>

          {/* Rotate Clockwise */}
          <button
            type="button"
            className="xp-iv-btn"
            title="Rotate Clockwise"
            onClick={handleRotateCW}
          >
            <span style={{ fontSize: 12 }}>↻</span>
          </button>
        </div>

        <span className="xp-iv-caption">{currentItem.description}</span>
      </div>
    </div>
  );
}
