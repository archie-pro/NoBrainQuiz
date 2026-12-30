# NoBrainQuiz — app specification

Status: version 1 feature requirements for review. No application code or repository has been created.

## Purpose

NoBrainQuiz is a small public multiple-choice quiz app. A visitor starts a quiz, answers 10 questions one at a time, sees whether each answer is right, and then reviews all 10 answers on a results page. Version 1 uses a hardcoded question bank in the backend and has no database, account system, or external API dependency.

The app is also a learning project for independent frontend/backend deployments, GitHub CI, Railway, Docker, and browser-to-API communication.

## Version 1 user flow

1. The landing page explains the quiz and has a Start quiz button.
2. Start quiz calls the backend. The response provides an opaque quiz ID and an ordered list of exactly 10 question IDs.
3. The frontend navigates to the first question URL and fetches that question using the quiz ID and question ID.
4. A question displays its prompt and a list of possible answers. The backend response does not reveal the correct answer.
5. The visitor selects one answer and submits it. The frontend calls the backend validation endpoint.
6. The page shows explicit text feedback ("Correct" or "Incorrect"). For an incorrect answer it also highlights and names the correct answer. The submitted answer is locked in the normal UI.
7. The visitor moves to the next question. After question 10, the app opens the results page.
8. The results page lists all 10 questions in order. For each, it shows the selected answer, the correct answer, and a clear correct/incorrect label. It also shows a score out of 10 and a Start another quiz action.
9. Refreshing a question or results page in the same browser should retain progress. A direct visit to a quiz URL in a different browser does not restore answer history.

Use responsive layouts and accessible form controls. Correctness must be communicated with text as well as color.

## Question content

- Version 1 contains exactly 10 hardcoded questions in the backend.
- Each question has a stable ID, prompt, at least two answer options, stable answer IDs, and exactly one correct answer.
- The initial order is fixed. No randomization, categories, or question editor in version 1.
- The exact question theme and wording can be chosen when content is written. A light general-knowledge set is the default.
- All quizzes use the same question bank in version 1. The backend owns the correct-answer data.

## API contract

Base path: /api. Request and response bodies use JSON.

### 1. Create a quiz

POST /api/quizzes

Request body: none.

Success: HTTP 201

{
  "quizId": "opaque-signed-id",
  "questionIds": ["q1", "q2", "...", "q10"]
}

The ID identifies a newly created quiz attempt. It contains a random value, a question-bank version, and a signature so the backend can validate it without a database. The ID is an implementation detail to the frontend.

### 2. Get one question

GET /api/quizzes/:quizId/questions/:questionId

Success: HTTP 200

{
  "id": "q1",
  "text": "Question prompt",
  "answers": [
    { "id": "a1", "text": "First option" },
    { "id": "a2", "text": "Second option" }
  ]
}

The correct answer ID is never included in this response.

### 3. Check an answer

POST /api/quizzes/:quizId/questions/:questionId/answers

Request:

{ "answerId": "a2" }

Correct response: HTTP 200

{ "isCorrect": true }

Incorrect response: HTTP 200

{ "isCorrect": false, "correctAnswerId": "a1" }

The frontend knows its selected answer ID. For a correct answer, the selected ID is the correct ID. For an incorrect answer, the backend sends the correct ID. The frontend can map IDs to answer text from the question response.

### Error behavior

- Invalid or unrecognized quiz ID: HTTP 404 with { "error": "Quiz not found" }.
- Expired quiz ID: HTTP 410 with { "error": "Quiz expired" }; frontend offers Start another quiz.
- Unknown question ID: HTTP 404 with { "error": "Question not found" }.
- Missing or invalid answer ID: HTTP 400 with { "error": "Choose a valid answer" }.
- The UI displays a retry action for network or server errors without silently advancing.

## No-database behavior

- Quiz IDs are signed and expire after 24 hours. The signing secret stays in the backend's Railway variables and must remain stable across redeploys. This avoids losing active quiz IDs when a Free-plan backend sleeps or restarts.
- The backend checks answers but does not store attempts or scores. It cannot enforce one submission per question without persistent state. The frontend locks a question after submission for normal use.
- The frontend stores the quiz ID, ordered question IDs, selected answer IDs, validation results, and available question data in browser localStorage. This supports refresh in the same browser. It does not sync across devices and can be cleared by the user.
- The results page must handle missing local progress by returning the visitor to Start quiz. It may refetch question text/options from the API if needed.
- The browser result is suitable for a casual quiz, not a tamper-proof exam or leaderboard.

## Pages and route behavior

- / — landing and Start quiz.
- /quiz/:quizId/questions/:questionId — current question.
- /quiz/:quizId/results — complete review and score.
- Unknown frontend route — friendly Not found page.

React Router handles these routes in the browser. Railway Website must serve index.html for direct visits and refreshes on these paths.

## Acceptance checks

- A new quiz returns one ID and exactly 10 question IDs.
- The question endpoint returns only the prompt and answer options, never the correct ID.
- Checking a right answer says it is right; checking a wrong answer returns the correct answer ID.
- Invalid IDs and malformed answers return the documented errors.
- The user cannot advance from the normal UI without submitting an answer.
- All 10 submitted answers appear in the results list with accurate score and labels.
- Refreshing during a quiz retains progress in the same browser.
- A quiz remains usable after the backend restarts, provided the quiz ID has not expired.
- Directly opening or refreshing a frontend quiz URL on Railway works.
- No database or user account is required for the initial deployment.

## Later possibilities, outside version 1

Question categories and randomized order; persisted accounts and results; an admin question editor; timed quizzes; leaderboards; scheduled quiz-of-the-day generation or notifications. A database and worker can be added when one of these features is chosen.
