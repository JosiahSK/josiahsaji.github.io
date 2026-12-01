/**
 * Pure game logic and A* navigation for the 2D Quadruped Navigation Challenge.
 * No DOM, no React, no internal clock, deterministic and testable.
 *
 * NOTE: This is an educational 2D simulation inspired by robotics navigation concepts.
 * It is not a live ROS 2 / Nav2 system or physical robot controller.
 */

export type Gait = "crawl" | "trot";
export type Terrain = "floor" | "wall" | "mud";

export interface Cell {
  readonly col: number;
  readonly row: number;
}

export interface Grid {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly Terrain[];
}

export const CELL_SIZE = 32;
export const GAME_SECONDS = 45;

export const LEVEL_ROWS: readonly string[] = [
  "###############",
  "#S.....#......#",
  "#.####.#.####.#",
  "#.#....mmm...m#",
  "#.#.####.####.#",
  "#.....#...m...#",
  "#.###.#.#####.#",
  "#.#...#.......#",
  "#...#...mm.##.#",
  "###############",
];

export interface ParsedLevel {
  readonly grid: Grid;
  readonly start: Cell;
}

export function parseLevel(rows: readonly string[]): ParsedLevel {
  const first = rows[0];
  if (first === undefined || first.length === 0) {
    throw new RangeError("Level must have at least one row");
  }
  const cols = first.length;
  const cells: Terrain[] = [];
  let start: Cell | null = null;

  rows.forEach((line, row) => {
    if (line.length !== cols) {
      throw new RangeError(`Row ${row} has length ${line.length}, expected ${cols}`);
    }
    for (let col = 0; col < cols; col++) {
      const ch = line.charAt(col);
      if (ch === "#") cells.push("wall");
      else if (ch === "m") cells.push("mud");
      else {
        cells.push("floor");
        if (ch === "S") start = { col, row };
      }
    }
  });

  if (start === null) throw new RangeError("Level has no start cell 'S'");
  return { grid: { cols, rows: rows.length, cells }, start };
}

export function terrainAt(grid: Grid, cell: Cell): Terrain {
  if (cell.col < 0 || cell.row < 0 || cell.col >= grid.cols || cell.row >= grid.rows) {
    return "wall";
  }
  return grid.cells[cell.row * grid.cols + cell.col] ?? "wall";
}

/** Ground speed in px/s. Crawl is steady; trot is fast on floor but bogs down in mud. */
export function speedFor(gait: Gait, terrain: Terrain): number {
  if (terrain === "wall") return 0;
  if (gait === "crawl") return terrain === "mud" ? 40 : 48;
  return terrain === "mud" ? 20 : 96;
}

export function cellCenter(cell: Cell): { x: number; y: number } {
  return { x: (cell.col + 0.5) * CELL_SIZE, y: (cell.row + 0.5) * CELL_SIZE };
}

export function pointToCell(x: number, y: number): Cell {
  return { col: Math.floor(x / CELL_SIZE), row: Math.floor(y / CELL_SIZE) };
}

export function sameCell(a: Cell, b: Cell): boolean {
  return a.col === b.col && a.row === b.row;
}

const NEIGHBOURS: readonly Cell[] = [
  { col: 1, row: 0 },
  { col: -1, row: 0 },
  { col: 0, row: 1 },
  { col: 0, row: -1 },
];

/**
 * Admissible heuristic for A* pathfinding.
 * Manhattan distance multiplied by the minimum time cost to traverse any cell for this gait.
 * Because 4-connected grid movement requires at least manhattan steps, and floor is the fastest
 * possible terrain, this never overestimates the actual cost to the goal (admissible & monotonic).
 */
export function aStarHeuristic(from: Cell, to: Cell, gait: Gait): number {
  const manhattan = Math.abs(to.col - from.col) + Math.abs(to.row - from.row);
  const maxSpeed = speedFor(gait, "floor");
  return (manhattan * CELL_SIZE) / maxSpeed;
}

/**
 * A* Pathfinding algorithm on the 4-connected grid.
 * Optimizes for minimum total traversal time based on gait-dependent terrain speeds.
 * Returns the array of waypoints excluding start and including goal, or null if unreachable.
 */
export function findPath(grid: Grid, from: Cell, to: Cell, gait: Gait): Cell[] | null {
  if (terrainAt(grid, to) === "wall" || terrainAt(grid, from) === "wall") return null;
  if (sameCell(from, to)) return [];

  const key = (cell: Cell): number => cell.row * grid.cols + cell.col;
  const fromKey = key(from);
  const toKey = key(to);

  // gScore: cheapest known cost from start to node
  const gScore = new Map<number, number>([[fromKey, 0]]);
  // fScore: gScore + heuristic
  const fScore = new Map<number, number>([[fromKey, aStarHeuristic(from, to, gait)]]);
  const cameFrom = new Map<number, Cell>();

  // Open set priority queue
  const openSet: { cell: Cell; f: number }[] = [
    { cell: from, f: aStarHeuristic(from, to, gait) },
  ];
  const closedSet = new Set<number>();

  while (openSet.length > 0) {
    // Extract node with lowest fScore
    let bestIdx = 0;
    for (let i = 1; i < openSet.length; i++) {
      const candidate = openSet[i];
      const best = openSet[bestIdx];
      if (candidate && best && candidate.f < best.f) {
        bestIdx = i;
      }
    }
    const current = openSet.splice(bestIdx, 1)[0];
    if (!current) break;

    const currentKey = key(current.cell);
    if (sameCell(current.cell, to)) {
      // Reconstruct path
      const path: Cell[] = [];
      let cursor: Cell | undefined = to;
      while (cursor && !sameCell(cursor, from)) {
        path.push(cursor);
        cursor = cameFrom.get(key(cursor));
      }
      return path.reverse();
    }

    closedSet.add(currentKey);
    const currentG = gScore.get(currentKey) ?? Infinity;

    for (const step of NEIGHBOURS) {
      const neighbor: Cell = {
        col: current.cell.col + step.col,
        row: current.cell.row + step.row,
      };
      const neighborKey = key(neighbor);

      if (closedSet.has(neighborKey)) continue;

      const terrain = terrainAt(grid, neighbor);
      if (terrain === "wall") continue;

      const speed = speedFor(gait, terrain);
      if (speed <= 0) continue;

      const stepCost = CELL_SIZE / speed;
      const tentativeG = currentG + stepCost;

      const existingG = gScore.get(neighborKey) ?? Infinity;
      if (tentativeG < existingG) {
        cameFrom.set(neighborKey, current.cell);
        gScore.set(neighborKey, tentativeG);
        const f = tentativeG + aStarHeuristic(neighbor, to, gait);
        fScore.set(neighborKey, f);

        const openItem = openSet.find((item) => sameCell(item.cell, neighbor));
        if (openItem) {
          openItem.f = f;
        } else {
          openSet.push({ cell: neighbor, f });
        }
      }
    }
  }

  return null;
}

export interface RobotState {
  readonly x: number;
  readonly y: number;
  readonly heading: number;
  readonly path: readonly Cell[];
  /** Total distance walked, used to animate the gait phases and leg cycloids. */
  readonly travelled: number;
}

export function createRobot(start: Cell): RobotState {
  const center = cellCenter(start);
  return { x: center.x, y: center.y, heading: 0, path: [], travelled: 0 };
}

export interface AdvanceResult {
  readonly robot: RobotState;
  /** True when the final waypoint was reached during this step. */
  readonly arrived: boolean;
}

const MAX_DT = 0.05;

export function advanceRobot(
  robot: RobotState,
  grid: Grid,
  gait: Gait,
  dtSeconds: number,
): AdvanceResult {
  if (robot.path.length === 0) return { robot, arrived: false };

  let { x, y, heading, travelled } = robot;
  let remaining = robot.path;
  let budgetTime = Math.min(Math.max(dtSeconds, 0), MAX_DT);

  while (remaining.length > 0 && budgetTime > 1e-9) {
    const waypoint = remaining[0];
    if (!waypoint) break;
    const goal = cellCenter(waypoint);
    const speed = speedFor(gait, terrainAt(grid, pointToCell(x, y)));
    if (speed <= 0) break;

    const dx = goal.x - x;
    const dy = goal.y - y;
    const distance = Math.hypot(dx, dy);
    const reach = speed * budgetTime;

    if (distance <= reach) {
      x = goal.x;
      y = goal.y;
      travelled += distance;
      budgetTime -= distance / speed;
      if (distance > 1e-9) heading = Math.atan2(dy, dx);
      remaining = remaining.slice(1);
    } else {
      x += (dx / distance) * reach;
      y += (dy / distance) * reach;
      travelled += reach;
      heading = Math.atan2(dy, dx);
      budgetTime = 0;
    }
  }

  return {
    robot: { x, y, heading, path: remaining, travelled },
    arrived: robot.path.length > 0 && remaining.length === 0,
  };
}

/** Picks a random open (non-wall, non-mud) cell, avoiding `exclude`. `random` returns [0, 1). */
export function pickStarCell(grid: Grid, random: () => number, exclude: Cell): Cell | null {
  const candidates: Cell[] = [];
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const cell: Cell = { col, row };
      if (terrainAt(grid, cell) === "floor" && !sameCell(cell, exclude)) {
        candidates.push(cell);
      }
    }
  }
  if (candidates.length === 0) return null;
  const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length));
  return candidates[index] ?? null;
}

export function moveCursor(grid: Grid, cursor: Cell, dCol: number, dRow: number): Cell {
  return {
    col: Math.min(grid.cols - 1, Math.max(0, cursor.col + dCol)),
    row: Math.min(grid.rows - 1, Math.max(0, cursor.row + dRow)),
  };
}
