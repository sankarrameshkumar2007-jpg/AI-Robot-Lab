(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Animation states supported by the 2D robot player character.
   */
  AIRobotLab.PLAYER_ANIM_STATES = Object.freeze({
    IDLE: "idle",
    WALK: "walk",
    RUN: "run",
    INTERACT: "interact",
  });

  /**
   * Fully animated 2D robot player character extending PhysicsWorld Entity.
   * Supports smooth WASD/Arrow movement, Shift-to-run, Space/E interaction,
   * solid collision/boundary clamping, and 4 procedural animations.
   */
  class RobotPlayer extends AIRobotLab.Entity {
    /**
     * @param {Object} [options]
     */
    constructor(options = {}) {
      super({
        id: options.id || "player-robot",
        tag: "player",
        x: options.x ?? 612,
        y: options.y ?? 360,
        width: options.width ?? 56,
        height: options.height ?? 78,
        solid: true,
        isStatic: false,
        maxSpeed: 430,
        friction: 0,
      });

      this.health = 100;
      this.maxHealth = 100;
      this.walkSpeed = options.walkSpeed ?? 245;
      this.runSpeed = options.runSpeed ?? 415;
      this.acceleration = options.acceleration ?? 2400;
      this.deceleration = options.deceleration ?? 2200;

      this.facing = 1; // 1 = right, -1 = left
      this.isSprinting = false;
      this.animState = AIRobotLab.PLAYER_ANIM_STATES.IDLE;
      this.elapsedTime = 0;
      this.walkCycle = 0;
      this.leanAngle = 0;

      // Interaction state
      this.interactDuration = 0.55;
      this.interactTimer = 0;
      this.onInteractCallback = options.onInteract || null;

      // Blink state
      this.blinkTimer = 2.6;
      this.blinkProgress = 0;
      this.isBlinking = false;

      // Run speed-trail particles (visual only)
      this.trailParticles = [];
      this.trailSpawnTimer = 0;
    }

    /**
     * Triggers the interaction animation if not already mid-burst.
     * @returns {boolean} True if a new interaction was triggered
     */
    triggerInteract() {
      if (this.interactTimer > this.interactDuration * 0.6) {
        return false;
      }
      this.interactTimer = this.interactDuration;
      this.animState = AIRobotLab.PLAYER_ANIM_STATES.INTERACT;
      if (this.onInteractCallback) {
        this.onInteractCallback(this);
      }
      return true;
    }
    takeDamage(amount = 10) {
      heal(amount = 10)
      {
        this.health = Math.min(this.maxHealth, this.health + amount);
        return this.health;
      }
      this.health = Math.max(0, this.health - amount);
      return this.health;
    }

    /**
     * Reads keyboard input state and computes smooth target velocity.
     * Called before PhysicsWorld.step(dt).
     * @param {AIRobotLab.InputManager} input
     * @param {number} dt
     */
    applyInput(input, dt) {
      const move = input.getMovementVector();
      this.isSprinting =
        input.isKeyDown("ShiftLeft") ||
        input.isKeyDown("ShiftRight") ||
        input.isKeyDown("Shift");

      if (
        input.wasKeyPressed("Space") ||
        input.wasKeyPressed(" ") ||
        input.wasKeyPressed("KeyE") ||
        input.wasKeyPressed("e") ||
        input.wasKeyPressed("E")
      ) {
        this.triggerInteract();
      }

      const targetSpeed = this.isSprinting ? this.runSpeed : this.walkSpeed;
      const targetVx = move.x * targetSpeed;
      const targetVy = move.y * targetSpeed;

      if (move.x > 0.05) {
        this.facing = 1;
      } else if (move.x < -0.05) {
        this.facing = -1;
      }

      const hasInput = move.x !== 0 || move.y !== 0;
      const rate = (hasInput ? this.acceleration : this.deceleration) * dt;

      this.vx = this.approach(this.vx, targetVx, rate);
      this.vy = this.approach(this.vy, targetVy, rate);
      this.ax = 0;
      this.ay = 0;
    }

    approach(current, target, maxDelta) {
      if (current < target) {
        return Math.min(target, current + maxDelta);
      }
      if (current > target) {
        return Math.max(target, current - maxDelta);
      }
      return target;
    }

    /**
     * Updates animation timers after PhysicsWorld resolves position and collisions.
     * @param {number} dt
     */
    updateAnimation(dt) {
      this.elapsedTime += dt;

      if (this.interactTimer > 0) {
        this.interactTimer = Math.max(0, this.interactTimer - dt);
      }

      const speed = Math.hypot(this.vx, this.vy);
      const { IDLE, WALK, RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;

      if (this.interactTimer > 0) {
        this.animState = INTERACT;
      } else if (speed > 20) {
        this.animState =
          this.isSprinting && speed > this.walkSpeed * 1.15 ? RUN : WALK;
      } else {
        this.animState = IDLE;
      }

      // Advance walk/run stride cycle proportionally to movement speed
      if (speed > 20) {
        const cycleRate = this.animState === RUN ? 15.5 : 10.5;
        this.walkCycle += (speed / this.walkSpeed) * cycleRate * dt * 0.65;
      } else {
        // Settle stride smoothly toward neutral
        this.walkCycle = 0;
      }

      // Smooth lean angle based on horizontal velocity
      const targetLean = (this.vx / this.runSpeed) * 0.16;
      const lerp = Math.min(1, dt * 12);
      this.leanAngle += (targetLean - this.leanAngle) * lerp;

      // Natural blinking
      if (!this.isBlinking) {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.isBlinking = true;
          this.blinkProgress = 0;
        }
      } else {
        this.blinkProgress += dt * 8;
        if (this.blinkProgress >= 1) {
          this.isBlinking = false;
          this.blinkProgress = 0;
          this.blinkTimer = 2.4 + ((this.elapsedTime * 1.3) % 2.1);
        }
      }

      // Trail particles when running
      this.updateTrailParticles(dt, speed);
    }

    updateTrailParticles(dt, speed) {
      if (this.animState === AIRobotLab.PLAYER_ANIM_STATES.RUN && speed > 280) {
        this.trailSpawnTimer -= dt;
        if (this.trailSpawnTimer <= 0) {
          this.trailSpawnTimer = 0.045;
          const center = this.getCenter();
          this.trailParticles.push({
            x: center.x - this.facing * 18,
            y: this.y + this.height - 16 + (Math.random() - 0.5) * 10,
            vx: -this.vx * 0.18,
            vy: -10 + (Math.random() - 0.5) * 18,
            life: 0.3,
            maxLife: 0.3,
            radius: 4 + Math.random() * 2.5,
          });
        }
      }

      for (let i = this.trailParticles.length - 1; i >= 0; i -= 1) {
        const p = this.trailParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.trailParticles.splice(i, 1);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      }
    }

    render(ctx) {
      this.drawTrailParticles(ctx);

      const centerX = this.x + this.width / 2;
      const footY = this.y + this.height;
      const { IDLE, WALK, RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;

      // Compute per-state vertical bounce
      let bounceY = 0;
      if (this.animState === IDLE) {
        bounceY = Math.sin(this.elapsedTime * 2.8) * 2.2;
      } else if (this.animState === WALK) {
        bounceY = -Math.abs(Math.sin(this.walkCycle)) * 3.5;
      } else if (this.animState === RUN) {
        bounceY = -Math.abs(Math.sin(this.walkCycle)) * 6.5;
      } else if (this.animState === INTERACT) {
        const p = 1 - this.interactTimer / this.interactDuration;
        bounceY = -Math.sin(p * Math.PI) * 5;
      }

      // Ground shadow
      ctx.save();
      const shadowScale = 1 - Math.abs(bounceY) * 0.02;
      ctx.fillStyle = "rgba(2, 6, 23, 0.52)";
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        footY - 2,
        24 * shadowScale,
        7 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
      // Robot health bar
      ctx.fillStyle = "#ffffff";
      ctx.font = "10px Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        `${Math.round(this.health)}%`,
        centerX,
        this.y - 20
      );
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(centerX - 25, this.y - 15, 50, 6);

      ctx.fillStyle =
        this.health > 60 ? "#22c55e" :
          this.health > 30 ? "#facc15" :
            "#ef4444";
      ctx.fillRect(
        centerX - 25,
        this.y - 15,
        50 * (this.health / this.maxHealth),
        6
      );

      // Interaction scan pulse on floor
      if (this.animState === INTERACT) {
        this.drawInteractionPulse(ctx, centerX, footY - 8);
      }

      // Character rig rooted near torso center
      ctx.save();
      ctx.translate(centerX, footY - 24 + bounceY);
      ctx.rotate(this.leanAngle);

      this.drawLegs(ctx);
      this.drawBackArm(ctx);
      this.drawTorso(ctx);
      this.drawHead(ctx);
      this.drawFrontArm(ctx);

      ctx.restore();
    }

    drawTrailParticles(ctx) {
      if (this.trailParticles.length === 0) return;
      ctx.save();
      for (const p of this.trailParticles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = `rgba(52, 211, 153, ${alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawInteractionPulse(ctx, x, y) {
      const progress = 1 - this.interactTimer / this.interactDuration;
      const radius = 20 + progress * 56;
      const alpha = Math.max(0, 1 - progress);

      ctx.save();
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.85})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(103, 232, 249, ${alpha * 0.55})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.68, radius * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawLegs(ctx) {
      const { WALK, RUN } = AIRobotLab.PLAYER_ANIM_STATES;
      const isMoving = this.animState === WALK || this.animState === RUN;
      const amp = this.animState === RUN ? 0.72 : this.animState === WALK ? 0.42 : 0;

      const leftSwing = isMoving ? Math.sin(this.walkCycle) * amp : 0;
      const rightSwing = isMoving ? -Math.sin(this.walkCycle) * amp : 0;

      this.drawSingleLeg(ctx, -9, 6, leftSwing, "#334155");
      this.drawSingleLeg(ctx, 9, 6, rightSwing, "#475569");
    }

    drawSingleLeg(ctx, offsetX, offsetY, angle, legColor) {
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.rotate(angle);

      ctx.fillStyle = legColor;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-4.5, 0, 9, 15, 4);
      ctx.fill();
      ctx.stroke();

      // Robotic boot
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(-6, 11, 13, 7, 3.5);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    drawBackArm(ctx) {
      const { WALK, RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;
      let angle = Math.sin(this.elapsedTime * 2.4) * 0.06;
      if (this.animState === WALK) {
        angle = Math.sin(this.walkCycle) * 0.42;
      } else if (this.animState === RUN) {
        angle = Math.sin(this.walkCycle) * 0.75;
      } else if (this.animState === INTERACT) {
        angle = 0.2;
      }

      ctx.save();
      ctx.translate(-this.facing * 20, -10);
      ctx.rotate(angle);
      this.drawArmSegment(ctx, false);
      ctx.restore();
    }

    drawFrontArm(ctx) {
      const { WALK, RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;
      let angle = -Math.sin(this.elapsedTime * 2.4) * 0.06;
      if (this.animState === WALK) {
        angle = -Math.sin(this.walkCycle) * 0.42;
      } else if (this.animState === RUN) {
        angle = -Math.sin(this.walkCycle) * 0.75;
      } else if (this.animState === INTERACT) {
        const p = 1 - this.interactTimer / this.interactDuration;
        angle = -this.facing * (1.25 + Math.sin(p * Math.PI * 2) * 0.25);
      }

      ctx.save();
      ctx.translate(this.facing * 20, -10);
      ctx.rotate(angle);
      this.drawArmSegment(ctx, this.animState === INTERACT);
      ctx.restore();
    }

    drawArmSegment(ctx, emitGlow) {
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-4, 0, 8, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = emitGlow ? "#34d399" : "#1e293b";
      ctx.strokeStyle = emitGlow ? "#6ee7b7" : "#67e8f9";
      ctx.lineWidth = 1.6;
      if (emitGlow) {
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(0, 20, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    drawTorso(ctx) {
      ctx.save();

      const grad = ctx.createLinearGradient(-18, -16, 18, 14);
      grad.addColorStop(0, "#f8fafc");
      grad.addColorStop(1, "#cbd5e1");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -15, 36, 28, 9);
      ctx.fill();
      ctx.stroke();

      // Chest core indicator
      const { RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;
      const coreColor =
        this.animState === INTERACT || this.animState === RUN
          ? "#34d399"
          : "#38bdf8";

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(-10, -9, 20, 16, 5);
      ctx.fill();

      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 10;
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    drawHead(ctx) {
      ctx.save();
      ctx.translate(0, -34);

      const { RUN, INTERACT } = AIRobotLab.PLAYER_ANIM_STATES;

      // Antenna
      const antennaTilt =
        -this.leanAngle * 1.4 + Math.sin(this.elapsedTime * 3.5) * 0.08;
      ctx.save();
      ctx.rotate(antennaTilt);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, -27);
      ctx.stroke();

      const orbColor =
        this.animState === INTERACT
          ? "#34d399"
          : this.animState === RUN
            ? "#6ee7b7"
            : "#22d3ee";
      ctx.shadowColor = orbColor;
      ctx.shadowBlur = this.animState === INTERACT ? 18 : 10;
      ctx.fillStyle = orbColor;
      ctx.beginPath();
      ctx.arc(0, -29, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Head shell
      const headGrad = ctx.createLinearGradient(-23, -16, 23, 18);
      headGrad.addColorStop(0, "#ffffff");
      headGrad.addColorStop(1, "#cbd5e1");

      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-23, -16, 46, 33, 12);
      ctx.fill();
      ctx.stroke();

      // Visor
      ctx.fillStyle = "#081226";
      ctx.strokeStyle = "rgba(103, 232, 249, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-17, -10, 34, 21, 7);
      ctx.fill();
      ctx.stroke();

      // Expressive eyes shifted toward facing direction
      const lookX = this.facing * 2.5;
      const eyeColor =
        this.animState === INTERACT || this.animState === RUN
          ? "#34d399"
          : "#67e8f9";

      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = 8;

      if (this.animState === INTERACT || (this.isBlinking && Math.sin(this.blinkProgress * Math.PI) > 0.35)) {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        for (const ex of [-7, 7]) {
          ctx.beginPath();
          ctx.arc(ex + lookX, 1, 4, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = eyeColor;
        const eyeH = this.animState === RUN ? 4.2 : 5.2;
        for (const ex of [-7, 7]) {
          ctx.beginPath();
          ctx.ellipse(ex + lookX, 0, 3.6, eyeH, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }

  AIRobotLab.RobotPlayer = RobotPlayer;
})();
