(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Renders the futuristic AI laboratory background elements:
   * overhead light beams, server racks, diagnostic monitors,
   * floor horizon glow, scanner sweep, and ambient floating particles.
   */
  class LabBackground {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.elapsedTime = 0;
      this.particles = this.createParticles(38);
      this.racks = this.createServerRacks();
    }

    createParticles(count) {
      const particles = [];
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: (i * 97) % this.width,
          y: (i * 53) % this.height,
          radius: 1.2 + (i % 4) * 0.75,
          speedY: 12 + (i % 5) * 6,
          driftAmp: 6 + (i % 3) * 4,
          phase: i * 0.7,
          color:
            i % 3 === 0
              ? "rgba(103, 232, 249, 0.55)"
              : i % 3 === 1
                ? "rgba(129, 140, 248, 0.45)"
                : "rgba(52, 211, 153, 0.4)",
        });
      }
      return particles;
    }

    createServerRacks() {
      return [
        { x: 58, y: 155, w: 96, h: 380, leds: 9, side: "left" },
        { x: 168, y: 195, w: 78, h: 340, leds: 7, side: "left" },
        { x: 1034, y: 195, w: 78, h: 340, leds: 7, side: "right" },
        { x: 1126, y: 155, w: 96, h: 380, leds: 9, side: "right" },
      ];
    }

    update(dt) {
      this.elapsedTime += dt;
      for (const p of this.particles) {
        p.y -= p.speedY * dt;
        if (p.y < -10) {
          p.y = this.height + 10;
        }
      }
    }

    render(ctx) {
      this.drawCeilingBeams(ctx);
      this.drawLaboratoryWalls(ctx);
      this.drawServerRacks(ctx);
      this.drawDiagnosticMonitors(ctx);
      this.drawFloorPlatform(ctx);
      this.drawScannerSweep(ctx);
      this.drawParticles(ctx);
    }

    drawCeilingBeams(ctx) {
      ctx.save();
      const beamSources = [
        { x: this.width * 0.28, spread: 240, alpha: 0.085, color: "56, 189, 248" },
        { x: this.width * 0.72, spread: 260, alpha: 0.07, color: "129, 140, 248" },
      ];

      for (const beam of beamSources) {
        const grad = ctx.createLinearGradient(beam.x, 0, beam.x, this.height * 0.82);
        grad.addColorStop(0, `rgba(${beam.color}, ${beam.alpha})`);
        grad.addColorStop(1, `rgba(${beam.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(beam.x - 45, 0);
        ctx.lineTo(beam.x + 45, 0);
        ctx.lineTo(beam.x + beam.spread, this.height * 0.82);
        ctx.lineTo(beam.x - beam.spread, this.height * 0.82);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawLaboratoryWalls(ctx) {
      ctx.save();
      // Subtle architectural wall panels & diagonal struts
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1.5;

      // Upper canopy frame
      ctx.beginPath();
      ctx.moveTo(40, 96);
      ctx.lineTo(150, 52);
      ctx.lineTo(this.width - 150, 52);
      ctx.lineTo(this.width - 40, 96);
      ctx.stroke();

      // Side structural lines
      ctx.beginPath();
      ctx.moveTo(275, 52);
      ctx.lineTo(275, 540);
      ctx.moveTo(this.width - 275, 52);
      ctx.lineTo(this.width - 275, 540);
      ctx.stroke();

      // Subtle holographic core halo behind robot area
      const haloX = 355;
      const haloY = 390;
      const pulse = 1 + 0.05 * Math.sin(this.elapsedTime * 2);
      const halo = ctx.createRadialGradient(
        haloX,
        haloY,
        20,
        haloX,
        haloY,
        220 * pulse
      );
      halo.addColorStop(0, "rgba(34, 211, 238, 0.18)");
      halo.addColorStop(0.55, "rgba(56, 189, 248, 0.06)");
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(haloX, haloY, 220 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawServerRacks(ctx) {
      ctx.save();

      for (let rIndex = 0; rIndex < this.racks.length; rIndex += 1) {
        const rack = this.racks[rIndex];
        ctx.fillStyle = "rgba(9, 18, 34, 0.72)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.roundRect(rack.x, rack.y, rack.w, rack.h, 6);
        ctx.fill();
        ctx.stroke();

        // Horizontal server bays & blinking telemetry LEDs
        const slotHeight = (rack.h - 28) / rack.leds;
        for (let i = 0; i < rack.leds; i += 1) {
          const sy = rack.y + 14 + i * slotHeight;
          ctx.fillStyle = "rgba(15, 29, 54, 0.9)";
          ctx.fillRect(rack.x + 10, sy, rack.w - 20, slotHeight - 8);

          const blinkPhase = this.elapsedTime * 2.8 + rIndex * 1.3 + i * 0.9;
          const isLit = Math.sin(blinkPhase) > -0.2;
          const ledColor =
            i % 3 === 0
              ? isLit
                ? "#34d399"
                : "rgba(52, 211, 153, 0.2)"
              : isLit
                ? "#38bdf8"
                : "rgba(56, 189, 248, 0.2)";

          ctx.fillStyle = ledColor;
          ctx.fillRect(rack.x + 16, sy + 7, 10, 4);

          ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
          ctx.fillRect(rack.x + 32, sy + 7, rack.w - 48, 4);
        }
      }

      ctx.restore();
    }

    drawDiagnosticMonitors(ctx) {
      ctx.save();
      const monitors = [
        { x: 295, y: 132, w: 170, h: 74, title: "NEURAL WAVE" },
        { x: 815, y: 132, w: 170, h: 74, title: "CORE POWER" },
      ];

      for (let m = 0; m < monitors.length; m += 1) {
        const mon = monitors[m];
        ctx.fillStyle = "rgba(8, 18, 36, 0.72)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mon.x, mon.y, mon.w, mon.h, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(103, 232, 249, 0.75)";
        ctx.font = '600 10px "Consolas", "Courier New", monospace';
        ctx.textAlign = "left";
        ctx.fillText(mon.title, mon.x + 10, mon.y + 16);

        // Animated waveform
        ctx.strokeStyle = m === 0 ? "#38bdf8" : "#34d399";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const waveWidth = mon.w - 20;
        const baseY = mon.y + mon.h * 0.62;
        for (let px = 0; px <= waveWidth; px += 4) {
          const t = px / waveWidth;
          const waveY =
            baseY +
            Math.sin(t * 10 + this.elapsedTime * (m === 0 ? 4 : -3.2)) *
              (7 + 4 * Math.sin(this.elapsedTime + t * 4));
          if (px === 0) {
            ctx.moveTo(mon.x + 10 + px, waveY);
          } else {
            ctx.lineTo(mon.x + 10 + px, waveY);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFloorPlatform(ctx) {
      const floorY = 540;
      ctx.save();

      // Floor gradient
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, this.height);
      floorGrad.addColorStop(0, "rgba(15, 32, 62, 0.65)");
      floorGrad.addColorStop(1, "rgba(5, 10, 20, 0.92)");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, this.width, this.height - floorY);

      // Perspective floor grid lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
      ctx.lineWidth = 1;
      const horizonX = this.width / 2;
      for (let i = -8; i <= 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(horizonX + i * 70, floorY);
        ctx.lineTo(horizonX + i * 155, this.height);
        ctx.stroke();
      }

      // Glowing floor horizon line
      ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, floorY);
      ctx.lineTo(this.width - 24, floorY);
      ctx.stroke();

      ctx.restore();
    }

    drawScannerSweep(ctx) {
      ctx.save();
      const sweepY =
        ((this.elapsedTime * 55) % (this.height + 120)) - 60;
      const grad = ctx.createLinearGradient(0, sweepY - 35, 0, sweepY + 35);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(0.5, "rgba(56, 189, 248, 0.06)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(24, sweepY - 35, this.width - 48, 70);
      ctx.restore();
    }

    drawParticles(ctx) {
      ctx.save();
      for (const p of this.particles) {
        const px =
          p.x + Math.sin(this.elapsedTime * 1.4 + p.phase) * p.driftAmp;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  AIRobotLab.LabBackground = LabBackground;
})();
