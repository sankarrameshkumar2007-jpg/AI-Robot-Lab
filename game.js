(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});
  const CONFIG = AIRobotLab.CONFIG;
  const GAME_STATES = AIRobotLab.GAME_STATES;

  /**
   * Core Canvas rendering system and game state coordinator for G0396 AI Robot Lab.
   * Preserves all Phase 1 responsive 16:9 Canvas rendering, DPR scaling, and loop lifecycle.
   */
  class CanvasRenderer {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {HTMLElement} container
     */
    constructor(canvas, container) {
      this.canvas = canvas;
      this.container = container;
      this.ctx = canvas.getContext("2d");

      if (!this.ctx) {
        throw new Error("Unable to initialize 2D rendering context.");
      }

      this.logicalWidth = CONFIG.LOGICAL_WIDTH;
      this.logicalHeight = CONFIG.LOGICAL_HEIGHT;
      this.aspectRatio = this.logicalWidth / this.logicalHeight;

      this.isRunning = false;
      this.animationFrameId = null;
      this.lastTimestamp = 0;
      this.elapsedTime = 0;

      // Game state
      this.state = GAME_STATES.MENU;
      this.selectedLevelId = AIRobotLab.LEVELS[0].id;

      // Modular subsystems
      this.soundManager = new AIRobotLab.SoundManager();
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

      this.handleResize = this.resize.bind(this);
      this.loop = this.loop.bind(this);
      this.handlePointerMove = this.onPointerMove.bind(this);
      this.handlePointerDown = this.onPointerDown.bind(this);
      this.handlePointerUp = this.onPointerUp.bind(this);
      this.handlePointerLeave = this.onPointerLeave.bind(this);
      this.handleKeyDown = this.onKeyDown.bind(this);
    }

    init() {
      this.resize();
      window.addEventListener("resize", this.handleResize);
      this.canvas.addEventListener("pointermove", this.handlePointerMove);
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      window.addEventListener("pointerup", this.handlePointerUp);
      this.canvas.addEventListener("pointerleave", this.handlePointerLeave);
      window.addEventListener("keydown", this.handleKeyDown);
      this.start();
    }

    setState(nextState) {
      if (!Object.values(GAME_STATES).includes(nextState)) return;
      if (this.state === nextState) return;
      this.state = nextState;
      this.menuController.resetInteractionState();
      this.canvas.style.cursor = "default";
    }

    selectLevel(levelId) {
      const exists = AIRobotLab.LEVELS.some((lvl) => lvl.id === levelId);
      if (exists) {
        this.selectedLevelId = levelId;
      }
    }

    clientToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return { x: -1, y: -1 };
      }
      return {
        x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
        y: ((clientY - rect.top) / rect.height) * this.logicalHeight,
      };
    }

    onPointerMove(event) {
      const pos = this.clientToLogical(event.clientX, event.clientY);
      const isHoveringButton = this.menuController.handlePointerMove(
        pos.x,
        pos.y
      );
      this.canvas.style.cursor = isHoveringButton ? "pointer" : "default";
    }

    onPointerDown(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const pos = this.clientToLogical(event.clientX, event.clientY);
      this.menuController.handlePointerMove(pos.x, pos.y);
      this.menuController.handlePointerDown(pos.x, pos.y);
    }

    onPointerUp(event) {
      const pos = this.clientToLogical(event.clientX, event.clientY);
      this.menuController.handlePointerUp(pos.x, pos.y);
    }

    onPointerLeave() {
      this.menuController.resetInteractionState();
      this.canvas.style.cursor = "default";
    }

    onKeyDown(event) {
      const handled = this.menuController.handleKeyDown(event.key);
      if (handled) {
        event.preventDefault();
      }
    }

    resize() {
      const containerStyles = window.getComputedStyle(this.container);
      const horizontalPadding =
        parseFloat(containerStyles.paddingLeft) +
        parseFloat(containerStyles.paddingRight);
      const verticalPadding =
        parseFloat(containerStyles.paddingTop) +
        parseFloat(containerStyles.paddingBottom);

      const availableWidth = Math.max(
        1,
        this.container.clientWidth - horizontalPadding
      );
      const availableHeight = Math.max(
        1,
        this.container.clientHeight - verticalPadding
      );

      let displayWidth = availableWidth;
      let displayHeight = displayWidth / this.aspectRatio;

      if (displayHeight > availableHeight) {
        displayHeight = availableHeight;
        displayWidth = displayHeight * this.aspectRatio;
      }

      const cssWidth = Math.floor(displayWidth);
      const cssHeight = Math.floor(displayHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.style.width = `${cssWidth}px`;
      this.canvas.style.height = `${cssHeight}px`;

      this.canvas.width = Math.max(1, Math.floor(cssWidth * dpr));
      this.canvas.height = Math.max(1, Math.floor(cssHeight * dpr));

      const scaleX = this.canvas.width / this.logicalWidth;
      const scaleY = this.canvas.height / this.logicalHeight;

      this.ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
    }

    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      this.lastTimestamp = performance.now();
      this.animationFrameId = window.requestAnimationFrame(this.loop);
    }

    stop() {
      this.isRunning = false;
      if (this.animationFrameId !== null) {
        window.cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    }

    destroy() {
      this.stop();
      window.removeEventListener("resize", this.handleResize);
      this.canvas.removeEventListener("pointermove", this.handlePointerMove);
      this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
      window.removeEventListener("pointerup", this.handlePointerUp);
      this.canvas.removeEventListener("pointerleave", this.handlePointerLeave);
      window.removeEventListener("keydown", this.handleKeyDown);
    }

    /**
     * Main animation loop.
     * @param {number} timestamp
     */
    loop(timestamp) {
      if (!this.isRunning) return;

      const rawDelta = (timestamp - this.lastTimestamp) / 1000;
      const dt = Math.min(Math.max(rawDelta, 0), CONFIG.MAX_DELTA_SECONDS);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.animationFrameId = window.requestAnimationFrame(this.loop);
    }

    /**
     * Updates animated background, robot character, and active menu state.
     * @param {number} dt
     */
    update(dt) {
      this.elapsedTime += dt;
      this.labBackground.update(dt);
      this.menuController.update(dt);
    }

    /**
     * Renders the responsive lab canvas shell and current game state screen.
     */
    render() {
      const { ctx, logicalWidth, logicalHeight } = this;

      this.drawBackground(ctx, logicalWidth, logicalHeight);
      this.drawLabGrid(ctx, logicalWidth, logicalHeight);
      this.labBackground.render(ctx);
      this.menuController.render(ctx, logicalWidth, logicalHeight);
      this.drawFrameOverlay(ctx, logicalWidth, logicalHeight);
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
