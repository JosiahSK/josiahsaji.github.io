/**
 * Windows XP Luna - Differential Drive Robot & LiDAR Simulation Demonstration
 * Real-time 2D Canvas kinematics simulation with ray-cast LiDAR and obstacle avoidance stop.
 */

import React, { useEffect, useRef, useState } from 'react';
import { XpAppIcon } from '../icons/XpAppIcon';
import './showcases.css';

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Waypoint {
  x: number;
  y: number;
}

// Fixed obstacles in arena coordinates (meters)
const ARENA_WIDTH_M = 8.0;
const ARENA_HEIGHT_M = 5.0;

const DEFAULT_OBSTACLES: Obstacle[] = [
  { x: 1.8, y: 1.2, w: 0.8, h: 0.8 },
  { x: 4.2, y: 2.5, w: 1.2, h: 0.6 },
  { x: 2.2, y: 3.2, w: 0.6, h: 1.0 },
  { x: 5.5, y: 1.0, w: 0.8, h: 1.2 },
];

export const AmrDemoViewer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Simulation State
  const [robotState, setRobotState] = useState({
    x: 1.0,
    y: 2.5,
    theta: 0.0,
    v: 0.0,
    w: 0.0,
    wL: 0.0,
    wR: 0.0,
    minLidarDist: 8.0,
    safetyStopActive: false,
  });

  const [waypoints, setWaypoints] = useState<Waypoint[]>([
    { x: 3.5, y: 1.5 },
    { x: 5.0, y: 3.8 },
    { x: 6.8, y: 2.0 },
  ]);

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(0.25); // Target linear speed in m/s

  // State refs for animation loop
  const stateRef = useRef({
    x: 1.0,
    y: 2.5,
    theta: 0.0,
    v: 0.0,
    w: 0.0,
    waypoints: [...waypoints],
    isRunning: true,
    speedMultiplier: 0.25,
  });

  useEffect(() => {
    stateRef.current.waypoints = [...waypoints];
    stateRef.current.isRunning = isRunning;
    stateRef.current.speedMultiplier = speedMultiplier;
  }, [waypoints, isRunning, speedMultiplier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    // Wheel radius r = 0.065 m, separation L = 0.226 m
    const WHEEL_RADIUS = 0.065;
    const WHEEL_SEPARATION = 0.226;
    const OBSTACLE_STOP_THRESHOLD_M = 0.50; // 50 cm simulated obstacle safety threshold
    const LIDAR_MAX_RANGE_M = 8.0;

    const loop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.05); // cap delta time
      lastTime = currentTime;

      const state = stateRef.current;
      const widthPx = canvas.width;
      const heightPx = canvas.height;
      const scaleX = widthPx / ARENA_WIDTH_M;
      const scaleY = heightPx / ARENA_HEIGHT_M;
      const scale = Math.min(scaleX, scaleY);

      // 1. Kinematics Update if running
      let safetyTriggered = false;
      let closestDist = LIDAR_MAX_RANGE_M;

      // LiDAR ray casting (36 rays across 360 deg)
      const numRays = 36;
      const lidarRays: Array<{ angle: number; dist: number }> = [];

      for (let i = 0; i < numRays; i++) {
        const rayAngle = state.theta + (i * 2 * Math.PI) / numRays;
        let rayDist = LIDAR_MAX_RANGE_M;

        // Check against boundary walls
        const cos = Math.cos(rayAngle);
        const sin = Math.sin(rayAngle);

        if (cos > 0) rayDist = Math.min(rayDist, (ARENA_WIDTH_M - state.x) / cos);
        else if (cos < 0) rayDist = Math.min(rayDist, (0 - state.x) / cos);

        if (sin > 0) rayDist = Math.min(rayDist, (ARENA_HEIGHT_M - state.y) / sin);
        else if (sin < 0) rayDist = Math.min(rayDist, (0 - state.y) / sin);

        // Check against internal obstacles
        for (const obs of DEFAULT_OBSTACLES) {
          // Ray-box intersection
          const t1 = (obs.x - state.x) / (cos || 0.0001);
          const t2 = (obs.x + obs.w - state.x) / (cos || 0.0001);
          const t3 = (obs.y - state.y) / (sin || 0.0001);
          const t4 = (obs.y + obs.h - state.y) / (sin || 0.0001);

          const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
          const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

          if (tmax >= tmin && tmin > 0) {
            rayDist = Math.min(rayDist, tmin);
          }
        }

        lidarRays.push({ angle: rayAngle, dist: rayDist });
        closestDist = Math.min(closestDist, rayDist);

        // Forward cone check (-30 to +30 deg relative to heading)
        const relAngle = ((rayAngle - state.theta + Math.PI) % (2 * Math.PI)) - Math.PI;
        if (Math.abs(relAngle) < Math.PI / 6 && rayDist < OBSTACLE_STOP_THRESHOLD_M) {
          safetyTriggered = true;
        }
      }

      if (state.isRunning) {
        if (safetyTriggered) {
          // Obstacle interlock: Stop motors immediately
          state.v = 0;
          state.w = 0;
        } else if (state.waypoints.length > 0) {
          const target = state.waypoints[0]!;
          const dx = target.x - state.x;
          const dy = target.y - state.y;
          const distToGoal = Math.sqrt(dx * dx + dy * dy);

          if (distToGoal < 0.15) {
            // Reached waypoint!
            state.waypoints.shift();
            setWaypoints([...state.waypoints]);
          } else {
            const targetHeading = Math.atan2(dy, dx);
            let headingDiff = targetHeading - state.theta;
            while (headingDiff > Math.PI) headingDiff -= 2 * Math.PI;
            while (headingDiff < -Math.PI) headingDiff += 2 * Math.PI;

            // Simple P-controller for steering & linear velocity
            state.w = Math.max(-1.5, Math.min(1.5, headingDiff * 2.5));
            if (Math.abs(headingDiff) > Math.PI / 3) {
              state.v = 0.04; // rotate mostly in place
            } else {
              state.v = Math.min(state.speedMultiplier, distToGoal * 0.8);
            }

            // Differential drive integration
            state.theta += state.w * dt;
            state.x += state.v * Math.cos(state.theta) * dt;
            state.y += state.v * Math.sin(state.theta) * dt;
          }
        } else {
          state.v = 0;
          state.w = 0;
        }
      }

      // Wheel angular velocities (rad/s)
      const wL = (state.v - state.w * (WHEEL_SEPARATION / 2)) / WHEEL_RADIUS;
      const wR = (state.v + state.w * (WHEEL_SEPARATION / 2)) / WHEEL_RADIUS;

      // 2. Render Arena
      ctx.fillStyle = '#141c22';
      ctx.fillRect(0, 0, widthPx, heightPx);

      // Grid Lines
      ctx.strokeStyle = '#22303c';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= ARENA_WIDTH_M; gx += 1.0) {
        ctx.beginPath();
        ctx.moveTo(gx * scale, 0);
        ctx.lineTo(gx * scale, ARENA_HEIGHT_M * scale);
        ctx.stroke();
      }
      for (let gy = 0; gy <= ARENA_HEIGHT_M; gy += 1.0) {
        ctx.beginPath();
        ctx.moveTo(0, gy * scale);
        ctx.lineTo(ARENA_WIDTH_M * scale, gy * scale);
        ctx.stroke();
      }

      // Internal Obstacles
      ctx.fillStyle = '#4a5d6e';
      ctx.strokeStyle = '#6b8296';
      ctx.lineWidth = 2;
      for (const obs of DEFAULT_OBSTACLES) {
        ctx.fillRect(obs.x * scale, obs.y * scale, obs.w * scale, obs.h * scale);
        ctx.strokeRect(obs.x * scale, obs.y * scale, obs.w * scale, obs.h * scale);
      }

      // Waypoint Path & Waypoints
      if (state.waypoints.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#ff9900';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(state.x * scale, state.y * scale);
        for (const wp of state.waypoints) {
          ctx.lineTo(wp.x * scale, wp.y * scale);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Waypoint markers
        state.waypoints.forEach((wp, idx) => {
          ctx.beginPath();
          ctx.arc(wp.x * scale, wp.y * scale, 6, 0, 2 * Math.PI);
          ctx.fillStyle = idx === 0 ? '#ffaa00' : '#88aaee';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '9px sans-serif';
          ctx.fillText(`W${idx + 1}`, wp.x * scale + 8, wp.y * scale + 3);
        });
      }

      // LiDAR Rays (Green translucent cone, turns red when safety stop active)
      ctx.lineWidth = 1;
      for (const ray of lidarRays) {
        const hitX = (state.x + ray.dist * Math.cos(ray.angle)) * scale;
        const hitY = (state.y + ray.dist * Math.sin(ray.angle)) * scale;

        ctx.strokeStyle = safetyTriggered ? 'rgba(255, 70, 70, 0.35)' : 'rgba(50, 230, 100, 0.25)';
        ctx.beginPath();
        ctx.moveTo(state.x * scale, state.y * scale);
        ctx.lineTo(hitX, hitY);
        ctx.stroke();

        // Hit point
        ctx.fillStyle = safetyTriggered ? '#ff3333' : '#33ff88';
        ctx.fillRect(hitX - 1.5, hitY - 1.5, 3, 3);
      }

      // Robot Chassis
      const rx = state.x * scale;
      const ry = state.y * scale;
      const robotRadiusPx = 0.18 * scale;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(state.theta);

      // Chassis circle
      ctx.beginPath();
      ctx.arc(0, 0, robotRadiusPx, 0, 2 * Math.PI);
      ctx.fillStyle = safetyTriggered ? '#d9534f' : '#2b78e4';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Heading indicator arrow
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(robotRadiusPx * 1.3, 0);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Left and right wheels
      ctx.fillStyle = '#111111';
      ctx.fillRect(-robotRadiusPx * 0.5, -robotRadiusPx - 4, robotRadiusPx, 5);
      ctx.fillRect(-robotRadiusPx * 0.5, robotRadiusPx - 1, robotRadiusPx, 5);

      ctx.restore();

      // Update state for HUD display
      setRobotState({
        x: state.x,
        y: state.y,
        theta: state.theta,
        v: state.v,
        w: state.w,
        wL,
        wR,
        minLidarDist: closestDist,
        safetyStopActive: safetyTriggered,
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const scale = Math.min(canvas.width / ARENA_WIDTH_M, canvas.height / ARENA_HEIGHT_M);
    const meterX = Math.max(0.2, Math.min(ARENA_WIDTH_M - 0.2, clickX / scale));
    const meterY = Math.max(0.2, Math.min(ARENA_HEIGHT_M - 0.2, clickY / scale));

    setWaypoints((prev) => [...prev, { x: meterX, y: meterY }]);
  };

  const handleReturnHome = () => {
    setWaypoints([{ x: 1.0, y: 2.5 }]);
  };

  const handleClearWaypoints = () => {
    setWaypoints([]);
    stateRef.current.waypoints = [];
  };

  const handleResetPosition = () => {
    stateRef.current.x = 1.0;
    stateRef.current.y = 2.5;
    stateRef.current.theta = 0.0;
    stateRef.current.v = 0.0;
    stateRef.current.w = 0.0;
    setWaypoints([{ x: 3.5, y: 1.5 }]);
  };

  return (
    <div className="showcase-container" role="region" aria-label="Differential Drive Simulation Demo">
      {/* Toolbar */}
      <div className="showcase-toolbar">
        <div className="showcase-title-area">
          <XpAppIcon id="hardware" size={16} />
          <span>ROS 2 Teaching Robot — 2D Differential-Drive Kinematics Simulation (r = 0.065 m, L = 0.226 m)</span>
        </div>
        <div className="showcase-controls">
          <button
            type="button"
            className="showcase-btn primary"
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? 'Pause Sim ❚❚' : 'Resume Sim ▶'}
          </button>
          <button type="button" className="showcase-btn" onClick={handleReturnHome}>
            Return to Home (0, 0)
          </button>
          <button type="button" className="showcase-btn" onClick={handleClearWaypoints}>
            Clear Goals
          </button>
          <button type="button" className="showcase-btn" onClick={handleResetPosition}>
            Reset Pose
          </button>
          <span style={{ fontSize: 10, color: '#555', marginLeft: 4 }}>Speed:</span>
          <button
            type="button"
            className={`showcase-btn${speedMultiplier === 0.15 ? ' active' : ''}`}
            onClick={() => setSpeedMultiplier(0.15)}
          >
            0.15 m/s
          </button>
          <button
            type="button"
            className={`showcase-btn${speedMultiplier === 0.3 ? ' active' : ''}`}
            onClick={() => setSpeedMultiplier(0.3)}
          >
            0.30 m/s
          </button>
        </div>
      </div>

      {/* Mandatory Acceptance Simulation Disclaimer */}
      <div
        className="showcase-disclaimer-banner"
        style={{
          background: '#fff9e6',
          borderBottom: '1px solid #e6d08a',
          color: '#7a5a00',
          padding: '6px 12px',
          fontSize: 11,
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <XpAppIcon id="warning" size={14} />
        <span>
          This educational simulation represents the ROS 2 Differential-Drive Teaching Robot only (wheel radius 0.065 m; wheel separation 0.226 m). It does not represent the AMR. The AMR's physical chassis geometry, wheel dimensions and hardware remain unfinalized.
        </span>
      </div>

      {/* Main Simulation Viewport */}
      <div style={{ position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={720}
          height={380}
          className="amr-canvas"
          onClick={handleCanvasClick}
          title="Click anywhere on the arena floor to enqueue a navigation waypoint"
        />

        {robotState.safetyStopActive && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              background: 'rgba(217, 83, 79, 0.92)',
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: 3,
              fontSize: 11,
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
            }}
          >
            <XpAppIcon id="warning" size={16} />
            <span>SAFETY INTERLOCK ACTIVE: Obstacle within 50 cm threshold!</span>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            bottom: 8,
            right: 10,
            background: 'rgba(0, 0, 0, 0.65)',
            color: '#a0b8d0',
            padding: '3px 8px',
            borderRadius: 3,
            fontSize: 10,
          }}
        >
          Click grid floor to set waypoints ({waypoints.length} queued)
        </div>
      </div>

      {/* Live Kinematic HUD */}
      <div className="amr-hud">
        <div className="amr-hud-item">
          <span className="amr-hud-label">Pose (X, Y, θ)</span>
          <span className="amr-hud-value">
            {robotState.x.toFixed(2)}m, {robotState.y.toFixed(2)}m,{' '}
            {((robotState.theta * 180) / Math.PI).toFixed(0)}°
          </span>
        </div>
        <div className="amr-hud-item">
          <span className="amr-hud-label">Linear Vel (v)</span>
          <span className="amr-hud-value">{robotState.v.toFixed(2)} m/s</span>
        </div>
        <div className="amr-hud-item">
          <span className="amr-hud-label">Angular Vel (ω)</span>
          <span className="amr-hud-value">{robotState.w.toFixed(2)} rad/s</span>
        </div>
        <div className="amr-hud-item">
          <span className="amr-hud-label">Left Wheel (ωL)</span>
          <span className="amr-hud-value">{robotState.wL.toFixed(1)} rad/s</span>
        </div>
        <div className="amr-hud-item">
          <span className="amr-hud-label">Right Wheel (ωR)</span>
          <span className="amr-hud-value">{robotState.wR.toFixed(1)} rad/s</span>
        </div>
        <div className="amr-hud-item">
          <span className="amr-hud-label">Closest Laser Hit</span>
          <span
            className="amr-hud-value"
            style={{ color: robotState.minLidarDist < 0.5 ? '#ff4d4d' : '#4df0a0' }}
          >
            {robotState.minLidarDist.toFixed(2)} m
          </span>
        </div>
      </div>
      <div
        style={{
          background: '#eef3fa',
          borderTop: '1px solid #d0deee',
          padding: '4px 10px',
          fontSize: 10,
          color: '#556677',
          textAlign: 'center',
        }}
      >
        Simulation Kinematics: Exclusively ROS 2 Teaching Robot (r = 0.065 m, L = 0.226 m). AMR hardware dimensions, payload, and chassis remain unfinalized pending future fabrication.
      </div>
    </div>
  );
};
