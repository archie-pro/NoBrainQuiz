# NoBrainQuiz execution plan

Status: implementation in progress. Use this list in order, mark an item complete only after its check passes, and keep the numbers stable so work can be reviewed across threads.

Sources: [APP_SPEC.md](APP_SPEC.md) and [DEPLOYMENT_PLAN.md](DEPLOYMENT_PLAN.md). If an implementation choice conflicts with either document, update the relevant document before building on that choice.

The first release is one GitHub monorepo with two independent npm projects: a React/Vite frontend served as a Railway Website and a TypeScript/Express backend deployed from a Dockerfile. It has no database, accounts, or worker. The initial milestone is a public welcome page that calls a health endpoint; the quiz comes afterward.

## Repository and account setup

1. [x] Confirm the target GitHub account, repository name, and public/private visibility with the owner before publishing code. **Check:** the destination is explicit.
2. [x] Create a new GitHub repository with no generated README, license, or `.gitignore`, so the local files can be the first commit. **Check:** the remote is empty and its URL is recorded.
3. [x] Initialize Git in this folder, choose `main` as the default branch, and add the GitHub remote. **Check:** `git status` and `git remote -v` show the expected branch and destination.
4. [x] Add a root `.gitignore` covering `node_modules`, build outputs, local `.env` files, logs, and editor/system files. **Check:** a sample local `.env` is ignored, while `.env.example` is trackable.
5. [x] Add a short `README.md` with the app purpose, planned layout, current setup status, and links to the planning documents. **Check:** instructions do not imply that an unbuilt app already runs.
6. [x] Add `AGENTS.md` with concise repository working rules: read the spec and deployment plan, keep frontend/backend independent, preserve the API contract, keep secrets out of Git, and update this checklist as tasks finish. **Check:** guidance is useful to a new implementation thread.
7. [x] Create `docs/` and move `APP_SPEC.md`, `DEPLOYMENT_PLAN.md`, and this `EXECUTION_PLAN.md` into it. Update relative links. **Check:** no copies remain at the root and all README/document links resolve.
8. [x] Commit and push the minimal repository content. **Check:** GitHub shows the README, `AGENTS.md`, `.gitignore`, and three files in `docs/` on `main`.
9. [x] Create or sign in to a Railway account and connect its GitHub integration to the chosen repository. **Check:** Railway can see that repository. The owner attached a source early; its empty build failed as expected, and the existing service should be reused.
10. [x] Verify current Railway Free plan, Website, Dockerfile, monorepo, CI wait, and usage-limit settings against Railway's current docs/UI. **Check:** record any changed setting or cost assumption in `docs/DEPLOYMENT_PLAN.md` before configuring services.
11. [ ] Inspect the Railway project already connected by the owner; create any missing Website and API services with clear names. **Check:** project and service names are recorded, and existing services are reused.

## Minimal backend

12. [x] Create `backend/package.json`, its lockfile, and TypeScript configuration as an independent npm project. Pin one supported Node LTS major for local use, Docker, and CI. **Check:** `npm ci` succeeds inside `backend/`.
13. [x] Add minimal Express entry point and npm scripts for development, typecheck, build, and production start. Bind to `0.0.0.0` and `process.env.PORT`. **Check:** the compiled server starts locally on a supplied port.
14. [x] Add `backend/Dockerfile` and `.dockerignore`; install from the lockfile, compile TypeScript, and run compiled JavaScript. **Check:** a local image builds and the container starts with a supplied `PORT`.
15. [x] Add `GET /api/health`, returning HTTP 200 and a small JSON body such as `{ "status": "ok" }`. **Check:** a local HTTP request receives that shape; the endpoint needs no signing secret.
16. [x] Add `backend/.env.example` for variables expected by later steps, without real credentials. **Check:** no secret appears in tracked files.

## Minimal frontend and local connection

17. [x] Create `frontend/` as a separate React/Vite/TypeScript npm project with its own lockfile and scripts for development, typecheck, and build. **Check:** `npm ci` and `npm run build` succeed inside `frontend/`.
18. [x] Add a simple responsive welcome page that identifies NoBrainQuiz and shows API connection status in text. **Check:** the page loads locally and remains readable on a narrow screen.
19. [x] Configure the frontend API URL: explicit local development env and a build-time `VITE_API_BASE_URL` for the deployed API. Add frontend env examples. **Check:** local and production URL behavior is documented without embedding a secret.
20. [x] Make the welcome page call `GET /api/health` using the selected HTTP client and show loading, success, and retryable error states. **Check:** it reports success with the local backend running and a useful error when the backend is stopped.
21. [x] Configure backend CORS to accept the configured `WEB_ORIGIN` for browser calls from the deployed Website. **Check:** an allowed origin can call health, and an unrelated origin is not granted cross-origin access.
22. [x] Document exact local start commands, ports, and environment setup in `README.md`. **Check:** a fresh checkout can run the welcome page and API with the documented commands.

## Checks and first public deployment

23. [ ] Add focused backend and frontend checks for the health request and its visible status. **Check:** all checks run locally.
    - [ ] **23a.** Add a frontend ESLint configuration for TypeScript and React Hooks, with an `npm run lint` script. Enable rules that apply to this project and fix any reported issues. **Check:** `npm run lint` passes in `frontend/`.
24. [ ] Add `.github/workflows/ci.yml` for pushes to `main` and pull requests: separate `npm ci`, typecheck, applicable lint/tests, and build in each project. Use the same Node major as local/Docker. **Check:** the workflow passes on GitHub.
25. [ ] Push the scaffold and confirm that GitHub CI passes on `main`. **Check:** both independent projects have green checks before Railway source attachment.
    - [ ] **25a.** Add `.github/dependabot.yml` with monthly npm update checks for both `/frontend` and `/backend`. **Check:** Dependabot recognizes both package directories and its update PRs run through the GitHub CI checks.
26. [ ] Attach the repository's `main` branch to the API service. Set Root Directory to `/backend`, confirm Dockerfile detection, configure `/backend/**` watch path, and enable Wait for CI where available. **Check:** Railway builds the backend from its Dockerfile.
27. [ ] Set backend variables needed for the initial deployment, including `WEB_ORIGIN` once the Website origin exists; create a stable private `QUIZ_SIGNING_SECRET` before quiz routes are deployed. **Check:** secrets are Railway variables and never appear in Git or frontend variables.
28. [ ] Generate the API's public HTTPS domain. **Check:** `GET /api/health` succeeds on that domain after deploy.
29. [ ] Attach the repository's `main` branch to the Website service. Set Root Directory to `/frontend`, build command `npm run build`, output directory `dist`, `/frontend/**` watch path, and Wait for CI where available. **Check:** Railway publishes the built static files without a server start command.
30. [ ] Set Website `VITE_API_BASE_URL` to the public API origin and rebuild; set API `WEB_ORIGIN` to the Website's public origin and redeploy. **Check:** the public welcome page reports API health from a browser.
31. [ ] Configure and verify the Website's SPA fallback to `index.html`, using the Website setting if automatic detection does not work. **Check:** a direct request to a nested client route serves the app.
32. [ ] Set a Railway usage limit and inspect initial deployment logs and metrics; keep preview environments disabled for now. **Check:** the project has a known cost guardrail and both services are healthy.

## Quiz API and stateless attempt IDs

33. [ ] Write exactly 10 light general-knowledge questions in the backend, each with a stable question ID, at least two stable answer IDs, and one correct answer. **Check:** a content validation test verifies uniqueness and exactly one correct answer per question.
34. [ ] Implement a signed, opaque quiz ID containing a random attempt value and question-bank version, with a 24-hour expiry. Use the stable backend signing secret. **Check:** valid IDs survive a server restart; malformed, forged, and expired IDs are rejected.
35. [ ] Implement `POST /api/quizzes` with HTTP 201 and `quizId` plus exactly 10 ordered `questionIds`. **Check:** the response matches the spec and contains no answer key.
36. [ ] Implement `GET /api/quizzes/:quizId/questions/:questionId` with prompt and answer options only. **Check:** neither the correct answer ID nor a correctness flag appears in the response.
37. [ ] Implement `POST /api/quizzes/:quizId/questions/:questionId/answers` with the specified correct and incorrect response shapes. **Check:** a wrong answer returns `correctAnswerId`; a right answer returns `isCorrect: true`.
38. [ ] Implement the specified JSON errors and status codes for invalid or expired quiz IDs, unknown question IDs, and invalid answer IDs. **Check:** 404, 410, and 400 cases match `APP_SPEC.md`.
39. [ ] Add focused API contract tests covering creation, safe question output, both answer outcomes, all documented errors, and ID validity after an app restart. **Check:** backend CI passes.

## Quiz browser flow

40. [ ] Add React Router routes for `/`, `/quiz/:quizId/questions/:questionId`, `/quiz/:quizId/results`, and a friendly unknown-route page. **Check:** each route renders locally on direct navigation.
41. [ ] Add Start quiz action on the landing page. Call `POST /api/quizzes`, save the returned ID/order, and navigate to the first question. **Check:** a new attempt starts with question 1; request errors show a retry action.
42. [ ] Define a versioned localStorage shape for quiz ID, ordered question IDs, question data, selected answer IDs, and validation results. Read and validate it on page load. **Check:** malformed or stale stored data fails safely.
43. [ ] Fetch a question using quiz ID and question ID and render its prompt and selectable answer controls. **Check:** the UI cannot infer the answer key from the question response.
44. [ ] Submit a chosen answer to the API and save the selected answer plus validation response. **Check:** submitting without a choice is blocked and request failure does not advance.
45. [ ] Show explicit Correct/Incorrect text; for a wrong answer, name and highlight the correct answer. Lock the submitted answer in the normal UI. **Check:** feedback is understandable without color.
46. [ ] Show Next only after a successful submission; follow the server-provided question order and go to results after question 10. **Check:** normal navigation cannot skip an unanswered question.
47. [ ] Build the results page with all 10 questions in order, selected and correct answer text, correctness labels, score out of 10, and Start another quiz. **Check:** the displayed score matches the saved validation results.
48. [ ] Restore an in-progress quiz and completed results after refresh in the same browser. Refetch missing question text if required. **Check:** refresh on question and results routes retains progress.
49. [ ] Handle missing local progress, invalid quiz URLs, and expired quiz IDs with a clear path to Start another quiz. **Check:** no broken or empty results page appears.
50. [ ] Add focused frontend flow tests for start, answer/feedback, navigation, results, refresh, and recoverable errors. **Check:** frontend CI passes.

## Release review

51. [ ] Review mobile layout, keyboard operation, control labels, focus behavior, and feedback text. **Check:** a visitor can complete the quiz without a mouse or color cues.
52. [ ] Verify the complete quiz against the deployed Website and API, including direct refresh on nested routes and browser-to-API CORS. **Check:** all 10 answers and the score appear correctly on the public site.
53. [ ] Restart or redeploy the API and continue an unexpired quiz. **Check:** the signed ID still works and stored browser progress remains available.
54. [ ] Verify no database or account is required, secrets are absent from Git and the frontend bundle, CI gates deployment as configured, and the Railway usage limit remains set. **Check:** release matches the version 1 scope and deployment plan.
55. [ ] Update `README.md` and the two source documents with the final public URLs, exact run/deploy settings, and any accepted deviations. Mark completed items here. **Check:** a new thread can continue from the documents alone.

## Working notes

- The GitHub repository is [archie-pro/NoBrainQuiz](https://github.com/archie-pro/NoBrainQuiz), public on `main`. Confirm the destination of other user-owned resources before creating or connecting them. Record non-secret identifiers in the README or deployment plan when known.
- `main` requires a pull request, including for admins, with zero required approvals. Squash is the only enabled merge method. Work on feature branches and open a PR for each reviewable change.
- The owner connected Railway to the GitHub repository before app files existed; its first build failed. Inspect and reuse that Railway project/service when deployment work resumes.
- Railway account authorization comes early as requested. Source attachment and automatic deployments follow the first passing local build and CI so the initial Railway deployment has a runnable target.
- Use separate `frontend/package-lock.json` and `backend/package-lock.json`; do not add a root application package or database for version 1.
- `VITE_API_BASE_URL` is public build configuration. `QUIZ_SIGNING_SECRET` is a private backend variable that must stay stable across redeploys.
- The backend checks answers but stores no attempt state; localStorage is the same-browser progress store. The normal UI locks answers, but this is a casual quiz, not an exam system.
