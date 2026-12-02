(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  const DIFFICULTY_COLORS = Object.freeze({
    Easy: "#34d399",
    Medium: "#fbbf24",
    Hard: "#f472b6",
  });

  const OPTION_LETTERS = ["A", "B", "C", "D"];

  /**
   * Interactive Canvas Question Panel for AI Robot Lab.
   * Reuses UIButton and drawGlassPanel, integrates directly with QuestionManager,
   * supports mouse & keyboard selection, feedback, score updates, Next Question,
   * duplicate answer prevention, close/return, and completion handling.
   */
  class QuestionPanel {
    /**
     * @param {Object} deps
     * @param {AIRobotLab.QuestionManager} deps.questionManager
     * @param {AIRobotLab.SoundManager} deps.soundManager
     * @param {function():number} deps.getLevelId
     * @param {function():number} deps.getScore
     * @param {function(number):void} deps.onScoreAdd
     * @param {function():void} deps.onResetSession
     * @param {function():void} [deps.onClose]
     */
    constructor(deps) {
      this.questionManager = deps.questionManager;
      this.sound = deps.soundManager;
      this.getLevelId = deps.getLevelId;
      this.getScore = deps.getScore;
      this.onScoreAdd = deps.onScoreAdd;
      this.onResetSession = deps.onResetSession;
      this.onClose = deps.onClose || null;

      this.isOpen = false;
      this.isCompleted = false;
      this.activeStation = null;
      this.currentQuestion = null;
      this.answerResult = null;
      this.selectedOptionIndex = -1;
      this.focusedButtonIndex = 0;

      this.bounds = { x: 185, y: 128, width: 910, height: 526 };
      this.optionButtons = this.createOptionButtons();
      this.closeTopButton = this.createCloseTopButton();
      this.nextButton = this.createNextButton();
      this.closeFooterButton = this.createCloseFooterButton();
      this.closeCompletedButton = this.createCloseCompletedButton();
      this.resetSessionButton = this.createResetSessionButton();
    }

    createOptionButtons() {
      const buttons = [];
      for (let i = 0; i < 4; i += 1) {
        const index = i;
        buttons.push(
          new AIRobotLab.UIButton({
            id: `question-option-${index}`,
            label: () => this.getOptionLabel(index),
            x: 225,
            y: 294 + index * 54,
            width: 830,
            height: 46,
            fontSize: 16,
            accentColor: () => this.getOptionColor(index),
            onClick: () => this.selectOption(index),
          })
        );
      }
      return buttons;
    }

    createCloseTopButton() {
      return new AIRobotLab.UIButton({
        id: "question-close-top",
        label: "CLOSE [ESC]",
        x: 942,
        y: 146,
        width: 132,
        height: 34,
        fontSize: 12,
        accentColor: "#94a3b8",
        onClick: () => this.close(),
      });
    }

    createNextButton() {
      return new AIRobotLab.UIButton({
        id: "question-next",
        label: () =>
          this.getRemainingForLevel() > 0
            ? "NEXT QUESTION"
            : "FINISH & SUMMARY",
        x: 646,
        y: 590,
        width: 244,
        height: 46,
        fontSize: 16,
        accentColor: "#34d399",
        primary: true,
        onClick: () => this.nextQuestion(),
      });
    }

    createCloseFooterButton() {
      return new AIRobotLab.UIButton({
        id: "question-close-footer",
        label: "CLOSE PANEL",
        x: 906,
        y: 590,
        width: 150,
        height: 46,
        fontSize: 15,
        accentColor: "#38bdf8",
        onClick: () => this.close(),
      });
    }

    createCloseCompletedButton() {
      return new AIRobotLab.UIButton({
        id: "question-close-completed",
        label: "CLOSE PANEL",
        x: 685,
        y: 472,
        width: 190,
        height: 52,
        fontSize: 15,
        accentColor: "#38bdf8",
        onClick: () => this.close(),
      });
    }

    createResetSessionButton() {
      return new AIRobotLab.UIButton({
        id: "question-reset-session",
        label: "PLAY QUESTIONS AGAIN",
        x: 405,
        y: 472,
        width: 260,
        height: 52,
        fontSize: 16,
        accentColor: "#34d399",
        primary: true,
        onClick: () => {
          this.sound.playStart();
          this.onResetSession();
          this.isCompleted = false;
          this.currentQuestion = null;
          this.answerResult = null;
          this.selectedOptionIndex = -1;
          this.loadNextQuestion();
        },
      });
    }

    getRemainingForLevel() {
      return this.questionManager.getRemainingCount({
        level: this.getLevelId(),
      });
    }

    getAnsweredForLevel() {
      const total = this.questionManager.getQuestions({
        level: this.getLevelId(),
      }).length;
      return total - this.getRemainingForLevel();
    }

    getOptionLabel(index) {
      if (!this.currentQuestion) return "";
      const text = this.currentQuestion.options[index] || "";
      return `[${index + 1}]  ${OPTION_LETTERS[index]}.  ${text}`;
    }

    getOptionColor(index) {
      if (!this.answerResult) {
        return "#38bdf8";
      }
      if (index === this.answerResult.correctIndex) {
        return "#34d399";
      }
      if (
        index === this.selectedOptionIndex &&
        !this.answerResult.isCorrect
      ) {
        return "#f87171";
      }
      return "rgba(148, 163, 184, 0.45)";
    }

    /**
     * Opens the panel for the given station, keeping an unanswered question active
     * or loading the next unused question (or completion summary if exhausted).
     * @param {AIRobotLab.QuestionStation|null} station
     */
    open(station = null) {
      this.activeStation = station;
      this.isOpen = true;
      this.sound.playPanelOpen();

      // If previous question was already answered, advance cleanly on reopen
      if (this.currentQuestion && this.answerResult) {
        this.currentQuestion = null;
        this.answerResult = null;
        this.selectedOptionIndex = -1;
      }

      if (!this.currentQuestion) {
        this.loadNextQuestion();
      }

      this.focusedButtonIndex = 0;
      this.syncFocus();
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.resetButtonStates();
      this.sound.playPanelClose();
      if (this.onClose) {
        this.onClose();
      }
    }

    resetForNewPlaySession() {
      this.isOpen = false;
      this.isCompleted = false;
      this.activeStation = null;
      this.currentQuestion = null;
      this.answerResult = null;
      this.selectedOptionIndex = -1;
      this.focusedButtonIndex = 0;
      this.resetButtonStates();
    }

    loadNextQuestion() {
      this.answerResult = null;
      this.selectedOptionIndex = -1;

      const next = this.questionManager.getRandomQuestion({
        level: this.getLevelId(),
      });

      if (!next) {
        this.currentQuestion = null;
        this.isCompleted = true;
        this.focusedButtonIndex = 0;
        this.syncFocus();
        return false;
      }

      this.currentQuestion = next;
      this.isCompleted = false;
      this.focusedButtonIndex = 0;
      this.syncFocus();
      return true;
    }

    /**
     * Submits the selected option index to QuestionManager once per question.
     * @param {number} index
     * @returns {Object|null}
     */
    selectOption(index) {
      if (!this.isOpen || this.isCompleted || !this.currentQuestion) {
        return null;
      }

      // Prevent answering the same question multiple times
      if (this.answerResult !== null) {
        return null;
      }

      if (index < 0 || index > 3) {
        return null;
      }

      this.selectedOptionIndex = index;
      const result = this.questionManager.checkAnswer(
        this.currentQuestion,
        index
      );
      this.answerResult = result;

      if (result.valid && !result.alreadyAnswered) {
        if (result.isCorrect) {
          this.onScoreAdd(10);
          this.sound.playCorrect();
        } else {
          this.sound.playIncorrect();
        }
      }

      this.focusedButtonIndex = 0;
      this.syncFocus();
      return result;
    }

    nextQuestion() {
      if (!this.isOpen || this.isCompleted) return false;
      if (!this.answerResult) return false;
      this.sound.playClick();
      return this.loadNextQuestion();
    }

    getActiveButtons() {
      if (!this.isOpen) return [];

      if (this.isCompleted) {
        return [
          this.resetSessionButton,
          this.closeCompletedButton,
          this.closeTopButton,
        ];
      }

      const list = [...this.optionButtons];
      if (this.answerResult) {
        list.push(this.nextButton);
      }
      list.push(this.closeFooterButton, this.closeTopButton);
      return list;
    }

    getNavigableButtons() {
      if (this.isCompleted) {
        return [this.resetSessionButton, this.closeCompletedButton];
      }
      if (this.answerResult) {
        return [this.nextButton, this.closeFooterButton];
      }
      return this.optionButtons;
    }

    resetButtonStates() {
      const all = [
        ...this.optionButtons,
        this.closeTopButton,
        this.nextButton,
        this.closeFooterButton,
        this.closeCompletedButton,
        this.resetSessionButton,
      ];
      for (const btn of all) {
        btn.hovered = false;
        btn.focused = false;
        btn.pressed = false;
      }
    }

    syncFocus() {
      const all = this.getActiveButtons();
      for (const btn of all) {
        btn.focused = false;
      }
      const nav = this.getNavigableButtons();
      if (nav.length > 0 && this.focusedButtonIndex >= 0) {
        const clamped = this.focusedButtonIndex % nav.length;
        nav[clamped].focused = true;
      }
    }

    handlePointerMove(x, y) {
      if (!this.isOpen) return false;
      const buttons = this.getActiveButtons();
      let hovering = false;
      for (const btn of buttons) {
        const over = btn.contains(x, y);
        btn.hovered = over;
        if (over) {
          hovering = true;
          btn.focused = false;
        }
      }
      return hovering;
    }

    handlePointerDown(x, y) {
      if (!this.isOpen) return false;
      const buttons = this.getActiveButtons();
      for (const btn of buttons) {
        btn.pressed = btn.contains(x, y);
      }
      return true;
    }

    handlePointerUp(x, y) {
      if (!this.isOpen) return false;
      const buttons = this.getActiveButtons();
      for (const btn of buttons) {
        const wasPressed = btn.pressed;
        btn.pressed = false;
        if (wasPressed && btn.contains(x, y)) {
          btn.onClick();
          return true;
        }
      }
      return false;
    }

    handleKeyDown(key) {
      if (!this.isOpen) return false;

      if (key === "Escape") {
        this.close();
        return true;
      }

      // Direct 1-4 selection for answer options
      if (!this.isCompleted && !this.answerResult) {
        if (key >= "1" && key <= "4") {
          this.selectOption(Number(key) - 1);
          return true;
        }
      }

      const nav = this.getNavigableButtons();
      if (nav.length === 0) return false;

      if (key === "ArrowDown" || key === "ArrowRight" || key === "s" || key === "S" || key === "d" || key === "D") {
        this.focusedButtonIndex = (this.focusedButtonIndex + 1) % nav.length;
        this.syncFocus();
        this.sound.playHover();
        return true;
      }

      if (key === "ArrowUp" || key === "ArrowLeft" || key === "w" || key === "W" || key === "a" || key === "A") {
        this.focusedButtonIndex =
          (this.focusedButtonIndex - 1 + nav.length) % nav.length;
        this.syncFocus();
        this.sound.playHover();
        return true;
      }

      if (key === "Enter" || key === " ") {
        const idx =
          this.focusedButtonIndex >= 0
            ? this.focusedButtonIndex % nav.length
            : 0;
        if (nav[idx]) {
          nav[idx].onClick();
          return true;
        }
      }

      return true;
    }

    update(dt) {
      if (!this.isOpen) return;
      for (const btn of this.getActiveButtons()) {
        btn.update(dt);
      }
    }

    render(ctx, width, height) {
      if (!this.isOpen) return;

      // Backdrop dim
      ctx.save();
      ctx.fillStyle = "rgba(4, 9, 20, 0.72)";
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      const { x, y, width: pw, height: ph } = this.bounds;
      const accent = this.isCompleted ? "#34d399" : "#38bdf8";
      AIRobotLab.drawGlassPanel(ctx, x, y, pw, ph, accent);

      this.closeTopButton.render(ctx);

      if (this.isCompleted) {
        this.renderCompletedState(ctx);
      } else if (this.currentQuestion) {
        this.renderQuestionState(ctx);
      }
    }

    renderQuestionState(ctx) {
      const q = this.currentQuestion;
      const { x, y } = this.bounds;
      const diffColor = DIFFICULTY_COLORS[q.difficulty] || "#38bdf8";
      const stats = this.questionManager.getStats();
      const remaining = this.getRemainingForLevel();
      const stationName = this.activeStation
        ? this.activeStation.label
        : "AI TERMINAL";

      ctx.save();
      // Header metadata
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#67e8f9";
      ctx.font = '700 13px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `${stationName}  •  SECTOR 0${q.level}  •  ${q.category.toUpperCase()}`,
        x + 38,
        y + 34
      );

      // Difficulty pill
      ctx.fillStyle = "rgba(15, 29, 54, 0.9)";
      ctx.strokeStyle = diffColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x + 38, y + 50, 96, 24, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = diffColor;
      ctx.textAlign = "center";
      ctx.font = '700 11px "Consolas", "Courier New", monospace';
      ctx.fillText(q.difficulty.toUpperCase(), x + 86, y + 63);

      // Score + Answered + Remaining counters
      ctx.textAlign = "right";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '700 13px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `SCORE: ${this.getScore()}   •   ANSWERED: ${stats.answeredCount}   •   REMAINING: ${remaining}`,
        x + 738,
        y + 63
      );

      // Question prompt
      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 22px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      this.wrapText(ctx, q.prompt, x + 40, y + 108, 820, 30);

      ctx.restore();

      // Render 4 answer option buttons
      for (const btn of this.optionButtons) {
        btn.render(ctx);
      }

      // Render feedback banner if answered
      if (this.answerResult) {
        this.renderFeedbackBanner(ctx);
        this.nextButton.render(ctx);
      } else {
        ctx.save();
        ctx.textAlign = "left";
        ctx.fillStyle = "#94a3b8";
        ctx.font = '600 13px "Consolas", "Courier New", monospace';
        ctx.fillText(
          "SELECT AN OPTION WITH MOUSE OR KEYS [1-4] / [ARROWS + ENTER]",
          x + 40,
          y + 485
        );
        ctx.restore();
      }

      this.closeFooterButton.render(ctx);
    }

    renderFeedbackBanner(ctx) {
      const { x, y } = this.bounds;
      const res = this.answerResult;
      const isCorrect = res.isCorrect;
      const color = isCorrect ? "#34d399" : "#f87171";
      const bg = isCorrect
        ? "rgba(16, 185, 129, 0.14)"
        : "rgba(248, 113, 113, 0.14)";
      const title = isCorrect
        ? "CORRECT! +10 PTS"
        : `INCORRECT — Correct Answer: ${OPTION_LETTERS[res.correctIndex]}`;

      ctx.save();
      ctx.fillStyle = bg;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x + 40, y + 388, 830, 62, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.font = '700 14px "Consolas", "Courier New", monospace';
      ctx.fillText(title, x + 56, y + 408);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = '400 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      this.wrapText(
        ctx,
        res.explanation || "",
        x + 56,
        y + 431,
        800,
        18
      );
      ctx.restore();
    }

    renderCompletedState(ctx) {
      const centerX = this.bounds.x + this.bounds.width / 2;
      const stats = this.questionManager.getStats();
      const levelId = this.getLevelId();

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#34d399";
      ctx.font = '700 14px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `SECTOR 0${levelId} // ALL QUESTIONS COMPLETED`,
        centerX,
        this.bounds.y + 84
      );

      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 34px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      ctx.fillText("AI TRAINING SESSION COMPLETE", centerX, this.bounds.y + 136);

      // Summary stats card
      ctx.fillStyle = "rgba(15, 29, 54, 0.88)";
      ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(centerX - 280, this.bounds.y + 186, 560, 126, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#67e8f9";
      ctx.font = '700 22px "Consolas", "Courier New", monospace';
      ctx.fillText(`FINAL SCORE: ${this.getScore()}`, centerX, this.bounds.y + 224);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = '600 16px "Consolas", "Courier New", monospace';
      ctx.fillText(
        `CORRECT: ${stats.correctCount}   •   ANSWERED: ${stats.answeredCount}   •   ACCURACY: ${stats.accuracy}%`,
        centerX,
        this.bounds.y + 272
      );

      ctx.restore();

      this.resetSessionButton.render(ctx);
      this.closeCompletedButton.render(ctx);
    }

    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = String(text).split(" ");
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

  AIRobotLab.QuestionPanel = QuestionPanel;
})();
