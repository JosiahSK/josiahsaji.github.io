import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";

import { WindowContext } from "../../os/Window";
import { resetTestStore } from "../testUtils";
import { getAppsForPersona, launchApp } from "../appRegistry";
import { RobotGameApp } from "./RobotGameApp";
import { RobotGameContainer } from "./RobotGameContainer";
import { QuadrupedBot } from "./quadruped/QuadrupedBot";

describe("RobotGameApp & Mascot Integration & Accessibility", () => {
  beforeEach(() => {
    resetTestStore();
  });

  it("is registered for personal persona and not company persona", () => {
    const personalApps = getAppsForPersona("personal");
    const companyApps = getAppsForPersona("company");

    expect(personalApps.some((a) => a.id === "game")).toBe(true);
    expect(companyApps.some((a) => a.id === "game")).toBe(false);

    // Launch in personal succeeds
    const winId = launchApp("game", "personal");
    expect(winId).not.toBeNull();

    // Launch in company fails
    const compWinId = launchApp("game", "company");
    expect(compWinId).toBeNull();
  });

  it("enforces singleton behavior when launched multiple times", () => {
    const win1 = launchApp("game", "personal");
    const win2 = launchApp("game", "personal");
    expect(win1).toBe(win2);
  });

  it("renders RobotGameApp with accessible controls, telemetry table, and notice banner", () => {
    const markup = renderToStaticMarkup(
      createElement(
        WindowContext.Provider,
        {
          value: {
            windowId: "test-game-win",
            isFocused: true,
            isMinimized: false,
          },
        },
        createElement(RobotGameApp),
      ),
    );

    // Toolbar controls
    expect(markup).toContain('name="sim-gait"');
    expect(markup).toContain("Crawl (Wave)");
    expect(markup).toContain("Trot (Diagonal)");
    expect(markup).toContain("Show Support Polygon");
    expect(markup).toContain("Reset");

    // Canvas with accessibility attributes
    expect(markup).toContain("<canvas");
    expect(markup).toContain('tabindex="0"');
    expect(markup).toContain('aria-label="2D Quadruped Navigation simulation canvas');
    expect(markup).toContain('aria-describedby="sim-instructions-text"');

    // Telemetry and 12-DOF table
    expect(markup).toContain("12-DOF Joint Angles (Illustrative 2D Simulation)");
    expect(markup).toContain("FL");
    expect(markup).toContain("FR");
    expect(markup).toContain("BL");
    expect(markup).toContain("BR");
    expect(markup).toContain("Robot Status &amp; Balance");

    // Educational notice
    expect(markup).toContain("Technical Note:</strong> Educational 2D simulation");
    expect(markup).toContain("not a live ROS 2 / Nav2 controller");
  });

  it("renders QuadrupedBot mascot with aria-hidden, pointer-events: none, and unique gradient IDs", () => {
    const markup = renderToStaticMarkup(
      createElement(QuadrupedBot, { bottomInset: 40 }),
    );

    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain("pointer-events:none");
    expect(markup).toContain("<svg");
    expect(markup).toContain("linearGradient");
    expect(markup).toContain("qb-body-");
    expect(markup).toContain("qb-head-");
  });

  it("renders RobotGameContainer with fallback without crashing", () => {
    const markup = renderToStaticMarkup(createElement(RobotGameContainer));
    expect(markup).toBeDefined();
  });
});
