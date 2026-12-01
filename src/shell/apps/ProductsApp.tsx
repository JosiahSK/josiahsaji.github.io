/**
 * Windows XP Luna — Products Application (Company Persona)
 * Robotics Hardware & Software Platforms Showcase
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './CompanyApps.css';

interface ProductItem {
  id: string;
  name: string;
  category: string;
  status: string;
  summary: string;
  specifications: Record<string, string>;
  highlights: string[];
}

const PRODUCTS: ProductItem[] = [
  {
    id: 'amr-platform',
    name: 'ROS 2 Autonomous Mobile Robot (AMR)',
    category: 'Mobile Robotics',
    status: 'Teaching & Simulation Available',
    summary:
      'Differential-drive mobile robotics platform built with ROS 2 Jazzy, Nav2 costmaps, and SLAM Toolbox asynchronous mapping.',
    specifications: {
      Kinematics: 'Differential drive (r = 0.065 m, separation = 0.22 m)',
      Sensing: 'RPLiDAR A1 (configured up to 8.0 m in SLAM Toolbox)',
      Mapping: 'SLAM Toolbox online async mapping (50 Hz map->odom rate)',
      Navigation: 'Nav2 Costmap2D layer integration & path planning',
      Simulation: 'Gazebo simulation launch configurations & URDF model',
    },
    highlights: [
      'Differential drive kinematic formulation with TF2 coordinate transforms',
      'Configured 0.05 m grid resolution in SLAM Toolbox',
      'URDF / Xacro robot description with Gazebo physics definitions',
    ],
  },
  {
    id: 'microros-node',
    name: 'ESP32 micro-ROS Differential-Drive Node',
    category: 'Embedded Nodes',
    status: 'Firmware Implementation Available',
    summary:
      'Embedded robotics firmware for ESP32 microcontroller running micro-ROS client over Wi-Fi, subscribing to cmd_vel with hardware PWM motor actuation.',
    specifications: {
      Microcontroller: 'ESP32-WROOM-32 (Xtensa dual-core up to 240 MHz)',
      Actuation: '4-pin LEDC PWM at 1 kHz, 8-bit resolution (GPIO 25, 26, 27, 14)',
      Failsafe: '500 ms application command-age timeout stopping motors (zero PWM)',
      Power: '2S Li-ion battery (7.4 V nominal) or DC supply with shared ground',
      Middleware: 'micro-ROS Client over Wi-Fi UDP to micro-ROS Agent',
    },
    highlights: [
      'Native ROS 2 geometry_msgs/Twist subscriber directly on microcontroller',
      'Hardware LEDC PWM motor control without enable jumpers',
      'Automatic zero-PWM motor stop on 500 ms communication loss',
    ],
  },
  {
    id: 'tilling-robot',
    name: 'Agricultural Tilling Robot Prototype',
    category: 'Agricultural Robotics',
    status: 'Documented Prototype & Subsystem Test Notes',
    summary:
      'Documented agricultural prototype architecture combining a front-mounted two-stroke petrol cultivator engine for soil tilling with a rear-wheel-drive electric motor.',
    specifications: {
      TillingEngine: 'Front-mounted 2-stroke petrol cultivator engine',
      Drivetrain: 'Single 24V DC motor with chain transmission (rear drive)',
      Power: '24V-class LiFePO4 battery pack (stable at 23.8V under load in test notes)',
      Failsafe: 'Mechanical emergency throttle override lever',
      Sensing: 'RPLiDAR A1 (50 cm stop threshold) + NEO-6M GPS (~3 m drift)',
    },
    highlights: [
      'Forward driving tested stable at 0.3 m/s in bench and field notes',
      'LiDAR obstacle stop evaluated at 50 cm distance threshold',
      'Tilling blade evaluated as effective on soft soil in repository test notes',
    ],
  },
  {
    id: 'niva-wearable',
    name: 'NIVA Fall Detection Wearable System',
    category: 'Healthcare & Wearables',
    status: 'Hardware Prototype & Sensor Verification',
    summary:
      'Wearable fall detection system combining an ESP32-C3 microcontroller, 6-axis MPU6050 IMU, active buzzer audio alarm, and standalone local web interface.',
    specifications: {
      Microcontroller: 'ESP32-C3 RISC-V @ 160 MHz (integrated Wi-Fi & BLE)',
      IMU: 'MPU-6050 6-Axis Accelerometer + Gyroscope (I2C interface)',
      AlertOutput: 'Active buzzer local audio alarm',
      Interface: 'Standalone local Wi-Fi embedded web interface',
      Algorithm: 'Threshold-based acceleration vector magnitude spike and orientation change',
    },
    highlights: [
      'Self-contained wearable prototype with local acoustic alarm',
      'Standalone local web interface running directly on ESP32-C3',
      'Motion data acquisition and threshold verification over I2C',
    ],
  },
];

export function ProductsApp() {
  const firstProduct = PRODUCTS[0];
  const [selectedId, setSelectedId] = useState<string>(firstProduct ? firstProduct.id : '');
  const openWindow = useWindowStore((state) => state.openWindow);

  const activeProduct = PRODUCTS.find((p) => p.id === selectedId) ?? firstProduct;
  if (!activeProduct) return null;

  const handleInquire = () => {
    soundManager.playSystemSound('click');
    openWindow('contact', 'Contact Josiah Saji');
  };

  return (
    <div className="xp-company-app" role="region" aria-label="Robotics Products">
      {/* Header */}
      <div className="xp-company-header">
        <div className="xp-company-title-area">
          <XpAppIcon id="products" size={24} />
          <div>
            <div className="xp-company-title">Robotics Hardware & Systems Showcase</div>
            <div className="xp-company-subtitle">Josiah Saji — Platforms & Embedded Designs</div>
          </div>
        </div>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Inquire About Platform
        </button>
      </div>

      {/* Body */}
      <div className="xp-company-body">
        {/* Navigation Sidebar */}
        <div className="xp-company-sidebar" role="tablist" aria-label="Products list">
          {PRODUCTS.map((p) => {
            const isActive = p.id === selectedId;
            const shortName = p.name.split(' ')[0] ?? p.name;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`xp-company-nav-btn${isActive ? ' active' : ''}`}
                onClick={() => {
                  soundManager.playSystemSound('click');
                  setSelectedId(p.id);
                }}
              >
                <span>{shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="xp-company-content" role="tabpanel">
          <h2 className="xp-company-section-title">
            <XpAppIcon id="products" size={16} />
            <span>{activeProduct.name}</span>
          </h2>

          <div className="xp-company-card">
            <div className="xp-company-card-header">
              <span className="xp-company-card-title">{activeProduct.category}</span>
              <span className="xp-company-card-badge">{activeProduct.status}</span>
            </div>
            <p className="xp-company-card-desc">{activeProduct.summary}</p>
          </div>

          <div className="xp-company-card">
            <span className="xp-company-card-title">Technical Specifications</span>
            <table style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse', marginTop: 4 }}>
              <tbody>
                {Object.entries(activeProduct.specifications).map(([key, val]) => (
                  <tr key={key} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '3px 0', fontWeight: 'bold', width: '30%', color: '#333' }}>{key}</td>
                    <td style={{ padding: '3px 0', color: '#555' }}>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="xp-company-card">
            <span className="xp-company-card-title">Key Engineering Highlights</span>
            <ul style={{ margin: '4px 0 0 18px', padding: 0, fontSize: 11, color: '#333' }}>
              {activeProduct.highlights.map((h, idx) => (
                <li key={idx} style={{ marginBottom: 4 }}>{h}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="xp-company-footer">
        <span style={{ fontSize: 11, color: '#666', marginRight: 'auto' }}>
          Open-source design files and documentation available on request.
        </span>
        <button
          type="button"
          className="xp-company-action-btn primary"
          onClick={handleInquire}
        >
          Request Technical Spec Sheet
        </button>
      </div>
    </div>
  );
}
