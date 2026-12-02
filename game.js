(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});
  const CONFIG = AIRobotLab.CONFIG;
  const GAME_STATES = AIRobotLab.GAME_STATES;

  const PLAY_BOUNDS = Object.freeze({
    x: 48,
    y: 132,
    width: 1184,
    height: 518,
  });

  /**
   * Application coordinator for G0396 AI Robot Lab.
   * Composes the reusable GameEngine while preserving all Phase 1, 2, and 3 APIs.
   */
  class CanvasRenderer {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {HTMLElement} container
     */
    constructor(canvas, container) {
      this.canvas = canvas;
      this.container = container;

      this.engine = new AIRobotLab.GameEngine({
        canvas,
        container,
        logicalWidth: CONFIG.LOGICAL_WIDTH,
        logicalHeight: CONFIG.LOGICAL_HEIGHT,
        maxDeltaSeconds: CONFIG.MAX_DELTA_SECONDS,
        initialState: GAME_STATES.MENU,
      });

      this.ctx = this.engine.ctx;
      this.logicalWidth = this.engine.logicalWidth;
      this.logicalHeight = this.engine.logicalHeight;
      this.aspectRatio = this.engine.aspectRatio;
      this.input = this.engine.input;
      this.world = this.engine.world;

      this.selectedLevelId = AIRobotLab.LEVELS[0].id;
      this.playBounds = PLAY_BOUNDS;
      this.player = null;
      this.labProps = [];
      this.questionStations = [];
      this.score = 0;
      this.isPaused = false;

      // Modular UI & visual subsystems
      this.soundManager = new AIRobotLab.SoundManager();
      this.questionManager = new AIRobotLab.QuestionManager(
        AIRobotLab.QUESTION_BANK
      );
      this.questionPanel = new AIRobotLab.QuestionPanel({
        questionManager: this.questionManager,
        soundManager: this.soundManager,
        getLevelId: () => this.selectedLevelId,
        getScore: () => this.score,
        onScoreAdd: (points) => {
          this.score += points;
        },
        onResetSession: () => {
          this.score = 0;
          this.questionManager.reset();
        },
      });
      this.labBackground = new AIRobotLab.LabBackground(
        this.logicalWidth,
        this.logicalHeight
      );
      this.menuController = new AIRobotLab.MenuController({
        soundManager: this.soundManager,
        getState: () => this.state,
        getSelectedLevelId: () => this.selectedLevelId,
        onStateChange: (nextState) => this.setState(nextState),
        onSelectLevel: (levelId) => this.selectLevel(levelId),
      });

      this.registerEngineStates();
    }

    get state() {
      return this.engine.getState();
    }

    get isRunning() {
      return this.engine.isRunning;
    }

    get elapsedTime() {
      return this.engine.elapsedTime;
    }

    registerEngineStates() {
      const sharedSceneHandler = {
        enter: () => {
          this.menuController.resetInteractionState();
          this.canvas.style.cursor = "default";
        },
        exit: () => {
          this.menuController.resetInteractionState();
          this.canvas.style.cursor = "default";
        },
        update: (dt) => {
          this.update(dt);
        },
        render: (ctx) => {
          this.render(ctx);
        },
        onPointerMove: (x, y) => {
          const isHovering = this.menuController.handlePointerMove(x, y);
          this.canvas.style.cursor = isHovering ? "pointer" : "default";
        },
        onPointerDown: (x, y) => {
          this.menuController.handlePointerMove(x, y);
          this.menuController.handlePointerDown(x, y);
        },
        onPointerUp: (x, y) => {
          this.menuController.handlePointerUp(x, y);
        },
        onPointerLeave: () => {
          this.menuController.resetInteractionState();
          this.canvas.style.cursor = "default";
        },
        onKeyDown: (key) => this.menuController.handleKeyDown(key),
      };

      for (const stateName of Object.values(GAME_STATES)) {
        if (stateName === GAME_STATES.PLAYING) {
          this.engine.registerState(stateName, {
            ...sharedSceneHandler,
            enter: () => {
              sharedSceneHandler.enter();
              this.initPlayingWorld();
            },
            exit: () => {
              sharedSceneHandler.exit();
              this.clearPlayingWorld();
            },
            onPointerMove: (x, y) => {
              if (this.questionPanel.isOpen) {
                const panelHover = this.questionPanel.handlePointerMove(x, y);
                const hudHover =
                  y < 124 ? this.menuController.handlePointerMove(x, y) : false;
                this.canvas.style.cursor =
                  panelHover || hudHover ? "pointer" : "default";
                return;
              }
              sharedSceneHandler.onPointerMove(x, y);
            },
            onPointerDown: (x, y) => {
              if (this.questionPanel.isOpen) {
                this.questionPanel.handlePointerMove(x, y);
                if (y < 124) {
                  this.menuController.handlePointerMove(x, y);
                  this.menuController.handlePointerDown(x, y);
                } else {
                  this.questionPanel.handlePointerDown(x, y);
                }
                return;
              }
              sharedSceneHandler.onPointerDown(x, y);
            },
            onPointerUp: (x, y) => {
              if (this.questionPanel.isOpen) {
                const handled = this.questionPanel.handlePointerUp(x, y);
                if (!handled && y < 124) {
                  this.menuController.handlePointerUp(x, y);
                }
                return;
              }
              sharedSceneHandler.onPointerUp(x, y);
            },
            onPointerLeave: () => {
              this.questionPanel.resetButtonStates();
              sharedSceneHandler.onPointerLeave();
            },
            onKeyDown: (key, event) => {
              if (key === "Escape") {
                this.isPaused = !this.isPaused;
                return true;
              }
              if (this.questionPanel.isOpen) {
                if (key === "m" || key === "M") {
                  this.soundManager.toggle();
                  return true;
                }
                return this.questionPanel.handleKeyDown(key);
              }

              if (
                (key === "e" || key === "E" || key === " ") &&
                !(event && event.repeat)
              ) {
                const nearby = this.getNearbyStation();
                if (nearby && this.player) {
                  this.player.triggerInteract();
                  this.questionPanel.open(nearby);
                  return true;
                }
              }

              return sharedSceneHandler.onKeyDown(key);
            },
          });
        } else {
          this.engine.registerState(stateName, sharedSceneHandler);
        }
      }
    }

    getNearbyStation() {
      if (!this.player) return null;
      return (
        this.questionStations.find((station) =>
          station.isPlayerNear(this.player)
        ) || null
      );
    }

    initPlayingWorld() {
      this.score = 0;
      this.questionManager.reset();
      this.questionPanel.resetForNewPlaySession();
      this.world.clear();
      this.world.setBounds(
        this.playBounds.x,
        this.playBounds.y,
        this.playBounds.width,
        this.playBounds.height
      );

      const level =
        AIRobotLab.LEVELS.find((lvl) => lvl.id === this.selectedLevelId) ||
        AIRobotLab.LEVELS[0];

      this.player = new AIRobotLab.RobotPlayer({
        x: 612,
        y: 356,
        onInteract: () => this.soundManager.playInteract(),
      });

      this.labProps = [];
      this.questionStations = [
        new AIRobotLab.QuestionStation({
          id: "station-alpha",
          label: "AI TERMINAL A",
          x: 180,
          y: 334,
          width: 68,
          height: 104,
          interactionRange: 122,
          accentColor: level.accent,
        }),
        new AIRobotLab.QuestionStation({
          id: "station-beta",
          label: "AI TERMINAL B",
          x: 1032,
          y: 334,
          width: 68,
          height: 104,
          interactionRange: 122,
          accentColor: level.accent,
        }),
      ];

      this.world.addEntity(this.player);
      for (const station of this.questionStations) {
        this.world.addEntity(station);
      }
    }

    clearPlayingWorld() {
      this.score = 0;
      if (this.player) {
        this.player.health = this.player.maxHealth;
      }
      this.questionManager.reset();
      this.questionPanel.resetForNewPlaySession();
      this.world.clear();
      this.player = null;
      this.labProps = [];
      this.questionStations = [];
    }

    init() {
      this.engine.init();
    }

    setState(nextState) {
      return this.engine.setState(nextState);
    }

    selectLevel(levelId) {
      const exists = AIRobotLab.LEVELS.some((lvl) => lvl.id === levelId);
      if (exists) {
        this.selectedLevelId = levelId;
        return true;
      }
      return false;
    }

    clientToLogical(clientX, clientY) {
      return this.engine.clientToLogical(clientX, clientY);
    }

    resize() {
      this.engine.resize();
    }

    start() {
      this.engine.start();
    }

    stop() {
      this.engine.stop();
    }

    destroy() {
      this.engine.destroy();
    }

    loop(timestamp) {
      this.engine.loop(timestamp);
    }

    /**
     * Pure frame update step (separated from render).
     * @param {number} dt
     */
    update(dt) {
      this.labBackground.update(dt);
      if (this.isPaused) return;
      this.menuController.update(dt);

      if (this.state === GAME_STATES.PLAYING && this.player) {
        for (const station of this.questionStations) {
          station.updateProximity(this.player, dt);
        }

        if (this.questionPanel.isOpen) {
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.updateAnimation(dt);
          this.questionPanel.update(dt);
        } else {
          this.player.applyInput(this.input, dt);
          this.world.step(dt);
          this.player.updateAnimation(dt);
        }
      }
    }

    /**
     * Pure frame render step (separated from update).
     * @param {CanvasRenderingContext2D} [targetCtx]
     */
    render(targetCtx) {
      const ctx = targetCtx || this.ctx;
      const { logicalWidth, logicalHeight } = this;
      const remainingCount = this.questionManager.getRemainingCount({
        level: this.selectedLevelId,
      });
      const stats = this.questionManager.getStats();

      this.drawBackground(ctx, logicalWidth, logicalHeight);
      this.drawLabGrid(ctx, logicalWidth, logicalHeight);
      this.labBackground.render(ctx);
      this.menuController.render(ctx, logicalWidth, logicalHeight, {
        player: this.player,
        labProps: this.labProps,
        questionStations: this.questionStations,
        playBounds: this.playBounds,
        score: this.score,
        answeredCount: stats.answeredCount,
        remainingCount,
        questionCount: remainingCount,
        questionPanel: this.questionPanel,
      });
      this.drawFrameOverlay(ctx, logicalWidth, logicalHeight);
      if (this.isPaused) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, logicalWidth, logicalHeight);

        ctx.fillStyle = "#00ffff";
        ctx.font = "bold 48px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME PAUSED", logicalWidth / 2, logicalHeight / 2);

        ctx.font = "22px Arial";
        ctx.fillText("Press ESC to Resume", logicalWidth / 2, logicalHeight / 2 + 50);
      }
    }

    drawBackground(ctx, width, height) {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        40,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      gradient.addColorStop(0, CONFIG.COLORS.backgroundCenter);
      gradient.addColorStop(1, CONFIG.COLORS.background);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    drawLabGrid(ctx, width, height) {
      const step = CONFIG.GRID_SIZE;
      const majorInterval = 4;

      ctx.save();
      ctx.lineWidth = 1;

      for (let x = 0, i = 0; x <= width; x += step, i += 1) {
        ctx.strokeStyle =
          i % majorInterval === 0
            ? CONFIG.COLORS.gridMajor
            : CONFIG.COLORS.gridMinor;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }

      for (let y = 0, j = 0; y <= height; y += step, j += 1) {
        ctx.strokeStyle =
          j % majorInterval === 0
            ? CONFIG.COLORS.gridMajor
            : CONFIG.COLORS.gridMinor;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawFrameOverlay(ctx, width, height) {
      const inset = 24;
      const cornerLength = 26;

      ctx.save();
      ctx.strokeStyle = CONFIG.COLORS.frameBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

      // Corner brackets
      ctx.strokeStyle = CONFIG.COLORS.accent;
      ctx.lineWidth = 3;

      const corners = [
        [inset, inset, 1, 1],
        [width - inset, inset, -1, 1],
        [inset, height - inset, 1, -1],
        [width - inset, height - inset, -1, -1],
      ];

      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * cornerLength);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * cornerLength, cy);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    const container = document.getElementById("game-container");

    if (!(canvas instanceof HTMLCanvasElement) || !container) {
      return;
    }

    const renderer = new CanvasRenderer(canvas, container);
    renderer.init();
    AIRobotLab.app = renderer;
  }

  AIRobotLab.CanvasRenderer = CanvasRenderer;
  window.addEventListener("DOMContentLoaded", bootstrap);
})();
