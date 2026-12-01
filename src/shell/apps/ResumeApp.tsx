import { useState } from 'react';
import { withBasePath } from '../../app/basePath';
import { XpAppIcon } from '../icons/XpAppIcon';
import './ResumeApp.css';

export function ResumeApp() {
  const [activeSection, setActiveSection] = useState<'all' | 'experience' | 'skills' | 'education'>('all');

  return (
    <div className="resume-app-container">
      {/* WordPad Style Toolbar */}
      <div className="resume-toolbar" role="toolbar" aria-label="Resume document actions">
        <a
          href={withBasePath('legacy/index.html')}
          className="resume-tool-btn"
          title="Open Standard HTML Portfolio"
        >
          <span className="tool-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="standard-html" size={16} />
          </span>
          <span>Standard View</span>
        </a>
        <button
          type="button"
          className="resume-tool-btn"
          onClick={() => window.print()}
          title="Print document"
        >
          <span className="tool-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="printer" size={16} />
          </span>
          <span>Print</span>
        </button>
        <div className="resume-tool-separator" />
        <div className="resume-filter-group">
          <span className="filter-label">Filter:</span>
          {(['all', 'experience', 'skills', 'education'] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              className={`resume-filter-btn${activeSection === sec ? ' active' : ''}`}
              onClick={() => setActiveSection(sec)}
            >
              {sec.charAt(0).toUpperCase() + sec.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Document Workspace */}
      <div className="resume-document-workspace">
        <div className="resume-sheet">
          {/* Header */}
          <header className="resume-header">
            <h1 className="resume-name">Josiah Saji</h1>
            <p className="resume-title">Robotics Systems Engineer &amp; Educator</p>
            <div className="resume-meta">
              <span>Location: Kerala, India</span>
              <span>•</span>
              <span>Specialization: ROS 2, Analytical Kinematics &amp; micro-ROS</span>
            </div>
          </header>

          <hr className="resume-divider" />

          {/* Executive Summary */}
          {(activeSection === 'all' || activeSection === 'experience') && (
            <section className="resume-section">
              <h2 className="resume-section-title">Professional Summary</h2>
              <p className="resume-paragraph">
                Robotics engineer specializing in modular ROS 2 system architectures, analytical multi-body
                kinematics, cycloidal trajectory generation, and micro-ROS embedded hardware integration.
                Dedicated to verifiable engineering disclosures, mathematically grounded algorithms, and
                hands-on hardware prototyping. Experienced in authoring educational robotics repositories
                and course materials for differential-drive mobile robotics.
              </p>
            </section>
          )}

          {/* Technical Competencies */}
          {(activeSection === 'all' || activeSection === 'skills') && (
            <section className="resume-section">
              <h2 className="resume-section-title">Technical Competencies</h2>
              <div className="skills-grid">
                <div className="skill-category">
                  <strong>Robotics &amp; Middleware:</strong>
                  <span>ROS 2 (Jazzy, Humble), micro-ROS, Gazebo Classic &amp; Harmonic, TF2, URDF/Xacro, RViz2</span>
                </div>
                <div className="skill-category">
                  <strong>Kinematics &amp; Control:</strong>
                  <span>Closed-form analytical 3-DOF IK, cycloid foot trajectories, differential-drive kinematics, PID tuning</span>
                </div>
                <div className="skill-category">
                  <strong>Programming &amp; Tools:</strong>
                  <span>C++ (17/20), Python (3.10+), Embedded C, CMake, Linux (Ubuntu), Git, PlatformIO, Vitest</span>
                </div>
                <div className="skill-category">
                  <strong>Embedded &amp; Hardware:</strong>
                  <span>ESP32-WROOM-32, FreeRTOS, I2C, SPI, UART, PWM motor drivers, 24V LiFePO4 battery systems</span>
                </div>
              </div>
            </section>
          )}

          {/* Engineering Projects */}
          {(activeSection === 'all' || activeSection === 'experience') && (
            <section className="resume-section">
              <h2 className="resume-section-title">Key Robotics Engineering Projects</h2>
              
              <div className="resume-entry">
                <div className="entry-header">
                  <strong>ROS 2 Quadruped Locomotion Framework</strong>
                  <span className="entry-tag">Analytical Kinematics &amp; Trajectory Generation</span>
                </div>
                <p className="entry-desc">
                  Engineered a modular ROS 2 legged locomotion framework featuring closed-form analytical
                  3-DOF inverse kinematics and cycloidal foot swing trajectories. Implemented five discrete
                  gait presets (Trot, Walk, Pace, Crawl, Bound) with comprehensive kinematics unit tests.
                </p>
              </div>

              <div className="resume-entry">
                <div className="entry-header">
                  <strong>ROS 2 Jazzy 2WD Differential-Drive Teaching Platform</strong>
                  <span className="entry-tag">Course Repository &amp; Gazebo Simulation</span>
                </div>
                <p className="entry-desc">
                  Authored an educational ROS 2 Jazzy differential-drive robot repository covering URDF
                  chassis design, teleoperation, LiDAR visualization, and Gazebo diff-drive plugin integration
                  with verified wheel acceleration limits.
                </p>
              </div>

              <div className="resume-entry">
                <div className="entry-header">
                  <strong>ESP32 micro-ROS Wi-Fi Differential-Drive Robot</strong>
                  <span className="entry-tag">Embedded micro-ROS &amp; Real-Time Firmware</span>
                </div>
                <p className="entry-desc">
                  Developed an ESP32 micro-ROS firmware interface communicating via Wi-Fi UDP. Implemented
                  differential-drive velocity mixing, 4-pin PWM motor control, and configurable command-timeout
                  motor safety guards.
                </p>
              </div>

              <div className="resume-entry">
                <div className="entry-header">
                  <strong>Agricultural Tilling Robot Prototype</strong>
                  <span className="entry-tag">Hardware Prototyping &amp; Field Telemetry</span>
                </div>
                <p className="entry-desc">
                  Built a field tilling hardware prototype featuring a custom steel chassis, 24V chain drivetrain,
                  24V-class LiFePO4 power distribution, GPS NMEA coordinate logging, and a front cultivator engine.
                </p>
              </div>
            </section>
          )}

          {/* Education */}
          {(activeSection === 'all' || activeSection === 'education') && (
            <section className="resume-section">
              <h2 className="resume-section-title">Education &amp; Academic Background</h2>
              <div className="resume-entry">
                <div className="entry-header">
                  <strong>Bachelor of Technology (B.Tech) in Robotics / Mechanical Engineering</strong>
                  <span className="entry-date">Graduated with Honors</span>
                </div>
                <p className="entry-desc">
                  Coursework in Multibody Dynamics, Control Systems, Autonomous Robotics, Microprocessor Systems,
                  and Computer Vision.
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
