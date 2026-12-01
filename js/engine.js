(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Reusable 2D HTML5 Canvas Game Engine.
   * Manages responsive 16:9 high-DPI canvas scaling, requestAnimationFrame loop,
   * separated update(dt) and render() steps, centralized state management,
   * keyboard/pointer input, and the 2D physics/collision world.
   */
  class GameEngine {
    /**
     * @param {Object} options
     * @param {HTMLCanvasElement} options.canvas
     * @param {HTMLElement} options.container
     * @param {number} [options.logicalWidth=1280]
     * @param {number} [options.logicalHeight=720]
     * @param {number} [options.maxDeltaSeconds=0.1]
     * @param {string|null} [options.initialState=null]
     */
    constructor(options) {
      this.canvas = options.canvas;
      this.container = options.container;
      this.ctx = this.canvas.getContext("2d");

      if (!this.ctx) {
        throw new Error("Unable to initialize 2D rendering context.");
      }

      this.logicalWidth = options.logicalWidth || 1280;
      this.logicalHeight = options.logicalHeight || 720;
      this.aspectRatio = this.logicalWidth / this.logicalHeight;
      this.maxDeltaSeconds = options.maxDeltaSeconds || 0.1;

      this.isRunning = false;
      this.animationFrameId = null;
      this.lastTimestamp = 0;
      this.elapsedTime = 0;
      this.deltaTime = 0;
      this.fps = 0;
      this.frameCount = 0;

      // Centralized state registry
      this.states = new Map();
      this.currentStateName = options.initialState || null;
      this.stateChangeListeners = [];

      // Engine subsystems
      this.input = new AIRobotLab.InputManager(
        this.canvas,
        this.logicalWidth,
        this.logicalHeight
      );
      this.world = new AIRobotLab.PhysicsWorld({
        x: 0,
        y: 0,
        width: this.logicalWidth,
        height: this.logicalHeight,
      });

      this._onResize = this.resize.bind(this);
      this._loop = this.loop.bind(this);
      this._wireInputForwarding();
    }

    _wireInputForwarding() {
      this.input.setHandlers({
        onKeyDown: (event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onKeyDown === "function") {
            return state.onKeyDown(event.key, event, this);
          }
          return false;
        },
        onKeyUp: (event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onKeyUp === "function") {
            state.onKeyUp(event.key, event, this);
          }
        },
        onPointerMove: (x, y, event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onPointerMove === "function") {
            state.onPointerMove(x, y, event, this);
          }
        },
        onPointerDown: (x, y, event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onPointerDown === "function") {
            state.onPointerDown(x, y, event, this);
          }
        },
        onPointerUp: (x, y, event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onPointerUp === "function") {
            state.onPointerUp(x, y, event, this);
          }
        },
        onPointerLeave: (event) => {
          const state = this.getActiveStateHandler();
          if (state && typeof state.onPointerLeave === "function") {
            state.onPointerLeave(event, this);
          }
        },
      });
    }

    init() {
      this.resize();
      window.addEventListener("resize", this._onResize);
      this.input.attach();

      if (this.currentStateName && this.states.has(this.currentStateName)) {
        const handler = this.states.get(this.currentStateName);
        if (handler && typeof handler.enter === "function") {
          handler.enter(null, null, this);
        }
      }

      this.start();
    }

    /**
     * Registers a named state with lifecycle and loop callbacks.
     * @param {string} name
     * @param {Object} handler
     */
    registerState(name, handler) {
      this.states.set(name, handler);
      return this;
    }

    getState() {
      return this.currentStateName;
    }

    getActiveStateHandler() {
      return this.states.get(this.currentStateName) || null;
    }

    onStateChange(listener) {
      this.stateChangeListeners.push(listener);
      return () => {
        this.stateChangeListeners = this.stateChangeListeners.filter(
          (fn) => fn !== listener
        );
      };
    }

    /**
     * Transitions the centralized state machine to a registered state.
     * @param {string} nextState
     * @param {*} [payload=null]
     * @returns {boolean}
     */
    setState(nextState, payload = null) {
      if (!this.states.has(nextState)) {
        return false;
      }
      if (this.currentStateName === nextState) {
        return false;
      }

      const prevState = this.currentStateName;
      const prevHandler = this.getActiveStateHandler();
      if (prevHandler && typeof prevHandler.exit === "function") {
        prevHandler.exit(nextState, this);
      }

      this.currentStateName = nextState;
      const nextHandler = this.getActiveStateHandler();
      if (nextHandler && typeof nextHandler.enter === "function") {
        nextHandler.enter(prevState, payload, this);
      }

      for (const listener of this.stateChangeListeners) {
        listener(nextState, prevState, payload);
      }

      return true;
    }

    clientToLogical(clientX, clientY) {
      return this.input.clientToLogical(clientX, clientY);
    }

    /**
     * Maintains responsive 16:9 canvas display sizing and high-DPI buffer scaling.
     */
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
      this.animationFrameId = window.requestAnimationFrame(this._loop);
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
      window.removeEventListener("resize", this._onResize);
      this.input.destroy();
    }

    loop(timestamp) {
      if (!this.isRunning) return;

      const rawDelta = (timestamp - this.lastTimestamp) / 1000;
      const dt = Math.min(Math.max(rawDelta, 0), this.maxDeltaSeconds);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.animationFrameId = window.requestAnimationFrame(this._loop);
    }

    /**
     * Pure state/simulation update phase (separated from render).
     * @param {number} dt
     */
    update(dt) {
      this.deltaTime = dt;
      this.elapsedTime += dt;
      this.frameCount += 1;
      if (dt > 0) {
        this.fps = Math.round(1 / dt);
      }

      const activeHandler = this.getActiveStateHandler();
      if (activeHandler && typeof activeHandler.update === "function") {
        activeHandler.update(dt, this);
      }

      this.input.endFrame();
    }

    /**
     * Pure drawing phase (separated from update).
     */
    render() {
      const activeHandler = this.getActiveStateHandler();
      if (activeHandler && typeof activeHandler.render === "function") {
        activeHandler.render(this.ctx, this);
      }
    }
  }

  AIRobotLab.GameEngine = GameEngine;
})();
