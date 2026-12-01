(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Centralized keyboard and mouse/pointer input manager with
   * logical canvas coordinate conversion.
   */
  class InputManager {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {number} logicalWidth
     * @param {number} logicalHeight
     */
    constructor(canvas, logicalWidth, logicalHeight) {
      this.canvas = canvas;
      this.logicalWidth = logicalWidth;
      this.logicalHeight = logicalHeight;

      this.keysDown = new Set();
      this.keysPressed = new Set();
      this.keysReleased = new Set();

      this.pointer = {
        x: -1,
        y: -1,
        isDown: false,
        justPressed: false,
        justReleased: false,
        inside: false,
      };

      this.listeners = {
        onKeyDown: null,
        onKeyUp: null,
        onPointerMove: null,
        onPointerDown: null,
        onPointerUp: null,
        onPointerLeave: null,
      };

      this._onKeyDown = this._handleKeyDown.bind(this);
      this._onKeyUp = this._handleKeyUp.bind(this);
      this._onBlur = this._handleBlur.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onPointerUp = this._handlePointerUp.bind(this);
      this._onPointerLeave = this._handlePointerLeave.bind(this);
    }

    /**
     * Attaches DOM keyboard and pointer listeners.
     */
    attach() {
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);

      this.canvas.addEventListener("pointermove", this._onPointerMove);
      this.canvas.addEventListener("pointerdown", this._onPointerDown);
      window.addEventListener("pointerup", this._onPointerUp);
      this.canvas.addEventListener("pointerleave", this._onPointerLeave);
    }

    /**
     * Detaches all DOM listeners cleanly.
     */
    destroy() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);

      this.canvas.removeEventListener("pointermove", this._onPointerMove);
      this.canvas.removeEventListener("pointerdown", this._onPointerDown);
      window.removeEventListener("pointerup", this._onPointerUp);
      this.canvas.removeEventListener("pointerleave", this._onPointerLeave);
    }

    /**
     * Registers discrete event callbacks (typically forwarded to active state).
     * @param {Object} handlers
     */
    setHandlers(handlers) {
      this.listeners = {
        onKeyDown: handlers.onKeyDown || null,
        onKeyUp: handlers.onKeyUp || null,
        onPointerMove: handlers.onPointerMove || null,
        onPointerDown: handlers.onPointerDown || null,
        onPointerUp: handlers.onPointerUp || null,
        onPointerLeave: handlers.onPointerLeave || null,
      };
    }

    /**
     * Converts browser client coordinates into logical canvas coordinates.
     * @param {number} clientX
     * @param {number} clientY
     * @returns {{x: number, y: number}}
     */
    clientToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return { x: -1, y: -1 };
      }

      return {
        x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
        y: ((clientY - rect.top) / rect.height) * this.logicalHeight,
      };
    }

    /**
     * Checks whether a logical coordinate falls inside the canvas bounds.
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    isInsideLogical(x, y) {
      return x >= 0 && x <= this.logicalWidth && y >= 0 && y <= this.logicalHeight;
    }

    /**
     * Clears per-frame transient flags after update(dt) completes.
     */
    endFrame() {
      this.keysPressed.clear();
      this.keysReleased.clear();
      this.pointer.justPressed = false;
      this.pointer.justReleased = false;
    }

    isKeyDown(keyOrCode) {
      return this.keysDown.has(keyOrCode);
    }

    wasKeyPressed(keyOrCode) {
      return this.keysPressed.has(keyOrCode);
    }

    wasKeyReleased(keyOrCode) {
      return this.keysReleased.has(keyOrCode);
    }

    /**
     * Returns normalized 2D movement vector from Arrow / WASD keys.
     * @returns {{x: number, y: number}}
     */
    getMovementVector() {
      let x = 0;
      let y = 0;

      if (this.isKeyDown("ArrowLeft") || this.isKeyDown("KeyA")) x -= 1;
      if (this.isKeyDown("ArrowRight") || this.isKeyDown("KeyD")) x += 1;
      if (this.isKeyDown("ArrowUp") || this.isKeyDown("KeyW")) y -= 1;
      if (this.isKeyDown("ArrowDown") || this.isKeyDown("KeyS")) y += 1;

      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.SQRT2;
        x *= inv;
        y *= inv;
      }

      return { x, y };
    }

    _handleKeyDown(event) {
      const { key, code } = event;
      if (!this.keysDown.has(code)) {
        this.keysPressed.add(code);
      }
      if (!this.keysDown.has(key)) {
        this.keysPressed.add(key);
      }
      this.keysDown.add(code);
      this.keysDown.add(key);

      if (this.listeners.onKeyDown) {
        const handled = this.listeners.onKeyDown(event);
        if (handled) {
          event.preventDefault();
        }
      }
    }

    _handleKeyUp(event) {
      const { key, code } = event;
      this.keysDown.delete(code);
      this.keysDown.delete(key);
      this.keysReleased.add(code);
      this.keysReleased.add(key);

      if (this.listeners.onKeyUp) {
        this.listeners.onKeyUp(event);
      }
    }

    _handleBlur() {
      this.keysDown.clear();
      this.keysPressed.clear();
      this.keysReleased.clear();
      this.pointer.isDown = false;
      this.pointer.justPressed = false;
      this.pointer.justReleased = false;
    }

    _handlePointerMove(event) {
      const pos = this.clientToLogical(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = this.isInsideLogical(pos.x, pos.y);

      if (this.listeners.onPointerMove) {
        this.listeners.onPointerMove(pos.x, pos.y, event);
      }
    }

    _handlePointerDown(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const pos = this.clientToLogical(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = this.isInsideLogical(pos.x, pos.y);
      this.pointer.isDown = true;
      this.pointer.justPressed = true;

      if (this.listeners.onPointerDown) {
        this.listeners.onPointerDown(pos.x, pos.y, event);
      }
    }

    _handlePointerUp(event) {
      const pos = this.clientToLogical(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.isDown = false;
      this.pointer.justReleased = true;

      if (this.listeners.onPointerUp) {
        this.listeners.onPointerUp(pos.x, pos.y, event);
      }
    }

    _handlePointerLeave(event) {
      this.pointer.inside = false;
      if (this.listeners.onPointerLeave) {
        this.listeners.onPointerLeave(event);
      }
    }
  }

  AIRobotLab.InputManager = InputManager;
})();
