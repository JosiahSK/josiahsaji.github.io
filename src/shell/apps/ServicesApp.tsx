/**
 * Windows XP Luna — Services Application (Company Persona)
 * Robotics Engineering & Consulting Services Catalog
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './CompanyApps.css';

interface ServiceItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  deliverables: string[];
  techStack: string[];
}

const SERVICES: ServiceItem[] = [
  {
    id: 'ros2-nav',
    title: 'Autonomous Navigation & Nav2 Stack Integration',
    badge: 'Core Competency',
    description:
      'End-to-end design and deployment of 2D/3D autonomous navigation pipelines for mobile robots. Includes Costmap2D tuning, AMCL particle filter localization, SLAM mapping, and custom DWB/TEB trajectory controllers.',
    deliverables: [
      'Complete Nav2 configuration & parameter optimization',
      'Cartographer / SLAM-Toolbox localization pipeline',
      'Dynamic obstacle avoidance & recovery behaviors',
      'Simulation verification in Gazebo Fortress/Garden',
    ],
    techStack: ['ROS 2 Humble/Iron', 'Nav2', 'SLAM', 'Gazebo', 'LiDAR', 'Costmap2D'],
  },
  {
    id: 'microros-firmware',
    title: 'Embedded micro-ROS & Hardware Interface Development',
    badge: 'Hardware/Firmware',
    description:
      'Embedded robotics firmware for microcontrollers (ESP32, STM32) acting as native first-class ROS 2 nodes over Wi-Fi, Ethernet, and CAN bus via micro-ROS agent architectures.',
    deliverables: [
      'FreeRTOS / ESP-IDF micro-ROS node implementation',
      'PID motor velocity control & quadrature encoder odometry',
      'IMU sensor fusion & hardware watchdogs',
      'Bidirectional telemetry publishers and velocity subscribers',
    ],
    techStack: ['micro-ROS', 'ESP32-C3/S3', 'FreeRTOS', 'CAN Bus', 'MPU-6050', 'PID'],
  },
  {
    id: 'quadruped-locomotion',
    title: 'Legged Robot Kinematics & Gait Generation',
    badge: 'Advanced Robotics',
    description:
      'Analytical kinematics, trajectory planning, and dynamic trot/crawl gait generators for multi-legged robotic systems. Includes Denavit-Hartenberg models, workspace analysis, and stability margin monitoring.',
    deliverables: [
      'Analytical 3-link inverse kinematics solvers',
      'Bézier / cycloidal foot swing trajectory generators',
      'Static & dynamic support polygon stability verifiers',
      'ROS 2 control hardware interface integration',
    ],
    techStack: ['Python', 'C++', 'Analytical IK', 'URDF/Xacro', 'rviz2', 'ros2_control'],
  },
  {
    id: 'workshops-training',
    title: 'Robotics Engineering Training & Technical Workshops',
    badge: 'Education',
    description:
      'Hands-on training modules for engineers and students covering practical ROS 2 development, differential drive robotics, simulation in Gazebo, and embedded sensor integration.',
    deliverables: [
      'Structured curriculum and lab workbooks',
      'Complete working code repositories with test suites',
      'Live hardware debugging & integration coaching',
    ],
    techStack: ['Curriculum Design', 'Hands-on Labs', 'ROS 2 Workshops', 'Hardware Kits'],
  },
];

export function ServicesApp() {
  const firstService = SERVICES[0];
  const [selectedServiceId, setSelectedServiceId] = useState<string>(firstService ? firstService.id : '');
  const openWindow = useWindowStore((state) => state.openWindow);

  const activeService = SERVICES.find((s) => s.id === selectedServiceId) ?? firstService;
  if (!activeService) return null;

  const handleInquire = () => {
    soundManager.playSystemSound('click');
    openWindow('contact', 'Contact Josiah Saji');
  };

  return (
    <div className="xp-company-app" role="region" aria-label="Robotics Services">
      {/* Header */}
      <div className="xp-company-header">
        <div className="xp-company-title-area">
          <XpAppIcon id="services" size={24} />
          <div>
            <div className="xp-company-title">Robotics Engineering Services</div>
            <div className="xp-company-subtitle">Josiah Saji — Systems & Firmware Consultancy</div>
          </div>
        </div>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Request Proposal
        </button>
      </div>

      {/* Body */}
      <div className="xp-company-body">
        {/* Navigation Sidebar */}
        <div className="xp-company-sidebar" role="tablist" aria-label="Service categories">
          {SERVICES.map((s) => {
            const isActive = s.id === selectedServiceId;
            const label = s.title.split(' ')[0] ?? s.title;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`xp-company-nav-btn${isActive ? ' active' : ''}`}
                onClick={() => {
                  soundManager.playSystemSound('click');
                  setSelectedServiceId(s.id);
                }}
              >
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="xp-company-content" role="tabpanel">
          <h2 className="xp-company-section-title">
            <XpAppIcon id="services" size={16} />
            <span>{activeService.title}</span>
          </h2>

          <div className="xp-company-card">
            <div className="xp-company-card-header">
              <span className="xp-company-card-title">Scope & Capabilities</span>
              <span className="xp-company-card-badge">{activeService.badge}</span>
            </div>
            <p className="xp-company-card-desc">{activeService.description}</p>
          </div>

          <div className="xp-company-card">
            <span className="xp-company-card-title">Key Engineering Deliverables</span>
            <ul style={{ margin: '4px 0 0 18px', padding: 0, fontSize: 11, color: '#333' }}>
              {activeService.deliverables.map((item, idx) => (
                <li key={idx} style={{ marginBottom: 4 }}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="xp-company-card">
            <span className="xp-company-card-title">Technology Stack</span>
            <div className="xp-company-card-tags">
              {activeService.techStack.map((tech, idx) => (
                <span key={idx} className="xp-company-tag">{tech}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="xp-company-footer">
        <span style={{ fontSize: 11, color: '#666', marginRight: 'auto' }}>
          Consulting rate: Available on engagement scope basis.
        </span>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Contact Engineer
        </button>
      </div>
    </div>
  );
}
