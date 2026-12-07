/**
 * Rapid Fire - Pure Quiz Engine
 *
 * Handles question shuffling, answer evaluation, score summaries,
 * and browser high-score helpers without direct DOM manipulation.
 */

(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.RapidFireEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SECONDS_PER_QUESTION = 15;
  const HIGH_SCORE_KEY = "rapid_fire_high_score_v1";

  /**
   * Returns a new shuffled copy of an array using Fisher-Yates.
   * Never mutates the original questions array.
   *
   * @template T
   * @param {T[]} items
   * @param {() => number} [rng=Math.random]
   * @returns {T[]}
   */
  function shuffleQuestions(items, rng = Math.random) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  /**
   * Evaluates a user's selected option (or null if time ran out).
   *
   * @param {{ correctIndex: number }} question
   * @param {number|null} selectedIndex
   * @returns {{
   *   isCorrect: boolean,
   *   timedOut: boolean,
   *   selectedIndex: number|null,
   *   correctIndex: number
   * }}
   */
  function evaluateAnswer(question, selectedIndex) {
    const timedOut = selectedIndex === null || selectedIndex === undefined;
    const isCorrect = !timedOut && selectedIndex === question.correctIndex;
    return {
      isCorrect,
      timedOut,
      selectedIndex: timedOut ? null : selectedIndex,
      correctIndex: question.correctIndex,
    };
  }

  /**
   * Computes final quiz statistics from the recorded answer history.
   *
   * @param {Array<{ isCorrect: boolean, timedOut: boolean }>} history
   * @param {number} totalQuestions
   */
  function calculateResults(history, totalQuestions) {
    const safeTotal = Math.max(0, totalQuestions);
    let correct = 0;
    let wrong = 0;
    let timedOut = 0;

    for (const entry of history) {
      if (entry.isCorrect) {
        correct += 1;
      } else if (entry.timedOut) {
        timedOut += 1;
      } else {
        wrong += 1;
      }
    }

    const accuracy = safeTotal > 0 ? Math.round((correct / safeTotal) * 100) : 0;

    let rankLabel = "Keep Practicing";
    if (accuracy >= 90) {
      rankLabel = "Lightning Master";
    } else if (accuracy >= 70) {
      rankLabel = "Sharp Shooter";
    } else if (accuracy >= 50) {
      rankLabel = "Solid Effort";
    }

    return {
      score: correct,
      total: safeTotal,
      correct,
      wrong,
      timedOut,
      accuracy,
      rankLabel,
    };
  }

  function loadHighScore(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store) return { score: 0, total: 0 };
    try {
      const raw = store.getItem(HIGH_SCORE_KEY);
      if (!raw) return { score: 0, total: 0 };
      const parsed = JSON.parse(raw);
      if (typeof parsed.score === "number" && typeof parsed.total === "number") {
        return parsed;
      }
      return { score: 0, total: 0 };
    } catch {
      return { score: 0, total: 0 };
    }
  }

  function updateHighScore(score, total, storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const current = loadHighScore(store);
    const isNewBest =
      score > current.score || (score === current.score && current.total === 0 && score > 0);

    if (!isNewBest) {
      return { highScore: current, isNewBest: false };
    }

    const next = { score, total };
    if (store) {
      try {
        store.setItem(HIGH_SCORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted/private mode
      }
    }
    return { highScore: next, isNewBest: true };
  }

  return {
    SECONDS_PER_QUESTION,
    HIGH_SCORE_KEY,
    shuffleQuestions,
    evaluateAnswer,
    calculateResults,
    loadHighScore,
    updateHighScore,
  };
});
