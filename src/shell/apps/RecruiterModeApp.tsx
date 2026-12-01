/**
 * Windows XP & Modern Accessible Hybrid - Recruiter Mode (Experience B)
 * Streamlined professional engineering dossier and recruiter interface.
 */

import React from 'react';
import { withBasePath } from '../../app/basePath';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './RecruiterModeApp.css';

export const RecruiterModeApp: React.FC = () => {
  const openWindow = useWindowStore((state) => state.openWindow);
  const requestProjectDetail = useWindowStore((state) => state.requestProjectDetail);

  const handleOpenContact = () => {
    soundManager.playSystemSound('click');
    openWindow('contact', 'Contact');
  };

  const handleOpenProjects = (slug?: string) => {
    soundManager.playSystemSound('click');
    requestProjectDetail(slug ?? '');
    openWindow('projects', 'Projects');
  };

  const resumePdfUrl = withBasePath('assets/resume/resume.pdf');

  return (
    <div className="recruiter-container" role="region" aria-label="Professional Robotics Engineering Dossier">
      {/* Header Banner */}
      <header className="recruiter-header">
        <div className="recruiter-identity">
          <h1 className="recruiter-name">Josiah Saji</h1>
          <div className="recruiter-title">
            Robotics Engineer &bull; Autonomous Systems &bull; Embedded Linux &amp; Firmware
          </div>
          <div className="recruiter-meta">
            <span className="recruiter-meta-item">
              🎓 <strong>B.Tech:</strong> Robotics &amp; Automation (Saintgits College of Engineering, 2025)
            </span>
            <span className="recruiter-meta-item">
              💼 <strong>Current:</strong> Robotics Engineer at Evolve Robotics
            </span>
            <span className="recruiter-meta-item">
              📍 <strong>Location:</strong> Kerala, India
            </span>
          </div>
        </div>

        <div className="recruiter-header-actions">
          <a
            href={resumePdfUrl}
            download="Josiah_Saji_Resume.pdf"
            className="recruiter-cta-btn primary"
            onClick={() => soundManager.playSystemSound('click')}
            aria-label="Download ATS-verified resume PDF"
          >
            <XpAppIcon id="resume" size={16} />
            <span>Download Résumé (PDF)</span>
          </a>
          <button
            type="button"
            className="recruiter-cta-btn secondary"
            onClick={handleOpenContact}
          >
            <XpAppIcon id="contact" size={16} />
            <span>Contact Josiah</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="recruiter-content">
        {/* Executive Summary */}
        <section className="recruiter-section" aria-labelledby="summary-title">
          <h2 id="summary-title" className="recruiter-section-title">
            <XpAppIcon id="about" size={18} />
            <span>Executive Profile &amp; Engineering Focus</span>
          </h2>
          <div className="recruiter-summary-card">
            Robotics engineer specializing in <strong>ROS 2 middleware</strong>, <strong>differential-drive kinematics</strong>,
            and <strong>low-power embedded firmware (ESP32 / micro-ROS)</strong>. Proven track record developing
            physics-validated simulation packages, implementing hardware-in-the-loop motor PWM controllers with 500 ms command watchdogs,
            and deploying real-time sensor pipelines (LiDAR, IMU, GPS). Experienced in technical curriculum instruction and engineering leadership.
          </div>
        </section>

        {/* Technical Skills Categorization */}
        <section className="recruiter-section" aria-labelledby="skills-title">
          <h2 id="skills-title" className="recruiter-section-title">
            <XpAppIcon id="hardware" size={18} />
            <span>Categorized Technical Capabilities</span>
          </h2>
          <div className="recruiter-skills-grid">
            <div className="recruiter-skill-group">
              <div className="recruiter-skill-group-title">Robotics Middleware &amp; Nav</div>
              <div className="recruiter-skill-tags">
                <span className="recruiter-skill-tag">ROS 2 (Humble / Jazzy)</span>
                <span className="recruiter-skill-tag">micro-ROS (Wi-Fi DDS)</span>
                <span className="recruiter-skill-tag">SLAM Toolbox</span>
                <span className="recruiter-skill-tag">URDF / Xacro</span>
                <span className="recruiter-skill-tag">TF2 Dynamic Transforms</span>
                <span className="recruiter-skill-tag">Gazebo Physics Sim</span>
                <span className="recruiter-skill-tag">RViz2 Visualization</span>
              </div>
            </div>

            <div className="recruiter-skill-group">
              <div className="recruiter-skill-group-title">Embedded Systems &amp; Hardware</div>
              <div className="recruiter-skill-tags">
                <span className="recruiter-skill-tag">ESP32 (Dual-Core Xtensa)</span>
                <span className="recruiter-skill-tag">ESP32-C3 (RISC-V)</span>
                <span className="recruiter-skill-tag">FreeRTOS</span>
                <span className="recruiter-skill-tag">Hardware PWM (1 kHz 8-bit)</span>
                <span className="recruiter-skill-tag">Command Timeout Watchdogs</span>
                <span className="recruiter-skill-tag">Arduino Framework</span>
              </div>
            </div>

            <div className="recruiter-skill-group">
              <div className="recruiter-skill-group-title">Sensors, Power &amp; Protocols</div>
              <div className="recruiter-skill-tags">
                <span className="recruiter-skill-tag">RPLIDAR A1 2D Scanner</span>
                <span className="recruiter-skill-tag">MPU6050 6-Axis IMU</span>
                <span className="recruiter-skill-tag">24V-Class LiFePO4 Packs</span>
                <span className="recruiter-skill-tag">NMEA 0183 GPS</span>
                <span className="recruiter-skill-tag">I2C Fast Mode (400 kHz)</span>
                <span className="recruiter-skill-tag">UART Serial</span>
                <span className="recruiter-skill-tag">UDP DDS Transport</span>
              </div>
            </div>

            <div className="recruiter-skill-group">
              <div className="recruiter-skill-group-title">Programming &amp; Kinematics</div>
              <div className="recruiter-skill-tags">
                <span className="recruiter-skill-tag">Python 3</span>
                <span className="recruiter-skill-tag">Modern C++ (C++17)</span>
                <span className="recruiter-skill-tag">TypeScript / React</span>
                <span className="recruiter-skill-tag">Differential Kinematics</span>
                <span className="recruiter-skill-tag">Closed-Form 3-DOF Leg IK</span>
                <span className="recruiter-skill-tag">Cycloidal Trajectory Gen</span>
                <span className="recruiter-skill-tag">Linux / Ubuntu OS</span>
              </div>
            </div>
          </div>
        </section>

        {/* Professional Experience & Leadership */}
        <section className="recruiter-section" aria-labelledby="experience-title">
          <h2 id="experience-title" className="recruiter-section-title">
            <XpAppIcon id="services" size={18} />
            <span>Professional Experience &amp; Technical Leadership</span>
          </h2>
          <div className="recruiter-timeline">
            <div className="recruiter-item-card">
              <div className="recruiter-item-header">
                <div>
                  <h3 className="recruiter-item-title">Robotics Engineer</h3>
                  <div className="recruiter-item-subtitle">Evolve Robotics</div>
                </div>
                <span className="recruiter-item-badge">Professional Role &bull; Current</span>
              </div>
              <ul className="recruiter-item-bullets">
                <li>Engineers embedded firmware pipelines and ROS 2 communication nodes for mobile robotic prototypes.</li>
                <li>Configures real-time sensor integration (optical LiDAR, IMU filtering, motor encoder odometry).</li>
                <li>Conducts hardware-in-the-loop bench testing and safety failsafe validation for industrial platforms.</li>
              </ul>
            </div>

            <div className="recruiter-item-card">
              <div className="recruiter-item-header">
                <div>
                  <h3 className="recruiter-item-title">Technical Head / Leadership</h3>
                  <div className="recruiter-item-subtitle">Saintgits Robotics Society</div>
                </div>
                <span className="recruiter-item-badge">Leadership &amp; Instruction</span>
              </div>
              <ul className="recruiter-item-bullets">
                <li>Led hands-on robotics workshops and mentored engineering students across microcontroller programming and mechanical prototyping.</li>
                <li>Authored verified educational course materials and simulation teaching repositories for ROS 2 mobile robotics.</li>
                <li>Organized university technical seminars demonstrating differential drive kinematics and sensor fusion principles.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Education */}
        <section className="recruiter-section" aria-labelledby="education-title">
          <h2 id="education-title" className="recruiter-section-title">
            <XpAppIcon id="system-info" size={18} />
            <span>Formal Education &amp; Degree Major</span>
          </h2>
          <div className="recruiter-item-card">
            <div className="recruiter-item-header">
              <div>
                <h3 className="recruiter-item-title">Bachelor of Technology (B.Tech) in Robotics &amp; Automation</h3>
                <div className="recruiter-item-subtitle">Saintgits College of Engineering, Pathamuttom, Kottayam</div>
              </div>
              <span className="recruiter-item-badge">Graduating Class of 2025</span>
            </div>
            <ul className="recruiter-item-bullets">
              <li>Comprehensive coursework: Robot Kinematics &amp; Dynamics, Microcontroller Systems, Modern Control Engineering, Computer Vision, and Industrial Automation.</li>
              <li>Capstone research projects focused on hybrid powertrain agricultural robotics and closed-form legged locomotion models.</li>
            </ul>
          </div>
        </section>

        {/* Verified Engineering Projects Showcase */}
        <section className="recruiter-section" aria-labelledby="projects-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, borderBottom: '2px solid #e1e8f0', paddingBottom: 6 }}>
            <h2 id="projects-title" className="recruiter-section-title" style={{ border: 'none', padding: 0 }}>
              <XpAppIcon id="projects" size={18} />
              <span>Verified Engineering Projects &amp; Deployments</span>
            </h2>
            <button
              type="button"
              className="recruiter-proj-btn"
              style={{ flex: 'none', padding: '4px 12px' }}
              onClick={() => handleOpenProjects()}
            >
              Open Full Projects Explorer ↗
            </button>
          </div>

          <div className="recruiter-projects-grid">
            {/* Project 1 */}
            <div className="recruiter-project-card">
              <div className="recruiter-proj-header">
                <span className="recruiter-proj-badge">ROS 2 Middleware &amp; SLAM</span>
                <h3 className="recruiter-proj-title">ROS 2 Jazzy 2WD Differential-Drive Teaching Package</h3>
                <p className="recruiter-proj-desc">
                  Educational ROS 2 repository featuring parameterized URDF, Gazebo physics simulation, and SLAM Toolbox asynchronous mapping.
                </p>
              </div>
              <div className="recruiter-proj-specs">
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Kinematics</span>
                  <span className="recruiter-spec-val">r=0.065m, L=0.226m</span>
                </div>
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Laser Limit</span>
                  <span className="recruiter-spec-val">8.0 m configured</span>
                </div>
              </div>
              <div className="recruiter-proj-actions">
                <button type="button" className="recruiter-proj-btn" onClick={() => handleOpenProjects('ros2-mobile-robot')}>
                  View Case Study
                </button>
                <a
                  href="https://github.com/JosiahSK/ros2_jazzy_2wd_robot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="recruiter-proj-btn"
                >
                  GitHub ↗
                </a>
              </div>
            </div>

            {/* Project 2 */}
            <div className="recruiter-project-card">
              <div className="recruiter-proj-header">
                <span className="recruiter-proj-badge">Embedded Firmware</span>
                <h3 className="recruiter-proj-title">ESP32 micro-ROS 4-Pin PWM Wi-Fi Robot</h3>
                <p className="recruiter-proj-desc">
                  Micro-XRCE-DDS edge client running on ESP32 dual-core Xtensa with 1 kHz PWM motor control and 500 ms software command watchdog timer.
                </p>
              </div>
              <div className="recruiter-proj-specs">
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">PWM Channels</span>
                  <span className="recruiter-spec-val">4 Pins (25, 26, 27, 14)</span>
                </div>
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Watchdog</span>
                  <span className="recruiter-spec-val">500 ms timeout stop</span>
                </div>
              </div>
              <div className="recruiter-proj-actions">
                <button type="button" className="recruiter-proj-btn" onClick={() => handleOpenProjects('esp32-microros-robot')}>
                  View Case Study
                </button>
                <a
                  href="https://github.com/JosiahSK/esp32-microros-2wd-car"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="recruiter-proj-btn"
                >
                  GitHub ↗
                </a>
              </div>
            </div>

            {/* Project 3 */}
            <div className="recruiter-project-card">
              <div className="recruiter-proj-header">
                <span className="recruiter-proj-badge">Field Robotics Prototype</span>
                <h3 className="recruiter-proj-title">Agricultural Tilling Robot Prototype</h3>
                <p className="recruiter-proj-desc">
                  Hybrid mechanical architecture combining petrol cultivator engine with 24V electric rear-drive, 24V LiFePO4 battery, and 50 cm LiDAR obstacle cutoff.
                </p>
              </div>
              <div className="recruiter-proj-specs">
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Battery Voltage</span>
                  <span className="recruiter-spec-val">23.8V under load</span>
                </div>
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Obstacle Cutoff</span>
                  <span className="recruiter-spec-val">50 cm threshold</span>
                </div>
              </div>
              <div className="recruiter-proj-actions">
                <button type="button" className="recruiter-proj-btn" onClick={() => handleOpenProjects('tilling-robot')}>
                  View Case Study
                </button>
                <a
                  href="https://github.com/JosiahSK/autonomous-tilling-robot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="recruiter-proj-btn"
                >
                  GitHub ↗
                </a>
              </div>
            </div>

            {/* Project 4 */}
            <div className="recruiter-project-card">
              <div className="recruiter-proj-header">
                <span className="recruiter-proj-badge">Wearable IoT &amp; Embedded</span>
                <h3 className="recruiter-proj-title">NIVA Wearable Fall Detection System</h3>
                <p className="recruiter-proj-desc">
                  Untethered ESP32-C3 RISC-V wearable monitoring 6-axis MPU6050 acceleration vectors and triggering an active buzzer with on-device Wi-Fi configuration.
                </p>
              </div>
              <div className="recruiter-proj-specs">
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Microcontroller</span>
                  <span className="recruiter-spec-val">ESP32-C3 RISC-V</span>
                </div>
                <div className="recruiter-spec-item">
                  <span className="recruiter-spec-lbl">Alerting</span>
                  <span className="recruiter-spec-val">Active Buzzer + Web</span>
                </div>
              </div>
              <div className="recruiter-proj-actions">
                <button type="button" className="recruiter-proj-btn" onClick={() => handleOpenProjects('niva')}>
                  View Case Study
                </button>
                <button type="button" className="recruiter-proj-btn" onClick={handleOpenContact}>
                  Inquire
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="recruiter-footer">
        <div>
          &copy; 2025 Josiah Saji &bull; All engineering metrics and performance data verified against Git repository commits.
        </div>
        <div className="recruiter-footer-links">
          <a
            href="https://github.com/JosiahSK"
            target="_blank"
            rel="noopener noreferrer"
            className="recruiter-footer-link"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com/in/josiah-saji"
            target="_blank"
            rel="noopener noreferrer"
            className="recruiter-footer-link"
          >
            LinkedIn
          </a>
          <a
            href="mailto:josiahsaji2k03@gmail.com"
            className="recruiter-footer-link"
          >
            Email
          </a>
          <a
            href={resumePdfUrl}
            download="Josiah_Saji_Resume.pdf"
            className="recruiter-footer-link"
          >
            Download PDF
          </a>
        </div>
      </footer>
    </div>
  );
};
