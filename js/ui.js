(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Interactive glowing sci-fi button rendered in logical canvas coordinates.
   */
  class UIButton {
    /**
     * @param {Object} options
     * @param {string} options.id
     * @param {string|function():string} options.label
     * @param {string|function():string} [options.sublabel]
     * @param {number} options.x
     * @param {number} options.y
     * @param {number} options.width
     * @param {number} options.height
     * @param {string} [options.accentColor="#38bdf8"]
     * @param {boolean} [options.primary=false]
     * @param {function():void} options.onClick
     */
    constructor(options) {
      this.id = options.id;
      this.label = options.label;
      this.sublabel = options.sublabel || "";
      this.x = options.x;
      this.y = options.y;
      this.width = options.width;
      this.height = options.height;
      this.accentColor = options.accentColor || "#38bdf8";
      this.primary = Boolean(options.primary);
      this.fontSize = options.fontSize || (this.sublabel ? 20 : 19);
      this.onClick = options.onClick;

      this.hovered = false;
      this.focused = false;
      this.pressed = false;
      this.hoverAnim = 0;
      this.pressAnim = 0;
    }

    getLabel() {
      return typeof this.label === "function" ? this.label() : this.label;
    }

    getSublabel() {
      return typeof this.sublabel === "function"
        ? this.sublabel()
        : this.sublabel;
    }

    getAccentColor() {
      return typeof this.accentColor === "function"
        ? this.accentColor()
        : this.accentColor;
    }

    contains(px, py) {
      return (
        px >= this.x &&
        px <= this.x + this.width &&
        py >= this.y &&
        py <= this.y + this.height
      );
    }

    update(dt) {
      const targetHover = this.hovered || this.focused ? 1 : 0;
      const targetPress = this.pressed ? 1 : 0;
      const speed = Math.min(1, dt * 14);

      this.hoverAnim += (targetHover - this.hoverAnim) * speed;
      this.pressAnim += (targetPress - this.pressAnim) * speed;
    }

    render(ctx) {
      const accent = this.getAccentColor();
      const scale = 1 + this.hoverAnim * 0.025 - this.pressAnim * 0.025;
      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;
      const sublabel = this.getSublabel();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      // Outer glow on hover / primary CTA
      const glowStrength = this.primary
        ? 14 + this.hoverAnim * 18
        : this.hoverAnim * 20;
      if (glowStrength > 0.5) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = glowStrength;
      }

      // Button background gradient
      const bgGrad = ctx.createLinearGradient(
        this.x,
        this.y,
        this.x + this.width,
        this.y + this.height
      );
      if (this.primary) {
        bgGrad.addColorStop(
          0,
          this.hoverAnim > 0.3
            ? "rgba(14, 165, 233, 0.42)"
            : "rgba(14, 116, 144, 0.38)"
        );
        bgGrad.addColorStop(1, "rgba(15, 23, 42, 0.92)");
      } else {
        bgGrad.addColorStop(
          0,
          this.hoverAnim > 0.3
            ? "rgba(30, 58, 95, 0.85)"
            : "rgba(13, 24, 46, 0.84)"
        );
        bgGrad.addColorStop(1, "rgba(8, 15, 30, 0.92)");
      }

      ctx.fillStyle = bgGrad;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8 + this.hoverAnim * 1.2;

      ctx.beginPath();
      ctx.roundRect(this.x, this.y, this.width, this.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Left tech accent bar
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(
        this.x + 10,
        this.y + 12,
        4 + this.hoverAnim * 2,
        this.height - 24,
        3
      );
      ctx.fill();

      // Label text
      ctx.fillStyle = "#f8fafc";
      ctx.textBaseline = "middle";

      if (sublabel) {
        ctx.textAlign = "left";
        ctx.font = `700 ${this.fontSize}px "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
        ctx.fillText(this.getLabel(), this.x + 28, cy - 8);

        ctx.fillStyle = accent;
        ctx.font = '600 12px "Consolas", "Courier New", monospace';
        ctx.fillText(sublabel, this.x + 28, cy + 14);
      } else {
        ctx.textAlign = "center";
        ctx.font = `700 ${this.fontSize}px "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
        ctx.fillText(this.getLabel(), cx + 4, cy + 1);
      }

      // Subtle right chevron indicator on hover
      if (this.hoverAnim > 0.05) {
        ctx.globalAlpha = this.hoverAnim;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const ax = this.x + this.width - 26 + this.hoverAnim * 4;
        ctx.beginPath();
        ctx.moveTo(ax - 5, cy - 6);
        ctx.lineTo(ax + 2, cy);
        ctx.lineTo(ax - 5, cy + 6);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /**
   * Draws a futuristic translucent glass panel with glowing border.
   */
  function drawGlassPanel(ctx, x, y, width, height, accent = "#38bdf8") {
    ctx.save();
    ctx.fillStyle = "rgba(8, 17, 34, 0.84)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(56, 189, 248, 0.25)";
    ctx.shadowBlur = 22;

    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 16);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Top accent strip
    const stripGrad = ctx.createLinearGradient(x, y, x + width, y);
    stripGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
    stripGrad.addColorStop(0.5, accent);
    stripGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = stripGrad;
    ctx.fillRect(x + 24, y + 1, width - 48, 3);

    ctx.restore();
  }

  AIRobotLab.UIButton = UIButton;
  AIRobotLab.drawGlassPanel = drawGlassPanel;
})();
