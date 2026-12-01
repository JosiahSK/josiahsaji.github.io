import { useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './AboutApp.css';

export function AboutApp() {
  const [activeTab, setActiveTab] = useState<'general' | 'philosophy' | 'lab' | 'stack'>('general');

  return (
    <div className="about-app-container">
      {/* Windows XP Tabs */}
      <div className="about-tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'general'}
          className={`about-tab${activeTab === 'general' ? ' active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          General
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'philosophy'}
          className={`about-tab${activeTab === 'philosophy' ? ' active' : ''}`}
          onClick={() => setActiveTab('philosophy')}
        >
          Philosophy
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lab'}
          className={`about-tab${activeTab === 'lab' ? ' active' : ''}`}
          onClick={() => setActiveTab('lab')}
        >
          Hardware Lab
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'stack'}
          className={`about-tab${activeTab === 'stack' ? ' active' : ''}`}
          onClick={() => setActiveTab('stack')}
        >
          Stack
        </button>
      </div>

      {/* Tab Panel Content */}
      <div className="about-tab-panel">
        {activeTab === 'general' && (
          <div className="tab-pane">
            <div className="system-identity-row">
              <div className="system-graphic" aria-hidden="true">
                <span className="big-system-icon">
                  <XpAppIcon id="system-properties" size={48} />
                </span>
                <span className="system-sub-badge">XP-ROBOTICS</span>
              </div>
              <div className="system-details-box">
                <h2 className="system-heading">System:</h2>
                <p className="system-info-line">Josiah Saji Portfolio Workstation</p>
                <p className="system-info-line">Professional Edition (Build 2026)</p>
                <p className="system-info-line">ROS 2 Jazzy Jalisco Environment</p>

                <h2 className="system-heading" style={{ marginTop: '12px' }}>Manufactured &amp; Supported By:</h2>
                <div className="registered-to-box">
                  <p className="strong-line">Josiah Saji</p>
                  <p className="info-line">Robotics Systems Engineer &amp; Course Author</p>
                  <p className="info-line">Core Focus: Legged Locomotion, Kinematics, micro-ROS</p>
                  <p className="info-line">Location: Kerala, India</p>
                </div>
              </div>
            </div>

            <fieldset className="xp-groupbox">
              <legend>Workstation Specifications</legend>
              <div className="spec-grid">
                <div><strong>Simulation Engines:</strong> Gazebo Classic 11 &amp; Gazebo Sim (Harmonic)</div>
                <div><strong>Kinematic Architecture:</strong> 12-DOF Analytical 3-DOF Legged IK, Cycloidal Gait</div>
                <div><strong>Embedded Core:</strong> ESP32-WROOM-32 with FreeRTOS &amp; Wi-Fi UDP</div>
                <div><strong>Safety Guard:</strong> Command-timeout watchdog &amp; motor failsafes</div>
              </div>
            </fieldset>
          </div>
        )}

        {activeTab === 'philosophy' && (
          <div className="tab-pane">
            <fieldset className="xp-groupbox">
              <legend>Engineering Philosophy</legend>
              <div className="philosophy-item">
                <strong>1. Closed-Form Analytical Rigor</strong>
                <p>
                  Numerical root-finding is an indispensable fallback, but closed-form vector geometry yields
                  deterministic execution times and avoids iterative convergence failures in real-time control loops.
                </p>
              </div>
              <div className="philosophy-item">
                <strong>2. Verifiable Factual Traceability</strong>
                <p>
                  Simulation environments and physical prototypes must disclose explicit bounds. Unverified
                  claims degrade engineering integrity; every performance parameter must be backed by an
                  audit trail or benchmark code.
                </p>
              </div>
              <div className="philosophy-item">
                <strong>3. Hardware-Aware Middleware Design</strong>
                <p>
                  From 24V-class LiFePO4 power delivery to FreeRTOS timer priorities and Wi-Fi latency jitter,
                  robotics software cannot exist in a purely abstract domain.
                </p>
              </div>
            </fieldset>
          </div>
        )}

        {activeTab === 'lab' && (
          <div className="tab-pane">
            <fieldset className="xp-groupbox">
              <legend>Laboratory &amp; Prototyping Facilities</legend>
              <ul className="lab-list">
                <li><strong>Microcontroller Workbench:</strong> ESP32, STM32, logic analyzers, oscilloscope, and variable DC power supplies.</li>
                <li><strong>Power Systems Testing:</strong> 24V-class LiFePO4 battery pack assembly, balance chargers, high-current fuse blocks.</li>
                <li><strong>Mechanical Fabrication:</strong> Steel chassis welding, chain tensioning, sprocket alignment, cultivator mounting.</li>
                <li><strong>Simulation Cluster:</strong> Linux workstations running headless and GUI Gazebo instances with ROS 2 DDS middleware.</li>
              </ul>
            </fieldset>
          </div>
        )}

        {activeTab === 'stack' && (
          <div className="tab-pane">
            <fieldset className="xp-groupbox">
              <legend>Software &amp; Toolchain Configuration</legend>
              <table className="xp-spec-table">
                <thead>
                  <tr>
                    <th>Domain</th>
                    <th>Primary Tool / Library</th>
                    <th>Role in Projects</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>ROS 2</td>
                    <td>Jazzy Jalisco / Humble</td>
                    <td>Node lifecycle, parameters, pub/sub, TF2 transforms</td>
                  </tr>
                  <tr>
                    <td>Embedded</td>
                    <td>micro-ROS for ESP32</td>
                    <td>Real-time firmware, UDP transport, PWM drive</td>
                  </tr>
                  <tr>
                    <td>Simulation</td>
                    <td>Gazebo Classic (Diff-Drive)</td>
                    <td>Kinematic validation, wheel acceleration limits</td>
                  </tr>
                  <tr>
                    <td>Language</td>
                    <td>C++17 / C++20 &amp; Python 3</td>
                    <td>High-performance kinematics, test runners, nodes</td>
                  </tr>
                  <tr>
                    <td>Build System</td>
                    <td>Colcon, CMake &amp; PlatformIO</td>
                    <td>Cross-compilation, firmware flashing, test harnesses</td>
                  </tr>
                </tbody>
              </table>
            </fieldset>
          </div>
        )}
      </div>

      {/* Dialog Button Footer */}
      <div className="about-footer">
        <button
          type="button"
          className="about-ok-btn"
          onClick={() => {
            const closeBtn = document.querySelector<HTMLButtonElement>('.window.focused .title-bar-controls button[aria-label="Close"]');
            closeBtn?.click();
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}
