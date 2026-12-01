(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Centralized game states used across the engine state machine.
   */
  AIRobotLab.GAME_STATES = Object.freeze({
    MENU: "MAIN_MENU",
    HOW_TO_PLAY: "HOW_TO_PLAY",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
  });

  /**
   * All 5 planned laboratory levels.
   */
  AIRobotLab.LEVELS = Object.freeze([
    {
      id: 1,
      code: "SECTOR 01",
      name: "Calibration Bay",
      difficulty: "EASY",
      description: "Initialize servo actuators and complete basic pathfinding.",
      accent: "#38bdf8",
      unlocked: true,
    },
    {
      id: 2,
      code: "SECTOR 02",
      name: "Laser Grid",
      difficulty: "NORMAL",
      description: "Synchronize movement timing with automated security beams.",
      accent: "#22d3ee",
      unlocked: true,
    },
    {
      id: 3,
      code: "SECTOR 03",
      name: "Logic Core",
      difficulty: "HARD",
      description: "Route energy nodes across dual-gate laboratory chambers.",
      accent: "#a855f7",
      unlocked: true,
    },
    {
      id: 4,
      code: "SECTOR 04",
      name: "Neural Conduit",
      difficulty: "ADVANCED",
      description: "Navigate shifting energy conduits and synchronized relay gates.",
      accent: "#fbbf24",
      unlocked: true,
    },
    {
      id: 5,
      code: "SECTOR 05",
      name: "AI Override",
      difficulty: "EXPERT",
      description: "Stabilize the central neural core under high-alert protocols.",
      accent: "#f472b6",
      unlocked: true,
    },
  ]);

  /**
   * Shared logical canvas configuration (preserves Phase 1 & Phase 2 constants).
   */
  AIRobotLab.CONFIG = Object.freeze({
    TITLE: "AI ROBOT LAB",
    UNIT_CODE: "G0396 // NEURAL ROBOTICS FACILITY",
    SUBTITLE: "Canvas Rendering System Initialized",
    LOGICAL_WIDTH: 1280,
    LOGICAL_HEIGHT: 720,
    GRID_SIZE: 40,
    MAX_DELTA_SECONDS: 0.1,
    COLORS: {
      background: "#070d1a",
      backgroundCenter: "#0f1e3a",
      gridMinor: "rgba(56, 189, 248, 0.055)",
      gridMajor: "rgba(56, 189, 248, 0.14)",
      frameBorder: "rgba(56, 189, 248, 0.35)",
      accent: "#38bdf8",
      accentBright: "#67e8f9",
      accentSecondary: "#818cf8",
      accentSuccess: "#34d399",
      accentWarning: "#fbbf24",
      panelBg: "rgba(10, 20, 38, 0.78)",
      panelBorder: "rgba(56, 189, 248, 0.36)",
      textPrimary: "#f8fafc",
      textSecondary: "#94a3b8",
    },
  });
})();
