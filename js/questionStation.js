(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Interactive AI Question Station placed in the laboratory bay.
   * Extends PhysicsWorld Entity so it acts as a solid lab terminal
   * with proximity detection for E / Space interaction.
   */
  class QuestionStation extends AIRobotLab.Entity {
    /**
     * @param {Object} options
     * @param {string} options.id
     * @param {string} [options.label="AI TERMINAL"]
     * @param {number} options.x
     * @param {number} options.y
     * @param {number} [options.width=68]
     * @param {number} [options.height=104]
     * @param {number} [options.interactionRange=118]
     * @param {string} [options.accentColor="#38bdf8"]
     */
    constructor(options) {
      super({
        id: options.id || "question-station",
        tag: "question-station",
        x: options.x,
        y: options.y,
        width: options.width ?? 68,
        height: options.height ?? 104,
        isStatic: true,
        solid: true,
      });

      this.label = options.label || "AI TERMINAL";
      this.interactionRange = options.interactionRange ?? 118;
      this.accentColor = options.accentColor || "#38bdf8";
      this.isPlayerNearby = false;
      this.elapsedTime = 0;
      this.proximityAnim = 0;
    }

    /**
     * Checks whether the robot player is close enough to interact with this station.
     * @param {AIRobotLab.Entity} player
     * @returns {boolean}
     */
    isPlayerNear(player) {
      if (!player) return false;
      const sc = this.getCenter();
      const pc = player.getCenter();
      const dist = Math.hypot(sc.x - pc.x, sc.y - pc.y);
      return dist <= this.interactionRange;
    }

    updateProximity(player, dt) {
      this.elapsedTime += dt;
      this.isPlayerNearby = this.isPlayerNear(player);
      const target = this.isPlayerNearby ? 1 : 0;
      const speed = Math.min(1, dt * 10);
      this.proximityAnim += (target - this.proximityAnim) * speed;
    }

    render(ctx, allCompleted = false) {
      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;
      const activeColor = allCompleted
        ? "#34d399"
        : this.isPlayerNearby
          ? "#67e8f9"
          : this.accentColor;

      ctx.save();

      // Floor proximity sensor ring
      const pulse = 0.92 + 0.08 * Math.sin(this.elapsedTime * 3.5);
      const ringRadius = (46 + this.proximityAnim * 12) * pulse;
      ctx.strokeStyle = activeColor;
      ctx.globalAlpha = 0.25 + this.proximityAnim * 0.55;
      ctx.lineWidth = 2 + this.proximityAnim;
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        this.y + this.height - 4,
        ringRadius,
        ringRadius * 0.32,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Pedestal base
      ctx.fillStyle = "rgba(15, 29, 54, 0.95)";
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = 2;
      if (this.isPlayerNearby) {
        ctx.shadowColor = activeColor;
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.roundRect(this.x, this.y + 18, this.width, this.height - 18, 12);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Terminal screen panel
      ctx.fillStyle = "#081226";
      ctx.strokeStyle = "rgba(103, 232, 249, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(this.x + 10, this.y + 28, this.width - 20, 44, 7);
      ctx.fill();
      ctx.stroke();

      // Floating holographic AI node above terminal
      const floatY = this.y + 4 + Math.sin(this.elapsedTime * 3.2) * 4;
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = 14;
      ctx.fillStyle = activeColor;
      ctx.beginPath();
      ctx.arc(centerX, floatY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Icon inside terminal screen ("?" or checkmark when completed)
      ctx.fillStyle = activeColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '800 22px "Consolas", "Courier New", monospace';
      ctx.fillText(allCompleted ? "✓" : "?", centerX, this.y + 51);

      // Station code label
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 10px "Consolas", "Courier New", monospace';
      ctx.fillText(this.label, centerX, this.y + this.height - 14);

      // Floating interaction prompt when player is nearby
      if (this.proximityAnim > 0.08) {
        ctx.globalAlpha = this.proximityAnim;
        const promptY = this.y - 24;
        const promptText = allCompleted
          ? "[E / SPACE] VIEW SUMMARY"
          : "[E / SPACE] AI TERMINAL";
        const boxW = 196;
        const boxH = 26;

        ctx.fillStyle = "rgba(8, 17, 34, 0.92)";
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(centerX - boxW / 2, promptY - boxH / 2, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = '700 11px "Consolas", "Courier New", monospace';
        ctx.fillText(promptText, centerX, promptY + 1);
      }

      ctx.restore();
    }
  }

  AIRobotLab.QuestionStation = QuestionStation;
})();
