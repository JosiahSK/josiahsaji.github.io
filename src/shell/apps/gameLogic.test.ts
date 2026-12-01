import { describe, expect, it } from "vitest";

import {
  CELL_SIZE,
  LEVEL_ROWS,
  aStarHeuristic,
  advanceRobot,
  cellCenter,
  createRobot,
  findPath,
  moveCursor,
  parseLevel,
  pickStarCell,
  pointToCell,
  sameCell,
  speedFor,
  terrainAt,
  type Cell,
  type Gait,
  type Grid,
  type RobotState,
} from "./gameLogic";

const { grid, start } = parseLevel(LEVEL_ROWS);

/**
 * Reference Dijkstra (Uniform-Cost Search) implementation used strictly for
 * mathematical verification of A* optimality.
 */
function dijkstraReference(grid: Grid, from: Cell, to: Cell, gait: Gait): { path: Cell[] | null; cost: number } {
  if (terrainAt(grid, to) === "wall" || terrainAt(grid, from) === "wall") return { path: null, cost: Infinity };
  if (sameCell(from, to)) return { path: [], cost: 0 };

  const key = (c: Cell) => c.row * grid.cols + c.col;
  const dist = new Map<number, number>([[key(from), 0]]);
  const prev = new Map<number, Cell>();
  const unvisited: { cell: Cell; cost: number }[] = [{ cell: from, cost: 0 }];

  const NEIGHBOURS = [
    { col: 1, row: 0 },
    { col: -1, row: 0 },
    { col: 0, row: 1 },
    { col: 0, row: -1 },
  ];

  while (unvisited.length > 0) {
    unvisited.sort((a, b) => a.cost - b.cost);
    const curr = unvisited.shift();
    if (!curr) break;

    if (sameCell(curr.cell, to)) {
      const path: Cell[] = [];
      let cursor: Cell | undefined = to;
      while (cursor && !sameCell(cursor, from)) {
        path.push(cursor);
        cursor = prev.get(key(cursor));
      }
      return { path: path.reverse(), cost: curr.cost };
    }

    const currCost = dist.get(key(curr.cell)) ?? Infinity;
    if (curr.cost > currCost) continue;

    for (const step of NEIGHBOURS) {
      const next: Cell = { col: curr.cell.col + step.col, row: curr.cell.row + step.row };
      const terrain = terrainAt(grid, next);
      if (terrain === "wall") continue;
      const speed = speedFor(gait, terrain);
      if (speed <= 0) continue;
      const stepCost = CELL_SIZE / speed;
      const alt = currCost + stepCost;
      if (alt < (dist.get(key(next)) ?? Infinity)) {
        dist.set(key(next), alt);
        prev.set(key(next), curr.cell);
        unvisited.push({ cell: next, cost: alt });
      }
    }
  }

  return { path: null, cost: Infinity };
}

function calculatePathCost(grid: Grid, path: Cell[], gait: Gait): number {
  return path.reduce((sum, cell) => sum + CELL_SIZE / speedFor(gait, terrainAt(grid, cell)), 0);
}

describe("parseLevel", () => {
  it("parses the built-in level", () => {
    expect(grid.cols).toBe(15);
    expect(grid.rows).toBe(10);
    expect(start).toEqual({ col: 1, row: 1 });
    expect(terrainAt(grid, start)).toBe("floor");
  });

  it("treats out-of-bounds as wall", () => {
    expect(terrainAt(grid, { col: -1, row: 0 })).toBe("wall");
    expect(terrainAt(grid, { col: 99, row: 99 })).toBe("wall");
  });

  it("rejects ragged rows and a missing start", () => {
    expect(() => parseLevel(["###", "#S"])).toThrow(RangeError);
    expect(() => parseLevel(["###", "#.#"])).toThrow(RangeError);
    expect(() => parseLevel([])).toThrow(RangeError);
  });
});

describe("level validity", () => {
  it("every walkable cell is reachable from the start", () => {
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const cell: Cell = { col, row };
        if (terrainAt(grid, cell) === "wall") continue;
        expect(findPath(grid, start, cell, "crawl")).not.toBeNull();
      }
    }
  });
});

describe("aStarHeuristic: Admissibility and Consistency Proofs", () => {
  it("returns zero when start and goal are the same cell", () => {
    expect(aStarHeuristic(start, start, "crawl")).toBe(0);
    expect(aStarHeuristic(start, start, "trot")).toBe(0);
  });

  it("is strictly admissible: never exceeds actual traversal cost to any goal", () => {
    const goals: Cell[] = [
      { col: 13, row: 7 },
      { col: 8, row: 5 },
      { col: 2, row: 8 },
      { col: 12, row: 1 },
    ];

    for (const goal of goals) {
      for (const gait of ["crawl", "trot"] as const) {
        const h = aStarHeuristic(start, goal, gait);
        const ref = dijkstraReference(grid, start, goal, gait);
        expect(h).toBeLessThanOrEqual(ref.cost + 1e-9);
      }
    }
  });

  it("is monotonic (consistent): h(u) <= c(u, v) + h(v) for all walkable neighbors", () => {
    const goal: Cell = { col: 13, row: 7 };
    const STEPS = [
      { col: 1, row: 0 },
      { col: -1, row: 0 },
      { col: 0, row: 1 },
      { col: 0, row: -1 },
    ];

    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const u = { col: c, row: r };
        if (terrainAt(grid, u) === "wall") continue;

        for (const step of STEPS) {
          const v = { col: c + step.col, row: r + step.row };
          const terrainV = terrainAt(grid, v);
          if (terrainV === "wall") continue;

          for (const gait of ["crawl", "trot"] as const) {
            const hu = aStarHeuristic(u, goal, gait);
            const hv = aStarHeuristic(v, goal, gait);
            const edgeCost = CELL_SIZE / speedFor(gait, terrainV);
            // Triangle inequality: h(u) - h(v) <= c(u, v)
            expect(hu - hv).toBeLessThanOrEqual(edgeCost + 1e-9);
          }
        }
      }
    }
  });
});

describe("findPath: A* vs Reference Dijkstra Optimality on Multiple Maps", () => {
  it("A* produces identical optimal traversal cost to reference Dijkstra on built-in map", () => {
    const testGoals: Cell[] = [
      { col: 13, row: 1 },
      { col: 13, row: 7 },
      { col: 3, row: 8 },
      { col: 7, row: 3 },
      { col: 10, row: 8 },
    ];

    for (const goal of testGoals) {
      for (const gait of ["crawl", "trot"] as const) {
        const aStarPath = findPath(grid, start, goal, gait);
        expect(aStarPath).not.toBeNull();
        const aStarCost = calculatePathCost(grid, aStarPath!, gait);
        const dijkstraRes = dijkstraReference(grid, start, goal, gait);

        expect(aStarCost).toBeCloseTo(dijkstraRes.cost, 6);
      }
    }
  });

  it("A* matches Dijkstra on complex map with mud shortcuts vs floor detours", () => {
    const complexLevel = parseLevel([
      "#########",
      "#S..mm.G#",
      "#.####.##",
      "#......m#",
      "#########",
    ]);
    const goal: Cell = { col: 7, row: 1 };

    // For trot, detour should be optimal
    const trotAStar = findPath(complexLevel.grid, complexLevel.start, goal, "trot");
    const trotRef = dijkstraReference(complexLevel.grid, complexLevel.start, goal, "trot");
    expect(trotAStar).not.toBeNull();
    expect(calculatePathCost(complexLevel.grid, trotAStar!, "trot")).toBeCloseTo(trotRef.cost, 6);

    // For crawl, mud crossing should be optimal
    const crawlAStar = findPath(complexLevel.grid, complexLevel.start, goal, "crawl");
    const crawlRef = dijkstraReference(complexLevel.grid, complexLevel.start, goal, "crawl");
    expect(crawlAStar).not.toBeNull();
    expect(calculatePathCost(complexLevel.grid, crawlAStar!, "crawl")).toBeCloseTo(crawlRef.cost, 6);
  });

  it("returns an empty path to the current cell and null for walls", () => {
    expect(findPath(grid, start, start, "trot")).toEqual([]);
    expect(findPath(grid, start, { col: 0, row: 0 }, "trot")).toBeNull();
  });

  it("returns null for unreachable walled-off destinations", () => {
    const walled = parseLevel([
      "#####",
      "#S#.#",
      "#####",
    ]);
    const unreachableGoal: Cell = { col: 3, row: 1 };
    expect(findPath(walled.grid, walled.start, unreachableGoal, "crawl")).toBeNull();
    expect(findPath(walled.grid, walled.start, unreachableGoal, "trot")).toBeNull();
  });

  it("returns a connected path ending at the goal that never enters a wall", () => {
    const goal: Cell = { col: 13, row: 7 };
    const path = findPath(grid, start, goal, "trot");
    expect(path).not.toBeNull();
    const cells = path ?? [];
    expect(sameCell(cells[cells.length - 1] ?? start, goal)).toBe(true);
    let previous: Cell = start;
    for (const cell of cells) {
      expect(terrainAt(grid, cell)).not.toBe("wall");
      expect(Math.abs(cell.col - previous.col) + Math.abs(cell.row - previous.row)).toBe(1);
      previous = cell;
    }
  });

  it("trot avoids mud that crawl is willing to cross", () => {
    const open = parseLevel(["######", "#SmG.#", "#....#", "######"]);
    const goal: Cell = { col: 3, row: 1 };
    const crawlPath = findPath(open.grid, open.start, goal, "crawl") ?? [];
    const trotPath = findPath(open.grid, open.start, goal, "trot") ?? [];
    const mudCount = (p: Cell[]): number =>
      p.filter((c) => terrainAt(open.grid, c) === "mud").length;
    expect(crawlPath.length).toBeGreaterThan(0);
    expect(mudCount(crawlPath)).toBeGreaterThan(0);
    expect(mudCount(trotPath)).toBe(0);
  });
});

describe("speedFor", () => {
  it("trot is faster than crawl on floor but slower in mud", () => {
    expect(speedFor("trot", "floor")).toBeGreaterThan(speedFor("crawl", "floor"));
    expect(speedFor("trot", "mud")).toBeLessThan(speedFor("crawl", "mud"));
    expect(speedFor("trot", "wall")).toBe(0);
  });
});

describe("advanceRobot", () => {
  it("does nothing without a path", () => {
    const robot = createRobot(start);
    const result = advanceRobot(robot, grid, "trot", 0.016);
    expect(result.robot).toBe(robot);
    expect(result.arrived).toBe(false);
  });

  it("moves along the path and reports arrival exactly once", () => {
    const goal: Cell = { col: 3, row: 1 };
    const path = findPath(grid, start, goal, "trot") ?? [];
    let robot: RobotState = { ...createRobot(start), path };
    let arrivals = 0;
    for (let i = 0; i < 600; i++) {
      const result = advanceRobot(robot, grid, "trot", 1 / 60);
      robot = result.robot;
      if (result.arrived) arrivals++;
    }
    const center = cellCenter(goal);
    expect(robot.x).toBeCloseTo(center.x, 6);
    expect(robot.y).toBeCloseTo(center.y, 6);
    expect(arrivals).toBe(1);
    expect(robot.path).toHaveLength(0);
  });

  it("travels at no more than the gait speed", () => {
    const path = findPath(grid, start, { col: 5, row: 1 }, "crawl") ?? [];
    const robot = { ...createRobot(start), path };
    const { robot: next } = advanceRobot(robot, grid, "crawl", 0.05);
    expect(next.travelled).toBeLessThanOrEqual(speedFor("crawl", "floor") * 0.05 + 1e-9);
  });

  it("clamps very large and negative time steps safely", () => {
    const path = findPath(grid, start, { col: 6, row: 1 }, "trot") ?? [];
    const robot = { ...createRobot(start), path };
    const { robot: largeDtResult } = advanceRobot(robot, grid, "trot", 100);
    expect(largeDtResult.travelled).toBeLessThan(CELL_SIZE * 1.1);

    const { robot: negDtResult } = advanceRobot(robot, grid, "trot", -5);
    expect(negDtResult.travelled).toBe(0);
  });
});

describe("pickStarCell", () => {
  it("only returns open floor cells other than the excluded one", () => {
    for (let i = 0; i < 50; i++) {
      const cell = pickStarCell(grid, () => i / 50, start);
      expect(cell).not.toBeNull();
      if (cell) {
        expect(terrainAt(grid, cell)).toBe("floor");
        expect(sameCell(cell, start)).toBe(false);
      }
    }
  });

  it("is deterministic for a given random source and tolerates random()==1-eps", () => {
    const a = pickStarCell(grid, () => 0.5, start);
    const b = pickStarCell(grid, () => 0.5, start);
    expect(a).toEqual(b);
    expect(pickStarCell(grid, () => 0.999999999, start)).not.toBeNull();
  });

  it("returns null when no cell is available", () => {
    const tiny = parseLevel(["###", "#S#", "###"]);
    expect(pickStarCell(tiny.grid, () => 0, tiny.start)).toBeNull();
  });
});

describe("cursor and coordinates", () => {
  it("clamps the cursor to the grid", () => {
    expect(moveCursor(grid, { col: 0, row: 0 }, -1, -1)).toEqual({ col: 0, row: 0 });
    expect(moveCursor(grid, { col: 14, row: 9 }, 1, 1)).toEqual({ col: 14, row: 9 });
    expect(moveCursor(grid, { col: 3, row: 3 }, 1, 0)).toEqual({ col: 4, row: 3 });
  });

  it("round-trips cell centres", () => {
    const cell: Cell = { col: 4, row: 6 };
    const c = cellCenter(cell);
    expect(pointToCell(c.x, c.y)).toEqual(cell);
  });
});
