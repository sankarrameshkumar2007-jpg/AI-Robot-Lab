(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Reusable question session manager with filtering, random selection,
   * duplicate prevention, answer checking, score tracking, and reset.
   */
  class QuestionManager {
    /**
     * @param {Array<Object>} [questions]
     */
    constructor(questions = AIRobotLab.QUESTION_BANK || []) {
      this.questions = this.validateQuestions(questions);
      this.questionMap = new Map(this.questions.map((q) => [q.id, q]));

      this.usedIds = new Set();
      this.answeredIds = new Set();
      this.correctCount = 0;
      this.incorrectCount = 0;
      this.history = [];
      this.currentQuestion = null;
    }

    validateQuestions(list) {
      if (!Array.isArray(list)) return [];
      const validDifficulties = new Set(
        Object.values(AIRobotLab.QUESTION_DIFFICULTIES || {
          EASY: "Easy",
          MEDIUM: "Medium",
          HARD: "Hard",
        })
      );

      return list.filter((q) => {
        if (!q || typeof q.id !== "string" || typeof q.prompt !== "string") {
          return false;
        }
        if (!Array.isArray(q.options) || q.options.length !== 4) {
          return false;
        }
        if (
          !Number.isInteger(q.correctIndex) ||
          q.correctIndex < 0 ||
          q.correctIndex > 3
        ) {
          return false;
        }
        if (!validDifficulties.has(q.difficulty)) {
          return false;
        }
        if (!Number.isInteger(q.level) || q.level < 1 || q.level > 5) {
          return false;
        }
        return true;
      });
    }

    /**
     * Returns questions matching optional level, difficulty, category, and unused filter.
     * @param {Object} [filters]
     * @param {number} [filters.level]
     * @param {string} [filters.difficulty]
     * @param {string} [filters.category]
     * @param {boolean} [filters.excludeUsed=false]
     * @returns {Array<Object>}
     */
    getQuestions(filters = {}) {
      const { level, difficulty, category, excludeUsed = false } = filters;

      return this.questions.filter((q) => {
        if (level !== undefined && level !== null && q.level !== level) {
          return false;
        }
        if (difficulty && q.difficulty !== difficulty) {
          return false;
        }
        if (category && q.category !== category) {
          return false;
        }
        if (excludeUsed && this.usedIds.has(q.id)) {
          return false;
        }
        return true;
      });
    }

    /**
     * Returns how many unused questions remain for the given filters.
     * @param {Object} [filters]
     * @returns {number}
     */
    getRemainingCount(filters = {}) {
      return this.getQuestions({ ...filters, excludeUsed: true }).length;
    }

    /**
     * Picks one random unused question matching the given filters and marks it used
     * to prevent duplicates within the current session.
     * @param {Object} [filters]
     * @returns {Object|null}
     */
    getRandomQuestion(filters = {}) {
      const pool = this.getQuestions({ ...filters, excludeUsed: true });
      if (pool.length === 0) {
        return null;
      }

      const index = Math.floor(Math.random() * pool.length);
      const selected = pool[index];
      this.usedIds.add(selected.id);
      this.currentQuestion = selected;
      return selected;
    }

    /**
     * Picks up to `count` unique random questions without duplicates.
     * @param {number} count
     * @param {Object} [filters]
     * @returns {Array<Object>}
     */
    getRandomQuestions(count, filters = {}) {
      const results = [];
      for (let i = 0; i < count; i += 1) {
        const q = this.getRandomQuestion(filters);
        if (!q) break;
        results.push(q);
      }
      return results;
    }

    /**
     * Checks an answer option index against a question (or question ID),
     * tracks correct/incorrect counts once per question per session, and returns feedback.
     * @param {Object|string} questionOrId
     * @param {number} selectedIndex
     * @returns {Object}
     */
    checkAnswer(questionOrId, selectedIndex) {
      const question =
        typeof questionOrId === "string"
          ? this.questionMap.get(questionOrId)
          : questionOrId;

      if (!question) {
        return {
          valid: false,
          isCorrect: false,
          correctIndex: -1,
          selectedIndex,
          alreadyAnswered: false,
          correctCount: this.correctCount,
          totalAnswered: this.history.length,
        };
      }

      const isCorrect = selectedIndex === question.correctIndex;
      const alreadyAnswered = this.answeredIds.has(question.id);

      if (!alreadyAnswered) {
        this.answeredIds.add(question.id);
        this.usedIds.add(question.id);
        if (isCorrect) {
          this.correctCount += 1;
        } else {
          this.incorrectCount += 1;
        }
        this.history.push({
          questionId: question.id,
          level: question.level,
          difficulty: question.difficulty,
          category: question.category,
          selectedIndex,
          correctIndex: question.correctIndex,
          isCorrect,
        });
      }

      return {
        valid: true,
        questionId: question.id,
        isCorrect,
        correctIndex: question.correctIndex,
        selectedIndex,
        alreadyAnswered,
        explanation: question.explanation || "",
        correctCount: this.correctCount,
        incorrectCount: this.incorrectCount,
        totalAnswered: this.history.length,
      };
    }

    getCorrectCount() {
      return this.correctCount;
    }

    getTotalAnswered() {
      return this.history.length;
    }

    getAccuracy() {
      if (this.history.length === 0) return 0;
      return Math.round((this.correctCount / this.history.length) * 100);
    }

    getStats() {
      return {
        totalAvailable: this.questions.length,
        usedCount: this.usedIds.size,
        remainingCount: this.questions.length - this.usedIds.size,
        answeredCount: this.history.length,
        correctCount: this.correctCount,
        incorrectCount: this.incorrectCount,
        accuracy: this.getAccuracy(),
      };
    }

    /**
     * Resets session tracking so all questions are available again.
     */
    reset() {
      this.usedIds.clear();
      this.answeredIds.clear();
      this.history = [];
      this.correctCount = 0;
      this.incorrectCount = 0;
      this.currentQuestion = null;
    }
  }

  AIRobotLab.QuestionManager = QuestionManager;
})();
