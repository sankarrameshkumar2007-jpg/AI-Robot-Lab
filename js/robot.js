(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Cute animated laboratory robot mascot ("G0396-Bot").
   * Features smooth hovering, blinking LED eyes with subtle pointer tracking,
   * waving arm animation, pulsing antenna orb, and holographic lab pad.
   */
  class CuteRobot {
    /**
     * @param {number} x - Base center X in logical coordinates
     * @param {number} y - Base hover center Y in logical coordinates
     * @param {number} [scale=1]
     */
    constructor(x, y, scale = 1) {
      this.x = x;
      this.y = y;
      this.scale = scale;
      this.elapsedTime = 0;

      // Blink state
      this.blinkTimer = 2.4;
      this.blinkProgress = 0;
      this.isBlinking = false;

      // Subtle eye tracking & happy reaction
      this.lookOffsetX = 0;
      this.lookOffsetY = 0;
      this.targetLookX = 0;
      this.targetLookY = 0;
      this.isExcited = false;
    }

    setPointerTarget(logicalX, logicalY) {
      const dx = logicalX - this.x;
      const dy = logicalY - (this.y - 40 * this.scale);
      const maxDist = 420;
      const normX = Math.max(-1, Math.min(1, dx / maxDist));
      const normY = Math.max(-1, Math.min(1, dy / maxDist));

      this.targetLookX = normX * 6;
      this.targetLookY = normY * 4;
    }

    setExcited(excited) {
      this.isExcited = Boolean(excited);
    }

    update(dt) {
      this.elapsedTime += dt;

      // Smooth eye tracking
      const lerp = Math.min(1, dt * 8);
      this.lookOffsetX += (this.targetLookX - this.lookOffsetX) * lerp;
      this.lookOffsetY += (this.targetLookY - this.lookOffsetY) * lerp;

      // Natural blinking cycle
      if (!this.isBlinking) {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.isBlinking = true;
          this.blinkProgress = 0;
        }
      } else {
        this.blinkProgress += dt * 7.5;
        if (this.blinkProgress >= 1) {
          this.isBlinking = false;
          this.blinkProgress = 0;
          this.blinkTimer = 2.2 + ((this.elapsedTime * 1.7) % 2.4);
        }
      }
    }

    render(ctx) {
      const hoverBob = Math.sin(this.elapsedTime * 2.6) * 8;
      const headTilt = Math.sin(this.elapsedTime * 1.4) * 0.035;
      const waveAngle =
        Math.sin(this.elapsedTime * (this.isExcited ? 6.5 : 3.2)) *
        (this.isExcited ? 0.42 : 0.2);

      this.drawHologramPad(ctx, hoverBob);

      ctx.save();
      ctx.translate(this.x, this.y + hoverBob);
      ctx.scale(this.scale, this.scale);

      this.drawThrusterGlow(ctx);
      this.drawArms(ctx, waveAngle);
      this.drawBody(ctx);
      this.drawHead(ctx, headTilt);

      ctx.restore();
    }

    drawHologramPad(ctx, hoverBob) {
      const padY = this.y + 132 * this.scale;
      const shadowScale = 1 - hoverBob * 0.01;

      ctx.save();
      ctx.translate(this.x, padY);
      ctx.scale(this.scale, this.scale);

      // Soft floor shadow
      ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 82 * shadowScale, 16 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing pedestal base
      const padGrad = ctx.createLinearGradient(-95, 0, 95, 0);
      padGrad.addColorStop(0, "rgba(56, 189, 248, 0.15)");
      padGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.55)");
      padGrad.addColorStop(1, "rgba(56, 189, 248, 0.15)");

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 96, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner hologram ring
      const ringPulse = 0.88 + 0.12 * Math.sin(this.elapsedTime * 3.5);
      ctx.strokeStyle = padGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 68 * ringPulse, 12 * ringPulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Upward holographic beam cone
      const beamGrad = ctx.createLinearGradient(0, -140, 0, 0);
      beamGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      beamGrad.addColorStop(1, "rgba(56, 189, 248, 0.16)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-64, -2);
      ctx.lineTo(-92, -160);
      ctx.lineTo(92, -160);
      ctx.lineTo(64, -2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    drawThrusterGlow(ctx) {
      ctx.save();
      const flicker = 0.85 + 0.15 * Math.sin(this.elapsedTime * 16);
      const glow = ctx.createRadialGradient(0, 86, 4, 0, 92, 46 * flicker);
      glow.addColorStop(0, "rgba(103, 232, 249, 0.95)");
      glow.addColorStop(0.45, "rgba(56, 189, 248, 0.45)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 92, 46 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Hover nozzle
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, 68, 48, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawArms(ctx, waveAngle) {
      ctx.save();

      // Left arm (subtle gentle sway)
      const leftAngle = Math.sin(this.elapsedTime * 2.2) * 0.08;
      ctx.save();
      ctx.translate(-56, 16);
      ctx.rotate(0.2 + leftAngle);
      this.drawSingleArm(ctx, false);
      ctx.restore();

      // Right arm (friendly waving!)
      ctx.save();
      ctx.translate(56, 12);
      ctx.rotate(-0.95 + waveAngle);
      this.drawSingleArm(ctx, true);
      ctx.restore();

      ctx.restore();
    }

    drawSingleArm(ctx, isRight) {
      // Shoulder joint
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Arm segment
      const armGrad = ctx.createLinearGradient(-8, 0, 8, 42);
      armGrad.addColorStop(0, "#f1f5f9");
      armGrad.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = armGrad;
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, 6, 16, 40, 8);
      ctx.fill();
      ctx.stroke();

      // Cute mitten claw hand
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#67e8f9";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(isRight ? 2 : -2, 52, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    drawBody(ctx) {
      ctx.save();

      // Rounded torso
      const bodyGrad = ctx.createLinearGradient(-52, -14, 52, 74);
      bodyGrad.addColorStop(0, "#f8fafc");
      bodyGrad.addColorStop(0.55, "#e2e8f0");
      bodyGrad.addColorStop(1, "#94a3b8");

      ctx.shadowColor = "rgba(56, 189, 248, 0.28)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.roundRect(-52, -10, 104, 82, 28);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Neck collar
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 16, 6);
      ctx.fill();

      // Chest display plate
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-30, 8, 60, 44, 12);
      ctx.fill();
      ctx.stroke();

      // Pulsing AI core heart/ring inside chest
      const corePulse = 0.86 + 0.14 * Math.sin(this.elapsedTime * 4);
      const coreColor = this.isExcited ? "#34d399" : "#38bdf8";
      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 30, 13 * corePulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#67e8f9";
      ctx.beginPath();
      ctx.arc(0, 30, 5.5 * corePulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawHead(ctx, headTilt) {
      ctx.save();
      ctx.translate(0, -64);
      ctx.rotate(headTilt);

      // Cute ear pods
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-78, -20, 14, 38, 7);
      ctx.roundRect(64, -20, 14, 38, 7);
      ctx.fill();
      ctx.stroke();

      // Antenna stem + glowing orb
      const antennaSway = Math.sin(this.elapsedTime * 3.1) * 4;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(antennaSway * 0.5, -66, antennaSway, -78);
      ctx.stroke();

      const orbGlow = 0.8 + 0.2 * Math.sin(this.elapsedTime * 5);
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 16 * orbGlow;
      ctx.fillStyle = this.isExcited ? "#34d399" : "#67e8f9";
      ctx.beginPath();
      ctx.arc(antennaSway, -82, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Head shell
      const headGrad = ctx.createLinearGradient(-68, -48, 68, 44);
      headGrad.addColorStop(0, "#ffffff");
      headGrad.addColorStop(0.6, "#e2e8f0");
      headGrad.addColorStop(1, "#cbd5e1");

      ctx.shadowColor = "rgba(56, 189, 248, 0.3)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-68, -48, 136, 92, 34);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Glossy dark visor screen
      ctx.fillStyle = "#081226";
      ctx.strokeStyle = "rgba(103, 232, 249, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-52, -30, 104, 58, 20);
      ctx.fill();
      ctx.stroke();

      // Subtle visor shine
      ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
      ctx.beginPath();
      ctx.roundRect(-45, -25, 90, 14, 8);
      ctx.fill();

      // Expressive cute eyes
      this.drawEyes(ctx);

      // Cute cheek blushes
      ctx.fillStyle = "rgba(244, 114, 182, 0.35)";
      ctx.beginPath();
      ctx.ellipse(-34, 14, 7, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(34, 14, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawEyes(ctx) {
      const eyePositions = [-22, 22];
      const eyeY = -3 + this.lookOffsetY;
      const eyeColor = this.isExcited ? "#34d399" : "#67e8f9";

      ctx.save();
      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = 12;

      if (this.isBlinking) {
        // Closed happy blink curve
        const closeRatio = Math.sin(this.blinkProgress * Math.PI);
        if (closeRatio > 0.35) {
          ctx.strokeStyle = eyeColor;
          ctx.lineWidth = 3.5;
          ctx.lineCap = "round";
          for (const ex of eyePositions) {
            ctx.beginPath();
            ctx.arc(ex + this.lookOffsetX, eyeY + 2, 10, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
          }
          ctx.restore();
          return;
        }
      }

      if (this.isExcited) {
        // Happy "^ ^" eyes when hovering menu buttons
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        for (const ex of eyePositions) {
          ctx.beginPath();
          ctx.arc(ex + this.lookOffsetX, eyeY + 4, 10, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        }
      } else {
        // Big glowing rounded eyes with specular sparkle
        for (const ex of eyePositions) {
          const cx = ex + this.lookOffsetX;
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.ellipse(cx, eyeY, 10.5, 13, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(cx - 3.2, eyeY - 4.2, 3.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + 3.2, eyeY + 3.5, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 12;
        }
      }

      // Cute tiny smile
      ctx.shadowBlur = 6;
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(this.lookOffsetX * 0.5, 11 + this.lookOffsetY * 0.4, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      ctx.restore();
    }
  }

  AIRobotLab.CuteRobot = CuteRobot;
})();
