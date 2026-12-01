/**
 * Windows XP Luna — Case Studies Application (Company Persona)
 * Industrial & Research Deployments, Metrics, and Outcomes
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './CompanyApps.css';

interface CaseStudyItem {
  id: string;
  title: string;
  clientSector: string;
  duration: string;
  problem: string;
  approach: string;
  metrics: Array<{ label: string; value: string }>;
  outcome: string;
}

const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'agricultural-tiller',
    title: 'Agricultural Tilling Robot Prototype Architecture & Subsystem Testing',
    clientSector: 'Agricultural Robotics',
    duration: 'Documented Architecture & Subsystem Tests',
    problem:
      'Designing a smallholder agricultural robot requires integrating a high-power soil tilling mechanism with electric propulsion, safe power management, and reliable obstacle detection.',
    approach:
      'Engineered an agricultural prototype combining a front-mounted two-stroke petrol cultivator engine for tilling with a rear-wheel-drive electric motor powered by a 24V-class LiFePO4 battery. Conducted benchtop and field tests recorded in repository documentation.',
    metrics: [
      { label: 'LiFePO4 Voltage', value: '23.8V under load' },
      { label: 'Forward Velocity', value: '0.3 m/s tested' },
      { label: 'Obstacle Stop', value: '50 cm threshold' },
      { label: 'GPS Logging', value: '~3 m drift observed' },
    ],
    outcome:
      'Documented prototype architecture and verified subsystem test notes submitted to YIP 7.0; autonomous navigation recorded as ongoing in testing notes.',
  },
  {
    id: 'teaching-robot',
    title: 'ROS 2 Jazzy 2WD Differential-Drive Teaching Package',
    clientSector: 'Robotics Education & Simulation Frameworks',
    duration: 'ROS 2 Jazzy & Gazebo Integration',
    problem:
      'Teaching modern robotics software requires an accessible yet rigorous differential-drive package covering URDF description, Gazebo simulation, teleoperation, and asynchronous SLAM mapping without proprietary hardware dependencies.',
    approach:
      'Constructed an educational ROS 2 Jazzy repository with verified differential-drive kinematic parameters (wheel radius r = 0.065 m, track gauge L = 0.226 m), SLAM Toolbox online asynchronous mapping with an 8.0 m laser range limit, and 50 Hz TF2 map->odom transform publishing.',
    metrics: [
      { label: 'Wheel Radius', value: 'r = 0.065 m' },
      { label: 'Track Gauge', value: 'L = 0.226 m' },
      { label: 'Laser Max Range', value: '8.0 m limit' },
      { label: 'TF2 Publish Rate', value: '50 Hz map->odom' },
    ],
    outcome:
      'Delivered fully functional ROS 2 Jazzy teaching repository with Gazebo simulation launch resources, RViz2 configurations, and differential-drive URDF robot description.',
  },
  {
    id: 'warehouse-amr',
    title: 'Autonomous Mobile Robot (AMR) — Navigation & Vision Architecture',
    clientSector: 'Industrial Logistics & Autonomous Systems (In Development)',
    duration: 'System Architecture & Simulation Exploration',
    problem:
      'Autonomous indoor material transport requires high-reliability path planning, dynamic obstacle avoidance in warehouse environments, and destination scheduling with vision-based recognition.',
    approach:
      'Formulated target software architecture integrating ROS 2 Jazzy Nav2 costmaps, planned YOLO-based visual object detection for destination recognition, and differential-drive path planning in simulation. Physical hardware decisions (wheel radius, motors, battery pack, chassis dimensions) remain unfinalized pending physical prototype fabrication.',
    metrics: [
      { label: 'Development Stage', value: 'Simulation / Architecture' },
      { label: 'Target Distribution', value: 'ROS 2 Jazzy (Ubuntu 24.04)' },
      { label: 'Navigation Stack', value: 'Nav2 Architecture (Jazzy)' },
      { label: 'Perception Status', value: 'YOLO Pipeline Planned' },
      { label: 'Physical Status', value: 'NOT Physically Operational' },
    ],
    outcome:
      'Established software architecture, node communication interfaces, and simulation testing environments. Physical prototyping and real-world deployment remain future work.',
  },
  {
    id: 'esp32-robot',
    title: 'ESP32 micro-ROS Wi-Fi Differential-Drive Edge Controller',
    clientSector: 'Embedded IoT & Robotics Firmware',
    duration: 'Firmware Engineering & Hardware Benchtop Testing',
    problem:
      'Low-cost mobile robots require real-time motor control and low-latency ROS 2 topic subscriptions without the resource overhead of a full Linux OS on the robot base.',
    approach:
      'Developed micro-ROS client firmware for the ESP32-WROOM-32 utilizing Micro-XRCE-DDS over Wi-Fi UDP. Implemented 4-pin pure PWM motor modulation on GPIO 25, 26, 27, and 14 using the hardware LEDC peripheral at 1 kHz, paired with a 500 ms application-level main-loop command timeout safety check.',
    metrics: [
      { label: 'Microcontroller', value: 'ESP32-WROOM-32' },
      { label: 'PWM Peripheral', value: '1 kHz (8-bit LEDC)' },
      { label: 'Safety Timeout', value: '500 ms cutoff (Zero PWM)' },
      { label: 'Motor Pins', value: 'GPIO 25, 26, 27, 14' },
    ],
    outcome:
      'Validated open-loop teleoperated locomotion via micro-ROS agent over Wi-Fi with reliable motor cutoff upon wireless packet loss.',
  },
  {
    id: 'niva-wearable',
    title: 'NIVA: Standalone ESP32-C3 Wearable Fall Detection System',
    clientSector: 'Healthcare Wearables & IoT',
    duration: 'Hardware Prototype & Sensor Verification',
    problem:
      'Wearable fall detectors need immediate local acoustic alerting and direct wireless configuration without relying on cloud servers or proprietary smartphone apps.',
    approach:
      'Built a standalone wearable prototype using an ESP32-C3 RISC-V microcontroller with an MPU6050 6-axis accelerometer/gyroscope, active buzzer alarm, and an embedded local Wi-Fi web interface hosted directly on the device.',
    metrics: [
      { label: 'Microcontroller', value: 'ESP32-C3 @ 160 MHz' },
      { label: 'IMU Channels', value: '6-Axis (Accel + Gyro)' },
      { label: 'Local Alarm', value: 'Active Buzzer' },
      { label: 'Interface', value: 'Standalone Local Wi-Fi' },
    ],
    outcome:
      'Validated hardware prototype with real-time motion sensor reading over I2C, threshold fall detection logic, and on-device web telemetry.',
  },
];

export function CaseStudiesApp() {
  const firstStudy = CASE_STUDIES[0];
  const [selectedId, setSelectedId] = useState<string>(firstStudy ? firstStudy.id : '');
  const openWindow = useWindowStore((state) => state.openWindow);

  const activeStudy = CASE_STUDIES.find((c) => c.id === selectedId) ?? firstStudy;
  if (!activeStudy) return null;

  const handleInquire = () => {
    soundManager.playSystemSound('click');
    openWindow('contact', 'Contact Josiah Saji');
  };

  return (
    <div className="xp-company-app" role="region" aria-label="Case Studies">
      {/* Header */}
      <div className="xp-company-header">
        <div className="xp-company-title-area">
          <XpAppIcon id="case-studies" size={24} />
          <div>
            <div className="xp-company-title">Engineering Case Studies & Deployment Metrics</div>
            <div className="xp-company-subtitle">Josiah Saji — Field Deployments & Research Validations</div>
          </div>
        </div>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Discuss a Project
        </button>
      </div>

      {/* Body */}
      <div className="xp-company-body">
        {/* Navigation Sidebar */}
        <div className="xp-company-sidebar" role="tablist" aria-label="Case studies list">
          {CASE_STUDIES.map((c) => {
            const isActive = c.id === selectedId;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`xp-company-nav-btn${isActive ? ' active' : ''}`}
                onClick={() => {
                  soundManager.playSystemSound('click');
                  setSelectedId(c.id);
                }}
              >
                <span>{c.clientSector.split(' ')[0]} Case</span>
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="xp-company-content" role="tabpanel">
          <h2 className="xp-company-section-title">
            <XpAppIcon id="case-studies" size={16} />
            <span>{activeStudy.title}</span>
          </h2>

          <div className="xp-company-card">
            <div className="xp-company-card-header">
              <span className="xp-company-card-title">Sector: {activeStudy.clientSector}</span>
              <span className="xp-company-card-badge">{activeStudy.duration}</span>
            </div>
            <div style={{ marginTop: 4 }}>
              <strong style={{ fontSize: 11, color: '#990000' }}>Problem: </strong>
              <p className="xp-company-card-desc" style={{ display: 'inline' }}>{activeStudy.problem}</p>
            </div>
          </div>

          <div className="xp-company-card">
            <strong style={{ fontSize: 11, color: '#0055aa' }}>Engineering Approach:</strong>
            <p className="xp-company-card-desc">{activeStudy.approach}</p>
          </div>

          <div className="xp-company-card">
            <span className="xp-company-card-title">Verified Quantitative Metrics</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 4 }}>
              {activeStudy.metrics.map((m, idx) => (
                <div key={idx} style={{ background: '#eef4fc', border: '1px solid #c8dcf4', padding: '6px 8px', borderRadius: 3 }}>
                  <div style={{ fontSize: 10, color: '#556688' }}>{m.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 'bold', color: '#003399' }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="xp-company-card">
            <strong style={{ fontSize: 11, color: '#008800' }}>Project Outcome:</strong>
            <p className="xp-company-card-desc">{activeStudy.outcome}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="xp-company-footer">
        <span style={{ fontSize: 11, color: '#666', marginRight: 'auto' }}>
          Detailed technical whitepapers and field test datasets available.
        </span>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Request Technical Brief
        </button>
      </div>
    </div>
  );
}
