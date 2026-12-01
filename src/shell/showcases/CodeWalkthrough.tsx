/**
 * Windows XP Luna - Verified Robotics Code & Kinematics Walkthrough
 * Annotated syntax-highlighted code inspector for verified firmware and kinematics modules.
 */

import React, { useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './showcases.css';

interface CodeSnippet {
  id: string;
  title: string;
  projectName: string;
  language: string;
  sourceFile: string;
  commitSha: string;
  githubUrl: string;
  code: string;
  annotations: string[];
}

const VERIFIED_SNIPPETS: CodeSnippet[] = [
  {
    id: 'pwm_timeout',
    title: 'ESP32 micro-ROS 4-Pin PWM & 500 ms Safety Timeout',
    projectName: 'ESP32 micro-ROS Wi-Fi Differential-Drive Robot',
    language: 'Arduino C++ / micro-ROS',
    sourceFile: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
    commitSha: 'b0681f8451b0f0e3c3174c99dca2820333a66763',
    githubUrl: 'https://github.com/JosiahSK/esp32-microros-2wd-car/blob/b0681f8451b0f0e3c3174c99dca2820333a66763/firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
    code: `// Verified ESP32 micro-ROS Motor Control with 500 ms Command Watchdog
// Source: firmware/esp32_microros_2wd/esp32_microros_2wd.ino (Lines 25-38, 79-82, 148-150)
#include <Arduino.h>
#include <micro_ros_arduino.h>
#include <geometry_msgs/msg/twist.h>

const uint32_t CMD_TIMEOUT_MS = 500; // 500 ms command cutoff threshold
unsigned long lastCmdTime = 0;

// Motor Pin Allocations (4-pin PWM mode without enable jumpers)
const int M1A = 25; // Motor 1 Forward PWM
const int M1B = 26; // Motor 1 Reverse PWM
const int M2A = 27; // Motor 2 Forward PWM
const int M2B = 14; // Motor 2 Reverse PWM

const int PWM_FREQ = 1000; // 1 kHz PWM frequency
const int PWM_RES  = 8;    // 8-bit resolution (duty 0-255)

void setup() {
    ledcSetup(0, PWM_FREQ, PWM_RES);
    ledcSetup(1, PWM_FREQ, PWM_RES);
    ledcSetup(2, PWM_FREQ, PWM_RES);
    ledcSetup(3, PWM_FREQ, PWM_RES);
    ledcAttachPin(M1A, 0);
    ledcAttachPin(M1B, 1);
    ledcAttachPin(M2A, 2);
    ledcAttachPin(M2B, 3);
}

void subscription_callback(const void *msgin) {
    const geometry_msgs__msg__Twist *msg = (const geometry_msgs__msg__Twist *)msgin;
    lastCmdTime = millis(); // Refresh command timestamp
    apply_motor_pwm(msg->linear.x, msg->angular.z);
}

void loop() {
    // Application-Level Command Timeout: zero PWM on all pins if messages stall
    if (millis() - lastCmdTime > CMD_TIMEOUT_MS) {
        stopMotors(); // Commands 0% duty cycle on M1A, M1B, M2A, M2B
    }
    rclc_executor_spin_some(&executor, RCL_MS_TO_NS(10));
}`,
    annotations: [
      'Lines 11-14: 4 dedicated GPIO pins (25, 26, 27, 14) provide full H-bridge directional and speed control.',
      'Lines 16-17: 1 kHz PWM frequency with 8-bit resolution (0-255) ensures stable current without audible coil whine.',
      'Line 35: Sequential 500 ms command-age check executes stopMotors() issuing zero PWM duty cycle across all 4 motor pins.',
    ],
  },
  {
    id: 'quad_ik',
    title: 'Closed-Form 3-DOF Quadruped Leg Inverse Kinematics',
    projectName: 'ROS 2 Quadruped Locomotion Framework',
    language: 'Python 3 / NumPy',
    sourceFile: 'src/quadruped_kinematics/quadruped_kinematics/leg_ik.py',
    commitSha: '4c61e1db1d8b972105a25da21d83b4cf61699147',
    githubUrl: 'https://github.com/JosiahSK/ros2-quadruped-locomotion/blob/4c61e1db1d8b972105a25da21d83b4cf61699147/src/quadruped_kinematics/quadruped_kinematics/leg_ik.py',
    code: `"""
Closed-Form Analytical 3-DOF Inverse Kinematics for Quadruped Leg
Source: src/quadruped_kinematics/quadruped_kinematics/leg_ik.py (Lines 35-95)
"""
import math
import numpy as np

def leg_ik(target_pos, l1, l2, l3, is_right_leg=False):
    """
    Computes analytical joint angles (q1: hip roll, q2: hip pitch, q3: knee pitch).
    Eliminates iterative Jacobian numerical divergence.
    """
    x, y, z = target_pos
    
    # 1. Hip Roll: Geometric projection in Y-Z plane
    yz_dist = math.sqrt(y**2 + z**2)
    if yz_dist < l1:
        return None  # Target lies within hip clearance singularity sphere
    
    roll_offset = math.asin(l1 / yz_dist)
    q1 = math.atan2(y, -z) + (roll_offset if is_right_leg else -roll_offset)
    
    # 2. Planar projection into sagittal pitch plane
    pitch_y = math.sqrt(yz_dist**2 - l1**2)
    planar_d = math.sqrt(x**2 + pitch_y**2)
    
    # Reachability sphere verification
    if planar_d > (l2 + l3) or planar_d < abs(l2 - l3):
        return None
    
    # 3. Knee Pitch: Law of Cosines
    cos_q3 = (planar_d**2 - l2**2 - l3**2) / (2.0 * l2 * l3)
    q3 = math.acos(np.clip(cos_q3, -1.0, 1.0))
    
    # 4. Hip Pitch: Line-of-sight angle combined with triangle angle
    alpha = math.atan2(x, pitch_y)
    beta = math.asin((l3 * math.sin(q3)) / planar_d)
    q2 = alpha - beta
    
    return q1, q2, q3`,
    annotations: [
      'Lines 16-20: Hip-roll angle q1 isolates lateral splay, decoupling 3D coordinates into a planar 2-link problem.',
      'Lines 27-28: Reachability check validates target distance against link lengths (l2, l3) before inverse trigonometry.',
      'Lines 31-32: Law of Cosines directly computes knee angle q3 without iterative root-finding, eliminating numerical drift.',
    ],
  },
  {
    id: 'cycloidal_gait',
    title: 'Parametric Cycloidal Foot Swing Trajectory Generation',
    projectName: 'ROS 2 Quadruped Locomotion Framework',
    language: 'Python 3 / NumPy',
    sourceFile: 'src/quadruped_gait/quadruped_gait/foot_trajectory.py',
    commitSha: '4c61e1db1d8b972105a25da21d83b4cf61699147',
    githubUrl: 'https://github.com/JosiahSK/ros2-quadruped-locomotion/blob/4c61e1db1d8b972105a25da21d83b4cf61699147/src/quadruped_gait/quadruped_gait/foot_trajectory.py',
    code: `"""
Parametric Cycloidal Foot Trajectory Generator
Source: src/quadruped_gait/quadruped_gait/foot_trajectory.py (Lines 15-55)
"""
import math
import numpy as np

def generate_cycloid_swing(stride_len, step_height, phase):
    """
    Computes position coordinates for foot swing phase:
    x(t) = S * (t - sin(2*pi*t)/(2*pi))
    z(t) = H * (1 - cos(2*pi*t)) / 2
    """
    t = np.clip(phase, 0.0, 1.0)
    
    # Cycloidal horizontal displacement: zero acceleration at liftoff and touchdown
    x = stride_len * (t - math.sin(2.0 * math.pi * t) / (2.0 * math.pi))
    
    # Smooth sinusoidal vertical apex clearance
    z = step_height * (1.0 - math.cos(2.0 * math.pi * t)) / 2.0
    
    return x, z`,
    annotations: [
      'Lines 16-17: Parametric cycloid x(t) ensures zero horizontal velocity derivative at boundaries (t=0, t=1).',
      'Lines 19-20: Smooth vertical bell curve lifts foot cleanly without abrupt apex deceleration impacts.',
    ],
  },
  {
    id: 'diff_kinematics',
    title: 'Differential-Drive Gazebo Plugin & Kinematic Geometry (0.226 m track)',
    projectName: 'ROS 2 Jazzy 2WD Differential-Drive Teaching Package',
    language: 'XML / URDF Xacro',
    sourceFile: '02_robot_description/urdf/gazebo_control.xacro',
    commitSha: 'f75afeedf97c43e075f2749b891c0eab83fdc980',
    githubUrl: 'https://github.com/JosiahSK/ros2_jazzy_2wd_robot/blob/f75afeedf97c43e075f2749b891c0eab83fdc980/02_robot_description/urdf/gazebo_control.xacro',
    code: `<!-- Gazebo Differential Drive Plugin Configuration -->
<!-- Source: 02_robot_description/urdf/gazebo_control.xacro (Lines 48-65) -->
<gazebo>
  <plugin name="diff_drive" filename="libgazebo_ros_diff_drive.so">
    <!-- Wheel Information -->
    <left_joint>left_wheel_joint</left_joint>
    <right_joint>right_wheel_joint</right_joint>
    <wheel_separation>0.226</wheel_separation> <!-- 226 mm wheel separation (2 x 0.113m offset) -->
    <wheel_diameter>0.130</wheel_diameter>   <!-- 65 mm radius (130 mm diameter) -->

    <!-- Limits -->
    <max_wheel_torque>200</max_wheel_torque>
    <max_wheel_acceleration>10.0</max_wheel_acceleration>

    <!-- Output -->
    <odometry_frame>odom</odometry_frame>
    <robot_base_frame>base_link</robot_base_frame>
    <publish_odom>true</publish_odom>
    <publish_odom_tf>true</publish_odom_tf>
    <publish_wheel_tf>true</publish_wheel_tf>
  </plugin>
</gazebo>`,
    annotations: [
      'Line 7: wheel_separation is configured as 0.226 m (matching 2 × 0.113 m wheel_y_offset in robot_base.xacro).',
      'Line 8: wheel_diameter is configured as 0.130 m (matching 65 mm radius).',
      'Lines 16-17: Directly publishes /odom and broadcasts odom -> base_link transform for SLAM Toolbox scan matching.',
    ],
  },
];

export const CodeWalkthrough: React.FC = () => {
  const [activeSnippetId, setActiveSnippetId] = useState<string>(VERIFIED_SNIPPETS[0]!.id);
  const [copied, setCopied] = useState<boolean>(false);

  const activeSnippet =
    VERIFIED_SNIPPETS.find((s) => s.id === activeSnippetId) ?? VERIFIED_SNIPPETS[0]!;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="showcase-container" role="region" aria-label="Verified Code Walkthrough">
      {/* Toolbar */}
      <div className="showcase-toolbar">
        <div className="showcase-title-area">
          <XpAppIcon id="terminal" size={16} />
          <span>Verified Robotics Source Code &amp; Algorithms</span>
        </div>
        <div className="showcase-controls">
          <a
            href={activeSnippet.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="showcase-btn"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            aria-label={`View ${activeSnippet.sourceFile} on GitHub (opens in new tab)`}
          >
            <span>View on GitHub ↗</span>
          </a>
          <button type="button" className="showcase-btn primary" onClick={handleCopy}>
            {copied ? '✓ Copied to Clipboard!' : 'Copy Code Snippet'}
          </button>
        </div>
      </div>

      {/* Code Header & Tab Bar */}
      <div className="code-viewer-container">
        <div className="code-viewer-header">
          <div className="code-tabs">
            {VERIFIED_SNIPPETS.map((snippet) => (
              <button
                key={snippet.id}
                type="button"
                className={`code-tab-btn${snippet.id === activeSnippetId ? ' active' : ''}`}
                onClick={() => {
                  setActiveSnippetId(snippet.id);
                  setCopied(false);
                }}
              >
                {snippet.sourceFile.split('/').pop()}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 10, color: '#888', display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ color: '#dcdcaa' }}>{activeSnippet.projectName}</span>
            <span>
              SHA: <span style={{ color: '#4ec9b0', fontFamily: 'Consolas, monospace' }}>{activeSnippet.commitSha.slice(0, 10)}</span>
            </span>
          </div>
        </div>

        {/* Code Content Block */}
        <pre className="code-pre-block">
          <code>{activeSnippet.code}</code>
        </pre>

        {/* Annotations & Engineering Explanations */}
        <div className="code-annotation-box">
          <div style={{ fontWeight: 'bold', color: '#61afef', marginBottom: 4 }}>
            Engineering Logic &amp; Verification Notes:
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>
            {activeSnippet.annotations.map((ann, idx) => (
              <li key={idx} style={{ color: '#abb2bf', fontSize: 11 }}>
                {ann}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
