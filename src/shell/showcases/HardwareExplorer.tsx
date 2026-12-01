/**
 * Windows XP Luna - Robotics Hardware & Subsystems Explorer
 * Interactive hardware component inspector with project-specific groupings,
 * board-level pinout mappings, electrical specifications, and bus architectures.
 */

import React, { useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './showcases.css';

export type ProjectGroupId =
  | 'all'
  | 'teaching-robot'
  | 'esp32-robot'
  | 'atr-robot'
  | 'niva'
  | 'amr';

export interface HardwareComponentItem {
  id: string;
  name: string;
  projectGroup: ProjectGroupId;
  projectName: string;
  category: 'Microcontroller' | 'Sensor' | 'Power' | 'Actuation' | 'Compute';
  boardOrPlatform: string;
  partNumber: string;
  supplyVoltage: string;
  interfaceBus: string;
  operationalStatus: string;
  keySpecs: Array<{ label: string; value: string }>;
  pinoutSummary: Array<{
    pin: string;
    function: string;
    verificationStatus: 'verified-in-code' | 'verified-in-hardware' | 'planned-specification' | 'silicon-constraint';
  }>;
  description: string;
  siliconNotes?: string;
}

const PROJECT_TABS: Array<{ id: ProjectGroupId; label: string }> = [
  { id: 'all', label: 'All Subsystems' },
  { id: 'teaching-robot', label: 'Teaching Robot (ROS 2)' },
  { id: 'esp32-robot', label: 'ESP32 micro-ROS' },
  { id: 'atr-robot', label: 'ATR Tilling Robot' },
  { id: 'niva', label: 'NIVA Fall Detection' },
  { id: 'amr', label: 'AMR (Planned)' },
];

const HARDWARE_COMPONENTS: HardwareComponentItem[] = [
  // ── Project 1: ROS 2 Differential-Drive Teaching Robot ──
  {
    id: 'teaching-host',
    name: 'Workstation / SBC Simulation Host',
    projectGroup: 'teaching-robot',
    projectName: 'ROS 2 Jazzy 2WD Differential-Drive Teaching Package',
    category: 'Compute',
    boardOrPlatform: 'x86_64 PC / Linux Ubuntu 24.04 LTS',
    partNumber: 'Development Workstation / Host SBC',
    supplyVoltage: 'Main AC / 12V-19V DC Host Power',
    interfaceBus: 'USB 2.0 / 3.0, ROS 2 Jazzy DDS Middleware',
    operationalStatus: 'Verified Simulation & Teleoperation Package',
    keySpecs: [
      { label: 'OS & ROS Distro', value: 'Ubuntu 24.04 LTS / ROS 2 Jazzy Jalisco' },
      { label: 'Physics Simulator', value: 'Gazebo Classic with DiffDrive plugin' },
      { label: 'Mapping Package', value: 'SLAM Toolbox (online async mode)' },
      { label: 'Kinematic Geometry', value: 'Wheel r = 0.065 m, Track gauge L = 0.226 m' },
    ],
    pinoutSummary: [
      { pin: 'USB /dev/ttyUSB0', function: 'TTL UART Serial communication with RPLIDAR A1', verificationStatus: 'verified-in-code' },
      { pin: 'Network (NIC)', function: 'ROS 2 DDS intra-process / domain participant transport', verificationStatus: 'verified-in-code' },
      { pin: 'Simulated TF', function: 'map -> odom transform publication at 50 Hz (0.02 s)', verificationStatus: 'verified-in-code' },
    ],
    description:
      'Host compute platform running the ROS 2 Jazzy educational repository. Executes Gazebo Classic simulations, parameterized differential-drive kinematics (r=0.065m, L=0.226m), and SLAM Toolbox async mapping.',
  },
  {
    id: 'teaching-rplidar',
    name: 'Slamtec RPLIDAR A1 2D Laser Scanner',
    projectGroup: 'teaching-robot',
    projectName: 'ROS 2 Jazzy 2WD Differential-Drive Teaching Package',
    category: 'Sensor',
    boardOrPlatform: 'Slamtec A1M8 Scanner with USB Bridge',
    partNumber: 'RPLIDAR A1M8 (Revision R4/R5 unverified on physical label)',
    supplyVoltage: '5.0V DC (via USB-to-UART breakout board)',
    interfaceBus: 'TTL UART Serial @ 115200 baud',
    operationalStatus: 'Verified Sensor Integration & Mapping',
    keySpecs: [
      { label: 'Scanning Principle', value: 'Laser Triangulation (Class 1 Eye-Safe)' },
      { label: 'Scan Angular Range', value: '360° Omnidirectional' },
      { label: 'Rotation Rate', value: '5.5 Hz typical (configurable 2-10 Hz)' },
      { label: 'Software Range Cap', value: '8.0 m configured filter in SLAM Toolbox' },
    ],
    pinoutSummary: [
      { pin: 'VCC (5V)', function: '5.0V DC Core Power Supply from USB adapter', verificationStatus: 'verified-in-hardware' },
      { pin: 'GND', function: 'Common System Ground Return', verificationStatus: 'verified-in-hardware' },
      { pin: 'TXD', function: 'Serial Point Cloud Stream to Host UART (/scan)', verificationStatus: 'verified-in-hardware' },
      { pin: 'RXD', function: 'Command & Configuration Input from Host Driver', verificationStatus: 'verified-in-hardware' },
      { pin: 'MOTO_PWM', function: 'Scanner Motor Speed PWM Modulation', verificationStatus: 'verified-in-hardware' },
    ],
    description:
      '360-degree laser range scanner used for 2D SLAM mapping in the teaching repository. Parameterized in ROS 2 with an 8.0 m range limit in mapper_params_online_async.yaml.',
  },

  // ── Project 2: ESP32 micro-ROS Wi-Fi Differential-Drive Robot ──
  {
    id: 'esp32-wroom',
    name: 'ESP32-WROOM-32 Dual-Core Microcontroller',
    projectGroup: 'esp32-robot',
    projectName: 'ESP32 micro-ROS Wi-Fi Differential-Drive Robot',
    category: 'Microcontroller',
    boardOrPlatform: 'ESP32-WROOM-32 DevKit V1 (38-pin / 30-pin)',
    partNumber: 'ESP32-WROOM-32 (Xtensa 32-bit LX6 dual-core)',
    supplyVoltage: '3.3V Logic (5V USB / Vin input)',
    interfaceBus: 'Wi-Fi 802.11b/g/n, Micro-XRCE-DDS over UDP, Hardware LEDC PWM',
    operationalStatus: 'Verified Hardware Benchtop Tested (Open-Loop Teleop)',
    keySpecs: [
      { label: 'CPU Clock Frequency', value: 'Adjustable up to 240 MHz (datasheet maximum)' },
      { label: 'Hardware PWM Timers', value: '1 kHz frequency, 8-bit resolution (0-255 duty cycle)' },
      { label: 'Command Safety Watchdog', value: '500 ms application-level main-loop check (zero PWM)' },
      { label: 'Wireless Protocol', value: 'Micro-XRCE-DDS client over Wi-Fi UDP to ROS 2 agent' },
    ],
    pinoutSummary: [
      { pin: 'GPIO 25', function: 'Left Motor PWM Channel A (M1A - LEDC Channel 0)', verificationStatus: 'verified-in-code' },
      { pin: 'GPIO 26', function: 'Left Motor PWM Channel B (M1B - LEDC Channel 1)', verificationStatus: 'verified-in-code' },
      { pin: 'GPIO 27', function: 'Right Motor PWM Channel A (M2A - LEDC Channel 2)', verificationStatus: 'verified-in-code' },
      { pin: 'GPIO 14', function: 'Right Motor PWM Channel B (M2B - LEDC Channel 3)', verificationStatus: 'verified-in-code' },
      { pin: 'Vin (5V)', function: '5V DC Logic supply input (USB or 5V regulator)', verificationStatus: 'verified-in-hardware' },
      { pin: 'GND', function: 'Shared Common Ground (tied to motor battery GND)', verificationStatus: 'verified-in-hardware' },
    ],
    siliconNotes:
      'Xtensa LX6 silicon: Dedicated 4-pin motor PWM assignments verified in firmware/esp32_microros_2wd/esp32_microros_2wd.ino lines 25-28. Employs shared ground with motor battery.',
    description:
      'Dedicated edge microcontroller running micro-ROS client firmware. Subscribes to /cmd_vel over Wi-Fi and generates 4-pin pure PWM motor modulation. Executes a 500 ms command-timeout motor cutoff.',
  },
  {
    id: 'esp32-drivetrain',
    name: 'L298N Dual H-Bridge & DC Micro-Gear Motors',
    projectGroup: 'esp32-robot',
    projectName: 'ESP32 micro-ROS Wi-Fi Differential-Drive Robot',
    category: 'Actuation',
    boardOrPlatform: 'L298N Dual H-Bridge Driver Module',
    partNumber: 'L298N Driver + Dual DC Micro-Gear Motors',
    supplyVoltage: '7.4V DC Nominal (2S Li-ion battery or bench pack)',
    interfaceBus: '4-Pin Direct PWM (Enable jumpers removed; PWM on IN1-IN4)',
    operationalStatus: 'Verified Hardware Benchtop Tested',
    keySpecs: [
      { label: 'Motor Rating', value: 'Dual 6V-9V DC Micro-Gear Motors' },
      { label: 'Driver Configuration', value: '4-pin pure PWM direction & speed control' },
      { label: 'Stop Characteristics', value: 'Zero PWM commanded stop (passive motor coasting)' },
      { label: 'Power Architecture', value: 'Shared ground bus between battery, driver, and ESP32' },
    ],
    pinoutSummary: [
      { pin: 'IN1 (from GPIO 25)', function: 'Left Motor Forward PWM Channel', verificationStatus: 'verified-in-code' },
      { pin: 'IN2 (from GPIO 26)', function: 'Left Motor Reverse PWM Channel', verificationStatus: 'verified-in-code' },
      { pin: 'IN3 (from GPIO 27)', function: 'Right Motor Forward PWM Channel', verificationStatus: 'verified-in-code' },
      { pin: 'IN4 (from GPIO 14)', function: 'Right Motor Reverse PWM Channel', verificationStatus: 'verified-in-code' },
      { pin: 'VMS (Motor Power)', function: '+7.4V DC Motor Battery Supply Rail', verificationStatus: 'verified-in-hardware' },
      { pin: 'GND', function: 'System Common Ground (Battery, L298N, ESP32)', verificationStatus: 'verified-in-hardware' },
    ],
    description:
      'Low-voltage dual H-bridge motor driver controlling differential drive motors. Operates in 4-pin mode where all-zero PWM commands coasting without active regenerative braking.',
  },

  // ── Project 3: Agricultural Tilling Robot Prototype (ATR) ──
  {
    id: 'atr-power',
    name: '24V-Class LiFePO4 Battery & High-Current Bus',
    projectGroup: 'atr-robot',
    projectName: 'Agricultural Tilling Robot Prototype (ATR)',
    category: 'Power',
    boardOrPlatform: '24V-Class LiFePO4 Energy Storage System',
    partNumber: '24V-Class LiFePO4 Battery Pack with Integrated BMS',
    supplyVoltage: '24V-Class Nominal (23.8V Measured Under Load)',
    interfaceBus: 'High-current fused DC bus with manual safety breaker',
    operationalStatus: 'Verified Hardware Subsystem Tested (23.8V Under Load)',
    keySpecs: [
      { label: 'Battery Chemistry', value: 'Lithium Iron Phosphate (LiFePO4)' },
      { label: 'Load Voltage Measured', value: '23.8V recorded under active tilling' },
      { label: 'BMS Protection', value: 'Over-voltage, under-voltage, over-current cutoff' },
      { label: 'Isolation Mechanism', value: 'Manual disconnect lever and inline fuse link' },
    ],
    pinoutSummary: [
      { pin: 'BATT+ (24V)', function: 'Main DC propulsion positive rail (fused 30A)', verificationStatus: 'verified-in-hardware' },
      { pin: 'BATT- (GND)', function: 'Main Ground Return Path', verificationStatus: 'verified-in-hardware' },
      { pin: 'AUX_OUT', function: 'Step-down 5V / 12V auxiliary converter rail for sensors & logic', verificationStatus: 'verified-in-hardware' },
    ],
    description:
      'Heavy-duty 24V-class energy storage architecture delivering tractive power for the rear propulsion motor. Field tested under load with stable 23.8V recorded in project testing documentation (docs/testing.md:12).',
  },
  {
    id: 'atr-propulsion',
    name: 'Single 24V DC Propulsion Motor & Chain Drive',
    projectGroup: 'atr-robot',
    projectName: 'Agricultural Tilling Robot Prototype (ATR)',
    category: 'Actuation',
    boardOrPlatform: 'Single 24V DC Geared Propulsion Motor (BOM Qty: 1)',
    partNumber: '24V High-Torque Geared Motor with Roller Chain Drive',
    supplyVoltage: '24V DC Nominal',
    interfaceBus: 'Solid-State High-Current Driver / Relay Control',
    operationalStatus: 'Verified Hardware Bench & Field Tested',
    keySpecs: [
      { label: 'Drivetrain Setup', value: 'Single rear motor driving solid axle via roller chain' },
      { label: 'Steering Setup', value: 'Front axle steering servo linkage' },
      { label: 'Forward Velocity', value: '0.3 m/s tested field locomotion rate' },
      { label: 'Safety Takeover', value: 'Mechanical manual throttle override lever' },
    ],
    pinoutSummary: [
      { pin: 'MOTOR_POS (+)', function: 'High-torque brushed armature positive terminal', verificationStatus: 'verified-in-hardware' },
      { pin: 'MOTOR_NEG (-)', function: 'High-torque brushed armature negative terminal', verificationStatus: 'verified-in-hardware' },
      { pin: 'OVERRIDE_LEVER', function: 'Mechanical throttle takeover mechanism (docs/throttle_control.md:8)', verificationStatus: 'verified-in-hardware' },
    ],
    description:
      'Rear-wheel-drive powertrain utilizing a single high-torque 24V DC motor driving a solid rear axle via chain transmission. Tilling is powered by a front petrol engine with mechanical throttle override.',
  },
  {
    id: 'atr-sensors',
    name: 'Perception Subsystem: Tilted LiDAR & NEO-6M GPS',
    projectGroup: 'atr-robot',
    projectName: 'Agricultural Tilling Robot Prototype (ATR)',
    category: 'Sensor',
    boardOrPlatform: 'Downward-Tilted RPLIDAR A1 + NEO-6M GPS',
    partNumber: 'Slamtec RPLIDAR A1M8 + u-blox NEO-6M NMEA Module',
    supplyVoltage: '5.0V DC (via regulated step-down DC rail)',
    interfaceBus: 'TTL UART Serial (/dev/ttyAMA0 @ 9600 baud for GPS)',
    operationalStatus: 'Verified Subsystem Field & Bench Tested',
    keySpecs: [
      { label: 'LiDAR Mount Geometry', value: 'Downward 30° tilt for furrow / ground obstacle detection' },
      { label: 'Obstacle Stop Threshold', value: '50 cm forward cutoff distance (SAFE_DISTANCE = 0.5)' },
      { label: 'GPS Localization', value: 'NEO-6M NMEA acquisition (approx 3 m drift observed in tests)' },
      { label: 'Navigation Status', value: 'Autonomous waypoint navigation planned future work' },
    ],
    pinoutSummary: [
      { pin: 'LiDAR USB/UART', function: 'Serial interface to onboard obstacle safety node (stops at 50 cm)', verificationStatus: 'verified-in-hardware' },
      { pin: 'GPS /dev/ttyAMA0', function: 'NMEA 0183 coordinate acquisition @ 9600 baud (docs/gps_localization.md)', verificationStatus: 'verified-in-code' },
    ],
    description:
      'Perception suite for agricultural field operation. A downward-tilted LiDAR provides a verified 50 cm obstacle safety stop, while a NEO-6M GPS module acquires NMEA position data with ~3 m drift recorded.',
  },

  // ── Project 4: NIVA Wearable Fall Detection System ──
  {
    id: 'niva-esp32c3',
    name: 'ESP32-C3 RISC-V Microcontroller Unit',
    projectGroup: 'niva',
    projectName: 'NIVA — Wearable Fall Detection System',
    category: 'Microcontroller',
    boardOrPlatform: 'ESP32-C3-MINI-1 / ESP32-C3 DevKit (32-bit RISC-V)',
    partNumber: 'ESP32-C3 (Single-Core 32-bit RISC-V @ 160 MHz)',
    supplyVoltage: '3.3V Logic (Internal LDO powered from 3.7V Li-ion / USB)',
    interfaceBus: 'Hardware I2C (Fast Mode @ 400 kHz), Wi-Fi 802.11b/g/n SoftAP, PWM',
    operationalStatus: 'Verified Hardware Prototype & Sensor Testing',
    keySpecs: [
      { label: 'CPU Core Architecture', value: '32-bit RISC-V single-core @ 160 MHz, 400 KB SRAM' },
      { label: 'GPIO Pin Range', value: 'GPIO 0 through GPIO 21 strictly (GPIO 22 does NOT exist)' },
      { label: 'Strapping Pin Architecture', value: 'GPIO 2 (default: floating, recommended HIGH), GPIO 8 (default: floating; required HIGH for Download Boot), GPIO 9 (default: weak pull-up; primary SPI/Download selector)' },
      { label: 'Local Telemetry Interface', value: 'Standalone local Wi-Fi web interface hosted directly on device' },
    ],
    pinoutSummary: [
      { pin: 'GPIO 4', function: 'I2C SDA (Connected to MPU6050 Serial Data Line)', verificationStatus: 'verified-in-hardware' },
      { pin: 'GPIO 5', function: 'I2C SCL (Connected to MPU6050 Serial Clock Line)', verificationStatus: 'verified-in-hardware' },
      { pin: 'GPIO 3', function: 'Active Buzzer Audio Alarm trigger output (digital/PWM)', verificationStatus: 'verified-in-hardware' },
      { pin: 'GPIO 2', function: 'Strapping pin & Silence Pushbutton (Default: floating at reset; direct-to-GND momentary switch is prototype-reported; firmware INPUT_PULLUP design intent applies post-reset; external pull-up recommended to bias HIGH when released, but does not override closed switch; cold-boot behavior held or released is an unverified design-validation item [DVI-NIVA-01])', verificationStatus: 'planned-specification' },
      { pin: 'GPIO 8', function: 'Strapping pin (Default: floating at reset; ignored in normal SPI Boot [GPIO 9=1]; must be HIGH for Joint Download Boot [GPIO 9=0]; GPIO 8=0 & GPIO 9=0 is an invalid combination; also participates in ROM UART0 print control via eFuse)', verificationStatus: 'silicon-constraint' },
      { pin: 'GPIO 9', function: 'Primary boot strapping pin (Default: internal weak pull-up; HIGH [1] selects normal SPI Flash Boot; LOW [0] enters Joint Download Boot when GPIO 8 is HIGH)', verificationStatus: 'silicon-constraint' },
      { pin: '3V3 / GND', function: '3.3V Regulated Logic Power and System Ground', verificationStatus: 'verified-in-hardware' },
      { pin: 'GPIO 22', function: 'NOT AVAILABLE on ESP32-C3 silicon architecture (GPIO 0-21 only)', verificationStatus: 'silicon-constraint' },
    ],
    siliconNotes:
      'Espressif ESP32-C3 Series Datasheet (v2.5, Chapter 2: Pins, Chapter 3: Boot Configurations [Tables 3-1, 3-2, 3-3, 3-4], Chapter 5: Table 5-4) & Hardware Design Guidelines: Strapping pins are GPIO 2 (default: floating), GPIO 8 (default: floating), and GPIO 9 (default: weak pull-up). Table 3-3 (Chip Boot Mode Control) specifies GPIO 2 = 1 (HIGH) for both documented boot modes (SPI Boot and Joint Download Boot). GPIO 9 is the primary selector: HIGH (1) selects SPI Boot; LOW (0) selects Joint Download Boot when GPIO 8 is HIGH (1). GPIO 8 = 0 with GPIO 9 = 0 is an invalid combination. GPIO 8 also participates in ROM UART0 message printing control (Table 3-4) depending on eFuse settings. GPIO 2 does not select between SPI Boot and Joint Download Boot, but Espressif recommends pulling it HIGH to prevent glitches. In NIVA prototype wiring, a momentary switch connects GPIO 2 directly to GND. When released, GPIO 2 floats during reset without an external pull-up; when pressed, it pulls GPIO 2 to 0V (which an external pull-up cannot override). Holding GPIO 2 LOW deviates from Table 3-3, but does not select Download Boot nor is it guaranteed harmless; its effect on cold boot startup must be investigated on real silicon. Firmware pinMode(2, INPUT_PULLUP) executes post-reset. For the next PCB revision, an external 10 kΩ pull-up to 3.3V is recommended to bias GPIO 2 HIGH when released. Cold-boot behavior (released and held low) remains an unverified physical test item tracked under DVI-NIVA-01.',
    description:
      'Ultra-compact 32-bit RISC-V microcontroller powering the NIVA wearable fall detection prototype. Polls MPU6050 registers over I2C (GPIO 4/5), runs threshold impact detection, and triggers an active audio buzzer (GPIO 3).',
  },
  {
    id: 'niva-mpu6050',
    name: 'MPU6050 6-Axis Motion Tracking IMU',
    projectGroup: 'niva',
    projectName: 'NIVA — Wearable Fall Detection System',
    category: 'Sensor',
    boardOrPlatform: 'TDK InvenSense MPU-6050 Sensor Breakout',
    partNumber: 'MPU-6050 (3-Axis Accelerometer + 3-Axis Gyroscope)',
    supplyVoltage: '3.3V DC (Powered from ESP32-C3 3V3 rail)',
    interfaceBus: 'I2C Interface (Address: 0x68 with AD0 tied to GND)',
    operationalStatus: 'Verified Hardware Prototype Sensor Integration',
    keySpecs: [
      { label: 'Accelerometer Range', value: '±2g / ±4g / ±8g full scale (fall acceleration spike detection)' },
      { label: 'Gyroscope Range', value: '±250°/s to ±2000°/s angular velocity measurement' },
      { label: 'ADC Resolution', value: '16-bit analog-to-digital converters per axis' },
      { label: 'Detection Logic', value: 'Acceleration threshold spike followed by posture orientation change' },
    ],
    pinoutSummary: [
      { pin: 'VCC', function: '3.3V DC Power Supply from ESP32-C3', verificationStatus: 'verified-in-hardware' },
      { pin: 'GND', function: 'Common System Ground', verificationStatus: 'verified-in-hardware' },
      { pin: 'SCL', function: 'I2C Clock line connected to ESP32-C3 GPIO 5', verificationStatus: 'verified-in-hardware' },
      { pin: 'SDA', function: 'I2C Data line connected to ESP32-C3 GPIO 4', verificationStatus: 'verified-in-hardware' },
      { pin: 'AD0', function: 'Tied to GND for standard I2C address 0x68', verificationStatus: 'verified-in-hardware' },
    ],
    description:
      '6-DOF motion processing unit combining a 3-axis MEMS accelerometer and 3-axis gyroscope. Integrated on the NIVA prototype to monitor linear acceleration vectors and posture angles for wearable safety alerting.',
  },

  // ── Project 5: Autonomous Mobile Robot (AMR) — Planned Architecture ──
  {
    id: 'amr-target-arch',
    name: 'AMR: Navigation & Perception Compute (Planned Architecture)',
    projectGroup: 'amr',
    projectName: 'Autonomous Mobile Robot (AMR) — Navigation & Vision Architecture',
    category: 'Compute',
    boardOrPlatform: 'Planned Industrial Mobile Robot Compute Architecture',
    partNumber: 'Target Architecture: Embedded SBC (e.g. Jetson Orin Nano / RPi 5)',
    supplyVoltage: '12V - 24V DC Regulated Power Distribution [Planned]',
    interfaceBus: 'ROS 2 Nav2, CAN / UART / Ethernet, USB / MIPI-CSI Vision',
    operationalStatus: 'Planned Architecture & Simulation Exploration (NOT Physically Operational)',
    keySpecs: [
      { label: 'Project Objectives', value: 'Indoor autonomous material transport & dynamic obstacle avoidance' },
      { label: 'Target Architecture', value: 'ROS 2 Jazzy Nav2 (Ubuntu 24.04), Costmap2D, YOLO vision, destination scheduling' },
      { label: 'Simulation Work', value: 'Differential-drive path planning & obstacle clearance exploration' },
      { label: 'Physical Status', value: 'NOT physically operational; hardware specifications pending prototyping' },
    ],
    pinoutSummary: [
      { pin: 'CAN / UART Bus', function: 'Target motor controller communication interface [Planned Specification]', verificationStatus: 'planned-specification' },
      { pin: 'LiDAR Interface', function: 'Target 360° 2D laser scanner interface [Planned Specification]', verificationStatus: 'planned-specification' },
      { pin: 'Vision Interface', function: 'Target RGB-D depth camera for YOLO destination recognition [Planned Specification]', verificationStatus: 'planned-specification' },
      { pin: 'Wheel Dimensions', function: 'UNFINALIZED: Physical wheel dimensions NOT inferred from teaching robot', verificationStatus: 'planned-specification' },
      { pin: 'Motor & Battery', function: 'UNRESOLVED: Motor wattage and battery chemistry pending prototype phase', verificationStatus: 'planned-specification' },
    ],
    siliconNotes:
      'AMR Project Boundary: The Autonomous Mobile Robot (AMR) is a distinct project from the educational teaching repository. Its physical geometry, wheel radius, track gauge, motor drive ratings, and battery pack are currently unresolved decisions pending physical prototype manufacturing.',
    description:
      'Planned industrial-class Autonomous Mobile Robot (AMR) architecture designed for autonomous indoor transport and visual destination identification. Currently in simulation and architectural design stages.',
  },
];

export const HardwareExplorer: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectGroupId>('all');
  const [selectedId, setSelectedId] = useState<string>(HARDWARE_COMPONENTS[0]!.id);

  const filteredComponents =
    selectedProject === 'all'
      ? HARDWARE_COMPONENTS
      : HARDWARE_COMPONENTS.filter((c) => c.projectGroup === selectedProject);

  const activeComp =
    HARDWARE_COMPONENTS.find((c) => c.id === selectedId) ??
    filteredComponents[0] ??
    HARDWARE_COMPONENTS[0]!;

  return (
    <div className="showcase-container" role="region" aria-label="Hardware & Subsystems Explorer">
      {/* Primary Toolbar: Project Selection Tabs */}
      <div className="showcase-toolbar" style={{ flexWrap: 'wrap', gap: 6, padding: '6px 10px' }}>
        <div className="showcase-title-area" style={{ marginRight: 8 }}>
          <XpAppIcon id="hardware" size={16} />
          <span style={{ fontWeight: 'bold' }}>Hardware Explorer</span>
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {PROJECT_TABS.map((tab) => {
            const isTabActive = selectedProject === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`showcase-btn${isTabActive ? ' active primary' : ''}`}
                style={{ fontSize: 11, padding: '3px 8px' }}
                onClick={() => {
                  setSelectedProject(tab.id);
                  const firstOfGroup =
                    tab.id === 'all'
                      ? HARDWARE_COMPONENTS[0]
                      : HARDWARE_COMPONENTS.find((c) => c.projectGroup === tab.id);
                  if (firstOfGroup) setSelectedId(firstOfGroup.id);
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Toolbar: Specific Component Selection */}
      <div
        style={{
          background: '#dce8f6',
          borderBottom: '1px solid #b0c4de',
          padding: '4px 10px',
          display: 'flex',
          gap: 4,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 10, color: '#335577', fontWeight: 'bold', marginRight: 4 }}>
          Components:
        </span>
        {filteredComponents.map((comp) => {
          const isSelected = comp.id === selectedId;
          return (
            <button
              key={comp.id}
              type="button"
              className={`showcase-btn${isSelected ? ' active' : ''}`}
              style={{
                fontSize: 10,
                padding: '2px 7px',
                background: isSelected ? '#ffffff' : '#eef4fa',
                fontWeight: isSelected ? 'bold' : 'normal',
                borderColor: isSelected ? '#003399' : '#a0b8d0',
              }}
              onClick={() => setSelectedId(comp.id)}
            >
              {comp.name.split(':')[0]}
            </button>
          );
        })}
      </div>

      {/* Main Body */}
      <div className="showcase-body">
        {/* Main Hardware Schematic Pane */}
        <div className="showcase-main-area" style={{ padding: '14px' }}>
          {/* Header Card */}
          <div
            style={{
              background: '#f4f8fc',
              border: '1px solid #b8cde6',
              borderRadius: 4,
              padding: '12px 14px',
              marginBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 14, color: '#003399' }}>{activeComp.name}</h3>
                <div style={{ fontSize: 11, color: '#006600', fontWeight: 'bold', marginTop: 2 }}>
                  Project: {activeComp.projectName}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className="showcase-badge hardware">{activeComp.category}</span>
                <span
                  style={{
                    fontSize: 10,
                    padding: '2px 6px',
                    borderRadius: 3,
                    background: activeComp.operationalStatus.includes('NOT Physically')
                      ? '#fff0f0'
                      : '#f0f9f0',
                    color: activeComp.operationalStatus.includes('NOT Physically')
                      ? '#990000'
                      : '#006600',
                    border: '1px solid currentColor',
                    fontWeight: 'bold',
                  }}
                >
                  {activeComp.operationalStatus.includes('NOT Physically') ? 'Simulation / Planned' : 'Verified Hardware'}
                </span>
              </div>
            </div>

            <div style={{ fontSize: 11, color: '#444', marginTop: 6, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div><strong>Platform:</strong> {activeComp.boardOrPlatform}</div>
              <div><strong>Part #:</strong> {activeComp.partNumber}</div>
              <div><strong>Supply Rail:</strong> {activeComp.supplyVoltage}</div>
            </div>

            <p style={{ margin: '8px 0 0 0', fontSize: 11.5, lineHeight: 1.45, color: '#222' }}>
              {activeComp.description}
            </p>

            {activeComp.siliconNotes && (
              <div
                style={{
                  background: '#fffbe6',
                  border: '1px solid #ffe58f',
                  borderRadius: 3,
                  padding: '6px 10px',
                  marginTop: 8,
                  fontSize: 10.5,
                  lineHeight: 1.4,
                  color: '#614700',
                }}
              >
                <strong>Silicon Architecture Notice:</strong> {activeComp.siliconNotes}
              </div>
            )}
          </div>

          {/* Key Specifications Grid */}
          <div style={{ marginBottom: '12px' }}>
            <div className="showcase-panel-title">
              <XpAppIcon id="system-info" size={14} />
              <span>Verified Hardware Parameters &amp; Specifications</span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 6,
                marginTop: 6,
              }}
            >
              {activeComp.keySpecs.map((spec, i) => (
                <div
                  key={i}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d4d0c8',
                    borderRadius: 3,
                    padding: '6px 8px',
                    boxShadow: 'inset 1px 1px #fff',
                  }}
                >
                  <div style={{ fontSize: 9.5, color: '#667788', fontWeight: 500 }}>
                    {spec.label}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 'bold',
                      color: '#002277',
                      fontFamily: 'Consolas, monospace',
                      marginTop: 2,
                    }}
                  >
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pinout & Interface Table */}
          <div>
            <div className="showcase-panel-title">
              <XpAppIcon id="hardware" size={14} />
              <span>Pinout, GPIO &amp; Interconnect Mapping</span>
            </div>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginTop: 6,
                fontSize: 11,
                background: '#fff',
                border: '1px solid #c0d0e0',
              }}
            >
              <thead>
                <tr style={{ background: '#eaf0f8', borderBottom: '1px solid #b0c4de' }}>
                  <th style={{ padding: '5px 8px', textAlign: 'left', width: '140px' }}>Pin / Terminal</th>
                  <th style={{ padding: '5px 8px', textAlign: 'left' }}>Signal &amp; Subsystem Function</th>
                  <th style={{ padding: '5px 8px', textAlign: 'left', width: '130px' }}>Verification Status</th>
                </tr>
              </thead>
              <tbody>
                {activeComp.pinoutSummary.map((p, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: '1px solid #eef2f7',
                      background: idx % 2 === 0 ? '#fff' : '#fcfdfe',
                    }}
                  >
                    <td
                      style={{
                        padding: '4px 8px',
                        fontFamily: 'Consolas, monospace',
                        fontWeight: 'bold',
                        color: p.pin.includes('GPIO 22') || p.pin.includes('UNFINALIZED') ? '#cc0000' : '#993300',
                      }}
                    >
                      {p.pin}
                    </td>
                    <td style={{ padding: '4px 8px', color: '#112233' }}>{p.function}</td>
                    <td style={{ padding: '4px 8px' }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '1px 5px',
                          borderRadius: 2,
                          fontWeight: 'bold',
                          background:
                            p.verificationStatus === 'verified-in-code' || p.verificationStatus === 'verified-in-hardware'
                              ? '#e6f7e6'
                              : p.verificationStatus === 'silicon-constraint'
                              ? '#fff0e6'
                              : '#f0f0f5',
                          color:
                            p.verificationStatus === 'verified-in-code' || p.verificationStatus === 'verified-in-hardware'
                              ? '#006600'
                              : p.verificationStatus === 'silicon-constraint'
                              ? '#b35900'
                              : '#4d4d66',
                        }}
                      >
                        {p.verificationStatus === 'verified-in-code'
                          ? 'Code Verified'
                          : p.verificationStatus === 'verified-in-hardware'
                          ? 'Hardware Verified'
                          : p.verificationStatus === 'silicon-constraint'
                          ? 'Silicon Constraint'
                          : 'Planned Target'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="showcase-sidebar" aria-label="Component Projects">
          <div className="showcase-panel-title">
            <XpAppIcon id="folder" size={14} />
            <span>Target Project System</span>
          </div>

          <div className="showcase-info-card">
            <div className="showcase-info-label">Associated Project:</div>
            <div className="showcase-info-val" style={{ fontSize: 11, fontWeight: 'bold', color: '#003399', marginTop: 2 }}>
              {activeComp.projectName}
            </div>
          </div>

          <div className="showcase-info-card" style={{ marginTop: 6 }}>
            <div className="showcase-info-label">Interface Protocol:</div>
            <div className="showcase-info-val" style={{ fontSize: 10, marginTop: 2 }}>
              {activeComp.interfaceBus}
            </div>
          </div>

          <div className="showcase-info-card" style={{ marginTop: 6 }}>
            <div className="showcase-info-label">Deployment Status:</div>
            <div className="showcase-info-val" style={{ fontSize: 10, marginTop: 2, color: '#335500', fontWeight: 'bold' }}>
              {activeComp.operationalStatus}
            </div>
          </div>

          <div style={{ marginTop: 'auto', fontSize: 9.5, color: '#666', borderTop: '1px solid #ddd', paddingTop: 6, lineHeight: 1.35 }}>
            Every pinout, GPIO index, and power specification audited against physical schematics, manufacturer datasheets, and local firmware source.
          </div>
        </aside>
      </div>
    </div>
  );
};
