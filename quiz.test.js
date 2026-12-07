(function (root) {
  "use strict";

  const isNode = typeof require === "function" && typeof module !== "undefined";
  const { QUESTIONS } = isNode ? require("../js/questions.js") : root.RapidFireQuestions;
  const engine = isNode ? require("../js/quiz-engine.js") : root.RapidFireEngine;
  const {
    shuffleQuestions,
    evaluateAnswer,
    calculateResults,
    loadHighScore,
    updateHighScore,
  } = engine;

  function assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(`${message || "Assertion failed"}: expected ${expected}, got ${actual}`);
    }
  }

  function assertTrue(condition, message) {
    if (!condition) {
      throw new Error(message || "Expected condition to be true");
    }
  }

  function createMemoryStorage() {
    const map = new Map();
    return {
      getItem(k) {
        return map.has(k) ? map.get(k) : null;
      },
      setItem(k, v) {
        map.set(k, String(v));
      },
    };
  }

  const tests = [];
  function test(name, fn) {
    tests.push({ name, fn });
  }

  test("Question bank has at least 10 valid multiple-choice questions", () => {
    assertTrue(Array.isArray(QUESTIONS), "QUESTIONS should be an array");
    assertTrue(QUESTIONS.length >= 10, `Expected >= 10 questions, got ${QUESTIONS.length}`);

    for (const q of QUESTIONS) {
      assertTrue(typeof q.question === "string" && q.question.length > 0, "question text");
      assertTrue(Array.isArray(q.options) && q.options.length === 4, "4 options");
      assertTrue(
        Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4,
        "valid correctIndex"
      );
    }
  });

  test("shuffleQuestions keeps all items without mutating original array", () => {
    const originalIds = QUESTIONS.map((q) => q.id).join(",");
    const shuffled = shuffleQuestions(QUESTIONS, () => 0.25);

    assertEqual(shuffled.length, QUESTIONS.length, "same length");
    assertEqual(QUESTIONS.map((q) => q.id).join(","), originalIds, "original unchanged");

    const shuffledIds = shuffled.map((q) => q.id).sort().join(",");
    const sortedOriginal = QUESTIONS.map((q) => q.id).sort().join(",");
    assertEqual(shuffledIds, sortedOriginal, "same question IDs preserved");
  });

  test("evaluateAnswer handles correct, wrong, and timed-out responses", () => {
    const q = { correctIndex: 2 };

    const right = evaluateAnswer(q, 2);
    assertEqual(right.isCorrect, true, "right isCorrect");
    assertEqual(right.timedOut, false, "right timedOut");

    const wrong = evaluateAnswer(q, 0);
    assertEqual(wrong.isCorrect, false, "wrong isCorrect");
    assertEqual(wrong.timedOut, false, "wrong timedOut");
    assertEqual(wrong.selectedIndex, 0, "wrong selectedIndex");

    const timeout = evaluateAnswer(q, null);
    assertEqual(timeout.isCorrect, false, "timeout isCorrect");
    assertEqual(timeout.timedOut, true, "timeout timedOut");
    assertEqual(timeout.selectedIndex, null, "timeout selectedIndex");
  });

  test("calculateResults counts correct, wrong, timed out, and accuracy", () => {
    const history = [
      { isCorrect: true, timedOut: false },
      { isCorrect: true, timedOut: false },
      { isCorrect: false, timedOut: false },
      { isCorrect: false, timedOut: true },
    ];
    const summary = calculateResults(history, 4);
    assertEqual(summary.score, 2, "score");
    assertEqual(summary.correct, 2, "correct");
    assertEqual(summary.wrong, 1, "wrong");
    assertEqual(summary.timedOut, 1, "timedOut");
    assertEqual(summary.accuracy, 50, "accuracy");
    assertEqual(summary.rankLabel, "Solid Effort", "rankLabel");
  });

  test("High score saves and only updates when beaten", () => {
    const storage = createMemoryStorage();
    assertEqual(loadHighScore(storage).score, 0, "initial high score");

    const first = updateHighScore(7, 12, storage);
    assertEqual(first.isNewBest, true, "first score sets best");
    assertEqual(loadHighScore(storage).score, 7, "stored 7");

    const lower = updateHighScore(5, 12, storage);
    assertEqual(lower.isNewBest, false, "lower does not beat");
    assertEqual(loadHighScore(storage).score, 7, "still 7");

    const tie = updateHighScore(7, 12, storage);
    assertEqual(tie.isNewBest, false, "tie is not new best");

    const higher = updateHighScore(11, 12, storage);
    assertEqual(higher.isNewBest, true, "higher beats");
    assertEqual(loadHighScore(storage).score, 11, "stored 11");
  });

  function runAllTests() {
    const results = [];
    for (const t of tests) {
      try {
        t.fn();
        results.push({ name: t.name, passed: true, error: null });
      } catch (err) {
        results.push({ name: t.name, passed: false, error: err.message });
      }
    }
    return results;
  }

  if (isNode) {
    const results = runAllTests();
    let passed = 0;
    for (const r of results) {
      if (r.passed) {
        passed += 1;
        console.log(`PASS: ${r.name}`);
      } else {
        console.error(`FAIL: ${r.name} -> ${r.error}`);
        process.exitCode = 1;
      }
    }
    console.log(`\n${passed}/${results.length} tests passed.`);
  } else {
    root.RapidFireTests = { runAllTests };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
