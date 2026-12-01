import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { XpAppIcon } from '../icons/XpAppIcon';
import { GadgetContextMenu } from './GadgetContextMenu';
import type { ContextMenuItem } from './GadgetContextMenu';

export interface SpotlightProject {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  summary: string;
  iconId: string;
}

const SPOTLIGHT_PROJECTS: SpotlightProject[] = [
  {
    slug: 'agricultural-tilling-robot',
    title: 'Agricultural Tilling Robot',
    category: 'Hardware Prototype',
    tags: ['YIP 7.0', '24V Drivetrain', 'LiFePO4', 'GPS NMEA'],
    summary: 'Custom heavy-duty steel chassis with 24V chain drive and GPS coordinate acquisition for autonomous field operations.',
    iconId: 'tractor',
  },
  {
    slug: 'quadruped-robot',
    title: 'ROS 2 Quadruped Framework',
    category: 'Locomotion Engine',
    tags: ['ROS 2 Humble', 'Analytical IK', '12-DOF', 'C0 Continuity'],
    summary: 'Modular inverse kinematics and gait sequencer achieving smooth foot trajectories and center of mass stability.',
    iconId: 'quadruped',
  },
  {
    slug: 'ros2-mobile-robot',
    title: 'ROS 2 Jazzy 2WD Mobile Robot',
    category: 'Simulation & Kinematics',
    tags: ['ROS 2 Jazzy', 'Differential Drive', 'URDF', 'Gazebo Analysis'],
    summary: 'Comprehensive kinematic modeling and launch infrastructure addressing Gazebo Classic vs Sim architecture differences.',
    iconId: 'mobile-robot',
  },
  {
    slug: 'esp32-microros-robot',
    title: 'ESP32 micro-ROS Robot',
    category: 'Embedded Systems',
    tags: ['ESP-IDF', 'FreeRTOS', 'micro-ROS', 'Dual-Core'],
    summary: 'Embedded micro-ROS agent bridging wireless telemetry over Wi-Fi UDP with dedicated FreeRTOS motor control tasks.',
    iconId: 'chip',
  },
];

export interface ProjectSpotlightWidgetProps {
  onOpenProject?: (slug: string) => void;
  onHide?: () => void;
  onOpenSettings?: () => void;
}

export function ProjectSpotlightWidget({
  onOpenProject,
  onHide,
  onOpenSettings,
}: ProjectSpotlightWidgetProps) {
  const [index, setIndex] = useState(0);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const openWindow = useWindowStore((state) => state.openWindow);

  const current = SPOTLIGHT_PROJECTS[index % SPOTLIGHT_PROJECTS.length] ?? SPOTLIGHT_PROJECTS[0]!;

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIndex((prev) => (prev - 1 + SPOTLIGHT_PROJECTS.length) % SPOTLIGHT_PROJECTS.length);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIndex((prev) => (prev + 1) % SPOTLIGHT_PROJECTS.length);
  };

  const handleLaunch = () => {
    if (onOpenProject) {
      onOpenProject(current.slug);
    } else {
      openWindow('projects', 'Projects', {
        singleton: true,
        bounds: { width: 800, height: 560 },
      });
    }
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
      id: 'next-project',
      label: 'Next Project',
      onClick: () => handleNext(),
    },
    {
      id: 'prev-project',
      label: 'Previous Project',
      onClick: () => handlePrev(),
    },
    {
      id: 'open-project',
      label: 'Open Project',
      onClick: () => handleLaunch(),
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
      className="xp-spotlight-root"
      onContextMenu={handleContextMenu}
    >
      <button
        type="button"
        className="xp-gadget-more-btn"
        onClick={handleOptionsClick}
        title="Project Spotlight Options"
        aria-label="Project Spotlight Options"
      >
        ⋮
      </button>

      <div className="xp-spotlight-card">
        {/* Header Bar */}
        <div className="xp-spotlight-header">
          <div className="xp-spotlight-title-row">
            <span className="xp-spotlight-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <XpAppIcon id={current.iconId} size={16} />
            </span>
            <span className="xp-spotlight-title">{current.title}</span>
          </div>
          <div className="xp-spotlight-nav">
            <button
              type="button"
              className="xp-spotlight-nav-btn"
              onClick={handlePrev}
              title="Previous project"
              aria-label="Previous project"
            >
              ◀
            </button>
            <span className="xp-spotlight-counter">
              {(index % SPOTLIGHT_PROJECTS.length) + 1} / {SPOTLIGHT_PROJECTS.length}
            </span>
            <button
              type="button"
              className="xp-spotlight-nav-btn"
              onClick={handleNext}
              title="Next project"
              aria-label="Next project"
            >
              ▶
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="xp-spotlight-body">
          <div className="xp-spotlight-badge">{current.category}</div>
          <p className="xp-spotlight-summary">{current.summary}</p>
          <div className="xp-spotlight-tags">
            {current.tags.map((t) => (
              <span key={t} className="xp-spotlight-tag">
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Action */}
        <div className="xp-spotlight-footer">
          <button
            type="button"
            className="xp-spotlight-btn"
            onClick={handleLaunch}
            title={`Open ${current.title} in Projects`}
          >
            Open Project &rarr;
          </button>
        </div>
      </div>

      <GadgetContextMenu
        isOpen={menuPos !== null}
        position={menuPos || { x: 0, y: 0 }}
        items={contextMenuItems}
        onClose={() => setMenuPos(null)}
        title="Project Spotlight"
      />
    </div>
  );
}
