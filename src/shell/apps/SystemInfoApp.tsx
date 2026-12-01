/**
 * Windows XP Luna - System Properties / System Information Application
 * Authentic system configuration dialog with Device Manager & ROS 2 environment details.
 */

import React, { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './SystemInfoApp.css';

export const SystemInfoApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'hardware' | 'ros2'>('general');
  const closeWindow = useWindowStore((state) => state.closeWindow);
  const windows = useWindowStore((state) => state.windows);
  const currentWindow = windows.find((w) => w.appId === 'system-info');

  const handleClose = () => {
    soundManager.playSystemSound('click');
    if (currentWindow) {
      closeWindow(currentWindow.id);
    }
  };

  return (
    <div className="system-info-dialog" role="dialog" aria-label="System Properties">
      {/* Tab Control */}
      <div className="system-info-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'general'}
          className={`system-info-tab-btn${activeTab === 'general' ? ' active' : ''}`}
          onClick={() => {
            soundManager.playSystemSound('click');
            setActiveTab('general');
          }}
        >
          General
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'hardware'}
          className={`system-info-tab-btn${activeTab === 'hardware' ? ' active' : ''}`}
          onClick={() => {
            soundManager.playSystemSound('click');
            setActiveTab('hardware');
          }}
        >
          Device Manager
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ros2'}
          className={`system-info-tab-btn${activeTab === 'ros2' ? ' active' : ''}`}
          onClick={() => {
            soundManager.playSystemSound('click');
            setActiveTab('ros2');
          }}
        >
          Robotics Environment
        </button>
      </div>

      {/* Tab Content */}
      <div className="system-info-body" role="tabpanel">
        {activeTab === 'general' && (
          <div>
            {/* System Info */}
            <div className="system-info-section">
              <div className="system-info-icon-area">
                <XpAppIcon id="system-properties" size={48} />
              </div>
              <div className="system-info-details">
                <span className="system-info-heading">System:</span>
                <span>Microsoft Windows XP Professional</span>
                <span>Version 2002 &bull; Service Pack 3</span>
                <span>Luna Blue Engineering Workstation</span>
              </div>
            </div>

            <div className="system-info-divider" />

            {/* Registration */}
            <div className="system-info-section">
              <div className="system-info-icon-area" style={{ width: 48, textAlign: 'center' }}>
                <XpAppIcon id="user-folder" size={32} />
              </div>
              <div className="system-info-details">
                <span className="system-info-heading">Registered to:</span>
                <strong>Josiah Saji</strong>
                <span>Saintgits College of Engineering</span>
                <span>Degree: B.Tech in Robotics &amp; Automation (2025)</span>
                <span>Employer: Evolve Robotics (Robotics Engineer)</span>
              </div>
            </div>

            <div className="system-info-divider" />

            {/* Workstation Computer */}
            <div className="system-info-section">
              <div className="system-info-icon-area" style={{ width: 48, textAlign: 'center' }}>
                <XpAppIcon id="my-computer" size={32} />
              </div>
              <div className="system-info-details">
                <span className="system-info-heading">Developer Workstation:</span>
                <span>AMD Ryzen 7 7730U with Radeon Graphics</span>
                <span>Ubuntu 24.04 LTS Dual-Boot / ROS 2 Jazzy &amp; Humble</span>
                <span>16.0 GB RAM (approx. 14 GiB usable) &bull; NVMe SSD Storage</span>
              </div>
            </div>

            <div style={{ fontSize: 10, color: '#666', marginTop: 8, fontStyle: 'italic' }}>
              * Documents developer Josiah Saji&apos;s verified primary engineering workstation environment; does not probe visitor client hardware.
            </div>
          </div>
        )}

        {activeTab === 'hardware' && (
          <div>
            <div style={{ marginBottom: 10, fontSize: 11, color: '#444' }}>
              Verified robotics microcontrollers, sensor buses, and physical powertrains:
            </div>

            <ul className="device-tree">
              <li className="device-category">
                <XpAppIcon id="hardware" size={16} />
                <span>Robotics Microcontrollers &amp; Edge Compute</span>
              </li>
              <ul className="device-items">
                <li className="device-item">
                  <span>&bull;</span>
                  <span>ESP32 Dual-Core Xtensa LX6 @ 240 MHz (micro-ROS Client)</span>
                </li>
                <li className="device-item">
                  <span>&bull;</span>
                  <span>ESP32-C3 RISC-V 32-bit @ 160 MHz (NIVA Wearable Edge Node)</span>
                </li>
              </ul>

              <li className="device-category" style={{ marginTop: 8 }}>
                <XpAppIcon id="hardware" size={16} />
                <span>Optical Perception &amp; Motion Sensors</span>
              </li>
              <ul className="device-items">
                <li className="device-item">
                  <span>&bull;</span>
                  <span>Slamtec RPLIDAR A1 360° 2D Laser Scanner (8.0 m configured range)</span>
                </li>
                <li className="device-item">
                  <span>&bull;</span>
                  <span>TDK InvenSense MPU6050 6-Axis Motion Tracking IMU (I2C 0x68)</span>
                </li>
                <li className="device-item">
                  <span>&bull;</span>
                  <span>NMEA 0183 GPS Logging Receiver (Serial UART @ 9600 baud)</span>
                </li>
              </ul>

              <li className="device-category" style={{ marginTop: 8 }}>
                <XpAppIcon id="hardware" size={16} />
                <span>Power Systems &amp; Actuators</span>
              </li>
              <ul className="device-items">
                <li className="device-item">
                  <span>&bull;</span>
                  <span>24V-Class LiFePO4 Battery Pack (23.8V under active motor load)</span>
                </li>
                <li className="device-item">
                  <span>&bull;</span>
                  <span>24V DC Geared Propulsion Motor with Sprocket Roller Chain Transmission</span>
                </li>
                <li className="device-item">
                  <span>&bull;</span>
                  <span>4-Channel LEDC Hardware PWM Motor Driver (1 kHz, GPIO 25, 26, 27, 14)</span>
                </li>
              </ul>
            </ul>
          </div>
        )}

        {activeTab === 'ros2' && (
          <div>
            <div style={{ marginBottom: 10, fontSize: 11, color: '#444' }}>
              Active ROS 2 middleware environment variables and communication parameters:
            </div>

            <table className="env-table">
              <thead>
                <tr>
                  <th>Variable</th>
                  <th>Configured Value</th>
                  <th>Subsystem Role</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>ROS_DISTRO</td>
                  <td>jazzy</td>
                  <td>Target robotics distribution for 2WD platform</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>ROS_DOMAIN_ID</td>
                  <td>42</td>
                  <td>Isolated DDS network domain partition</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>RMW_IMPLEMENTATION</td>
                  <td>rmw_cyclonedds_cpp</td>
                  <td>DDS communication middleware provider</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>MICROROS_TRANSPORT</td>
                  <td>udp4 / port 8888</td>
                  <td>Wireless micro-ROS agent connection bridge</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>LIDAR_MAX_RANGE</td>
                  <td>8.0m</td>
                  <td>Planar laser scan filter cutoff threshold</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 'bold', color: '#003399' }}>CMD_VEL_TIMEOUT_MS</td>
                  <td>500</td>
                  <td>Emergency software watchdog command cutoff</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dialog Footer */}
      <div className="system-info-footer">
        <button
          type="button"
          className="xp-btn"
          style={{ minWidth: 70 }}
          onClick={handleClose}
        >
          OK
        </button>
        <button
          type="button"
          className="xp-btn"
          style={{ minWidth: 70 }}
          onClick={handleClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
