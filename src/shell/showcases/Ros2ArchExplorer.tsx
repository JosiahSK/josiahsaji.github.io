/**
 * Windows XP Luna - ROS 2 Architecture Explorer
 * Interactive node-graph and topic visualizer for robotics middleware.
 */

import React, { useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './showcases.css';

export interface RosNode {
  id: string;
  name: string;
  namespace: string;
  x: number;
  y: number;
  role: string;
  hardwareHost: string;
  publishes: string[];
  subscribes: string[];
  executionRate?: string;
}

export interface RosTopic {
  name: string;
  type: string;
  fromNode: string;
  toNode: string;
  rate: string;
  qos: 'Reliable' | 'Best Effort';
  durability: 'Volatile' | 'Transient Local';
  description: string;
}

const DIFFERENTIAL_NODES: RosNode[] = [
  {
    id: 'teleop',
    name: 'teleop_twist_keyboard',
    namespace: '/',
    x: 40,
    y: 80,
    role: 'Manual keyboard control emitting linear and angular velocity commands.',
    hardwareHost: 'Host Workstation (Ubuntu 24.04 / ROS 2 Jazzy)',
    publishes: ['/cmd_vel'],
    subscribes: [],
    executionRate: 'Event-driven (Keypress)',
  },
  {
    id: 'diff_controller',
    name: 'diff_drive_controller',
    namespace: '/',
    x: 230,
    y: 80,
    role: 'Converts cmd_vel Twist into individual left/right wheel angular velocity targets.',
    hardwareHost: 'Base Controller / Microcontroller',
    publishes: ['/odom', '/tf'],
    subscribes: ['/cmd_vel'],
    executionRate: '50 Hz Control Loop',
  },
  {
    id: 'state_pub',
    name: 'robot_state_publisher',
    namespace: '/',
    x: 230,
    y: 220,
    role: 'Calculates 3D transform tree from URDF kinematics description and joint states.',
    hardwareHost: 'Host Workstation',
    publishes: ['/tf', '/tf_static'],
    subscribes: ['/joint_states'],
    executionRate: '50 Hz',
  },
  {
    id: 'rplidar',
    name: 'rplidar_node',
    namespace: '/',
    x: 420,
    y: 80,
    role: 'Drivers for RPLIDAR A1 2D laser scanner over serial UART interface.',
    hardwareHost: 'RPLIDAR A1 (USB Serial @ 115200 baud)',
    publishes: ['/scan'],
    subscribes: [],
    executionRate: '5.5 Hz (360 deg scan rotation)',
  },
  {
    id: 'slam',
    name: 'slam_toolbox',
    namespace: '/',
    x: 420,
    y: 220,
    role: 'Asynchronous 2D SLAM mapping using scan matching and pose-graph optimization.',
    hardwareHost: 'Host Workstation',
    publishes: ['/map', '/tf'],
    subscribes: ['/scan', '/odom', '/tf'],
    executionRate: 'Continuous / 1 Hz Map publish',
  },
];

const DIFFERENTIAL_TOPICS: RosTopic[] = [
  {
    name: '/cmd_vel',
    type: 'geometry_msgs/msg/Twist',
    fromNode: 'teleop',
    toNode: 'diff_controller',
    rate: '10 Hz',
    qos: 'Reliable',
    durability: 'Volatile',
    description: 'Target linear velocity (vx) and angular yaw rate (wz) for chassis locomotion.',
  },
  {
    name: '/odom',
    type: 'nav_msgs/msg/Odometry',
    fromNode: 'diff_controller',
    toNode: 'slam',
    rate: '50 Hz',
    qos: 'Reliable',
    durability: 'Volatile',
    description: 'Calculated 2D wheel odometry position, orientation, and twist covariance.',
  },
  {
    name: '/scan',
    type: 'sensor_msgs/msg/LaserScan',
    fromNode: 'rplidar',
    toNode: 'slam',
    rate: '5.5 Hz',
    qos: 'Best Effort',
    durability: 'Volatile',
    description: '360-degree laser range array filtered with 8.0 m maximum range cutoff.',
  },
  {
    name: '/tf',
    type: 'tf2_msgs/msg/TFMessage',
    fromNode: 'state_pub',
    toNode: 'slam',
    rate: '50 Hz',
    qos: 'Reliable',
    durability: 'Volatile',
    description: 'Dynamic transform frames connecting odom -> base_link -> laser_frame.',
  },
  {
    name: '/map',
    type: 'nav_msgs/msg/OccupancyGrid',
    fromNode: 'slam',
    toNode: 'diff_controller',
    rate: '1 Hz',
    qos: 'Reliable',
    durability: 'Transient Local',
    description: '2D probability occupancy grid map generated incrementally from LiDAR scans.',
  },
];

const MICROROS_NODES: RosNode[] = [
  {
    id: 'host_joy',
    name: 'teleop_twist_joy',
    namespace: '/',
    x: 50,
    y: 140,
    role: 'Translates joystick / gamepad input into velocity commands.',
    hardwareHost: 'Host PC (Linux ROS 2 Humble)',
    publishes: ['/cmd_vel'],
    subscribes: [],
    executionRate: '20 Hz',
  },
  {
    id: 'uros_agent',
    name: 'micro_ros_agent',
    namespace: '/',
    x: 240,
    y: 140,
    role: 'DDS bridge forwarding messages between host ROS 2 graph and embedded microcontroller.',
    hardwareHost: 'Host PC (Wi-Fi UDP Server Port 8888)',
    publishes: ['/esp32/diagnostics'],
    subscribes: ['/cmd_vel'],
    executionRate: 'Event-driven DDS Broker',
  },
  {
    id: 'esp32_firmware',
    name: 'esp32_microros_node',
    namespace: '/esp32',
    x: 430,
    y: 140,
    role: 'FreeRTOS micro-ROS client managing 4-pin 1 kHz PWM motor pins with 500 ms safety timeout.',
    hardwareHost: 'ESP32 Dual-Core Xtensa @ 240 MHz',
    publishes: ['/esp32/diagnostics'],
    subscribes: ['/cmd_vel'],
    executionRate: '100 Hz RTOS Task Loop',
  },
];

const MICROROS_TOPICS: RosTopic[] = [
  {
    name: '/cmd_vel',
    type: 'geometry_msgs/msg/Twist',
    fromNode: 'host_joy',
    toNode: 'uros_agent',
    rate: '20 Hz',
    qos: 'Reliable',
    durability: 'Volatile',
    description: 'Host control velocity commands transmitted over local Wi-Fi.',
  },
  {
    name: '/cmd_vel (Wi-Fi DDS)',
    type: 'geometry_msgs/msg/Twist',
    fromNode: 'uros_agent',
    toNode: 'esp32_firmware',
    rate: '20 Hz',
    qos: 'Best Effort',
    durability: 'Volatile',
    description: 'Micro-XRCE-DDS binary packet over UDP. Checked by 500 ms software watchdog timer.',
  },
  {
    name: '/esp32/diagnostics',
    type: 'diagnostic_msgs/msg/DiagnosticArray',
    fromNode: 'esp32_firmware',
    toNode: 'uros_agent',
    rate: '2 Hz',
    qos: 'Reliable',
    durability: 'Volatile',
    description: 'Firmware health telemetry: FreeRTOS heap memory, loop frequency, and PWM status.',
  },
];

export const Ros2ArchExplorer: React.FC = () => {
  const [activeArch, setActiveArch] = useState<'diff_drive' | 'microros'>('diff_drive');
  const [selectedElement, setSelectedElement] = useState<{
    type: 'node' | 'topic';
    data: RosNode | RosTopic;
  }>({
    type: 'node',
    data: DIFFERENTIAL_NODES[1] ?? DIFFERENTIAL_NODES[0]!,
  });

  const nodes = activeArch === 'diff_drive' ? DIFFERENTIAL_NODES : MICROROS_NODES;
  const topics = activeArch === 'diff_drive' ? DIFFERENTIAL_TOPICS : MICROROS_TOPICS;

  const handleSelectNode = (node: RosNode) => {
    setSelectedElement({ type: 'node', data: node });
  };

  const handleSelectTopic = (topic: RosTopic) => {
    setSelectedElement({ type: 'topic', data: topic });
  };

  return (
    <div className="showcase-container" role="region" aria-label="ROS 2 Architecture Explorer">
      {/* Toolbar */}
      <div className="showcase-toolbar">
        <div className="showcase-title-area">
          <XpAppIcon id="hardware" size={16} />
          <span>ROS 2 Architecture &amp; Topic Graph Explorer</span>
        </div>
        <div className="showcase-controls">
          <span style={{ fontSize: 10, color: '#555' }}>Preset System:</span>
          <button
            type="button"
            className={`showcase-btn${activeArch === 'diff_drive' ? ' active' : ''}`}
            onClick={() => {
              setActiveArch('diff_drive');
              setSelectedElement({ type: 'node', data: DIFFERENTIAL_NODES[1]! });
            }}
          >
            Differential-Drive SLAM Graph
          </button>
          <button
            type="button"
            className={`showcase-btn${activeArch === 'microros' ? ' active' : ''}`}
            onClick={() => {
              setActiveArch('microros');
              setSelectedElement({ type: 'node', data: MICROROS_NODES[2]! });
            }}
          >
            ESP32 micro-ROS Wi-Fi Bridge
          </button>
        </div>
      </div>

      {/* Documentation Notice Banner */}
      <div
        className="showcase-disclaimer-banner"
        style={{
          background: '#f0f4f9',
          borderBottom: '1px solid #d0dbe5',
          color: '#335577',
          padding: '4px 10px',
          fontSize: 11,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ fontWeight: 'bold' }}>Note:</span>
        <span>Architecture Documentation Visualization (Documented Node Graph — Not a live runtime ROS 2 graph).</span>
      </div>

      {/* Main Body */}
      <div className="showcase-body">
        {/* SVG Graph Area */}
        <div className="showcase-main-area">
          <svg
            className="ros2-graph-svg"
            viewBox="0 0 580 340"
            preserveAspectRatio="xMidYMid meet"
            aria-label="ROS 2 computational graph diagram"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#7f9db9" />
              </marker>
              <marker
                id="arrowhead-active"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#ff6600" />
              </marker>
              <filter id="nodeShadow" x="-5%" y="-5%" width="115%" height="115%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.2" />
              </filter>
            </defs>

            {/* Topic Connectors / Edges */}
            {topics.map((topic, idx) => {
              const srcNode = nodes.find((n) => n.id === topic.fromNode);
              const dstNode = nodes.find((n) => n.id === topic.toNode);
              if (!srcNode || !dstNode) return null;

              const isTopicSelected =
                selectedElement.type === 'topic' &&
                (selectedElement.data as RosTopic).name === topic.name;

              const startX = srcNode.x + 60;
              const startY = srcNode.y + 25;
              const endX = dstNode.x + 60;
              const endY = dstNode.y + 25;

              // Quadratic curve calculation
              const midX = (startX + endX) / 2;
              const midY = (startY + endY) / 2 + (idx % 2 === 0 ? -18 : 18);

              return (
                <g
                  key={`${topic.name}-${idx}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSelectTopic(topic)}
                >
                  <path
                    d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                    className={`graph-edge${isTopicSelected ? ' active' : ''}`}
                    markerEnd={isTopicSelected ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
                  />
                  <rect
                    x={midX - 35}
                    y={midY - 10}
                    width={70}
                    height={18}
                    rx={3}
                    fill={isTopicSelected ? '#fff4e5' : '#ffffff'}
                    stroke={isTopicSelected ? '#ff6600' : '#b0c4de'}
                    strokeWidth={isTopicSelected ? 1.5 : 1}
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="bold"
                    fill={isTopicSelected ? '#cc4400' : '#003399'}
                    fontFamily="Consolas, monospace"
                  >
                    {topic.name.length > 12 ? topic.name.slice(0, 11) + '…' : topic.name}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected =
                selectedElement.type === 'node' &&
                (selectedElement.data as RosNode).id === node.id;

              return (
                <g
                  key={node.id}
                  className={`graph-node${isSelected ? ' active' : ''}`}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => handleSelectNode(node)}
                  filter="url(#nodeShadow)"
                >
                  <rect
                    width={125}
                    height={50}
                    rx={4}
                    fill={isSelected ? '#eef7ff' : '#ffffff'}
                    stroke={isSelected ? '#ff6600' : '#4a7bb5'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  {/* Top bar header */}
                  <rect
                    width={125}
                    height={16}
                    rx={4}
                    fill={isSelected ? '#cce4f7' : '#e6effa'}
                  />
                  <text
                    x={6}
                    y={12}
                    fontSize="9"
                    fontWeight="bold"
                    fill="#003388"
                    fontFamily="Tahoma, sans-serif"
                  >
                    node: {node.namespace}
                  </text>
                  <text
                    x={62}
                    y={34}
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill="#112233"
                    fontFamily="Consolas, monospace"
                  >
                    {node.name.length > 16 ? node.name.slice(0, 15) + '…' : node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Inspector Sidebar */}
        <aside className="showcase-sidebar" aria-label="Component Inspector">
          <div className="showcase-panel-title">
            <XpAppIcon id="hardware" size={14} />
            <span>Inspector Property Sheet</span>
          </div>

          {selectedElement.type === 'node' ? (
            (() => {
              const n = selectedElement.data as RosNode;
              return (
                <div className="showcase-info-card">
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Element:</span>
                    <span className="showcase-badge hardware">ROS 2 Node</span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Node Name:</span>
                    <span className="showcase-info-val">{n.name}</span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Namespace:</span>
                    <span className="showcase-info-val">{n.namespace}</span>
                  </div>
                  {n.executionRate && (
                    <div className="showcase-info-row">
                      <span className="showcase-info-label">Exec Rate:</span>
                      <span className="showcase-info-val">{n.executionRate}</span>
                    </div>
                  )}
                  <div style={{ marginTop: 6 }}>
                    <div className="showcase-info-label">Execution Host:</div>
                    <div style={{ fontSize: 10, color: '#333', marginTop: 2 }}>{n.hardwareHost}</div>
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <div className="showcase-info-label">Role &amp; Responsibilities:</div>
                    <div style={{ fontSize: 11, color: '#222', marginTop: 2 }}>{n.role}</div>
                  </div>

                  {n.publishes.length > 0 && (
                    <div style={{ marginTop: 6 }}>
                      <div className="showcase-info-label">Published Topics:</div>
                      {n.publishes.map((p) => (
                        <div
                          key={p}
                          style={{
                            fontFamily: 'Consolas, monospace',
                            fontSize: 10,
                            color: '#0055aa',
                            background: '#f0f5fc',
                            padding: '2px 4px',
                            borderRadius: 2,
                            marginTop: 2,
                          }}
                        >
                          → {p}
                        </div>
                      ))}
                    </div>
                  )}

                  {n.subscribes.length > 0 && (
                    <div style={{ marginTop: 6 }}>
                      <div className="showcase-info-label">Subscribed Topics:</div>
                      {n.subscribes.map((s) => (
                        <div
                          key={s}
                          style={{
                            fontFamily: 'Consolas, monospace',
                            fontSize: 10,
                            color: '#993300',
                            background: '#fcf3ee',
                            padding: '2px 4px',
                            borderRadius: 2,
                            marginTop: 2,
                          }}
                        >
                          ← {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            (() => {
              const t = selectedElement.data as RosTopic;
              return (
                <div className="showcase-info-card">
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Element:</span>
                    <span className="showcase-badge" style={{ background: '#eef3fc', color: '#0044aa' }}>
                      ROS 2 Topic
                    </span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Topic:</span>
                    <span className="showcase-info-val">{t.name}</span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Message Type:</span>
                    <span className="showcase-info-val" style={{ fontSize: 10 }}>{t.type}</span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Publish Rate:</span>
                    <span className="showcase-info-val">{t.rate}</span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">QoS Reliability:</span>
                    <span className={`showcase-badge ${t.qos === 'Reliable' ? 'reliable' : 'best-effort'}`}>
                      {t.qos}
                    </span>
                  </div>
                  <div className="showcase-info-row">
                    <span className="showcase-info-label">Durability:</span>
                    <span className="showcase-badge" style={{ background: '#eee', color: '#444' }}>
                      {t.durability}
                    </span>
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <div className="showcase-info-label">Payload Description:</div>
                    <div style={{ fontSize: 11, color: '#222', marginTop: 2 }}>{t.description}</div>
                  </div>
                </div>
              );
            })()
          )}

          <div style={{ marginTop: 'auto', fontSize: 10, color: '#666', borderTop: '1px solid #ddd', paddingTop: 6 }}>
            Click any node or topic rectangle in the diagram above to inspect real-time communications parameters.
          </div>
        </aside>
      </div>
    </div>
  );
};
