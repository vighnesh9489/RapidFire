/**
 * Rapid Fire - Quiz UI Controller & Timer Lifecycle
 *
 * Keeps quiz state in a single clear state object and cancels all active
 * timers via clearTimers() before starting new ones or restarting.
 */

(function () {
  "use strict";

  const { QUESTIONS } = window.RapidFireQuestions;
  const {
    SECONDS_PER_QUESTION,
    shuffleQuestions,
    evaluateAnswer,
    calculateResults,
    loadHighScore,
    updateHighScore,
  } = window.RapidFireEngine;

  const AUTO_ADVANCE_MS = 1400;
  const OPTION_LETTERS = ["A", "B", "C", "D"];

  // DOM References
  const headerHighScore = document.getElementById("header-high-score");
  const startScreen = document.getElementById("start-screen");
  const quizScreen = document.getElementById("quiz-screen");
  const resultsScreen = document.getElementById("results-screen");

  const shuffleToggle = document.getElementById("shuffle-toggle");
  const startBtn = document.getElementById("start-btn");

  const questionCounter = document.getElementById("question-counter");
  const questionCategory = document.getElementById("question-category");
  const streakPill = document.getElementById("streak-pill");
  const scorePill = document.getElementById("score-pill");
  const timerPill = document.getElementById("timer-pill");
  const timerBar = document.getElementById("timer-bar");
  const questionText = document.getElementById("question-text");
  const optionsList = document.getElementById("options-list");

  const feedbackBox = document.getElementById("feedback-box");
  const feedbackTitle = document.getElementById("feedback-title");
  const feedbackExplanation = document.getElementById("feedback-explanation");
  const nextBtn = document.getElementById("next-btn");

  const rankBadge = document.getElementById("rank-badge");
  const newBestBadge = document.getElementById("new-best-badge");
  const finalScore = document.getElementById("final-score");
  const finalAccuracy = document.getElementById("final-accuracy");
  const statCorrect = document.getElementById("stat-correct");
  const statWrong = document.getElementById("stat-wrong");
  const statTimeout = document.getElementById("stat-timeout");
  const statStreak = document.getElementById("stat-streak");
  const reviewList = document.getElementById("review-list");
  const restartBtn = document.getElementById("restart-btn");
  const homeBtn = document.getElementById("home-btn");

  // Quiz State
  const state = {
    screen: "start",
    activeQuestions: [],
    currentIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: SECONDS_PER_QUESTION,
    timerId: null,
    advanceTimeoutId: null,
    isLocked: false,
    history: [],
  };

  function clearTimers() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.advanceTimeoutId !== null) {
      clearTimeout(state.advanceTimeoutId);
      state.advanceTimeoutId = null;
    }
  }

  function showScreen(name) {
    state.screen = name;
    startScreen.hidden = name !== "start";
    quizScreen.hidden = name !== "quiz";
    resultsScreen.hidden = name !== "results";
  }

  function refreshHighScoreBadge() {
    const saved = loadHighScore();
    const total = saved.total > 0 ? saved.total : QUESTIONS.length;
    headerHighScore.textContent = `${saved.score} / ${total}`;
  }

  function updateTimerDisplay() {
    timerPill.textContent = `${state.timeLeft}s`;
    const pct = Math.max(0, (state.timeLeft / SECONDS_PER_QUESTION) * 100);
    timerBar.style.width = `${pct}%`;

    const isWarning = state.timeLeft <= 7 && state.timeLeft > 4;
    const isDanger = state.timeLeft <= 4;

    timerPill.classList.toggle("is-warning", isWarning);
    timerPill.classList.toggle("is-danger", isDanger);
    timerBar.classList.toggle("is-warning", isWarning);
    timerBar.classList.toggle("is-danger", isDanger);
  }

  function updateHud() {
    const total = state.activeQuestions.length;
    questionCounter.textContent = `Question ${state.currentIndex + 1} of ${total}`;
    scorePill.textContent = `Score: ${state.score}`;
    streakPill.textContent = `Streak: ${state.streak}`;
  }

  function startQuestionTimer() {
    clearTimers();
    state.timeLeft = SECONDS_PER_QUESTION;
    updateTimerDisplay();

    state.timerId = setInterval(function () {
      state.timeLeft -= 1;
      updateTimerDisplay();

      if (state.timeLeft <= 0) {
        handleAnswer(null);
      }
    }, 1000);
  }

  function renderCurrentQuestion() {
    const q = state.activeQuestions[state.currentIndex];
    state.isLocked = false;

    updateHud();
    questionCategory.textContent = q.category;
    questionText.textContent = q.question;

    feedbackBox.hidden = true;
    feedbackBox.classList.remove("feedback-correct", "feedback-wrong", "feedback-timeout");
    optionsList.innerHTML = "";

    const fragment = document.createDocumentFragment();
    q.options.forEach(function (optionText, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.index = String(index);

      const keyBadge = document.createElement("span");
      keyBadge.className = "option-key";
      keyBadge.textContent = OPTION_LETTERS[index] || String(index + 1);

      const label = document.createElement("span");
      label.textContent = optionText;

      btn.append(keyBadge, label);
      fragment.appendChild(btn);
    });

    optionsList.appendChild(fragment);
    startQuestionTimer();
  }

  function handleAnswer(selectedIndex) {
    if (state.isLocked) return;

    clearTimers();
    state.isLocked = true;

    const q = state.activeQuestions[state.currentIndex];
    const evaluation = evaluateAnswer(q, selectedIndex);

    if (evaluation.isCorrect) {
      state.score += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }
    } else {
      state.streak = 0;
    }

    state.history.push({
      question: q,
      isCorrect: evaluation.isCorrect,
      timedOut: evaluation.timedOut,
      selectedIndex: evaluation.selectedIndex,
      correctIndex: evaluation.correctIndex,
    });

    updateHud();

    // Highlight option buttons
    const buttons = optionsList.querySelectorAll(".option-btn");
    buttons.forEach(function (btn) {
      const idx = Number(btn.dataset.index);
      btn.disabled = true;

      if (idx === evaluation.correctIndex) {
        btn.classList.add("is-correct");
      } else if (!evaluation.timedOut && idx === evaluation.selectedIndex) {
        btn.classList.add("is-wrong");
      } else {
        btn.classList.add("is-dimmed");
      }
    });

    // Show feedback banner
    const isLast = state.currentIndex >= state.activeQuestions.length - 1;
    nextBtn.textContent = isLast ? "See Results" : "Next Question";
    feedbackExplanation.textContent = q.explanation;

    if (evaluation.isCorrect) {
      feedbackBox.classList.add("feedback-correct");
      feedbackTitle.textContent = "Correct!";
    } else if (evaluation.timedOut) {
      feedbackBox.classList.add("feedback-timeout");
      feedbackTitle.textContent = "Time's up! Moving on...";
    } else {
      feedbackBox.classList.add("feedback-wrong");
      feedbackTitle.textContent = `Wrong — correct answer: ${q.options[q.correctIndex]}`;
    }

    feedbackBox.hidden = false;

    // Auto-advance when timer expires so the quiz always keeps moving
    if (evaluation.timedOut) {
      state.advanceTimeoutId = setTimeout(advanceQuiz, AUTO_ADVANCE_MS);
    }
  }

  function advanceQuiz() {
    clearTimers();
    if (state.currentIndex + 1 < state.activeQuestions.length) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    clearTimers();
    const total = state.activeQuestions.length;
    const summary = calculateResults(state.history, total);
    const { isNewBest } = updateHighScore(summary.score, summary.total);
    refreshHighScoreBadge();

    rankBadge.textContent = summary.rankLabel;
    newBestBadge.hidden = !isNewBest;
    finalScore.textContent = `${summary.score} / ${summary.total}`;
    finalAccuracy.textContent = `${summary.accuracy}% accuracy`;

    statCorrect.textContent = String(summary.correct);
    statWrong.textContent = String(summary.wrong);
    statTimeout.textContent = String(summary.timedOut);
    statStreak.textContent = String(state.bestStreak);

    reviewList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    state.history.forEach(function (entry, idx) {
      const li = document.createElement("li");
      li.className = "review-item";

      const head = document.createElement("div");
      head.className = "review-item-head";

      const qTitle = document.createElement("span");
      qTitle.className = "review-q";
      qTitle.textContent = `${idx + 1}. ${entry.question.question}`;

      const tag = document.createElement("span");
      tag.className = "review-tag";
      if (entry.isCorrect) {
        tag.classList.add("is-correct");
        tag.textContent = "Correct";
      } else if (entry.timedOut) {
        tag.classList.add("is-timeout");
        tag.textContent = "Timed Out";
      } else {
        tag.classList.add("is-wrong");
        tag.textContent = "Wrong";
      }

      head.append(qTitle, tag);

      const answers = document.createElement("p");
      answers.className = "review-answers";
      const rightText = entry.question.options[entry.correctIndex];
      if (entry.isCorrect) {
        answers.textContent = `Answer: ${rightText}`;
      } else if (entry.timedOut) {
        answers.textContent = `No answer selected • Correct: ${rightText}`;
      } else {
        const pickedText = entry.question.options[entry.selectedIndex];
        answers.textContent = `Your answer: ${pickedText} • Correct: ${rightText}`;
      }

      li.append(head, answers);
      fragment.appendChild(li);
    });

    reviewList.appendChild(fragment);
    showScreen("results");
  }

  function startQuiz() {
    clearTimers();
    state.activeQuestions = shuffleToggle.checked
      ? shuffleQuestions(QUESTIONS)
      : QUESTIONS.slice();
    state.currentIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.history = [];
    state.isLocked = false;

    showScreen("quiz");
    renderCurrentQuestion();
  }

  // Event Listeners
  startBtn.addEventListener("click", startQuiz);
  restartBtn.addEventListener("click", startQuiz);

  homeBtn.addEventListener("click", function () {
    clearTimers();
    showScreen("start");
  });

  optionsList.addEventListener("click", function (event) {
    const button = event.target.closest(".option-btn");
    if (!button || state.isLocked) return;
    handleAnswer(Number(button.dataset.index));
  });

  nextBtn.addEventListener("click", advanceQuiz);

  // Keyboard shortcuts: 1-4 to pick options, Enter/Space to continue
  document.addEventListener("keydown", function (event) {
    if (state.screen !== "quiz") return;

    if (!state.isLocked && event.key >= "1" && event.key <= "4") {
      const idx = Number(event.key) - 1;
      const q = state.activeQuestions[state.currentIndex];
      if (q && idx < q.options.length) {
        handleAnswer(idx);
      }
      return;
    }

    if (state.isLocked && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      advanceQuiz();
    }
  });

  // Initialize start screen
  refreshHighScoreBadge();
  showScreen("start");
})();
