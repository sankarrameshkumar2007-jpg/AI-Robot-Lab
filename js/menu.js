(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Manages the Main Menu, How To Play, Level Select, and Playing preview states.
   */
  class MenuController {
    /**
     * @param {Object} deps
     * @param {Object} deps.soundManager
     * @param {function(string):void} deps.onStateChange
     * @param {function(number):void} deps.onSelectLevel
     * @param {function():string} deps.getState
     * @param {function():number} deps.getSelectedLevelId
     */
    constructor(deps) {
      this.sound = deps.soundManager;
      this.onStateChange = deps.onStateChange;
      this.onSelectLevel = deps.onSelectLevel;
      this.getState = deps.getState;
      this.getSelectedLevelId = deps.getSelectedLevelId;

      this.elapsedTime = 0;
      this.focusedIndex = -1;
      this.activeHoveredId = null;

      this.robot = new AIRobotLab.CuteRobot(355, 385, 1.05);
      this.previewRobot = new AIRobotLab.CuteRobot(640, 365, 0.92);

      this.buttonsByState = this.createButtons();
    }

    createButtons() {
      const { GAME_STATES, LEVELS } = AIRobotLab;

      const menuButtons = [
        new AIRobotLab.UIButton({
          id: "start-game",
          label: "START GAME",
          sublabel: () => {
            const level = this.getSelectedLevel();
            return `LAUNCH ${level.code} // ${level.name.toUpperCase()}`;
          },
          x: 685,
          y: 256,
          width: 410,
          height: 66,
          accentColor: "#38bdf8",
          primary: true,
          onClick: () => {
            this.sound.playStart();
            this.onStateChange(GAME_STATES.PLAYING);
          },
        }),
        new AIRobotLab.UIButton({
          id: "how-to-play",
          label: "HOW TO PLAY",
          sublabel: "VIEW LAB CONTROLS & OBJECTIVES",
          x: 685,
          y: 338,
          width: 410,
          height: 64,
          accentColor: "#818cf8",
          onClick: () => {
            this.sound.playClick();
            this.onStateChange(GAME_STATES.HOW_TO_PLAY);
          },
        }),
        new AIRobotLab.UIButton({
          id: "level-select",
          label: "LEVEL SELECT",
          sublabel: () => {
            const level = this.getSelectedLevel();
            return `CURRENT: ${level.code} — ${level.name.toUpperCase()}`;
          },
          x: 685,
          y: 418,
          width: 410,
          height: 64,
          accentColor: "#22d3ee",
          onClick: () => {
            this.sound.playClick();
            this.onStateChange(GAME_STATES.LEVEL_SELECT);
          },
        }),
        new AIRobotLab.UIButton({
          id: "sound-toggle",
          label: () =>
            this.sound.isEnabled() ? "SOUND: ON" : "SOUND: OFF",
          sublabel: () =>
            this.sound.isEnabled()
              ? "AUDIO SYNTHESIS ACTIVE"
              : "AUDIO MUTED — CLICK TO ENABLE",
          x: 685,
          y: 498,
          width: 410,
          height: 64,
          accentColor: () =>
            this.sound.isEnabled() ? "#34d399" : "#fbbf24",
          onClick: () => {
            this.sound.toggle();
          },
        }),
      ];

      const howToPlayButtons = [
        new AIRobotLab.UIButton({
          id: "back-from-help",
          label: "BACK TO MENU",
          x: 500,
          y: 576,
          width: 280,
          height: 56,
          accentColor: "#38bdf8",
          primary: true,
          onClick: () => {
            this.sound.playBack();
            this.onStateChange(GAME_STATES.MENU);
          },
        }),
      ];

      const levelCards = LEVELS.map((level, index) => {
        const isTopRow = index < 3;
        const cardWidth = 276;
        const cardHeight = 104;
        const x = isTopRow
          ? 206 + index * (cardWidth + 20)
          : 352 + (index - 3) * (cardWidth + 24);
        const y = isTopRow ? 250 : 376;

        return new AIRobotLab.UIButton({
          id: `level-${level.id}`,
          label: level.name.toUpperCase(),
          sublabel: () => {
            const selected = this.getSelectedLevelId() === level.id;
            return `${level.code} • ${level.difficulty} • ${selected ? "SELECTED" : "SELECT"}`;
          },
          x,
          y,
          width: cardWidth,
          height: cardHeight,
          fontSize: 17,
          accentColor: () =>
            this.getSelectedLevelId() === level.id ? "#34d399" : level.accent,
          primary: false,
          onClick: () => {
            this.onSelectLevel(level.id);
            this.sound.playClick();
          },
        });
      });

      const levelSelectButtons = [
        ...levelCards,
        new AIRobotLab.UIButton({
          id: "launch-selected-level",
          label: "START SELECTED LEVEL",
          x: 655,
          y: 548,
          width: 340,
          height: 58,
          accentColor: "#34d399",
          primary: true,
          onClick: () => {
            this.sound.playStart();
            this.onStateChange(GAME_STATES.PLAYING);
          },
        }),
        new AIRobotLab.UIButton({
          id: "back-from-levels",
          label: "BACK TO MENU",
          x: 285,
          y: 548,
          width: 340,
          height: 58,
          accentColor: "#38bdf8",
          onClick: () => {
            this.sound.playBack();
            this.onStateChange(GAME_STATES.MENU);
          },
        }),
      ];

      const playingButtons = [
        new AIRobotLab.UIButton({
          id: "playing-sound-toggle",
          label: () =>
            this.sound.isEnabled() ? "SOUND: ON" : "SOUND: OFF",
          x: 825,
          y: 54,
          width: 190,
          height: 46,
          accentColor: () =>
            this.sound.isEnabled() ? "#34d399" : "#fbbf24",
          onClick: () => {
            this.sound.toggle();
          },
        }),
        new AIRobotLab.UIButton({
          id: "back-from-playing",
          label: "MAIN MENU",
          x: 1035,
          y: 54,
          width: 190,
          height: 46,
          accentColor: "#38bdf8",
          primary: true,
          onClick: () => {
            this.sound.playBack();
            this.onStateChange(GAME_STATES.MENU);
          },
        }),
      ];

      return {
        [GAME_STATES.MENU]: menuButtons,
        [GAME_STATES.HOW_TO_PLAY]: howToPlayButtons,
        [GAME_STATES.LEVEL_SELECT]: levelSelectButtons,
        [GAME_STATES.PLAYING]: playingButtons,
      };
    }

    getSelectedLevel() {
      const id = this.getSelectedLevelId();
      return (
        AIRobotLab.LEVELS.find((lvl) => lvl.id === id) || AIRobotLab.LEVELS[0]
      );
    }

    getActiveButtons() {
      return this.buttonsByState[this.getState()] || [];
    }

    resetInteractionState() {
      this.focusedIndex = -1;
      this.activeHoveredId = null;
      for (const list of Object.values(this.buttonsByState)) {
        for (const btn of list) {
          btn.hovered = false;
          btn.focused = false;
          btn.pressed = false;
        }
      }
      this.robot.setExcited(false);
    }

    handlePointerMove(x, y) {
      this.robot.setPointerTarget(x, y);
      this.previewRobot.setPointerTarget(x, y);

      const buttons = this.getActiveButtons();
      let hoveredBtn = null;

      for (const btn of buttons) {
        const isOver = btn.contains(x, y);
        btn.hovered = isOver;
        if (isOver) {
          hoveredBtn = btn;
          btn.focused = false;
        }
      }

      if (hoveredBtn && hoveredBtn.id !== this.activeHoveredId) {
        this.activeHoveredId = hoveredBtn.id;
        this.sound.playHover();
      } else if (!hoveredBtn) {
        this.activeHoveredId = null;
      }

      this.robot.setExcited(Boolean(hoveredBtn));
      return Boolean(hoveredBtn);
    }

    handlePointerDown(x, y) {
      const buttons = this.getActiveButtons();
      for (const btn of buttons) {
        btn.pressed = btn.contains(x, y);
      }
    }

    handlePointerUp(x, y) {
      const buttons = this.getActiveButtons();
      let triggered = false;
      for (const btn of buttons) {
        const wasPressed = btn.pressed;
        btn.pressed = false;
        if (wasPressed && btn.contains(x, y)) {
          btn.onClick();
          triggered = true;
          break;
        }
      }
      return triggered;
    }

    handleKeyDown(key) {
      const { GAME_STATES } = AIRobotLab;
      const state = this.getState();
      const buttons = this.getActiveButtons();

      if (key === "Escape" && state !== GAME_STATES.MENU) {
        this.sound.playBack();
        this.onStateChange(GAME_STATES.MENU);
        return true;
      }

      if (key === "m" || key === "M") {
        this.sound.toggle();
        return true;
      }

      // In PLAYING state, movement/interaction keys belong to RobotPlayer
      if (state === GAME_STATES.PLAYING) {
        return false;
      }

      if (buttons.length === 0) return false;

      if (key === "ArrowDown" || key === "ArrowRight" || key === "Tab") {
        this.focusedIndex = (this.focusedIndex + 1) % buttons.length;
        this.syncFocus(buttons);
        this.sound.playHover();
        return true;
      }

      if (key === "ArrowUp" || key === "ArrowLeft") {
        this.focusedIndex =
          (this.focusedIndex - 1 + buttons.length) % buttons.length;
        this.syncFocus(buttons);
        this.sound.playHover();
        return true;
      }

      if (key === "Enter" || key === " ") {
        const target =
          this.focusedIndex >= 0
            ? buttons[this.focusedIndex]
            : buttons.find((b) => b.primary) || buttons[0];
        if (target) {
          target.onClick();
          return true;
        }
      }

      return false;
    }

    syncFocus(buttons) {
      buttons.forEach((btn, idx) => {
        btn.focused = idx === this.focusedIndex;
      });
      this.robot.setExcited(this.focusedIndex >= 0);
    }

    update(dt) {
      this.elapsedTime += dt;
      this.robot.update(dt);
      this.previewRobot.update(dt);

      const buttons = this.getActiveButtons();
      for (const btn of buttons) {
        btn.update(dt);
      }
    }

    render(ctx, width, height, extras = null) {
      const { GAME_STATES } = AIRobotLab;
      const state = this.getState();

      if (state === GAME_STATES.MENU) {
        this.renderMainMenu(ctx, width, height);
      } else if (state === GAME_STATES.HOW_TO_PLAY) {
        this.renderHowToPlay(ctx, width, height);
      } else if (state === GAME_STATES.LEVEL_SELECT) {
        this.renderLevelSelect(ctx, width, height);
      } else if (state === GAME_STATES.PLAYING) {
        this.renderPlayingState(ctx, width, height, extras);
      }
    }

    renderHeaderTitle(ctx, centerX, y, title, subtitle) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Unit badge pill
      ctx.fillStyle = "rgba(14, 165, 233, 0.16)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(centerX - 180, y - 58, 360, 26, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#67e8f9";
      ctx.font = '600 12px "Consolas", "Courier New", monospace';
      ctx.fillText(subtitle, centerX, y - 44);

      // Glowing main title
      const glowPulse = 16 + 8 * Math.sin(this.elapsedTime * 2.4);
      ctx.shadowColor = "rgba(56, 189, 248, 0.78)";
      ctx.shadowBlur = glowPulse;
      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 58px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(title, centerX, y + 2);

      // Subtle cyan underline bar
      ctx.shadowBlur = 10;
      const lineGrad = ctx.createLinearGradient(
        centerX - 230,
        0,
        centerX + 230,
        0
      );
      lineGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      lineGrad.addColorStop(0.5, "#38bdf8");
      lineGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = lineGrad;
      ctx.fillRect(centerX - 230, y + 36, 460, 3);

      ctx.restore();
    }

    renderMainMenu(ctx, width) {
      const { CONFIG } = AIRobotLab;

      this.renderHeaderTitle(
        ctx,
        width / 2,
        120,
        CONFIG.TITLE,
        CONFIG.UNIT_CODE
      );

      // Left showcase: Cute animated robot on holographic pad
      this.robot.render(ctx);

      // Robot telemetry caption
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(103, 232, 249, 0.85)";
      ctx.font = '600 13px "Consolas", "Courier New", monospace';
      ctx.fillText("UNIT-01 // STATUS: ONLINE & READY", 355, 575);
      ctx.restore();

      // Right command console panel
      AIRobotLab.drawGlassPanel(ctx, 648, 212, 484, 382, "#38bdf8");

      ctx.save();
      ctx.textAlign = "left";
      ctx.fillStyle = "#94a3b8";
      ctx.font = '600 12px "Consolas", "Courier New", monospace';
      ctx.fillText("COMMAND TERMINAL // SELECT OPERATION", 685, 238);
      ctx.restore();

      for (const btn of this.getActiveButtons()) {
        btn.render(ctx);
      }

      // Bottom subtle hint bar
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
      ctx.font = '500 13px "Consolas", "Courier New", monospace';
      ctx.fillText(
        "CLICK A BUTTON OR USE ARROW KEYS + ENTER   •   PRESS [M] TO TOGGLE SOUND",
        width / 2,
        666
      );
      ctx.restore();
    }

    renderHowToPlay(ctx, width) {
      this.renderHeaderTitle(
        ctx,
        width / 2,
        106,
        "HOW TO PLAY",
        "AI ROBOT LAB // OPERATOR BRIEFING"
      );

      AIRobotLab.drawGlassPanel(ctx, 180, 188, 920, 360, "#818cf8");

      const cards = [
        {
          step: "01",
          title: "GUIDE YOUR AI ROBOT",
          desc: "Navigate your laboratory unit safely across high-tech test chambers and energy platforms.",
          color: "#38bdf8",
        },
        {
          step: "02",
          title: "SOLVE LAB PUZZLES",
          desc: "Activate logic nodes, avoid security laser grids, and unlock sealed laboratory sectors.",
          color: "#22d3ee",
        },
        {
          step: "03",
          title: "COLLECT DATA CORES",
          desc: "Gather neural cores to upgrade robot subsystems and reach the exit portal in each level.",
          color: "#34d399",
        },
      ];

      ctx.save();
      cards.forEach((card, index) => {
        const cx = 216 + index * 290;
        const cy = 224;
        const cw = 266;
        const ch = 224;

        ctx.fillStyle = "rgba(15, 28, 52, 0.85)";
        ctx.strokeStyle = card.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = card.color;
        ctx.font = '700 28px "Consolas", "Courier New", monospace';
        ctx.textAlign = "left";
        ctx.fillText(card.step, cx + 20, cy + 44);

        ctx.fillStyle = "#f8fafc";
        ctx.font = '700 17px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillText(card.title, cx + 20, cy + 84);

        ctx.fillStyle = "#cbd5e1";
        ctx.font = '400 15px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        this.wrapText(ctx, card.desc, cx + 20, cy + 118, cw - 40, 23);
      });

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = '600 14px "Consolas", "Courier New", monospace';
      ctx.fillText(
        "CONTROLS: ARROW KEYS / WASD TO MOVE   •   SPACE TO INTERACT   •   ESC TO RETURN",
        width / 2,
        504
      );
      ctx.restore();

      for (const btn of this.getActiveButtons()) {
        btn.render(ctx);
      }
    }

    renderLevelSelect(ctx, width) {
      this.renderHeaderTitle(
        ctx,
        width / 2,
        106,
        "LEVEL SELECT",
        "CHOOSE A LABORATORY SECTOR"
      );

      AIRobotLab.drawGlassPanel(ctx, 180, 188, 920, 444, "#22d3ee");

      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = '600 13px "Consolas", "Courier New", monospace';
      const selected = this.getSelectedLevel();
      ctx.fillText(
        `ACTIVE SECTOR: ${selected.code} — ${selected.name.toUpperCase()} (${selected.difficulty})`,
        width / 2,
        224
      );
      ctx.restore();

      for (const btn of this.getActiveButtons()) {
        btn.render(ctx);
      }
    }

    renderPlayingState(ctx, width, height, extras = null) {
      const level = this.getSelectedLevel();
      const player = extras && extras.player ? extras.player : null;
      const labProps = extras && extras.labProps ? extras.labProps : [];
      const questionStations =
        extras && extras.questionStations ? extras.questionStations : [];
      const questionPanel =
        extras && extras.questionPanel ? extras.questionPanel : null;
      const score = extras && typeof extras.score === "number" ? extras.score : 0;
      const answeredCount =
        extras && typeof extras.answeredCount === "number"
          ? extras.answeredCount
          : 0;
      const remainingCount =
        extras && typeof extras.remainingCount === "number"
          ? extras.remainingCount
          : extras && typeof extras.questionCount === "number"
            ? extras.questionCount
            : 0;
      const allCompleted =
        remainingCount === 0 &&
        (!questionPanel || !questionPanel.currentQuestion);
      const playBounds =
        extras && extras.playBounds
          ? extras.playBounds
          : { x: 48, y: 132, width: width - 96, height: 518 };

      // Top HUD bar
      AIRobotLab.drawGlassPanel(ctx, 44, 42, width - 88, 70, level.accent);

      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = level.accent;
      ctx.font = '700 13px "Consolas", "Courier New", monospace';
      ctx.fillText(`${level.code} // ${level.difficulty}`, 72, 64);

      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 22px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText(`AI ROBOT LAB — ${level.name}`, 72, 90);

      // Center HUD score & progress readout
      ctx.textAlign = "center";
      ctx.fillStyle = "#34d399";
      ctx.font = '700 15px "Consolas", "Courier New", monospace';
      ctx.fillText(`SCORE: ${score}`, 642, 63);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = '600 13px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `ANSWERED: ${answeredCount}  •  REMAINING: ${remainingCount}`,
        642,
        89
      );
      ctx.restore();

      // Playable laboratory bay floor
      ctx.save();
      ctx.fillStyle = "rgba(8, 17, 34, 0.62)";
      ctx.strokeStyle = level.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(
        playBounds.x,
        playBounds.y,
        playBounds.width,
        playBounds.height,
        14
      );
      ctx.fill();
      ctx.stroke();

      // Subtle chamber floor markings
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (
        let gx = playBounds.x + 64;
        gx < playBounds.x + playBounds.width;
        gx += 64
      ) {
        ctx.beginPath();
        ctx.moveTo(gx, playBounds.y + 8);
        ctx.lineTo(gx, playBounds.y + playBounds.height - 8);
        ctx.stroke();
      }
      for (
        let gy = playBounds.y + 64;
        gy < playBounds.y + playBounds.height;
        gy += 64
      ) {
        ctx.beginPath();
        ctx.moveTo(playBounds.x + 8, gy);
        ctx.lineTo(playBounds.x + playBounds.width - 8, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Static solid laboratory pillars (non-gameplay collision props)
      for (const prop of labProps) {
        this.renderLabProp(ctx, prop, level.accent);
      }

      // Interactive AI Question Stations
      for (const station of questionStations) {
        station.render(ctx, allCompleted);
      }

      // Animated Robot Player character
      if (player) {
        player.render(ctx);
      }

      // Bottom telemetry & controls bar
      ctx.save();
      const animLabel = player ? player.animState.toUpperCase() : "IDLE";
      const posLabel = player
        ? `${Math.round(player.x)}, ${Math.round(player.y)}`
        : "0, 0";
      const nearAnyStation = questionStations.some((s) => s.isPlayerNearby);

      ctx.textAlign = "left";
      ctx.fillStyle = "#67e8f9";
      ctx.font = '600 13px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `UNIT STATE: ${animLabel}  •  POS: (${posLabel})  •  SCORE: ${score}`,
        56,
        674
      );

      ctx.textAlign = "right";
      ctx.fillStyle = nearAnyStation ? "#34d399" : "rgba(148, 163, 184, 0.9)";
      ctx.fillText(
        nearAnyStation
          ? "NEAR AI TERMINAL — PRESS [E] OR [SPACE] TO INTERACT"
          : "WASD / ARROWS: MOVE  •  SHIFT: RUN  •  E / SPACE: INTERACT  •  ESC: MENU",
        width - 56,
        674
      );
      ctx.restore();

      for (const btn of this.getActiveButtons()) {
        btn.render(ctx);
      }

      if (questionPanel && questionPanel.isOpen) {
        questionPanel.render(ctx, width, height);
      }
    }

    renderLabProp(ctx, prop, accent) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 29, 54, 0.92)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(prop.x, prop.y, prop.width, prop.height, 10);
      ctx.fill();
      ctx.stroke();

      // Glowing core strip on pillar
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fillRect(prop.x + 10, prop.y + 14, prop.width - 20, prop.height - 28);

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(
        prop.x + prop.width / 2,
        prop.y + prop.height / 2,
        7,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = text.split(" ");
      let line = "";
      let currentY = y;

      for (let i = 0; i < words.length; i += 1) {
        const testLine = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(testLine).width > maxWidth && line) {
          ctx.fillText(line, x, currentY);
          line = words[i];
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      if (line) {
        ctx.fillText(line, x, currentY);
      }
    }
  }

  AIRobotLab.MenuController = MenuController;
})();
