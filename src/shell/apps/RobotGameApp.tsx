import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

import { useWindowContext } from "../../os/Window";
import {
  CELL_SIZE,
  GAME_SECONDS,
  LEVEL_ROWS,
  advanceRobot,
  createRobot,
  findPath,
  moveCursor,
  parseLevel,
  pickStarCell,
  pointToCell,
  sameCell,
  terrainAt,
  type Cell,
  type Gait,
  type RobotState,
} from "./gameLogic";
import {
  computeQuadrupedPose,
  renderSimulationScene,
  type ComputedPose,
  type RenderContextState,
} from "./quadruped/canvasRenderer";
import "./RobotGameApp.css";

const LEVEL = parseLevel(LEVEL_ROWS);
const BASE_CANVAS_WIDTH = LEVEL.grid.cols * CELL_SIZE; // 480
const BASE_CANVAS_HEIGHT = LEVEL.grid.rows * CELL_SIZE; // 320
const TARGET_SIM_FPS = 30;
const SIM_TIMESTEP = 1 / TARGET_SIM_FPS;

type GameStatus = "playing" | "over";

interface GameSimState {
  robot: RobotState;
  star: Cell;
  goal: Cell | null;
  cursor: Cell;
  score: number;
  timeLeft: number;
  status: GameStatus;
  gait: Gait;
  statusMessage: string;
}

function newStar(exclude: Cell): Cell {
  return pickStarCell(LEVEL.grid, Math.random, exclude) ?? exclude;
}

function createInitialState(gait: Gait): GameSimState {
  return {
    robot: createRobot(LEVEL.start),
    star: newStar(LEVEL.start),
    goal: null,
    cursor: LEVEL.start,
    score: 0,
    timeLeft: GAME_SECONDS,
    status: "playing",
    gait,
    statusMessage: "Simulation ready. Select a goal tile on the maze.",
  };
}

function usePageVisible(): boolean {
  const [visible, setVisible] = useState<boolean>(
    () => typeof document !== "undefined" && !document.hidden,
  );
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onChange = (): void => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return visible;
}

export function RobotGameApp() {
  const { isFocused, isMinimized } = useWindowContext();
  const pageVisible = usePageVisible();
  const active = isFocused && !isMinimized && pageVisible;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<GameSimState>(createInitialState("crawl"));
  const poseRef = useRef<ComputedPose>(
    computeQuadrupedPose(simRef.current.robot, simRef.current.gait),
  );
  const focusedRef = useRef<boolean>(false);
  const lastPoseUpdateRef = useRef<number>(0);

  // React state for HUD and UI telemetry
  const [gait, setGait] = useState<Gait>("crawl");
  const [score, setScore] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(GAME_SECONDS);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [statusMessage, setStatusMessage] = useState<string>(
    "Simulation ready. Select a goal tile on the maze.",
  );
  const [showBalanceOverlay, setShowBalanceOverlay] = useState<boolean>(true);
  const [telemetry, setTelemetry] = useState<ComputedPose>(poseRef.current);

  const drawCurrentScene = useCallback((): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Apply High-DPI canvas backing store scaling capped at 2
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== BASE_CANVAS_WIDTH * dpr || canvas.height !== BASE_CANVAS_HEIGHT * dpr) {
      canvas.width = BASE_CANVAS_WIDTH * dpr;
      canvas.height = BASE_CANVAS_HEIGHT * dpr;
    }
    ctx.save();
    ctx.scale(dpr, dpr);

    const sim = simRef.current;
    const renderState: RenderContextState = {
      robot: sim.robot,
      star: sim.star,
      goal: sim.goal,
      cursor: sim.cursor,
      gait: sim.gait,
      showBalanceOverlay,
      canvasFocused: focusedRef.current,
    };

    renderSimulationScene(ctx, LEVEL.grid, renderState, poseRef.current);
    ctx.restore();
  }, [showBalanceOverlay]);

  // Set a navigation goal using A* pathfinding
  const setGoal = useCallback(
    (targetCell: Cell): void => {
      const sim = simRef.current;
      if (sim.status !== "playing") return;

      const robotCell = pointToCell(sim.robot.x, sim.robot.y);
      if (sameCell(robotCell, targetCell)) {
        sim.goal = null;
        sim.statusMessage = "Robot is already at the selected cell.";
        setStatusMessage(sim.statusMessage);
        drawCurrentScene();
        return;
      }

      if (terrainAt(LEVEL.grid, targetCell) === "wall") {
        sim.statusMessage = "Invalid goal: Tile is an impassable wall.";
        setStatusMessage(sim.statusMessage);
        drawCurrentScene();
        return;
      }

      const path = findPath(LEVEL.grid, robotCell, targetCell, sim.gait);
      if (path === null) {
        sim.statusMessage = "Unreachable destination: No valid route found.";
        setStatusMessage(sim.statusMessage);
        drawCurrentScene();
        return;
      }

      sim.goal = targetCell;
      sim.robot = { ...sim.robot, path };
      sim.statusMessage = `Navigating via A* (${path.length} waypoints)...`;
      setStatusMessage(sim.statusMessage);
      drawCurrentScene();
    },
    [drawCurrentScene],
  );

  // Simulation tick and animation loop
  useEffect(() => {
    drawCurrentScene();
    if (!active) return;

    let animFrame: number | null = null;
    let lastTime = 0;
    let accumulator = 0;

    const tick = (now: number): void => {
      animFrame = null;
      if (lastTime === 0) lastTime = now;
      const elapsed = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      accumulator += elapsed;

      const sim = simRef.current;

      // Fixed timestep simulation updates capped at 30 Hz
      while (accumulator >= SIM_TIMESTEP) {
        accumulator -= SIM_TIMESTEP;

        if (sim.status === "playing") {
          const result = advanceRobot(sim.robot, LEVEL.grid, sim.gait, SIM_TIMESTEP);
          sim.robot = result.robot;
          sim.timeLeft = Math.max(0, sim.timeLeft - SIM_TIMESTEP);

          // Check star beacon collection
          if (sameCell(pointToCell(sim.robot.x, sim.robot.y), sim.star)) {
            sim.score += 1;
            sim.star = newStar(sim.star);
            sim.goal = null;
            sim.robot = { ...sim.robot, path: [] };
            sim.statusMessage = `Beacon collected! Score: ${sim.score}`;
            setStatusMessage(sim.statusMessage);
            setScore(sim.score);
          } else if (result.arrived) {
            sim.goal = null;
            sim.statusMessage = "Arrived at goal waypoint.";
            setStatusMessage(sim.statusMessage);
          }

          if (sim.timeLeft <= 0) {
            sim.status = "over";
            sim.statusMessage = `Simulation complete. Final score: ${sim.score}.`;
            setStatus("over");
            setStatusMessage(sim.statusMessage);
          }
        }
      }

      // Compute pose for rendering and telemetry
      poseRef.current = computeQuadrupedPose(sim.robot, sim.gait);

      // Throttle React telemetry state updates to ~10 Hz to prevent DOM churn
      if (now - lastPoseUpdateRef.current > 100) {
        lastPoseUpdateRef.current = now;
        setSecondsLeft(Math.ceil(sim.timeLeft));
        setTelemetry(poseRef.current);
      }

      drawCurrentScene();

      if (sim.status === "playing") {
        animFrame = requestAnimationFrame(tick);
      }
    };

    animFrame = requestAnimationFrame(tick);
    return () => {
      if (animFrame !== null) cancelAnimationFrame(animFrame);
    };
  }, [active, drawCurrentScene]);

  // Pointer input on canvas (mouse and touch)
  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * BASE_CANVAS_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * BASE_CANVAS_HEIGHT;
    const cell = pointToCell(x, y);
    simRef.current.cursor = cell;
    setGoal(cell);
  };

  // Accessible keyboard navigation
  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>): void => {
    const sim = simRef.current;
    const arrows: Record<string, readonly [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const delta = arrows[event.key];
    if (delta) {
      event.preventDefault();
      sim.cursor = moveCursor(LEVEL.grid, sim.cursor, delta[0], delta[1]);
      drawCurrentScene();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setGoal(sim.cursor);
    }
  };

  const changeGait = (next: Gait): void => {
    const sim = simRef.current;
    sim.gait = next;
    setGait(next);
    // Re-plan current route with new gait speeds
    if (sim.goal) {
      const robotCell = pointToCell(sim.robot.x, sim.robot.y);
      const path = findPath(LEVEL.grid, robotCell, sim.goal, next);
      sim.robot = { ...sim.robot, path: path ?? [] };
    }
    poseRef.current = computeQuadrupedPose(sim.robot, next);
    setTelemetry(poseRef.current);
    drawCurrentScene();
  };

  const resetGame = (): void => {
    simRef.current = createInitialState(gait);
    poseRef.current = computeQuadrupedPose(simRef.current.robot, gait);
    setScore(0);
    setSecondsLeft(GAME_SECONDS);
    setStatus("playing");
    setStatusMessage("Simulation reset. Select a goal tile on the maze.");
    setTelemetry(poseRef.current);
    drawCurrentScene();
  };

  const robotCell = pointToCell(simRef.current.robot.x, simRef.current.robot.y);

  return (
    <div className="robot-game-app">
      {/* Simulation Toolbar */}
      <div className="sim-toolbar">
        <div className="sim-controls-group">
          <fieldset style={{ display: "flex", gap: 10, margin: 0, padding: "2px 8px" }}>
            <legend>Gait Mode</legend>
            <label>
              <input
                type="radio"
                name="sim-gait"
                value="crawl"
                checked={gait === "crawl"}
                onChange={() => changeGait("crawl")}
              />
              Crawl (Wave)
            </label>
            <label>
              <input
                type="radio"
                name="sim-gait"
                value="trot"
                checked={gait === "trot"}
                onChange={() => changeGait("trot")}
              />
              Trot (Diagonal)
            </label>
          </fieldset>

          <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="checkbox"
              checked={showBalanceOverlay}
              onChange={(e) => setShowBalanceOverlay(e.target.checked)}
            />
            Show Support Polygon
          </label>
        </div>

        <div className="sim-metrics">
          <span>Score: {score}</span>
          <span>Time: {secondsLeft}s</span>
          <button type="button" onClick={resetGame}>
            Reset
          </button>
        </div>
      </div>

      {/* Main Viewport & Telemetry */}
      <div className="sim-main-view">
        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            className="sim-canvas"
            tabIndex={0}
            aria-label="2D Quadruped Navigation simulation canvas. Use arrow keys to position cursor, and Enter or Space to set navigation goal."
            aria-describedby="sim-instructions-text"
            onPointerDown={onPointerDown}
            onKeyDown={onKeyDown}
            onFocus={() => {
              focusedRef.current = true;
              drawCurrentScene();
            }}
            onBlur={() => {
              focusedRef.current = false;
              drawCurrentScene();
            }}
          />
          <p id="sim-instructions-text" className="sim-instructions">
            Click any floor tile (or move the dashed cursor with arrow keys and press Enter) to
            plan an A* route. Collect yellow stars before time expires.
          </p>
        </div>

        {/* Telemetry and Joint States */}
        <div className="telemetry-container">
          <fieldset style={{ margin: 0, padding: 6 }}>
            <legend>Robot Status & Balance</legend>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginBottom: 6 }}>
              <div>
                <strong>Position:</strong> [{robotCell.col}, {robotCell.row}]
              </div>
              <div>
                <strong>Heading:</strong> {((simRef.current.robot.heading * 180) / Math.PI).toFixed(0)}°
              </div>
              <div>
                <strong>Stability:</strong>{" "}
                <span
                  style={{
                    color:
                      telemetry.balance.stabilityMode === "static-stable"
                        ? "#1b5e20"
                        : telemetry.balance.stabilityMode === "support-line-proximity"
                          ? "#e65100"
                          : "#b71c1c",
                    fontWeight: "bold",
                  }}
                >
                  {telemetry.balance.stabilityMode}
                </span>
              </div>
              <div>
                <strong>Planted Feet:</strong> {telemetry.balance.plantedLegs.length}/4
              </div>
            </div>

            <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>
              <strong>Indicator:</strong> {telemetry.balance.statusLabel}
            </div>
          </fieldset>

          <fieldset style={{ margin: 0, padding: 6 }}>
            <legend>12-DOF Joint Angles (Illustrative 2D Simulation)</legend>
            <table className="telemetry-table">
              <thead>
                <tr>
                  <th>Leg</th>
                  <th title="Simplified 2D lateral projection">J1 (Abduct*)</th>
                  <th title="Hip pitch from planar 2-link IK">J2 (Hip)</th>
                  <th title="Knee flexion from planar 2-link IK">J3 (Knee)</th>
                  <th>Phase</th>
                </tr>
              </thead>
              <tbody>
                {(["FL", "FR", "BL", "BR"] as const).map((leg) => {
                  const inSwing = telemetry.legSamples[leg]?.sample.inSwing;
                  return (
                    <tr key={leg}>
                      <td>
                        <strong>{leg}</strong>
                      </td>
                      <td>{telemetry.telemetry[leg].j1}°</td>
                      <td>{telemetry.telemetry[leg].j2}°</td>
                      <td>{telemetry.telemetry[leg].j3}°</td>
                      <td className={inSwing ? "badge-swing" : "badge-stance"}>
                        {inSwing ? "Swing" : "Stance"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </fieldset>
        </div>
      </div>

      {/* Screen-reader Status Announcements */}
      <div role="status" aria-live="polite" className="sr-only">
        {statusMessage}
        {status === "over" ? ` Simulation over. Final score: ${score}.` : ""}
      </div>

      {/* Educational Notice Banner */}
      <div className="disclaimer-banner">
        <strong>Technical Note:</strong> Educational 2D simulation demonstrating A* grid
        navigation, cycloidal foot trajectories, planar 2-link inverse kinematics, and geometric
        support-polygon stability. Values are illustrative simulation metrics, not a live ROS 2 /
        Nav2 controller or physical hardware telemetry.
      </div>
    </div>
  );
}
