import { useEffect, useId, useRef, useState } from "react";

import {
  LEG_ORDER,
  TROT_OFFSETS,
  cycloidFootSample,
  solveTwoLinkIK,
  type LegId,
  type Vec2,
} from "./kinematics";
import {
  DEFAULT_WALKER_PARAMS,
  clampToViewport,
  stepWalker,
  walkerIsIdle,
  type Viewport,
  type WalkerParams,
  type WalkerState,
} from "./walker";

/**
 * Decorative desktop mascot: an interactive top-down quadruped that tracks
 * and follows the pointer. It is an educational aesthetic illustration, not a
 * physical robot model.
 */

const BOX = 120; // SVG and container dimensions in CSS px
const HALF = BOX / 2; // 60px half-extent
const MASCOT_MARGIN = HALF; // 60px margin ensures full 120px box stays within viewport

const BODY_LENGTH = 44;
const BODY_WIDTH = 26;
const UPPER = 12;
const LOWER = 14;
const HIP_X = 15;
const HIP_Y = 10;
const FOOT_SIDE = 18; // Lateral distance from hip to resting foot
const STRIDE = 22;
const LIFT = 6;

interface LegGeometry {
  readonly id: LegId;
  readonly hip: Vec2;
  readonly side: 1 | -1; // +1 = right (+y), -1 = left (-y)
  readonly bend: 1 | -1;
}

function makeLeg(id: LegId): LegGeometry {
  const front = id === "FL" || id === "FR";
  const left = id === "FL" || id === "BL";
  return {
    id,
    hip: { x: front ? HIP_X : -HIP_X, y: left ? -HIP_Y : HIP_Y },
    side: left ? -1 : 1,
    bend: ((left ? 1 : -1) * (front ? 1 : -1)) as 1 | -1,
  };
}

const LEGS: readonly LegGeometry[] = LEG_ORDER.map(makeLeg);

interface PoseElements {
  readonly body: SVGGElement;
  readonly head: SVGGElement;
  readonly legs: readonly SVGPathElement[];
  readonly shadows: readonly SVGCircleElement[];
  readonly feet: readonly SVGCircleElement[];
}

function applyPose(
  elements: PoseElements,
  state: WalkerState,
  params: WalkerParams,
): void {
  elements.body.setAttribute(
    "transform",
    `rotate(${((state.heading * 180) / Math.PI).toFixed(2)})`,
  );
  elements.head.setAttribute(
    "transform",
    `rotate(${((state.headAngle * 180) / Math.PI).toFixed(2)} ${BODY_LENGTH / 2 - 4} 0)`,
  );

  LEGS.forEach((leg, index) => {
    const sample = cycloidFootSample(
      state.gaitPhase + TROT_OFFSETS[leg.id],
      params.duty,
      STRIDE,
      LIFT,
    );

    // Lateral and forward foot target in hip-local coordinates
    const target: Vec2 = {
      x: leg.hip.x + sample.forward,
      y: leg.hip.y + leg.side * FOOT_SIDE,
    };
    const solution = solveTwoLinkIK(leg.hip, target, UPPER, LOWER, leg.bend);

    const legPath = elements.legs[index];
    const footShadow = elements.shadows[index];
    const footPad = elements.feet[index];
    if (!legPath || !footPad || !footShadow) return;

    // Draw leg segments
    legPath.setAttribute(
      "d",
      `M${leg.hip.x} ${leg.hip.y} L${solution.knee.x.toFixed(2)} ${solution.knee.y.toFixed(2)} L${solution.foot.x.toFixed(2)} ${solution.foot.y.toFixed(2)}`,
    );

    // Ground shadow remains at ground plane
    footShadow.setAttribute("cx", solution.foot.x.toFixed(2));
    footShadow.setAttribute("cy", (solution.foot.y + 1).toFixed(2));
    footShadow.setAttribute("r", (2.5 + (sample.lift > 0 ? 0.5 : 0)).toFixed(2));
    footShadow.setAttribute("opacity", (sample.lift > 0 ? 0.3 : 0.6).toFixed(2));

    // Foot pad lifts visually (offset upward perpendicular to body heading + larger radius)
    const liftOffset = sample.lift * 0.7;
    footPad.setAttribute("cx", solution.foot.x.toFixed(2));
    footPad.setAttribute("cy", (solution.foot.y - liftOffset).toFixed(2));
    footPad.setAttribute("r", (3 + sample.lift * 0.35).toFixed(2));
  });
}

function readMotionAllowed(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !window.matchMedia("(pointer: coarse)").matches
  );
}

function useMotionAllowed(): boolean {
  const [allowed, setAllowed] = useState<boolean>(readMotionAllowed);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = (): void => setAllowed(!reduce.matches && !coarse.matches);
    reduce.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => {
      reduce.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, []);

  return allowed;
}

export interface QuadrupedBotProps {
  /** Space to keep clear at the bottom of the screen (the taskbar height plus a gap). */
  readonly bottomInset?: number;
  readonly params?: WalkerParams;
}

export function QuadrupedBot({
  bottomInset = 40,
  params = DEFAULT_WALKER_PARAMS,
}: QuadrupedBotProps) {
  const motionAllowed = useMotionAllowed();
  const instanceId = useId().replace(/:/g, "_");

  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const legRefs = useRef<(SVGPathElement | null)[]>([]);
  const shadowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const footRefs = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const body = bodyRef.current;
    const head = headRef.current;
    const legs = legRefs.current.filter((el): el is SVGPathElement => el !== null);
    const shadows = shadowRefs.current.filter((el): el is SVGCircleElement => el !== null);
    const feet = footRefs.current.filter((el): el is SVGCircleElement => el !== null);
    if (!root || !body || !head || legs.length !== 4 || shadows.length !== 4 || feet.length !== 4) {
      return;
    }

    const elements: PoseElements = { body, head, legs, shadows, feet };
    let viewport: Viewport = { width: window.innerWidth, height: window.innerHeight };

    // Initial state: positioned in the bottom-right of the desktop
    let state: WalkerState = clampToViewport(
      {
        x: viewport.width - 140,
        y: viewport.height - bottomInset - 100,
        heading: -Math.PI / 2,
        headAngle: 0,
        gaitPhase: 0.45,
        speed: 0,
      },
      viewport,
      bottomInset,
      MASCOT_MARGIN,
    );
    let target: Vec2 = { x: state.x, y: state.y - 120 };

    const place = (): void => {
      root.style.transform = `translate3d(${(state.x - HALF).toFixed(1)}px, ${(state.y - HALF).toFixed(1)}px, 0)`;
      applyPose(elements, state, params);
    };

    place();

    // If reduced-motion or coarse pointer is active, render static mascot only
    if (!motionAllowed) return;

    let frame: number | null = null;
    let lastTime = 0;

    const tick = (now: number): void => {
      frame = null;
      const dt = lastTime === 0 ? 1 / 60 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      state = clampToViewport(
        stepWalker(state, target, dt, params),
        viewport,
        bottomInset,
        MASCOT_MARGIN,
      );
      place();

      // Stop rAF loop when walker settles and is completely idle
      if (walkerIsIdle(state, target, params)) {
        lastTime = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const wake = (): void => {
      if (frame === null && !document.hidden) {
        lastTime = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: MouseEvent | PointerEvent): void => {
      if ("pointerType" in event && event.pointerType === "touch") return;
      target = { x: event.clientX, y: event.clientY };
      wake();
    };

    let resizeTimer: number | undefined;
    const onResize = (): void => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        viewport = { width: window.innerWidth, height: window.innerHeight };
        state = clampToViewport(state, viewport, bottomInset, MASCOT_MARGIN);
        place();
      }, 150);
    };

    const onVisibility = (): void => {
      if (document.hidden && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
        lastTime = 0;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(resizeTimer);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [motionAllowed, bottomInset, params]);

  const bodyGradId = `qb-body-${instanceId}`;
  const headGradId = `qb-head-${instanceId}`;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: BOX,
        height: BOX,
        pointerEvents: "none",
        zIndex: 0,
        willChange: motionAllowed ? "transform" : undefined,
      }}
    >
      <svg
        viewBox={`${-HALF} ${-HALF} ${BOX} ${BOX}`}
        width={BOX}
        height={BOX}
        focusable="false"
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fb0f5" />
            <stop offset="0.5" stopColor="#3a78dc" />
            <stop offset="1" stopColor="#1f4fb0" />
          </linearGradient>
          <linearGradient id={headGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bcd7fb" />
            <stop offset="1" stopColor="#4f8de6" />
          </linearGradient>
        </defs>

        <g ref={bodyRef}>
          {/* Ground Foot Shadows */}
          {LEGS.map((leg, index) => (
            <circle
              key={`${leg.id}-shadow`}
              ref={(el) => {
                shadowRefs.current[index] = el;
              }}
              r="2.5"
              fill="#000000"
              opacity="0.5"
            />
          ))}

          {/* Leg Paths */}
          {LEGS.map((leg, index) => (
            <path
              key={leg.id}
              ref={(el) => {
                legRefs.current[index] = el;
              }}
              fill="none"
              stroke="#173a82"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Articulated Foot Pads */}
          {LEGS.map((leg, index) => (
            <circle
              key={`${leg.id}-foot`}
              ref={(el) => {
                footRefs.current[index] = el;
              }}
              r="3"
              fill="#0f2a63"
            />
          ))}

          {/* Robot Chassis */}
          <rect
            x={-BODY_LENGTH / 2}
            y={-BODY_WIDTH / 2}
            width={BODY_LENGTH}
            height={BODY_WIDTH}
            rx="9"
            fill={`url(#${bodyGradId})`}
            stroke="#173a82"
            strokeWidth="2"
          />

          {/* Articulated Head and Sensors */}
          <g ref={headRef}>
            <rect
              x={BODY_LENGTH / 2 - 8}
              y={-8}
              width="16"
              height="16"
              rx="5"
              fill={`url(#${headGradId})`}
              stroke="#173a82"
              strokeWidth="2"
            />
            <circle cx={BODY_LENGTH / 2 + 4} cy="-3.5" r="2" fill="#ffffff" />
            <circle cx={BODY_LENGTH / 2 + 4} cy="3.5" r="2" fill="#ffffff" />
          </g>
        </g>
      </svg>
    </div>
  );
}
