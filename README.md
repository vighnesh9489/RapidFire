# Rapid Fire — Timed Gaming Trivia Quiz

**Rapid Fire** is a fast-paced, single-question-at-a-time multiple-choice gaming quiz built with vanilla HTML, CSS, and JavaScript. Players race against a **15-second countdown timer** per question across 12 questions covering retro classics, RPGs, sandbox hits, consoles, and esports.

## What It Does

- **12-Question Data-Driven Bank:** Stored cleanly as an array of objects (`QUESTIONS` in `js/questions.js`) spanning Sandbox, Retro Classics, RPGs, Esports, Consoles, and FPS trivia.
- **One Question at a Time:** Displays one question with four answer choices (`A`–`D`), keyboard shortcuts (`1`–`4` to answer, `Enter`/`Space` to continue), and a live score + streak counter.
- **Per-Question Countdown Timer:**
  - Counts down from **15 seconds** with a color-shifting progress bar.
  - Stops immediately when an answer is picked.
  - If time runs out, highlights the correct answer as missed (`"Time's up! Moving on..."`) and automatically advances to the next question.
- **Instant Answer Highlighting:** Highlights the right answer in green, wrong selections in red, and shows a brief explanation.
- **Results Screen & Clean Restart:** Displays final score, accuracy percentage, breakdown (`Correct`, `Wrong`, `Timed Out`, `Best Streak`), a full **Answer Review** list, and a **Restart Quiz** button that resets all state and clears timers cleanly so the countdown never speeds up on replay.
- **Level-Up Extras:**
  - **Shuffled Questions:** Uses Fisher-Yates shuffling (`shuffleQuestions`) without mutating the source array (with a toggle on the start screen).
  - **Saved High Score:** Persists your personal best score in `localStorage` and celebrates when you set a new record.

## How to Run It

No build step or external packages are required.

### Option 1: Open directly in a browser
1. Clone or download this repository.
2. Double-click `index.html` to open it in Chrome, Edge, Firefox, or Safari.

### Option 2: Run with a local static server
```bash
# Using Node.js
npx serve .

# Or using Python
python -m http.server 8080
```
Then visit `http://localhost:8080` (or the port printed in your terminal).

### Running the Unit Tests
- **In any browser:** Open `tests/test-runner.html` to run the 5 quiz-engine and question-bank tests.
- **With Node.js:**
  ```bash
  node tests/quiz.test.js
  ```

## Sample Output

```text
[Start Screen]
Best Score: 0 / 12
Theme: Retro, RPGs & Esports  |  Timer: 15s / question  |  [x] Shuffle question order

[Quiz Screen — Question 4 of 12]
Category: Retro Classics   |   Streak: 3   |   Score: 3   |   Timer: 11s
"What was Mario's original name in the 1981 arcade game Donkey Kong?"
  [A] Plumber Pete
  [B] Jumpman   <-- Highlighted Green ("Correct!")
  [C] Luigi Sr.
  [D] Red Cap

[Results Screen]
Rank: Sharp Shooter  |  New High Score!
Final Score: 10 / 12 (83% accuracy)
Correct: 10  |  Wrong: 1  |  Timed Out: 1  |  Best Streak: 5
```

> **Tip before submitting:** Once deployed, take screenshots on laptop and mobile, save one as `screenshot.png` in the repo root, and add `![Rapid Fire Screenshot](screenshot.png)` here.

## Project Structure

```text
AscentLabs_RapidFire/
├── index.html            # Start, quiz, and results screens
├── styles.css            # Responsive layout, timer bar, and answer highlight states
├── js/
│   ├── questions.js      # Pure data array of 12 gaming multiple-choice questions
│   ├── quiz-engine.js    # Fisher-Yates shuffle, answer evaluation, scoring, high score
│   └── app.js            # UI state, keyboard shortcuts, and timer lifecycle (clearTimers)
├── tests/
│   ├── quiz.test.js      # Unit tests for questions, shuffle, scoring, and storage
│   └── test-runner.html  # Zero-setup browser test runner
└── README.md             # Project documentation & sample output
```

## Deploying to GitHub Pages

1. Push this project to a public GitHub repository named **`AscentLabs_RapidFire`**.
2. Go to **Settings → Pages → Build and deployment**.
3. Set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. Open `https://<your-username>.github.io/AscentLabs_RapidFire/` in a private window and on your phone to test.
