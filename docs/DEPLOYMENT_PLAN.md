# NoBrainQuiz — deployment setup plan

Status: implementation in progress. The public GitHub repository exists at https://github.com/archie-pro/NoBrainQuiz. The owner connected Railway to it; the first build failed before application files existed. Inspect the existing Railway project and service settings before creating or connecting more services.

## Goal and starting cost

Build one GitHub monorepo with a separately deployed React frontend and Express API. Start on Railway Free. The frontend is a static Railway Website; the backend is a Railway service built from its Dockerfile. No database or worker is needed for version 1.

Railway Free currently includes one project with up to three services and $5 of monthly resource usage. Static Websites are free. The backend may sleep when idle and will stop if the monthly allowance is exhausted. Move to Hobby when always-on service, scheduled jobs, a chosen region, or more services become useful. Check current plan details before upgrading:
- https://docs.railway.com/pricing/free-plan
- https://docs.railway.com/websites

Verified against Railway documentation on 2026-12-30. A new account starts with a 30-day trial and a one-time $5 grant before continuing on Free; the trial's grant is separate from Free's recurring monthly $5. Railway's usage-limit UI now separates Compute Usage from Agent Usage. Configure the Compute hard limit for this app in the workspace Usage page.

## Stack decisions

- Frontend: React, Vite, TypeScript, React Router (declarative/browser routing), CSS Modules, Axios.
- Backend: Node.js, Express, TypeScript; Dockerfile deployment.
- Database: none for version 1.
- Source and CI: GitHub and GitHub Actions.
- Package organization: two independent npm projects with separate package.json and package-lock.json files. This avoids shared install/build configuration and lets Railway use /frontend and /backend as independent root directories.
- Runtime version: pin a supported Node.js LTS version in the Dockerfile and CI when implementation starts; use the same major version locally.

## Planned repository layout

NoBrainQuiz/
  frontend/
    package.json
    package-lock.json
    index.html
    src/
    public/
  backend/
    Dockerfile
    .dockerignore
    package.json
    package-lock.json
    src/
  .github/
    workflows/
      ci.yml
  README.md
  .gitignore

The root will have no application package.json. Shared code can be introduced later if useful; at that point revisit build contexts and Railway root settings.

## Local development and CI

GitHub `main` is protected: changes require pull requests (including for admins), with zero required approvals for this single-owner learning project. Squash is the only enabled merge method.

1. Install frontend and backend dependencies separately with npm ci.
2. Run the Vite dev server and Express API on separate ports. Copy each project's `.env.development.example` to ignored `.env.development` files. The browser calls the API directly at the local URL, and the backend allows the local Website origin through CORS.
3. Add GitHub Actions checks on pull requests and pushes to main: install, typecheck, lint, test, and build each project. Tests should verify the quiz API contract and at least the main quiz UI flow.
4. Keep secrets in Railway service variables or local ignored .env files. Commit only .env.example files.
5. The owner connected Railway to GitHub before app files existed. Inspect and reuse that connection after local builds and CI pass. Enable "Wait for CI" on both services so a failed workflow blocks deployment. The workflow must run on pushes to the deployment branch.

Railway GitHub deploys and CI:
- https://docs.railway.com/services
- https://docs.railway.com/deployments/github-autodeploys

## Railway project setup

1. Create a GitHub repository when implementation starts and push the monorepo.
2. Connect the GitHub account to Railway.
3. Create one Railway project. Create two separately named services: a Website for frontend and a regular service for backend. Attach the same GitHub repository and main branch to both.
4. Set frontend Root Directory to /frontend and backend Root Directory to /backend. For the backend, set this before connecting the repo where the Railway UI permits, following the empty-service monorepo walkthrough. For the Website, confirm the root directory and output directory before considering the first deployment complete.
5. Set watch paths to /frontend/** for the Website and /backend/** for the API, so unrelated changes do not redeploy the other service. If a change to common CI or configuration later should trigger both, adjust the paths.
6. Frontend: use Railway Website static mode or its detected mode. Build with npm run build; output directory is dist relative to /frontend. Do not configure a server start command. Railpack normally detects Vite SPA fallback; verify a refresh on a nested React Router URL. If needed, set Fallback file to index.html in Website Settings.
7. Backend: put a file named Dockerfile at /backend/Dockerfile. Railway detects it and builds the image from source; no container registry is required. The Dockerfile should install locked dependencies, compile TypeScript, and start compiled JavaScript. Bind Express to 0.0.0.0 and Railway's PORT. Generate a public Railway domain for the API.
8. Use Railway reference variables once both public domains exist: Website `VITE_API_BASE_URL=https://${{Backend.RAILWAY_PUBLIC_DOMAIN}}` and API `WEB_ORIGIN=https://${{Frontend.RAILWAY_PUBLIC_DOMAIN}}` (substitute actual service names). Railway supplies bare hostnames, so the `https://` prefix is required. The Website variable must resolve before its build because Vite embeds it in the public bundle; it is not a secret. The API requires `WEB_ORIGIN` at startup for CORS. Set backend QUIZ_SIGNING_SECRET as a private service variable before stateless quiz IDs are enabled. If a custom domain is added later, update the origins and redeploy.

   Bootstrap the domains in this order if Railway cannot allocate both before the first deployment: set the API's `WEB_ORIGIN` explicitly to `https://bootstrap.invalid`, deploy the API, and generate its public domain. Build the Website with the API-domain reference and obtain the Website's public domain. Replace the API's temporary origin with the Website-domain reference and redeploy the API. Remove the temporary value before release.
9. Set a Railway usage limit and inspect deployment logs and metrics during the first release. Keep pull-request preview environments off initially to avoid extra usage.
10. Verify the public Website, direct navigation to a nested route, quiz creation, question fetch, answer validation, and results page. Verify a quiz still works after an API restart, as long as its signed ID has not expired.

Railway setup references:
- Monorepo root directories and watch paths: https://docs.railway.com/deployments/monorepo
- Website creation from GitHub, output directory, and SPA fallback: https://docs.railway.com/websites
- Dockerfile detection and custom path: https://docs.railway.com/builds/dockerfiles
- Runtime port and host for Express: https://docs.railway.com/networking/troubleshooting/application-failed-to-respond
- Docker start command behavior: https://docs.railway.com/deployments/start-command
- Node multi-stage build pattern: https://docs.docker.com/build/building/multi-stage/
- GitHub service source: https://docs.railway.com/services
- Environment variables: https://docs.railway.com/variables
- Public domains: https://docs.railway.com/networking/public-networking
- Usage limits: https://docs.railway.com/pricing/cost-control

## Deployment boundaries

- Railway Website is static. Browser API calls must use the backend's public URL; Railway's private service hostname is not accessible from a visitor's browser.
- The backend reads Railway's runtime `PORT` variable and binds to `0.0.0.0`; its `3000` fallback is for local runs. `EXPOSE 3000` in the Dockerfile documents that local default and does not replace the runtime `PORT` setting. Railway uses the Dockerfile's `CMD` unless a service start-command override is configured.
- No persistent server memory is required for quiz sessions. The API validates signed quiz IDs; the browser keeps the user's answers locally for the results page. Keep the signing secret stable across backend redeploys.
- On a new Railway account, check whether the trial has full or restricted outbound access. This app's initial hardcoded questions do not require external API calls.
- Deployment settings and exact build commands should be verified against the final file layout during implementation.


## Context for the implementation thread

- This is a learning project. The primary goal is to practice an end-to-end public app: GitHub CI, separate frontend/backend deploys, Railway configuration, Docker for the backend, and later a database or worker. Avoid adding infrastructure solely to make the first quiz more complex.
- Keep the total hosting spend at or below $25/month. Begin on Railway Free and watch usage before deciding whether Hobby is necessary. A paid plan or extra service is a later decision, not a prerequisite for version 1.
- Prefer well-known, reliable tools and managed Git-based deployment with straightforward configuration. Railway was chosen deliberately over a more hands-on platform.
- Either a US or European Railway region is acceptable. Choose based on Free-plan availability and the eventual audience; no fixed region is required for version 1.
- The frontend and backend must deploy independently from the same GitHub monorepo. The backend may later call external HTTPS APIs, but version 1 does not require an external API.
- The public GitHub repository is `archie-pro/NoBrainQuiz`, and the owner connected Railway to it. Inspect the existing Railway project and services before configuring deployment; keep Railway secrets out of Git.
- The initial quiz is intentionally small. Add a database, background worker, UI component library, or server-data cache only when a concrete feature needs one.
