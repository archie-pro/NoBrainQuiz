# NoBrainQuiz

NoBrainQuiz is a small public multiple-choice quiz app being built as a learning project for a separately deployed frontend and API, GitHub CI, Docker, and Railway. Version 1 will have 10 backend-owned questions and no database or accounts.

Repository: [archie-pro/NoBrainQuiz](https://github.com/archie-pro/NoBrainQuiz).

Changes go through pull requests into protected `main`; squash is the only enabled merge method.

The app is currently in setup. The backend has a health endpoint; the frontend and quiz flow are still planned.

## Planned layout

- `frontend/` — React, Vite, and TypeScript website
- `backend/` — Express and TypeScript API, deployed with Docker
- `docs/` — product specification, deployment plan, and execution checklist

## Planning documents

- [App specification](docs/APP_SPEC.md)
- [Deployment plan](docs/DEPLOYMENT_PLAN.md)
- [Execution plan](docs/EXECUTION_PLAN.md)

Start with the execution plan for the current tasks.

## Run the backend locally

Use Node.js 26 LTS. In `backend/`, run `npm ci` and `npm run dev`. This starts the TypeScript server with file watching, so edits restart it without rebuilding a container. The API listens on port 3000 by default; set `PORT` to a different port if needed. Open `http://localhost:3000/api/health` to see `{ "status": "ok" }`.

To check the container Railway will build, run these commands from `backend/`:

```sh
docker build -t nobrainquiz-backend .
docker run --rm -p 3000:3000 -e PORT=3000 nobrainquiz-backend
```

The same health URL should work. Stop the container with Ctrl+C. Docker builds the compiled JavaScript and installs production dependencies; it does not watch local edits. For a production build without Docker, run `npm run typecheck`, `npm run build`, then `npm start` in `backend/`.
